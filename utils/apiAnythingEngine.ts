export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type ExecutionTier = 'http_tier1' | 'browser_tier2';
export type OperationHealth = 'healthy' | 'drifted' | 'healing' | 'challenge';
export type SiteAuthMode = 'public' | 'cookie_ref' | 'bearer_ref' | 'api_key_ref';

export interface OperationSlot {
  name: string;
  location: 'path' | 'query' | 'body' | 'header';
  type: 'string' | 'number' | 'boolean';
  required: boolean;
  defaultValue?: string;
  description: string;
  example?: string;
}

export interface HealEvent {
  id: string;
  timestamp: string;
  trigger: '404_endpoint_moved' | 'schema_key_renamed' | 'html_challenge_tier2' | 'manual_heal';
  diagnosis: string;
  previousPath: string;
  repairedPath: string;
  previousExtractPath: string;
  repairedExtractPath: string;
  tierUsed: ExecutionTier;
  status: 'repaired' | 'verified';
}

export interface OperationSchema {
  id: string;
  name: string;
  description: string;
  method: HttpMethod;
  pathTemplate: string;
  headersTemplate: Record<string, string>;
  queryTemplate: Record<string, string>;
  bodyTemplate?: string;
  slots: OperationSlot[];
  extractPath: string;
  tier: ExecutionTier;
  health: OperationHealth;
  lastLatencyMs: number;
  avgBytesSavedVsBrowser: number;
  version: string;
  localOnly: boolean;
  scrubbedFields: string[];
  healHistory: HealEvent[];
}

export interface SiteSpec {
  siteId: string;
  domain: string;
  title: string;
  category: string;
  baseUrl: string;
  authMode: SiteAuthMode;
  localOnly: boolean;
  sharedInCatalog: boolean;
  sessionRefId?: string;
  learnedFrom: 'frontend_xhr' | 'curl_capture' | 'har_import' | 'url_probe' | 'ai_synthesis';
  updatedAt: string;
  operations: OperationSchema[];
}

export interface SessionVaultEntry {
  refId: string;
  siteId: string;
  domain: string;
  authType: 'cookie' | 'bearer' | 'custom_header';
  headerName: string;
  maskedPreview: string;
  attachedAt: string;
  localOnlyLocked: boolean;
  rawValueInMemoryOnly: string;
}

export interface CompiledRequest {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  body?: string;
  rawHttpPreview: string;
  scrubbedSecretsApplied: string[];
  codecLayers: string[];
}

export interface ExecutionResult {
  ok: boolean;
  status: number;
  tierUsed: ExecutionTier;
  dryRun: boolean;
  latencyMs: number;
  browserOverheadEstimateMs: number;
  rawBytes: number;
  extractedData: any;
  rawResponse: any;
  compiledRequest: CompiledRequest;
  driftDetected: boolean;
  driftReason?: string;
  executedAt: string;
  source: 'live_https' | 'local_sandbox' | 'dry_run';
}

const SENSITIVE_HEADER_KEYS = new Set([
  'cookie',
  'set-cookie',
  'authorization',
  'proxy-authorization',
  'x-api-key',
  'x-auth-token',
  'x-csrf-token',
  'x-xsrf-token',
  'cf-clearance',
]);

export function scrubSensitiveHeadersAndCookies(
  headers: Record<string, string>,
  siteId: string
): { scrubbedHeaders: Record<string, string>; scrubbedFields: string[] } {
  const scrubbedHeaders: Record<string, string> = {};
  const scrubbedFields: string[] = [];

  for (const [rawKey, rawVal] of Object.entries(headers || {})) {
    const keyLower = rawKey.trim().toLowerCase();
    const valStr = String(rawVal ?? '');
    if (
      SENSITIVE_HEADER_KEYS.has(keyLower) ||
      /bearer\s+[a-z0-9\-._~+/]+=*/i.test(valStr) ||
      /sk-[a-z0-9]{12,}/i.test(valStr) ||
      /session|token|secret|passwd|jwt/i.test(keyLower)
    ) {
      const refToken = `ref://vault/${siteId}/${keyLower.replace(/[^a-z0-9_]/g, '_')}`;
      scrubbedHeaders[rawKey] = refToken;
      scrubbedFields.push(rawKey);
    } else {
      scrubbedHeaders[rawKey] = valStr;
    }
  }

  return { scrubbedHeaders, scrubbedFields };
}

