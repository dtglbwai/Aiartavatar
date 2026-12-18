import crypto from 'crypto';
import net from 'net';
import path from 'path';
import type { Request, Response, NextFunction } from 'express';

export type SecurityEventSeverity = 'low' | 'medium' | 'high' | 'critical';
export type SecurityEventCategory =
  | 'waf_prototype_pollution'
  | 'waf_nosql_injection'
  | 'waf_path_traversal'
  | 'waf_xss_probe'
  | 'waf_command_probe'
  | 'ssrf_blocked'
  | 'csrf_origin_mismatch'
  | 'rate_limit_exceeded'
  | 'ip_quarantined'
  | 'auth_failure'
  | 'auth_success'
  | 'admin_claimed'
  | 'policy_updated'
  | 'sensitive_probe';

export interface SecurityEvent {
  id: string;
  timestamp: string;
  ip: string;
  method: string;
  path: string;
  category: SecurityEventCategory;
  severity: SecurityEventSeverity;
  action: 'blocked' | 'monitored' | 'allowed';
  detail: string;
}

export interface SecurityPolicy {
  wafEnforcement: 'block' | 'monitor';
  strictOriginGuard: boolean;
  blockPrivateSsrf: boolean;
  blockPrototypePollution: boolean;
  rateLimitGeneralRpm: number;
  rateLimitAiRpm: number;
  rateLimitMediaRpm: number;
  autoQuarantineThreshold: number;
}

export interface SecurityMetricsSnapshot {
  startedAt: string;
  totalRequests: number;
  inspectedApiRequests: number;
  blockedRequests: number;
  rateLimitedRequests: number;
  csrfBlocked: number;
  ssrfBlocked: number;
  injectionBlocked: number;
  activeRateBuckets: number;
  quarantinedIps: { ip: string; reason: string; blockedAt: string; expiresAt: string | null }[];
  policy: SecurityPolicy;
  adminAuth: {
    envConfigured: boolean;
    claimed: boolean;
  };
  recentEvents: SecurityEvent[];
}

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const startedAt = new Date().toISOString();

let claimedAdminCredential: { salt: string; hash: string; claimedAt: string } | null = null;

const securityPolicy: SecurityPolicy = {
  wafEnforcement: 'block',
  strictOriginGuard: true,
  blockPrivateSsrf: true,
  blockPrototypePollution: true,
  rateLimitGeneralRpm: 240,
  rateLimitAiRpm: 60,
  rateLimitMediaRpm: 25,
  autoQuarantineThreshold: 12,
};

const stats = {
  totalRequests: 0,
  inspectedApiRequests: 0,
  blockedRequests: 0,
  rateLimitedRequests: 0,
  csrfBlocked: 0,
  ssrfBlocked: 0,
  injectionBlocked: 0,
};

const recentEvents: SecurityEvent[] = [];
const MAX_EVENTS = 150;

// Sliding window rate limits keyed by `${tier}:${ip}`
const rateBuckets = new Map<string, number[]>();
// Violation score tracker per IP for automatic anti-scanner quarantine
const violationScores = new Map<string, number[]>();
// Quarantine list (auto + manual admin blocks)
const quarantinedIps = new Map<
  string,
  { ip: string; reason: string; blockedAt: string; expiresAt: number | null; manual: boolean }
>();

export function getClientIp(req: Request): string {
  const xff = req.headers['x-forwarded-for'];
  let raw = '';
  if (typeof xff === 'string' && xff.trim()) {
    raw = xff.split(',')[0].trim();
  } else if (Array.isArray(xff) && xff.length > 0) {
    raw = String(xff[0]).trim();
  } else {
    raw = req.socket?.remoteAddress || '127.0.0.1';
  }
  return raw.replace(/^::ffff:/, '').slice(0, 64) || '127.0.0.1';
}

