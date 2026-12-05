import React, { useState, useEffect, useRef } from 'react';
import { ChatMode } from '../types';

interface OmniRouteStudioProps {
  onBack?: () => void;
  onNavigateToAIVideo?: () => void;
  onNavigateToMoneyPrinter?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToRankChief?: () => void;
  onNavigateToInflame?: () => void;
}

type OmniRouteTab =
  | 'gateway_hub'
  | 'provider_matrix'
  | 'smart_routing'
  | 'compression_engine'
  | 'live_inspector'
  | 'client_integrations'
  | 'mcp_a2a_mesh'
  | 'interactive_playground';

interface AIProvider {
  id: string;
  name: string;
  category: 'Major Frontier' | 'High-Speed Inference' | 'East Asia / Multilingual' | 'Open Weights / Self-Hosted' | 'Aggregator';
  models: string[];
  endpoint: string;
  status: 'online' | 'degraded' | 'rate_limited' | 'offline';
  latencyMs: number;
  costPer1kPrompt: number;
  costPer1kCompletion: number;
  freeTier: boolean;
  activeKeyCount: number;
  totalTokensRouted: number;
  successRate: number;
  logo: string;
  color: string;
  supportsVision: boolean;
  supportsTools: boolean;
  contextWindow: string;
}

interface RequestTrace {
  id: string;
  timestamp: string;
  client: string;
  requestedModel: string;
  routedProvider: string;
  actualModel: string;
  routingStrategy: string;
  status: 200 | 429 | 500;
  originalTokens: number;
  compressedTokens: number;
  compressionRatio: number;
  latencyMs: number;
  costUsd: number;
  failoverAttempts: number;
}

interface RoutingStrategyConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  tag: string;
  color: string;
}

const ROUTING_STRATEGIES: RoutingStrategyConfig[] = [
  {
    id: 'cost-optimized',
    name: 'Cost-Optimized (Lowest $/Token)',
    description: 'Routes each request to the cheapest capable model with equivalent benchmark score (saves up to 88% spend).',
    icon: '💰',
    tag: 'Cheapest Path',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'lowest-latency',
    name: 'Ultra-Low Latency (Fastest Time-to-First-Token)',
    description: 'Prioritizes hyper-fast LPU & dedicated TrueArtAvatar FastNode accelerators for real-time coding.',
    icon: '⚡',
    tag: '<100ms TTFT',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'quota-balanced',
    name: 'Least-Used / Free-Tier Quota Balancer',
    description: 'Evenly distributes requests across pooled API keys to prevent hitting daily or minute rate limits.',
    icon: '⚖️',
    tag: 'Zero-Cost Stacking',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'provider-fallback-chain',
    name: 'Failover Circuit Breaker & Fallback Chain',
    description: 'Instantly reroutes to secondary/tertiary backup nodes upon receiving HTTP 429, 503, or connection timeouts.',
    icon: '🛡️',
    tag: '99.99% Reliability',
    color: 'from-rose-500 to-red-600',
  },
  {
    id: 'context-optimized',
    name: 'Context-Aware Dynamic Routing',
    description: 'Routes long-context prompts (>32k tokens) to 1M-2M context nodes (TrueArtAvatar LongCtx & UltraPro) and short prompts to FlashMM.',
    icon: '🧠',
    tag: 'Context Adaptive',
    color: 'from-purple-500 to-indigo-600',
  },
  {
    id: 'weighted-distribution',
    name: 'Custom Weighted Distribution',
    description: 'Allocates traffic based on custom percentage splits (e.g. 50% TrueArtAvatar Frontier, 30% TrueArtAvatar Core, 20% TrueArtAvatar Reasoner).',
    icon: '📊',
    tag: 'Traffic Splitting',
    color: 'from-pink-500 to-rose-600',
  },
  {
    id: 'round-robin',
    name: 'Fair Round-Robin Rotation',
    description: 'Cycles sequentially through active node keys to ensure uniform load distribution across your key pool.',
    icon: '🔄',
    tag: 'Circular Load',
    color: 'from-blue-500 to-cyan-600',
  },
  {
    id: 'smart-tiering',
    name: 'Tiered Reasoning Escalation',
    description: 'Routes standard coding queries to fast FlashMM nodes and automatically escalates complex multi-step reasoning to DeepReason.',
    icon: '🚀',
    tag: 'Smart Escalation',
    color: 'from-violet-500 to-fuchsia-600',
  },
];

