import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Play,
  Plus,
  RefreshCw,
  Terminal,
  Code2,
  Copy,
  Check,
  Download,
  Wrench,
  Search,
  Lock,
  Cpu,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  DEFAULT_API_ANYTHING_CATALOG,
  SiteSpec,
  OperationSchema,
  ExecutionResult,
  SessionVaultEntry,
  compileLayeredRequest,
  extractResponseByPath,
  parseRawCaptureToSpec,
  applyDeterministicHeal,
  validateOperationSchema,
  exportSiteAsOpenApi,
  exportSiteAsMcpConfig,
  exportSiteAsTypeScriptSdk,
} from '../utils/apiAnythingEngine';
import { getSecurityRequestHeaders } from '../utils/clientSecurity';

interface ApiAnythingStudioProps {
  onBack?: () => void;
}

type StudioView = 'runner' | 'capture' | 'heal' | 'mcp' | 'cli' | 'export';
type McpToolName = 'list_sites' | 'list_operations' | 'call_operation' | 'login';
type McpClientType = 'claude_code' | 'cursor' | 'gemini_cli' | 'vscode' | 'codex';

interface CliEntry {
  id: string;
  command: string;
  stdout: string;
  stderr?: string;
  timestamp: string;
}

const SAMPLE_CAPTURES: { label: string; content: string }[] = [
  {
    label: 'GitHub Trending Search (cURL)',
    content: `curl "https://api.github.com/search/repositories?q=api+agent&sort=stars&per_page=5" \\\n  -H "Accept: application/vnd.github+json" \\\n  -H "Authorization: Bearer ghp_example_secret_token_9912"`,
  },
  {
    label: 'Authenticated SaaS Portal (fetch)',
    content: `fetch("https://app.acmeanalytics.com/api/v1/reports?range=30d&format=json", {\n  method: "GET",\n  headers: {\n    "Cookie": "session_id=s_9981239912; csrf=abc123",\n    "X-CSRF-Token": "tok_live_8812"\n  }\n})`,
  },
  {
    label: 'Wikipedia REST Endpoint (URL)',
    content: `https://en.wikipedia.org/api/rest_v1/page/summary/Application_programming_interface`,
  },
];