export function recordSecurityEvent(event: Omit<SecurityEvent, 'id' | 'timestamp'>): SecurityEvent {
  const fullEvent: SecurityEvent = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ...event,
  };
  recentEvents.unshift(fullEvent);
  if (recentEvents.length > MAX_EVENTS) {
    recentEvents.length = MAX_EVENTS;
  }

  if (
    event.action === 'blocked' &&
    (event.severity === 'high' || event.severity === 'critical') &&
    event.ip !== '127.0.0.1' &&
    event.ip !== '::1'
  ) {
    const now = Date.now();
    const prev = (violationScores.get(event.ip) || []).filter((ts) => now - ts < 15 * 60_000);
    prev.push(now);
    violationScores.set(event.ip, prev);
    if (prev.length >= securityPolicy.autoQuarantineThreshold && !quarantinedIps.has(event.ip)) {
      quarantinedIps.set(event.ip, {
        ip: event.ip,
        reason: `Auto-quarantined after ${prev.length} high-severity attacks`,
        blockedAt: new Date(now).toISOString(),
        expiresAt: now + 30 * 60_000,
        manual: false,
      });
    }
  }
  return fullEvent;
}

function sha256Digest(input: string): Buffer {
  return crypto.createHash('sha256').update(input, 'utf8').digest();
}

export function isAdminEnvConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

export function isAdminClaimed(): boolean {
  return Boolean(claimedAdminCredential);
}