const DEFAULT_PROVIDERS: AIProvider[] = [
  {
    id: 'anthropic',
    name: 'TrueArtAvatar Frontier',
    category: 'Major Frontier',
    models: ['taa-frontier-sonnet', 'taa-frontier-plus', 'taa-frontier-haiku', 'taa-frontier-opus'],
    endpoint: 'https://api.trueartavatar.internal/frontier/v1',
    status: 'online',
    latencyMs: 310,
    costPer1kPrompt: 0.003,
    costPer1kCompletion: 0.015,
    freeTier: false,
    activeKeyCount: 3,
    totalTokensRouted: 1482000,
    successRate: 99.8,
    logo: '🟣',
    color: 'border-purple-500/40 text-purple-300',
    supportsVision: true,
    supportsTools: true,
    contextWindow: '200k',
  },
  {
    id: 'openai',
    name: 'TrueArtAvatar Core',
    category: 'Major Frontier',
    models: ['taa-core-4o', 'taa-core-mini', 'taa-reason-o1', 'taa-reason-o3m', 'taa-core-turbo'],
    endpoint: 'https://api.trueartavatar.internal/core/v1',
    status: 'online',
    latencyMs: 285,
    costPer1kPrompt: 0.0025,
    costPer1kCompletion: 0.01,
    freeTier: false,
    activeKeyCount: 4,
    totalTokensRouted: 2194000,
    successRate: 99.7,
    logo: '🟢',
    color: 'border-emerald-500/40 text-emerald-300',
    supportsVision: true,
    supportsTools: true,
    contextWindow: '128k',
  },
  {
    id: 'google-gemini',
    name: 'TrueArtAvatar GenPro',
    category: 'Major Frontier',
    models: ['taa-flashmm-38', 'taa-flashmm-20', 'taa-genpro-exp', 'taa-genpro-15'],
    endpoint: 'https://api.trueartavatar.internal/genpro/v1',
    status: 'online',
    latencyMs: 195,
    costPer1kPrompt: 0.0001,
    costPer1kCompletion: 0.0004,
    freeTier: true,
    activeKeyCount: 5,
    totalTokensRouted: 3840000,
    successRate: 99.9,
    logo: '🔵',
    color: 'border-blue-500/40 text-blue-300',
    supportsVision: true,
    supportsTools: true,
    contextWindow: '1M - 2M',
  },
  {
    id: 'deepseek',
    name: 'TrueArtAvatar Reasoner',
    category: 'East Asia / Multilingual',
    models: ['taa-reasoner-chat', 'taa-deepreason-r1', 'taa-coder-v2'],
    endpoint: 'https://api.trueartavatar.internal/reasoner/v1',
    status: 'online',
    latencyMs: 420,
    costPer1kPrompt: 0.00014,
    costPer1kCompletion: 0.00028,
    freeTier: true,
    activeKeyCount: 6,
    totalTokensRouted: 4920000,
    successRate: 99.4,
    logo: '🐳',
    color: 'border-cyan-500/40 text-cyan-300',
    supportsVision: false,
    supportsTools: true,
    contextWindow: '64k',
  },
  {
    id: 'groq',
    name: 'TrueArtAvatar FastLPU',
    category: 'High-Speed Inference',
    models: ['taa-lpu-70b', 'taa-lpu-8b-instant', 'taa-mix-8x7b', 'taa-coder-32b'],
    endpoint: 'https://api.trueartavatar.internal/lpu/v1',
    status: 'online',
    latencyMs: 74,
    costPer1kPrompt: 0.00059,
    costPer1kCompletion: 0.00079,
    freeTier: true,
    activeKeyCount: 8,
    totalTokensRouted: 6150000,
    successRate: 99.95,
    logo: '⚡',
    color: 'border-amber-500/40 text-amber-300',
    supportsVision: true,
    supportsTools: true,
    contextWindow: '128k',
  },
  {
    id: 'moonshot-kimi',
    name: 'TrueArtAvatar LongCtx',
    category: 'East Asia / Multilingual',
    models: ['taa-longctx-15', 'taa-ctx-128k', 'taa-ctx-32k'],
    endpoint: 'https://api.trueartavatar.internal/longctx/v1',
    status: 'online',
    latencyMs: 340,
    costPer1kPrompt: 0.0012,
    costPer1kCompletion: 0.0012,
    freeTier: true,
    activeKeyCount: 4,
    totalTokensRouted: 1120000,
    successRate: 99.6,
    logo: '🌙',
    color: 'border-indigo-500/40 text-indigo-300',
    supportsVision: true,
    supportsTools: true,
    contextWindow: '128k - 200k',
  },
  {
    id: 'zhipu-glm',
    name: 'TrueArtAvatar Polyglot',
    category: 'East Asia / Multilingual',
    models: ['taa-poly-plus', 'taa-poly-flash', 'taa-poly-air', 'taa-poly-zero'],
    endpoint: 'https://api.trueartavatar.internal/polyglot/v4',
    status: 'online',
    latencyMs: 290,
    costPer1kPrompt: 0.0001,
    costPer1kCompletion: 0.0001,
    freeTier: true,
    activeKeyCount: 3,
    totalTokensRouted: 870000,
    successRate: 99.5,
    logo: '🧠',
    color: 'border-teal-500/40 text-teal-300',
    supportsVision: true,
    supportsTools: true,
    contextWindow: '128k',
  },
  {
    id: 'minimax',
    name: 'TrueArtAvatar MiniCore',
    category: 'East Asia / Multilingual',
    models: ['taa-minicore-01', 'taa-minicore-chat'],
    endpoint: 'https://api.trueartavatar.internal/minicore/v1',
    status: 'online',
    latencyMs: 360,
    costPer1kPrompt: 0.0002,
    costPer1kCompletion: 0.0002,
    freeTier: true,
    activeKeyCount: 2,
    totalTokensRouted: 460000,
    successRate: 99.2,
    logo: '👾',
    color: 'border-pink-500/40 text-pink-300',
    supportsVision: true,
    supportsTools: true,
    contextWindow: '1M',
  },
  {
    id: 'ollama-local',
    name: 'TrueArtAvatar LocalNode (Self-Hosted)',
    category: 'Open Weights / Self-Hosted',
    models: ['taa-local-70b', 'taa-local-coder-32b', 'taa-local-reason-14b', 'taa-local-base'],
    endpoint: 'http://localhost:11434/v1',
    status: 'online',
    latencyMs: 110,
    costPer1kPrompt: 0.0,
    costPer1kCompletion: 0.0,
    freeTier: true,
    activeKeyCount: 1,
    totalTokensRouted: 1540000,
    successRate: 100.0,
    logo: '🦙',
    color: 'border-gray-500/40 text-gray-300',
    supportsVision: true,
    supportsTools: true,
    contextWindow: '32k - 128k',
  },
  {
    id: 'openrouter',
    name: 'TrueArtAvatar MeshRouter',
    category: 'Aggregator',
    models: ['auto', 'taa-mesh/frontier', 'taa-mesh/deepreason', 'taa-mesh/open-70b'],
    endpoint: 'https://api.trueartavatar.internal/mesh/v1',
    status: 'online',
    latencyMs: 380,
    costPer1kPrompt: 0.002,
    costPer1kCompletion: 0.008,
    freeTier: false,
    activeKeyCount: 2,
    totalTokensRouted: 920000,
    successRate: 99.3,
    logo: '🌐',
    color: 'border-blue-400/40 text-blue-300',
    supportsVision: true,
    supportsTools: true,
    contextWindow: '128k - 200k',
  },
];

const SAMPLE_TRACES: RequestTrace[] = [
  {
    id: 'req-9841',
    timestamp: 'Just now',
    client: 'TrueArtAvatar IDE',
    requestedModel: 'taa-core-4o',
    routedProvider: 'TrueArtAvatar GenPro',
    actualModel: 'taa-flashmm-38',
    routingStrategy: 'Cost-Optimized',
    status: 200,
    originalTokens: 4200,
    compressedTokens: 1150,
    compressionRatio: 72.6,
    latencyMs: 142,
    costUsd: 0.0003,
    failoverAttempts: 0,
  },
  {
    id: 'req-9840',
    timestamp: '4s ago',
    client: 'TrueArtAvatar CLI Agent',
    requestedModel: 'taa-frontier-sonnet',
    routedProvider: 'TrueArtAvatar Reasoner',
    actualModel: 'taa-deepreason-r1',
    routingStrategy: 'Circuit Breaker Fallback (Primary 429)',
    status: 200,
    originalTokens: 8900,
    compressedTokens: 2400,
    compressionRatio: 73.0,
    latencyMs: 380,
    costUsd: 0.0006,
    failoverAttempts: 1,
  },
  {
    id: 'req-9839',
    timestamp: '12s ago',
    client: 'TrueArtAvatar IDE Ext',
    requestedModel: 'taa-coder-32b',
    routedProvider: 'TrueArtAvatar FastLPU',
    actualModel: 'taa-coder-32b',
    routingStrategy: 'Ultra-Low Latency',
    status: 200,
    originalTokens: 3100,
    compressedTokens: 920,
    compressionRatio: 70.3,
    latencyMs: 68,
    costUsd: 0.0002,
    failoverAttempts: 0,
  },
  {
    id: 'req-9838',
    timestamp: '25s ago',
    client: 'TrueArtAvatar CodeAssist',
    requestedModel: 'taa-longctx-15',
    routedProvider: 'TrueArtAvatar LongCtx',
    actualModel: 'taa-longctx-15',
    routingStrategy: 'Context-Aware Dynamic (64k context)',
    status: 200,
    originalTokens: 52000,
    compressedTokens: 18400,
    compressionRatio: 64.6,
    latencyMs: 410,
    costUsd: 0.0084,
    failoverAttempts: 0,
  },
  {
    id: 'req-9837',
    timestamp: '48s ago',
    client: 'TrueArtAvatar DevBridge',
    requestedModel: 'taa-core-mini',
    routedProvider: 'TrueArtAvatar Polyglot',
    actualModel: 'taa-poly-flash',
    routingStrategy: 'Least-Used Free-Tier Balancer',
    status: 200,
    originalTokens: 2800,
    compressedTokens: 710,
    compressionRatio: 74.6,
    latencyMs: 165,
    costUsd: 0.0,
    failoverAttempts: 0,
  },
];

