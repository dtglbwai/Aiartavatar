import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Flame,
  KeyRound,
  Link2,
  Loader2,
  PlaySquare,
  RefreshCw,
  Send,
  Sparkles,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import {
  ChannelAnalysisResult,
  DEFAULT_CHANNEL_INPUT,
  DEFAULT_MCP_PROMPT,
  McpJsonRpcResponse,
  McpToolDescriptor,
  NextVideoPackage,
  TrendingShortItem,
  formatCompactViews,
} from '../utils/youtubeMcpEngine';
import { getSecurityRequestHeaders } from '../utils/clientSecurity';

type McpTab = 'autopilot' | 'packaging' | 'setup' | 'inspector';

const STORAGE_CHANNEL_KEY = 'trueartavatar_channel_mcp_last_v1';
const LANGUAGES = [
  'Hindi + English (Hinglish)',
  'Hindi',
  'English',
  'Marathi',
  'Tamil',
  'Kannada',
];

function safeYouTubeHref(url: string): string {
  try {
    const parsed = new URL(url);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'youtube.com' ||
        parsed.hostname === 'www.youtube.com' ||
        parsed.hostname === 'youtu.be')
    ) {
      return parsed.toString();
    }
  } catch {
    // fallback below
  }
  return 'https://www.youtube.com';
}

interface YouTubeMcpStudioProps {
  onBack?: () => void;
}

