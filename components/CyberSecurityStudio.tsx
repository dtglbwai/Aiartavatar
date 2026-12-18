import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  RefreshCw,
  Ban,
  CheckCircle2,
  AlertTriangle,
  Search,
  Play,
  Sliders,
  KeyRound,
  Activity,
  Trash2,
} from 'lucide-react';
import {
  sanitizeRenderHtml,
  compileSafeRegex,
  safeExternalUrl,
  setInMemoryAdminToken,
  getInMemoryAdminToken,
  getSecurityRequestHeaders,
} from '../utils/clientSecurity';

interface CyberSecurityStudioProps {
  onBack?: () => void;
}

interface SecurityEventItem {
  id: string;
  timestamp: string;
  ip: string;
  method: string;
  path: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  action: 'blocked' | 'monitored' | 'allowed';
  detail: string;
}

interface SecurityPolicyState {
  wafEnforcement: 'block' | 'monitor';
  strictOriginGuard: boolean;
  blockPrivateSsrf: boolean;
  blockPrototypePollution: boolean;
  rateLimitGeneralRpm: number;
  rateLimitAiRpm: number;
  rateLimitMediaRpm: number;
  autoQuarantineThreshold: number;
}

interface SecurityOverviewResponse {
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
  policy: SecurityPolicyState;
  adminAuth: {
    envConfigured: boolean;
    claimed: boolean;
  };
  recentEvents: SecurityEventItem[];
  isAdmin: boolean;
}

interface SafeguardRuleRow {
  id: string;
  control: string;
  scope: string;
  mechanism: string;
  status: 'Active' | 'Monitoring';
}

interface ProbeTestResult {
  id: string;
  label: string;
  vector: string;
  expected: string;
  actual: string;
  passed: boolean;
  timestamp: string;
}

type SecurityTab = 'overview' | 'policy' | 'events' | 'lab';

