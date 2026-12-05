import React, { useState, useRef, useEffect } from 'react';
import { ChatMode } from '../types';

interface CommandLineStudioProps {
  onBack?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToCreatorTrio?: () => void;
  onNavigateToAestheticFonts?: () => void;
  onNavigateToCampaignAuto?: () => void;
}

interface CommandHistoryItem {
  id: string;
  timestamp: string;
  command: string;
  output: string | React.ReactNode;
  type: 'success' | 'error' | 'info' | 'system' | 'json' | 'banner';
}

interface QuickScript {
  id: string;
  name: string;
  category: 'Video Pipeline' | 'Typography & TypeGen' | 'SketchLatent' | 'DiaGen Infographics' | 'Git & Deploy' | 'System Diagnostics';
  cmd: string;
  desc: string;
  tag: string;
}

const QUICK_SCRIPTS: QuickScript[] = [
  {
    id: 'render-viral-reel',
    name: 'Render 9:16 Viral Reel (TrueArtAvatar CodeVid CLI)',
    category: 'Video Pipeline',
    cmd: 'codevid render src/viral-reel/3-ai-tools.tsx out/reel_trueart_4k.mp4 --props=\'{"hook":"🚨 3 AI Tools Every Creator Should Know","fps":60,"codec":"h264"}\'',
    desc: 'Compiles high-retention 9:16 vertical video with kinetic bold glow captions & 4k assets.',
    tag: 'CodeVid 4.0',
  },
  {
    id: 'ideogram-batch-gen',
    name: 'TrueArtAvatar TypeGen v2 Typography Batch',
    category: 'Typography & TypeGen',
    cmd: 'typegen-cli synthesize --text="FUTURE TECH" --style="3D_CHROME" --lighting="volumetric_lavender" --res=3840x2160 --output=assets/typography/',
    desc: 'Runs TrueArtAvatar TypeGen engine to generate 3D chrome letterforms with zero misspelled characters.',
    tag: 'TypeGen v2',
  },
  {
    id: 'krea-4k-upscale',
    name: 'TrueArtAvatar SketchLatent 4K Ultra Denoise & Upscale',
    category: 'SketchLatent',
    cmd: 'sketch-latent upscale --input=raw_footage/clip_01.mp4 --factor=4x --denoise=0.85 --model=latent-clarity-v3 --out=enhanced/',
    desc: 'Applies neural texture reconstruction to turn 720p footage into ultra-crisp 4K 60fps video.',
    tag: 'SketchLatent Realtime',
  },
  {
    id: 'napkin-vector-export',
    name: 'TrueArtAvatar DiaGen Text-to-Vector Infographic',
    category: 'DiaGen Infographics',
    cmd: 'diagen-ai generate --input="docs/creator_stack.md" --layout="3_pillars" --theme="obsidian_cyber" --format="svg,png" --out=assets/diagrams/',
    desc: 'Parses Markdown bullet points into responsive vector SVG diagrams and carousels.',
    tag: 'DiaGen Engine',
  },
  {
    id: 'ffmpeg-kinetic-captions',
    name: 'FFmpeg Burn-In Kinetic Subtitles',
    category: 'Video Pipeline',
    cmd: 'ffmpeg -i out/reel_trueart_4k.mp4 -vf "subtitles=captions/kinetic_subtitles.ass:force_style=\'FontName=Syne,FontSize=28,PrimaryColour=&H0000FFFF\'" -c:a copy out/reel_final_viral.mp4',
    desc: 'Embeds yellow and cyan glow kinetic animated captions for maximum Short-Form Reels watch-time.',
    tag: 'FFmpeg 7.0',
  },
  {
    id: 'system-status',
    name: 'Full TrueArtAvatar Studio Diagnostics',
    category: 'System Diagnostics',
    cmd: 'status --verbose --gpu --cluster',
    desc: 'Checks active GPU nodes, model endpoints, CodeVid workers, and active cache layers.',
    tag: 'Core System',
  },
  {
    id: 'deploy-cdn',
    name: 'Deploy Creative Assets to Global Edge',
    category: 'Git & Deploy',
    cmd: 'deploy --target=edge-cdn --region=global --invalidate-cache --optimize-images',
    desc: 'Pushes newly rendered reels, diagrams, and typography assets to low-latency global storage.',
    tag: 'Production',
  },
];