export const YouTubeMcpStudio: React.FC<YouTubeMcpStudioProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<McpTab>('autopilot');
  const [channelInput, setChannelInput] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_CHANNEL_KEY) || DEFAULT_CHANNEL_INPUT;
    } catch {
      return DEFAULT_CHANNEL_INPUT;
    }
  });
  const [shortsQueryOverride, setShortsQueryOverride] = useState('');
  const [directive, setDirective] = useState('');
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [promptText, setPromptText] = useState(DEFAULT_MCP_PROMPT);

  // Live data states
  const [analysis, setAnalysis] = useState<ChannelAnalysisResult | null>(null);
  const [trendingShorts, setTrendingShorts] = useState<TrendingShortItem[]>([]);
  const [nextPack, setNextPack] = useState<NextVideoPackage | null>(null);

  // Loading & error states
  const [isScanning, setIsScanning] = useState(false);
  const [isSearchingShorts, setIsSearchingShorts] = useState(false);
  const [isGeneratingPack, setIsGeneratingPack] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [packError, setPackError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // MCP setup & inspector states
  const [mcpManifestTools, setMcpManifestTools] = useState<McpToolDescriptor[]>([]);
  const [mcpBearerToken, setMcpBearerToken] = useState<string>('');
  const [isIssuingToken, setIsIssuingToken] = useState(false);
  const [rpcMethod, setRpcMethod] = useState<'initialize' | 'tools/list' | 'tools/call'>('tools/list');
  const [rpcToolName, setRpcToolName] = useState<string>('connect_and_analyze_channel');
  const [rpcPayloadPreview, setRpcPayloadPreview] = useState<string>('');
  const [rpcResult, setRpcResult] = useState<McpJsonRpcResponse | null>(null);
  const [isCallingRpc, setIsCallingRpc] = useState(false);

  const mcpEndpointUrl = useMemo(() => {
    if (typeof window === 'undefined') return '/api/mcp/youtube';
    return `${window.location.origin}/api/mcp/youtube`;
  }, []);

  useEffect(() => {
    fetch('/api/mcp/youtube')
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.tools)) {
          setMcpManifestTools(data.tools);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const reqObj =
      rpcMethod === 'tools/call'
        ? {
            jsonrpc: '2.0',
            id: 1,
            method: 'tools/call',
            params: {
              name: rpcToolName,
              arguments:
                rpcToolName === 'find_trending_shorts'
                  ? { niche: shortsQueryOverride.trim() || analysis?.detectedNiche || 'Indian food recipes', limit: 6 }
                  : { channel: channelInput.trim() || DEFAULT_CHANNEL_INPUT, directive: directive.trim() || undefined, language },
            },
          }
        : {
            jsonrpc: '2.0',
            id: 1,
            method: rpcMethod,
            params: rpcMethod === 'initialize' ? { protocolVersion: '2024-11-05', clientInfo: { name: 'custom-mcp-client', version: '1.0' } } : {},
          };
    setRpcPayloadPreview(JSON.stringify(reqObj, null, 2));
  }, [rpcMethod, rpcToolName, channelInput, shortsQueryOverride, directive, language, analysis?.detectedNiche]);

  const copyText = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const runChannelScanAndShorts = async (): Promise<{
    analysisData: ChannelAnalysisResult;
    shortsData: TrendingShortItem[];
  } | null> => {
    setScanError(null);
    setIsScanning(true);
    try {
      const cleaned = channelInput.trim() || DEFAULT_CHANNEL_INPUT;
      localStorage.setItem(STORAGE_CHANNEL_KEY, cleaned);

      const res = await fetch('/api/youtube-mcp/analyze', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ channel: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.analysis) {
        throw new Error(data?.error || `Channel sync failed (HTTP ${res.status}).`);
      }

      const analysisData = data.analysis as ChannelAnalysisResult;
      setAnalysis(analysisData);

      const searchTopic =
        shortsQueryOverride.trim() || analysisData.detectedNiche || 'viral youtube shorts';
      const sRes = await fetch('/api/youtube-mcp/trending-shorts', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ niche: searchTopic, limit: 10 }),
      });
      const sData = await sRes.json().catch(() => ({}));
      const shortsData: TrendingShortItem[] = Array.isArray(sData?.shorts) ? sData.shorts : [];
      setTrendingShorts(shortsData);

      return { analysisData, shortsData };
    } catch (err: any) {
      setScanError(err?.message || 'Unable to connect to public YouTube channel.');
      return null;
    } finally {
      setIsScanning(false);
    }
  };

  const runTrendingShortsOnly = async () => {
    setScanError(null);
    setIsSearchingShorts(true);
    try {
      const topic = shortsQueryOverride.trim() || analysis?.detectedNiche || 'Indian cooking recipes';
      const res = await fetch('/api/youtube-mcp/trending-shorts', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ niche: topic, limit: 10 }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `Shorts discovery failed (HTTP ${res.status}).`);
      }
      setTrendingShorts(Array.isArray(data.shorts) ? data.shorts : []);
    } catch (err: any) {
      setScanError(err?.message || 'Unable to search trending Shorts.');
    } finally {
      setIsSearchingShorts(false);
    }
  };

  const runGenerateNextPack = async (
    overrideAnalysis?: ChannelAnalysisResult,
    overrideShorts?: TrendingShortItem[]
  ) => {
    setPackError(null);
    setIsGeneratingPack(true);
    try {
      let currentAnalysis = overrideAnalysis || analysis;
      let currentShorts = overrideShorts || trendingShorts;
      if (!currentAnalysis) {
        const scanned = await runChannelScanAndShorts();
        if (!scanned) return;
        currentAnalysis = scanned.analysisData;
        currentShorts = scanned.shortsData;
      }

      const res = await fetch('/api/youtube-mcp/next-pack', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          channelAnalysis: currentAnalysis,
          trendingShorts: currentShorts,
          directive: directive.trim(),
          language,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.pack) {
        throw new Error(data?.error || `Generation failed (HTTP ${res.status}).`);
      }
      setNextPack(data.pack as NextVideoPackage);
      setActiveTab('packaging');
    } catch (err: any) {
      setPackError(err?.message || 'Unable to generate next video package.');
    } finally {
      setIsGeneratingPack(false);
    }
  };

  const handleFullAutopilot = async () => {
    const scanned = await runChannelScanAndShorts();
    if (!scanned) return;
    await runGenerateNextPack(scanned.analysisData, scanned.shortsData);
  };

  const handleIssueMcpToken = async () => {
    setIsIssuingToken(true);
    try {
      const res = await fetch('/api/security/session', {
        headers: getSecurityRequestHeaders(),
      });
      const data = await res.json();
      if (data?.token) setMcpBearerToken(data.token);
    } catch {
      // Ignore transient error
    } finally {
      setIsIssuingToken(false);
    }
  };

  const handleExecuteRpc = async () => {
    setIsCallingRpc(true);
    setRpcResult(null);
    try {
      const parsedBody = JSON.parse(rpcPayloadPreview);
      const res = await fetch('/api/mcp/youtube', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(parsedBody),
      });
      const data = await res.json();
      setRpcResult(data);
    } catch (err: any) {
      setRpcResult({
        jsonrpc: '2.0',
        id: 1,
        error: { code: -32700, message: err?.message || 'Invalid JSON-RPC payload.' },
      });
    } finally {
      setIsCallingRpc(false);
    }
  };

  const navTabs: Array<{ id: McpTab; label: string }> = [
    { id: 'autopilot', label: 'Channel & Trending Shorts' },
    { id: 'packaging', label: 'Next Title, Hook & Description' },
    { id: 'setup', label: 'Custom MCP Setup & Prompt' },
    { id: 'inspector', label: 'MCP JSON-RPC Inspector' },
  ];

  return (
    <div className="min-h-screen bg-[#090b10] text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0d1017] px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="p-2 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 rounded-lg transition-colors"
                aria-label="Back to hub"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-red-400 font-semibold uppercase tracking-wide">
                <PlaySquare className="w-3.5 h-3.5" />
                TrueArtAvatar ChannelMCP
                <span className="text-slate-600">·</span>
                <span className="text-slate-400 normal-case font-normal">
                  MCP Server JSON-RPC 2.0 · Public Channel & Shorts Autopilot
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-white mt-0.5 truncate">
                {analysis ? `${analysis.channelTitle} (${analysis.handle})` : 'Connect YouTube Channel & Run MCP Autopilot'}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => copyText(mcpEndpointUrl, 'hdr-url')}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-[#141923] border border-slate-700 hover:border-slate-500 rounded-lg transition-colors"
            >
              {copiedKey === 'hdr-url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5 text-red-400" />}
              {copiedKey === 'hdr-url' ? 'Copied MCP URL' : 'Copy MCP Server URL'}
            </button>

            <button
              type="button"
              onClick={handleFullAutopilot}
              disabled={isScanning || isGeneratingPack}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-60 rounded-lg transition-colors"
            >
              {isScanning || isGeneratingPack ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {isScanning
                ? 'Analyzing Videos...'
                : isGeneratingPack
                ? 'Writing Next Title & Hook...'
                : 'Analyze + Find Shorts + Write Next Video'}
            </button>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <nav className="max-w-7xl mx-auto mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto">
          {navTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === t.id
                  ? 'border-red-500 text-red-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
          <div className="ml-auto hidden lg:flex items-center gap-3 text-xs text-slate-500 font-mono tabular-nums pl-4">
            <span>Tools: {mcpManifestTools.length || 4}</span>
            <span>·</span>
            <span>Protocol: 2024-11-05</span>
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Shared Channel Connector Strip */}
        <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4 space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                YouTube Channel Handle or URL
              </label>
              <input
                type="text"
                value={channelInput}
                onChange={(e) => setChannelInput(e.target.value)}
                placeholder="@yourchannel or https://youtube.com/@..."
                className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                Shorts Niche / Topic Filter
              </label>
              <input
                type="text"
                value={shortsQueryOverride}
                onChange={(e) => setShortsQueryOverride(e.target.value)}
                placeholder="Auto-detect from channel..."
                className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-red-500"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex gap-2">
              <button
                type="button"
                onClick={runChannelScanAndShorts}
                disabled={isScanning}
                className="flex-1 flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-slate-100 bg-[#182030] hover:bg-[#1f293d] border border-slate-600 rounded-lg transition-colors"
              >
                {isScanning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                {isScanning ? 'Connecting...' : 'Sync Videos & Shorts'}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center pt-1">
            <input
              type="text"
              value={directive}
              onChange={(e) => setDirective(e.target.value)}
              placeholder="Optional next video instruction (e.g. 'Focus on 60-second street chaat recipe with high curiosity hook')..."
              className="flex-1 bg-[#141925] border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500"
            />
            <button
              type="button"
              onClick={() => runGenerateNextPack()}
              disabled={isGeneratingPack || isScanning}
              className="px-4 py-2 text-xs font-semibold text-amber-300 border border-amber-500/40 hover:bg-amber-500/10 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              {isGeneratingPack ? 'Generating...' : 'Write Next Title, Hook & Description'}
            </button>
          </div>

          {scanError && (
            <div className="flex items-start gap-2.5 p-3 bg-red-950/50 border border-red-800/80 rounded-lg text-xs text-red-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{scanError}</span>
            </div>
          )}
          {packError && (
            <div className="flex items-start gap-2.5 p-3 bg-red-950/50 border border-red-800/80 rounded-lg text-xs text-red-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{packError}</span>
            </div>
          )}
        </section>

        {/* TAB 1: CHANNEL VIDEOS & TRENDING SHORTS */}
        {activeTab === 'autopilot' && (
          <div className="space-y-6">
            {/* Channel Metrics Summary */}
            {analysis ? (
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-4 space-y-1">
                  <div className="text-xs text-slate-400">Connected Channel</div>
                  <div className="text-base font-bold text-white truncate">{analysis.channelTitle}</div>
                  <div className="text-xs text-slate-400 font-mono truncate">
                    {analysis.subscriberText} · {analysis.detectedNiche}
                  </div>
                </div>
                <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-4 space-y-1">
                  <div className="text-xs text-slate-400">Recent Feed Views</div>
                  <div className="text-xl font-bold text-white font-mono tabular-nums">
                    {formatCompactViews(analysis.totalViewsSampled)}
                  </div>
                  <div className="text-xs text-slate-400 font-mono tabular-nums">
                    Across {analysis.videoCountAnalyzed} latest uploads
                  </div>
                </div>
                <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-4 space-y-1">
                  <div className="text-xs text-slate-400">Average Views / Video</div>
                  <div className="text-xl font-bold text-white font-mono tabular-nums">
                    {formatCompactViews(analysis.avgViews)}
                  </div>
                  <div className="text-xs text-slate-400 font-mono tabular-nums">
                    Median {formatCompactViews(analysis.medianViews)}
                  </div>
                </div>
                <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-4 space-y-1">
                  <div className="text-xs text-slate-400">Top Recent Upload</div>
                  <div className="text-sm font-bold text-amber-300 truncate">
                    {analysis.topVideo?.title || 'N/A'}
                  </div>
                  <div className="text-xs text-slate-400 font-mono tabular-nums">
                    {analysis.topVideo ? `${analysis.topVideo.viewsFormatted} views` : '—'}
                  </div>
                </div>
              </section>
            ) : (
              <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-8 text-center space-y-3">
                <PlaySquare className="w-8 h-8 text-red-400 mx-auto" />
                <h2 className="text-base font-bold text-white">Ready to Connect Public YouTube Channel</h2>
                <p className="text-xs text-slate-400 max-w-lg mx-auto">
                  Click Sync Videos & Shorts above to pull real recent uploads, view counts, keywords, and live trending Shorts for {channelInput || DEFAULT_CHANNEL_INPUT}.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Channel Recent Uploads */}
              <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-white">Channel Video Analysis</h2>
                    <p className="text-xs text-slate-400">
                      {analysis?.topKeywords?.length
                        ? `Top keywords: ${analysis.topKeywords.join(' · ')}`
                        : 'Live uploads fetched directly from YouTube channel feed'}
                    </p>
                  </div>
                  {analysis && (
                    <a
                      href={safeYouTubeHref(analysis.channelUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                    >
                      Open Channel <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {!analysis || analysis.recentVideos.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    No uploads loaded yet. Click Sync Videos & Shorts to fetch live channel data.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                    {analysis.recentVideos.map((v) => (
                      <div
                        key={v.videoId}
                        className="flex items-center gap-3 p-2.5 bg-[#141925] border border-slate-800 rounded-lg"
                      >
                        <img
                          src={v.thumbnailUrl}
                          alt={v.title}
                          className="w-24 h-14 object-cover rounded shrink-0 bg-slate-900"
                          loading="lazy"
                        />
                        <div className="min-w-0 flex-1">
                          <a
                            href={safeYouTubeHref(v.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-white hover:text-red-300 line-clamp-2"
                          >
                            {v.title}
                          </a>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
                            <span>{v.viewsFormatted} views</span>
                            <span>·</span>
                            <span>{v.isShort ? 'Short' : 'Video'}</span>
                            <span>·</span>
                            <span>{v.publishedAt ? v.publishedAt.slice(0, 10) : ''}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Right Column: Live Trending Shorts */}
              <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Flame className="w-4 h-4 text-amber-400" />
                      Trending Shorts Radar
                    </h2>
                    <p className="text-xs text-slate-400">
                      Real high-velocity YouTube Shorts in your channel&apos;s niche
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={runTrendingShortsOnly}
                    disabled={isSearchingShorts}
                    className="px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-700 hover:border-slate-500 rounded-lg"
                  >
                    {isSearchingShorts ? 'Searching...' : 'Refresh Shorts'}
                  </button>
                </div>

                {trendingShorts.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    Click Sync Videos & Shorts or Refresh Shorts to discover live trending Shorts.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                    {trendingShorts.map((s) => (
                      <div
                        key={s.videoId}
                        className="flex items-center gap-3 p-2.5 bg-[#141925] border border-slate-800 rounded-lg"
                      >
                        <img
                          src={s.thumbnailUrl}
                          alt={s.title}
                          className="w-16 h-24 object-cover rounded shrink-0 bg-slate-900"
                          loading="lazy"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <a
                            href={safeYouTubeHref(s.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-white hover:text-amber-300 line-clamp-2"
                          >
                            {s.title}
                          </a>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {s.channelName} · {s.viewsText}
                          </div>
                          <div className="text-[11px] text-amber-300/90">
                            Hook pattern: {s.hookFormula}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {/* TAB 2: NEXT TITLE, HOOK & DESCRIPTION */}
        {activeTab === 'packaging' && (
          <div className="space-y-6">
            {!nextPack ? (
              <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-10 text-center space-y-3">
                <TrendingUp className="w-8 h-8 text-amber-400 mx-auto" />
                <h2 className="text-base font-bold text-white">Generate Your Next Video Blueprint</h2>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Click Write Next Title, Hook & Description above to synthesize a high-CTR title, 0–3s hook, and full SEO description based on your channel and trending Shorts.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  {/* Primary Title + Variants */}
                  <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-amber-400 font-semibold uppercase tracking-wide">
                        Next Video Title · {nextPack.targetFormat}
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(nextPack.primaryTitle, 'pack-title')}
                        className="text-xs text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === 'pack-title' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy Title
                      </button>
                    </div>
                    <input
                      type="text"
                      value={nextPack.primaryTitle}
                      onChange={(e) => setNextPack({ ...nextPack, primaryTitle: e.target.value })}
                      className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3.5 py-2.5 text-base font-bold text-white focus:outline-none focus:border-red-500"
                    />
                    <div className="text-[11px] font-mono tabular-nums text-slate-400">
                      Length: {nextPack.primaryTitle.length} chars (target &le; 65)
                    </div>

                    {nextPack.alternateTitles.length > 0 && (
                      <div className="pt-2 border-t border-slate-800 space-y-1.5">
                        <div className="text-xs font-semibold text-slate-400">A/B Test Variants</div>
                        {nextPack.alternateTitles.map((alt, i) => (
                          <div key={i} className="flex items-center justify-between gap-2 text-xs text-slate-200 bg-[#141925] px-3 py-2 rounded-lg">
                            <span>{alt}</span>
                            <button
                              type="button"
                              onClick={() => copyText(alt, `alt-${i}`)}
                              className="text-slate-400 hover:text-white shrink-0"
                            >
                              {copiedKey === `alt-${i}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* 0-3s Hook */}
                  <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">0–3 Second Opening Hook</h3>
                      <button
                        type="button"
                        onClick={() => copyText(`${nextPack.openingHook}\nOn-Screen: ${nextPack.hookOnScreenText}`, 'pack-hook')}
                        className="text-xs text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === 'pack-hook' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy Hook
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={nextPack.openingHook}
                      onChange={(e) => setNextPack({ ...nextPack, openingHook: e.target.value })}
                      className="w-full bg-[#151a26] border border-slate-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-red-500"
                    />
                    <div className="text-xs text-amber-300">
                      On-Screen Text Overlay: <span className="text-white font-semibold">{nextPack.hookOnScreenText}</span>
                    </div>
                  </section>

                  {/* Description */}
                  <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">SEO Description & Chapters</h3>
                      <button
                        type="button"
                        onClick={() => copyText(nextPack.description, 'pack-desc')}
                        className="text-xs text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === 'pack-desc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy Description
                      </button>
                    </div>
                    <textarea
                      rows={8}
                      value={nextPack.description}
                      onChange={(e) => setNextPack({ ...nextPack, description: e.target.value })}
                      className="w-full bg-[#151a26] border border-slate-700 rounded-lg p-3 text-xs text-slate-100 leading-relaxed font-mono focus:outline-none focus:border-red-500"
                    />
                  </section>
                </div>

                {/* Right Summary Column */}
                <aside className="space-y-4">
                  <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-bold text-white">Strategy & Reasoning</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{nextPack.reasoning}</p>
                  </div>

                  <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">Keywords & Hashtags</h3>
                      <button
                        type="button"
                        onClick={() => copyText([...nextPack.tags, ...nextPack.hashtags].join(', '), 'pack-tags')}
                        className="text-xs text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === 'pack-tags' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        Copy All
                      </button>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">
                      {nextPack.tags.join(' · ')}
                    </p>
                    <p className="text-xs text-red-400 font-mono">
                      {nextPack.hashtags.join(' ')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `TITLE:\n${nextPack.primaryTitle}\n\nHOOK (0-3s):\n${nextPack.openingHook}\nOn-Screen: ${nextPack.hookOnScreenText}\n\nDESCRIPTION:\n${nextPack.description}\n\nTAGS:\n${nextPack.tags.join(', ')}\n\nHASHTAGS:\n${nextPack.hashtags.join(' ')}`,
                        'pack-all'
                      )
                    }
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-xl transition-colors"
                  >
                    {copiedKey === 'pack-all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedKey === 'pack-all' ? 'Copied Complete Video Blueprint' : 'Copy Full Title + Hook + Description'}
                  </button>
                </aside>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CUSTOM MCP SERVER SETUP & PROMPT */}
        {activeTab === 'setup' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-5">
              <div>
                <h2 className="text-base font-bold text-white">4-Step Custom MCP Server Connection</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Connect any MCP-compatible AI assistant to your live TrueArtAvatar ChannelMCP server.
                </p>
              </div>

              <ol className="space-y-4 text-xs text-slate-200">
                <li className="space-y-1">
                  <div className="font-bold text-white">1. AI Client &gt; Plugins / Connectors &gt; Add Custom MCP Server</div>
                  <p className="text-slate-400">Open custom MCP server settings in your assistant workspace.</p>
                </li>
                <li className="space-y-2">
                  <div className="font-bold text-white">2. Set Name to <span className="font-mono text-amber-300">trueartavatar-yt</span> &amp; Paste Server URL</div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={mcpEndpointUrl}
                      className="flex-1 bg-[#141925] border border-slate-700 rounded-lg px-3 py-2 font-mono text-xs text-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => copyText(mcpEndpointUrl, 'setup-url')}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-medium"
                    >
                      {copiedKey === 'setup-url' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </li>
                <li className="space-y-2">
                  <div className="font-bold text-white">3. Click Connect (Optional Bearer Session Header)</div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleIssueMcpToken}
                      disabled={isIssuingToken}
                      className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      {isIssuingToken ? 'Issuing Token...' : 'Issue Signed MCP Bearer Token'}
                    </button>
                    {mcpBearerToken && (
                      <button
                        type="button"
                        onClick={() => copyText(`Bearer ${mcpBearerToken}`, 'setup-tok')}
                        className="px-3 py-2 bg-[#141925] border border-slate-700 rounded-lg text-xs font-mono text-emerald-300"
                      >
                        {copiedKey === 'setup-tok' ? 'Copied Bearer Header' : 'Copy Authorization Header'}
                      </button>
                    )}
                  </div>
                </li>
                <li className="space-y-1">
                  <div className="font-bold text-white">4. Paste Your Channel Handle &amp; Prompt</div>
                  <p className="text-slate-400">
                    Provide your handle (e.g. <span className="font-mono text-slate-200">{channelInput}</span>) so the MCP tools analyze uploads, find trending Shorts, and write your next title, hook &amp; description.
                  </p>
                </li>
              </ol>
            </section>

            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">Ready-to-Paste Autopilot Prompt</h2>
                  <p className="text-xs text-slate-400">Customize or copy this prompt into your connected MCP assistant.</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(`${promptText}\n\nChannel Handle: ${channelInput}`, 'copy-prompt')}
                  className="flex items-center gap-1.5 px-3 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg text-xs font-bold"
                >
                  {copiedKey === 'copy-prompt' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'copy-prompt' ? 'Copied Prompt' : 'Copy Prompt'}
                </button>
              </div>
              <textarea
                rows={9}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                className="w-full bg-[#141925] border border-slate-700 rounded-lg p-3.5 text-xs text-slate-100 leading-relaxed font-mono focus:outline-none focus:border-red-500"
              />
              <div className="border-t border-slate-800 pt-3 space-y-2">
                <div className="text-xs font-semibold text-slate-300">Exposed MCP Tools</div>
                <div className="space-y-1.5">
                  {mcpManifestTools.map((tool) => (
                    <div key={tool.name} className="text-xs text-slate-400">
                      <span className="font-mono text-amber-300 font-semibold">{tool.name}</span>
                      <span> — {tool.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: LIVE MCP JSON-RPC INSPECTOR */}
        {activeTab === 'inspector' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Terminal className="w-4 h-4 text-red-400" />
                  Live MCP JSON-RPC 2.0 Request
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={rpcMethod}
                    onChange={(e) => setRpcMethod(e.target.value as any)}
                    className="bg-[#151a26] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="initialize">initialize</option>
                    <option value="tools/list">tools/list</option>
                    <option value="tools/call">tools/call</option>
                  </select>
                  {rpcMethod === 'tools/call' && (
                    <select
                      value={rpcToolName}
                      onChange={(e) => setRpcToolName(e.target.value)}
                      className="bg-[#151a26] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="connect_and_analyze_channel">connect_and_analyze_channel</option>
                      <option value="find_trending_shorts">find_trending_shorts</option>
                      <option value="generate_next_video_pack">generate_next_video_pack</option>
                      <option value="run_full_channel_autopilot">run_full_channel_autopilot</option>
                    </select>
                  )}
                </div>
              </div>

              <textarea
                rows={14}
                value={rpcPayloadPreview}
                onChange={(e) => setRpcPayloadPreview(e.target.value)}
                className="w-full bg-[#141925] border border-slate-700 rounded-lg p-3 text-xs font-mono text-slate-100 focus:outline-none focus:border-red-500"
              />

              <button
                type="button"
                onClick={handleExecuteRpc}
                disabled={isCallingRpc}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-60 rounded-lg"
              >
                {isCallingRpc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                {isCallingRpc ? 'Executing MCP Call...' : 'Send JSON-RPC Request to /api/mcp/youtube'}
              </button>
            </section>

            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="text-sm font-bold text-white">Live MCP Server Response</div>
              <pre className="w-full h-[360px] overflow-auto bg-[#090b10] border border-slate-800 rounded-lg p-3.5 text-xs font-mono text-emerald-300">
                {rpcResult ? JSON.stringify(rpcResult, null, 2) : 'Execute an MCP JSON-RPC request to inspect the live response.'}
              </pre>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default YouTubeMcpStudio;
