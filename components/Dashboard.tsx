import React, { useState, useMemo } from 'react';
import { ChatMode } from '../types';
import {
  Video,
  Headphones,
  Palette,
  TrendingUp,
  Cpu,
  Flame,
  Gamepad2,
  Zap,
  ArrowRight,
  Search,
  LayoutGrid,
  List,
  X,
  ShieldCheck,
} from 'lucide-react';

interface ToolItem {
  mode: ChatMode;
  title: string;
  shortTitle: string;
  subtitle: string;
  category:
    | 'Cinematic & Video'
    | 'Shorts & Automation'
    | 'Audio & Voice'
    | 'VFX & Design'
    | 'AI & Engineering'
    | 'Advertising & Marketing';
  description: string;
  tags: string[];
  accentColor: string;
  moduleCount: number;
  icon: JSX.Element;
}

interface DashboardProps {
  onModeSelect: (mode: ChatMode) => void;
  enabledModules: string[];
  role: string;
}

const CATEGORIES = [
  'All Studios',
  'Cinematic & Video',
  'Shorts & Automation',
  'Audio & Voice',
  'VFX & Design',
  'Advertising & Marketing',
  'AI & Engineering',
] as const;

const ALL_STUDIOS: ToolItem[] = [
  {
    mode: ChatMode.VIDEO_PRO_SUITE,
    title: 'TrueArtAvatar VidPro • Cinema, Screenwriting & Broadcast Suite',
    shortTitle: 'TrueArtAvatar VidPro',
    subtitle: 'TrueArtAvatarS Script • CinePro 12-Stage Film • CineFlow • ScreenCam',
    category: 'Cinematic & Video',
    description:
      'Unified cinema & screenwriting suite consolidating TrueArtAvatarS (Fountain/FDX/OSF, Beat Board, Index Cards, Stripboard & Revisions), CinePro 12-stage film production, CineFlow storyboarding, ScreenCam GPU recorder, HyperCodec, MediaOps, SpeedFX, VidGen, CodeVid, and CineCraft.',
    tags: [
      'TrueArtAvatarS',
      'Fountain',
      'FDX',
      'OSF',
      'Beat Board',
      'Index Cards',
      'Stripboard',
      'CinePro',
      'CineFlow',
      'ScreenCam',
      'HyperCodec',
      'MediaOps',
      'VibeKin',
      'VidGen',
      'CodeVid',
      'SpeedFX',
      'MotionAE',
      'CineCraft',
      '12-Stage Cinema',
      'Screen Recorder',
      '4K Render',
    ],
    accentColor: '#f43f5e',
    moduleCount: 19,
    icon: <Video className="w-10 h-10 sm:w-11 sm:h-11 text-rose-100 drop-shadow-[0_4px_12px_rgba(244,63,94,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.SOCIAL_CONTENT_FACTORY,
    title: 'TrueArtAvatar SocialFX • Channel & Shorts Automation',
    shortTitle: 'TrueArtAvatar SocialFX',
    subtitle: 'TubeFlow 5-Step Stack • AutoShorts • ViralGen • ChefAI',
    category: 'Shorts & Automation',
    description:
      'Consolidated creator automation factory uniting TubeFlow 5-step free-tier workflow, AutoShorts FFmpeg MP4 synthesis, ViralGen 24/7 faceless pipeline, ChefAI culinary agent, ChannelOps, ClipAgent, AlgoLab, CopyHook, Script2Vid, Reframe916, and KineticCap.',
    tags: [
      'TubeFlow',
      'AutoShorts',
      'ViralGen',
      'ChefAI',
      'ChannelOps',
      'ClipAgent',
      'AlgoLab',
      'CopyHook',
      'Script2Vid',
      'Reframe916',
      'KineticCap',
      '5-Step Automation',
      '9:16 Shorts',
      'SRT Captions',
    ],
    accentColor: '#10b981',
    moduleCount: 11,
    icon: <Flame className="w-10 h-10 sm:w-11 sm:h-11 text-emerald-100 drop-shadow-[0_4px_12px_rgba(16,185,129,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.AUDIO_VOICE_LAB,
    title: 'TrueArtAvatar VocLab • Speech, Chords & Audio Mastering',
    shortTitle: 'TrueArtAvatar VocLab',
    subtitle: 'VoiceTTS • ChordLab • VocalCoach • VocSplit • DSP',
    category: 'Audio & Voice',
    description:
      'Consolidated audio engineering suite uniting VoiceTTS neural speech synthesis, ChordLab fretboard & 6-track backing band, VocalCoach sargam & pitch trainer, VocSplit stem separator, MasterDSP 10-band EQ, Composer, TrackDAW, PodClean, KaraokeFX, SongGen, and VoiceClone.',
    tags: [
      'VoiceTTS',
      'ChordLab',
      'VocalCoach',
      'VocSplit',
      'MasterDSP',
      'Composer',
      'TrackDAW',
      'PodClean',
      'KaraokeFX',
      'SongGen',
      'VoiceClone',
      'Sargam',
      'Fretboard',
      '10-Band EQ',
    ],
    accentColor: '#ec4899',
    moduleCount: 11,
    icon: <Headphones className="w-10 h-10 sm:w-11 sm:h-11 text-pink-100 drop-shadow-[0_4px_12px_rgba(236,72,153,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.VISUAL_DESIGN_STUDIO,
    title: 'TrueArtAvatar DesignHub • Portraits, Art & CAM Suite',
    shortTitle: 'TrueArtAvatar DesignHub',
    subtitle: 'PhotoPro & CamSim • ArtGen • EngraveCAM • VectorLab • 4K',
    category: 'VFX & Design',
    description:
      'Consolidated visual design hub uniting PhotoPro (identity-locked headshots, interactive DSLR Camera Simulator, Exposure Triangle, Histogram & Ray Optics), ArtGen generator & canvas, EngraveCAM laser dithering/G-code/DXF/STL, ImageHub, ToonLab, VectorLab, SketchAI, UpScale4K, MaskErase, and UIProto.',
    tags: [
      'PhotoPro',
      'Camera Simulator',
      'Exposure Triangle',
      'RGB Histogram',
      'ArtGen',
      'EngraveCAM',
      'ImageHub',
      'ToonLab',
      'VectorLab',
      'SketchAI',
      'PortraitAI',
      'UpScale4K',
      'MaskErase',
      'UIProto',
      'G-Code',
      'DXF',
      'STL',
      'AI Headshots',
    ],
    accentColor: '#a855f7',
    moduleCount: 11,
    icon: <Palette className="w-10 h-10 sm:w-11 sm:h-11 text-purple-100 drop-shadow-[0_4px_12px_rgba(168,85,247,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.GROWTH_MARKETING_MATRIX,
    title: 'TrueArtAvatar GrowthMX • AgentOps, SEO & Campaigns',
    shortTitle: 'TrueArtAvatar GrowthMX',
    subtitle: 'AgentOps Team • RankSEO • AdsHub • CreatorUGC',
    category: 'Advertising & Marketing',
    description:
      'Consolidated growth & marketing matrix uniting AgentOps multi-agent social orchestrator & CRM triage, AdsHub multi-channel campaign manager, RankSEO SERP audits, CreatorUGC briefs, CampMX A/B split automation, and AdFX display creatives.',
    tags: [
      'AgentOps',
      'AdsHub',
      'RankSEO',
      'CreatorUGC',
      'CampMX',
      'AdFX',
      'Multi-Agent',
      'Draft Mode',
      'CRM',
      'SEO Audit',
      'ROAS',
    ],
    accentColor: '#3b82f6',
    moduleCount: 6,
    icon: <TrendingUp className="w-10 h-10 sm:w-11 sm:h-11 text-blue-100 drop-shadow-[0_4px_12px_rgba(59,130,246,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.AUTOMATION_ENGINEERING_LAB,
    title: 'TrueArtAvatar AutoLab • Operators, API Bridge & Engineering',
    shortTitle: 'TrueArtAvatar AutoLab',
    subtitle: 'ApiAnything • UltronAI • Okapi L10n • TaskDir • KeyCAD',
    category: 'AI & Engineering',
    description:
      'Consolidated automation & engineering lab uniting ApiAnything (site-to-API layered codecs, credential scrubbing, MCP server, CLI & self-healing), UltronAI 8-step autonomous operator, Okapi localization standards workbench, TaskDir 40+ modules, KeyCAD, TermCLI, DevKit, SwarmOps, RepoHub, TranscodeMX, TVOps, OpalCore, and SparkLab.',
    tags: [
      'ApiAnything',
      'MCP Server',
      'Self-Healing',
      'UltronAI',
      'Okapi',
      'XLIFF 2.0',
      'TMX / SRX',
      'TaskDir',
      'KeyCAD',
      'TermCLI',
      'DevKit',
      'SwarmOps',
      'RepoHub',
      'TranscodeMX',
    ],
    accentColor: '#06b6d4',
    moduleCount: 15,
    icon: <Cpu className="w-10 h-10 sm:w-11 sm:h-11 text-cyan-100 drop-shadow-[0_4px_12px_rgba(6,182,212,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.VIRTUAL_SPATIAL_REALITY,
    title: 'TrueArtAvatar SpatialXR • 3D Worlds, Cloud Rig & Emulation',
    shortTitle: 'TrueArtAvatar SpatialXR',
    subtitle: 'RetroEmu • CloudRig • Arch3D • MobLab • FPVSim',
    category: 'VFX & Design',
    description:
      'Consolidated spatial & simulation suite uniting RetroEmu browser consoles (GBA, SNES, N64, PS1), CloudRig path-traced streaming telemetry, Arch3D photorealistic interior spatial rendering, MobLab responsive device inspector, and FPVSim acro drone flight simulator.',
    tags: [
      'RetroEmu',
      'CloudRig',
      'Arch3D',
      'MobLab',
      'FPVSim',
      '3D Interior',
      'Drone Sim',
      'Cloud Gaming',
      'Mobile Inspector',
    ],
    accentColor: '#f59e0b',
    moduleCount: 5,
    icon: <Gamepad2 className="w-10 h-10 sm:w-11 sm:h-11 text-amber-100 drop-shadow-[0_4px_12px_rgba(245,158,11,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.CYBER_SECURITY_STUDIO,
    title: 'TrueArtAvatar CyberShield • Anti-Hacking & WAF Safeguards',
    shortTitle: 'TrueArtAvatar CyberShield',
    subtitle: 'Active WAF • Rate Limiter • Origin CSRF • SSRF Lock • Verification Lab',
    category: 'AI & Engineering',
    description:
      'Enterprise platform security center with active JSON/query payload firewall, sliding-window IP rate limiting, cross-site Origin CSRF verification, SSRF & path-confinement guards, scrypt admin authentication, and interactive attack verification probes.',
    tags: [
      'CyberShield',
      'WAF',
      'Rate Limiting',
      'Anti-Hacking',
      'SSRF Guard',
      'CSRF Protection',
      'XSS Sanitizer',
      'ReDoS Guard',
      'IP Quarantine',
    ],
    accentColor: '#10b981',
    moduleCount: 8,
    icon: <ShieldCheck className="w-10 h-10 sm:w-11 sm:h-11 text-emerald-100 drop-shadow-[0_4px_12px_rgba(16,185,129,0.7)]" strokeWidth={2.2} />,
  },
];

