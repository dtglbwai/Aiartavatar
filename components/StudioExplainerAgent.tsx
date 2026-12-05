import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Sparkles,
  X,
  HelpCircle,
  Search,
  Compass,
  BookOpen,
  ChevronRight,
  Send,
  Loader2,
  CheckCircle2,
  Wand2,
} from 'lucide-react';
import { ChatMode } from '../types';

interface StudioExplainerAgentProps {
  currentMode: ChatMode;
  onNavigate: (mode: ChatMode) => void;
}

interface ModuleGuideEntry {
  title: string;
  category: string;
  description: string;
  subTools?: string[];
  workflow: string[];
  tips: string[];
}

const MODULE_EXPLANATIONS: Record<string, ModuleGuideEntry> = {
  [ChatMode.DASHBOARD]: {
    title: 'TrueArtAvatar StudioHub',
    category: 'Global Navigation',
    description:
      'Central command dashboard organizing all TrueArtAvatar creative Mega-Hubs and specialized studio pipelines across video, audio, visual design, marketing, 3D spatial labs, and developer automation.',
    subTools: ['6 Core Mega-Hubs', '29 Legacy Production Pipelines', 'Sidebar Quick Dock'],
    workflow: [
      'Choose a Mega-Hub card from the dashboard grid or open the left sidebar navigation',
      'Select the exact studio module needed for your media or engineering task',
      'Use the floating AI Studio Guide anytime for live step-by-step explanations',
    ],
    tips: [
      'Expand the desktop sidebar to view all legacy pipeline headings clearly labeled in the menu bar.',
      'Click the TrueArtAvatar logo in the top header anytime to return to the hub.',
    ],
  },
  [ChatMode.VIDEO_PRO_SUITE]: {
    title: 'TrueArtAvatar VidPro',
    category: 'Video & Motion',
    description:
      'End-to-end deterministic video and broadcast production suite featuring HyperMotion Frame & Codec Studio (seekable HTML5 clip timelines, static composition linter, frame-by-frame rasterization & server-side FFmpeg MP4/WebM/ProRes/GIF rendering), newsroom automation, dynamic speed ramping, and GPU screen recording.',
    subTools: [
      'TrueArtAvatar HyperCodec (HTML-to-Video & FFmpeg)',
      'TrueArtAvatar MediaOps',
      'TrueArtAvatar MotionFX',
      'TrueArtAvatar VidGen',
      'TrueArtAvatar SpeedFX',
      'TrueArtAvatar ScreenCam',
    ],
    workflow: [
      'Author or AI-generate seekable class="clip" HTML5 motion markup synced to --t and --progress variables',
      'Run the Composition Linter & Auto-Fixer to ensure zero non-deterministic clocks or timing bounds errors',
      'Capture deterministic PNG frame sequences and compile to MP4, WebM, ProRes MOV, or palette GIF via native FFmpeg',
    ],
    tips: [
      'Switch to the FFmpeg Transcoder tab inside TrueArtAvatar HyperCodec to inspect input streams via ffprobe and run trim, speed ramp, or WAV audio extraction.',
    ],
  },
  [ChatMode.AUDIO_VOICE_LAB]: {
    title: 'TrueArtAvatar VocLab',
    category: 'Sound & Music',
    description:
      'Full-featured audio & music production suite: AI Music Composer with live Web Audio synthesis, TrueArtAvatar VocSplit, TrueArtAvatar MasterDSP 10-band EQ & compressor, TrueArtAvatar PodClean De-Echo DSP, TrueArtAvatar KaraokeFX, High-Fidelity Song Synthesis, and TrueArtAvatar VoiceClone.',
    subTools: [
      'TrueArtAvatar Composer (3-Step DAW)',
      'TrueArtAvatar VocSplit',
      'TrueArtAvatar MasterDSP',
      'TrueArtAvatar PodClean',
      'TrueArtAvatar SongGen',
      'TrueArtAvatar KaraokeFX & VoiceClone',
    ],
    workflow: [
      'Step 1 (Compose): Choose a quick preset or describe genre, mood, BPM, and instrumentation to generate playable chords, melody, bass, and drums',
      'Step 2 (Record): Track microphone vocal takes directly over your composed instrumental backing track',
      'Step 3 (Master DSP): Apply EQ, compression, and reverb curves live and export PCM WAV or Type-1 MIDI files',
    ],
    tips: [
      'Every TrueArtAvatar VocLab tool runs real Web Audio API / OfflineAudioContext DSP in your browser so WAV exports play immediately.',
    ],
  },
  [ChatMode.VISUAL_DESIGN_STUDIO]: {
    title: 'TrueArtAvatar DesignHub',
    category: 'Design & Art',
    description:
      'Complete visual creation suite covering multi-style avatar generation, editorial caricature illustration, node-based vector studio, auto-sketch refinement, 4K super-resolution upscaling, smart object mask removal, and UI wireframe prototyping.',
    subTools: [
      'TrueArtAvatar DesignHub',
      'TrueArtAvatar GenAI',
      'TrueArtAvatar ToonLab',
      'TrueArtAvatar VectorLab',
      'TrueArtAvatar UpScale4K & MaskErase',
    ],
    workflow: [
      'Select your target design studio and enter a descriptive visual brief or upload an image',
      'Pick aspect ratio, palette, and stylistic preset controls',
      'Generate artwork, refine masks/vectors, and download high-resolution images',
    ],
    tips: [
      'Upload a reference photo in TrueArtAvatar GenAI or TrueArtAvatar PhotoPro to preserve identity consistency across styles.',
    ],
  },
  [ChatMode.GROWTH_MARKETING_MATRIX]: {
    title: 'TrueArtAvatar GrowthMX',
    category: 'Marketing & SEO',
    description:
      'Campaign orchestration and growth optimization suite with multi-channel ad planners, enterprise SEO keyword audits, creator UGC hooks, automated A/B creative generation, and high-CTR display banners.',
    subTools: ['TrueArtAvatar AdsHub', 'TrueArtAvatar RankSEO', 'TrueArtAvatar CreatorUGC', 'TrueArtAvatar CampMX', 'TrueArtAvatar AdFX'],
    workflow: [
      'Define your product positioning, target audience, and conversion goal',
      'Run keyword gap analysis or generate ad copy + creative visual briefs',
      'Export campaign assets and split-test variations ready for launch',
    ],
    tips: [
      'Start with a TrueArtAvatar RankSEO audit to identify high-intent keywords before launching paid display variations.',
    ],
  },
  [ChatMode.AUTOMATION_ENGINEERING_LAB]: {
    title: 'TrueArtAvatar AutoLab',
    category: 'Dev & Ops',
    description:
      'Developer automation and media engineering suite featuring native ffprobe/FFmpeg TrueArtAvatar TranscodeMX, TrueArtAvatar TermCLI, TrueArtAvatar DevKit regex/JSON/token tools, Multi-Agent Task Orchestrator, TrueArtAvatar RepoHub, and Fast Reasoning Lab.',
    subTools: [
      'TrueArtAvatar TranscodeMX (ffprobe & FFmpeg)',
      'TrueArtAvatar TermCLI',
      'TrueArtAvatar DevKit',
      'TrueArtAvatar AgentOps',
      'TrueArtAvatar TaskDir',
    ],
    workflow: [
      'Drop video/audio into File Conversion Matrix to inspect real ffprobe stream metadata or open a dev utility',
      'Configure target codec (H.264 MP4, VP9 WebM, ProRes MOV, GIF, WAV, MP3), CRF profile, trim window, or speed ramp',
      'Execute server-side FFmpeg processing and download verified master output',
    ],
    tips: [
      'Use Production Balanced (CRF 21) for fast web delivery or Near-Lossless (CRF 14) / ProRes 422 for editing masters.',
    ],
  },
  [ChatMode.SOCIAL_CONTENT_FACTORY]: {
    title: 'TrueArtAvatar SocialFX',
    category: 'Content Creation',
    description:
      'High-velocity content factory for vertical shorts, channel management, long-to-short repurposing, faceless culinary series, algorithm CTR grading, script-to-screen storyboarding, and kinetic auto-captioning.',
    subTools: [
      'TrueArtAvatar ChannelOps',
      'TrueArtAvatar AutoShorts',
      'TrueArtAvatar ViralGen',
      'TrueArtAvatar ReFrame',
      'TrueArtAvatar KineticCap',
    ],
    workflow: [
      'Input a topic, script, or long-form video transcript',
      'Generate retention-focused hooks, scene B-roll cues, and kinetic captions',
      'Assemble and export vertical 9:16 or widescreen episode assets',
    ],
    tips: [
      'Pair TrueArtAvatar ViralGen hooks with TrueArtAvatar KineticCap to maximize 3-second hold rates.',
    ],
  },
  [ChatMode.VIRTUAL_SPATIAL_REALITY]: {
    title: 'TrueArtAvatar SpatialXR',
    category: '3D & Spatial',
    description:
      'Interactive spatial computing, 3D scene composition, physical product mockups, and immersive viewport experimentation inside TrueArtAvatar.',
    workflow: [
      'Choose a spatial preset or interactive scene tool',
      'Adjust camera angles, lighting intensity, and object placement',
      'Preview real-time 3D renders and export snapshot frames',
    ],
    tips: ['Use orbit controls to inspect specular lighting from multiple angles before capturing.'],
  },
  [ChatMode.AI_TOOLS_DIRECTORY]: {
    title: 'TrueArtAvatar TaskDir',
    category: 'Discovery & Stack',
    description:
      'Curated task matcher and capability directory across 40+ creative and engineering workflows, helping you map tasks to the right TrueArtAvatar module and estimate stack costs.',
    workflow: [
      'Filter by category or search by the exact creative task you want to solve',
      'Compare workflow capabilities and recommended studio modules',
      'Launch the matched module directly from the directory',
    ],
    tips: ['Use the budget calculator view to consolidate overlapping external subscriptions into one suite.'],
  },
  [ChatMode.FPV_SIMULATOR]: {
    title: 'TrueArtAvatar FPVSim',
    category: '3D Simulation',
    description:
      'Interactive 3D FPV physics simulator and flight training curriculum for practicing acro/angle maneuvers, throttle control, and aerial cinematography paths.',
    workflow: [
      'Select training course or free-flight arena',
      'Use keyboard/gamepad inputs to practice pitch, roll, yaw, and throttle curves',
      'Review flight telemetry and lap consistency',
    ],
    tips: ['Lower camera tilt angle while learning tight proximity gates before increasing speed.'],
  },
  [ChatMode.CINEMATOGRAPHY_MASTERY]: {
    title: 'TrueArtAvatar CineCraft',
    category: 'Film Craft',
    description:
      'Interactive lighting diagram builder, virtual camera rig planner, focal length simulator, and technical shot-list breakdown workbench.',
    workflow: [
      'Select scene mood, subject distance, and lens focal length',
      'Position key, fill, and rim light ratios in the virtual stage',
      'Generate technical camera & lighting notes for production crews',
    ],
    tips: ['Test high-contrast 4:1 key-to-fill ratios when designing dramatic noir or thriller scenes.'],
  },
  [ChatMode.CINEMA_STUDIO]: {
    title: 'TrueArtAvatar CinePro',
    category: 'End-to-End Filmmaking',
    description:
      'Complete 13-stage movie production workbench covering Idea, Script, Casting, Team Build Up, Shooting Plotter & Call Sheet, Post-Production & LUTs, Dubbing, Voiceover Booth, Conclusion Final Master with deterministic FFmpeg Credits MP4 render, 30s Teaser, 120s Trailer, Promotion Campaign with Premiere Release Date, and Visual Shot Director.',
    subTools: [
      '01 Idea -> 02 Script -> 03 Casting -> 04 Team Build Up',
      '05 Shooting Plotter -> 06 Post & LUTs -> 07 Dubbing -> 08 Voiceover',
      '09 Conclusion + FFmpeg MP4 -> 10 Teaser -> 11 Trailer -> 12 Release Campaign',
    ],
    workflow: [
      'Enter your film title, genre, format, logline, and target release date, or click Auto-Build All 12 Stages',
      'Step sequentially across all production tabs to edit scenes, test auditions, adjust lighting/LUTs, and synthesize Dub/VO WAV audio',
      'Render a real downloadable End Credits & Title Slate MP4 via FFmpeg in Stage 09, preview Teaser/Trailer beats, and export your full Production Bible',
    ],
    tips: ['Set your Target Premiere Release Date in Stage 12 first so every marketing milestone aligns to your countdown.'],
  },
  [ChatMode.OPEN_SCREEN_STUDIO]: {
    title: 'TrueArtAvatar ScreenCam',
    category: 'Screen Capture',
    description:
      'Browser-based screen & camera demo recorder with cursor zoom framing, canvas backdrop styling, annotation overlays, and downloadable video export.',
    workflow: [
      'Select display screen, window, or camera capture source',
      'Configure canvas background, padding, and auto-zoom framing',
      'Record your product demo and export the rendered video file',
    ],
    tips: ['Use a clean 16:9 aspect canvas with subtle drop shadow for crisp software walkthroughs.'],
  },
  [ChatMode.AUTONOMOUS_VIRAL_FACTORY]: {
    title: 'TrueArtAvatar ViralGen',
    category: 'Automated Media',
    description:
      'Automated faceless content pipeline generating trending concepts, narration scripts, visual prompts, voiceover tracks, and caption timelines end-to-end.',
    workflow: [
      'Pick a niche, pacing tempo, and target episode duration',
      'Run the automated script + visual + voiceover generation pipeline',
      'Review scene cards and export your production package',
    ],
    tips: ['Keep intro hooks under 12 words so the opening caption hits immediately.'],
  },
  [ChatMode.AUTONOMOUS_COOKING_STUDIO]: {
    title: 'TrueArtAvatar CulinaryFX',
    category: 'Culinary Media',
    description:
      'Specialized recipe ideation and culinary video production studio with ingredient breakdowns, multi-language narration, step-by-step shot cues, and publishing metadata.',
    workflow: [
      'Choose cuisine style, dietary focus, or trending dish keyword',
      'Generate synchronized recipe steps, visual plating prompts, and voiceover script',
      'Export formatted video metadata and multi-language captions',
    ],
    tips: ['Use overhead 90-degree flat-lay lighting notes for clean step-by-step prep visuals.'],
  },
  [ChatMode.TRUEARTAVATAR_OVERCHORDS_STUDIO]: {
    title: 'TrueArtAvatar ChordLab',
    category: 'Music Theory',
    description:
      'Interactive fretboard, piano chord & scale explorer, harmonic progression builder, and live Web Audio practice studio with playable voicings and tablature.',
    workflow: [
      'Select root key, scale mode, and instrument view (guitar/piano)',
      'Inspect chord voicings, harmonic intervals, and scale patterns',
      'Audition chords live via Web Audio synthesis while practicing progressions',
    ],
    tips: ['Toggle scale degrees overlay to visualize chord extensions like 7ths and 9ths cleanly.'],
  },
  [ChatMode.ARTMA_IO_STUDIO]: {
    title: 'TrueArtAvatar ArtGen',
    category: 'Fine Art',
    description:
      'Fine-art generation canvas and curated gallery featuring painterly media presets, composition controls, lighting studies, and downloadable high-res artwork.',
    workflow: [
      'Pick a fine-art movement, brushwork texture, and lighting direction',
      'Compose your artistic prompt and aspect ratio',
      'Render, inspect in gallery view, and save your artwork',
    ],
    tips: ['Combine specific pigment and canvas texture terms for museum-grade painterly detail.'],
  },
  [ChatMode.PHYSICAL_KEY_NOTCH_SIMULATOR]: {
    title: 'TrueArtAvatar KeyCAD',
    category: 'Mechanical Sim',
    description:
      'Educational mechanical locksmithing & bitting geometry visualizer that identifies keyway notch depths and simulates pin-tumbler shear line alignment.',
    workflow: [
      'Enter numeric bitting cuts or upload/inspect a reference profile',
      'Observe pin stack heights relative to the cylinder shear line in real time',
      'Test cut variations interactively inside the mechanical simulation',
    ],
    tips: ['Intended for educational mechanical engineering and hardware keyway visualization.'],
  },
  [ChatMode.POCKET_TTS_STUDIO]: {
    title: 'TrueArtAvatar VoiceTTS',
    category: 'Speech Synthesis',
    description:
      'Clean neural text-to-speech studio powered by server-side TrueArtAvatar Neural TTS models to synthesize natural voiceovers with downloadable PCM WAV audio.',
    workflow: [
      'Enter or paste your narration script',
      'Choose voice persona, pacing, and expressive delivery style',
      'Synthesize speech audio and download ready-to-edit WAV files',
    ],
    tips: ['Use punctuation (commas, em-dashes) to shape natural breathing pauses in longer reads.'],
  },
  [ChatMode.SOCIAL_MEDIA_AGENT_TEAM]: {
    title: 'TrueArtAvatar AgentOps',
    category: 'Multi-Agent',
    description:
      'Collaborative team of specialized AI agents—Strategist, Researcher, Copywriter, and Art Director—working in sequence to plan full multi-platform social campaigns.',
    workflow: [
      'Submit your brand brief, campaign objective, and target platforms',
      'Watch Research, Strategy, Copy, and Art Direction agents produce coordinated deliverables',
      'Copy or export finished posts, hashtags, and visual creative prompts',
    ],
    tips: ['Include your brand tone-of-voice dos and don’ts for sharply tailored copywriter outputs.'],
  },
  [ChatMode.TRUEART_MOVIE_FLOW_STUDIO]: {
    title: 'TrueArtAvatar CineFlow',
    category: 'Film Production',
    description:
      'Long-form narrative flow studio linking screenplay beats, visual keyframe concepts, camera transitions, and sound design cues into cohesive film sequences.',
    workflow: [
      'Outline your film act structure and visual tone',
      'Generate sequential beat cards with camera and lighting direction',
      'Export the unified cinematic blueprint for video generation',
    ],
    tips: ['Maintain consistent color palette keywords across all beat cards for filmic cohesion.'],
  },
  [ChatMode.TRUEART_VOCAL_PRACTICE_STUDIO]: {
    title: 'TrueArtAvatar VocalCoach',
    category: 'Vocal Training',
    description:
      'Interactive daily vocal warm-up and pitch training studio featuring guided scale patterns, swara/note reference tones, breath timing, and live microphone pitch feedback.',
    workflow: [
      'Pick a daily warm-up routine, vocal range, and tonic pitch',
      'Play reference drones/melodies and sing along into your microphone',
      'Track pitch stability and gradually increase tempo or range',
    ],
    tips: ['Start with gentle lip trills or hums in your mid-range before pushing high chest notes.'],
  },
  [ChatMode.TRUEART_PORTRAIT_PHOTO_STUDIO]: {
    title: 'TrueArtAvatar PhotoPro',
    category: 'Photography',
    description:
      'Virtual photography studio for generating studio-lit portraits, editorial headshots, and commercial product photography with lens, backdrop, and key-light controls.',
    workflow: [
      'Choose Portrait or Product Photography mode and optionally upload a subject reference',
      'Select studio lighting setup, camera focal length, and backdrop texture',
      'Generate crisp high-resolution studio photographs',
    ],
    tips: ['Use 85mm f/1.8 with softbox Rembrandt lighting for flattering editorial portraits.'],
  },
  [ChatMode.WARDROBE_STUDIO]: {
    title: 'TrueArtAvatar StyleLab',
    category: 'Fashion & Try-On',
    description:
      'Organize clothing garments, build curated outfits, and experiment with styling combinations synced with your TrueArtAvatar library.',
    workflow: [
      'Add or select garments from your wardrobe inventory',
      'Combine tops, outerwear, bottoms, and accessories into outfit sets',
      'Save styled looks for avatar and portrait photo sessions',
    ],
    tips: ['Tag garments with color and fabric details for sharper styling prompts.'],
  },
  [ChatMode.ENGRAVING_IMAGE_CREATOR]: {
    title: 'TrueArtAvatar EngraveCAM',
    category: 'Laser · CNC · Vector',
    description:
      'Complete fabrication-ready engraving file creator converting photos, line-art, or AI-generated relief subjects into DPI-calibrated PNGs, vector SVGs, AutoCAD R12 DXF geometry, GRBL/Marlin G-code (.nc), and watertight Binary 3D STL relief meshes.',
    subTools: [
      'Dither Screens (Jarvis, Stucki, Floyd-Steinberg, Atkinson, Bayer)',
      'Vector Halftones, Copperplate Crosshatch & Spiral Guilloche',
      'Sobel Edge Contour Tracer & 3D Relief Heightmap STL',
      'GRBL 1.1 / Marlin Laser CAM & Material Substrate Simulator',
    ],
    workflow: [
      'Upload an artwork file, pick a sample medallion/bust, or generate a custom engraving plate with AI',
      'Select your target material profile (Baltic Birch, Black Slate, Clear Acrylic, Aluminum, Leather, CNC Relief) and screening algorithm',
      'Tune contrast, gamma, physical millimeter width, and laser/CNC CAM settings, then export PNG (DPI), SVG, DXF, G-code (.nc), or Binary STL',
    ],
    tips: [
      'Use Slate Stone or Anodized Aluminum presets to invert light tones automatically, or Clear Acrylic to mirror horizontally for rear etching.',
    ],
  },
  [ChatMode.AUTO_SHORTS_FACTORY]: {
    title: 'TrueArtAvatar AutoShorts',
    category: 'Short-Form Automation',
    description:
      'End-to-end automated topic-to-video pipeline converting topics or custom scripts into vertical 9:16, 16:9, or 1:1 shorts with keyword extraction, key-rotated TrueArtAvatar StockVault / 4KStock search, neural TTS or uploaded narration audio, word-aligned SRT captions, -18dB BGM auto-ducking WAV mixing, multi-variant batch queuing, and FFmpeg MP4/WebM/GIF compilation.',
    subTools: [
      'AI Script & Visual Keyword Extractor',
      'TrueArtAvatar StockVault / 4KStock Sourcing & Local Pool',
      'Neural Voiceover, Audio Transcription & -18dB BGM Auto-Ducking',
      'Kinetic Subtitle Burner, Editable SRT & FFmpeg MP4 Renderer',
      'Multi-Variant Batch Queue & REST API v1 Endpoint',
    ],
    workflow: [
      'Enter a topic or paste a custom narration script, configure aspect ratio, transition mode, clip duration, and thread count',
      'Generate or split scenes into visual search terms, fetch stock imagery or upload local frames, and audition voice + ducked BGM mix',
      'Customize subtitle typography and SRT timings, then execute Render MP4/WebM/GIF via server FFmpeg or queue multiple variants',
    ],
    tips: [
      'Click Export SRT or Export WAV in the live viewport anytime to inspect captions or the -18dB auto-ducked audio mix directly.',
    ],
  },
  [ChatMode.ULTRON_AI_STUDIO]: {
    title: 'TrueArtAvatar UltronAI',
    category: '8-Step Autonomous Operator',
    description:
      'Complete 8-step agentic assistant uniting Mission Brief, TrueArtAvatar VoiceTTS, server-side CoreBrain reasoning, editable AgentCore master prompt, 4 live autonomous operators (VidChannel 60-day monetization, CalendarOps .ics meetings, VoiceDesk call handler, search-grounded Stock briefs), MemVault persistent memory, "Hey Ultron!" voice trigger, and portable code kit export.',
    subTools: [
      'Command & "Hey Ultron!" Wake-Word Voice Deck',
      'VidChannel 60-Day Partner Monetization Planner',
      'CalendarOps Meeting Scheduler & .ics Exporter',
      'VoiceDesk Incoming Call Receptionist & WAV Reply',
      'MarketPulse Search-Grounded Stock Analyzer & MemVault',
    ],
    workflow: [
      'Write your Step 1 Mission Brief, audition a Step 2 neural voice, and verify Step 6 MemVault rules',
      'Run commands via text or the "Hey Ultron!" microphone trigger, or launch any of the 4 operator desks directly',
      'Customize the Step 4 Master Prompt and download the complete Step 8 prompt, React UI, and Express backend kit',
    ],
    tips: [
      'Keep Memory ON in the top bar so Ultron automatically applies your niche goals, meeting hours, and stock watchlist across every briefing.',
    ],
  },
  [ChatMode.FREE_CHANNEL_AUTOMATION_STUDIO]: {
    title: 'TrueArtAvatar TubeFlow',
    category: '5-Step Channel Chain',
    description:
      'Complete 5-step free-tier video channel automation stack combining competitor transcript hook analysis, original retention scripting, neural TTS voiceovers, AI scenes & stock B-roll, watermark-free canvas auto-caption assembly, PNG thumbnail creation, 9:16 clip repurposing, batch scheduling, and monetization compliance checks.',
    subTools: [
      'Step 01 ScriptCore (Transcript Deconstructor & Niche Prompts)',
      'Step 02 VoiceTTS (10,000-Char Meter & 24kHz WAV Export)',
      'Step 03 WhiskArt & StockVault (AI Visuals + Stock B-Roll)',
      'Step 04 CutLine (Zoom/Pan Transitions, Auto-Captions, .SRT & .WebM)',
      'Step 05 ThumbCraft, ClipSplit 9:16 & Altered-Media Guard',
    ],
    workflow: [
      'Select your niche and Shorts 9:16 or Long-Form 16:9 format, then deconstruct a competitor hook into an original script',
      'Synthesize paced neural narration WAV and auto-fill scene visuals with zoom/pan motion curves',
      'Preview burned-in auto-captions on canvas, export PNG thumbnails & .ics batch schedules, and confirm monetization checks',
    ],
    tips: [
      'Always enable Altered or Synthetic Content disclosure when publishing realistic AI-generated voices or scenes.',
    ],
  },
  [ChatMode.CHAT]: {
    title: 'TrueArtAvatar AI Chat',
    category: 'Conversational AI',
    description:
      'Multimodal TrueArtAvatar creative assistant supporting text brainstorming, image/video analysis, grounded web search, and real-time voice interaction.',
    workflow: [
      'Type any creative, technical, or strategic prompt in the input bar',
      'Attach images or toggle search grounding / thinking mode as needed',
      'Iterate conversationally across text and visual outputs',
    ],
    tips: ['Enable search grounding when asking about live market trends or current events.'],
  },
  [ChatMode.CODE_ASSISTANT]: {
    title: 'TrueArtAvatar CodeAssist',
    category: 'Engineering',
    description:
      'Focused coding companion for debugging TypeScript, React, Node.js APIs, shaders, and automation scripts with structured technical explanations.',
    workflow: [
      'Paste code snippets, stack traces, or architectural requirements',
      'Request refactoring, bug diagnosis, or implementation guidance',
      'Copy verified snippets directly into your workflow',
    ],
    tips: ['Include expected vs actual behavior and relevant types for fastest debugging.'],
  },
  [ChatMode.MODEL_EXPLORER]: {
    title: 'TrueArtAvatar ModelLab',
    category: 'Capabilities',
    description:
      'Interactive workbench for comparing reasoning speed, multimodal inputs, and structured generation capabilities across available TrueArtAvatar Core models.',
    workflow: [
      'Select a model tier suited for speed or deep reasoning',
      'Run benchmark prompts and inspect latency and response depth',
      'Choose the optimal configuration for your studio pipeline',
    ],
    tips: ['Use lightweight flash models for real-time responsiveness and reasoning-pro models for complex planning.'],
  },
};