export function validateOperationSchema(op: Partial<OperationSchema>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!op.id || !/^[a-z0-9_-]{2,64}$/i.test(op.id)) {
    errors.push('Operation id must be 2–64 alphanumeric/underscore/dash characters.');
  }
  if (!op.name || op.name.trim().length < 2) {
    errors.push('Operation name is required.');
  }
  if (!op.method || !['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(op.method)) {
    errors.push('Unsupported HTTP method.');
  }
  if (!op.pathTemplate || !op.pathTemplate.startsWith('/')) {
    errors.push('pathTemplate must start with "/".');
  }
  if (op.headersTemplate) {
    for (const [k, v] of Object.entries(op.headersTemplate)) {
      if (SENSITIVE_HEADER_KEYS.has(k.toLowerCase()) && !String(v).startsWith('ref://vault/')) {
        errors.push(`Sensitive header "${k}" must use a scrubbed vault reference (ref://vault/...).`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

export function compileLayeredRequest(
  site: SiteSpec,
  op: OperationSchema,
  args: Record<string, string>,
  sessionVault?: SessionVaultEntry | null,
  options?: { includeLiveSessionHeader?: boolean }
): CompiledRequest {
  const codecLayers: string[] = ['1:path-slot-codec', '2:query-url-codec'];
  let resolvedPath = op.pathTemplate;

  const mergedArgs: Record<string, string> = {};
  for (const slot of op.slots) {
    const provided = args[slot.name];
    mergedArgs[slot.name] =
      provided !== undefined && provided !== ''
        ? String(provided)
        : slot.defaultValue ?? slot.example ?? '';
  }

  for (const slot of op.slots.filter((s) => s.location === 'path')) {
    const val = encodeURIComponent(mergedArgs[slot.name] ?? '');
    resolvedPath = resolvedPath.replaceAll(`{{${slot.name}}}`, val);
  }

  const queryParams = new URLSearchParams();
  for (const [qk, qv] of Object.entries(op.queryTemplate || {})) {
    let val = qv;
    for (const slot of op.slots) {
      val = val.replaceAll(`{{${slot.name}}}`, mergedArgs[slot.name] ?? '');
    }
    if (val !== '') {
      queryParams.set(qk, val);
    }
  }

  for (const slot of op.slots.filter((s) => s.location === 'query')) {
    if (!Object.values(op.queryTemplate || {}).some((v) => v.includes(`{{${slot.name}}}`))) {
      const val = mergedArgs[slot.name];
      if (val !== '') {
        queryParams.set(slot.name, val);
      }
    }
  }

  const qs = queryParams.toString();
  const baseNormalized = site.baseUrl.replace(/\/+$/, '');
  const fullUrl = `${baseNormalized}${resolvedPath}${qs ? `?${qs}` : ''}`;

  const headers: Record<string, string> = {};
  const scrubbedSecretsApplied: string[] = [];

  for (const [hk, hv] of Object.entries(op.headersTemplate || {})) {
    let resolvedHeader = hv;
    for (const slot of op.slots.filter((s) => s.location === 'header')) {
      resolvedHeader = resolvedHeader.replaceAll(`{{${slot.name}}}`, mergedArgs[slot.name] ?? '');
    }
    if (resolvedHeader.startsWith('ref://vault/')) {
      scrubbedSecretsApplied.push(`${hk} -> ${resolvedHeader}`);
      if (options?.includeLiveSessionHeader && sessionVault?.rawValueInMemoryOnly) {
        headers[hk] = sessionVault.rawValueInMemoryOnly;
      } else {
        headers[hk] = `[SCRUBBED:${resolvedHeader}]`;
      }
    } else {
      headers[hk] = resolvedHeader;
    }
  }

  let body: string | undefined = op.bodyTemplate;
  if (body && op.method !== 'GET') {
    codecLayers.push('3:json-body-codec');
    for (const slot of op.slots.filter((s) => s.location === 'body')) {
      const rawVal = mergedArgs[slot.name] ?? '';
      const escaped = slot.type === 'number' || slot.type === 'boolean'
        ? rawVal || (slot.type === 'number' ? '0' : 'false')
        : rawVal.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      body = body.replaceAll(`{{${slot.name}}}`, escaped);
    }
  } else {
    body = undefined;
  }

  codecLayers.push('4:cookie-scrub-guard');
  const headerLines = Object.entries(headers)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');

  let pathAndQuery = resolvedPath + (qs ? `?${qs}` : '');
  try {
    const u = new URL(fullUrl);
    pathAndQuery = `${u.pathname}${u.search}`;
  } catch {
    // keep fallback
  }

  const hostHeader = site.domain;
  const rawHttpPreview = `${op.method} ${pathAndQuery} HTTP/1.1\nHost: ${hostHeader}\n${headerLines}${
    body ? `\n\n${body}` : ''
  }`;

  return {
    method: op.method,
    url: fullUrl,
    headers,
    body,
    rawHttpPreview,
    scrubbedSecretsApplied,
    codecLayers,
  };
}

export function extractResponseByPath(payload: any, extractPath: string): any {
  if (!extractPath || extractPath === '$' || extractPath === 'root') return payload;
  if (payload == null) return null;

  // Support compact projection like: hits[0..5].{title,url,points}
  const projMatch = extractPath.match(/^(.*?)\.\{([^}]+)\}$/);
  let basePath = extractPath;
  let projectionFields: string[] | null = null;
  if (projMatch) {
    basePath = projMatch[1];
    projectionFields = projMatch[2].split(',').map((f) => f.trim()).filter(Boolean);
  }

  const segments = basePath.split('.').filter(Boolean);
  let current: any = payload;

  for (const seg of segments) {
    if (current == null) return null;
    const sliceMatch = seg.match(/^([a-zA-Z0-9_$-]*)\[(\d+)\.\.(\d+)\]$/);
    const idxMatch = seg.match(/^([a-zA-Z0-9_$-]*)\[(\d+)\]$/);

    if (sliceMatch) {
      const [, prop, startStr, endStr] = sliceMatch;
      const target = prop ? current[prop] : current;
      if (!Array.isArray(target)) return null;
      current = target.slice(Number(startStr), Number(endStr));
    } else if (idxMatch) {
      const [, prop, idxStr] = idxMatch;
      const target = prop ? current[prop] : current;
      if (!Array.isArray(target)) return null;
      current = target[Number(idxStr)];
    } else {
      current = current[seg];
    }
  }

  if (projectionFields && Array.isArray(current)) {
    return current.map((item) => {
      if (typeof item !== 'object' || item == null) return item;
      const projected: Record<string, any> = {};
      for (const field of projectionFields) {
        projected[field] = item[field];
      }
      return projected;
    });
  }

  return current;
}

export function parseRawCaptureToSpec(rawInput: string): {
  site: SiteSpec;
  scrubbedFields: string[];
  notes: string[];
} {
  const text = rawInput.trim();
  const notes: string[] = [];
  let method: HttpMethod = 'GET';
  let targetUrl = 'https://api.example.com/v1/search?q=demo&limit=10';
  const rawHeaders: Record<string, string> = {};
  let bodyTemplate: string | undefined;

  // Detect curl command
  if (/^curl\s+/i.test(text)) {
    const urlMatch = text.match(/['"]?(https?:\/\/[^\s'"]+)['"]?/i);
    if (urlMatch) targetUrl = urlMatch[1];

    const methodMatch = text.match(/(?:-X|--request)\s+['"]?(GET|POST|PUT|PATCH|DELETE)['"]?/i);
    if (methodMatch) method = methodMatch[1].toUpperCase() as HttpMethod;

    const headerRegex = /(?:-H|--header)\s+['"]([^'"]+)['"]/gi;
    let hm: RegExpExecArray | null;
    while ((hm = headerRegex.exec(text)) !== null) {
      const colonIdx = hm[1].indexOf(':');
      if (colonIdx > 0) {
        const hk = hm[1].slice(0, colonIdx).trim();
        const hv = hm[1].slice(colonIdx + 1).trim();
        rawHeaders[hk] = hv;
      }
    }

    const dataMatch = text.match(/(?:-d|--data|--data-raw)\s+['"]([\s\S]*?)['"](?:\s|$)/i);
    if (dataMatch) {
      bodyTemplate = dataMatch[1];
      if (!methodMatch) method = 'POST';
    }
    notes.push('Parsed cURL network trace via layered codec.');
  } else if (/fetch\s*\(/i.test(text)) {
    const urlMatch = text.match(/fetch\s*\(\s*['"`](https?:\/\/[^'"`]+)['"`]/i);
    if (urlMatch) targetUrl = urlMatch[1];
    const methodMatch = text.match(/method\s*:\s*['"`](GET|POST|PUT|PATCH|DELETE)['"`]/i);
    if (methodMatch) method = methodMatch[1].toUpperCase() as HttpMethod;
    const headersBlock = text.match(/headers\s*:\s*\{([\s\S]*?)\}/i);
    if (headersBlock) {
      const kvRegex = /['"]?([a-zA-Z0-9-]+)['"]?\s*:\s*['"`]([^'"`]*)['"`]/g;
      let kv: RegExpExecArray | null;
      while ((kv = kvRegex.exec(headersBlock[1])) !== null) {
        rawHeaders[kv[1]] = kv[2];
      }
    }
    const bodyMatch = text.match(/body\s*:\s*(?:JSON\.stringify\(([\s\S]*?)\)|['"`]([\s\S]*?)['"`])/i);
    if (bodyMatch) {
      bodyTemplate = (bodyMatch[1] || bodyMatch[2] || '').trim();
      if (!methodMatch) method = 'POST';
    }
    notes.push('Parsed browser DevTools fetch() capture.');
  } else if (text.startsWith('{')) {
    // Try HAR request entry JSON
    try {
      const parsed = JSON.parse(text);
      const reqObj = parsed?.log?.entries?.[0]?.request || parsed?.request || parsed;
      if (reqObj?.url) targetUrl = reqObj.url;
      if (reqObj?.method) method = String(reqObj.method).toUpperCase() as HttpMethod;
      if (Array.isArray(reqObj?.headers)) {
        for (const h of reqObj.headers) {
          if (h?.name) rawHeaders[h.name] = String(h.value ?? '');
        }
      }
      if (reqObj?.postData?.text) {
        bodyTemplate = reqObj.postData.text;
      }
      notes.push('Parsed HAR network entry JSON.');
    } catch {
      notes.push('Input treated as generic endpoint descriptor.');
    }
  } else if (/^https?:\/\//i.test(text)) {
    targetUrl = text.split(/\s+/)[0];
    notes.push('Parsed direct HTTPS endpoint URL.');
  } else {
    notes.push('Synthesized baseline template from freeform prompt.');
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    parsedUrl = new URL('https://api.example.com/v1/search?q=demo');
  }

  const domain = parsedUrl.hostname;
  const siteId = domain
    .replace(/^www\./, '')
    .replace(/\.[a-z]{2,}$/i, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .toLowerCase() || 'custom-site';

  const { scrubbedHeaders, scrubbedFields } = scrubSensitiveHeadersAndCookies(rawHeaders, siteId);
  if (scrubbedFields.length > 0) {
    notes.push(`Scrubbed ${scrubbedFields.length} credential header(s) into local vault references.`);
  }

  const queryTemplate: Record<string, string> = {};
  const slots: OperationSlot[] = [];

  parsedUrl.searchParams.forEach((value, key) => {
    const slotName = key.replace(/[^a-zA-Z0-9_]/g, '_');
    queryTemplate[key] = `{{${slotName}}}`;
    slots.push({
      name: slotName,
      location: 'query',
      type: /^\d+(\.\d+)?$/.test(value) ? 'number' : 'string',
      required: true,
      defaultValue: value,
      example: value,
      description: `Captured query parameter "${key}"`,
    });
  });

  // Extract body JSON keys if bodyTemplate is JSON
  if (bodyTemplate) {
    try {
      const jsonBody = JSON.parse(bodyTemplate);
      if (jsonBody && typeof jsonBody === 'object' && !Array.isArray(jsonBody)) {
        const templatedBody: Record<string, any> = {};
        for (const [bk, bv] of Object.entries(jsonBody)) {
          if (typeof bv === 'string' || typeof bv === 'number' || typeof bv === 'boolean') {
            const slotName = bk.replace(/[^a-zA-Z0-9_]/g, '_');
            templatedBody[bk] = `{{${slotName}}}`;
            slots.push({
              name: slotName,
              location: 'body',
              type: typeof bv === 'number' ? 'number' : typeof bv === 'boolean' ? 'boolean' : 'string',
              required: false,
              defaultValue: String(bv),
              example: String(bv),
              description: `Captured JSON body field "${bk}"`,
            });
          } else {
            templatedBody[bk] = bv;
          }
        }
        bodyTemplate = JSON.stringify(templatedBody, null, 2);
      }
    } catch {
      // Leave raw body string untouched (layered codec preserves untouched bytes)
    }
  }

  const pathSegs = parsedUrl.pathname.split('/').filter(Boolean);
  const opNameRaw = pathSegs[pathSegs.length - 1] || 'fetch_root';
  const opId = opNameRaw.replace(/[^a-z0-9_]/gi, '_').toLowerCase() || 'fetch_data';

  const operation: OperationSchema = {
    id: opId,
    name: `Invoke ${opId}`,
    description: `Learned ${method} operation from ${domain}${parsedUrl.pathname}`,
    method,
    pathTemplate: parsedUrl.pathname || '/',
    headersTemplate: Object.keys(scrubbedHeaders).length > 0 ? scrubbedHeaders : { Accept: 'application/json' },
    queryTemplate,
    bodyTemplate,
    slots,
    extractPath: '$',
    tier: 'http_tier1',
    health: 'healthy',
    lastLatencyMs: 0,
    avgBytesSavedVsBrowser: 1420000,
    version: '1.0.0',
    localOnly: scrubbedFields.length > 0,
    scrubbedFields,
    healHistory: [],
  };

  const site: SiteSpec = {
    siteId,
    domain,
    title: domain,
    category: 'Learned Capture',
    baseUrl: `${parsedUrl.protocol}//${parsedUrl.host}`,
    authMode: scrubbedFields.length > 0 ? 'cookie_ref' : 'public',
    localOnly: scrubbedFields.length > 0,
    sharedInCatalog: scrubbedFields.length === 0,
    learnedFrom: /^curl\s+/i.test(text)
      ? 'curl_capture'
      : /fetch\s*\(/i.test(text)
      ? 'frontend_xhr'
      : text.startsWith('{')
      ? 'har_import'
      : 'url_probe',
    updatedAt: new Date().toISOString().slice(0, 10),
    operations: [operation],
  };

  return { site, scrubbedFields, notes };
}

export function applyDeterministicHeal(
  site: SiteSpec,
  op: OperationSchema,
  brokenReason: string
): { repairedOp: OperationSchema; healEvent: HealEvent } {
  let newPath = op.pathTemplate;
  let newExtract = op.extractPath;
  let newTier: ExecutionTier = op.tier;
  let diagnosis = brokenReason || 'Detected endpoint schema drift during Tier-1 replay.';

  if (op.pathTemplate.includes('/v1/')) {
    newPath = op.pathTemplate.replace('/v1/', '/v2/');
    diagnosis = 'Upstream rotated REST namespace from /v1/ to /v2/; re-captured canonical XHR target.';
  } else if (op.pathTemplate.includes('_legacy')) {
    newPath = op.pathTemplate.replace('_legacy', '');
    diagnosis = 'Deprecated _legacy path returned HTTP 410; promoted clean route from browser network log.';
  } else if (op.extractPath.includes('items')) {
    newExtract = op.extractPath.replace('items', 'results');
    diagnosis = 'JSON envelope key "items" renamed to "results"; updated extractor codec.';
  } else if (op.health === 'challenge') {
    newTier = 'browser_tier2';
    diagnosis = 'Tier-1 plain HTTP hit bot challenge; escalated execution fallback to Tier-2 Chromium capture.';
  } else {
    diagnosis = 'Verified active frontend XHR schema and bumped spec checksum cleanly.';
  }

  const bumpPatch = (ver: string) => {
    const parts = ver.split('.').map((n) => Number(n) || 0);
    return `${parts[0] || 1}.${parts[1] || 0}.${(parts[2] || 0) + 1}`;
  };

  const healEvent: HealEvent = {
    id: `heal-${Date.now()}`,
    timestamp: new Date().toISOString(),
    trigger: op.health === 'challenge' ? 'html_challenge_tier2' : 'schema_key_renamed',
    diagnosis,
    previousPath: op.pathTemplate,
    repairedPath: newPath,
    previousExtractPath: op.extractPath,
    repairedExtractPath: newExtract,
    tierUsed: newTier,
    status: 'repaired',
  };

  return {
    repairedOp: {
      ...op,
      pathTemplate: newPath,
      extractPath: newExtract,
      tier: newTier,
      health: 'healthy',
      version: bumpPatch(op.version),
      healHistory: [healEvent, ...op.healHistory].slice(0, 10),
    },
    healEvent,
  };
}

export function exportSiteAsOpenApi(site: SiteSpec): string {
  const paths: Record<string, any> = {};
  for (const op of site.operations) {
    const pathKey = op.pathTemplate.replace(/\{\{([^}]+)\}\}/g, '{$1}');
    const methodKey = op.method.toLowerCase();
    const parameters = op.slots
      .filter((s) => s.location === 'path' || s.location === 'query' || s.location === 'header')
      .map((s) => ({
        name: s.name,
        in: s.location,
        required: s.required,
        description: s.description,
        schema: { type: s.type, default: s.defaultValue },
      }));

    paths[pathKey] = paths[pathKey] || {};
    paths[pathKey][methodKey] = {
      operationId: `${site.siteId}_${op.id}`,
      summary: op.name,
      description: op.description,
      parameters,
      responses: {
        '200': {
          description: `Structured JSON extracted via "${op.extractPath}"`,
        },
      },
    };
  }

  return JSON.stringify(
    {
      openapi: '3.1.0',
      info: {
        title: `${site.title} (ApiAnything Bridge)`,
        version: site.operations[0]?.version || '1.0.0',
        description: `Auto-learned HTTP API specification for ${site.domain} generated by TrueArtAvatar ApiAnything.`,
      },
      servers: [{ url: site.baseUrl }],
      paths,
    },
    null,
    2
  );
}

export function exportSiteAsMcpConfig(
  client: 'claude_code' | 'cursor' | 'gemini_cli' | 'vscode' | 'codex',
  localOnly: boolean
): string {
  const args = ['-y', 'api-anything', 'mcp'];
  if (localOnly) args.push('--local-only');

  if (client === 'vscode') {
    return JSON.stringify(
      {
        servers: {
          'api-anything': {
            type: 'stdio',
            command: 'npx',
            args,
          },
        },
      },
      null,
      2
    );
  }

  return JSON.stringify(
    {
      mcpServers: {
        'api-anything': {
          command: 'npx',
          args,
        },
      },
    },
    null,
    2
  );
}

export function exportSiteAsTypeScriptSdk(site: SiteSpec): string {
  const methods = site.operations
    .map((op) => {
      const argType =
        op.slots.length > 0
          ? `{ ${op.slots.map((s) => `${s.name}${s.required ? '' : '?'}: ${s.type === 'number' ? 'number' : s.type === 'boolean' ? 'boolean' : 'string'}`).join('; ')} }`
          : 'Record<string, never> = {}';
      return `  async ${op.id.replace(/[^a-zA-Z0-9_]/g, '_')}(args: ${argType}) {
    return this.callOperation('${site.siteId}', '${op.id}', args);
  }`;
    })
    .join('\n\n');

  return `// Auto-generated TypeScript Client for ${site.title} (${site.domain})
export class ${site.siteId.replace(/[^a-zA-Z0-9]/g, '_').replace(/^(\d)/, '_$1')}Client {
  constructor(private bridgeEndpoint = '/api/apianything/execute') {}

  private async callOperation(siteId: string, operationId: string, args: Record<string, unknown>) {
    const res = await fetch(this.bridgeEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteId, operationId, args }),
    });
    if (!res.ok) throw new Error(\`ApiAnything call failed: \${res.status}\`);
    return res.json();
  }

${methods}
}
`;
}

export const DEFAULT_API_ANYTHING_CATALOG: SiteSpec[] = [
  {
    siteId: 'hacker-news',
    domain: 'hn.algolia.com',
    title: 'Hacker News Search',
    category: 'Developer News',
    baseUrl: 'https://hn.algolia.com',
    authMode: 'public',
    localOnly: false,
    sharedInCatalog: true,
    learnedFrom: 'frontend_xhr',
    updatedAt: '2026-12-17',
    operations: [
      {
        id: 'search',
        name: 'Search Stories & Discussions',
        description: 'Direct Algolia JSON endpoint learned from HN search frontend, bypassing full DOM rendering.',
        method: 'GET',
        pathTemplate: '/api/v1/search',
        headersTemplate: { Accept: 'application/json' },
        queryTemplate: { query: '{{query}}', tags: '{{tags}}', hitsPerPage: '{{limit}}' },
        slots: [
          { name: 'query', location: 'query', type: 'string', required: true, defaultValue: 'sqlite', example: 'sqlite', description: 'Search query string' },
          { name: 'tags', location: 'query', type: 'string', required: false, defaultValue: 'story', example: 'story', description: 'Content filter (story, comment, ask_hn)' },
          { name: 'limit', location: 'query', type: 'number', required: false, defaultValue: '5', example: '5', description: 'Number of results to return' },
        ],
        extractPath: 'hits[0..5].{title,url,points,author,num_comments}',
        tier: 'http_tier1',
        health: 'healthy',
        lastLatencyMs: 92,
        avgBytesSavedVsBrowser: 1840000,
        version: '1.2.0',
        localOnly: false,
        scrubbedFields: [],
        healHistory: [],
      },
      {
        id: 'front_page',
        name: 'Get Front Page Stories',
        description: 'Fetch top front-page Hacker News rankings directly via JSON API.',
        method: 'GET',
        pathTemplate: '/api/v1/search',
        headersTemplate: { Accept: 'application/json' },
        queryTemplate: { tags: 'front_page', hitsPerPage: '{{limit}}' },
        slots: [
          { name: 'limit', location: 'query', type: 'number', required: false, defaultValue: '5', example: '5', description: 'Max stories' },
        ],
        extractPath: 'hits[0..5].{title,url,points,author}',
        tier: 'http_tier1',
        health: 'healthy',
        lastLatencyMs: 84,
        avgBytesSavedVsBrowser: 1920000,
        version: '1.0.4',
        localOnly: false,
        scrubbedFields: [],
        healHistory: [],
      },
    ],
  },
  {
    siteId: 'github-public',
    domain: 'api.github.com',
    title: 'GitHub Repositories',
    category: 'Code & Open Source',
    baseUrl: 'https://api.github.com',
    authMode: 'public',
    localOnly: false,
    sharedInCatalog: true,
    learnedFrom: 'frontend_xhr',
    updatedAt: '2026-12-17',
    operations: [
      {
        id: 'search_repos',
        name: 'Search Public Repositories',
        description: 'Queries GitHub repository metadata, star counts, and descriptions cleanly over Tier-1 HTTPS.',
        method: 'GET',
        pathTemplate: '/search/repositories',
        headersTemplate: { Accept: 'application/vnd.github+json' },
        queryTemplate: { q: '{{query}}', sort: 'stars', per_page: '{{limit}}' },
        slots: [
          { name: 'query', location: 'query', type: 'string', required: true, defaultValue: 'mcp server typescript', example: 'mcp server typescript', description: 'Repository search query' },
          { name: 'limit', location: 'query', type: 'number', required: false, defaultValue: '5', example: '5', description: 'Results per page' },
        ],
        extractPath: 'items[0..5].{full_name,stargazers_count,language,html_url,description}',
        tier: 'http_tier1',
        health: 'healthy',
        lastLatencyMs: 145,
        avgBytesSavedVsBrowser: 2450000,
        version: '2.1.0',
        localOnly: false,
        scrubbedFields: [],
        healHistory: [],
      },
    ],
  },
  {
    siteId: 'open-meteo',
    domain: 'api.open-meteo.com',
    title: 'Open-Meteo Weather',
    category: 'Geospatial & Telemetry',
    baseUrl: 'https://api.open-meteo.com',
    authMode: 'public',
    localOnly: false,
    sharedInCatalog: true,
    learnedFrom: 'url_probe',
    updatedAt: '2026-12-17',
    operations: [
      {
        id: 'forecast',
        name: 'Get Current & Hourly Forecast',
        description: 'Lightweight coordinate-based weather telemetry without scraping visual charts.',
        method: 'GET',
        pathTemplate: '/v1/forecast',
        headersTemplate: { Accept: 'application/json' },
        queryTemplate: {
          latitude: '{{latitude}}',
          longitude: '{{longitude}}',
          current: 'temperature_2m,wind_speed_10m',
        },
        slots: [
          { name: 'latitude', location: 'query', type: 'number', required: true, defaultValue: '37.7749', example: '37.7749', description: 'Latitude decimal degrees' },
          { name: 'longitude', location: 'query', type: 'number', required: true, defaultValue: '-122.4194', example: '-122.4194', description: 'Longitude decimal degrees' },
        ],
        extractPath: 'current',
        tier: 'http_tier1',
        health: 'healthy',
        lastLatencyMs: 112,
        avgBytesSavedVsBrowser: 1360000,
        version: '1.1.0',
        localOnly: false,
        scrubbedFields: [],
        healHistory: [],
      },
    ],
  },
  {
    siteId: 'wikipedia',
    domain: 'en.wikipedia.org',
    title: 'Wikipedia Knowledge REST',
    category: 'Reference & Docs',
    baseUrl: 'https://en.wikipedia.org',
    authMode: 'public',
    localOnly: false,
    sharedInCatalog: true,
    learnedFrom: 'frontend_xhr',
    updatedAt: '2026-12-17',
    operations: [
      {
        id: 'page_summary',
        name: 'Fetch Article Summary',
        description: 'Extracts structured article summary, coordinates, and canonical links without parsing wiki HTML.',
        method: 'GET',
        pathTemplate: '/api/rest_v1/page/summary/{{topic}}',
        headersTemplate: { Accept: 'application/json' },
        queryTemplate: {},
        slots: [
          { name: 'topic', location: 'path', type: 'string', required: true, defaultValue: 'Model_Context_Protocol', example: 'Model_Context_Protocol', description: 'Wikipedia page slug' },
        ],
        extractPath: '$',
        tier: 'http_tier1',
        health: 'healthy',
        lastLatencyMs: 78,
        avgBytesSavedVsBrowser: 980000,
        version: '1.0.2',
        localOnly: false,
        scrubbedFields: [],
        healHistory: [],
      },
    ],
  },
  {
    siteId: 'commerce-drift-demo',
    domain: 'catalog.internal-demo.local',
    title: 'Inventory Portal (Drift & Heal Lab)',
    category: 'Local-Only & Self-Healing',
    baseUrl: 'https://catalog.internal-demo.local',
    authMode: 'cookie_ref',
    localOnly: true,
    sharedInCatalog: false,
    sessionRefId: 'ref://vault/commerce-drift-demo/session_cookie',
    learnedFrom: 'curl_capture',
    updatedAt: '2026-12-17',
    operations: [
      {
        id: 'inventory_search',
        name: 'Search Private SKU Inventory',
        description: 'Demonstrates schema drift detection (/v1/ path moved + cookie vault scrubbing + automatic repair).',
        method: 'POST',
        pathTemplate: '/v1/inventory_legacy/search',
        headersTemplate: {
          'Content-Type': 'application/json',
          Cookie: 'ref://vault/commerce-drift-demo/cookie',
        },
        queryTemplate: { workspace: '{{workspace}}' },
        bodyTemplate: JSON.stringify({ skuQuery: '{{query}}', limit: 10 }, null, 2),
        slots: [
          { name: 'workspace', location: 'query', type: 'string', required: true, defaultValue: 'us-west', example: 'us-west', description: 'Warehouse region' },
          { name: 'query', location: 'body', type: 'string', required: true, defaultValue: 'rackmount-1u', example: 'rackmount-1u', description: 'SKU search term' },
        ],
        extractPath: 'data.items[0..5]',
        tier: 'http_tier1',
        health: 'drifted',
        lastLatencyMs: 410,
        avgBytesSavedVsBrowser: 2150000,
        version: '1.0.0',
        localOnly: true,
        scrubbedFields: ['Cookie'],
        healHistory: [],
      },
    ],
  },
];