export const Dashboard: React.FC<DashboardProps> = ({ onModeSelect }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Studios');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');

  const totalModules = useMemo(
    () => ALL_STUDIOS.reduce((sum, s) => sum + s.moduleCount, 0),
    []
  );

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_STUDIOS.filter((tool) => {
      const matchesCategory =
        selectedCategory === 'All Studios' || tool.category === selectedCategory;
      const matchesSearch =
        q === '' ||
        tool.title.toLowerCase().includes(q) ||
        tool.shortTitle.toLowerCase().includes(q) ||
        tool.subtitle.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#050711] text-gray-100 selection:bg-indigo-500 selection:text-white">
      {/* Unified Header Banner */}
      <div className="border-b border-white/10 bg-[#080b18] px-6 py-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-300 tracking-wide mb-1.5">
              <span>TrueArtAvatar Suite</span>
              <span aria-hidden="true">/</span>
              <span className="text-slate-300">Consolidated Architecture</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              TrueArtAvatar{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-300 to-pink-400">
                StudioHub
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              {ALL_STUDIOS.length} unified Mega-Studios consolidating {totalModules} specialized production workspaces with zero duplicate pipelines.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-[#0d1225] px-4 py-3 rounded-xl border border-white/10 shrink-0">
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Mega-Studios
              </div>
              <div className="text-base font-bold text-white font-mono tabular-nums">
                {ALL_STUDIOS.length} Suites
              </div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Workspaces
              </div>
              <div className="text-base font-bold text-emerald-400 font-mono tabular-nums">
                {totalModules} Unified
              </div>
            </div>
          </div>
        </div>

        {/* Consolidated 7-Studio Quick Launch Ribbon */}
        <div className="max-w-7xl mx-auto mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mr-1">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            Quick Launch:
          </span>
          {ALL_STUDIOS.map((studio) => (
            <button
              key={`quick-access-${studio.mode}`}
              onClick={() => onModeSelect(studio.mode)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 hover:border-indigo-400/40 text-[11px] font-semibold text-slate-200 transition whitespace-nowrap shrink-0"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: studio.accentColor }}
              />
              <span>{studio.shortTitle.replace('TrueArtAvatar ', '')}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sticky Filter & Search Bar */}
      <div className="sticky top-0 z-20 bg-[#050711]/95 backdrop-blur-md border-b border-white/10 px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={`category-tab-${cat}`}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white border border-indigo-400/50'
                    : 'bg-[#0b0f20] hover:bg-[#111730] text-slate-400 hover:text-slate-200 border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any tool (UltronAI, TubeFlow, CinePro...)"
                className="w-full bg-[#0a0d1d] border border-white/10 rounded-lg pl-9 pr-8 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex bg-[#0a0d1d] border border-white/10 rounded-lg p-1 shrink-0">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap ${
                  viewMode === 'grid'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="3D Embossed Grid Tiles"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>3D Tiles</span>
              </button>
              <button
                onClick={() => setViewMode('compact')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap ${
                  viewMode === 'compact'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Compact List"
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Consolidated Studio Grid */}
      <div className="max-w-7xl mx-auto p-6 lg:p-8 w-full flex-1">
        <div className="flex items-center justify-between mb-5">
          <div className="text-xs font-mono text-slate-400 tabular-nums">
            Showing <strong className="text-white">{filteredTools.length}</strong> of{' '}
            {ALL_STUDIOS.length} 3D Embossed Mega-Studio Tiles
          </div>
          <div className="text-xs text-indigo-400 font-semibold font-mono">
            Click any tile to launch
          </div>
        </div>

        {filteredTools.length === 0 ? (
          <div className="bg-[#0b0f20] border border-white/10 rounded-2xl p-12 text-center my-8">
            <h3 className="text-base font-bold text-white mb-1">
              No studio matching "{searchQuery}"
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Try searching for "VidPro", "TubeFlow", "UltronAI", "EngraveCAM", or "ChordLab".
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All Studios');
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition whitespace-nowrap shrink-0"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
            {filteredTools.map((tool) => (
              <button
                key={tool.mode}
                onClick={() => onModeSelect(tool.mode)}
                className="group relative flex flex-col items-center justify-between p-5 sm:p-6 rounded-3xl cursor-pointer select-none transition-all duration-300 transform-gpu hover:-translate-y-2 hover:scale-[1.03] active:translate-y-0.5 active:scale-95 text-center overflow-hidden border border-white/10 hover:border-indigo-400/50"
                style={{
                  background: 'linear-gradient(150deg, rgba(22, 28, 52, 0.88) 0%, rgba(9, 12, 25, 0.96) 100%)',
                  boxShadow: `
                    0 20px 40px -12px rgba(0, 0, 0, 0.9),
                    inset 0 1.5px 1.5px 0 rgba(255, 255, 255, 0.3),
                    inset 0 -2px 6px 0 rgba(0, 0, 0, 0.8),
                    0 0 30px -6px ${tool.accentColor}30
                  `,
                }}
              >
                {/* Top Specular Glass Sheen Layer */}
                <div
                  className="absolute inset-x-0 top-0 h-1/2 rounded-t-3xl pointer-events-none opacity-85 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0) 100%)',
                  }}
                />

                {/* Light Sweep Glint on Hover */}
                <div className="absolute -inset-full bg-gradient-to-r from-transparent via-white/15 to-transparent -rotate-45 group-hover:translate-x-full duration-1000 transition-transform pointer-events-none" />

                {/* Ambient Backglow under Icon */}
                <div
                  className="absolute w-28 h-28 rounded-full blur-2xl pointer-events-none opacity-40 group-hover:opacity-80 transition-opacity duration-300"
                  style={{ backgroundColor: tool.accentColor, top: '16%' }}
                />

                {/* Top Category & Module Count */}
                <div className="w-full flex items-center justify-between gap-2 mb-2 relative z-10">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 group-hover:text-slate-200 transition-colors truncate">
                    {tool.category.split('&')[0].trim()}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-indigo-300 tabular-nums shrink-0">
                    {tool.moduleCount} tools
                  </span>
                </div>

                {/* 3D Embossed Graphical Icon Emblem */}
                <div className="relative my-3 sm:my-4 z-10 flex items-center justify-center">
                  <div
                    className="w-20 h-20 sm:w-22 sm:h-22 md:w-24 md:h-24 rounded-3xl flex items-center justify-center transition-all duration-300 transform-gpu group-hover:scale-110 group-hover:rotate-1 relative"
                    style={{
                      background: `linear-gradient(135deg, ${tool.accentColor}, #4f46e5 50%, #06b6d4 100%)`,
                      boxShadow: `
                        0 14px 32px -6px ${tool.accentColor}95,
                        0 4px 12px rgba(0, 0, 0, 0.7),
                        inset 0 2px 4px rgba(255, 255, 255, 0.8),
                        inset 0 -3px 8px rgba(0, 0, 0, 0.7),
                        0 0 0 1.5px rgba(255, 255, 255, 0.3)
                      `,
                    }}
                  >
                    <div
                      className="absolute inset-0 rounded-3xl pointer-events-none"
                      style={{
                        background: 'linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.12) 40%, rgba(0,0,0,0.25) 100%)',
                      }}
                    />
                    <div className="relative z-10 transform group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                      {tool.icon}
                    </div>
                  </div>
                </div>

                {/* Centered Title & Subtitle */}
                <div className="w-full mt-1 pt-2.5 relative z-10 border-t border-white/10">
                  <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-cyan-300 transition-colors leading-tight tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
                    {tool.shortTitle}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-400 mt-1 line-clamp-1 leading-snug">
                    {tool.subtitle}
                  </p>
                </div>

                {/* Bottom Gloss Accent Line */}
                <div
                  className="absolute bottom-0 inset-x-6 h-[2px] rounded-full opacity-60 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${tool.accentColor}, transparent)`,
                  }}
                />
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTools.map((tool) => (
              <div
                key={`compact-${tool.mode}`}
                onClick={() => onModeSelect(tool.mode)}
                className="group bg-[#0a0d1d]/90 hover:bg-[#12162b] rounded-2xl border border-white/10 hover:border-indigo-500/50 p-4 flex items-center justify-between gap-4 transition-all cursor-pointer shadow-[0_8px_20px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] hover:scale-[1.01]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg group-hover:scale-105 transition-transform"
                    style={{
                      background: `linear-gradient(135deg, ${tool.accentColor}, #4f46e5)`,
                      boxShadow: `0 8px 20px -3px ${tool.accentColor}70, inset 0 1.5px 2px rgba(255,255,255,0.6)`,
                    }}
                  >
                    {tool.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <h4 className="font-bold text-sm sm:text-base text-white group-hover:text-cyan-300 transition-colors truncate">
                        {tool.shortTitle}
                      </h4>
                      <span className="text-[11px] font-mono text-indigo-300 tabular-nums shrink-0">
                        {tool.moduleCount} tools
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{tool.subtitle}</p>
                  </div>
                </div>

                <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-[0_4px_12px_rgba(99,102,241,0.4)] border-t border-white/30 transition flex items-center gap-1.5 whitespace-nowrap shrink-0">
                  <span>Launch Studio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <footer className="mt-10 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-300">TrueArtAvatar Studio Hub</span>
            <span aria-hidden="true" className="text-slate-600">
              •
            </span>
            <span className="text-[11px] text-slate-500">
              All Rights Reserved — Prior written permission required for copying, distribution, or replication
            </span>
          </div>
          <div className="font-mono text-[11px] text-slate-400">
            {ALL_STUDIOS.length} Mega-Studios · {totalModules} Modules
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Dashboard;