export const StudioExplainerAgent: React.FC<StudioExplainerAgentProps> = ({ currentMode, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'current' | 'directory' | 'ask'>('current');
  const [searchQuery, setSearchQuery] = useState('');

  // Dynamic AI module walkthrough state
  const [autoGuideText, setAutoGuideText] = useState<string | null>(null);
  const [isAutoExplaining, setIsAutoExplaining] = useState(false);
  const [autoExplainError, setAutoExplainError] = useState<string | null>(null);

  // Ask AI state
  const [userQuery, setUserQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: 'Hello! I am your TrueArtAvatar Studio Agentic Guide. I automatically track whichever module you open, explain how to use every tool inside it, and answer workflow questions anytime.',
    },
  ]);
  const [isAsking, setIsAsking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const currentModuleInfo: ModuleGuideEntry = MODULE_EXPLANATIONS[currentMode] || {
    title: String(currentMode).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    category: 'Active Workspace',
    description:
      'Active TrueArtAvatar production module engineered for streamlined creative generation, real-time DSP processing, and workflow automation.',
    workflow: [
      'Configure parameters or upload source media in the workspace panel',
      'Trigger AI generation or real-time browser processing',
      'Inspect output, fine-tune controls, and export finished assets',
    ],
    tips: ['Click "Auto-Explain with AI" below for a tailored step-by-step usage walkthrough.'],
  };

  // Reset per-module live AI walkthrough whenever user switches modules
  useEffect(() => {
    setAutoGuideText(null);
    setAutoExplainError(null);
  }, [currentMode]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isAsking]);

  const handleAutoExplainModule = async () => {
    if (isAutoExplaining) return;
    setIsAutoExplaining(true);
    setAutoExplainError(null);
    try {
      const subToolText = currentModuleInfo.subTools?.length
        ? ` Sub-tools available: ${currentModuleInfo.subTools.join(', ')}.`
        : '';
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `You are the TrueArtAvatar Studio Agentic Guide. Explain how to use the "${currentModuleInfo.title}" (${currentModuleInfo.category}) module effectively.${subToolText} Cover: (1) Best starting inputs, (2) Key controls & techniques, (3) Pro workflow to combine with other TrueArtAvatar modules. Keep it crisp, practical, and use zero third-party brand names.`,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        throw new Error(data?.error || 'Unable to reach AI Explainer service.');
      }
      setAutoGuideText(data.reply || 'Walkthrough generated.');
    } catch (err: any) {
      setAutoExplainError(err?.message || 'Unable to generate AI walkthrough.');
    } finally {
      setIsAutoExplaining(false);
    }
  };

  const handleAskAi = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!userQuery.trim() || isAsking) return;
    const question = userQuery.trim();
    setUserQuery('');
    setChatHistory((prev) => [...prev, { role: 'user', text: question }]);
    setIsAsking(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `You are the expert TrueArtAvatar Studio AI Guide. Active module: "${currentModuleInfo.title}" (${currentModuleInfo.description}). User question: "${question}". Provide a clear, actionable answer with step-by-step guidance using generic TrueArtAvatar terminology only.`,
        }),
      });
      const data = await res.json();
      if (!res.ok && !data?.reply) {
        throw new Error(data?.error || 'Guide service returned an error.');
      }
      setChatHistory((prev) => [...prev, { role: 'assistant', text: data.reply || data.error }]);
    } catch (err: any) {
      setChatHistory((prev) => [
        ...prev,
        { role: 'assistant', text: `Unable to reach the AI guide right now: ${err?.message || 'Network error'}` },
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  const filteredModules = Object.entries(MODULE_EXPLANATIONS).filter(
    ([_, mod]) =>
      mod.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (mod.subTools || []).some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="group relative flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white rounded-2xl shadow-2xl shadow-indigo-600/40 border border-white/25 transition-all duration-300 hover:scale-105 active:scale-95"
          aria-label="Toggle TrueArtAvatar AI Studio Guide"
        >
          <div className="w-6 h-6 rounded-lg bg-white/25 flex items-center justify-center animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-xs font-black tracking-wider uppercase hidden sm:inline">AI Studio Guide</span>
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-slate-950 animate-ping" />
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-slate-950" />
        </button>
      </div>

      {/* Explainer Drawer / Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
          <div className="bg-[#090b16] border border-white/15 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
            {/* Header */}
            <div className="px-6 py-4 bg-[#0e1222] border-b border-white/10 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-600 flex items-center justify-center shadow-md">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    TrueArtAvatar AI Agentic Guide
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      AUTO-EXPLAINER
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Context-aware guidance for every TrueArtAvatar studio module
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
                aria-label="Close AI Studio Guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-white/10 bg-[#070912] px-4 pt-2 gap-2 shrink-0">
              {[
                { id: 'current', label: 'Current Module', icon: Compass },
                { id: 'directory', label: `All Modules (${Object.keys(MODULE_EXPLANATIONS).length})`, icon: BookOpen },
                { id: 'ask', label: 'Ask AI Guide', icon: HelpCircle },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as 'current' | 'directory' | 'ask')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-t border-x ${
                      active
                        ? 'bg-[#0e1222] border-white/15 text-white shadow-sm'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Contents */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
              {activeTab === 'current' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-2xl bg-[#0e1222] border border-indigo-500/30 space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-indigo-600/30 text-indigo-300 border border-indigo-400/40 uppercase tracking-wider">
                        {currentModuleInfo.category}
                      </span>
                      <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active Module
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-white">{currentModuleInfo.title}</h2>
                    <p className="text-xs text-slate-300 leading-relaxed">{currentModuleInfo.description}</p>

                    {currentModuleInfo.subTools && currentModuleInfo.subTools.length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        {currentModuleInfo.subTools.map((tool) => (
                          <span
                            key={tool}
                            className="text-[10px] px-2 py-0.5 rounded bg-slate-900/90 border border-white/10 text-indigo-200 font-medium"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400" /> Step-by-Step Workflow
                    </h4>
                    <div className="space-y-2">
                      {currentModuleInfo.workflow.map((step, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-900/80 border border-white/5 flex items-start gap-3">
                          <span className="w-5 h-5 rounded-full bg-indigo-600/30 border border-indigo-400/40 text-indigo-300 text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <p className="text-xs text-slate-200">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Pro Tips & Techniques
                    </h4>
                    <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-200/90 space-y-1">
                      {currentModuleInfo.tips.map((tip, idx) => (
                        <p key={idx}>• {tip}</p>
                      ))}
                    </div>
                  </div>

                  {/* Live Gemini Auto-Explainer */}
                  <div className="pt-2 border-t border-white/10 space-y-3">
                    <button
                      type="button"
                      onClick={handleAutoExplainModule}
                      disabled={isAutoExplaining}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                    >
                      {isAutoExplaining ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                      <span>
                        {isAutoExplaining
                          ? `Generating Deep Walkthrough for ${currentModuleInfo.title}...`
                          : `Auto-Explain ${currentModuleInfo.title} with AI`}
                      </span>
                    </button>

                    {autoExplainError && (
                      <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs">
                        {autoExplainError}
                      </div>
                    )}

                    {autoGuideText && (
                      <div className="p-4 rounded-2xl bg-[#0e1222] border border-purple-500/30 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {autoGuideText}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'directory' && (
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search any TrueArtAvatar studio, tool, or capability..."
                      className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-2.5">
                    {filteredModules.map(([key, mod]) => (
                      <button
                        type="button"
                        key={key}
                        onClick={() => {
                          onNavigate(key as ChatMode);
                          setActiveTab('current');
                        }}
                        className="w-full text-left p-4 rounded-xl bg-[#0e1222] hover:bg-slate-800/80 border border-white/10 hover:border-indigo-500/50 transition flex items-center justify-between gap-3 group"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition">
                              {mod.title}
                            </h4>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400">
                              {mod.category}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-2">{mod.description}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'ask' && (
                <div className="space-y-4 flex flex-col h-[400px]">
                  <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                    {chatHistory.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                      >
                        <div
                          className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                            msg.role === 'user'
                              ? 'bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white'
                              : 'bg-gradient-to-tr from-purple-600 to-pink-600 text-white'
                          }`}
                        >
                          {msg.role === 'user' ? 'U' : <Bot className="w-3.5 h-3.5" />}
                        </div>
                        <div
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                            msg.role === 'user'
                              ? 'bg-indigo-600 text-white rounded-tr-none'
                              : 'bg-[#0e1222] border border-white/10 text-slate-200 rounded-tl-none'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {isAsking && (
                      <div className="flex gap-3">
                        <div className="w-7 h-7 rounded-xl bg-purple-600 flex items-center justify-center text-white">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                        <div className="p-3.5 rounded-2xl bg-[#0e1222] border border-white/10 text-slate-400 text-xs flex items-center gap-2">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
                          <span>Consulting TrueArtAvatar AI Guide...</span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleAskAi} className="flex gap-2 pt-2 border-t border-white/10">
                    <input
                      type="text"
                      value={userQuery}
                      onChange={(e) => setUserQuery(e.target.value)}
                      placeholder="Ask how to use any TrueArtAvatar tool or workflow..."
                      className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      type="submit"
                      disabled={isAsking || !userQuery.trim()}
                      className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <span>Send</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3 bg-[#070912] border-t border-white/10 flex items-center justify-between text-[11px] text-slate-500 shrink-0">
              <span>TrueArtAvatar Studio AI Agentic Guide</span>
              <span className="font-mono">TRUEART-PROD-2026</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StudioExplainerAgent;