export const CommandLineStudio: React.FC<CommandLineStudioProps> = ({
  onBack,
  onNavigateToRemotion,
  onNavigateToCreatorTrio,
  onNavigateToAestheticFonts,
  onNavigateToCampaignAuto,
}) => {
  const [activeTab, setActiveTab] = useState<'terminal' | 'script_catalog' | 'env_variables' | 'process_manager'>('terminal');
  const [currentInput, setCurrentInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [commandList, setCommandList] = useState<string[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('All');

  // Terminal scroll container
  const terminalEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Environment Variables state
  const [envVars, setEnvVars] = useState([
    { key: 'TYPEGEN_API_VERSION', val: 'v2.4-enterprise', desc: 'Flawless text-in-image typography engine endpoint' },
    { key: 'SKETCHLATENT_STREAM_WS', val: 'wss://realtime.trueartavatar.studio/v1/stream', desc: 'Zero-latency interactive canvas WebSocket' },
    { key: 'DIAGEN_VECTOR_ENGINE', val: 'v3.1-svg-renderer', desc: 'High-retention diagram & flowchart vectorizer' },
    { key: 'CODEVID_CONCURRENCY', val: '16_CORES_TENSOR_GPU', desc: 'Hardware-accelerated 60fps video rendering threads' },
    { key: 'AESTHETIC_FONTS_CDN', val: 'cdn.trueartavatar.studio/fonts', desc: 'Curated studio typography font bank' },
    { key: 'VIRAL_REEL_ASPECT_RATIO', val: '9:16 (1080x1920)', desc: 'ShortClip, SocialFeed Reels & VidChannel Shorts format' },
  ]);

  // Initial Terminal Banner
  const [history, setHistory] = useState<CommandHistoryItem[]>([
    {
      id: 'banner',
      timestamp: '06:38:00',
      command: 'sys.init()',
      type: 'banner',
      output: (
        <div className="space-y-2 font-mono text-xs">
          <div className="text-purple-400 font-bold">
            ╔══════════════════════════════════════════════════════════════════════════════╗
            <br />
            ║&nbsp;&nbsp;⚡ TRUEARTAVATAR TERMCLI COMMAND LINE INTERFACE (CLI v2026.4)&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;║
            <br />
            ║&nbsp;&nbsp;Unified CLI for TypeGen v2, SketchLatent, DiaGen & CodeVid Video&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;║
            <br />
            ╚══════════════════════════════════════════════════════════════════════════════╝
          </div>
          <div className="text-gray-400">
            Type <span className="text-amber-300 font-bold">help</span> to view all available commands, or click any quick script on the right.
          </div>
          <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">GPU: TensorNode 4090 (ONLINE)</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">LATENCY: 4ms</span>
            <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">NODES: 3 ACTIVE</span>
          </div>
        </div>
      ),
    },
  ]);

  // Auto-scroll terminal
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isExecuting]);

  // Focus input on click
  const focusInput = () => {
    inputRef.current?.focus();
  };

  // Execute Command Logic
  const handleExecuteCommand = async (cmdString: string) => {
    const trimmed = cmdString.trim();
    if (!trimmed) return;

    // Save to history list
    setCommandList((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);
    setCurrentInput('');
    setIsExecuting(true);

    const newId = 'cmd-' + Date.now();
    const timeStr = new Date().toLocaleTimeString();

    // Command parser
    const lower = trimmed.toLowerCase();

    if (lower === 'clear' || lower === 'cls') {
      setHistory([]);
      setIsExecuting(false);
      return;
    }

    if (lower === 'help') {
      await new Promise((r) => setTimeout(r, 100));
      setHistory((prev) => [
        ...prev,
        {
          id: newId,
          timestamp: timeStr,
          command: trimmed,
          type: 'info',
          output: (
            <div className="space-y-2 text-xs font-mono">
              <div className="text-amber-300 font-bold uppercase tracking-wider">Available CLI Commands & Utilities:</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-gray-300">
                <div><span className="text-purple-400 font-bold">typegen</span> [args] - Generate 3D & text-in-image typography</div>
                <div><span className="text-cyan-400 font-bold">sketch</span> [args] - Real-time canvas render & 4k upscaling</div>
                <div><span className="text-emerald-400 font-bold">diagen</span> [args] - Text-to-diagram vector infographics</div>
                <div><span className="text-pink-400 font-bold">codevid</span> [args] - Render 9:16 viral reels & video timelines</div>
                <div><span className="text-yellow-400 font-bold">ffmpeg</span> [args] - Video transcoding, filters & subtitle burning</div>
                <div><span className="text-blue-400 font-bold">fonts</span> - Open Aesthetic Typography Catalog</div>
                <div><span className="text-rose-400 font-bold">status</span> - Inspect system clusters, GPUs & latency</div>
                <div><span className="text-gray-400 font-bold">env</span> - Print active environment parameters</div>
                <div><span className="text-gray-400 font-bold">clear</span> - Clear current terminal screen</div>
              </div>
            </div>
          ),
        },
      ]);
      setIsExecuting(false);
      return;
    }

    if (lower === 'status' || lower.startsWith('status ')) {
      await new Promise((r) => setTimeout(r, 200));
      setHistory((prev) => [
        ...prev,
        {
          id: newId,
          timestamp: timeStr,
          command: trimmed,
          type: 'success',
          output: (
            <div className="space-y-1 text-xs font-mono text-gray-200">
              <div className="text-emerald-400 font-bold">✔ SYSTEM HEALTH: 100% OPERATIONAL</div>
              <div>• Cluster: <span className="text-cyan-300">TrueArtAvatar Cloud Asia-East1 (Active)</span></div>
              <div>• GPU Hardware: <span className="text-purple-300">TrueArtAvatar TensorGPU 4090 / L4 (Compute 12.4)</span></div>
              <div>• Memory Pool: <span className="text-amber-300">64 GB High-Bandwidth VRAM / 24 GB Allocated</span></div>
              <div>• TrueArtAvatar TypeGen Engine: <span className="text-emerald-400">READY (Zero-Loss Typography Pipeline)</span></div>
              <div>• SketchLatent Stream: <span className="text-emerald-400">ONLINE (&lt;10ms roundtrip)</span></div>
              <div>• DiaGen Vectorizer: <span className="text-emerald-400">ONLINE (SVG 1.1 Compliant)</span></div>
            </div>
          ),
        },
      ]);
      setIsExecuting(false);
      return;
    }

    if (lower === 'env') {
      await new Promise((r) => setTimeout(r, 150));
      setHistory((prev) => [
        ...prev,
        {
          id: newId,
          timestamp: timeStr,
          command: trimmed,
          type: 'json',
          output: (
            <div className="space-y-1 text-xs font-mono bg-black/50 p-3 rounded-xl border border-gray-800">
              {envVars.map((env) => (
                <div key={env.key} className="flex items-center justify-between gap-4">
                  <span className="text-purple-400 font-bold">{env.key}:</span>
                  <span className="text-gray-300">{env.val}</span>
                </div>
              ))}
            </div>
          ),
        },
      ]);
      setIsExecuting(false);
      return;
    }

    if (lower.startsWith('typegen') || lower.startsWith('ideogram')) {
      await new Promise((r) => setTimeout(r, 600));
      setHistory((prev) => [
        ...prev,
        {
          id: newId,
          timestamp: timeStr,
          command: trimmed,
          type: 'success',
          output: (
            <div className="space-y-2 text-xs font-mono">
              <div className="text-amber-400 font-bold">✔ TRUEARTAVATAR TYPEGEN v2 ENGINE EXECUTION COMPLETE</div>
              <div className="text-gray-300">Synthesized 3D typographic canvas: <span className="text-white font-bold">"FUTURE TECH"</span></div>
              <div className="p-2.5 rounded-lg bg-gradient-to-r from-purple-950 via-indigo-950 to-black border border-purple-500/40 text-purple-200">
                [OUTPUT]: assets/typography/future_tech_3d_chrome.png (3840x2160 • 4K Lossless PNG)
              </div>
              <div className="text-[11px] text-gray-400">Spelling Verification: 100% Match • Kerning Matrix: Perfectly Balanced</div>
            </div>
          ),
        },
      ]);
      setIsExecuting(false);
      return;
    }

    if (lower.startsWith('sketch') || lower.startsWith('krea')) {
      await new Promise((r) => setTimeout(r, 700));
      setHistory((prev) => [
        ...prev,
        {
          id: newId,
          timestamp: timeStr,
          command: trimmed,
          type: 'success',
          output: (
            <div className="space-y-2 text-xs font-mono">
              <div className="text-cyan-400 font-bold">✔ TRUEARTAVATAR SKETCHLATENT UPSCALE & ENHANCEMENT COMPLETE</div>
              <div className="text-gray-300">Processed 4K neural texture reconstruction: <span className="text-white">clip_01.mp4 ➔ 4x Enhanced</span></div>
              <div className="p-2.5 rounded-lg bg-gradient-to-r from-cyan-950 via-slate-900 to-black border border-cyan-500/40 text-cyan-200">
                [OUTPUT]: enhanced/clip_01_4k_upscaled_60fps.mp4 (Denoised • Micro-Textures Injected)
              </div>
            </div>
          ),
        },
      ]);
      setIsExecuting(false);
      return;
    }

    if (lower.startsWith('diagen') || lower.startsWith('napkin')) {
      await new Promise((r) => setTimeout(r, 500));
      setHistory((prev) => [
        ...prev,
        {
          id: newId,
          timestamp: timeStr,
          command: trimmed,
          type: 'success',
          output: (
            <div className="space-y-2 text-xs font-mono">
              <div className="text-emerald-400 font-bold">✔ TRUEARTAVATAR DIAGEN VECTOR VISUALIZER COMPLETE</div>
              <div className="text-gray-300">Parsed markdown document into 3-Pillar interactive vector infographic.</div>
              <div className="p-2.5 rounded-lg bg-gradient-to-r from-emerald-950 via-slate-900 to-black border border-emerald-500/40 text-emerald-200">
                [OUTPUT]: assets/diagrams/3_ai_tools_creator_stack.svg (Responsive Vector + 300 DPI Export)
              </div>
            </div>
          ),
        },
      ]);
      setIsExecuting(false);
      return;
    }

    if (lower.startsWith('codevid') || lower.startsWith('remotion') || lower.startsWith('npx remotion')) {
      await new Promise((r) => setTimeout(r, 900));
      setHistory((prev) => [
        ...prev,
        {
          id: newId,
          timestamp: timeStr,
          command: trimmed,
          type: 'success',
          output: (
            <div className="space-y-2 text-xs font-mono">
              <div className="text-pink-400 font-bold">🎬 TRUEARTAVATAR CODEVID RENDER FINISHED (1800 FRAMES @ 60FPS)</div>
              <div className="text-gray-300">Composition: <span className="text-white">ViralShortsSeries (30.0s • 9:16 Vertical Reel)</span></div>
              <div className="p-2.5 rounded-lg bg-gradient-to-r from-rose-950 via-purple-950 to-black border border-rose-500/40 text-rose-200">
                [OUTPUT]: out/reel_trueart_4k.mp4 (4K 60FPS • H.264 High Profile • 32.4 MB)
              </div>
              <div className="text-[11px] text-gray-400">Captions Burned: Kinetic Yellow Pop-In • Audio Sync: 0.00ms Drift</div>
            </div>
          ),
        },
      ]);
      setIsExecuting(false);
      return;
    }

    // Default Generic command simulation
    await new Promise((r) => setTimeout(r, 400));
    setHistory((prev) => [
      ...prev,
      {
        id: newId,
        timestamp: timeStr,
        command: trimmed,
        type: 'info',
        output: (
          <div className="space-y-1 text-xs font-mono text-gray-300">
            <div className="text-gray-400">Executing shell task: <span className="text-white font-bold">{trimmed}</span></div>
            <div className="text-emerald-400 font-bold">✔ Process exited with code 0 (Success)</div>
          </div>
        ),
      },
    ]);
    setIsExecuting(false);
  };

  // Keyboard navigation for history (Up/Down arrow)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleExecuteCommand(currentInput);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandList.length === 0) return;
      const nextIdx = historyIndex === -1 ? commandList.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setCurrentInput(commandList[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= commandList.length) {
        setHistoryIndex(-1);
        setCurrentInput('');
      } else {
        setHistoryIndex(nextIdx);
        setCurrentInput(commandList[nextIdx]);
      }
    }
  };

  const filteredScripts = activeFilter === 'All'
    ? QUICK_SCRIPTS
    : QUICK_SCRIPTS.filter((s) => s.category.includes(activeFilter));

  return (
    <div className="flex-1 flex flex-col h-full bg-[#04060b] text-gray-100 overflow-hidden font-sans selection:bg-purple-500 selection:text-white">
      {/* ============================================================ */}
      {/* TOP HEADER */}
      {/* ============================================================ */}
      <header className="border-b border-gray-800/80 bg-[#070a12] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Studio Hub"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-purple-500/25">
              <span className="font-mono text-sm font-black">&gt;_</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-purple-400">
                  TRUEARTAVATAR TERMCLI COMMAND LINE
                </span>
                <span className="px-2 py-0.2 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold">
                  TERMINAL v2026.4
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Direct Command-Line Automation for Video Renders, AI Models & Batch Workflows</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Action Links */}
        <div className="flex items-center gap-2.5">
          {onNavigateToCreatorTrio && (
            <button
              onClick={onNavigateToCreatorTrio}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-amber-500/60 text-xs font-semibold text-gray-300 hover:text-amber-300 transition flex items-center gap-1.5"
            >
              <span>⚡</span> TrueArtAvatar TrioKit
            </button>
          )}
          {onNavigateToAestheticFonts && (
            <button
              onClick={onNavigateToAestheticFonts}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-purple-500/60 text-xs font-semibold text-gray-300 hover:text-purple-300 transition flex items-center gap-1.5"
            >
              <span>🔤</span> TrueArtAvatar TypeStyle
            </button>
          )}
          {onNavigateToRemotion && (
            <button
              onClick={onNavigateToRemotion}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-500/60 text-xs font-semibold text-gray-300 hover:text-indigo-300 transition flex items-center gap-1.5"
            >
              <span>🎬</span> TrueArtAvatar CodeVid Timeline
            </button>
          )}
        </div>
      </header>

      {/* ============================================================ */}
      {/* NAVIGATION TABS */}
      {/* ============================================================ */}
      <nav className="bg-[#060810] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'terminal', label: '💻 Interactive Terminal Shell', badge: 'Active' },
            { id: 'script_catalog', label: '📜 1-Click Script Catalog (7 Presets)' },
            { id: 'env_variables', label: '⚙️ Environment Tokens & Variables' },
            { id: 'process_manager', label: '📊 Background Tasks & GPU Status' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 text-white shadow-md shadow-purple-500/25'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-extrabold uppercase">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-gray-400 hidden md:block">
          Bash Mode: <span className="text-emerald-400">node v20.14.0 • codevid 4.0.260</span>
        </div>
      </nav>

      {/* ============================================================ */}
      {/* MAIN WORKSPACE BODY */}
      {/* ============================================================ */}
      <main className="flex-1 overflow-hidden p-6 flex flex-col">
        {/* ============================================================ */}
        {/* TAB 1: INTERACTIVE TERMINAL SHELL */}
        {/* ============================================================ */}
        {activeTab === 'terminal' && (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
            {/* Left: Terminal Console Window (8 Cols) */}
            <div
              onClick={focusInput}
              className="lg:col-span-8 bg-[#070913] rounded-3xl border border-gray-800 p-5 shadow-2xl flex flex-col min-h-0 relative overflow-hidden"
            >
              {/* Terminal Window Chrome */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-850">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-mono text-xs text-gray-400">
                    user@trueartavatar-studio: ~ (bash)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setHistory([]);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-800 hover:border-gray-700 text-[10px] font-mono text-gray-400 hover:text-white transition"
                  >
                    Clear Screen
                  </button>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
              </div>

              {/* Scrollable Terminal Output History */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 font-mono scrollbar-thin scrollbar-thumb-gray-800">
                {history.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    {item.type !== 'banner' && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500 text-[10px]">[{item.timestamp}]</span>
                        <span className="text-purple-400 font-bold">&gt;</span>
                        <span className="text-white font-bold">{item.command}</span>
                      </div>
                    )}
                    <div className="pl-4 border-l-2 border-gray-800/80">{item.output}</div>
                  </div>
                ))}

                {isExecuting && (
                  <div className="flex items-center gap-2 text-xs font-mono text-purple-400 animate-pulse pl-4">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    <span>Executing task in parallel thread...</span>
                  </div>
                )}
                <div ref={terminalEndRef} />
              </div>

              {/* Bottom Interactive Command Line Input */}
              <div className="pt-3 mt-3 border-t border-gray-850 flex items-center gap-2 bg-[#070913]">
                <span className="font-mono text-sm font-bold text-cyan-400">&gt;</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type command (e.g. 'help', 'status', 'typegen --text=HELLO', 'codevid render')..."
                  className="flex-1 bg-transparent font-mono text-xs text-white placeholder-gray-600 focus:outline-none"
                  autoFocus
                />
                <button
                  onClick={() => handleExecuteCommand(currentInput)}
                  disabled={!currentInput.trim() || isExecuting}
                  className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-mono text-xs font-bold transition shadow-md shadow-purple-600/30"
                >
                  Enter ↵
                </button>
              </div>
            </div>

            {/* Right: Quick Action Scripts & Presets (4 Cols) */}
            <div className="lg:col-span-4 bg-[#070913] rounded-3xl border border-gray-800 p-5 shadow-2xl flex flex-col min-h-0 space-y-4">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <span>⚡ 1-Click Quick Scripts</span>
                </h3>
                <p className="text-[11px] text-gray-400">
                  Click any production script below to inject and run immediately in the terminal.
                </p>
              </div>

              {/* Category Filter Chips */}
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Video Pipeline', 'Typography', 'SketchLatent', 'DiaGen'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveFilter(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                      activeFilter === cat
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-950 border border-gray-800 text-gray-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Scripts List */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-gray-800">
                {filteredScripts.map((script) => (
                  <div
                    key={script.id}
                    onClick={() => handleExecuteCommand(script.cmd)}
                    className="p-3 rounded-2xl bg-gray-950/80 border border-gray-850 hover:border-purple-500/50 cursor-pointer transition space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white group-hover:text-purple-300 transition">
                        {script.name}
                      </span>
                      <span className="px-2 py-0.2 rounded bg-purple-500/10 text-purple-300 text-[9px] font-mono border border-purple-500/20">
                        {script.tag}
                      </span>
                    </div>

                    <div className="font-mono text-[10px] text-cyan-400 truncate bg-black/60 p-1.5 rounded-lg border border-gray-850">
                      $ {script.cmd}
                    </div>

                    <div className="text-[10px] text-gray-400 leading-tight">
                      {script.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: FULL SCRIPT CATALOG */}
        {/* ============================================================ */}
        {activeTab === 'script_catalog' && (
          <div className="flex-1 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
            <div>
              <h2 className="text-lg font-black text-white">Full Automation & CLI Script Catalog</h2>
              <p className="text-xs text-gray-400">
                Production-ready command lines configured for high-velocity creator workflows.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {QUICK_SCRIPTS.map((script) => (
                <div
                  key={script.id}
                  className="bg-[#070913] rounded-2xl border border-gray-800 p-5 space-y-3 shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-mono text-[10px] font-bold">
                      {script.category}
                    </span>
                    <span className="text-xs font-mono text-gray-400">{script.tag}</span>
                  </div>

                  <h3 className="text-sm font-bold text-white">{script.name}</h3>
                  <p className="text-xs text-gray-300">{script.desc}</p>

                  <div className="bg-black/80 rounded-xl p-3 border border-gray-800 font-mono text-[11px] text-cyan-300 break-all select-all">
                    {script.cmd}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => {
                        setActiveTab('terminal');
                        handleExecuteCommand(script.cmd);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold transition flex items-center gap-1.5 shadow-md"
                    >
                      <span>▶ Run in Terminal</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: ENVIRONMENT VARIABLES */}
        {/* ============================================================ */}
        {activeTab === 'env_variables' && (
          <div className="flex-1 overflow-y-auto max-w-5xl mx-auto w-full space-y-6">
            <div>
              <h2 className="text-lg font-black text-white">System Environment Variables & Config</h2>
              <p className="text-xs text-gray-400">
                Active parameters governing GPU allocations, API endpoints, and hardware acceleration.
              </p>
            </div>

            <div className="bg-[#070913] rounded-3xl border border-gray-800 p-6 space-y-4 shadow-xl">
              <div className="space-y-3">
                {envVars.map((env, i) => (
                  <div
                    key={env.key}
                    className="p-4 rounded-2xl bg-gray-950 border border-gray-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="font-mono text-xs font-bold text-purple-300">{env.key}</div>
                      <div className="text-[11px] text-gray-400">{env.desc}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={env.val}
                        onChange={(e) => {
                          const updated = [...envVars];
                          updated[i].val = e.target.value;
                          setEnvVars(updated);
                        }}
                        className="bg-black border border-gray-800 rounded-xl px-3 py-1.5 font-mono text-xs text-cyan-300 focus:outline-none focus:border-purple-500 w-64"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: BACKGROUND TASKS & GPU STATUS */}
        {/* ============================================================ */}
        {activeTab === 'process_manager' && (
          <div className="flex-1 overflow-y-auto max-w-5xl mx-auto w-full space-y-6">
            <div>
              <h2 className="text-lg font-black text-white">Process Manager & GPU Acceleration Clusters</h2>
              <p className="text-xs text-gray-400">
                Live monitoring of background workers, rendering nodes, and memory usage.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#070913] rounded-2xl border border-gray-800 p-5 space-y-2">
                <div className="text-xs font-mono text-gray-400">GPU VRAM Usage</div>
                <div className="text-2xl font-black text-purple-400">24.2 / 64 GB</div>
                <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden">
                  <div className="bg-purple-500 h-full w-[38%]" />
                </div>
              </div>

              <div className="bg-[#070913] rounded-2xl border border-gray-800 p-5 space-y-2">
                <div className="text-xs font-mono text-gray-400">TrueArtAvatar CodeVid Threads</div>
                <div className="text-2xl font-black text-emerald-400">16 Cores Active</div>
                <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[100%]" />
                </div>
              </div>

              <div className="bg-[#070913] rounded-2xl border border-gray-800 p-5 space-y-2">
                <div className="text-xs font-mono text-gray-400">Network Latency</div>
                <div className="text-2xl font-black text-cyan-400">4.2 ms</div>
                <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden">
                  <div className="bg-cyan-500 h-full w-[15%]" />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CommandLineStudio;
