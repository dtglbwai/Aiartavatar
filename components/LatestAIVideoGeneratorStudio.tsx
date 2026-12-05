import React, { useState, useEffect, useRef } from 'react';
import { ChatMode } from '../types';

interface LatestAIVideoGeneratorStudioProps {
  onBack?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToRankChief?: () => void;
  onNavigateToMoneyPrinter?: () => void;
  onNavigateToAIVision?: () => void;
  onNavigateToCommandLine?: () => void;
  onGenerate?: (task: any, payload: any) => void;
  isSending?: boolean;
}

export type VideoGenMode = 't2v' | 'i2v' | 'v2v_vace' | 'camera_control' | 'comfyui_workflows' | 'benchmarks_docker';

interface VideoModelDef {
  id: string;
  name: string;
  repo: string;
  stars: string;
  params: string;
  architecture: string;
  badge: string;
  vram: string;
  maxRes: string;
  maxFps: number;
  maxDuration: number;
  highlight: string;
}

const SOTA_VIDEO_MODELS: VideoModelDef[] = [
  {
    id: 'wan2.1-14b',
    name: 'TrueArtAvatar DiT-14B / 1.3B',
    repo: 'TrueArtAvatar/DiT-Video',
    stars: '18.4k ⭐',
    params: '14B & 1.3B DiT',
    architecture: '4D Flow Matching DiT + VACE',
    badge: 'Flagship #1 🔥',
    vram: '8.5 GB (NF4/FP8) – 24 GB',
    maxRes: '1080p (1920x1080)',
    maxFps: 60,
    maxDuration: 10,
    highlight: 'Consumer GPU ready (CloudGPU 24GB/8GB), Video Creation & Editing (VACE), Text-to-Video & Image-to-Video.',
  },
  {
    id: 'hunyuan-video',
    name: 'TrueArtAvatar CinemaDiT-13B',
    repo: 'TrueArtAvatar/CinemaDiT',
    stars: '14.2k ⭐',
    params: '13B Transformer',
    architecture: 'Dual-Stream DiT + CustomID',
    badge: 'Cinematic Flagship 🎬',
    vram: '16 GB – 32 GB',
    maxRes: '4K (3840x2160)',
    maxFps: 60,
    maxDuration: 16,
    highlight: 'Foundation video model with subject identity preservation (TrueArtAvatar CustomID) and high-dynamic I2V.',
  },
  {
    id: 'opensora-2.0',
    name: 'TrueArtAvatar OpenFlow 2.0',
    repo: 'TrueArtAvatar/OpenFlow',
    stars: '23.8k ⭐',
    params: '11B & 1.3B',
    architecture: 'Spatial-Temporal DiT (ST-DiT)',
    badge: 'Multi-Ratio Classic ⚡',
    vram: '12 GB – 24 GB',
    maxRes: '1080p Full HD',
    maxFps: 60,
    maxDuration: 16,
    highlight: 'Multi-resolution variable aspect ratio, dynamic camera motion paths, seamless scene transitions.',
  },
  {
    id: 'ltx-video',
    name: 'TrueArtAvatar FlashDiT-2B',
    repo: 'TrueArtAvatar/FlashDiT',
    stars: '9.6k ⭐',
    params: '2B Realtime DiT',
    architecture: 'Audio-Video Synchronized DiT',
    badge: 'Fastest Inference ⚡',
    vram: '6 GB – 12 GB',
    maxRes: '1080p',
    maxFps: 60,
    maxDuration: 8,
    highlight: 'Sub-2-second video generation, audio-visual synchronized motion, lightweight consumer VRAM footprint.',
  },
  {
    id: 'cogvideox-5b',
    name: 'TrueArtAvatar DenseMotion-5B',
    repo: 'TrueArtAvatar/DenseMotion',
    stars: '12.1k ⭐',
    params: '5B Expert DiT',
    architecture: '3D Causal VAE + VisionV2 Captioning',
    badge: 'Dense Motion 🚀',
    vram: '10 GB (Quantized) – 18 GB',
    maxRes: '1080p',
    maxFps: 30,
    maxDuration: 10,
    highlight: '3D Causal VAE compression, rich fluid movement dynamics, frame extension and interpolation.',
  },
];

const PROMPT_PRESETS = [
  {
    title: 'Cyberpunk Neon Cyber-City Flythrough',
    prompt: 'FPV drone cinematic shot soaring through a dense futuristic neo-Tokyo cyberpunk metropolis in heavy rain, holographic billboards reflecting on wet asphalt, glowing neon cyber-dystopia, volumetric fog, anamorphic 35mm lens, 8k hyperrealistic 60fps.',
    motion: 'FPV Drone & Zoom Forward',
    camera: 'zoom_in',
    style: 'Sci-Fi Cyberpunk',
  },
  {
    title: 'Mythical Bioluminescent Forest & Dragon',
    prompt: 'Cinematic wide pan of an ancient mystical enchanted forest glowing with bioluminescent blue flora and floating spores, a majestic crystal serpentine dragon gracefully gliding between ancient giant redwood trees, golden sun rays piercing mist, cinematic 4k.',
    motion: 'Slow Crane Pan Right',
    camera: 'pan_right',
    style: 'Epic Fantasy Cinema',
  },
  {
    title: 'High-End Luxury Sports Car Canyon Drift',
    prompt: 'Ground-level tracking dynamic action shot of a sleek matte titanium sports car drifting around a dramatic sun-drenched mountain canyon hairpin turn, tire smoke billowing, sunset rim lighting, motion blur, large-format digital cinema camera 8k 120fps.',
    motion: 'Dynamic Tracking Pan Left',
    camera: 'pan_left',
    style: 'Automotive Commercial',
  },
  {
    title: 'Underwater Coral Reef & Oceanic Whales',
    prompt: 'Hypnotic crystal-clear underwater shot of a majestic humpback whale swimming gracefully beside a vibrant coral reef teeming with iridescent schooling fish, god-rays penetrating azure oceanic depths, ultra-HD natural history cinematography.',
    motion: 'Slow Submerged Orbit 360°',
    camera: 'orbit',
    style: 'Nature Documentary',
  },
  {
    title: 'Anime Sakuga Epic Martial Arts Clash',
    prompt: 'High octane anime sakuga action sequence, two samurai warriors colliding mid-air with glowing energy katana blades, electric sparks exploding, dynamic camera rotation, dynamic action anime style fluid animation, cinematic slow motion.',
    motion: 'Vertigo Dolly Zoom & Spin',
    camera: 'dolly_zoom',
    style: 'Anime Sakuga',
  },
];

