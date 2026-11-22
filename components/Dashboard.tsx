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
  Grid,
  Radio,
  Music,
  Camera,
  Code,
  Zap,
  Box,
  PlaySquare,
  Globe,
  Brush,
  Eye,
  Film,
  Smartphone,
  BarChart3,
  Layers,
  Terminal,
  Wand2,
  Type,
  Tv,
  Target,
  Bot,
  Clapperboard,
  Gauge,
  Cuboid,
  Mic2,
  Database,
  Sparkles,
  ArrowRight,
  Monitor,
  ChefHat,
  KeyRound,
} from 'lucide-react';

interface ToolItem {
  mode: ChatMode;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: 'Cinematic & Video' | 'YouTube & Automation' | 'Audio & Voice' | 'VFX & Design' | 'AI & Engineering' | 'Advertising & Marketing' | 'Productivity & Utilities';
  description: string;
  tags: string[];
  gradient: string;
  accentColor: string;
  badge?: string;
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
  'YouTube & Automation',
  'Audio & Voice',
  'VFX & Design',
  'Advertising & Marketing',
  'AI & Engineering',
] as const;

const ALL_STUDIOS: ToolItem[] = [
  {
    mode: ChatMode.VIDEO_PRO_SUITE,
    title: 'TrueArtAvatar Studio Producer • Cinematic & Video Engine',
    shortTitle: 'Video Pro Suite',
    subtitle: 'Broadcast 4K • Wan2.1 & Sora AI',
    category: 'Cinematic & Video',
    description: 'The ultimate TrueArtAvatar video ecosystem consolidating MediaOps broadcast newsroom automation, VibeMotion Premium Pro, cinematic AI generators (Wan2.1, Sora, Kling, Veo), Remotion /flick code-to-video, speed ramping, and motion graphics. Features 9-stage broadcast workflows, live switching, 4K render nodes, and kinetic typography.',
    tags: ['MediaOps', 'Cinematic AI', 'Remotion', 'FlickMotion', 'Speed Ramp', 'Motion FX', 'Broadcast', 'VibeMotion Pro', 'Wan2.1', 'Sora', 'Kling'],
    gradient: 'from-rose-600 via-pink-700 to-purple-900',
    accentColor: '#f43f5e',
    badge: 'Video Master 🎬',
    icon: <Video className="w-10 h-10 sm:w-11 sm:h-11 text-rose-100 drop-shadow-[0_4px_12px_rgba(244,63,94,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.AUDIO_VOICE_LAB,
    title: 'TrueArtAvatar VocalLab • Audio & Voice Processing',
    shortTitle: 'Audio & Voice Lab',
    subtitle: 'Stem Separator • 10-Band EQ & Music',
    category: 'Audio & Voice',
    description: 'Consolidated audio engineering suite featuring VocalLab stem separation, AI music composition, ElevenLabs voice cloning, Adobe-grade podcast polishing, and karaoke tools. Includes real-time pitch/key shifting, BPM detection, and 10-band graphic EQ.',
    tags: ['Vocal Remover', 'Music Studio', 'Voice Lab', 'ElevenLabs', 'Sound Design', 'EQ', 'BPM', 'Karaoke', 'Stem Splitter'],
    gradient: 'from-rose-600 via-pink-600 to-indigo-700',
    accentColor: '#ec4899',
    badge: 'Audio Pro 🎵',
    icon: <Headphones className="w-10 h-10 sm:w-11 sm:h-11 text-pink-100 drop-shadow-[0_4px_12px_rgba(236,72,153,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.VISUAL_DESIGN_STUDIO,
    title: 'TrueArtAvatar DesignHub • Visual & Artistic Studio',
    shortTitle: 'Visual DesignHub',
    subtitle: 'Caricatures • Vector Logos & Canvas',
    category: 'VFX & Design',
    description: 'Unified visual engine combining ImageMaster AI generation, vector logo creation, signature Caricature Studio (12 artist styles), Image Transform & Crop Suite, and sketch-to-animation. Features Ideogram v2, Krea real-time canvas, Napkin infographics, and aesthetic typography themes.',
    tags: ['Image Gen', 'Logo Hub', 'Caricature Studio', 'Image Transform', 'Crop Tool', 'Ideogram', 'Krea', 'Napkin', 'Design Systems', 'Typography'],
    gradient: 'from-purple-600 via-pink-600 to-cyan-500',
    accentColor: '#a855f7',
    badge: 'Design Elite 🎨',
    icon: <Palette className="w-10 h-10 sm:w-11 sm:h-11 text-purple-100 drop-shadow-[0_4px_12px_rgba(168,85,247,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.GROWTH_MARKETING_MATRIX,
    title: 'TrueArtAvatar Growth Engine • SEO & Ads Matrix',
    shortTitle: 'Growth & Ads Matrix',
    subtitle: 'RankChief SEO • Automated Campaigns',
    category: 'Advertising & Marketing',
    description: 'Consolidated growth suite featuring RankChief enterprise SEO, automated ad campaigns, Inflame UGC creator marketing, and audience analytics. Launch multi-channel Meta/Google ads in 60s with closed-loop CRM ROAS optimization.',
    tags: ['RankChief', 'SEO Audit', 'Ad Campaign', 'UGC Hub', 'Ads Matrix', 'Social Growth', 'ROAS', 'Analytics'],
    gradient: 'from-blue-600 via-indigo-600 to-cyan-500',
    accentColor: '#3b82f6',
    badge: 'Growth King 👑',
    icon: <TrendingUp className="w-10 h-10 sm:w-11 sm:h-11 text-blue-100 drop-shadow-[0_4px_12px_rgba(59,130,246,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.AUTOMATION_ENGINEERING_LAB,
    title: 'TrueArtAvatar Automation • Engineering & Tools',
    shortTitle: 'Automation Lab',
    subtitle: 'Clean Your TV • Multi-Agent CLI',
    category: 'AI & Engineering',
    description: 'Unified automation lab featuring Clean Your TV (wireless ADB debloater, Apple TV launcher, pixel repair, water eject), interactive CLI terminal, Paperclip multi-agent orchestrator, DevSuite developer utilities, and fast tools.',
    tags: ['Clean Your TV', 'ADB Debloat', 'Apple TV Launcher', 'CLI', 'Paperclip', 'Agents', 'DevSuite', 'FastTools', 'Robotics'],
    gradient: 'from-emerald-600 via-teal-700 to-cyan-800',
    accentColor: '#10b981',
    badge: 'Automation ⚡',
    icon: <Cpu className="w-10 h-10 sm:w-11 sm:h-11 text-emerald-100 drop-shadow-[0_4px_12px_rgba(16,185,129,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.SOCIAL_CONTENT_FACTORY,
    title: 'TrueArtAvatar Creator Lab • Social & Viral Content',
    shortTitle: 'Social Creator Lab',
    subtitle: 'MoneyPrinter Shorts • Viral Pipeline',
    category: 'YouTube & Automation',
    description: 'The ultimate factory for social media growth consolidating VideoAgent ingestion, MoneyPrinter auto-shorts, faceless recipe generation, and channel management. Master the YouTube algorithm and scale viral vertical series.',
    tags: ['YouTube Agent', 'AutoShorts', 'Recipe Gen', 'Algorithm Lab', 'Viral Factory', 'Channel Comm'],
    gradient: 'from-red-600 via-rose-600 to-amber-600',
    accentColor: '#ef4444',
    badge: 'Creator Lab 🔥',
    icon: <Flame className="w-10 h-10 sm:w-11 sm:h-11 text-rose-100 drop-shadow-[0_4px_12px_rgba(239,68,68,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.VIRTUAL_SPATIAL_REALITY,
    title: 'TrueArtAvatar Spatial Lab • Cloud Gaming & Emulation',
    shortTitle: 'Spatial & Gaming Lab',
    subtitle: 'Nuage Cyberpunk 2077 • Retro GBA/PS1',
    category: 'VFX & Design',
    description: 'Consolidated virtual reality & gaming suite featuring Emulator Games Zone (in-browser GBA, SNES, N64, Genesis, PS1 emulation with save states and cheats), Nuage Cloud Gaming (Cyberpunk 2077 instant play via Proton Linux cloud rig), LumiSpace 3D interior design, and Apple iPhone virtual device lab.',
    tags: ['Emulator Games Zone', 'Retro Consoles', 'GBA SNES N64', 'Nuage Cloud Gaming', 'Cyberpunk 2077', '3D Interior', 'Spatial Design', 'Virtual Mobile', 'iPhone Lab'],
    gradient: 'from-amber-600 via-orange-700 to-yellow-800',
    accentColor: '#f59e0b',
    badge: 'Cloud & Retro 🎮',
    icon: <Gamepad2 className="w-10 h-10 sm:w-11 sm:h-11 text-amber-100 drop-shadow-[0_4px_12px_rgba(245,158,11,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.AI_TOOLS_DIRECTORY,
    title: 'OmniAI Task Directory & Stack Matrix',
    shortTitle: 'OmniAI Task Directory',
    subtitle: '40+ AI Engines • Task Discovery & Stacks',
    category: 'AI & Engineering',
    description: 'Comprehensive generic task-to-tool discovery engine (complete generic equivalent to theresanaiforthat.com). Search 40+ top AI models by specific tasks, calculate monthly software stack budgets, chain multi-tool execution pipelines, and compare tools side-by-side.',
    tags: ['Task Search', 'AI Directory', 'Stack Matrix', 'Budget Calculator', 'Tool Matcher', 'Compare Tools', 'Timeline', '40+ Models'],
    gradient: 'from-cyan-600 via-indigo-700 to-fuchsia-800',
    accentColor: '#06b6d4',
    badge: 'Directory Matrix ⚡',
    icon: <Grid className="w-10 h-10 sm:w-11 sm:h-11 text-cyan-100 drop-shadow-[0_4px_12px_rgba(6,182,212,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.CINEMA_STUDIO,
    title: 'Cinema Studio • Agentic Video Production System',
    shortTitle: 'Cinema Studio',
    subtitle: '12 Pipelines • 100+ Tools • Monty AI Director',
    category: 'Cinematic & Video',
    description: 'World\'s premier agentic video production system. Fully equipped with 12 automated production pipelines, 100+ production tools, 700+ agent skill files, interactive lighting designer, camera rig simulator, and Monty the Clapper AI director.',
    tags: ['Cinema Studio', '12 Pipelines', '100+ Tools', 'Monty AI Director', 'Lighting Designer', 'Camera Rigs', 'Script-to-Screen'],
    gradient: 'from-rose-600 via-red-700 to-amber-600',
    accentColor: '#f43f5e',
    badge: 'Cinema Studio 🎬',
    icon: <Clapperboard className="w-10 h-10 sm:w-11 sm:h-11 text-rose-100 drop-shadow-[0_4px_12px_rgba(244,63,94,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.OPEN_SCREEN_STUDIO,
    title: 'OpenScreen • GPU-Accelerated Screen Recorder & AI Demo Studio',
    shortTitle: 'OpenScreen Studio',
    subtitle: 'Screen Recorder • AI Demo Video • 0 Watermarks',
    category: 'Cinematic & Video',
    description: 'Record your screen and ship professional product demo videos with one sentence in your AI agent. GPU-accelerated 60 FPS capture, automatic silence cutting, smart cursor zooms, and custom gradient canvas compositions.',
    tags: ['OpenScreen', 'Screen Recorder', 'AI Demo Generator', 'GPU Accelerated', 'No Watermark', 'TypeScript', 'MIT License', 'Auto-Zoom', 'Silence Cut'],
    gradient: 'from-emerald-600 via-teal-700 to-indigo-900',
    accentColor: '#10b981',
    badge: 'OpenScreen 🎥',
    icon: <Monitor className="w-10 h-10 sm:w-11 sm:h-11 text-emerald-100 drop-shadow-[0_4px_12px_rgba(16,185,129,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.AUTONOMOUS_VIRAL_FACTORY,
    title: 'Autonomous Viral Factory • 24/7 Faceless Video Automation',
    shortTitle: 'Viral Factory',
    subtitle: 'Niche Scripting • Visual Engine • Social Scheduler',
    category: 'YouTube & Automation',
    description: 'Generic pro equivalent to faceless.video. Fully automated end-to-end production for TikTok, Reels, and Shorts. Features AI niche scripting (Reddit, Trivia, Horror), gameplay & aesthetic background engines, hyper-realistic voiceovers, and a 24/7 automated social media scheduler.',
    tags: ['Faceless Video', 'Viral Factory', 'Reddit Stories', 'Automation', 'Social Scheduler', 'Gameplay Loops', 'Kinetic Subtitles', '24/7 Publishing'],
    gradient: 'from-rose-500 via-pink-600 to-amber-600',
    accentColor: '#f43f5e',
    badge: 'Auto-Viral 🔥',
    icon: <Flame className="w-10 h-10 sm:w-11 sm:h-11 text-rose-100 drop-shadow-[0_4px_12px_rgba(244,63,94,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.AUTONOMOUS_COOKING_STUDIO,
    title: 'Autonomous AI Cooking Studio • Viral Recipe Agent',
    shortTitle: 'Cooking AI Studio',
    subtitle: 'Viral Recipes • Multi-Language • YouTube',
    category: 'YouTube & Automation',
    description: 'Autonomous AI agent that discovers viral cooking recipes from online trends, generates faceless videos with multi-language support, adds high-retention English subtitles, and connects directly to your YouTube channel for automated publishing.',
    tags: ['Cooking AI', 'Viral Recipes', 'Autonomous Agent', 'Multi-Language', 'YouTube Connect', 'English Subtitles', 'Faceless Video'],
    gradient: 'from-orange-500 via-red-600 to-yellow-600',
    accentColor: '#f97316',
    badge: 'AI Chef 👨‍🍳',
    icon: <ChefHat className="w-10 h-10 sm:w-11 sm:h-11 text-orange-100 drop-shadow-[0_4px_12px_rgba(249,115,22,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.TRUEARTAVATAR_OVERCHORDS_STUDIO,
    title: 'TrueArtAvatar Music Studio • Scales, Chords, Practice Studio & Tabs',
    shortTitle: 'Music & Chords',
    subtitle: 'Interactive Fretboard • 6-Track Backing Band • Tab Player • Tuner',
    category: 'Audio & Voice',
    description: 'All-in-one music workstation for guitar, piano, bass, ukulele & mandolin. Features interactive fretboard & piano visualizer, 6-track backing band Practice Studio with speed trainer, real-time ASCII tab player with synced fingerings, reverse chord & scale identifier, interactive Circle of Fifths, CAGED system explorer, precision chromatic tuner & pro metronome.',
    tags: ['Music Theory', 'Chords & Scales', 'Interactive Fretboard', 'Piano Keyboard', 'Practice Studio', 'Backing Band', 'Tab Player', 'Circle of Fifths', 'CAGED System', 'Guitar Tuner', 'Metronome', 'Guitar & Bass'],
    gradient: 'from-violet-600 via-indigo-600 to-sky-600',
    accentColor: '#8b5cf6',
    badge: 'TrueArt Music 🎸',
    icon: <Music className="w-10 h-10 sm:w-11 sm:h-11 text-violet-100 drop-shadow-[0_4px_12px_rgba(139,92,246,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.ARTMA_IO_STUDIO,
    title: 'Artma.io AI Art Studio • Masterpiece Generator & Gallery',
    shortTitle: 'Artma.io AI Art',
    subtitle: 'Text-to-Image • Prompt Enhancer • Pro Canvas • Upscaler',
    category: 'VFX & Design',
    description: 'Autonomous AI art platform featuring high-end neural text-to-image generation, AI prompt builder, multi-style preset library (Cyberpunk, Cinematic, Anime, Oil Painting), pro sketch canvas, image upscaler, and curated community gallery showcase.',
    tags: ['Artma.io', 'AI Art Generator', 'Prompt Enhancer', 'Pro Canvas', 'Image Upscaler', 'Masterpiece Gallery', 'Style Presets'],
    gradient: 'from-purple-600 via-pink-600 to-amber-500',
    accentColor: '#9333ea',
    badge: 'Artma.io 🎨',
    icon: <Palette className="w-10 h-10 sm:w-11 sm:h-11 text-purple-100 drop-shadow-[0_4px_12px_rgba(147,51,234,0.7)]" strokeWidth={2.2} />,
  },
  {
    mode: ChatMode.PHYSICAL_KEY_NOTCH_SIMULATOR,
    title: 'TrueArtAvatar Key Notch Identifier & Pin-Tumbler Simulator',
    shortTitle: 'Key Notch Simulator',
    subtitle: 'Optical Caliper • Shear Line Physics • MACS Specs',
    category: 'AI & Engineering',
    description: 'Interactive mechanical engineering and bitting simulator for physical key notches. Features a live pin-tumbler cutaway with shear-line rotation physics, a local optical caliper scanner for measuring notch depths in inches/mm, MACS slope validation, and standard keyway reference charts.',
    tags: ['Key Notches', 'Bitting Gauge', 'Pin-Tumbler', 'Optical Caliper', 'MACS Check', 'Shear Line', 'Mechanical CAD'],
    gradient: 'from-slate-700 via-sky-800 to-slate-900',
    accentColor: '#38bdf8',
    badge: 'Mechanical Lab',
    icon: <KeyRound className="w-10 h-10 sm:w-11 sm:h-11 text-sky-100 drop-shadow-[0_4px_12px_rgba(56,189,248,0.6)]" strokeWidth={2.2} />,
  },
];