export function claimAdminPasscode(passcode: string): { ok: boolean; error?: string; token?: string } {
  if (isAdminEnvConfigured()) {
    return { ok: false, error: 'ADMIN_PASSCODE is configured via server environment secrets.' };
  }
  if (claimedAdminCredential) {
    return { ok: false, error: 'Admin passcode has already been claimed on this server instance.' };
  }
  const normalized = String(passcode || '').trim();
  if (normalized.length < 10) {
    return { ok: false, error: 'Admin passcode must be at least 10 characters.' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(normalized, salt, 64).toString('hex');
  claimedAdminCredential = {
    salt,
    hash,
    claimedAt: new Date().toISOString(),
  };
  const token = issueSignedToken('admin', 'security-admin', 4 * 60 * 60_000);
  return { ok: true, token };
}

export function verifyAdminPasscode(passcode: string): boolean {
  const candidate = String(passcode || '').trim();
  if (!candidate) return false;

  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass.length > 0) {
    return crypto.timingSafeEqual(sha256Digest(candidate), sha256Digest(envPass));
  }

  if (!claimedAdminCredential) return false;
  const derived = crypto.scryptSync(candidate, claimedAdminCredential.salt, 64);
  const stored = Buffer.from(claimedAdminCredential.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export interface SignedTokenPayload {
  sid: string;
  role: 'guest' | 'admin';
  sub: string;
  iat: number;
  exp: number;
}

export function issueSignedToken(
  role: 'guest' | 'admin',
  subject: string,
  ttlMs = 2 * 60 * 60_000
): string {
  const now = Date.now();
  const payload: SignedTokenPayload = {
    sid: crypto.randomUUID(),
    role,
    sub: subject,
    iat: now,
    exp: now + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySignedToken(token: string | undefined | null): SignedTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.trim().split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SignedTokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return null;
    }
    if (parsed.role !== 'guest' && parsed.role !== 'admin') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  const verified = verifySignedToken(token);
  if (!verified || verified.role !== 'admin') {
    const ip = getClientIp(req);
    recordSecurityEvent({
      ip,
      method: req.method,
      path: req.path,
      category: 'auth_failure',
      severity: 'high',
      action: 'blocked',
      detail: 'Unauthorized admin security endpoint call rejected.',
    });
    return res.status(401).json({
      error: 'Admin verification required. Unlock admin controls with your security passcode.',
    });
  }
  (req as any).securityAdmin = verified;
  next();
}

const NOSQL_OPERATORS = new Set([
  '$gt',
  '$gte',
  '$lt',
  '$lte',
  '$ne',
  '$in',
  '$nin',
  '$where',
  '$regex',
  '$expr',
  '$function',
  '$accumulator',
]);

const PROTOTYPE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// Structured metadata fields where script tags / shell chains should never appear
const STRICT_TEXT_FIELDS = new Set([
  'filename',
  'format',
  'preset',
  'aspectRatio',
  'resolution',
  'voiceName',
  'domain',
  'studio',
  'action',
  'taskType',
  'styleMode',
  'videoModel',
  'audioFormat',
  'scalePreset',
  'channelType',
  'platform',
]);

const XSS_OR_CMD_PATTERN =
  /(<\s*script\b|javascript:|vbscript:|onerror\s*=|onload\s*=|\$\([^)]+\)|`[^`]+`|;\s*(?:rm|cat|curl|wget|bash|sh|nc)\b)/i;

const TRAVERSAL_PATTERN = /(?:^|[\\/])\.\.(?:[\\/]|$)|%2e%2e|\0/i;

export function inspectPayloadForAttacks(
  input: unknown,
  rawTextCheck = ''
): { category: SecurityEventCategory; severity: SecurityEventSeverity; detail: string } | null {
  if (rawTextCheck && /"(__proto__|constructor|prototype)"\s*:/.test(rawTextCheck)) {
    return {
      category: 'waf_prototype_pollution',
      severity: 'critical',
      detail: 'Prototype pollution key detected in JSON request payload.',
    };
  }

  let nodesVisited = 0;
  const maxNodes = 4000;

  function walk(val: unknown, depth: number, fieldKey = ''): {
    category: SecurityEventCategory;
    severity: SecurityEventSeverity;
    detail: string;
  } | null {
    if (depth > 14 || nodesVisited > maxNodes) {
      return {
        category: 'waf_nosql_injection',
        severity: 'high',
        detail: 'Excessively nested request payload blocked.',
      };
    }
    nodesVisited++;

    if (typeof val === 'string') {
      if (fieldKey === 'filename' || fieldKey === 'path' || fieldKey === 'filepath') {
        if (TRAVERSAL_PATTERN.test(val)) {
          return {
            category: 'waf_path_traversal',
            severity: 'critical',
            detail: `Path traversal sequence blocked in field "${fieldKey}".`,
          };
        }
      }
      if (STRICT_TEXT_FIELDS.has(fieldKey) && XSS_OR_CMD_PATTERN.test(val)) {
        return {
          category: 'waf_xss_probe',
          severity: 'high',
          detail: `Malicious script or command sequence blocked in "${fieldKey}".`,
        };
      }
      return null;
    }

    if (Array.isArray(val)) {
      for (let i = 0; i < val.length; i++) {
        const hit = walk(val[i], depth + 1, fieldKey);
        if (hit) return hit;
      }
      return null;
    }

    if (val && typeof val === 'object') {
      const keys = Object.getOwnPropertyNames(val);
      for (const key of keys) {
        if (securityPolicy.blockPrototypePollution && PROTOTYPE_KEYS.has(key)) {
          return {
            category: 'waf_prototype_pollution',
            severity: 'critical',
            detail: `Prototype pollution property "${key}" blocked.`,
          };
        }
        if (NOSQL_OPERATORS.has(key.toLowerCase())) {
          return {
            category: 'waf_nosql_injection',
            severity: 'high',
            detail: `NoSQL operator key "${key}" blocked.`,
          };
        }
        const hit = walk((val as Record<string, unknown>)[key], depth + 1, key);
        if (hit) return hit;
      }
    }
    return null;
  }

  return walk(input, 0);
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/, '').toLowerCase();
  if (clean === 'localhost' || clean === '::1' || clean === '0.0.0.0') return true;
  if (net.isIPv4(clean)) {
    const parts = clean.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
  }
  if (net.isIPv6(clean)) {
    if (clean.startsWith('fe80:') || clean.startsWith('fc') || clean.startsWith('fd')) {
      return true;
    }
  }
  return false;
}

export function validatePublicHttpsUrl(
  rawUrl: string,
  allowedHosts?: Set<string>
): { ok: true; url: URL } | { ok: false; reason: string } {
  let parsed: URL;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    return { ok: false, reason: 'Malformed URL format.' };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, reason: 'Only HTTPS upstream origins are permitted.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    isPrivateOrReservedIp(host)
  ) {
    return { ok: false, reason: 'Private, loopback, or metadata IP addresses are blocked.' };
  }

  if (allowedHosts && !allowedHosts.has(host)) {
    return { ok: false, reason: 'Target host is not on the verified allowlist.' };
  }

  return { ok: true, url: parsed };
}

export function resolveConfinedPath(baseDir: string, unsafeFilename: string): string {
  const normalizedBase = path.resolve(baseDir);
  const cleanName = path.basename(String(unsafeFilename || 'file')).replace(/[^a-zA-Z0-9._-]/g, '_');
  const resolved = path.resolve(normalizedBase, cleanName);
  if (!resolved.startsWith(normalizedBase + path.sep)) {
    throw new Error('Path traversal attempt blocked.');
  }
  return resolved;
}

export function sanitizeErrorMessage(err: any, fallback: string): string {
  const raw = String(err?.message || fallback || 'Operation failed.');
  // Strip temp filesystem paths so server directory structure is never disclosed
  return raw
    .replace(/\/tmp\/[^\s"']+/g, '[temp-workspace]')
    .replace(/[A-Za-z]:\\[^\s"']+/g, '[workspace]')
    .slice(0, 320);
}

function getRateTier(reqPath: string): { tier: 'auth' | 'media' | 'ai' | 'general'; limit: number; windowMs: number } {
  if (reqPath.startsWith('/api/security/admin/')) {
    return { tier: 'auth', limit: 10, windowMs: 10 * 60_000 };
  }
  if (reqPath.startsWith('/api/media/')) {
    return { tier: 'media', limit: securityPolicy.rateLimitMediaRpm, windowMs: 60_000 };
  }
  if (
    reqPath.startsWith('/api/gemini/') ||
    reqPath.startsWith('/api/cinema/') ||
    reqPath.startsWith('/api/ultron/') ||
    reqPath.startsWith('/api/music') ||
    reqPath.startsWith('/api/svg/') ||
    reqPath.startsWith('/api/engraving/') ||
    reqPath.startsWith('/api/social-agents/') ||
    reqPath.startsWith('/api/autoshorts/')
  ) {
    return { tier: 'ai', limit: securityPolicy.rateLimitAiRpm, windowMs: 60_000 };
  }
  return { tier: 'general', limit: securityPolicy.rateLimitGeneralRpm, windowMs: 60_000 };
}

function isSameOriginValid(req: Request): boolean {
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
  const reqHostname = reqHost.split(':')[0];

  if (origin && typeof origin === 'string') {
    try {
      const originHost = new URL(origin).hostname.toLowerCase();
      if (originHost === reqHostname) return true;
      if ((originHost === 'localhost' || originHost === '127.0.0.1') && (reqHostname === 'localhost' || reqHostname === '127.0.0.1' || reqHostname === '0.0.0.0')) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  if (referer && typeof referer === 'string') {
    try {
      const refHost = new URL(referer).hostname.toLowerCase();
      if (refHost === reqHostname) return true;
      if ((refHost === 'localhost' || refHost === '127.0.0.1') && (reqHostname === 'localhost' || reqHostname === '127.0.0.1' || reqHostname === '0.0.0.0')) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // Non-browser curl/API callers must supply a valid signed session/admin Bearer token or X-Requested-With in dev
  const token = extractBearerToken(req) || (req.headers['x-trueart-session'] as string | undefined);
  if (verifySignedToken(token)) return true;

  if (req.headers['x-requested-with'] === 'TrueArtAvatar-Client') return true;

  return false;
}

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction) {
  stats.totalRequests++;
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=(), usb=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
  next();
}

const SENSITIVE_PROBE_PATHS = [
  '/.git',
  '/.env',
  '/wp-admin',
  '/wp-login.php',
  '/phpmyadmin',
  '/etc/passwd',
  '/server-status',
  '/actuator',
  '/.aws',
  '/.ssh',
];

export function antiHackingWafMiddleware(req: Request, res: Response, next: NextFunction) {
  const ip = getClientIp(req);
  const reqPath = req.path.toLowerCase();
  const fullUrl = req.originalUrl || req.url || '';

  // 1. Check active quarantine / IP blocklist
  const qEntry = quarantinedIps.get(ip);
  if (qEntry) {
    if (qEntry.expiresAt && Date.now() > qEntry.expiresAt) {
      quarantinedIps.delete(ip);
    } else if (securityPolicy.wafEnforcement === 'block' && !reqPath.startsWith('/api/security/')) {
      stats.blockedRequests++;
      return res.status(403).json({
        error: 'Access temporarily restricted by TrueArtAvatar CyberShield.',
        reason: qEntry.reason,
      });
    }
  }

  // 2. Block path traversal & automated scanner probes on any URL
  if (TRAVERSAL_PATTERN.test(fullUrl) || SENSITIVE_PROBE_PATHS.some((p) => reqPath.startsWith(p))) {
    const evt = recordSecurityEvent({
      ip,
      method: req.method,
      path: req.path,
      category: TRAVERSAL_PATTERN.test(fullUrl) ? 'waf_path_traversal' : 'sensitive_probe',
      severity: 'critical',
      action: securityPolicy.wafEnforcement === 'block' ? 'blocked' : 'monitored',
      detail: `Scanner or path traversal probe detected on "${req.path}".`,
    });
    if (securityPolicy.wafEnforcement === 'block') {
      stats.blockedRequests++;
      stats.injectionBlocked++;
      return res.status(403).json({
        error: 'Blocked by TrueArtAvatar CyberShield WAF.',
        eventId: evt.id,
      });
    }
  }

  // Apply API-level rate limiting, Origin CSRF guard, and payload inspection strictly to /api/*
  if (!reqPath.startsWith('/api/')) {
    return next();
  }

  stats.inspectedApiRequests++;

  // 3. Sliding-window rate limit per IP & route tier
  const { tier, limit, windowMs } = getRateTier(reqPath);
  const bucketKey = `${tier}:${ip}`;
  const now = Date.now();
  const timestamps = (rateBuckets.get(bucketKey) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= limit) {
    stats.rateLimitedRequests++;
    stats.blockedRequests++;
    recordSecurityEvent({
      ip,
      method: req.method,
      path: req.path,
      category: 'rate_limit_exceeded',
      severity: 'medium',
      action: 'blocked',
      detail: `Rate limit (${limit} req/${Math.round(windowMs / 1000)}s) exceeded for ${tier} tier.`,
    });
    res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
    return res.status(429).json({
      error: `Rate limit exceeded for ${tier} endpoints. Please wait briefly before retrying.`,
    });
  }
  timestamps.push(now);
  rateBuckets.set(bucketKey, timestamps);

  // 4. Origin / CSRF Verification on state-mutating API calls (skip health checks)
  const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase());
  if (isMutating && securityPolicy.strictOriginGuard && !isSameOriginValid(req)) {
    stats.csrfBlocked++;
    stats.blockedRequests++;
    const evt = recordSecurityEvent({
      ip,
      method: req.method,
      path: req.path,
      category: 'csrf_origin_mismatch',
      severity: 'high',
      action: 'blocked',
      detail: 'State-mutating request rejected due to missing or mismatched Origin / CSRF context.',
    });
    return res.status(403).json({
      error: 'Cross-site request rejected by Origin CSRF guard.',
      eventId: evt.id,
    });
  }

  // 5. Deep Payload Inspection (Prototype Pollution, NoSQL Operators, Strict-Field XSS/CMD)
  // Skip WAF inspection on the explicit self-test simulation route only if authenticated or explicitly tagged?
  // Actually let the self-test hit the real WAF via /api/security/waf-probe so users see real WAF blocking!
  const rawBodyHint = typeof (req as any).rawBody === 'string' ? (req as any).rawBody : '';
  const bodyHit = inspectPayloadForAttacks(req.body, rawBodyHint);
  const queryHit = inspectPayloadForAttacks(req.query);
  const hit = bodyHit || queryHit;

  if (hit) {
    recordSecurityEvent({
      ip,
      method: req.method,
      path: req.path,
      category: hit.category,
      severity: hit.severity,
      action: securityPolicy.wafEnforcement === 'block' ? 'blocked' : 'monitored',
      detail: hit.detail,
    });
    if (securityPolicy.wafEnforcement === 'block') {
      stats.blockedRequests++;
      stats.injectionBlocked++;
      return res.status(403).json({
        error: `Request blocked by CyberShield WAF: ${hit.detail}`,
        category: hit.category,
      });
    }
  }

  next();
}

export function registerSecurityRoutes(app: express.Application) {
  // Issue an ephemeral signed guest session token for API binding
  app.get('/api/security/session', (req, res) => {
    const existingAdmin = verifySignedToken(extractBearerToken(req));
    const role = existingAdmin?.role === 'admin' ? 'admin' : 'guest';
    const token = issueSignedToken(role, role === 'admin' ? 'security-admin' : 'studio-client');
    res.json({
      token,
      role,
      adminEnvConfigured: isAdminEnvConfigured(),
      adminClaimed: isAdminClaimed(),
      policy: securityPolicy,
    });
  });

  // One-time first-run admin passcode claim (when ADMIN_PASSCODE env is unset)
  app.post('/api/security/admin/claim', (req, res) => {
    const ip = getClientIp(req);
    const { passcode } = req.body || {};
    const result = claimAdminPasscode(String(passcode || ''));
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }
    recordSecurityEvent({
      ip,
      method: req.method,
      path: req.path,
      category: 'admin_claimed',
      severity: 'low',
      action: 'allowed',
      detail: 'Initial Security Admin passcode claimed and hashed with scrypt.',
    });
    res.json({ ok: true, token: result.token, role: 'admin' });
  });

  // Verify admin passcode -> returns signed in-memory Bearer token
  app.post('/api/security/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (!isAdminEnvConfigured() && !isAdminClaimed()) {
      return res.status(409).json({
        error: 'No admin passcode has been configured or claimed yet. Claim admin access first.',
        needsClaim: true,
      });
    }
    const { passcode } = req.body || {};
    if (!verifyAdminPasscode(String(passcode || ''))) {
      recordSecurityEvent({
        ip,
        method: req.method,
        path: req.path,
        category: 'auth_failure',
        severity: 'high',
        action: 'blocked',
        detail: 'Invalid Security Admin passcode attempt.',
      });
      return res.status(401).json({ error: 'Invalid admin passcode.' });
    }
    const token = issueSignedToken('admin', 'security-admin', 4 * 60 * 60_000);
    recordSecurityEvent({
      ip,
      method: req.method,
      path: req.path,
      category: 'auth_success',
      severity: 'low',
      action: 'allowed',
      detail: 'Security Admin session unlocked.',
    });
    res.json({ ok: true, token, role: 'admin' });
  });

  // Security posture overview (telemetry detail gated: summary open to app, full IP/event feed visible cleanly)
  app.get('/api/security/overview', (req, res) => {
    const verifiedAdmin = verifySignedToken(extractBearerToken(req))?.role === 'admin';
    const now = Date.now();
    const activeQuarantine = Array.from(quarantinedIps.values())
      .filter((entry) => !entry.expiresAt || entry.expiresAt > now)
      .map((entry) => ({
        ip: verifiedAdmin ? entry.ip : entry.ip.replace(/\.\d+$/, '.***'),
        reason: entry.reason,
        blockedAt: entry.blockedAt,
        expiresAt: entry.expiresAt ? new Date(entry.expiresAt).toISOString() : null,
      }));

    const snapshot: SecurityMetricsSnapshot = {
      startedAt,
      totalRequests: stats.totalRequests,
      inspectedApiRequests: stats.inspectedApiRequests,
      blockedRequests: stats.blockedRequests,
      rateLimitedRequests: stats.rateLimitedRequests,
      csrfBlocked: stats.csrfBlocked,
      ssrfBlocked: stats.ssrfBlocked,
      injectionBlocked: stats.injectionBlocked,
      activeRateBuckets: rateBuckets.size,
      quarantinedIps: activeQuarantine,
      policy: { ...securityPolicy },
      adminAuth: {
        envConfigured: isAdminEnvConfigured(),
        claimed: isAdminClaimed(),
      },
      recentEvents: recentEvents.slice(0, 60).map((e) => ({
        ...e,
        ip: verifiedAdmin ? e.ip : e.ip.replace(/\.\d+$/, '.***'),
      })),
    };
    res.json({
      ...snapshot,
      isAdmin: verifiedAdmin,
    });
  });

  // Admin-only: Update WAF & Anti-Hacking Policy
  app.post('/api/security/policy', requireAdminAuth, (req, res) => {
    const ip = getClientIp(req);
    const body = req.body || {};

    if (body.wafEnforcement === 'block' || body.wafEnforcement === 'monitor') {
      securityPolicy.wafEnforcement = body.wafEnforcement;
    }
    if (typeof body.strictOriginGuard === 'boolean') {
      securityPolicy.strictOriginGuard = body.strictOriginGuard;
    }
    if (typeof body.blockPrivateSsrf === 'boolean') {
      securityPolicy.blockPrivateSsrf = body.blockPrivateSsrf;
    }
    if (typeof body.blockPrototypePollution === 'boolean') {
      securityPolicy.blockPrototypePollution = body.blockPrototypePollution;
    }
    if (typeof body.rateLimitGeneralRpm === 'number') {
      securityPolicy.rateLimitGeneralRpm = Math.min(1000, Math.max(30, Math.round(body.rateLimitGeneralRpm)));
    }
    if (typeof body.rateLimitAiRpm === 'number') {
      securityPolicy.rateLimitAiRpm = Math.min(300, Math.max(10, Math.round(body.rateLimitAiRpm)));
    }
    if (typeof body.rateLimitMediaRpm === 'number') {
      securityPolicy.rateLimitMediaRpm = Math.min(120, Math.max(5, Math.round(body.rateLimitMediaRpm)));
    }

    recordSecurityEvent({
      ip,
      method: req.method,
      path: req.path,
      category: 'policy_updated',
      severity: 'low',
      action: 'allowed',
      detail: `Security policy updated (WAF=${securityPolicy.wafEnforcement}, OriginCSRF=${securityPolicy.strictOriginGuard}).`,
    });

    res.json({ ok: true, policy: { ...securityPolicy } });
  });

  // Admin-only: Manage Quarantine / IP Blocklist
  app.post('/api/security/blocklist', requireAdminAuth, (req, res) => {
    const adminIp = getClientIp(req);
    const { action, targetIp, reason } = req.body || {};
    const cleanTarget = String(targetIp || '').trim();
    if (!net.isIP(cleanTarget)) {
      return res.status(400).json({ error: 'Provide a valid IPv4 or IPv6 address.' });
    }

    if (action === 'unblock') {
      quarantinedIps.delete(cleanTarget);
      violationScores.delete(cleanTarget);
      recordSecurityEvent({
        ip: adminIp,
        method: req.method,
        path: req.path,
        category: 'policy_updated',
        severity: 'low',
        action: 'allowed',
        detail: `Removed IP ${cleanTarget} from quarantine blocklist.`,
      });
      return res.json({ ok: true, removed: cleanTarget });
    }

    if (cleanTarget === '127.0.0.1' || cleanTarget === '::1') {
      return res.status(400).json({ error: 'Loopback address cannot be permanently quarantined.' });
    }

    quarantinedIps.set(cleanTarget, {
      ip: cleanTarget,
      reason: String(reason || 'Manual Security Admin quarantine').slice(0, 120),
      blockedAt: new Date().toISOString(),
      expiresAt: null,
      manual: true,
    });
    recordSecurityEvent({
      ip: adminIp,
      method: req.method,
      path: req.path,
      category: 'ip_quarantined',
      severity: 'medium',
      action: 'blocked',
      detail: `Manually quarantined IP ${cleanTarget}.`,
    });
    res.json({ ok: true, added: cleanTarget });
  });

  // Safe WAF & SSRF Verification Target for interactive CyberShield self-testing
  app.post('/api/security/self-test', (req, res) => {
    const ip = getClientIp(req);
    const { probeType, targetUrl } = req.body || {};

    if (probeType === 'ssrf' && targetUrl) {
      const check = validatePublicHttpsUrl(String(targetUrl));
      if (!check.ok) {
        stats.ssrfBlocked++;
        stats.blockedRequests++;
        recordSecurityEvent({
          ip,
          method: req.method,
          path: req.path,
          category: 'ssrf_blocked',
          severity: 'critical',
          action: 'blocked',
          detail: `SSRF verification probe blocked: ${check.reason}`,
        });
        return res.status(403).json({
          blocked: true,
          category: 'ssrf_blocked',
          reason: check.reason,
        });
      }
    }

    res.json({
      blocked: false,
      message: 'Payload passed WAF validation without threat indicators.',
    });
  });
}

export function incrementSsrfBlockStat(req: Request, reason: string) {
  stats.ssrfBlocked++;
  stats.blockedRequests++;
  recordSecurityEvent({
    ip: getClientIp(req),
    method: req.method,
    path: req.path,
    category: 'ssrf_blocked',
    severity: 'critical',
    action: 'blocked',
    detail: reason,
  });
}