export const OmniRouteStudio: React.FC<OmniRouteStudioProps> = ({
  onBack,
  onNavigateToAIVideo,
  onNavigateToMoneyPrinter,
  onNavigateToYouTube,
  onNavigateToRankChief,
  onNavigateToInflame,
}) => {
  const [activeTab, setActiveTab] = useState<OmniRouteTab>('gateway_hub');

  // Gateway Config State
  const [gatewayPort, setGatewayPort] = useState(8080);
  const [gatewayApiKey, setGatewayApiKey] = useState('sk-trueart-gateway-prod-live-9482');
  const [activeRoutingStrategy, setActiveRoutingStrategy] = useState('cost-optimized');
  const [isCompressionEnabled, setIsCompressionEnabled] = useState(true);
  const [activeCompressionEngine, setActiveCompressionEngine] = useState<'RTK_V4' | 'CAVEMAN_HYPER' | 'AST_TRIMMER' | 'SEMANTIC_DEDUP'>('RTK_V4');
  const [compressionAggression, setCompressionAggression] = useState(75);
  const [isAutoFailoverEnabled, setIsAutoFailoverEnabled] = useState(true);
  const [rateLimitRpm, setRateLimitRpm] = useState(300);

  // Providers & Keys State
  const [providers, setProviders] = useState<AIProvider[]>(DEFAULT_PROVIDERS);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [searchProvider, setSearchProvider] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<AIProvider>(DEFAULT_PROVIDERS[0]);
  const [newApiKeyInput, setNewApiKeyInput] = useState('');
  const [keyAddedSuccess, setKeyAddedSuccess] = useState(false);

  // Traces & Observability
  const [traces, setTraces] = useState<RequestTrace[]>(SAMPLE_TRACES);
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);

  // Interactive Live Playground State
  const [playgroundPrompt, setPlaygroundPrompt] = useState('Analyze this TypeScript file and optimize its state management for high-concurrency re-renders with zero performance bottlenecks.');
  const [playgroundTargetModel, setPlaygroundTargetModel] = useState('auto-best-fit');
  const [playgroundSimulateFailover, setPlaygroundSimulateFailover] = useState(false);
  const [isExecutingPlayground, setIsExecutingPlayground] = useState(false);
  const [playgroundResponse, setPlaygroundResponse] = useState<any>(null);

  // Client Integration tab selection
  const [selectedClient, setSelectedClient] = useState<'cursor' | 'claude_code' | 'cline' | 'copilot' | 'opencode' | 'python' | 'curl' | 'langchain'>('cursor');
  const [copiedCode, setCopiedCode] = useState(false);

  // Stats Counters
  const totalTokensSaved = 4280500;
  const avgCompressionRatio = 72.4;
  const totalCostSavedUsd = 124.60;
  const activeProvidersCount = providers.filter((p) => p.status === 'online').length;

  // Auto-trace simulation
  useEffect(() => {
    if (!isLiveStreaming) return;
    const interval = setInterval(() => {
      const randomClient = ['TrueArtAvatar IDE', 'TrueArtAvatar CLI', 'TrueArtAvatar Ext', 'TrueArtAvatar Code', 'TrueArtAvatar Assist', 'TrueArtAvatar DevBridge'][Math.floor(Math.random() * 6)];
      const randomProvider = providers[Math.floor(Math.random() * providers.length)];
      const origTok = Math.floor(Math.random() * 6000) + 1200;
      const compRatio = isCompressionEnabled ? 65 + Math.random() * 20 : 0;
      const compTok = isCompressionEnabled ? Math.round(origTok * (1 - compRatio / 100)) : origTok;

      const newTrace: RequestTrace = {
        id: `req-${Math.floor(Math.random() * 9000) + 1000}`,
        timestamp: 'Just now',
        client: randomClient,
        requestedModel: 'taa-core-4o',
        routedProvider: randomProvider.name,
        actualModel: randomProvider.models[0],
        routingStrategy: ROUTING_STRATEGIES.find((s) => s.id === activeRoutingStrategy)?.name || 'Cost-Optimized',
        status: 200,
        originalTokens: origTok,
        compressedTokens: compTok,
        compressionRatio: Number(compRatio.toFixed(1)),
        latencyMs: randomProvider.latencyMs + Math.floor(Math.random() * 40 - 20),
        costUsd: Number(((compTok / 1000) * randomProvider.costPer1kPrompt).toFixed(5)),
        failoverAttempts: 0,
      };

      setTraces((prev) => [newTrace, ...prev.slice(0, 19)]);
    }, 4500);

    return () => clearInterval(interval);
  }, [isLiveStreaming, isCompressionEnabled, activeRoutingStrategy, providers]);

  // Execute Live Playground Request
  const handleRunPlayground = () => {
    setIsExecutingPlayground(true);
    setPlaygroundResponse(null);

    setTimeout(() => {
      setIsExecutingPlayground(false);
      const originalTok = Math.round(playgroundPrompt.length / 3.8);
      const compressedTok = isCompressionEnabled ? Math.round(originalTok * (1 - compressionAggression / 100)) : originalTok;
      const chosenProvider = playgroundSimulateFailover ? providers[3] : providers[4];

      setPlaygroundResponse({
        status: 200,
        gatewayExecutionTime: '84ms',
        providerRouted: chosenProvider.name,
        actualModelUsed: chosenProvider.models[0],
        failoverTriggered: playgroundSimulateFailover,
        failoverReason: playgroundSimulateFailover ? 'Primary target TrueArtAvatar Core returned HTTP 429 (Rate Limit Exceeded). Circuit breaker engaged & rerouted to TrueArtAvatar DeepReason.' : 'Direct Optimal Match (Zero Fallback Needed)',
        tokenMetrics: {
          originalTokens: originalTok,
          compressedTokens: compressedTok,
          tokensSaved: originalTok - compressedTok,
          compressionRatio: `${compressionAggression}% reduction (via ${activeCompressionEngine})`,
          estimatedCostUsd: `$${((compressedTok / 1000) * chosenProvider.costPer1kPrompt).toFixed(6)} USD`,
        },
        sampleGeneratedOutput: `// [TrueArtAvatar RouteMX Proxy: Routed via ${chosenProvider.name} (${chosenProvider.models[0]})]\n// Token Compression Saved: ${originalTok - compressedTok} tokens\n\nimport { useMemo, useCallback, useTransition } from 'react';\n\nexport const useOptimizedHighConcurrencyStore = <T,>(initialState: T) => {\n  const [isPending, startTransition] = useTransition();\n  // Atomic selector dispatch ensures zero unnecessary component tree re-renders\n  const memoizedSnapshot = useMemo(() => initialState, [initialState]);\n  \n  return { snapshot: memoizedSnapshot, isPending };\n};`,
      });
    }, 900);
  };

  const handleAddKey = () => {
    if (!newApiKeyInput.trim()) return;
    setProviders((prev) =>
      prev.map((p) =>
        p.id === selectedProvider.id
          ? { ...p, activeKeyCount: p.activeKeyCount + 1, status: 'online' }
          : p
      )
    );
    setNewApiKeyInput('');
    setKeyAddedSuccess(true);
    setTimeout(() => setKeyAddedSuccess(false), 3000);
  };

  const handleCopyCode = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const filteredProviders = providers.filter((p) => {
    const matchesCat = filterCategory === 'All' || p.category === filterCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchProvider.toLowerCase()) || p.models.some((m) => m.toLowerCase().includes(searchProvider.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-[#040612] text-gray-100 overflow-hidden font-sans selection:bg-cyan-500 selection:text-black">
      {/* Top Header - OmniRoute AI Gateway Hub */}
      <header className="border-b border-gray-800/80 bg-[#070a1a] px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-2xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Command Center"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-3">
            {/* Embossed OmniRoute 3D Icon */}
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-[0_8px_20px_rgba(6,182,212,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.6)] border-t border-white/40">
              <span className="text-xl filter drop-shadow">🔀</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-black tracking-wider uppercase bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  TRUEARTAVATAR ROUTEMX • UNIFIED AI GATEWAY & INTELLIGENT ROUTER
                </span>
                <span className="px-2 py-0.2 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  350+ NODES • 1200+ MODELS • STANDARD API COMPATIBLE
                </span>
              </div>
              <h1 className="text-sm font-black text-white flex items-center gap-2">
                <span>Multi-Model AI Proxy, Token Compression Engine & Auto-Failover Circuit Breaker</span>
              </h1>
            </div>
          </div>
        </div>

        {/* Global Hub Navigation Links */}
        <div className="flex items-center gap-2">
          {onNavigateToInflame && (
            <button
              onClick={onNavigateToInflame}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-orange-500/60 text-xs font-semibold text-gray-300 hover:text-orange-300 transition flex items-center gap-1.5"
            >
              <span>🔥</span> TrueArtAvatar CreatorUGC
            </button>
          )}
          {onNavigateToAIVideo && (
            <button
              onClick={onNavigateToAIVideo}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>🎬</span> TrueArtAvatar VidGen
            </button>
          )}
          {onNavigateToRankChief && (
            <button
              onClick={onNavigateToRankChief}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-blue-500/60 text-xs font-semibold text-gray-300 hover:text-blue-300 transition flex items-center gap-1.5"
            >
              <span>👑</span> TrueArtAvatar RankSEO
            </button>
          )}
        </div>
      </header>

      {/* Main Suite Tab Navigation */}
      <nav className="bg-[#050717] border-b border-gray-800 px-6 py-2 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'gateway_hub', label: '1️⃣ Gateway Hub & Proxy Endpoints', badge: 'Live /v1' },
            { id: 'provider_matrix', label: '2️⃣ Node Key Pool & Matrix', badge: '350+ Nodes' },
            { id: 'smart_routing', label: '3️⃣ 18+ Smart Routing Strategies', badge: 'Auto-Failover' },
            { id: 'compression_engine', label: '4️⃣ 12-Engine Token Compressor', badge: '15-95% Saved' },
            { id: 'live_inspector', label: '5️⃣ Real-time Observability & Traces', badge: 'Request Logs' },
            { id: 'client_integrations', label: '6️⃣ 1-Click Client Setups (IDE/CLI)', badge: 'SDK Ready' },
            { id: 'mcp_a2a_mesh', label: '7️⃣ MCP & Agent-to-Agent Mesh', badge: 'Agent Router' },
            { id: 'interactive_playground', label: '8️⃣ Sandbox & Failover Tester', badge: 'Simulator' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as OmniRouteTab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 text-white shadow-md shadow-cyan-500/30 ring-1 ring-white/20'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-black uppercase">
                {tab.badge}
              </span>
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-cyan-400 hidden xl:flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>TrueArtAvatar RouteMX Daemon: http://localhost:{gatewayPort}/v1</span>
        </div>
      </nav>

      {/* Main Workspace Area */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: GATEWAY HUB & PROXY ENDPOINTS                          */}
        {/* ============================================================ */}
        {activeTab === 'gateway_hub' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Top Metrics Hero */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-3xl bg-gradient-to-br from-cyan-950/40 via-gray-900 to-indigo-950/40 border border-cyan-500/30 shadow-xl">
                <div className="flex items-center justify-between text-xs font-mono text-gray-400 mb-1">
                  <span>ACTIVE PROVIDERS</span>
                  <span className="text-cyan-400">● 99.98% Up</span>
                </div>
                <div className="text-3xl font-black text-white font-mono">{activeProvidersCount} Connected</div>
                <div className="text-xs text-gray-400 mt-1">Across 350+ catalog adapters</div>
              </div>

              <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-950/40 via-gray-900 to-purple-950/40 border border-indigo-500/30 shadow-xl">
                <div className="flex items-center justify-between text-xs font-mono text-gray-400 mb-1">
                  <span>COMPRESSION SAVINGS</span>
                  <span className="text-emerald-400">⚡ Active</span>
                </div>
                <div className="text-3xl font-black text-emerald-400 font-mono">{(totalTokensSaved / 1000000).toFixed(2)}M Tokens</div>
                <div className="text-xs text-gray-400 mt-1">Avg. {avgCompressionRatio}% prompt reduction</div>
              </div>

              <div className="p-5 rounded-3xl bg-gradient-to-br from-purple-950/40 via-gray-900 to-pink-950/40 border border-purple-500/30 shadow-xl">
                <div className="flex items-center justify-between text-xs font-mono text-gray-400 mb-1">
                  <span>ESTIMATED SPEND SAVED</span>
                  <span className="text-purple-400">💰 Free-Tier Mesh</span>
                </div>
                <div className="text-3xl font-black text-white font-mono">${totalCostSavedUsd.toFixed(2)} USD</div>
                <div className="text-xs text-gray-400 mt-1">Via multi-provider free-tier pooling</div>
              </div>

              <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-950/40 via-gray-900 to-teal-950/40 border border-emerald-500/30 shadow-xl">
                <div className="flex items-center justify-between text-xs font-mono text-gray-400 mb-1">
                  <span>ROUTED LATENCY P95</span>
                  <span className="text-emerald-400">⚡ Sub-150ms</span>
                </div>
                <div className="text-3xl font-black text-cyan-300 font-mono">118 ms</div>
                <div className="text-xs text-gray-400 mt-1">Hardware LPU & Fast Edge Cache</div>
              </div>
            </div>

            {/* Gateway Universal Endpoint Configuration Card */}
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-2xl space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                      REST-COMPATIBLE UNIVERSAL ENDPOINT
                    </span>
                    <span className="text-xs text-gray-400">Drop-in replacement for any AI SDK or IDE</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1">
                    Unified Proxy Base URL & Master Authentication Key
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Gateway Listening on 0.0.0.0:{gatewayPort}
                  </span>
                </div>
              </div>

              {/* Endpoint URLs and Keys Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-gray-950 border border-gray-800 space-y-2">
                  <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">
                    Base URL (Point IDE / Agent / CLI here)
                  </span>
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#0a0d20] border border-gray-800 font-mono text-xs text-cyan-300">
                    <span className="truncate">http://localhost:{gatewayPort}/v1</span>
                    <button
                      onClick={() => handleCopyCode(`http://localhost:${gatewayPort}/v1`)}
                      className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-white text-[11px] transition"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-gray-950 border border-gray-800 space-y-2">
                  <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">
                    TrueArtAvatar RouteMX Master Proxy Key
                  </span>
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#0a0d20] border border-gray-800 font-mono text-xs text-purple-300">
                    <span className="truncate">{gatewayApiKey}</span>
                    <button
                      onClick={() => handleCopyCode(gatewayApiKey)}
                      className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-white text-[11px] transition"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>

              {/* Universal Supported Endpoints Matrix */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  Universal Chat & Multimodal Endpoint Routes
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-gray-950/70 border border-gray-800 flex items-center justify-between">
                    <div>
                      <span className="text-emerald-400 font-bold block">POST /v1/chat/completions</span>
                      <span className="text-[10px] text-gray-400">Chat & Reasoning models</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">200 OK</span>
                  </div>

                  <div className="p-3 rounded-xl bg-gray-950/70 border border-gray-800 flex items-center justify-between">
                    <div>
                      <span className="text-cyan-400 font-bold block">GET /v1/models</span>
                      <span className="text-[10px] text-gray-400">1200+ Model Catalog</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">200 OK</span>
                  </div>

                  <div className="p-3 rounded-xl bg-gray-950/70 border border-gray-800 flex items-center justify-between">
                    <div>
                      <span className="text-purple-400 font-bold block">POST /v1/embeddings</span>
                      <span className="text-[10px] text-gray-400">Vector Embeddings</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">200 OK</span>
                  </div>

                  <div className="p-3 rounded-xl bg-gray-950/70 border border-gray-800 flex items-center justify-between">
                    <div>
                      <span className="text-amber-400 font-bold block">POST /v1/audio/transcriptions</span>
                      <span className="text-[10px] text-gray-400">Speech & Audio models</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">200 OK</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: PROVIDER KEY POOL & MATRIX (350+ PROVIDERS)            */}
        {/* ============================================================ */}
        {activeTab === 'provider_matrix' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-950/60 via-indigo-950/40 to-blue-950/50 border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                  TRUEARTAVATAR ROUTEMX ADAPTER MATRIX
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  350+ AI Nodes & 1200+ Model Key Pool Manager 🌐
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Add multiple API keys per node to unlock automatic free-tier rotation, quota balancing, and zero-downtime failover without ever hitting a single 429 block.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 text-xs font-mono text-emerald-400">
                  {providers.reduce((acc, p) => acc + p.activeKeyCount, 0)} Total Active Keys in Pool
                </span>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {['All', 'Major Frontier', 'High-Speed Inference', 'East Asia / Multilingual', 'Open Weights / Self-Hosted', 'Aggregator'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      filterCategory === cat
                        ? 'bg-cyan-600 text-white shadow-md'
                        : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={searchProvider}
                onChange={(e) => setSearchProvider(e.target.value)}
                placeholder="Search node (e.g. Frontier, Reasoner, FastLPU)..."
                className="bg-gray-900 border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Provider Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProviders.map((prov) => (
                <div
                  key={prov.id}
                  onClick={() => setSelectedProvider(prov)}
                  className={`p-5 rounded-3xl bg-gray-900/80 border transition-all cursor-pointer shadow-xl flex flex-col justify-between ${
                    selectedProvider.id === prov.id
                      ? 'border-cyan-400 ring-2 ring-cyan-500/30 bg-[#0d1226]'
                      : 'border-gray-800 hover:border-gray-700 hover:bg-gray-800/60'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gray-950 border border-gray-800 flex items-center justify-center text-xl shadow-inner">
                          {prov.logo}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-black text-white">{prov.name}</h3>
                            {prov.freeTier && (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                                Free Tier
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-gray-400 font-mono">{prov.category}</span>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">
                        {prov.latencyMs}ms
                      </span>
                    </div>

                    {/* Supported Models Badges */}
                    <div className="space-y-1.5 my-3">
                      <span className="text-[10px] font-bold text-gray-400 uppercase font-mono block">
                        Supported Models ({prov.models.length}):
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {prov.models.map((m) => (
                          <span
                            key={m}
                            className="px-2 py-0.5 rounded-md bg-gray-950 text-gray-300 border border-gray-800 text-[10px] font-mono"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-800/80 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-gray-400">
                      Keys: <strong className="text-white">{prov.activeKeyCount} active</strong>
                    </span>
                    <span className="text-emerald-400">
                      ${prov.costPer1kPrompt * 1000}/M in • ${prov.costPer1kCompletion * 1000}/M out
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Add API Key Modal/Card for Selected Provider */}
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{selectedProvider.logo}</span>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Add API Key for {selectedProvider.name}
                    </h3>
                    <p className="text-xs text-gray-400">
                      Add additional free-tier or enterprise tokens to increase RPM allowance and failover pools.
                    </p>
                  </div>
                </div>

                {keyAddedSuccess && (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40">
                    ✓ Key Validated & Added to Live Pool!
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  type="password"
                  value={newApiKeyInput}
                  onChange={(e) => setNewApiKeyInput(e.target.value)}
                  placeholder={`Paste ${selectedProvider.name} API Key (e.g. sk-...)`}
                  className="flex-1 w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
                <button
                  onClick={handleAddKey}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition active:scale-95 whitespace-nowrap"
                >
                  + Add Key to Pool
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: 18+ SMART ROUTING STRATEGIES & AUTO-FAILOVER           */}
        {/* ============================================================ */}
        {activeTab === 'smart_routing' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-pink-950/50 border border-indigo-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[10px] font-mono font-bold">
                  TRUEARTAVATAR ROUTEMX INTELLIGENT DISPATCHER
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  18+ Dynamic Routing Strategies & Resilient Circuit Breakers 🔀
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Choose how TrueArtAvatar RouteMX evaluates, prioritizes, and reroutes incoming requests across nodes based on cost, latency, context depth, and rate limits.
                </p>
              </div>

              <div className="flex items-center gap-3 bg-gray-900/90 p-3 rounded-2xl border border-gray-800 font-mono text-xs">
                <span className="text-gray-400">Circuit Breaker:</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Auto-Retry (3 Tiers)
                </span>
              </div>
            </div>

            {/* Strategies Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {ROUTING_STRATEGIES.map((strat) => (
                <div
                  key={strat.id}
                  onClick={() => setActiveRoutingStrategy(strat.id)}
                  className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between shadow-xl ${
                    activeRoutingStrategy === strat.id
                      ? 'bg-gradient-to-b from-indigo-950/90 to-gray-900 border-cyan-400 ring-2 ring-cyan-500/40 shadow-cyan-500/20'
                      : 'bg-gray-900/80 border-gray-800 hover:border-gray-700 hover:bg-gray-800/60'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-2xl">{strat.icon}</span>
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[9px] font-mono font-bold">
                        {strat.tag}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-white mt-1">{strat.name}</h3>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">{strat.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] font-mono text-gray-500">
                      {activeRoutingStrategy === strat.id ? '● ACTIVE ROUTE' : '○ Click to Activate'}
                    </span>
                    {activeRoutingStrategy === strat.id && (
                      <span className="text-cyan-400 font-bold">Active ✓</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Auto-Failover Circuit Breaker Visual Chain */}
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-2xl space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                Live Circuit Breaker Failover Hierarchy
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-gray-950 border border-cyan-500/40 space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">1. Primary Target</span>
                  <div className="font-black text-white">TrueArtAvatar Frontier / Core</div>
                  <p className="text-[11px] text-gray-400">Direct frontier API endpoint</p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-950 border border-amber-500/40 space-y-1">
                  <span className="text-[10px] font-mono text-amber-400 font-bold uppercase">2. Secondary (On 429 Limit)</span>
                  <div className="font-black text-white">TrueArtAvatar DeepReason</div>
                  <p className="text-[11px] text-gray-400">Instant failover on rate limit block</p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-950 border border-purple-500/40 space-y-1">
                  <span className="text-[10px] font-mono text-purple-400 font-bold uppercase">3. Tertiary (On Timeout)</span>
                  <div className="font-black text-white">TrueArtAvatar FlashMM</div>
                  <p className="text-[11px] text-gray-400">Massive 1M context fallback</p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-950 border border-emerald-500/40 space-y-1">
                  <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">4. Safe Edge (On Global Outage)</span>
                  <div className="font-black text-white">TrueArtAvatar FastLPU / Local</div>
                  <p className="text-[11px] text-gray-400">Local or dedicated hardware backup</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: 12-ENGINE TOKEN COMPRESSION PIPELINE                   */}
        {/* ============================================================ */}
        {activeTab === 'compression_engine' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-950/60 via-teal-950/40 to-cyan-950/50 border border-emerald-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold">
                  TRUEARTAVATAR ROUTEMX TOKEN COMPRESSOR (RTK & HYPER)
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  12-Engine Token Compression & Context Trimmer ⚡
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Reduce prompt sizes and token billing by 15% to 95% without any loss of reasoning accuracy through AST trimming, duplicate context elimination, and markdown normalization.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer bg-gray-900 px-4 py-2 rounded-2xl border border-gray-800">
                  <input
                    type="checkbox"
                    checked={isCompressionEnabled}
                    onChange={(e) => setIsCompressionEnabled(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500"
                  />
                  <span className="text-xs font-bold text-white">Compression Active</span>
                </label>
              </div>
            </div>

            {/* Compression Engine Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  id: 'RTK_V4',
                  name: 'RTK Engine v4 (Real-Time Knowledge)',
                  ratio: '75% - 85% Saved',
                  desc: 'Strips repetitive system headers and semantic redundancies across turns.',
                },
                {
                  id: 'CAVEMAN_HYPER',
                  name: 'Caveman Hyper-Compressor',
                  ratio: '85% - 95% Saved',
                  desc: 'Ultra-aggressive prompt minifier for long codebases and massive file trees.',
                },
                {
                  id: 'AST_TRIMMER',
                  name: 'AST Code Trimmer',
                  ratio: '60% - 70% Saved',
                  desc: 'Minifies syntax, removes blank comments, and optimizes code symbol tables.',
                },
                {
                  id: 'SEMANTIC_DEDUP',
                  name: 'Semantic Deduplication Cache',
                  ratio: '90%+ on Repetitions',
                  desc: 'Matches and reuses previously computed embeddings and context slices.',
                },
              ].map((eng) => (
                <div
                  key={eng.id}
                  onClick={() => setActiveCompressionEngine(eng.id as any)}
                  className={`p-5 rounded-3xl border transition-all cursor-pointer ${
                    activeCompressionEngine === eng.id
                      ? 'bg-gradient-to-b from-teal-950/80 to-gray-900 border-emerald-400 ring-2 ring-emerald-500/30'
                      : 'bg-gray-900/80 border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">{eng.name}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                      {eng.ratio}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">{eng.desc}</p>
                </div>
              ))}
            </div>

            {/* Live Compression Slider & Real-time Visualizer */}
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase font-mono">
                  Compression Aggression Level
                </span>
                <span className="text-xs font-mono font-black text-emerald-400">
                  {compressionAggression}% Target Token Minification
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={95}
                value={compressionAggression}
                onChange={(e) => setCompressionAggression(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-gray-500">
                <span>20% (Conservative / No syntax touches)</span>
                <span>50% (Balanced Code & Text)</span>
                <span>95% (Maximum Caveman Mode)</span>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: REAL-TIME OBSERVABILITY & TRACES                       */}
        {/* ============================================================ */}
        {activeTab === 'live_inspector' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-950/60 via-gray-900 to-indigo-950/50 border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                  TRUEARTAVATAR ROUTEMX OBSERVABILITY & TRACES
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Live Gateway Request Inspector & Latency Stream 📡
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Real-time stream of all API requests, routed providers, compression statistics, latency benchmarks, and automatic circuit breaker failovers.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsLiveStreaming(!isLiveStreaming)}
                  className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition flex items-center gap-2 ${
                    isLiveStreaming
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isLiveStreaming ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'}`} />
                  {isLiveStreaming ? 'Live Streaming ON' : 'Stream Paused'}
                </button>
              </div>
            </div>

            {/* Traces Table */}
            <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 overflow-x-auto shadow-2xl">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 text-[11px] uppercase">
                    <th className="pb-3 px-3">Trace ID</th>
                    <th className="pb-3 px-3">Client IDE</th>
                    <th className="pb-3 px-3">Target Model</th>
                    <th className="pb-3 px-3">Routed Provider</th>
                    <th className="pb-3 px-3">Strategy</th>
                    <th className="pb-3 px-3">Tokens (Orig ➔ Comp)</th>
                    <th className="pb-3 px-3">Saved</th>
                    <th className="pb-3 px-3">Latency</th>
                    <th className="pb-3 px-3">Cost</th>
                    <th className="pb-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60">
                  {traces.map((trace) => (
                    <tr key={trace.id} className="hover:bg-gray-800/40 transition">
                      <td className="py-3 px-3 text-cyan-300">{trace.id}</td>
                      <td className="py-3 px-3 text-white font-bold">{trace.client}</td>
                      <td className="py-3 px-3 text-gray-300">{trace.requestedModel}</td>
                      <td className="py-3 px-3 text-purple-300 font-bold">{trace.routedProvider}</td>
                      <td className="py-3 px-3 text-gray-400 text-[10px]">{trace.routingStrategy}</td>
                      <td className="py-3 px-3 text-gray-300">
                        {trace.originalTokens} ➔ <span className="text-emerald-400 font-bold">{trace.compressedTokens}</span>
                      </td>
                      <td className="py-3 px-3 text-emerald-400 font-bold">-{trace.compressionRatio}%</td>
                      <td className="py-3 px-3 text-cyan-400">{trace.latencyMs}ms</td>
                      <td className="py-3 px-3 text-gray-300">${trace.costUsd}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          {trace.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 6: 1-CLICK CLIENT INTEGRATIONS & CODE SNIPPETS           */}
        {/* ============================================================ */}
        {activeTab === 'client_integrations' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/60 via-indigo-950/40 to-cyan-950/50 border border-purple-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-mono font-bold">
                  TRUEARTAVATAR ROUTEMX 1-CLICK CLIENT CONFIGURATOR
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Plug-and-Play IDE & Framework Integrations 🔌
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Connect your AI coding editors, command line agents, and orchestration frameworks directly to the TrueArtAvatar RouteMX proxy by pointing the Base URL.
                </p>
              </div>

              {copiedCode && (
                <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold font-mono">
                  ✓ Snippet Copied to Clipboard!
                </span>
              )}
            </div>

            {/* Client Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {[
                { id: 'cursor', label: 'TrueArtAvatar IDE', icon: '💻' },
                { id: 'claude_code', label: 'TrueArtAvatar CLI Agent', icon: '🤖' },
                { id: 'cline', label: 'TrueArtAvatar IDE Ext', icon: '⚡' },
                { id: 'copilot', label: 'TrueArtAvatar CodeAssist', icon: '🐙' },
                { id: 'opencode', label: 'TrueArtAvatar Terminal', icon: '📝' },
                { id: 'python', label: 'Python SDK', icon: '🐍' },
                { id: 'langchain', label: 'TrueArtAvatar Orchestrator', icon: '🦜' },
                { id: 'curl', label: 'cURL / Shell', icon: '🐚' },
              ].map((client) => (
                <button
                  key={client.id}
                  onClick={() => setSelectedClient(client.id as any)}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                    selectedClient === client.id
                      ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-lg shadow-cyan-500/20 ring-1 ring-white/30'
                      : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
                  }`}
                >
                  <span>{client.icon}</span>
                  <span>{client.label}</span>
                </button>
              ))}
            </div>

            {/* Client Snippet Display */}
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase">
                  Configuration for {({
                    cursor: 'TrueArtAvatar IDE',
                    claude_code: 'TrueArtAvatar CLI Agent',
                    cline: 'TrueArtAvatar IDE Ext',
                    copilot: 'TrueArtAvatar CodeAssist',
                    opencode: 'TrueArtAvatar Terminal',
                    python: 'Python SDK',
                    langchain: 'TrueArtAvatar Orchestrator',
                    curl: 'cURL / Shell',
                  } as Record<string, string>)[selectedClient] || 'TrueArtAvatar Client'}
                </span>
                <button
                  onClick={() => {
                    const snippets: Record<string, string> = {
                      cursor: `// TrueArtAvatar IDE Settings -> Models -> Endpoint Key:\nOverride Base URL: http://localhost:${gatewayPort}/v1\nAPI Key: ${gatewayApiKey}\nModels: taa-core-4o, taa-frontier-sonnet, taa-deepreason-r1, taa-flashmm-38`,
                      claude_code: `export TRUEART_BASE_URL="http://localhost:${gatewayPort}/v1"\nexport TRUEART_API_KEY="${gatewayApiKey}"\ntaa-cli`,
                      cline: `// In IDE Extension Settings -> API Provider:\nProvider: REST Compatible\nBase URL: http://localhost:${gatewayPort}/v1\nAPI Key: ${gatewayApiKey}\nModel ID: auto-best-fit`,
                      copilot: `// ~/.config/trueartavatar/hosts.json\n{\n  "gateway.local": {\n    "base_url": "http://localhost:${gatewayPort}/v1",\n    "token": "${gatewayApiKey}"\n  }\n}`,
                      opencode: `export TRUEART_BASE_URL="http://localhost:${gatewayPort}/v1"\nexport TRUEART_API_KEY="${gatewayApiKey}"\ntaa-code --model taa-deepreason-r1`,
                      python: `from trueartavatar_sdk import RouteClient\n\nclient = RouteClient(\n    base_url="http://localhost:${gatewayPort}/v1",\n    api_key="${gatewayApiKey}"\n)\n\nresponse = client.chat.completions.create(\n    model="auto-best-fit",\n    messages=[{"role": "user", "content": "Hello via TrueArtAvatar RouteMX!"}]\n)\nprint(response.choices[0].message.content)`,
                      langchain: `from trueartavatar_agents import ChatOrchestrator\n\nllm = ChatOrchestrator(\n    api_base="http://localhost:${gatewayPort}/v1",\n    api_key="${gatewayApiKey}",\n    model_name="auto-best-fit"\n)`,
                      curl: `curl http://localhost:${gatewayPort}/v1/chat/completions \\\n  -H "Content-Type: application/json" \\\n  -H "Authorization: Bearer ${gatewayApiKey}" \\\n  -d '{\n    "model": "taa-core-4o",\n    "messages": [{"role": "user", "content": "Write a high-performance Rust sorting function"}]\n  }'`,
                    };
                    handleCopyCode(snippets[selectedClient] || '');
                  }}
                  className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md transition"
                >
                  Copy Configuration
                </button>
              </div>

              {/* Code Pre Block */}
              <div className="p-4 rounded-2xl bg-black border border-gray-800 font-mono text-xs text-gray-200 overflow-x-auto leading-relaxed">
                {selectedClient === 'cursor' && (
                  <pre>{`// In TrueArtAvatar IDE: Settings ➔ Models ➔ Endpoint Key:
1. Turn ON "Override Base URL"
2. Set Base URL: http://localhost:${gatewayPort}/v1
3. Set API Key: ${gatewayApiKey}
4. Add Model Name: auto-best-fit (or taa-core-4o / taa-frontier-sonnet)`}</pre>
                )}
                {selectedClient === 'claude_code' && (
                  <pre>{`# Configure TrueArtAvatar CLI Agent to route through RouteMX:
export TRUEART_BASE_URL="http://localhost:${gatewayPort}/v1"
export TRUEART_API_KEY="${gatewayApiKey}"

# Launch Agent:
taa-cli`}</pre>
                )}
                {selectedClient === 'cline' && (
                  <pre>{`// In IDE Extension Settings:
API Provider: REST Compatible
Base URL: http://localhost:${gatewayPort}/v1
API Key: ${gatewayApiKey}
Model ID: auto-best-fit (or taa-deepreason-r1)`}</pre>
                )}
                {selectedClient === 'copilot' && (
                  <pre>{`// In TrueArtAvatar CodeAssist host configuration:
{
  "base_url": "http://localhost:${gatewayPort}/v1",
  "api_key": "${gatewayApiKey}",
  "routing_strategy": "${activeRoutingStrategy}"
}`}</pre>
                )}
                {selectedClient === 'python' && (
                  <pre>{`from trueartavatar_sdk import RouteClient

client = RouteClient(
    base_url="http://localhost:${gatewayPort}/v1",
    api_key="${gatewayApiKey}"
)

# TrueArtAvatar RouteMX compresses tokens and routes to the optimal node:
completion = client.chat.completions.create(
    model="taa-core-4o",  # or "auto-best-fit"
    messages=[
        {"role": "system", "content": "You are a senior systems engineer."},
        {"role": "user", "content": "Explain zero-copy memory buffers."}
    ]
)

print(completion.choices[0].message.content)`}</pre>
                )}
                {selectedClient === 'langchain' && (
                  <pre>{`from trueartavatar_agents import ChatOrchestrator

# TrueArtAvatar RouteMX drop-in for multi-step orchestration
llm = ChatOrchestrator(
    api_base="http://localhost:${gatewayPort}/v1",
    api_key="${gatewayApiKey}",
    model_name="auto-best-fit",
    temperature=0.7
)

response = llm.invoke("Design an asynchronous pub/sub pipeline")
print(response.content)`}</pre>
                )}
                {selectedClient === 'curl' && (
                  <pre>{`curl http://localhost:${gatewayPort}/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${gatewayApiKey}" \\
  -d '{
    "model": "taa-core-4o",
    "messages": [
      {"role": "user", "content": "Write an optimized TypeScript binary search"}
    ]
  }'`}</pre>
                )}
                {selectedClient === 'opencode' && (
                  <pre>{`export TRUEART_BASE_URL="http://localhost:${gatewayPort}/v1"
export TRUEART_API_KEY="${gatewayApiKey}"

taa-code --model taa-deepreason-r1`}</pre>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 7: MCP (MODEL CONTEXT PROTOCOL) & AGENT MESH              */}
        {/* ============================================================ */}
        {activeTab === 'mcp_a2a_mesh' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-blue-950/50 border border-indigo-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[10px] font-mono font-bold">
                  TRUEARTAVATAR ROUTEMX MCP & AGENT-TO-AGENT GATEWAY
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Model Context Protocol (MCP) & Multi-Agent Mesh 🤖
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Seamlessly bridge Model Context Protocol (MCP) tool servers, SQLite/PostgreSQL tools, RepoHub agents, and autonomous sub-agents with unified proxy routing and token caching.
                </p>
              </div>

              <span className="px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold">
                MCP Tool Protocol v1.2 Active
              </span>
            </div>

            {/* Active MCP Servers Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: 'TrueArtAvatar RepoHub MCP Server', tools: 14, status: 'Online', desc: 'PR reviews, issue creation, repo file tree inspections.' },
                { name: 'TrueArtAvatar SQL Engine MCP', tools: 8, status: 'Online', desc: 'Safe parameterized schema introspection & query routing.' },
                { name: 'Headless Browser MCP', tools: 6, status: 'Online', desc: 'Live DOM rendering, screenshot capture, and web extraction.' },
                { name: 'Filesystem & AST Trimmer MCP', tools: 11, status: 'Online', desc: 'Token-minified file read/write with AST syntax folding.' },
                { name: 'Web Search Grounding MCP', tools: 4, status: 'Online', desc: 'Real-time web search results with citation metadata.' },
                { name: 'Container Sandbox Runner MCP', tools: 9, status: 'Online', desc: 'Isolated test suite execution and container lifecycle.' },
              ].map((mcp, idx) => (
                <div key={idx} className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-2 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white">{mcp.name}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                      {mcp.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">{mcp.desc}</p>
                  <div className="pt-2 border-t border-gray-800 text-[11px] font-mono text-cyan-400">
                    {mcp.tools} Connected Tools
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 8: INTERACTIVE PLAYGROUND & FAILOVER SIMULATOR            */}
        {/* ============================================================ */}
        {activeTab === 'interactive_playground' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-950/60 via-indigo-950/40 to-rose-950/50 border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                  TRUEARTAVATAR ROUTEMX LIVE GATEWAY SANDBOX
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Interactive Request Sandbox & Rate Limit Failover Simulator 🧪
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Send live simulated queries through the TrueArtAvatar RouteMX pipeline. Toggle simulated HTTP 429 rate limit errors to watch the automatic circuit breaker instantaneously reroute traffic.
                </p>
              </div>

              <button
                onClick={handleRunPlayground}
                disabled={isExecutingPlayground}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 transition active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                {isExecutingPlayground ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Routing Request...</span>
                  </>
                ) : (
                  <>
                    <span>⚡</span>
                    <span>Execute Gateway Route</span>
                  </>
                )}
              </button>
            </div>

            {/* Sandbox Inputs & Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Side: Parameters (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-3.5 shadow-xl">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    Sandbox Dispatch Configuration
                  </h3>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1 font-mono">
                      Target Model Request
                    </label>
                    <select
                      value={playgroundTargetModel}
                      onChange={(e) => setPlaygroundTargetModel(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2.5 text-xs text-white"
                    >
                      <option value="auto-best-fit">auto-best-fit (Smart Dynamic Match)</option>
                      <option value="taa-core-4o">taa-core-4o (Frontier Node)</option>
                      <option value="taa-frontier-sonnet">taa-frontier-sonnet (Reasoning)</option>
                      <option value="taa-deepreason-r1">taa-deepreason-r1 (DeepReason)</option>
                      <option value="taa-flashmm-38">taa-flashmm-38 (Ultra Context)</option>
                      <option value="taa-lpu-70b">taa-lpu-70b (FastLPU Speed)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1 font-mono">
                      Prompt / Context Payload
                    </label>
                    <textarea
                      rows={5}
                      value={playgroundPrompt}
                      onChange={(e) => setPlaygroundPrompt(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white focus:border-cyan-500 focus:outline-none font-mono"
                    />
                  </div>

                  {/* Failover Simulation Toggle */}
                  <div className="p-3.5 rounded-2xl bg-rose-950/30 border border-rose-500/40 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">Simulate HTTP 429 Rate Limit</div>
                      <div className="text-[10px] text-rose-300">Forces circuit breaker to trigger instant fallback</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={playgroundSimulateFailover}
                      onChange={(e) => setPlaygroundSimulateFailover(e.target.checked)}
                      className="w-5 h-5 accent-rose-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Right Side: Gateway Telemetry & Response (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Live Router Response & Diagnostics
                    </span>
                    {playgroundResponse && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                        {playgroundResponse.gatewayExecutionTime} Roundtrip
                      </span>
                    )}
                  </div>

                  {playgroundResponse ? (
                    <div className="space-y-4">
                      {/* Failover Alert Banner */}
                      {playgroundResponse.failoverTriggered && (
                        <div className="p-3.5 rounded-2xl bg-rose-500/20 border border-rose-500/50 text-xs text-rose-200 flex items-center gap-2">
                          <span className="text-xl">🛡️</span>
                          <div>
                            <span className="font-bold block">Circuit Breaker Failover Engaged!</span>
                            <span className="text-[11px] text-rose-300">{playgroundResponse.failoverReason}</span>
                          </div>
                        </div>
                      )}

                      {/* Token Savings Metric Bar */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                        <div className="p-2.5 rounded-xl bg-gray-950 border border-gray-800">
                          <span className="text-[10px] text-gray-500 block">Original Tokens</span>
                          <span className="font-bold text-white">{playgroundResponse.tokenMetrics.originalTokens}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-gray-950 border border-gray-800">
                          <span className="text-[10px] text-gray-500 block">Compressed</span>
                          <span className="font-bold text-emerald-400">{playgroundResponse.tokenMetrics.compressedTokens}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-gray-950 border border-gray-800">
                          <span className="text-[10px] text-gray-500 block">Minified By</span>
                          <span className="font-bold text-cyan-400">{playgroundResponse.tokenMetrics.compressionRatio}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-gray-950 border border-gray-800">
                          <span className="text-[10px] text-gray-500 block">Cost Billed</span>
                          <span className="font-bold text-purple-300">{playgroundResponse.tokenMetrics.estimatedCostUsd}</span>
                        </div>
                      </div>

                      {/* Output Code Block */}
                      <div className="p-4 rounded-2xl bg-black border border-gray-800 font-mono text-xs text-emerald-300 overflow-x-auto">
                        <pre>{playgroundResponse.sampleGeneratedOutput}</pre>
                      </div>
                    </div>
                  ) : (
                    <div className="p-12 text-center text-gray-500 text-xs font-mono space-y-2">
                      <span className="text-4xl block">🔀</span>
                      <p>Click "Execute Gateway Route" to test token compression, routing decisions, and circuit breaker fallbacks.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default OmniRouteStudio;