export const ApiAnythingStudio: React.FC<ApiAnythingStudioProps> = ({ onBack }) => {
  const [sites, setSites] = useState<SiteSpec[]>(DEFAULT_API_ANYTHING_CATALOG);
  const [selectedSiteId, setSelectedSiteId] = useState<string>(DEFAULT_API_ANYTHING_CATALOG[0].siteId);
  const [selectedOpId, setSelectedOpId] = useState<string>(DEFAULT_API_ANYTHING_CATALOG[0].operations[0].id);
  const [activeView, setActiveView] = useState<StudioView>('runner');
  const [siteFilter, setSiteFilter] = useState<string>('');
  const [localOnlyMode, setLocalOnlyMode] = useState<boolean>(false);

  // Runner parameters & execution state
  const [paramValues, setParamValues] = useState<Record<string, string>>({});
  const [dryRunMode, setDryRunMode] = useState<boolean>(false);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);
  const [responseTab, setResponseTab] = useState<'extracted' | 'raw' | 'codec'>('extracted');

  // Capture & Learn state
  const [captureInput, setCaptureInput] = useState<string>(SAMPLE_CAPTURES[0].content);
  const [captureHint, setCaptureHint] = useState<string>('');
  const [isLearningAi, setIsLearningAi] = useState<boolean>(false);
  const [learnNotice, setLearnNotice] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  // Self-healing state
  const [isHealing, setIsHealing] = useState<boolean>(false);
  const [healNotice, setHealNotice] = useState<string | null>(null);

  // Session Vault (--local-only in-memory credential references)
  const [vaultEntries, setVaultEntries] = useState<SessionVaultEntry[]>([
    {
      refId: 'ref://vault/commerce-drift-demo/cookie',
      siteId: 'commerce-drift-demo',
      domain: 'catalog.internal-demo.local',
      authType: 'cookie',
      headerName: 'Cookie',
      maskedPreview: 'sess_••••••••••••9a4c (in-memory only)',
      attachedAt: '2026-12-17',
      localOnlyLocked: true,
      rawValueInMemoryOnly: 'sess_local_demo_vault_token_9a4c',
    },
  ]);
  const [loginSiteTarget, setLoginSiteTarget] = useState<string>('commerce-drift-demo');
  const [loginHeaderName, setLoginHeaderName] = useState<string>('Cookie');
  const [loginSecretValue, setLoginSecretValue] = useState<string>('');

  // MCP Playground state
  const [mcpClient, setMcpClient] = useState<McpClientType>('claude_code');
  const [mcpTool, setMcpTool] = useState<McpToolName>('call_operation');
  const [mcpPayloadText, setMcpPayloadText] = useState<string>(
    JSON.stringify({ siteId: 'hacker-news', operationId: 'search', args: { query: 'sqlite', limit: '5' } }, null, 2)
  );
  const [mcpOutput, setMcpOutput] = useState<string>('');
  const [isRunningMcp, setIsRunningMcp] = useState<boolean>(false);

  // CLI Terminal state
  const [cliInput, setCliInput] = useState<string>('api-anything call hacker-news search query=sqlite limit=3');
  const [cliHistory, setCliHistory] = useState<CliEntry[]>([
    {
      id: 'init-1',
      command: 'api-anything sites',
      stdout: JSON.stringify(
        DEFAULT_API_ANYTHING_CATALOG.map((s) => ({
          siteId: s.siteId,
          domain: s.domain,
          operations: s.operations.length,
          localOnly: s.localOnly,
        })),
        null,
        2
      ),
      stderr: '[api-anything] Loaded 5 site specifications from local store.',
      timestamp: 'Ready',
    },
  ]);

  // Export state
  const [exportFormat, setExportFormat] = useState<'openapi' | 'spec' | 'sdk'>('openapi');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleSites = useMemo(() => {
    const q = siteFilter.trim().toLowerCase();
    return sites.filter((s) => {
      if (localOnlyMode && !s.localOnly) return true; // Keep all local sites visible, flag remote sharing off
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.domain.toLowerCase().includes(q) ||
        s.siteId.toLowerCase().includes(q) ||
        s.operations.some((o) => o.name.toLowerCase().includes(q) || o.id.toLowerCase().includes(q))
      );
    });
  }, [sites, siteFilter, localOnlyMode]);

  const currentSite = useMemo(
    () => sites.find((s) => s.siteId === selectedSiteId) || sites[0],
    [sites, selectedSiteId]
  );

  const currentOp = useMemo(
    () => currentSite.operations.find((o) => o.id === selectedOpId) || currentSite.operations[0],
    [currentSite, selectedOpId]
  );

  const currentSessionVault = useMemo(
    () => vaultEntries.find((v) => v.siteId === currentSite.siteId) || null,
    [vaultEntries, currentSite.siteId]
  );

  const handleSelectSite = (site: SiteSpec) => {
    setSelectedSiteId(site.siteId);
    setSelectedOpId(site.operations[0]?.id || '');
    setParamValues({});
    setExecutionResult(null);
    setExecutionError(null);
  };

  const handleSelectOperation = (op: OperationSchema) => {
    setSelectedOpId(op.id);
    setParamValues({});
    setExecutionResult(null);
    setExecutionError(null);
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const executeOperation = async (
    site: SiteSpec,
    op: OperationSchema,
    overrideArgs?: Record<string, string>,
    forceDry?: boolean
  ): Promise<ExecutionResult> => {
    const argsToUse = overrideArgs ?? paramValues;
    const vault = vaultEntries.find((v) => v.siteId === site.siteId) || null;
    const compiled = compileLayeredRequest(site, op, argsToUse, vault, {
      includeLiveSessionHeader: false,
    });

    const isDry = forceDry ?? dryRunMode;
    if (isDry) {
      return {
        ok: true,
        status: 0,
        tierUsed: op.tier,
        dryRun: true,
        latencyMs: 0,
        browserOverheadEstimateMs: 2850,
        rawBytes: compiled.rawHttpPreview.length,
        extractedData: { dryRun: true, note: 'Request compiled locally without network dispatch.' },
        rawResponse: compiled.rawHttpPreview,
        compiledRequest: compiled,
        driftDetected: false,
        executedAt: new Date().toISOString(),
        source: 'dry_run',
      };
    }

    // Handle local-only simulated enterprise site cleanly to demonstrate Drift & Self-Healing
    if (site.domain.endsWith('.local')) {
      const started = performance.now();
      await new Promise((r) => setTimeout(r, 95));
      const latency = Math.round(performance.now() - started);

      if (op.health === 'drifted') {
        return {
          ok: false,
          status: 410,
          tierUsed: 'http_tier1',
          dryRun: false,
          latencyMs: latency,
          browserOverheadEstimateMs: 3100,
          rawBytes: 184,
          extractedData: null,
          rawResponse: {
            error: 'Endpoint path returned 410 Gone',
            expectedExtractKey: op.extractPath,
            actualPayload: { deprecated: true, migrationHint: '/v2/inventory/search' },
          },
          compiledRequest: compiled,
          driftDetected: true,
          driftReason: `Path "${op.pathTemplate}" drifted (HTTP 410). Ready for reactive Heal workflow.`,
          executedAt: new Date().toISOString(),
          source: 'local_sandbox',
        };
      }

      const demoPayload = {
        data: {
          results: [
            { sku: 'RACK-1U-CUSTOM', stock: 18, warehouse: argsToUse.workspace || 'us-west', status: 'in_stock' },
            { sku: 'RACK-2U-VENTED', stock: 7, warehouse: argsToUse.workspace || 'us-west', status: 'low_stock' },
          ],
        },
        authVaultRef: vault?.refId || 'none',
      };
      return {
        ok: true,
        status: 200,
        tierUsed: op.tier,
        dryRun: false,
        latencyMs: latency,
        browserOverheadEstimateMs: 3100,
        rawBytes: JSON.stringify(demoPayload).length,
        extractedData: extractResponseByPath(demoPayload, op.extractPath),
        rawResponse: demoPayload,
        compiledRequest: compiled,
        driftDetected: false,
        executedAt: new Date().toISOString(),
        source: 'local_sandbox',
      };
    }

    // Live public HTTPS execution via server SSRF-protected proxy
    const res = await fetch('/api/apianything/execute', {
      method: 'POST',
      headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        url: compiled.url,
        method: compiled.method,
        headers: compiled.headers,
        body: compiled.body,
      }),
    });

    const json = await res.json();
    const extracted = json.ok ? extractResponseByPath(json.data, op.extractPath) : null;
    const missingExtract =
      json.ok && op.extractPath && op.extractPath !== '$' && extracted == null;

    const driftDetected = Boolean(json.challengeDetected || missingExtract || json.status === 404);
    const driftReason = json.challengeDetected
      ? `Tier-1 HTTP received challenge (${json.status}); recommend Tier-2 browser escalation or Self-Heal.`
      : missingExtract
      ? `Extraction path "${op.extractPath}" yielded null — upstream JSON shape may have drifted.`
      : json.status === 404
      ? `Endpoint returned HTTP 404 Not Found.`
      : undefined;

    if (driftDetected) {
      setSites((prev) =>
        prev.map((s) =>
          s.siteId !== site.siteId
            ? s
            : {
                ...s,
                operations: s.operations.map((o) =>
                  o.id === op.id
                    ? { ...o, health: json.challengeDetected ? 'challenge' : 'drifted' }
                    : o
                ),
              }
        )
      );
    } else if (json.ok) {
      setSites((prev) =>
        prev.map((s) =>
          s.siteId !== site.siteId
            ? s
            : {
                ...s,
                operations: s.operations.map((o) =>
                  o.id === op.id
                    ? { ...o, health: 'healthy', lastLatencyMs: Number(json.latencyMs) || o.lastLatencyMs }
                    : o
                ),
              }
        )
      );
    }

    return {
      ok: Boolean(json.ok),
      status: Number(json.status) || res.status,
      tierUsed: json.challengeDetected ? 'browser_tier2' : 'http_tier1',
      dryRun: false,
      latencyMs: Number(json.latencyMs) || 0,
      browserOverheadEstimateMs: 2950,
      rawBytes: Number(json.rawBytes) || 0,
      extractedData: extracted,
      rawResponse: json.data ?? json,
      compiledRequest: compiled,
      driftDetected,
      driftReason,
      executedAt: new Date().toISOString(),
      source: 'live_https',
    };
  };

  const handleRunOperation = async () => {
    setIsExecuting(true);
    setExecutionError(null);
    try {
      const result = await executeOperation(currentSite, currentOp);
      setExecutionResult(result);
    } catch (err: any) {
      setExecutionError(err?.message || 'Failed to invoke operation.');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleDeterministicLearn = () => {
    setLearnNotice(null);
    const { site, notes } = parseRawCaptureToSpec(captureInput);
    if (localOnlyMode) {
      site.localOnly = true;
      site.sharedInCatalog = false;
    }

    const validation = validateOperationSchema(site.operations[0]);
    if (!validation.valid) {
      setLearnNotice({ type: 'error', text: validation.errors.join(' ') });
      return;
    }

    setSites((prev) => {
      const existing = prev.find((s) => s.siteId === site.siteId);
      if (!existing) return [site, ...prev];
      const mergedOps = [
        site.operations[0],
        ...existing.operations.filter((o) => o.id !== site.operations[0].id),
      ];
      return prev.map((s) => (s.siteId === site.siteId ? { ...existing, operations: mergedOps } : s));
    });
    setSelectedSiteId(site.siteId);
    setSelectedOpId(site.operations[0].id);
    setLearnNotice({ type: 'ok', text: `${notes.join(' ')} Added "${site.operations[0].id}" to "${site.siteId}".` });
    setActiveView('runner');
  };

  const handleAiLearn = async () => {
    setLearnNotice(null);
    setIsLearningAi(true);
    try {
      const res = await fetch('/api/apianything/learn', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ captureText: captureInput, siteHint: captureHint }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.spec) {
        setLearnNotice({
          type: 'error',
          text: data.error || 'AI schema inference unavailable; use deterministic cURL/HAR parser.',
        });
        return;
      }

      const spec = data.spec;
      const newOp: OperationSchema = {
        id: String(spec.operationId || 'inferred_op').replace(/[^a-z0-9_]/gi, '_').toLowerCase(),
        name: String(spec.operationName || 'Inferred Operation'),
        description: String(spec.description || 'AI-synthesized endpoint operation'),
        method: (['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(String(spec.method).toUpperCase())
          ? String(spec.method).toUpperCase()
          : 'GET') as OperationSchema['method'],
        pathTemplate: String(spec.pathTemplate || '/').startsWith('/') ? String(spec.pathTemplate) : `/${spec.pathTemplate}`,
        headersTemplate: { Accept: 'application/json' },
        queryTemplate: Object.fromEntries(
          (Array.isArray(spec.slots) ? spec.slots : [])
            .filter((s: any) => s.location === 'query')
            .map((s: any) => [s.name, `{{${s.name}}}`])
        ),
        slots: (Array.isArray(spec.slots) ? spec.slots : []).map((s: any) => ({
          name: String(s.name),
          location: (['path', 'query', 'body', 'header'].includes(s.location) ? s.location : 'query') as any,
          type: (['string', 'number', 'boolean'].includes(s.type) ? s.type : 'string') as any,
          required: true,
          defaultValue: String(s.defaultValue ?? ''),
          example: String(s.defaultValue ?? ''),
          description: String(s.description || s.name),
        })),
        extractPath: String(spec.extractPath || '$'),
        tier: 'http_tier1',
        health: 'healthy',
        lastLatencyMs: 0,
        avgBytesSavedVsBrowser: 1500000,
        version: '1.0.0',
        localOnly: localOnlyMode,
        scrubbedFields: [],
        healHistory: [],
      };

      const newSite: SiteSpec = {
        siteId: String(spec.siteId || 'ai-site').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        domain: String(spec.domain || 'api.example.com'),
        title: String(spec.title || spec.domain || 'Learned Site'),
        category: 'AI Learned Spec',
        baseUrl: String(spec.baseUrl || `https://${spec.domain || 'api.example.com'}`),
        authMode: 'public',
        localOnly: localOnlyMode,
        sharedInCatalog: !localOnlyMode,
        learnedFrom: 'ai_synthesis',
        updatedAt: new Date().toISOString().slice(0, 10),
        operations: [newOp],
      };

      setSites((prev) => [newSite, ...prev.filter((s) => s.siteId !== newSite.siteId)]);
      setSelectedSiteId(newSite.siteId);
      setSelectedOpId(newOp.id);
      setLearnNotice({ type: 'ok', text: `Inferred schema "${newOp.id}" for ${newSite.domain}.` });
      setActiveView('runner');
    } catch (err: any) {
      setLearnNotice({ type: 'error', text: err?.message || 'AI schema inference failed.' });
    } finally {
      setIsLearningAi(false);
    }
  };

  const handleHealOperation = async (opToHeal: OperationSchema, site: SiteSpec) => {
    setIsHealing(true);
    setHealNotice(null);
    try {
      let repairedOp: OperationSchema | null = null;

      try {
        const res = await fetch('/api/apianything/heal', {
          method: 'POST',
          headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            domain: site.domain,
            brokenPath: opToHeal.pathTemplate,
            extractPath: opToHeal.extractPath,
            errorSummary: executionResult?.driftReason || `Status: ${opToHeal.health}`,
          }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json.ok && json.repair) {
            const parts = opToHeal.version.split('.').map((n) => Number(n) || 0);
            const nextVersion = `${parts[0] || 1}.${parts[1] || 0}.${(parts[2] || 0) + 1}`;
            const healEvent = {
              id: `heal-${Date.now()}`,
              timestamp: new Date().toISOString(),
              trigger: 'schema_key_renamed' as const,
              diagnosis: String(json.repair.diagnosis),
              previousPath: opToHeal.pathTemplate,
              repairedPath: String(json.repair.repairedPath || opToHeal.pathTemplate),
              previousExtractPath: opToHeal.extractPath,
              repairedExtractPath: String(json.repair.repairedExtractPath || opToHeal.extractPath),
              tierUsed: (json.repair.recommendedTier === 'browser_tier2' ? 'browser_tier2' : 'http_tier1') as any,
              status: 'repaired' as const,
            };
            repairedOp = {
              ...opToHeal,
              pathTemplate: healEvent.repairedPath,
              extractPath: healEvent.repairedExtractPath,
              tier: healEvent.tierUsed,
              health: 'healthy',
              version: nextVersion,
              healHistory: [healEvent, ...opToHeal.healHistory].slice(0, 10),
            };
          }
        }
      } catch {
        // Fallback to deterministic heal below
      }

      if (!repairedOp) {
        const det = applyDeterministicHeal(
          site,
          opToHeal,
          executionResult?.driftReason || 'Detected schema drift'
        );
        repairedOp = det.repairedOp;
      }

      setSites((prev) =>
        prev.map((s) =>
          s.siteId !== site.siteId
            ? s
            : {
                ...s,
                operations: s.operations.map((o) => (o.id === opToHeal.id ? repairedOp! : o)),
              }
        )
      );
      setHealNotice(
        `Repaired ${site.siteId}/${opToHeal.id} to v${repairedOp.version}: ${repairedOp.healHistory[0]?.diagnosis}`
      );
    } finally {
      setIsHealing(false);
    }
  };

  const handleAttachSession = (e: React.FormEvent) => {
    e.preventDefault();
    const target = sites.find((s) => s.siteId === loginSiteTarget) || currentSite;
    const rawVal = loginSecretValue.trim() || `local_session_${Math.random().toString(36).slice(2, 10)}`;
    const refId = `ref://vault/${target.siteId}/${loginHeaderName.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
    const masked =
      rawVal.length > 8
        ? `${rawVal.slice(0, 4)}••••••••${rawVal.slice(-4)} (in-memory only)`
        : '•••••••• (in-memory only)';

    const entry: SessionVaultEntry = {
      refId,
      siteId: target.siteId,
      domain: target.domain,
      authType: loginHeaderName.toLowerCase().includes('auth') ? 'bearer' : 'cookie',
      headerName: loginHeaderName,
      maskedPreview: masked,
      attachedAt: new Date().toISOString().slice(0, 10),
      localOnlyLocked: true,
      rawValueInMemoryOnly: rawVal,
    };

    setVaultEntries((prev) => [entry, ...prev.filter((v) => v.siteId !== target.siteId)]);
    setSites((prev) =>
      prev.map((s) =>
        s.siteId === target.siteId ? { ...s, authMode: 'cookie_ref', sessionRefId: refId } : s
      )
    );
    setLoginSecretValue('');
  };

  const handleRunMcpTool = async () => {
    setIsRunningMcp(true);
    try {
      let parsed: any = {};
      try {
        parsed = JSON.parse(mcpPayloadText || '{}');
      } catch {
        setMcpOutput(JSON.stringify({ isError: true, error: 'Invalid JSON arguments for MCP tool.' }, null, 2));
        return;
      }

      if (mcpTool === 'list_sites') {
        const result = sites
          .filter((s) => !localOnlyMode || s.localOnly || s.sharedInCatalog)
          .map((s) => ({
            siteId: s.siteId,
            domain: s.domain,
            title: s.title,
            authMode: s.authMode,
            localOnly: s.localOnly,
            operationCount: s.operations.length,
          }));
        setMcpOutput(JSON.stringify({ tool: 'list_sites', content: result }, null, 2));
      } else if (mcpTool === 'list_operations') {
        const site = sites.find((s) => s.siteId === (parsed.siteId || currentSite.siteId)) || currentSite;
        const ops = site.operations.map((o) => ({
          id: o.id,
          name: o.name,
          method: o.method,
          pathTemplate: o.pathTemplate,
          tier: o.tier,
          health: o.health,
          slots: o.slots,
          extractPath: o.extractPath,
        }));
        setMcpOutput(JSON.stringify({ tool: 'list_operations', siteId: site.siteId, operations: ops }, null, 2));
      } else if (mcpTool === 'call_operation') {
        const site = sites.find((s) => s.siteId === (parsed.siteId || currentSite.siteId)) || currentSite;
        const op = site.operations.find((o) => o.id === parsed.operationId) || site.operations[0];
        const exec = await executeOperation(site, op, parsed.args || {}, Boolean(parsed.dry));
        setMcpOutput(
          JSON.stringify(
            {
              tool: 'call_operation',
              siteId: site.siteId,
              operationId: op.id,
              tierUsed: exec.tierUsed,
              status: exec.status,
              latencyMs: exec.latencyMs,
              data: exec.extractedData ?? exec.rawResponse,
            },
            null,
            2
          )
        );
      } else if (mcpTool === 'login') {
        const targetId = parsed.siteId || currentSite.siteId;
        const vault = vaultEntries.find((v) => v.siteId === targetId);
        setMcpOutput(
          JSON.stringify(
            {
              tool: 'login',
              siteId: targetId,
              sessionAttached: Boolean(vault),
              sessionRef: vault?.refId || 'none',
              rawSecretsExposed: false,
            },
            null,
            2
          )
        );
      }
    } finally {
      setIsRunningMcp(false);
    }
  };

  const handleRunCliCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawCmd = cliInput.trim();
    if (!rawCmd) return;

    const tokens = rawCmd.split(/\s+/);
    const base = tokens[0] === 'api-anything' ? tokens.slice(1) : tokens;
    const sub = (base[0] || '').toLowerCase();
    const isDry = base.includes('--dry');
    const isLocalFlag = base.includes('--local-only');

    let stdout = '';
    let stderr = '';

    try {
      if (sub === 'setup') {
        stdout = JSON.stringify(
          {
            configured: true,
            localOnly: isLocalFlag || localOnlyMode,
            mcpTargets: ['claude-code', 'cursor', 'gemini-cli', 'vscode', 'codex'],
            homeDir: '~/.api-anything',
          },
          null,
          2
        );
        stderr = '[api-anything] MCP server registration verified.';
      } else if (sub === 'sites') {
        stdout = JSON.stringify(
          sites.map((s) => ({
            siteId: s.siteId,
            domain: s.domain,
            operations: s.operations.length,
            localOnly: s.localOnly,
          })),
          null,
          2
        );
        stderr = `[api-anything] Listed ${sites.length} site specs.`;
      } else if (sub === 'ops') {
        const site = sites.find((s) => s.siteId === base[1]) || currentSite;
        stdout = JSON.stringify(
          site.operations.map((o) => ({
            id: o.id,
            method: o.method,
            path: o.pathTemplate,
            health: o.health,
            tier: o.tier,
          })),
          null,
          2
        );
        stderr = `[api-anything] Listed operations for ${site.siteId}.`;
      } else if (sub === 'inspect') {
        const site = sites.find((s) => s.siteId === base[1]) || currentSite;
        const op = site.operations.find((o) => o.id === base[2]) || site.operations[0];
        stdout = JSON.stringify(op, null, 2);
        stderr = `[api-anything] Inspected OperationSchema ${site.siteId}/${op.id} (v${op.version}).`;
      } else if (sub === 'call') {
        const site = sites.find((s) => s.siteId === base[1]);
        const op = site?.operations.find((o) => o.id === base[2]);
        if (!site || !op) {
          stderr = `[api-anything] Unknown site or operation: ${base[1] || ''} ${base[2] || ''}`;
          stdout = JSON.stringify({ error: 'Not found' }, null, 2);
        } else {
          const kvArgs: Record<string, string> = {};
          for (const tok of base.slice(3)) {
            if (!tok.startsWith('--') && tok.includes('=')) {
              const eq = tok.indexOf('=');
              kvArgs[tok.slice(0, eq)] = tok.slice(eq + 1);
            }
          }
          const exec = await executeOperation(site, op, kvArgs, isDry);
          stdout = JSON.stringify(exec.extractedData ?? exec.rawResponse, null, 2);
          stderr = `[api-anything] ${exec.dryRun ? 'DRY RUN' : `HTTP ${exec.status}`} · ${exec.latencyMs}ms · tier=${exec.tierUsed}`;
        }
      } else if (sub === 'heal') {
        const site = sites.find((s) => s.siteId === base[1]) || currentSite;
        const op = site.operations.find((o) => o.id === base[2]) || site.operations[0];
        await handleHealOperation(op, site);
        stdout = JSON.stringify({ healed: true, siteId: site.siteId, operationId: op.id }, null, 2);
        stderr = `[api-anything] Self-heal completed for ${site.siteId}/${op.id}.`;
      } else if (sub === 'help' || !sub) {
        stdout = JSON.stringify(
          {
            commands: [
              'api-anything setup [--local-only]',
              'api-anything sites',
              'api-anything ops <site>',
              'api-anything inspect <site> <operation>',
              'api-anything call <site> <operation> [key=val ...] [--dry]',
              'api-anything heal <site> <operation>',
            ],
          },
          null,
          2
        );
      } else {
        stderr = `[api-anything] Unrecognized command "${sub}". Try "api-anything help".`;
        stdout = '{}';
      }
    } catch (err: any) {
      stderr = `[api-anything] Error: ${err?.message || 'Execution failed'}`;
      stdout = '{}';
    }

    setCliHistory((prev) => [
      {
        id: `cli-${Date.now()}`,
        command: rawCmd,
        stdout,
        stderr,
        timestamp: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 12),
    ]);
  };

  const compiledPreview = useMemo(
    () =>
      compileLayeredRequest(currentSite, currentOp, paramValues, currentSessionVault, {
        includeLiveSessionHeader: false,
      }),
    [currentSite, currentOp, paramValues, currentSessionVault]
  );

  const exportOutput = useMemo(() => {
    if (exportFormat === 'openapi') return exportSiteAsOpenApi(currentSite);
    if (exportFormat === 'sdk') return exportSiteAsTypeScriptSdk(currentSite);
    return JSON.stringify(currentSite, null, 2);
  }, [currentSite, exportFormat]);

  const driftedCount = useMemo(
    () =>
      sites.reduce(
        (sum, s) => sum + s.operations.filter((o) => o.health !== 'healthy').length,
        0
      ),
    [sites]
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 h-full bg-[#090d16] text-slate-100">
      {/* Top Bar */}
      <header className="px-6 py-3.5 border-b border-slate-800 bg-[#0c111d] flex items-center justify-between gap-6 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-300 hover:text-white transition whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}
          <div className="flex items-center gap-2.5 text-sm truncate">
            <span className="font-semibold text-white whitespace-nowrap shrink-0">
              TrueArtAvatar ApiAnything
            </span>
            <span className="text-slate-600" aria-hidden="true">/</span>
            <span className="text-slate-400 truncate">
              {currentSite.title} · {currentOp.id}
            </span>
          </div>
        </div>

        <nav className="hidden xl:flex items-center gap-5 text-xs font-medium text-slate-400">
          {(
            [
              { id: 'runner', label: 'Operations' },
              { id: 'capture', label: 'Capture & Learn' },
              { id: 'heal', label: `Self-Heal${driftedCount > 0 ? ` (${driftedCount})` : ''}` },
              { id: 'mcp', label: 'MCP & Vault' },
              { id: 'cli', label: 'CLI Terminal' },
              { id: 'export', label: 'Specs & SDK' },
            ] as { id: StudioView; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              className={`py-1 border-b-2 transition whitespace-nowrap shrink-0 ${
                activeView === tab.id
                  ? 'border-emerald-500 text-white'
                  : 'border-transparent hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveView('capture')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Capture Endpoint</span>
          </button>
        </div>
      </header>

      {/* Mobile / Narrow View Switcher */}
      <div className="xl:hidden px-4 py-2 border-b border-slate-800 bg-[#0b101b] flex items-center gap-2 overflow-x-auto shrink-0">
        {(
          [
            { id: 'runner', label: 'Operations' },
            { id: 'capture', label: 'Capture & Learn' },
            { id: 'heal', label: `Self-Heal (${driftedCount})` },
            { id: 'mcp', label: 'MCP & Vault' },
            { id: 'cli', label: 'CLI' },
            { id: 'export', label: 'OpenAPI / SDK' },
          ] as { id: StudioView; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveView(tab.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition ${
              activeView === tab.id
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main SaaS Workspace: Left Site Catalog Sidebar + Right Execution Canvas */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Catalog Sidebar */}
        <aside className="w-64 lg:w-72 border-r border-slate-800 bg-[#0b0f19] flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-800 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={siteFilter}
                onChange={(e) => setSiteFilter(e.target.value)}
                placeholder="Filter sites or operations..."
                className="w-full bg-[#070a12] border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              onClick={() => setLocalOnlyMode((v) => !v)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition ${
                localOnlyMode
                  ? 'border-emerald-600/60 bg-emerald-950/30 text-emerald-300'
                  : 'border-slate-800 bg-[#070a12] text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <Lock className="w-3.5 h-3.5" />
                <span>Local-Only Privacy</span>
              </span>
              <span className="font-mono tabular-nums text-[11px]">
                {localOnlyMode ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {visibleSites.map((site) => {
              const isSiteActive = site.siteId === currentSite.siteId;
              return (
                <div key={site.siteId} className="space-y-1">
                  <button
                    onClick={() => handleSelectSite(site)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg transition ${
                      isSiteActive
                        ? 'bg-slate-800/70 text-white'
                        : 'text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">{site.title}</span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                        {site.operations.length} ops
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {site.domain} · {site.localOnly ? 'local' : 'catalog'}
                    </div>
                  </button>

                  {isSiteActive && (
                    <div className="pl-3 space-y-0.5">
                      {site.operations.map((op) => {
                        const isOpActive = op.id === currentOp.id;
                        return (
                          <button
                            key={op.id}
                            onClick={() => {
                              handleSelectOperation(op);
                              if (activeView !== 'runner' && activeView !== 'heal') {
                                setActiveView('runner');
                              }
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs flex items-center justify-between gap-2 transition ${
                              isOpActive
                                ? 'bg-emerald-600/15 text-emerald-300 font-medium'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/70'
                            }`}
                          >
                            <span className="truncate font-mono">{op.id}</span>
                            <span
                              className={`text-[10px] font-mono shrink-0 ${
                                op.health === 'healthy'
                                  ? 'text-emerald-400'
                                  : op.health === 'drifted'
                                  ? 'text-amber-400'
                                  : 'text-rose-400'
                              }`}
                            >
                              {op.method}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right Primary Viewport */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* RUNNER VIEW */}
            {activeView === 'runner' && (
              <>
                <div className="pb-5 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-emerald-400">{currentOp.method}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{currentSite.baseUrl}{currentOp.pathTemplate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{currentOp.tier === 'http_tier1' ? 'Tier 1 Direct HTTP' : 'Tier 2 Browser Fallback'}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          currentOp.health === 'healthy'
                            ? 'text-emerald-400'
                            : currentOp.health === 'drifted'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }
                      >
                        {currentOp.health === 'healthy'
                          ? 'Schema Healthy'
                          : currentOp.health === 'drifted'
                          ? 'Drift Detected'
                          : 'Challenge Escalation'}
                      </span>
                    </div>
                    <h1 className="text-xl lg:text-2xl font-bold text-white tracking-tight">
                      {currentOp.name}
                    </h1>
                    <p className="text-sm text-slate-400 max-w-3xl">{currentOp.description}</p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      onClick={() => setDryRunMode((d) => !d)}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium transition whitespace-nowrap shrink-0 ${
                        dryRunMode
                          ? 'border-amber-500/60 bg-amber-950/30 text-amber-300'
                          : 'border-slate-800 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      {dryRunMode ? 'Dry Run (--dry)' : 'Live HTTPS'}
                    </button>

                    <button
                      onClick={handleRunOperation}
                      disabled={isExecuting}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition whitespace-nowrap shrink-0"
                    >
                      {isExecuting ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      <span>{dryRunMode ? 'Compile Dry Request' : 'Call Operation'}</span>
                    </button>
                  </div>
                </div>

                {/* Drift Alert if Endpoint Broken */}
                {currentOp.health !== 'healthy' && (
                  <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-amber-200">
                          Operation structure drifted from site behavior
                        </p>
                        <p className="text-xs text-slate-300 mt-0.5">
                          Run the reactive Self-Heal workflow to re-capture updated path templates and JSON extractors without breaking agent callers.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleHealOperation(currentOp, currentSite)}
                      disabled={isHealing}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition whitespace-nowrap shrink-0"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>{isHealing ? 'Healing...' : 'Heal Now'}</span>
                    </button>
                  </div>
                )}

                {/* Parameters Grid + Layered Codec Request Inspector */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <section className="lg:col-span-5 border border-slate-800 rounded-xl bg-[#0c111d] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-white">Operation Arguments</h2>
                      <span className="text-xs font-mono tabular-nums text-slate-400">
                        v{currentOp.version} · {currentOp.slots.length} slots
                      </span>
                    </div>

                    {currentOp.slots.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        This endpoint takes no input parameters. Click Call Operation to run.
                      </p>
                    ) : (
                      <div className="space-y-3.5">
                        {currentOp.slots.map((slot) => (
                          <div key={slot.name} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <label className="font-mono font-medium text-slate-200">
                                {slot.name}
                                {slot.required && <span className="text-rose-400 ml-1">*</span>}
                              </label>
                              <span className="text-[11px] text-slate-500">
                                {slot.location} · {slot.type}
                              </span>
                            </div>
                            <input
                              type="text"
                              value={paramValues[slot.name] ?? slot.defaultValue ?? ''}
                              onChange={(e) =>
                                setParamValues((prev) => ({ ...prev, [slot.name]: e.target.value }))
                              }
                              placeholder={slot.example || slot.description}
                              className="w-full bg-[#070a12] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                            />
                            <p className="text-[11px] text-slate-500">{slot.description}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-3 border-t border-slate-800 text-xs space-y-1.5">
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Response Extractor</span>
                        <span className="font-mono text-slate-200">{currentOp.extractPath}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Auth Scrubbing</span>
                        <span className="font-mono text-emerald-400">
                          {currentOp.scrubbedFields.length > 0
                            ? `${currentOp.scrubbedFields.join(', ')} scrubbed`
                            : 'Public endpoint'}
                        </span>
                      </div>
                    </div>
                  </section>

                  <section className="lg:col-span-7 border border-slate-800 rounded-xl bg-[#0c111d] p-5 flex flex-col space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-semibold text-white">
                        Execution Output & Layered Codec
                      </h2>
                      <div className="flex items-center gap-1 p-1 bg-[#070a12] rounded-lg border border-slate-800">
                        {(
                          [
                            { id: 'extracted', label: 'Extracted JSON' },
                            { id: 'raw', label: 'Raw Payload' },
                            { id: 'codec', label: 'HTTP Wire' },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            onClick={() => setResponseTab(t.id)}
                            className={`px-2.5 py-1 text-xs rounded-md transition whitespace-nowrap shrink-0 ${
                              responseTab === t.id
                                ? 'bg-slate-800 text-white font-medium'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Metrics Strip */}
                    {executionResult && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-3 border-b border-slate-800 text-xs">
                        <div>
                          <div className="text-slate-500">HTTP Status</div>
                          <div
                            className={`font-mono font-semibold tabular-nums mt-0.5 ${
                              executionResult.ok ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            {executionResult.dryRun ? 'DRY RUN' : executionResult.status}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">HTTP Latency</div>
                          <div className="font-mono font-semibold tabular-nums text-white mt-0.5">
                            {executionResult.latencyMs} ms
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">vs Browser Loop</div>
                          <div className="font-mono font-semibold tabular-nums text-emerald-400 mt-0.5">
                            -{Math.max(0, executionResult.browserOverheadEstimateMs - executionResult.latencyMs)} ms saved
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">Payload Size</div>
                          <div className="font-mono font-semibold tabular-nums text-white mt-0.5">
                            {(executionResult.rawBytes / 1024).toFixed(1)} KB
                          </div>
                        </div>
                      </div>
                    )}

                    {executionError && (
                      <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-950/20 text-xs text-rose-300">
                        {executionError}
                      </div>
                    )}

                    {executionResult?.driftDetected && (
                      <div className="p-3 rounded-lg border border-amber-500/40 bg-amber-950/20 text-xs text-amber-200 flex items-center justify-between gap-3">
                        <span>{executionResult.driftReason}</span>
                        <button
                          onClick={() => handleHealOperation(currentOp, currentSite)}
                          className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-semibold whitespace-nowrap shrink-0"
                        >
                          Trigger Self-Heal
                        </button>
                      </div>
                    )}

                    <div className="flex-1 min-h-[260px] max-h-[380px] overflow-auto rounded-lg border border-slate-800 bg-[#070a12] p-4">
                      {responseTab === 'codec' || (!executionResult && !isExecuting) ? (
                        <div className="space-y-3">
                          <div className="text-[11px] text-slate-400">
                            Compiled Request Preview · Layers: {compiledPreview.codecLayers.join(' → ')}
                          </div>
                          <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap break-all">
                            {compiledPreview.rawHttpPreview}
                          </pre>
                        </div>
                      ) : isExecuting ? (
                        <div className="h-44 flex items-center justify-center text-xs text-slate-400 gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                          <span>Dispatching direct Tier-1 HTTPS request...</span>
                        </div>
                      ) : (
                        <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap break-words">
                          {JSON.stringify(
                            responseTab === 'extracted'
                              ? executionResult?.extractedData ?? executionResult?.rawResponse
                              : executionResult?.rawResponse,
                            null,
                            2
                          )}
                        </pre>
                      )}
                    </div>
                  </section>
                </div>
              </>
            )}

            {/* CAPTURE & LEARN VIEW */}
            {activeView === 'capture' && (
              <div className="space-y-6">
                <div className="pb-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-bold text-white">Capture & Learn New Site Operation</h1>
                    <p className="text-sm text-slate-400 mt-1">
                      Paste a cURL trace, browser fetch() call, HAR entry, or HTTPS endpoint. Sensitive cookies and tokens are automatically scrubbed into local vault references.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-400 mr-1">Sample Captures:</span>
                  {SAMPLE_CAPTURES.map((sample) => (
                    <button
                      key={sample.label}
                      onClick={() => setCaptureInput(sample.content)}
                      className="px-3 py-1.5 rounded-lg border border-slate-800 bg-[#0c111d] hover:bg-slate-800 text-xs text-slate-300 transition whitespace-nowrap shrink-0"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>

                <div className="border border-slate-800 rounded-xl bg-[#0c111d] p-5 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-200">
                      Captured Network Trace (cURL / fetch / HAR JSON / URL)
                    </label>
                    <textarea
                      rows={8}
                      value={captureInput}
                      onChange={(e) => setCaptureInput(e.target.value)}
                      className="w-full bg-[#070a12] border border-slate-800 rounded-lg p-3.5 text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-200">
                      Optional Agent Goal Hint (for AI Schema Inference)
                    </label>
                    <input
                      type="text"
                      value={captureHint}
                      onChange={(e) => setCaptureHint(e.target.value)}
                      placeholder="e.g., Extract matching items array with title and url fields"
                      className="w-full bg-[#070a12] border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {learnNotice && (
                    <div
                      className={`p-3 rounded-lg border text-xs ${
                        learnNotice.type === 'ok'
                          ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300'
                          : 'border-rose-500/40 bg-rose-950/20 text-rose-300'
                      }`}
                    >
                      {learnNotice.text}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      onClick={handleDeterministicLearn}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition whitespace-nowrap shrink-0"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Parse & Scrub into OperationSchema</span>
                    </button>

                    <button
                      onClick={handleAiLearn}
                      disabled={isLearningAi}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition whitespace-nowrap shrink-0"
                    >
                      {isLearningAi ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Cpu className="w-3.5 h-3.5" />
                      )}
                      <span>Synthesize Schema with AI</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SELF-HEALING VIEW */}
            {activeView === 'heal' && (
              <div className="space-y-6">
                <div className="pb-4 border-b border-slate-800">
                  <h1 className="text-xl font-bold text-white">Reactive Self-Healing & Drift Lab</h1>
                  <p className="text-sm text-slate-400 mt-1">
                    Monitors learned operations for endpoint moves (HTTP 404/410), renamed response fields, and anti-bot challenge escalation from Tier 1 HTTP to Tier 2 Chromium replay.
                  </p>
                </div>

                {healNotice && (
                  <div className="p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-950/20 text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{healNotice}</span>
                  </div>
                )}

                <div className="border border-slate-800 rounded-xl overflow-hidden bg-[#0c111d]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 bg-[#080c15] text-slate-400">
                      <tr>
                        <th className="py-3 px-4 font-medium">Site / Operation</th>
                        <th className="py-3 px-4 font-medium">Path & Extractor</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Version</th>
                        <th className="py-3 px-4 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {sites.flatMap((site) =>
                        site.operations.map((op) => (
                          <tr key={`${site.siteId}-${op.id}`} className="hover:bg-slate-900/40">
                            <td className="py-3 px-4">
                              <div className="font-semibold text-white">{site.title}</div>
                              <div className="font-mono text-slate-400">{site.siteId}/{op.id}</div>
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-300">
                              <div>{op.method} {op.pathTemplate}</div>
                              <div className="text-slate-500">extract: {op.extractPath}</div>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`font-medium ${
                                  op.health === 'healthy'
                                    ? 'text-emerald-400'
                                    : op.health === 'drifted'
                                    ? 'text-amber-400'
                                    : 'text-rose-400'
                                }`}
                              >
                                {op.health === 'healthy'
                                  ? 'Healthy'
                                  : op.health === 'drifted'
                                  ? 'Drifted'
                                  : 'Challenge'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-300">
                              v{op.version}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => handleHealOperation(op, site)}
                                disabled={isHealing}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium transition whitespace-nowrap shrink-0"
                              >
                                <Wrench className="w-3 h-3" />
                                <span>{op.health === 'healthy' ? 'Verify' : 'Heal'}</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {currentOp.healHistory.length > 0 && (
                  <div className="border border-slate-800 rounded-xl bg-[#0c111d] p-5 space-y-3">
                    <h2 className="text-sm font-semibold text-white">
                      Repair History · {currentSite.siteId}/{currentOp.id}
                    </h2>
                    <div className="space-y-3">
                      {currentOp.healHistory.map((h) => (
                        <div key={h.id} className="pt-3 border-t border-slate-800 first:pt-0 first:border-t-0 text-xs space-y-1">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="text-emerald-400 font-medium">{h.diagnosis}</span>
                            <span className="font-mono tabular-nums">{h.timestamp.slice(0, 19)}</span>
                          </div>
                          <div className="font-mono text-slate-400">
                            {h.previousPath} → <span className="text-white">{h.repairedPath}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* MCP & SESSION VAULT VIEW */}
            {activeView === 'mcp' && (
              <div className="space-y-6">
                <div className="pb-4 border-b border-slate-800">
                  <h1 className="text-xl font-bold text-white">MCP Meta-Tools & Local Session Vault</h1>
                  <p className="text-sm text-slate-400 mt-1">
                    Expose all learned sites over Model Context Protocol stdio to AI coding agents while locking raw cookies and tokens on your local machine.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Interactive MCP Tool Tester */}
                  <section className="lg:col-span-7 border border-slate-800 rounded-xl bg-[#0c111d] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm font-semibold text-white">MCP Meta-Tool Playground</h2>
                      <div className="flex items-center gap-1 p-1 bg-[#070a12] rounded-lg border border-slate-800">
                        {(['list_sites', 'list_operations', 'call_operation', 'login'] as McpToolName[]).map(
                          (tool) => (
                            <button
                              key={tool}
                              onClick={() => {
                                setMcpTool(tool);
                                if (tool === 'list_sites') setMcpPayloadText('{}');
                                if (tool === 'list_operations' || tool === 'login')
                                  setMcpPayloadText(JSON.stringify({ siteId: currentSite.siteId }, null, 2));
                                if (tool === 'call_operation')
                                  setMcpPayloadText(
                                    JSON.stringify(
                                      {
                                        siteId: currentSite.siteId,
                                        operationId: currentOp.id,
                                        args: Object.fromEntries(
                                          currentOp.slots.map((s) => [s.name, s.defaultValue || ''])
                                        ),
                                      },
                                      null,
                                      2
                                    )
                                  );
                              }}
                              className={`px-2.5 py-1 rounded text-xs font-mono transition whitespace-nowrap shrink-0 ${
                                mcpTool === tool ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {tool}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <textarea
                      rows={5}
                      value={mcpPayloadText}
                      onChange={(e) => setMcpPayloadText(e.target.value)}
                      className="w-full bg-[#070a12] border border-slate-800 rounded-lg p-3 text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-500"
                    />

                    <button
                      onClick={handleRunMcpTool}
                      disabled={isRunningMcp}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isRunningMcp ? 'Invoking MCP Tool...' : `Invoke ${mcpTool}`}</span>
                    </button>

                    {mcpOutput && (
                      <pre className="max-h-64 overflow-auto p-3.5 rounded-lg border border-slate-800 bg-[#070a12] text-xs font-mono text-slate-200">
                        {mcpOutput}
                      </pre>
                    )}
                  </section>

                  {/* Right: MCP Client Setup + Session Reference Vault */}
                  <section className="lg:col-span-5 space-y-6">
                    <div className="border border-slate-800 rounded-xl bg-[#0c111d] p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-white">MCP Client Setup</h2>
                        <button
                          onClick={() => copyText(exportSiteAsMcpConfig(mcpClient, localOnlyMode), 'mcp-cfg')}
                          className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300"
                        >
                          {copiedId === 'mcp-cfg' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === 'mcp-cfg' ? 'Copied' : 'Copy JSON'}</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { id: 'claude_code', label: 'Claude Code' },
                            { id: 'cursor', label: 'Cursor' },
                            { id: 'gemini_cli', label: 'Gemini CLI' },
                            { id: 'vscode', label: 'VS Code' },
                            { id: 'codex', label: 'Codex' },
                          ] as { id: McpClientType; label: string }[]
                        ).map((c) => (
                          <button
                            key={c.id}
                            onClick={() => setMcpClient(c.id)}
                            className={`px-2.5 py-1 rounded text-xs transition ${
                              mcpClient === c.id
                                ? 'bg-slate-800 text-white font-medium'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>

                      <pre className="p-3 rounded-lg border border-slate-800 bg-[#070a12] text-xs font-mono text-slate-300 overflow-x-auto">
                        {exportSiteAsMcpConfig(mcpClient, localOnlyMode)}
                      </pre>
                    </div>

                    <form
                      onSubmit={handleAttachSession}
                      className="border border-slate-800 rounded-xl bg-[#0c111d] p-5 space-y-3"
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        <KeyRound className="w-4 h-4 text-emerald-400" />
                        <span>Attach Local Session Reference</span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Secrets remain in browser/local memory as opaque references (`ref://vault/...`) and are never included in exported specs.
                      </p>

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={loginSiteTarget}
                          onChange={(e) => setLoginSiteTarget(e.target.value)}
                          className="bg-[#070a12] border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white"
                        >
                          {sites.map((s) => (
                            <option key={s.siteId} value={s.siteId}>
                              {s.siteId}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={loginHeaderName}
                          onChange={(e) => setLoginHeaderName(e.target.value)}
                          placeholder="Cookie or Authorization"
                          className="bg-[#070a12] border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-mono text-white"
                        />
                      </div>

                      <input
                        type="password"
                        value={loginSecretValue}
                        onChange={(e) => setLoginSecretValue(e.target.value)}
                        placeholder="Paste cookie or bearer token (stays local)"
                        className="w-full bg-[#070a12] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white"
                      />

                      <button
                        type="submit"
                        className="w-full py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition"
                      >
                        Bind Local Vault Reference
                      </button>

                      <div className="pt-2 space-y-1.5 text-xs">
                        {vaultEntries.map((v) => (
                          <div key={v.refId} className="flex items-center justify-between text-slate-400">
                            <span className="font-mono text-emerald-400 truncate">{v.refId}</span>
                            <span className="font-mono text-[11px] shrink-0">{v.maskedPreview}</span>
                          </div>
                        ))}
                      </div>
                    </form>
                  </section>
                </div>
              </div>
            )}

            {/* CLI TERMINAL VIEW */}
            {activeView === 'cli' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-800">
                  <h1 className="text-xl font-bold text-white">Interactive CLI Runner</h1>
                  <p className="text-sm text-slate-400 mt-1">
                    Run standard `api-anything` CLI commands emitting structured JSON on stdout and diagnostics on stderr.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    'api-anything sites',
                    'api-anything ops hacker-news',
                    'api-anything call hacker-news search query=wasm limit=3',
                    'api-anything call github-public search_repos query=mcp --dry',
                    'api-anything inspect commerce-drift-demo inventory_search',
                    'api-anything setup --local-only',
                  ].map((cmd) => (
                    <button
                      key={cmd}
                      onClick={() => setCliInput(cmd)}
                      className="px-2.5 py-1.5 rounded-md border border-slate-800 bg-[#0c111d] hover:bg-slate-800 text-xs font-mono text-slate-300 transition whitespace-nowrap shrink-0"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleRunCliCommand} className="flex gap-2">
                  <div className="flex-1 relative">
                    <Terminal className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={cliInput}
                      onChange={(e) => setCliInput(e.target.value)}
                      className="w-full bg-[#070a12] border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    Run Command
                  </button>
                </form>

                <div className="space-y-4">
                  {cliHistory.map((entry) => (
                    <div key={entry.id} className="border border-slate-800 rounded-xl bg-[#0c111d] p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-white">$ {entry.command}</span>
                        <span className="font-mono tabular-nums text-slate-500">{entry.timestamp}</span>
                      </div>
                      {entry.stderr && (
                        <div className="font-mono text-[11px] text-amber-300">{entry.stderr}</div>
                      )}
                      <pre className="p-3 rounded-lg bg-[#070a12] border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto max-h-60">
                        {entry.stdout}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* EXPORT VIEW */}
            {activeView === 'export' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-bold text-white">
                      Export Specifications & Agent SDK · {currentSite.title}
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                      Generate standard OpenAPI 3.1 contracts, scrubbed OperationSchema JSON specs, or typed TypeScript clients.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyText(exportOutput, 'export-copy')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-white whitespace-nowrap shrink-0"
                    >
                      {copiedId === 'export-copy' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === 'export-copy' ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={() => {
                        const ext = exportFormat === 'sdk' ? 'ts' : 'json';
                        const blob = new Blob([exportOutput], { type: 'text/plain;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${currentSite.siteId}-${exportFormat}.${ext}`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download File</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#0c111d] border border-slate-800 rounded-lg w-fit">
                  {(
                    [
                      { id: 'openapi', label: 'OpenAPI 3.1 JSON' },
                      { id: 'spec', label: 'ApiAnything Spec JSON' },
                      { id: 'sdk', label: 'TypeScript Client SDK' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setExportFormat(f.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition whitespace-nowrap shrink-0 ${
                        exportFormat === f.id ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <pre className="p-4 rounded-xl border border-slate-800 bg-[#070a12] text-xs font-mono text-slate-200 overflow-auto max-h-[500px]">
                  {exportOutput}
                </pre>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ApiAnythingStudio;