export const LatestAIVideoGeneratorStudio: React.FC<LatestAIVideoGeneratorStudioProps> = ({
  onBack,
  onNavigateToYouTube,
  onNavigateToRankChief,
  onNavigateToMoneyPrinter,
  onNavigateToAIVision,
  onNavigateToCommandLine,
  onGenerate,
  isSending
}) => {
  const [activeTab, setActiveTab] = useState<VideoGenMode>('t2v');

  // Generator State
  const [selectedModel, setSelectedModel] = useState<string>('wan2.1-14b');
  const [prompt, setPrompt] = useState<string>(
    'FPV drone cinematic shot soaring through a dense futuristic neo-Tokyo cyberpunk metropolis in heavy rain, holographic billboards reflecting on wet asphalt, glowing neon cyber-dystopia, volumetric fog, anamorphic 35mm lens, 8k hyperrealistic 60fps.'
  );
  const [negativePrompt, setNegativePrompt] = useState<string>(
    'blurry, low quality, jitter, static frame, deformed limbs, flickering artifacts, distorted faces, bad anatomy, watermark, text logo'
  );
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1' | '21:9'>('16:9');
  const [resolution, setResolution] = useState<'720p' | '1080p' | '4k'>('1080p');
  const [durationSecs, setDurationSecs] = useState<number>(6);
  const [fpsVal, setFpsVal] = useState<number>(60);
  const [motionStrength, setMotionStrength] = useState<number>(1.25);
  const [cameraMotion, setCameraMotion] = useState<'zoom_in' | 'zoom_out' | 'pan_left' | 'pan_right' | 'tilt_up' | 'tilt_down' | 'orbit' | 'dolly_zoom' | 'static'>('zoom_in');
  const [sampler, setSampler] = useState<string>('FlowMatch Euler (TrueArtAvatar DiT / CinemaDiT)');
  const [inferenceSteps, setInferenceSteps] = useState<number>(35);
  const [cfgScale, setCfgScale] = useState<number>(6.5);
  const [seed, setSeed] = useState<number>(4829104);
  const [quantization, setQuantization] = useState<'fp8' | 'nf4' | 'bf16' | 'int4'>('fp8');
  const [rifeInterpolation, setRifeInterpolation] = useState<boolean>(true);
  const [superResolution4k, setSuperResolution4k] = useState<boolean>(false);

  // Image-to-Video state
  const [i2vImage, setI2vImage] = useState<string | null>('https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80');
  const [endFrameImage, setEndFrameImage] = useState<string | null>(null);

  // Generation execution
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genProgress, setGenProgress] = useState<number>(0);
  const [currentStage, setCurrentStage] = useState<string>('Idle');
  const [renderedClips, setRenderedClips] = useState<Array<{ id: string; title: string; model: string; url: string; time: string; duration: number }>>([
    {
      id: 'clip-wan-1',
      title: 'Neo-Tokyo Cyberpunk Metropolis Rain',
      model: 'TrueArtAvatar DiT-14B',
      url: 'https://assets.mixkit.co/videos/preview/mixkit-cyberpunk-neon-city-in-the-rain-41221-large.mp4',
      time: 'Just now',
      duration: 6,
    },
    {
      id: 'clip-hunyuan-2',
      title: 'Bioluminescent Enchanted Forest & Dragon',
      model: 'TrueArtAvatar CinemaDiT-13B',
      url: 'https://assets.mixkit.co/videos/preview/mixkit-flying-through-a-starry-galaxy-and-nebula-41564-large.mp4',
      time: '12m ago',
      duration: 8,
    },
  ]);

  // Video Canvas Simulation & Trajectory HUD
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(key);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Canvas visualizer loop
  useEffect(() => {
    let animId: number;
    let t = 0;

    const render = () => {
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;

          // Background Sci-Fi Cinema render
          ctx.fillStyle = '#050711';
          ctx.fillRect(0, 0, w, h);

          if (isPlaying) {
            t += 0.02;
          }

          // Generate dynamic motion lines based on camera motion
          const cx = w / 2;
          const cy = h / 2;

          // Gradient Glow
          const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, w / 1.5);
          grad.addColorStop(0, 'rgba(6, 182, 212, 0.25)');
          grad.addColorStop(0.5, 'rgba(99, 102, 241, 0.15)');
          grad.addColorStop(1, 'rgba(3, 5, 12, 0.95)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          // Simulated 3D Camera Trajectory Particles
          const numParticles = 80;
          for (let i = 0; i < numParticles; i++) {
            const angle = (i / numParticles) * Math.PI * 2 + t * 0.5;
            const dist = ((i * 12 + t * 60) % (w * 0.6)) + 20;

            let px = cx;
            let py = cy;

            if (cameraMotion === 'zoom_in') {
              px = cx + Math.cos(angle) * dist;
              py = cy + Math.sin(angle) * dist * 0.6;
            } else if (cameraMotion === 'pan_right') {
              px = ((i * 35 - t * 120) % w + w) % w;
              py = (i * 24) % h;
            } else if (cameraMotion === 'pan_left') {
              px = ((i * 35 + t * 120) % w + w) % w;
              py = (i * 24) % h;
            } else if (cameraMotion === 'orbit' || cameraMotion === 'dolly_zoom') {
              px = cx + Math.cos(angle + t) * (dist * 0.8);
              py = cy + Math.sin(angle + t) * (dist * 0.4);
            } else {
              px = cx + Math.cos(angle) * dist;
              py = cy + Math.sin(angle) * dist;
            }

            const alpha = Math.min(1, Math.max(0.1, (dist / (w * 0.5))));
            ctx.fillStyle = i % 2 === 0 ? `rgba(6, 182, 212, ${alpha})` : `rgba(168, 85, 247, ${alpha})`;
            ctx.beginPath();
            ctx.arc(px, py, (i % 4) + 1.5, 0, Math.PI * 2);
            ctx.fill();

            // Motion vector streak lines
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.3})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px - Math.cos(angle) * 15, py - Math.sin(angle) * 10);
            ctx.stroke();
          }

          // Camera Director HUD Grid
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
          ctx.lineWidth = 1;
          // Rule of thirds
          ctx.beginPath();
          ctx.moveTo(w / 3, 0);
          ctx.lineTo(w / 3, h);
          ctx.moveTo((w * 2) / 3, 0);
          ctx.lineTo((w * 2) / 3, h);
          ctx.moveTo(0, h / 3);
          ctx.lineTo(w, h / 3);
          ctx.moveTo(0, (h * 2) / 3);
          ctx.lineTo(w, (h * 2) / 3);
          ctx.stroke();

          // Center crosshair target
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 22, 0, Math.PI * 2);
          ctx.moveTo(cx - 30, cy);
          ctx.lineTo(cx - 10, cy);
          ctx.moveTo(cx + 10, cy);
          ctx.lineTo(cx + 30, cy);
          ctx.moveTo(cx, cy - 30);
          ctx.lineTo(cx, cy - 10);
          ctx.moveTo(cx, cy + 10);
          ctx.lineTo(cx, cy + 30);
          ctx.stroke();

          // Camera Trajectory Overlay text
          ctx.fillStyle = '#06b6d4';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(`VECTOR: [${cameraMotion.toUpperCase()}] • MOTION STRENGTH: ${motionStrength.toFixed(2)}x`, 16, h - 24);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.fillText(`MODEL: ${selectedModel.toUpperCase()} • RES: ${resolution} • ${fpsVal} FPS • SEED: ${seed}`, 16, h - 10);
        }
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, cameraMotion, motionStrength, selectedModel, resolution, fpsVal, seed]);

  // Run AI Video Generation
  const handleStartGeneration = () => {
    if (!onGenerate) return;

    // Use MagicVideoTask enum values if available, or string literal 'express' as fallback
    // Since types.ts likely has MagicVideoTask.EXPRESS
    const payload = {
        prompt,
        aspectRatio: aspectRatio.replace(':', '_TO_'), // Conversion for backend enum if needed (e.g. SIXTEEN_TO_NINE)
        resolution: resolution === '4k' ? '4k' : resolution === '1080p' ? '1080p' : '720p',
        model: selectedModel.includes('wan') ? 'veo_fast' : 'veo_hq', // Map to available models in geminiService
        motionStrength,
        negativePrompt,
        cameraMotion
    };

    // Normalize aspect ratio for backend
    let mappedAspectRatio = "SIXTEEN_TO_NINE";
    if (aspectRatio === '9:16') mappedAspectRatio = "NINE_TO_SIXTEEN";
    if (aspectRatio === '1:1') mappedAspectRatio = "ONE_TO_ONE";
    if (aspectRatio === '21:9') mappedAspectRatio = "TWENTYONE_TO_NINE";

    onGenerate('express', { 
        ...payload, 
        aspectRatio: mappedAspectRatio 
    });
  };

  // AI Prompt Enhancer
  const handleEnhancePrompt = () => {
    const directorStyles = [
      ', anamorphic 35mm lens, volumetric cinematic lighting, raytraced reflections, photorealistic 8k, cinema 60fps, dynamic atmospheric depth, masterpiece raytraced render.',
      ', large-format 70mm film grain, hyper-detailed textures, breathtaking lighting contrast, photorealistic cinematic movement, award-winning film cinematography.',
      ', dynamic camera motion tracking, TrueArtAvatar 3D Engine 5.5 render, global illumination, fluid particles, breathtaking scale and motion dynamism.',
    ];
    const picked = directorStyles[Math.floor(Math.random() * directorStyles.length)];
    if (!prompt.includes('anamorphic') && !prompt.includes('IMAX')) {
      setPrompt((prev) => prev.trim() + picked);
    }
  };

  const selectedModelObj = SOTA_VIDEO_MODELS.find((m) => m.id === selectedModel) || SOTA_VIDEO_MODELS[0];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#03050c] text-gray-100 overflow-hidden font-sans selection:bg-cyan-500 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-gray-800/80 bg-[#050713] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-2xl z-20">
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
            <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 via-indigo-600 to-purple-600 text-white shadow-lg shadow-cyan-500/30">
              <span className="font-mono text-base font-black tracking-tighter">🎬 DiT</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-cyan-400">
                  TRUEARTAVATAR VIDGEN • CINEMATIC DiT HUB
                </span>
                <span className="px-2 py-0.2 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  DIT-14B • CINEMADIT • OPENFLOW 2.0
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Text-to-Video • Image-to-Video • Camera Trajectories • TrueArtAvatar NodeGraph</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Navigation Shortcuts */}
        <div className="flex items-center gap-2.5">
          {onNavigateToAIVision && (
            <button
              onClick={onNavigateToAIVision}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-emerald-500/60 text-xs font-semibold text-gray-300 hover:text-emerald-300 transition flex items-center gap-1.5"
            >
              <span>👁️</span> TrueArtAvatar VisionCV
            </button>
          )}
          {onNavigateToMoneyPrinter && (
            <button
              onClick={onNavigateToMoneyPrinter}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-teal-500/60 text-xs font-semibold text-gray-300 hover:text-teal-300 transition flex items-center gap-1.5"
            >
              <span>⚡</span> TrueArtAvatar AutoShorts
            </button>
          )}
          {onNavigateToYouTube && (
            <button
              onClick={onNavigateToYouTube}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-red-500/60 text-xs font-semibold text-gray-300 hover:text-red-300 transition flex items-center gap-1.5"
            >
              <span>🔴</span> TrueArtAvatar VidChannel
            </button>
          )}
          {onNavigateToRankChief && (
            <button
              onClick={onNavigateToRankChief}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-blue-500/60 text-xs font-semibold text-gray-300 hover:text-blue-300 transition flex items-center gap-1.5"
            >
              <span>👑</span> TrueArtAvatar SEORank
            </button>
          )}
          {onNavigateToCommandLine && (
            <button
              onClick={onNavigateToCommandLine}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>💻</span> CLI
            </button>
          )}
        </div>
      </header>

      {/* Sub Navigation Tabs */}
      <nav className="bg-[#04060f] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 't2v', label: '🎬 Text-to-Video (T2V)', badge: 'DiT-14B + CinemaDiT' },
            { id: 'i2v', label: '🖼️ Image-to-Video (I2V)', badge: 'Keyframe Morph' },
            { id: 'v2v_vace', label: '✂️ Video Editing & VACE', badge: 'Inpaint/Outpaint' },
            { id: 'camera_control', label: '🎥 Camera Trajectory Director', badge: '3D Flow' },
            { id: 'comfyui_workflows', label: '🧩 NodeGraph & Python', badge: 'Diffusers' },
            { id: 'benchmarks_docker', label: '📊 Model Matrix & Container CLI', badge: 'Flagship 2026' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 text-white shadow-md shadow-cyan-500/25'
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

        <div className="text-[11px] font-mono text-gray-400 hidden lg:block">
          Active Backbone: <span className="text-cyan-400 font-bold">{selectedModelObj.name}</span>
        </div>
      </nav>

      {/* Main Workspace Body */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: TEXT-TO-VIDEO (T2V) & MAIN GENERATOR */}
        {/* ============================================================ */}
        {activeTab === 't2v' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* SOTA Model Selection Quick Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {SOTA_VIDEO_MODELS.map((model) => (
                <button
                  key={model.id}
                  onClick={() => setSelectedModel(model.id)}
                  className={`p-3.5 rounded-2xl border text-left transition relative overflow-hidden flex flex-col justify-between ${
                    selectedModel === model.id
                      ? 'bg-gradient-to-b from-cyan-950/60 to-gray-900 border-cyan-500 shadow-lg shadow-cyan-500/20'
                      : 'bg-gray-900/60 border-gray-800/80 hover:border-gray-700 hover:bg-gray-800/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-bold text-cyan-400 uppercase font-mono">{model.badge}</span>
                      <span className="text-[10px] text-yellow-300 font-bold">{model.stars}</span>
                    </div>
                    <div className="text-xs font-bold text-white">{model.name}</div>
                    <div className="text-[10px] text-gray-400 font-mono mt-0.5">{model.architecture}</div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-800 flex items-center justify-between text-[10px] font-mono text-gray-500">
                    <span>VRAM: {model.vram.split('–')[0]}</span>
                    <span className="text-cyan-400 font-bold">{model.maxRes}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Core Two-Column Generation Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Prompting & Hyperparameters (7 Cols) */}
              <div className="lg:col-span-7 space-y-5">
                {/* Prompt Box with AI Enhancer */}
                <div className="p-5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span>✨</span> Cinematic Video Generation Prompt
                    </label>
                    <button
                      onClick={handleEnhancePrompt}
                      className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-[10px] font-bold text-white transition flex items-center gap-1 shadow-md"
                    >
                      <span>⚡</span> AI Director Enhance
                    </button>
                  </div>

                  <textarea
                    rows={4}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe scene motion, subjects, camera movement, environment, lighting, and cinematic optics..."
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3.5 text-xs text-gray-100 font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition leading-relaxed"
                  />

                  {/* Preset Quick Chips */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold text-gray-400 uppercase font-mono">Trending SOTA Presets:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {PROMPT_PRESETS.map((p, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setPrompt(p.prompt);
                            setCameraMotion(p.camera as any);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-gray-800/80 hover:bg-cyan-950 hover:text-cyan-300 border border-gray-700/80 text-[11px] text-gray-300 transition"
                        >
                          {p.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Negative Prompt */}
                  <div className="pt-2 border-t border-gray-800/80">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                      Negative Guardrails Prompt
                    </label>
                    <input
                      type="text"
                      value={negativePrompt}
                      onChange={(e) => setNegativePrompt(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-gray-400 font-mono focus:outline-none focus:border-gray-700"
                    />
                  </div>
                </div>

                {/* Aspect Ratio, Duration & Resolution Settings */}
                <div className="p-5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Aspect Ratio</label>
                      <div className="grid grid-cols-2 gap-1">
                        {[
                          { id: '16:9', label: '16:9 (Landscape)' },
                          { id: '9:16', label: '9:16 (Shorts/Reel)' },
                          { id: '1:1', label: '1:1 (Square)' },
                          { id: '21:9', label: '21:9 (Cinemascope)' },
                        ].map((r) => (
                          <button
                            key={r.id}
                            onClick={() => setAspectRatio(r.id as any)}
                            className={`p-1.5 rounded-lg text-[10px] font-bold border transition text-center ${
                              aspectRatio === r.id
                                ? 'bg-cyan-600 text-white border-cyan-500'
                                : 'bg-gray-950 text-gray-400 border-gray-800 hover:bg-gray-800'
                            }`}
                          >
                            {r.id}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Resolution</label>
                      <select
                        value={resolution}
                        onChange={(e) => setResolution(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option value="720p">720p HD (1280x720)</option>
                        <option value="1080p">1080p Full HD (1920x1080)</option>
                        <option value="4k">4K Ultra HD (3840x2160)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Duration: <span className="text-cyan-400">{durationSecs}s</span>
                      </label>
                      <input
                        type="range"
                        min={3}
                        max={16}
                        step={1}
                        value={durationSecs}
                        onChange={(e) => setDurationSecs(Number(e.target.value))}
                        className="w-full accent-cyan-500 cursor-pointer mt-2"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        FPS: <span className="text-cyan-400">{fpsVal} FPS</span>
                      </label>
                      <div className="flex gap-1 mt-1">
                        {[24, 30, 60].map((f) => (
                          <button
                            key={f}
                            onClick={() => setFpsVal(f)}
                            className={`flex-1 py-1 rounded-lg text-[10px] font-bold border transition ${
                              fpsVal === f
                                ? 'bg-cyan-600 text-white border-cyan-500'
                                : 'bg-gray-950 text-gray-400 border-gray-800 hover:bg-gray-800'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Advanced Camera Motion & Flow Matching Controls */}
                  <div className="pt-3 border-t border-gray-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Camera Motion Vector
                      </label>
                      <select
                        value={cameraMotion}
                        onChange={(e) => setCameraMotion(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option value="zoom_in">🔍 Zoom In (Push In)</option>
                        <option value="zoom_out">🔍 Zoom Out (Pull Out)</option>
                        <option value="pan_left">⬅️ Pan Left (Glide)</option>
                        <option value="pan_right">➡️ Pan Right (Glide)</option>
                        <option value="tilt_up">⬆️ Tilt Up (Crane)</option>
                        <option value="tilt_down">⬇️ Tilt Down</option>
                        <option value="orbit">🔄 360° Orbit Arc</option>
                        <option value="dolly_zoom">🌀 Vertigo Dolly Zoom</option>
                        <option value="static">🔒 Locked Static Cam</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Motion Dynamics ({motionStrength.toFixed(2)}x)
                      </label>
                      <input
                        type="range"
                        min={0.2}
                        max={2.0}
                        step={0.05}
                        value={motionStrength}
                        onChange={(e) => setMotionStrength(Number(e.target.value))}
                        className="w-full accent-cyan-500 cursor-pointer mt-1"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        GPU Quantization Mode
                      </label>
                      <select
                        value={quantization}
                        onChange={(e) => setQuantization(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option value="fp8">FP8 (8.5 GB VRAM - CloudGPU Compact)</option>
                        <option value="nf4">NF4 Quantized (6 GB VRAM)</option>
                        <option value="bf16">BF16 Full Precision (24 GB VRAM)</option>
                        <option value="int4">GGUF INT4 (Ultra Fast)</option>
                      </select>
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="pt-2 border-t border-gray-800/80 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rifeInterpolation}
                        onChange={(e) => setRifeInterpolation(e.target.checked)}
                        className="rounded bg-gray-950 border-gray-800 text-cyan-500 focus:ring-0"
                      />
                      <span className="text-gray-300">RIFE 60fps Motion Smoothing</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={superResolution4k}
                        onChange={(e) => setSuperResolution4k(e.target.checked)}
                        className="rounded bg-gray-950 border-gray-800 text-cyan-500 focus:ring-0"
                      />
                      <span className="text-gray-300">Real-ESRGAN 4K Super-Resolution</span>
                    </label>

                    <div className="text-gray-400">
                      Seed: <span className="text-white font-bold">{seed}</span>
                    </div>
                  </div>
                </div>

                {/* Generate Action Button */}
                <button
                  onClick={handleStartGeneration}
                  disabled={isSending || isGenerating}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 text-white font-black text-sm uppercase tracking-wider shadow-xl shadow-cyan-500/25 hover:scale-[1.01] active:scale-[0.99] transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSending ? (
                    <>
                      <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Transmitting to GPU Cluster...</span>
                    </>
                  ) : (
                    <>
                      <span>⚡</span>
                      <span>GENERATE SOTA AI VIDEO ({selectedModelObj.name})</span>
                    </>
                  )}
                </button>
              </div>

              {/* Right Column: Live Cinematic Viewport & Rendered Library (5 Cols) */}
              <div className="lg:col-span-5 space-y-5">
                {/* Viewport Canvas & HUD */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                      <span>👁️</span> 3D Camera Path & Vector Telemetry
                    </span>
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="px-2 py-0.5 rounded bg-gray-800 hover:bg-gray-700 text-[10px] text-gray-300"
                    >
                      {isPlaying ? 'Pause HUD' : 'Play HUD'}
                    </button>
                  </div>

                  <div className="relative rounded-3xl bg-black border-2 border-cyan-500/40 overflow-hidden shadow-2xl">
                    <canvas
                      ref={canvasRef}
                      width={640}
                      height={360}
                      className="w-full aspect-[16/9] object-contain block bg-[#03050c]"
                    />

                    {/* Overlay Tag */}
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-cyan-500/30 text-[10px] font-mono text-cyan-300">
                      ● FLOW MATCHING LATENT SPACE
                    </div>

                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-gray-300">
                      {resolution} • {durationSecs}s • {aspectRatio}
                    </div>
                  </div>
                </div>

                {/* Rendered Clips Reel */}
                <div className="p-4 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span>🎞️</span> Generated Video Gallery ({renderedClips.length})
                    </h3>
                    <span className="text-[10px] font-mono text-cyan-400">MP4 Master Ready</span>
                  </div>

                  <div className="space-y-2.5 max-h-72 overflow-y-auto scrollbar-none">
                    {renderedClips.map((clip) => (
                      <div
                        key={clip.id}
                        className="p-2.5 rounded-xl bg-gray-950 border border-gray-800/90 flex items-center justify-between gap-3 hover:border-cyan-500/50 transition"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="w-16 h-10 rounded-lg bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 font-mono text-[10px]">
                            ▶ {clip.duration}s
                          </div>
                          <div className="overflow-hidden">
                            <div className="text-xs font-bold text-white truncate">{clip.title}</div>
                            <div className="text-[10px] text-gray-400 font-mono flex items-center gap-2">
                              <span>{clip.model}</span>
                              <span>•</span>
                              <span className="text-cyan-400">{clip.time}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={clip.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-[10px] font-bold text-white transition"
                          >
                            ⬇ Download
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: IMAGE-TO-VIDEO (I2V) */}
        {/* ============================================================ */}
        {activeTab === 'i2v' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-5 rounded-3xl bg-gradient-to-r from-cyan-950/40 via-blue-950/30 to-purple-950/40 border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                    I2V PIPELINE FLAGSHIP
                  </span>
                  <span className="text-xs text-gray-400">TrueArtAvatar DiT-I2V & CinemaDiT-I2V</span>
                </div>
                <h2 className="text-lg font-black text-white mt-1">
                  Image-to-Video Synthesis & First-Frame Keyframing
                </h2>
                <p className="text-xs text-gray-300 mt-0.5 max-w-2xl">
                  Animate static photographs, digital artwork, TrueArtAvatar renders, or product images into high-motion cinematic video with zero identity loss.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Image Upload & Keyframe Selector (6 Cols) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-3">
                  <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                    Starting Keyframe Image (First Frame)
                  </label>

                  <div className="aspect-[16/9] rounded-2xl bg-black border-2 border-dashed border-gray-700 overflow-hidden relative group flex items-center justify-center">
                    {i2vImage ? (
                      <img src={i2vImage} alt="First Frame" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center p-6 text-gray-400">
                        <span className="text-3xl block mb-2">📸</span>
                        <span className="text-xs font-bold">Drag & drop or upload starting image</span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                      <button
                        onClick={() =>
                          setI2vImage('https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80')
                        }
                        className="px-3 py-1.5 rounded-xl bg-cyan-600 text-white text-xs font-bold shadow-lg"
                      >
                        Sample Oil Painting
                      </button>
                      <button
                        onClick={() =>
                          setI2vImage('https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80')
                        }
                        className="px-3 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-bold shadow-lg"
                      >
                        Sample Nature Aurora
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Motion Amplitude (Bucket)
                      </label>
                      <input
                        type="range"
                        min={10}
                        max={255}
                        defaultValue={127}
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Subject Identity Weight
                      </label>
                      <input
                        type="range"
                        min={0.1}
                        max={1.0}
                        step={0.05}
                        defaultValue={0.85}
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Motion Prompt & I2V Execution (6 Cols) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-4">
                  <div>
                    <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider block mb-1.5">
                      Motion Guidance Prompt
                    </label>
                    <textarea
                      rows={3}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Specify how the scene should move, wind blowing, character smiling, dynamic camera..."
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">I2V Backbone</label>
                      <select
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option value="wan2.1-14b">TrueArtAvatar DiT-I2V (14B High Dynamics)</option>
                        <option value="hunyuan-video">TrueArtAvatar CinemaDiT-I2V (13B Flagship)</option>
                        <option value="cogvideox-5b">TrueArtAvatar DenseMotion-5B-I2V</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        End Frame (Optional Morph)
                      </label>
                      <button
                        onClick={() =>
                          setEndFrameImage(
                            endFrameImage ? null : 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80'
                          )
                        }
                        className={`w-full py-2 rounded-xl text-xs font-bold border transition ${
                          endFrameImage
                            ? 'bg-purple-950 text-purple-300 border-purple-600'
                            : 'bg-gray-950 text-gray-400 border-gray-800 hover:bg-gray-800'
                        }`}
                      >
                        {endFrameImage ? '✓ End Frame Added' : '+ Add End Frame Morph'}
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleStartGeneration}
                    disabled={isGenerating}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 hover:scale-[1.01] transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isGenerating ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        <span>Rendering I2V Video ({genProgress}%)...</span>
                      </>
                    ) : (
                      <>
                        <span>⚡</span>
                        <span>ANIMATE IMAGE WITH TRUEARTAVATAR I2V</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: VIDEO EDITING & VACE (VIDEO AUTO-CREATION & EDITING) */}
        {/* ============================================================ */}
        {activeTab === 'v2v_vace' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-5 rounded-3xl bg-gradient-to-r from-purple-950/40 via-pink-950/30 to-indigo-950/40 border border-purple-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-mono font-bold">
                    TRUEARTAVATAR VACE & CUSTOMID
                  </span>
                  <span className="text-xs text-gray-400">Video Inpainting, Outpainting & Style Transformation</span>
                </div>
                <h2 className="text-lg font-black text-white mt-1">
                  Video Creation & Editing (VACE) Pipeline
                </h2>
                <p className="text-xs text-gray-300 mt-0.5 max-w-2xl">
                  Precise spatial-temporal video editing: replace objects in motion, expand canvas boundaries (Outpainting), and apply neural style transfers across all video frames with temporal consistency.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-3">
                <div className="text-xs font-bold text-cyan-400 uppercase">🖌️ Video Inpainting / Object Swap</div>
                <p className="text-xs text-gray-300">
                  Mask any bounding box or moving character in your clip to substitute with a new prompt subject while preserving lighting and shadows.
                </p>
                <button className="w-full py-2 rounded-xl bg-gray-800 hover:bg-cyan-950 text-cyan-300 border border-gray-700 text-xs font-bold">
                  Open Inpainting Canvas
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-3">
                <div className="text-xs font-bold text-purple-400 uppercase">📐 Spatial Video Outpainting</div>
                <p className="text-xs text-gray-300">
                  Expand a vertical 9:16 smartphone video into a wide 16:9 cinematic landscape using 4D Flow Matching extrapolation.
                </p>
                <button className="w-full py-2 rounded-xl bg-gray-800 hover:bg-purple-950 text-purple-300 border border-gray-700 text-xs font-bold">
                  Launch Outpainting Tool
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-3">
                <div className="text-xs font-bold text-pink-400 uppercase">🎨 Neural Video Style Transfer</div>
                <p className="text-xs text-gray-300">
                  Transform live-action footage into Anime Sakuga, Cyberpunk, 3D Sculpt Animation, or Stop-Motion Claymation with zero frame flicker.
                </p>
                <button className="w-full py-2 rounded-xl bg-gray-800 hover:bg-pink-950 text-pink-300 border border-gray-700 text-xs font-bold">
                  Select Style LoRA
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: CAMERA TRAJECTORY DIRECTOR */}
        {/* ============================================================ */}
        {activeTab === 'camera_control' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span>🎥</span> TrueArtAvatar OpenFlow & DiT Dynamic Camera Motion Matrix
              </h3>
              <p className="text-xs text-gray-300">
                Precision spatial-temporal camera trajectories simulate professional cinema gear (3-Axis Gimbals, Techno-Cranes, FPV Drones, and Dolly Tracks).
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'zoom_in', title: 'Push-In (Zoom In)', desc: 'Accelerates towards subject', icon: '🔍' },
                  { id: 'zoom_out', title: 'Pull-Out (Zoom Out)', desc: 'Reveals surrounding world', icon: '🔎' },
                  { id: 'pan_left', title: 'Pan Left Glide', desc: 'Horizontal motion leftward', icon: '⬅️' },
                  { id: 'pan_right', title: 'Pan Right Glide', desc: 'Horizontal motion rightward', icon: '➡️' },
                  { id: 'tilt_up', title: 'Crane Up / Tilt Up', desc: 'Ascending high-angle reveal', icon: '⬆️' },
                  { id: 'tilt_down', title: 'Crane Down', desc: 'Descending ground overview', icon: '⬇️' },
                  { id: 'orbit', title: '360° Orbit Arc', desc: '360° bullet-time rotation', icon: '🔄' },
                  { id: 'dolly_zoom', title: 'Vertigo Dolly Zoom', desc: 'Simultaneous zoom & Dolly', icon: '🌀' },
                ].map((cam) => (
                  <button
                    key={cam.id}
                    onClick={() => setCameraMotion(cam.id as any)}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      cameraMotion === cam.id
                        ? 'bg-cyan-950/80 border-cyan-500 shadow-md shadow-cyan-500/20 text-white'
                        : 'bg-gray-950 border-gray-800 text-gray-400 hover:bg-gray-800'
                    }`}
                  >
                    <div className="text-lg mb-1">{cam.icon}</div>
                    <div className="text-xs font-bold text-white">{cam.title}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{cam.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: COMFYUI WORKFLOWS & PYTHON DIFFUSERS CODE */}
        {/* ============================================================ */}
        {activeTab === 'comfyui_workflows' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <span>🧩</span> TrueArtAvatar Python Diffusers & NodeGraph Workflow
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Ready-to-execute Python scripts for TrueArtAvatar CloudGPU clusters or NodeGraph drag-and-drop JSON workflows.
                  </p>
                </div>

                <button
                  onClick={() =>
                    handleCopy(
                      `# TrueArtAvatar DiT Text-to-Video Pipeline
import torch
from trueartavatar_diffusers import TrueArtDiTPipeline, export_to_video

# 1. Load TrueArtAvatar DiT-14B Model with FP8 Quantization
model_id = "TrueArtAvatar/DiT-14B-T2V"
pipe = TrueArtDiTPipeline.from_pretrained(
    model_id, 
    torch_dtype=torch.bfloat16
).to("cuda")

# Enable memory optimizations
pipe.enable_model_cpu_offload()

# 2. Run Inference
prompt = "${prompt.replace(/"/g, '\\"')}"
negative_prompt = "${negativePrompt.replace(/"/g, '\\"')}"

video_frames = pipe(
    prompt=prompt,
    negative_prompt=negative_prompt,
    height=720,
    width=1280,
    num_frames=81,  # ~5 seconds @ 16fps
    guidance_scale=6.5,
    num_inference_steps=35,
    generator=torch.Generator("cuda").manual_seed(${seed}),
).frames[0]

# 3. Export to High-Def MP4
export_to_video(video_frames, "trueartavatar_dit_master.mp4", fps=16)
print("Video Generation Complete: trueartavatar_dit_master.mp4")`,
                      'python_script'
                    )
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white transition flex items-center gap-1.5"
                >
                  <span>{copiedCode === 'python_script' ? '✓ Copied Script!' : '📋 Copy Python Code'}</span>
                </button>
              </div>

              <div className="rounded-2xl bg-black border border-gray-800 p-4 font-mono text-xs text-cyan-300 overflow-x-auto">
                <pre>{`# TrueArtAvatar DiT Text-to-Video Pipeline
import torch
from trueartavatar_diffusers import TrueArtDiTPipeline, export_to_video

# 1. Load TrueArtAvatar DiT-14B Model with FP8 Quantization
model_id = "TrueArtAvatar/DiT-14B-T2V"
pipe = TrueArtDiTPipeline.from_pretrained(
    model_id, 
    torch_dtype=torch.bfloat16
).to("cuda")

# Enable memory optimizations
pipe.enable_model_cpu_offload()

# 2. Run Inference
prompt = "${prompt.slice(0, 80)}..."
negative_prompt = "${negativePrompt.slice(0, 40)}..."

video_frames = pipe(
    prompt=prompt,
    negative_prompt=negative_prompt,
    height=720,
    width=1280,
    num_frames=81,  # ~5 seconds @ 16fps
    guidance_scale=6.5,
    num_inference_steps=35,
    generator=torch.Generator("cuda").manual_seed(${seed}),
).frames[0]

# 3. Export to High-Def MP4
export_to_video(video_frames, "trueartavatar_dit_master.mp4", fps=16)
print("Video Generation Complete: trueartavatar_dit_master.mp4")`}</pre>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 6: BENCHMARKS & DOCKER CLI ENGINE */}
        {/* ============================================================ */}
        {activeTab === 'benchmarks_docker' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span>📊</span> 2026 TrueArtAvatar Video Model Benchmark Matrix
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-gray-950 text-gray-400 border-b border-gray-800">
                    <tr>
                      <th className="p-3">Model</th>
                      <th className="p-3">Module Registry</th>
                      <th className="p-3">Stars</th>
                      <th className="p-3">Architecture</th>
                      <th className="p-3">VRAM (Min)</th>
                      <th className="p-3">Max Res</th>
                      <th className="p-3">Inference Speed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/80">
                    {SOTA_VIDEO_MODELS.map((m) => (
                      <tr key={m.id} className="hover:bg-gray-800/40">
                        <td className="p-3 font-bold text-white">{m.name}</td>
                        <td className="p-3 text-cyan-400">{m.repo}</td>
                        <td className="p-3 text-yellow-300 font-bold">{m.stars}</td>
                        <td className="p-3 text-gray-300">{m.architecture}</td>
                        <td className="p-3 text-emerald-400 font-bold">{m.vram}</td>
                        <td className="p-3 text-purple-300 font-bold">{m.maxRes}</td>
                        <td className="p-3 text-gray-300">
                          {m.id.includes('ltx') ? '⚡ Sub-2s' : m.id.includes('wan') ? '🚀 ~22s (CloudGPU Pro)' : '🎬 ~45s (Cluster Node)'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Container One-Liner */}
              <div className="pt-3 border-t border-gray-800 space-y-2">
                <div className="text-xs font-bold text-gray-300 uppercase">🐳 1-Line Container Launch Command:</div>
                <div className="p-3 rounded-xl bg-black border border-gray-800 font-mono text-xs text-emerald-400 flex items-center justify-between gap-2">
                  <code>docker run --gpus all -p 7860:7860 -v ./weights:/models trueartavatar/dit-video:latest</code>
                  <button
                    onClick={() =>
                      handleCopy(
                        'docker run --gpus all -p 7860:7860 -v ./weights:/models trueartavatar/dit-video:latest',
                        'docker_cmd'
                      )
                    }
                    className="px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-[10px] text-white shrink-0"
                  >
                    {copiedCode === 'docker_cmd' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default LatestAIVideoGeneratorStudio;