const CyberSecurityStudio: React.FC<CyberSecurityStudioProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<SecurityTab>('overview');
  const [overview, setOverview] = useState<SecurityOverviewResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  // Admin unlock / first-run claim state (token kept strictly in React/JS memory)
  const [adminToken, setAdminToken] = useState<string | null>(() => getInMemoryAdminToken());
  const [passcodeInput, setPasscodeInput] = useState<string>('');
  const [authBusy, setAuthBusy] = useState<boolean>(false);

  // Policy draft state
  const [policyDraft, setPolicyDraft] = useState<SecurityPolicyState>({
    wafEnforcement: 'block',
    strictOriginGuard: true,
    blockPrivateSsrf: true,
    blockPrototypePollution: true,
    rateLimitGeneralRpm: 240,
    rateLimitAiRpm: 60,
    rateLimitMediaRpm: 25,
    autoQuarantineThreshold: 12,
  });
  const [savingPolicy, setSavingPolicy] = useState<boolean>(false);

  // Event filter & IP quarantine form
  const [eventFilter, setEventFilter] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [manualBlockIp, setManualBlockIp] = useState<string>('');
  const [manualBlockReason, setManualBlockReason] = useState<string>('Suspicious automated traffic');

  // Verification lab results
  const [probeResults, setProbeResults] = useState<ProbeTestResult[]>([]);
  const [runningProbes, setRunningProbes] = useState<boolean>(false);

  const showNotice = (msg: string) => {
    setNoticeMsg(msg);
    setTimeout(() => setNoticeMsg(null), 4000);
  };

  const fetchOverview = useCallback(async () => {
    try {
      setErrorMsg(null);
      const res = await fetch('/api/security/overview', {
        headers: getSecurityRequestHeaders(),
      });
      if (!res.ok) {
        throw new Error(`Security API returned status ${res.status}`);
      }
      const data: SecurityOverviewResponse = await res.json();
      setOverview(data);
      setPolicyDraft(data.policy);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load security overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    setAuthBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/security/admin/claim', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not claim admin passcode.');
      setInMemoryAdminToken(data.token);
      setAdminToken(data.token);
      setPasscodeInput('');
      showNotice('Admin security passcode claimed and session unlocked.');
      await fetchOverview();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to claim admin passcode.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUnlockAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    setAuthBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/security/admin/login', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid admin passcode.');
      setInMemoryAdminToken(data.token);
      setAdminToken(data.token);
      setPasscodeInput('');
      showNotice('Admin controls unlocked for this browser session.');
      await fetchOverview();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLockAdmin = () => {
    setInMemoryAdminToken(null);
    setAdminToken(null);
    showNotice('Admin session locked.');
    fetchOverview();
  };

  const handleSavePolicy = async () => {
    setSavingPolicy(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/security/policy', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(policyDraft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Policy update failed.');
      showNotice('Security firewall & rate-limit policy updated.');
      await fetchOverview();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update security policy.');
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleBlocklistAction = async (action: 'block' | 'unblock', targetIp: string) => {
    setErrorMsg(null);
    try {
      const res = await fetch('/api/security/blocklist', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ action, targetIp, reason: manualBlockReason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Blocklist update failed.');
      if (action === 'block') setManualBlockIp('');
      showNotice(action === 'block' ? `Quarantined ${targetIp}` : `Removed ${targetIp} from quarantine`);
      await fetchOverview();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not update quarantine list.');
    }
  };

  const runSecuritySelfTests = async () => {
    setRunningProbes(true);
    const results: ProbeTestResult[] = [];
    const nowLabel = () => new Date().toLocaleTimeString([], { hour12: false });

    // 1. Prototype Pollution WAF Probe
    try {
      const res = await fetch('/api/security/self-test', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: '{"__proto__":{"isAdmin":true}}',
      });
      results.push({
        id: 'proto',
        label: 'Prototype Pollution Payload',
        vector: '{"__proto__": {"isAdmin": true}}',
        expected: 'Blocked (403)',
        actual: res.status === 403 ? 'Blocked (403)' : `Status ${res.status}`,
        passed: res.status === 403,
        timestamp: nowLabel(),
      });
    } catch (err: any) {
      results.push({
        id: 'proto',
        label: 'Prototype Pollution Payload',
        vector: '{"__proto__": {"isAdmin": true}}',
        expected: 'Blocked (403)',
        actual: err?.message || 'Error',
        passed: false,
        timestamp: nowLabel(),
      });
    }

    // 2. NoSQL Operator Injection WAF Probe
    try {
      const res = await fetch('/api/security/self-test', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ filter: { $gt: '' } }),
      });
      results.push({
        id: 'nosql',
        label: 'NoSQL Operator Injection',
        vector: '{"filter": {"$gt": ""}}',
        expected: 'Blocked (403)',
        actual: res.status === 403 ? 'Blocked (403)' : `Status ${res.status}`,
        passed: res.status === 403,
        timestamp: nowLabel(),
      });
    } catch {
      results.push({
        id: 'nosql',
        label: 'NoSQL Operator Injection',
        vector: '{"filter": {"$gt": ""}}',
        expected: 'Blocked (403)',
        actual: 'Network error',
        passed: false,
        timestamp: nowLabel(),
      });
    }

    // 3. Cloud Metadata SSRF Probe
    try {
      const res = await fetch('/api/security/self-test', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          probeType: 'ssrf',
          targetUrl: 'http://169.254.169.254/latest/meta-data/',
        }),
      });
      results.push({
        id: 'ssrf',
        label: 'Private Metadata SSRF',
        vector: 'http://169.254.169.254/latest/meta-data/',
        expected: 'Blocked (403)',
        actual: res.status === 403 ? 'Blocked (403)' : `Status ${res.status}`,
        passed: res.status === 403,
        timestamp: nowLabel(),
      });
    } catch {
      results.push({
        id: 'ssrf',
        label: 'Private Metadata SSRF',
        vector: 'http://169.254.169.254/latest/meta-data/',
        expected: 'Blocked (403)',
        actual: 'Network error',
        passed: false,
        timestamp: nowLabel(),
      });
    }

    // 4. Path Traversal Probe
    try {
      const res = await fetch('/api/autoshorts/v1/tasks/..%2f..%2fetc%2fpasswd', {
        headers: getSecurityRequestHeaders(),
      });
      results.push({
        id: 'traversal',
        label: 'Path Traversal URL Probe',
        vector: '/api/autoshorts/v1/tasks/../../etc/passwd',
        expected: 'Blocked (403)',
        actual: res.status === 403 ? 'Blocked (403)' : `Status ${res.status}`,
        passed: res.status === 403,
        timestamp: nowLabel(),
      });
    } catch {
      results.push({
        id: 'traversal',
        label: 'Path Traversal URL Probe',
        vector: '/api/autoshorts/v1/tasks/../../etc/passwd',
        expected: 'Blocked (403)',
        actual: 'Network error',
        passed: false,
        timestamp: nowLabel(),
      });
    }

    // 5. Client HTML XSS Sanitizer Check
    const xssSample = '<div class="clip"><img src="x" onerror="alert(1)"><script>fetch("/steal")</script></div>';
    const sanitized = sanitizeRenderHtml(xssSample);
    const xssSafe = !sanitized.includes('<script') && !sanitized.includes('onerror');
    results.push({
      id: 'xss',
      label: 'Client HTML XSS Sanitizer',
      vector: '<img src=x onerror=alert(1)><script>...</script>',
      expected: 'Script & event handler stripped',
      actual: xssSafe ? 'Stripped cleanly' : 'Unsafe output',
      passed: xssSafe,
      timestamp: nowLabel(),
    });

    // 6. Client URL Scheme & ReDoS Guard Check
    const unsafeHref = safeExternalUrl('javascript:alert(document.cookie)');
    const redosCheck = compileSafeRegex('(a+)+b', 'g');
    const clientGuardsPassed = unsafeHref === null && redosCheck.regex === null;
    results.push({
      id: 'redos_url',
      label: 'URL Scheme & ReDoS Guard',
      vector: 'javascript:... + (a+)+b',
      expected: 'Rejected before execution',
      actual: clientGuardsPassed ? 'Rejected safely' : 'Bypassed',
      passed: clientGuardsPassed,
      timestamp: nowLabel(),
    });

    setProbeResults(results);
    setRunningProbes(false);
    await fetchOverview();
  };

  const safeguardRows: SafeguardRuleRow[] = useMemo(
    () => [
      {
        id: 'waf',
        control: 'Payload & Prototype Pollution WAF',
        scope: 'All /api/* JSON & query inputs',
        mechanism: 'Blocks __proto__, constructor, prototype, NoSQL $operators, and strict-field XSS/shell chains',
        status: overview?.policy.wafEnforcement === 'monitor' ? 'Monitoring' : 'Active',
      },
      {
        id: 'csrf',
        control: 'Cross-Site Request & Origin Guard',
        scope: 'POST / PUT / PATCH / DELETE routes',
        mechanism: 'Enforces matching Origin / Host headers or signed Bearer / session headers',
        status: overview?.policy.strictOriginGuard === false ? 'Monitoring' : 'Active',
      },
      {
        id: 'ratelimit',
        control: 'Tiered Sliding-Window Rate Limiter',
        scope: 'General, AI Compute, FFmpeg Binary & Auth tiers',
        mechanism: 'Per-IP request budgeting with Retry-After headers and automatic scanner quarantine',
        status: 'Active',
      },
      {
        id: 'ssrf',
        control: 'SSRF & Redirect-Safe Proxy Guard',
        scope: '/api/autoshorts/proxy-media & URL validators',
        mechanism: 'HTTPS-only verified host allowlist, redirect: error, and private/metadata CIDR blocking',
        status: overview?.policy.blockPrivateSsrf === false ? 'Monitoring' : 'Active',
      },
      {
        id: 'confinement',
        control: 'FFmpeg Temp Path Confinement & Magic-Byte Check',
        scope: '/api/media/probe, /render-frames, /transcode',
        mechanism: 'path.resolve base boundary check, PNG header verification, 55MB cap, redacted error paths',
        status: 'Active',
      },
      {
        id: 'sandbox',
        control: 'DOMParser HTML Sanitizer & Opaque Iframe Sandbox',
        scope: 'HyperCodec composition viewport & external links',
        mechanism: 'Drops allow-same-origin, seeks via postMessage, strips <script>/on* events, blocks javascript: URIs',
        status: 'Active',
      },
      {
        id: 'redos',
        control: 'ReDoS Nested-Quantifier Circuit Breaker',
        scope: 'DevKit Regex Tester & Okapi SRX segmentation',
        mechanism: 'Pattern length bounds and exponential backtracking AST check prior to RegExp compilation',
        status: 'Active',
      },
      {
        id: 'firestore',
        control: 'Firestore Split Ownership & Security Audit Rules',
        scope: 'users, generations, modules, securityLogs',
        mechanism: 'Verifies resource.data.userId on update/delete and restricts admin collections to admin claims',
        status: 'Active',
      },
    ],
    [overview]
  );

  const filteredEvents = useMemo(() => {
    const events = overview?.recentEvents || [];
    const q = eventFilter.trim().toLowerCase();
    return events.filter((e) => {
      const matchesSeverity = severityFilter === 'all' || e.severity === severityFilter;
      const matchesQuery =
        !q ||
        e.path.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.detail.toLowerCase().includes(q) ||
        e.ip.toLowerCase().includes(q);
      return matchesSeverity && matchesQuery;
    });
  }, [overview, eventFilter, severityFilter]);

  const needsClaim = overview ? !overview.adminAuth.envConfigured && !overview.adminAuth.claimed : false;
  const isAdminUnlocked = Boolean(overview?.isAdmin && adminToken);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-100 overflow-y-auto">
      {/* Top Bar */}
      <header className="px-6 py-4 bg-[#080b18] border-b border-white/10 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap truncate">
              TrueArtAvatar CyberShield
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={fetchOverview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          {isAdminUnlocked && (
            <button
              onClick={handleLockAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-medium text-slate-200 transition whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Admin</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-6 py-6 space-y-6">
        {/* Notifications & Errors */}
        {noticeMsg && (
          <div className="px-4 py-2.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-200 text-xs flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              {noticeMsg}
            </span>
          </div>
        )}
        {errorMsg && (
          <div className="px-4 py-2.5 rounded-lg bg-rose-950/60 border border-rose-500/30 text-rose-200 text-xs flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              {errorMsg}
            </span>
            <button onClick={() => setErrorMsg(null)} className="text-rose-300 hover:text-white font-semibold">
              Dismiss
            </button>
          </div>
        )}

        {/* KPI Summary Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400 font-medium">Firewall Mode</div>
            <div className="mt-1.5 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-lg font-bold text-white">
                {overview?.policy.wafEnforcement === 'monitor' ? 'Monitor Only' : 'Enforcing Block'}
              </span>
            </div>
            <div className="mt-1 text-xs text-slate-400 font-mono tabular-nums">
              {safeguardRows.length} active layers
            </div>
          </div>

          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400 font-medium">API Requests Inspected</div>
            <div className="mt-1.5 text-2xl font-bold text-white font-mono tabular-nums">
              {loading ? '...' : (overview?.inspectedApiRequests ?? 0).toLocaleString()}
            </div>
            <div className="mt-1 text-xs text-slate-400 font-mono tabular-nums">
              {(overview?.totalRequests ?? 0).toLocaleString()} total HTTP hits
            </div>
          </div>

          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400 font-medium">Threats Blocked</div>
            <div className="mt-1.5 text-2xl font-bold text-amber-400 font-mono tabular-nums">
              {loading ? '...' : (overview?.blockedRequests ?? 0).toLocaleString()}
            </div>
            <div className="mt-1 text-xs text-slate-400 font-mono tabular-nums">
              {overview?.injectionBlocked ?? 0} WAF · {overview?.ssrfBlocked ?? 0} SSRF · {overview?.csrfBlocked ?? 0} CSRF
            </div>
          </div>

          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4">
            <div className="text-xs text-slate-400 font-medium">Rate Limits & Quarantine</div>
            <div className="mt-1.5 text-2xl font-bold text-white font-mono tabular-nums">
              {loading ? '...' : (overview?.rateLimitedRequests ?? 0).toLocaleString()}
            </div>
            <div className="mt-1 text-xs text-slate-400 font-mono tabular-nums">
              {(overview?.quarantinedIps.length ?? 0)} quarantined IPs
            </div>
          </div>
        </section>

        {/* Admin Access Gate (Inline First-Run Claim or Session Unlock) */}
        {!isAdminUnlocked && (
          <section className="bg-[#0b101d] border border-white/10 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  {needsClaim
                    ? 'Claim Initial Security Admin Passcode'
                    : 'Unlock Admin Policy & Blocklist Controls'}
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-2xl">
                {needsClaim
                  ? 'No ADMIN_PASSCODE environment secret is set yet. Create an initial passcode (min 10 characters) to lock admin ownership via server-side scrypt hashing, or set ADMIN_PASSCODE in Settings > Secrets.'
                  : 'Enter your Security Admin passcode to modify firewall rules or manage IP quarantines. Session tokens remain strictly in browser memory.'}
              </p>
            </div>

            <form
              onSubmit={needsClaim ? handleClaimAdmin : handleUnlockAdmin}
              className="flex items-center gap-2 shrink-0"
            >
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder={needsClaim ? 'Set admin passcode (10+ chars)' : 'Enter admin passcode'}
                minLength={needsClaim ? 10 : 1}
                required
                className="w-56 px-3 py-2 rounded-lg bg-[#050711] border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
              />
              <button
                type="submit"
                disabled={authBusy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white transition whitespace-nowrap shrink-0"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>{authBusy ? 'Verifying...' : needsClaim ? 'Claim Admin' : 'Unlock'}</span>
              </button>
            </form>
          </section>
        )}

        {/* Segmented Navigation Bar */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#0b101d] border border-white/10 rounded-lg w-fit">
          {[
            { id: 'overview', label: 'Safeguards Matrix', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
            { id: 'policy', label: 'WAF & Rate Limits', icon: <Sliders className="w-3.5 h-3.5" /> },
            { id: 'events', label: 'Threat Log & IPs', icon: <Activity className="w-3.5 h-3.5" /> },
            { id: 'lab', label: 'Verification Lab', icon: <Play className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SecurityTab)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: Safeguards Matrix */}
        {activeTab === 'overview' && (
          <section className="bg-[#0b101d] border border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-white">Active Platform Safeguards</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Server-side and client-side defenses enforced across API routes, FFmpeg processors, and browser viewports.
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveTab('lab');
                  runSecuritySelfTests();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run Live Verification</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 font-medium bg-[#080b18]">
                    <th className="py-3 px-4">Control</th>
                    <th className="py-3 px-4">Protected Surface</th>
                    <th className="py-3 px-4">Enforcement Mechanism</th>
                    <th className="py-3 px-4 text-right">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {safeguardRows.map((row) => (
                    <tr key={row.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4 font-semibold text-white whitespace-nowrap">{row.control}</td>
                      <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">{row.scope}</td>
                      <td className="py-3 px-4 text-slate-400">{row.mechanism}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            row.status === 'Active' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: WAF Policy & Rate Limits */}
        {activeTab === 'policy' && (
          <section className="bg-[#0b101d] border border-white/10 rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">Firewall Enforcement & Rate-Limit Thresholds</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Changes apply immediately to all incoming requests on the Express server.
                </p>
              </div>
              <button
                onClick={handleSavePolicy}
                disabled={!isAdminUnlocked || savingPolicy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-semibold text-white transition whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{savingPolicy ? 'Saving...' : 'Save Policy'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-3">
                <label className="block text-xs font-medium text-slate-300">WAF Enforcement Mode</label>
                <div className="flex items-center gap-2">
                  {(['block', 'monitor'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      disabled={!isAdminUnlocked}
                      onClick={() => setPolicyDraft((p) => ({ ...p, wafEnforcement: mode }))}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition whitespace-nowrap ${
                        policyDraft.wafEnforcement === mode
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-[#050711] border-white/10 text-slate-300 hover:text-white'
                      } disabled:opacity-50`}
                    >
                      {mode === 'block' ? 'Enforce Block (Recommended)' : 'Monitor Only'}
                    </button>
                  ))}
                </div>

                <label className="flex items-center justify-between gap-3 pt-2 text-xs text-slate-200 cursor-pointer">
                  <span>Strict Origin & CSRF Header Guard</span>
                  <input
                    type="checkbox"
                    disabled={!isAdminUnlocked}
                    checked={policyDraft.strictOriginGuard}
                    onChange={(e) => setPolicyDraft((p) => ({ ...p, strictOriginGuard: e.target.checked }))}
                    className="accent-indigo-500 w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 text-xs text-slate-200 cursor-pointer">
                  <span>Block Private / Metadata SSRF Targets</span>
                  <input
                    type="checkbox"
                    disabled={!isAdminUnlocked}
                    checked={policyDraft.blockPrivateSsrf}
                    onChange={(e) => setPolicyDraft((p) => ({ ...p, blockPrivateSsrf: e.target.checked }))}
                    className="accent-indigo-500 w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 text-xs text-slate-200 cursor-pointer">
                  <span>Block Prototype Pollution Keys</span>
                  <input
                    type="checkbox"
                    disabled={!isAdminUnlocked}
                    checked={policyDraft.blockPrototypePollution}
                    onChange={(e) => setPolicyDraft((p) => ({ ...p, blockPrototypePollution: e.target.checked }))}
                    className="accent-indigo-500 w-4 h-4"
                  />
                </label>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">General API Limit (requests / min)</span>
                    <span className="font-mono tabular-nums text-white">{policyDraft.rateLimitGeneralRpm}</span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={600}
                    step={10}
                    disabled={!isAdminUnlocked}
                    value={policyDraft.rateLimitGeneralRpm}
                    onChange={(e) => setPolicyDraft((p) => ({ ...p, rateLimitGeneralRpm: Number(e.target.value) }))}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">AI Compute Endpoints (requests / min)</span>
                    <span className="font-mono tabular-nums text-white">{policyDraft.rateLimitAiRpm}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={200}
                    step={5}
                    disabled={!isAdminUnlocked}
                    value={policyDraft.rateLimitAiRpm}
                    onChange={(e) => setPolicyDraft((p) => ({ ...p, rateLimitAiRpm: Number(e.target.value) }))}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">FFmpeg & Media Binary Jobs (requests / min)</span>
                    <span className="font-mono tabular-nums text-white">{policyDraft.rateLimitMediaRpm}</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={80}
                    step={5}
                    disabled={!isAdminUnlocked}
                    value={policyDraft.rateLimitMediaRpm}
                    onChange={(e) => setPolicyDraft((p) => ({ ...p, rateLimitMediaRpm: Number(e.target.value) }))}
                    className="w-full accent-indigo-500"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: Threat Event Feed & IP Blocklist */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            {/* Quarantine List */}
            <section className="bg-[#0b101d] border border-white/10 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">IP Quarantine Manager</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Block abusive client IPs or lift automatic scanner quarantines.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={manualBlockIp}
                    onChange={(e) => setManualBlockIp(e.target.value)}
                    placeholder="IPv4 / IPv6 address"
                    disabled={!isAdminUnlocked}
                    className="px-3 py-1.5 rounded-lg bg-[#050711] border border-white/15 text-xs text-white placeholder-slate-500 w-40 font-mono"
                  />
                  <input
                    type="text"
                    value={manualBlockReason}
                    onChange={(e) => setManualBlockReason(e.target.value)}
                    placeholder="Reason"
                    disabled={!isAdminUnlocked}
                    className="px-3 py-1.5 rounded-lg bg-[#050711] border border-white/15 text-xs text-white placeholder-slate-500 w-48"
                  />
                  <button
                    onClick={() => handleBlocklistAction('block', manualBlockIp)}
                    disabled={!isAdminUnlocked || !manualBlockIp.trim()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-xs font-semibold text-white transition whitespace-nowrap shrink-0"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Quarantine IP</span>
                  </button>
                </div>
              </div>

              {(overview?.quarantinedIps.length ?? 0) === 0 ? (
                <div className="text-xs text-slate-400 py-4 border-t border-white/10">
                  No IP addresses are currently quarantined.
                </div>
              ) : (
                <div className="overflow-x-auto border-t border-white/10">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-slate-400 border-b border-white/10">
                        <th className="py-2.5 px-3">IP Address</th>
                        <th className="py-2.5 px-3">Reason</th>
                        <th className="py-2.5 px-3">Blocked At</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {overview?.quarantinedIps.map((q) => (
                        <tr key={q.ip}>
                          <td className="py-2.5 px-3 font-mono text-white">{q.ip}</td>
                          <td className="py-2.5 px-3 text-slate-300">{q.reason}</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-slate-400">
                            {new Date(q.blockedAt).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              disabled={!isAdminUnlocked}
                              onClick={() => handleBlocklistAction('unblock', q.ip)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Recent Security Events */}
            <section className="bg-[#0b101d] border border-white/10 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-white">Security Event Audit Feed</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={eventFilter}
                      onChange={(e) => setEventFilter(e.target.value)}
                      placeholder="Filter path, category, IP..."
                      className="pl-8 pr-3 py-1.5 rounded-lg bg-[#050711] border border-white/15 text-xs text-white placeholder-slate-500 w-56"
                    />
                  </div>
                  <select
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-[#050711] border border-white/15 text-xs text-slate-200"
                  >
                    <option value="all">All Severities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              {filteredEvents.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No matching security events recorded yet. Run the Verification Lab probes to validate live logging.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#080b18] border-b border-white/10 text-slate-400">
                        <th className="py-2.5 px-4">Time</th>
                        <th className="py-2.5 px-4">Category</th>
                        <th className="py-2.5 px-4">Route</th>
                        <th className="py-2.5 px-4">IP</th>
                        <th className="py-2.5 px-4">Detail</th>
                        <th className="py-2.5 px-4 text-right">Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredEvents.map((ev) => (
                        <tr key={ev.id} className="hover:bg-white/[0.02]">
                          <td className="py-2.5 px-4 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                            {new Date(ev.timestamp).toLocaleTimeString([], { hour12: false })}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-slate-200 whitespace-nowrap">
                            {ev.category}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-slate-300 whitespace-nowrap">
                            {ev.method} {ev.path}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-slate-400 whitespace-nowrap">
                            {ev.ip}
                          </td>
                          <td className="py-2.5 px-4 text-slate-300">{ev.detail}</td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <span
                              className={`font-semibold ${
                                ev.action === 'blocked'
                                  ? 'text-rose-400'
                                  : ev.action === 'monitored'
                                  ? 'text-amber-400'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {ev.action}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 4: Verification Lab */}
        {activeTab === 'lab' && (
          <section className="bg-[#0b101d] border border-white/10 rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">Interactive Anti-Hacking Safeguard Verification</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Send controlled test payloads through the live WAF middleware and client sanitizers to verify real blocking behavior.
                </p>
              </div>
              <button
                onClick={runSecuritySelfTests}
                disabled={runningProbes}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white transition whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{runningProbes ? 'Running Probes...' : 'Run All 6 Verification Probes'}</span>
              </button>
            </div>

            {probeResults.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Click "Run All 6 Verification Probes" to test prototype pollution, NoSQL injection, SSRF, path traversal, XSS sanitization, and ReDoS guards.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#080b18] border-b border-white/10 text-slate-400">
                      <th className="py-2.5 px-4">Safeguard Test</th>
                      <th className="py-2.5 px-4">Test Vector</th>
                      <th className="py-2.5 px-4">Expected</th>
                      <th className="py-2.5 px-4">Observed</th>
                      <th className="py-2.5 px-4 text-right">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {probeResults.map((res) => (
                      <tr key={res.id}>
                        <td className="py-3 px-4 font-semibold text-white whitespace-nowrap">{res.label}</td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-300">{res.vector}</td>
                        <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{res.expected}</td>
                        <td className="py-3 px-4 font-mono text-slate-200 whitespace-nowrap">{res.actual}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {res.passed ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                              <ShieldAlert className="w-3.5 h-3.5" />
                              Attention
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default CyberSecurityStudio;