export const Dashboard: React.FC<DashboardProps> = ({ onModeSelect, enabledModules, role }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Studios');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');

  // Filter tools by category and search query
  const filteredTools = useMemo(() => {
    return ALL_STUDIOS.filter((tool) => {
      const matchesCategory = selectedCategory === 'All Studios' || tool.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] text-gray-100 overflow-y-auto selection:bg-indigo-500 selection:text-white">
      {/* Top Cinematic Hero Studio Hub Banner */}
      <div className="relative border-b border-gray-800/80 bg-gradient-to-b from-[#0e1124] via-[#090c1a] to-[#050711] p-6 lg:p-8 overflow-hidden shadow-2xl">
        {/* Background Subtle Ambient Glowing Orbs */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute -bottom-10 left-1/3 w-80 h-80 bg-pink-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-300 tracking-wide mb-2">
              <span>TrueArt Production Suite 5.0</span>
              <span aria-hidden="true">·</span>
              <span>Unified Mega-Studios</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400 font-bold">Active Engine</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-white flex items-center gap-3">
              TrueArtAvatar <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-300 to-pink-400 drop-shadow-[0_2px_10px_rgba(99,102,241,0.5)]">Studio Hub</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-2xl">
              Consolidated generative AI production suites, audio labs, visual hubs, and automation factories in one workable solution.
            </p>
          </div>

          {/* Realtime Production Telemetry Widget */}
          <div className="flex items-center gap-3 bg-[#0a0d1d]/90 p-3.5 rounded-2xl border border-white/10 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)]">
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Mega Pipelines</div>
              <div className="text-base font-black text-white font-mono tabular-nums">{ALL_STUDIOS.length} Studios</div>
            </div>
            <div className="w-px h-8 bg-gray-800" />
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Architecture</div>
              <div className="text-base font-black text-emerald-400 font-mono flex items-center gap-1 justify-end">
                CONSOLIDATED
              </div>
            </div>
          </div>
        </div>

        {/* Quick Launch Action Ribbon */}
        <div className="max-w-7xl mx-auto mt-6 pt-5 border-t border-gray-800/60 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mr-1">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            Quick Access:
          </span>
          {[
            { label: 'Video Suite', icon: <Video className="w-3.5 h-3.5 text-rose-400" />, mode: ChatMode.VIDEO_PRO_SUITE, color: 'hover:border-rose-400/50 hover:bg-rose-500/10 hover:text-rose-200' },
            { label: 'Audio Lab', icon: <Headphones className="w-3.5 h-3.5 text-pink-400" />, mode: ChatMode.AUDIO_VOICE_LAB, color: 'hover:border-pink-400/50 hover:bg-pink-500/10 hover:text-pink-200' },
            { label: 'Design Hub', icon: <Palette className="w-3.5 h-3.5 text-purple-400" />, mode: ChatMode.VISUAL_DESIGN_STUDIO, color: 'hover:border-purple-400/50 hover:bg-purple-500/10 hover:text-purple-200' },
            { label: 'Growth Matrix', icon: <TrendingUp className="w-3.5 h-3.5 text-blue-400" />, mode: ChatMode.GROWTH_MARKETING_MATRIX, color: 'hover:border-blue-400/50 hover:bg-blue-500/10 hover:text-blue-200' },
            { label: 'Automation', icon: <Cpu className="w-3.5 h-3.5 text-emerald-400" />, mode: ChatMode.AUTOMATION_ENGINEERING_LAB, color: 'hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-200' },
            { label: 'Creator Lab', icon: <Flame className="w-3.5 h-3.5 text-red-400" />, mode: ChatMode.SOCIAL_CONTENT_FACTORY, color: 'hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-200' },
            { label: 'Spatial VR', icon: <Gamepad2 className="w-3.5 h-3.5 text-amber-400" />, mode: ChatMode.VIRTUAL_SPATIAL_REALITY, color: 'hover:border-amber-400/50 hover:bg-amber-500/10 hover:text-amber-200' },
            { label: 'OmniAI Directory', icon: <Grid className="w-3.5 h-3.5 text-cyan-400" />, mode: ChatMode.AI_TOOLS_DIRECTORY, color: 'hover:border-cyan-400/50 hover:bg-cyan-500/10 hover:text-cyan-200' },
          ].map((item, idx) => (
            <button
              key={`quick-access-${idx}`}
              onClick={() => onModeSelect(item.mode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 text-[11px] font-bold transition-all duration-200 ${item.color} active:scale-95 shadow-sm`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Legacy Tool Ribbon with Graphical SVG Icons */}
      <div className="max-w-7xl mx-auto px-6 py-2 flex flex-wrap items-center gap-2 border-b border-gray-800/20">
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1">
          <Layers className="w-3 h-3 text-gray-500" />
          Legacy Pipelines:
        </span>
        <div className="flex flex-wrap gap-1.5 overflow-x-auto scrollbar-none">
          {[
            { label: 'MediaOps Broadcast', icon: <Radio className="w-3 h-3 text-rose-400" />, mode: ChatMode.MEDIAOPS_STUDIO, color: 'hover:border-rose-400/50 hover:text-rose-200' },
            { label: 'VocalLab Pro', icon: <Music className="w-3 h-3 text-pink-400" />, mode: ChatMode.VOCAL_REMOVER_STUDIO, color: 'hover:border-pink-400/50 hover:text-pink-200' },
            { label: 'Video Agent', icon: <PlaySquare className="w-3 h-3 text-red-400" />, mode: ChatMode.YOUTUBE_AGENT_SKILLS_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
            { label: 'Free AI Hub', icon: <Sparkles className="w-3 h-3 text-emerald-400" />, mode: ChatMode.AIFREEFOREVER_STUDIO, color: 'hover:border-emerald-400/50 hover:text-emerald-200' },
            { label: 'Optical Lab', icon: <Camera className="w-3 h-3 text-teal-400" />, mode: ChatMode.DEPTH_OF_FIELD_STUDIO, color: 'hover:border-teal-400/50 hover:text-teal-200' },
            { label: 'DevSuite Pro', icon: <Code className="w-3 h-3 text-teal-400" />, mode: ChatMode.DEVPIK_STUDIO, color: 'hover:border-teal-400/50 hover:text-teal-200' },
            { label: 'FastTools', icon: <Zap className="w-3 h-3 text-blue-400" />, mode: ChatMode.ILOVEFASTTOOLS_STUDIO, color: 'hover:border-blue-400/50 hover:text-blue-200' },
            { label: 'Spatial Studio', icon: <Box className="w-3 h-3 text-amber-400" />, mode: ChatMode.LUMISPACE_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
            { label: 'Flow Motion', icon: <PlaySquare className="w-3 h-3 text-red-400" />, mode: ChatMode.GOOGLE_FLOW_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
            { label: 'OmniRoute', icon: <Globe className="w-3 h-3 text-cyan-400" />, mode: ChatMode.OMNI_ROUTE_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
            { label: 'Creator Hub', icon: <Flame className="w-3 h-3 text-orange-400" />, mode: ChatMode.INFLAME_AI_STUDIO, color: 'hover:border-orange-400/50 hover:text-orange-200' },
            { label: 'Animate Sketch', icon: <Brush className="w-3 h-3 text-purple-400" />, mode: ChatMode.SKETCH_TO_ANIMATION_STUDIO, color: 'hover:border-purple-400/50 hover:text-purple-200' },
            { label: 'VideoGen AI', icon: <Video className="w-3 h-3 text-cyan-400" />, mode: ChatMode.LATEST_AI_VIDEO_GENERATOR_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
            { label: 'Vision AI Kimodo', icon: <Eye className="w-3 h-3 text-cyan-400" />, mode: ChatMode.NVIDIA_KIMODO_VISION_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
            { label: 'AutoShorts Factory', icon: <Film className="w-3 h-3 text-emerald-400" />, mode: ChatMode.MONEY_PRINTER_TURBO_STUDIO, color: 'hover:border-emerald-400/50 hover:text-emerald-200' },
            { label: 'RankChief SEO', icon: <TrendingUp className="w-3 h-3 text-blue-400" />, mode: ChatMode.RANKCHIEF_STUDIO, color: 'hover:border-blue-400/50 hover:text-blue-200' },
            { label: 'Device Lab', icon: <Smartphone className="w-3 h-3 text-amber-400" />, mode: ChatMode.APPLE_IPHONE_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
            { label: 'Algorithm Lab', icon: <BarChart3 className="w-3 h-3 text-red-400" />, mode: ChatMode.YOUTUBE_ALGORITHM_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
            { label: 'Channel Commander', icon: <PlaySquare className="w-3 h-3 text-red-400" />, mode: ChatMode.YOUTUBE_CHANNEL_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
            { label: 'CLI Terminal', icon: <Terminal className="w-3 h-3 text-cyan-400" />, mode: ChatMode.COMMAND_LINE_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
            { label: 'Aesthetic Fonts', icon: <Type className="w-3 h-3 text-purple-400" />, mode: ChatMode.AESTHETIC_FONT_STUDIO, color: 'hover:border-purple-400/50 hover:text-purple-200' },
            { label: 'Live TV & Vlog', icon: <Tv className="w-3 h-3 text-rose-400" />, mode: ChatMode.CREATOR_TV_STUDIO, color: 'hover:border-rose-400/50 hover:text-rose-200' },
            { label: 'Ad Campaign', icon: <Target className="w-3 h-3 text-amber-400" />, mode: ChatMode.CAMPAIGN_AUTO_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
            { label: 'Paperclip Agents', icon: <Bot className="w-3 h-3 text-pink-400" />, mode: ChatMode.PAPERCLIP_STUDIO, color: 'hover:border-pink-400/50 hover:text-pink-200' },
            { label: 'Flick Motion', icon: <Clapperboard className="w-3 h-3 text-indigo-400" />, mode: ChatMode.REMOTION_FLICK_STUDIO, color: 'hover:border-indigo-400/50 hover:text-indigo-200' },
            { label: 'Speed Ramp Pro', icon: <Gauge className="w-3 h-3 text-purple-400" />, mode: ChatMode.SPEED_RAMPING_STUDIO, color: 'hover:border-purple-400/50 hover:text-purple-200' },
            { label: 'Cosmos 3D', icon: <Cuboid className="w-3 h-3 text-amber-400" />, mode: ChatMode.COSMOS_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
            { label: 'Voice & Audio Lab', icon: <Mic2 className="w-3 h-3 text-emerald-400" />, mode: ChatMode.VOICE_AUDIO_STUDIO, color: 'hover:border-emerald-400/50 hover:text-emerald-200' },
            { label: '4K Media Vault', icon: <Database className="w-3 h-3 text-teal-400" />, mode: ChatMode.PIXABAY_MEDIA_STUDIO, color: 'hover:border-teal-400/50 hover:text-teal-200' },
          ].map((item, idx) => (
            <button
              key={`quick-launch-${item.mode}-${idx}`}
              onClick={() => onModeSelect(item.mode)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-gray-900/90 border border-gray-800/80 text-[11px] font-semibold text-gray-300 transition-all shadow-sm ${item.color} hover:bg-gray-800 active:scale-95`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="sticky top-0 z-20 bg-[#050711]/95 backdrop-blur-xl border-b border-gray-800/90 px-6 py-3 shadow-2xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={`category-tab-${cat}`}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-[0_4px_16px_rgba(99,102,241,0.4)] border-t border-white/30'
                    : 'bg-gray-900/80 hover:bg-gray-800 text-gray-400 hover:text-gray-200 border border-gray-800/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input & View Toggle */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <svg
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search studios..."
                className="w-full bg-[#0a0d1d] border border-gray-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* View Mode Toggle */}
            <div className="flex bg-[#0a0d1d] border border-gray-800/90 rounded-xl p-1 shadow-inner">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${viewMode === 'grid' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-200'}`}
                title="Glossy 3D Embossed Tiles"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2z" />
                </svg>
                <span>3D Tiles</span>
              </button>
              <button
                onClick={() => setViewMode('compact')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${viewMode === 'compact' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'text-gray-400 hover:text-gray-200'}`}
                title="Compact List"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                <span>List</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Studio Grid / Tiles */}
      <div className="max-w-7xl mx-auto p-6 lg:p-8 w-full flex-1">
        <div className="flex items-center justify-between mb-5">
          <div className="text-xs font-mono text-gray-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>Showing <strong className="text-white font-bold">{filteredTools.length}</strong> 3D Embossed Studio Tiles</span>
          </div>
          <div className="text-xs text-indigo-400 font-bold tracking-wider uppercase font-mono">
            ✨ Click any tile to launch
          </div>
        </div>

        {/* Featured Spotlight: OmniAI Task Directory (TAAFT Generic) */}
        <div className="mb-8 rounded-3xl bg-gradient-to-r from-[#0d1433] via-[#101331] to-[#1c0d29] border border-cyan-500/30 p-6 sm:p-7 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/40">
                  Featured Intelligence Engine
                </span>
                <span className="text-[11px] font-mono text-purple-300">
                  40+ Curated Models • 100+ Tasks
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                OmniAI Task Directory & Stack Matrix
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Find an AI for any specific task (video generation, voice cloning, React UI code, 3D meshes, SEO writing). Build personal software stacks, compare pricing, and optimize monthly subscription costs.
              </p>
            </div>

            <button
              onClick={() => onModeSelect(ChatMode.AI_TOOLS_DIRECTORY)}
              className="px-6 py-3.5 bg-gradient-to-r from-cyan-500 via-indigo-600 to-fuchsia-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs rounded-2xl shadow-xl shadow-cyan-950/50 transition-all flex items-center gap-2 shrink-0 group-hover:scale-105"
            >
              <span>Explore AI Directory & Tools</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>
        </div>

        {filteredTools.length === 0 ? (
          <div className="bg-[#0a0d1d]/80 border border-gray-800 rounded-3xl p-12 text-center my-12 shadow-2xl">
            <svg className="w-12 h-12 text-gray-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-base font-bold text-white mb-1">No studio matching "{searchQuery}"</h3>
            <p className="text-xs text-gray-400 mb-4">Try searching for keywords like "Creator PlanetX", "Video", "Kimodo", or "Voice".</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All Studios');
              }}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold rounded-xl shadow-lg hover:scale-105 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* ========================================================================= */
          /* GLOSSY RICH THICK SHARP SHINY 3D EMBOSSED COLOURFUL AESTHETIC FRONT TILES */
          /* WITH JUST ITS TITLE NAME                                                   */
          /* ========================================================================= */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredTools.map((tool, toolIdx) => (
              <div
                key={`glossy-tile-${tool.mode}-${toolIdx}`}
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
                {/* 1. Top Specular Glass Sheen Layer (Shiny Gloss) */}
                <div
                  className="absolute inset-x-0 top-0 h-1/2 rounded-t-3xl pointer-events-none opacity-85 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 50%, rgba(255, 255, 255, 0) 100%)',
                  }}
                />

                {/* 2. Light Sweep Glint on Hover */}
                <div className="absolute -inset-full bg-gradient-to-r from-transparent via-white/15 to-transparent -rotate-45 group-hover:translate-x-full duration-1000 transition-transform pointer-events-none" />

                {/* 3. Ambient Backglow under Icon */}
                <div
                  className="absolute w-28 h-28 rounded-full blur-2xl pointer-events-none opacity-40 group-hover:opacity-85 transition-opacity duration-300"
                  style={{ backgroundColor: tool.accentColor, top: '15%' }}
                />

                {/* 4. Top Status Header & Badge */}
                <div className="w-full flex items-center justify-between mb-2 relative z-10 min-h-[22px]">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shadow-[0_0_10px_currentColor] animate-pulse"
                      style={{ backgroundColor: tool.accentColor, color: tool.accentColor }}
                    />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 group-hover:text-slate-200 transition-colors">
                      {tool.category.split('&')[0].trim()}
                    </span>
                  </div>
                  {tool.badge && (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-[0_2px_8px_rgba(244,63,94,0.5)] border-t border-white/40">
                      {tool.badge}
                    </span>
                  )}
                </div>

                {/* 5. Rich Thick Shiny 3D Embossed Graphical Icon Emblem (Visual Centerpiece) */}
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
                    {/* Inner 3D Glass Specular Overlay */}
                    <div
                      className="absolute inset-0 rounded-3xl pointer-events-none"
                      style={{
                        background: 'linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.12) 40%, rgba(0,0,0,0.25) 100%)',
                      }}
                    />

                    {/* The Crisp Sharp Embossed SVG Icon Glyph */}
                    <div className="relative z-10 transform group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                      {tool.icon}
                    </div>
                  </div>
                </div>

                {/* 6. Clean, Punchy Typography & Subtitle (No Text Wall) */}
                <div className="w-full mt-1 pt-2.5 relative z-10 border-t border-white/10">
                  <h3 className="text-sm sm:text-base font-black text-white group-hover:text-cyan-300 transition-colors leading-tight tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
                    {tool.shortTitle}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-400 mt-1 line-clamp-1 leading-snug">
                    {tool.subtitle}
                  </p>
                </div>

                {/* 7. Bottom Gloss Lip Accent Line */}
                <div
                  className="absolute bottom-0 inset-x-6 h-[2px] rounded-full opacity-60 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${tool.accentColor}, transparent)`,
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          /* Compact List View with High-Fidelity Icons */
          <div className="space-y-3">
            {filteredTools.map((tool, toolIdx) => (
              <div
                key={`compact-card-${tool.mode}-${toolIdx}`}
                onClick={() => onModeSelect(tool.mode)}
                className="group bg-[#0a0d1d]/90 hover:bg-[#12162b] rounded-2xl border border-white/10 hover:border-indigo-500/50 p-4 flex items-center justify-between gap-4 transition-all cursor-pointer shadow-[0_8px_20px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] hover:scale-[1.01]"
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg group-hover:scale-105 transition-transform"
                    style={{
                      background: `linear-gradient(135deg, ${tool.accentColor}, #4f46e5)`,
                      boxShadow: `0 8px 20px -3px ${tool.accentColor}70, inset 0 1.5px 2px rgba(255,255,255,0.6)`,
                    }}
                  >
                    {tool.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-base text-white group-hover:text-cyan-300 transition-colors">
                        {tool.shortTitle}
                      </h4>
                      {tool.badge && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-pink-600 text-white font-black uppercase">
                          {tool.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 font-medium">
                      {tool.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-black shadow-[0_4px_12px_rgba(99,102,241,0.4)] border-t border-white/30 transition active:scale-95 flex items-center gap-1.5">
                    <span>Launch Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <footer className="mt-10 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-300">TrueArtAvatar Studio Hub</span>
            <span aria-hidden="true" className="text-slate-600">•</span>
            <span className="text-[11px] text-slate-500">All Rights Reserved — Prior written permission required for copying, distribution, or replication</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
            <span>
              Ownership Code: <strong className="text-indigo-300">SGSR14061977820DLVR</strong>
            </span>
            <span aria-hidden="true" className="text-slate-600">•</span>
            <a
              href="mailto:dtglbw@gmail.com"
              className="text-cyan-300 hover:text-cyan-200 underline underline-offset-2"
            >
              dtglbw@gmail.com
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Dashboard;
