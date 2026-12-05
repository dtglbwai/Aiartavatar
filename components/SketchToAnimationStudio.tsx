import React, { useState, useRef, useEffect } from 'react';
import { ChatMode } from '../types';

interface SketchToAnimationStudioProps {
  onBack?: () => void;
  onNavigateToAIVideo?: () => void;
  onNavigateToMoneyPrinter?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToRankChief?: () => void;
}

type StudioTab = 'sketch_animator' | 'four_pillars' | 'pipeline_simulator' | 'neural_node_graph' | 'infographic_poster';

interface PresetSketch {
  id: string;
  name: string;
  emoji: string;
  sketchSvg: string;
  animatedTitle: string;
  prompt: string;
  style: string;
  description: string;
  colorGrad: string;
  videoUrl: string;
  particles: string[];
}

const PRESET_SKETCHES: PresetSketch[] = [
  {
    id: 'paper-plane',
    name: 'Paper Airplane',
    emoji: '✈️',
    sketchSvg: 'M 10 90 L 90 50 L 10 10 L 35 50 Z M 35 50 L 90 50',
    animatedTitle: 'Holographic Origami Jet in Cloudscape',
    prompt: 'A sleek folded paper airplane transformed into a glowing aerodynamic holographic 3D jet soaring through fluffy volumetric sunset clouds, golden sunlight beams, blue electric aura contrails, 60fps fluid flight dynamics.',
    style: '3D TrueArtAvatar Sculpt & Holographic Sci-Fi',
    description: 'Transform a minimalist 4-line paper plane doodle into an animated soaring cinematic jet with atmospheric clouds and particle contrails.',
    colorGrad: 'from-blue-500 via-indigo-500 to-cyan-400',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-flying-through-a-starry-galaxy-and-nebula-41564-large.mp4',
    particles: ['✨ Clouds', '⚡ Blue Sparkles', '🌅 Sunrays', '💨 Wind Streams'],
  },
  {
    id: 'flower',
    name: 'Blooming Flower',
    emoji: '🌸',
    sketchSvg: 'M 50 50 C 40 20 60 20 50 50 C 20 40 20 60 50 50 C 40 80 60 80 50 50 C 80 40 80 60 50 50 M 50 50 L 50 95 M 50 75 C 65 65 75 75 50 85',
    animatedTitle: 'Bioluminescent Dew-Drop Peony in Bloom',
    prompt: 'Time-lapse animation of a hand-drawn flower sketch blooming into a hyper-detailed 3D pink and magenta peony, glistening morning dew drops rolling off petals, soft gentle breeze, glowing pollen dust floating in ambient light.',
    style: 'Botanical 3D Realism & Macro Cinema',
    description: 'Turn a simple 5-petal flower sketch into a living, breathing time-lapse blooming animation with translucent petals and ambient lighting.',
    colorGrad: 'from-pink-500 via-rose-500 to-amber-300',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-cyberpunk-neon-city-in-the-rain-41221-large.mp4',
    particles: ['🌺 Petal Float', '💧 Morning Dew', '✨ Pollen Glow', '🍃 Leaf Sway'],
  },
  {
    id: 'lightbulb',
    name: 'Glowing Lightbulb',
    emoji: '💡',
    sketchSvg: 'M 35 40 C 35 20 65 20 65 40 C 65 55 58 60 58 70 L 42 70 C 42 60 35 55 35 40 Z M 42 75 L 58 75 M 45 80 L 55 80',
    animatedTitle: 'Radiant Filament of Creative Inspiration',
    prompt: 'A hand-drawn incandescent lightbulb bursting with golden energy, incandescent filament glowing fiercely with swirling plasma sparks, glowing idea orbs radiating outward, high dynamic range cinematic lighting.',
    style: 'Electric Energy & Concept VFX',
    description: 'Transform an outline bulb into a radiant energy core with electric sparks, incandescent plasma, and glowing idea particles.',
    colorGrad: 'from-amber-400 via-yellow-500 to-orange-500',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hands-holding-a-small-lightbulb-42352-large.mp4',
    particles: ['⚡ Spark Arc', '🌟 Idea Filament', '💡 Warm Glow', '💥 Flash Burst'],
  },
  {
    id: 'fish',
    name: 'Swimming Koi Fish',
    emoji: '🐠',
    sketchSvg: 'M 15 50 C 30 30 70 30 85 50 C 70 70 30 70 15 50 Z M 85 50 L 98 35 L 90 50 L 98 65 Z M 40 38 C 45 42 45 48 40 52',
    animatedTitle: 'Golden Swimming Koi & Crystal Splash',
    prompt: 'A minimalist fish sketch rendered into a vibrant 3D golden koi fish gracefully swimming in crystalline azure water, fluid ripple reflections, splashing water droplets, sun-dappled pond floor, Painterly Watercolor Studio inspired vivid colors.',
    style: 'Fluid 3D Animation & Liquid VFX',
    description: 'Breathe aquatic life into a fish outline with fluid fin physics, light caustics, and animated splashing water droplets.',
    colorGrad: 'from-orange-500 via-amber-500 to-cyan-400',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-underwater-view-of-corals-and-fish-41484-large.mp4',
    particles: ['💦 Water Splash', '🫧 Air Bubbles', '✨ Sunlight Caustics', '🌊 Ripple Waves'],
  },
  {
    id: 'tree',
    name: 'Ancient Tree of Life',
    emoji: '🌳',
    sketchSvg: 'M 45 95 L 45 55 C 30 55 20 40 25 25 C 35 15 65 15 75 25 C 80 40 70 55 55 55 L 55 95 Z',
    animatedTitle: 'Mythical Redwood with Swaying Foliage',
    prompt: 'An ancient massive mythical tree of life, emerald leaves gently rustling in the wind, glowing bioluminescent moss along the bark, sun rays piercing through the forest canopy, cinematic anime atmosphere, 60fps fluid animation.',
    style: 'Epic Fantasy Cinema & Nature VFX',
    description: 'Morph a simple tree trunk and crown sketch into a lush, towering ancient forest giant with rustling emerald leaves and sunbeams.',
    colorGrad: 'from-emerald-500 via-teal-500 to-lime-400',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-sun-rays-in-the-forest-41584-large.mp4',
    particles: ['🍃 Swaying Leaves', '☀️ Sun Rays', '✨ Forest Mist', '🌿 Floating Spores'],
  },
];

const ANIMATION_STYLES = [
  { id: 'pixar_3d', name: '3D Sculpt Animation', badge: 'Popular', icon: '🎨' },
  { id: 'anime_sakuga', name: 'Anime Sakuga (Dynamic Action)', badge: 'Epic Action', icon: '⚡' },
  { id: 'bioluminescent_neon', name: 'Bioluminescent Neon Glow', badge: 'Sci-Fi', icon: '🔮' },
  { id: 'photorealistic_cinema', name: 'Photorealistic 4K Cinema', badge: 'Ultra Real', icon: '🎬' },
  { id: 'claymation_3d', name: 'Claymation & Stop Motion', badge: 'Stylized', icon: '🧸' },
  { id: 'ghibli_watercolor', name: 'Painterly Watercolor Studio', badge: 'Poetic', icon: '🍃' },
  { id: 'cyberpunk_hologram', name: 'Cyberpunk Hologram VFX', badge: 'Futuristic', icon: '🌆' },
];

export const SketchToAnimationStudio: React.FC<SketchToAnimationStudioProps> = ({
  onBack,
  onNavigateToAIVideo,
  onNavigateToMoneyPrinter,
  onNavigateToYouTube,
  onNavigateToRankChief,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('sketch_animator');

  // Interactive Drawing Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#06b6d4');
  const [brushSize, setBrushSize] = useState(4);
  const [selectedPreset, setSelectedPreset] = useState<PresetSketch>(PRESET_SKETCHES[0]);
  const [selectedStyle, setSelectedStyle] = useState<string>('pixar_3d');
  const [promptText, setPromptText] = useState(PRESET_SKETCHES[0].prompt);
  const [motionIntensity, setMotionIntensity] = useState<number>(1.2);
  const [fpsSetting, setFpsSetting] = useState<number>(60);
  const [durationSec, setDurationSec] = useState<number>(5);

  // Animation Comparison Slider (0 to 100)
  const [morphSliderVal, setMorphSliderVal] = useState<number>(60);
  const [isAnimatingMorph, setIsAnimatingMorph] = useState<boolean>(false);
  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [renderStage, setRenderStage] = useState<string>('Ready');

  // Mindmap Node state
  const [activeNode, setActiveNode] = useState<string>('ai_brain');
  const [posterStatus, setPosterStatus] = useState<string | null>(null);

  // Drawing functions
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0a0d1d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  // Load Preset Vector onto Canvas
  const loadPresetToCanvas = (preset: PresetSketch) => {
    setSelectedPreset(preset);
    setPromptText(preset.prompt);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset background
    ctx.fillStyle = '#070a18';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw stylized sketch representation
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const p = new Path2D(preset.sketchSvg);
    ctx.save();
    // Scale and center path
    ctx.scale(canvas.width / 110, canvas.height / 110);
    ctx.translate(5, 5);
    ctx.stroke(p);
    ctx.restore();
  };

  // Initialize Canvas with initial preset
  useEffect(() => {
    loadPresetToCanvas(PRESET_SKETCHES[0]);
  }, []);

  // Trigger AI Sketch to Animation Morph
  const handleGenerateAnimation = () => {
    setIsAnimatingMorph(true);
    setRenderProgress(10);
    setRenderStage('Analyzing Stroke Vectors & Latent Contours...');

    setTimeout(() => {
      setRenderProgress(35);
      setRenderStage('Extracting 3D Depth Map & Edge Trajectories...');
      setTimeout(() => {
        setRenderProgress(70);
        setRenderStage('Generating 4D DiT Neural Diffusion Frames (60fps)...');
        setTimeout(() => {
          setRenderProgress(92);
          setRenderStage('Applying Real-time Particle Lighting & Volumetric Shaders...');
          setTimeout(() => {
            setRenderProgress(100);
            setRenderStage('Animation Ready! Objects have come alive!');
            setIsAnimatingMorph(false);
            setMorphSliderVal(100);
          }, 600);
        }, 700);
      }, 600);
    }, 600);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#030614] text-gray-100 overflow-hidden font-sans selection:bg-cyan-500 selection:text-white">
      {/* Top Header with Poster Style Branding */}
      <header className="border-b border-gray-800/80 bg-[#05081b] px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-2xl z-20">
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

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 text-white shadow-lg shadow-indigo-500/30 ring-1 ring-white/20">
              <span className="font-mono text-base font-black tracking-tighter">🎨 TA-SX</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-black tracking-wider uppercase bg-gradient-to-r from-cyan-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                  TRUEARTAVATAR SKETCHANIM • ARTISTIC DRAWING & SKETCH-TO-ANIMATION
                </span>
                <span className="px-2 py-0.2 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  OBJECTS COME ALIVE THE MOMENT THEY'RE DRAWN
                </span>
              </div>
              <h1 className="text-sm font-black text-white flex items-center gap-2">
                <span>How AI Turns Simple Ideas Into Stunning Animation</span>
              </h1>
            </div>
          </div>
        </div>

        {/* Global Navigation Hub Links */}
        <div className="flex items-center gap-2">
          {onNavigateToAIVideo && (
            <button
              onClick={onNavigateToAIVideo}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>🎬</span> TrueArtAvatar VidGen
            </button>
          )}
          {onNavigateToMoneyPrinter && (
            <button
              onClick={onNavigateToMoneyPrinter}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-emerald-500/60 text-xs font-semibold text-gray-300 hover:text-emerald-300 transition flex items-center gap-1.5"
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
        </div>
      </header>

      {/* Method Navigation Tabs (Matching the 4 Key Infographic Sections) */}
      <nav className="bg-[#040718] border-b border-gray-800 px-6 py-2 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-2">
          {[
            { id: 'sketch_animator', label: '1️⃣ From Sketch to Animation', badge: 'Live Canvas' },
            { id: 'four_pillars', label: '2️⃣ Why It Matters (4 Pillars)', badge: 'Speed & Story' },
            { id: 'pipeline_simulator', label: '3️⃣ Animation Is Accessible', badge: 'End-to-End' },
            { id: 'neural_node_graph', label: '4️⃣ AI Expands Possibilities', badge: 'Mindmap Node' },
            { id: 'infographic_poster', label: '🖼️ Poster & Social Card View', badge: 'TrueArtAvatar SketchAnim' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as StudioTab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-md shadow-indigo-500/30 ring-1 ring-white/20'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-extrabold uppercase">
                {tab.badge}
              </span>
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-cyan-400 hidden lg:flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>Latent DiT Real-time Neural Engine</span>
        </div>
      </nav>

      {/* Main Workspace Area */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: FROM SKETCH TO ANIMATION (INTERACTIVE CANVAS & MORPH) */}
        {/* ============================================================ */}
        {activeTab === 'sketch_animator' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Top Infographic Callout Banner */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-purple-950/50 via-indigo-950/40 to-cyan-950/40 border border-purple-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-mono font-bold">
                    STEP 1 • DRAW & ANIMATE
                  </span>
                  <span className="text-xs text-gray-400">Rapid prototyping replaces hours of manual experimentation</span>
                </div>
                <h2 className="text-xl font-black text-white mt-1">
                  Objects Come Alive the Moment They're Drawn ✏️ ➔ 🎬
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-3xl leading-relaxed">
                  Draw any concept on the canvas or pick a classic preset below. Our neural generative pipeline detects your line strokes and automatically renders full 3D lighting, physics, particle VFX, and 60fps cinematic animation.
                </p>
              </div>

              {/* Quick Action Button */}
              <button
                onClick={handleGenerateAnimation}
                disabled={isAnimatingMorph}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 hover:scale-105 active:scale-95 transition disabled:opacity-50 flex items-center gap-2 shrink-0"
              >
                {isAnimatingMorph ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>{renderProgress}% AI Rendering</span>
                  </>
                ) : (
                  <>
                    <span>✨</span>
                    <span>Animate My Drawing Now</span>
                  </>
                )}
              </button>
            </div>

            {/* Preset Sketches Selector (Matching the 5 Infographic Rows) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-300 uppercase tracking-wider font-mono">
                  Iconic Drawing Transformations (TrueArtAvatar SketchAnim Chart):
                </span>
                <span className="text-[10px] text-cyan-400 font-mono">Click to Load Vector</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {PRESET_SKETCHES.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => loadPresetToCanvas(preset)}
                    className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between relative overflow-hidden ${
                      selectedPreset.id === preset.id
                        ? 'bg-gradient-to-b from-indigo-950/80 to-gray-900 border-cyan-400 shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/50'
                        : 'bg-gray-900/60 border-gray-800 hover:border-gray-700 hover:bg-gray-800/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-2xl">{preset.emoji}</span>
                        <span className="text-[10px] font-bold text-cyan-300 uppercase font-mono">Preset</span>
                      </div>
                      <div className="text-xs font-bold text-white">{preset.name}</div>
                      <div className="text-[10px] text-gray-400 line-clamp-2 mt-1 leading-snug">
                        {preset.animatedTitle}
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-gray-800 flex items-center justify-between text-[10px] font-mono text-cyan-400">
                      <span>Live Morph ➔</span>
                      <span>60 FPS</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Core Interactive Split Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Interactive Drawing Sketchpad (6 cols) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                        Interactive Sketch Canvas (Input)
                      </span>
                    </div>

                    {/* Canvas Controls */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={clearCanvas}
                        className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-red-950 hover:text-red-400 text-[10px] font-bold text-gray-300 transition"
                      >
                        🗑️ Clear
                      </button>
                      <button
                        onClick={() => loadPresetToCanvas(selectedPreset)}
                        className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-cyan-950 hover:text-cyan-400 text-[10px] font-bold text-gray-300 transition"
                      >
                        🔄 Reset Preset
                      </button>
                    </div>
                  </div>

                  {/* HTML5 Drawing Canvas */}
                  <div className="relative aspect-[16/10] rounded-2xl bg-[#070a18] border-2 border-dashed border-gray-700 overflow-hidden shadow-inner cursor-crosshair">
                    <canvas
                      ref={canvasRef}
                      width={640}
                      height={400}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                      className="w-full h-full object-contain block"
                    />

                    {/* Watermark Instruction */}
                    <div className="absolute bottom-2 left-3 text-[10px] font-mono text-gray-500 pointer-events-none bg-black/60 px-2 py-0.5 rounded">
                      ✏️ Draw freely with mouse/touch or select a preset above
                    </div>
                  </div>

                  {/* Brush Colors & Tool Palette */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-800">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-gray-400 uppercase font-mono">Ink:</span>
                      {['#06b6d4', '#ec4899', '#f59e0b', '#10b981', '#ffffff', '#8b5cf6'].map((col) => (
                        <button
                          key={col}
                          onClick={() => setBrushColor(col)}
                          style={{ backgroundColor: col }}
                          className={`w-6 h-6 rounded-full border-2 transition ${
                            brushColor === col ? 'scale-125 border-white shadow-lg' : 'border-transparent opacity-70'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase font-mono">Stroke:</span>
                      {[2, 4, 8, 14].map((size) => (
                        <button
                          key={size}
                          onClick={() => setBrushSize(size)}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition ${
                            brushSize === size
                              ? 'bg-cyan-600 text-white border-cyan-400'
                              : 'bg-gray-800 text-gray-400 border-gray-700'
                          }`}
                        >
                          {size}px
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Animation Style Selector */}
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-3">
                  <label className="text-xs font-bold text-gray-300 uppercase tracking-wider font-mono block">
                    Render Style Engine (Shaders & Physics)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {ANIMATION_STYLES.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setSelectedStyle(st.id)}
                        className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 ${
                          selectedStyle === st.id
                            ? 'bg-purple-950/70 border-purple-500 text-purple-200 shadow-md ring-1 ring-purple-400/50'
                            : 'bg-gray-950 border-gray-800 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        <span className="text-base">{st.icon}</span>
                        <div>
                          <div className="text-[11px] font-bold text-white">{st.name}</div>
                          <div className="text-[9px] text-purple-400 font-mono">{st.badge}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Real-Time AI Animated Output & Wipe Comparison Slider (6 cols) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                        AI Animated Render (Output)
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-[10px] font-mono text-cyan-300">
                      {fpsSetting} FPS • 4D Diffusion
                    </span>
                  </div>

                  {/* Animated Visual Viewport with Morph Comparison */}
                  <div className="relative aspect-[16/10] rounded-2xl bg-black border-2 border-purple-500/40 overflow-hidden shadow-2xl group">
                    {/* Simulated High-Res Animated Scene */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#0b0c2a] via-[#1a1145] to-[#250d3a] flex items-center justify-center overflow-hidden">
                      {/* Dynamic Background Glow Rings */}
                      <div className="absolute w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl animate-pulse" />
                      <div className="absolute w-60 h-60 rounded-full bg-purple-500/25 blur-3xl -bottom-10 -right-10 animate-bounce" />

                      {/* Central Animated Transformation Asset */}
                      <div className="relative z-10 text-center space-y-3 p-6">
                        <div className="text-7xl animate-bounce filter drop-shadow-[0_0_25px_rgba(6,182,212,0.8)]">
                          {selectedPreset.emoji}
                        </div>
                        <div className="space-y-1">
                          <div className="text-base font-black text-white uppercase tracking-wide bg-gradient-to-r from-cyan-300 via-white to-purple-300 bg-clip-text text-transparent">
                            {selectedPreset.animatedTitle}
                          </div>
                          <div className="text-xs text-cyan-300 font-mono">
                            Style: {ANIMATION_STYLES.find((s) => s.id === selectedStyle)?.name}
                          </div>
                        </div>

                        {/* Active Particle VFX Tags */}
                        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
                          {selectedPreset.particles.map((p, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] text-gray-200 font-mono"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Wipe Morph Slider Bar Overlay */}
                    <div
                      className="absolute inset-y-0 right-0 bg-black/85 backdrop-blur-sm border-l-2 border-cyan-400 flex items-center justify-center pointer-events-none transition-all duration-75"
                      style={{ width: `${100 - morphSliderVal}%` }}
                    >
                      {100 - morphSliderVal > 15 && (
                        <div className="text-center p-3 text-cyan-300 font-mono text-[11px] font-bold">
                          <span>✏️ Raw Sketch Mode</span>
                        </div>
                      )}
                    </div>

                    {/* Progress Bar when Generating */}
                    {isAnimatingMorph && (
                      <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6 space-y-3 z-30">
                        <div className="w-12 h-12 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin" />
                        <div className="text-xs font-bold text-white font-mono text-center">
                          {renderStage}
                        </div>
                        <div className="w-48 bg-gray-800 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-cyan-400 to-purple-500 h-full transition-all duration-300"
                            style={{ width: `${renderProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Morph Wipe Interactive Slider Control */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-gray-400">✏️ Sketch Lineart (0%)</span>
                      <span className="text-cyan-400 font-bold">
                        Wipe Morph: {morphSliderVal}% AI Animated
                      </span>
                      <span className="text-purple-400">✨ 3D Render (100%)</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={morphSliderVal}
                      onChange={(e) => setMorphSliderVal(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Prompt Details & Motion Settings */}
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-3">
                  <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider font-mono block">
                    AI Prompt & Motion Parameters
                  </label>
                  <textarea
                    rows={3}
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                  />

                  <div className="grid grid-cols-3 gap-3 pt-1">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Motion Velocity ({motionIntensity}x)
                      </label>
                      <input
                        type="range"
                        min={0.5}
                        max={2.5}
                        step={0.1}
                        value={motionIntensity}
                        onChange={(e) => setMotionIntensity(Number(e.target.value))}
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Frame Rate</label>
                      <select
                        value={fpsSetting}
                        onChange={(e) => setFpsSetting(Number(e.target.value))}
                        className="w-full bg-gray-950 border border-gray-800 rounded-lg p-1.5 text-xs text-white"
                      >
                        <option value={24}>24 FPS (Cinematic)</option>
                        <option value={30}>30 FPS (Standard)</option>
                        <option value={60}>60 FPS (Ultra Smooth)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Duration</label>
                      <select
                        value={durationSec}
                        onChange={(e) => setDurationSec(Number(e.target.value))}
                        className="w-full bg-gray-950 border border-gray-800 rounded-lg p-1.5 text-xs text-white"
                      >
                        <option value={3}>3 Seconds Loop</option>
                        <option value={5}>5 Seconds Scene</option>
                        <option value={10}>10 Seconds Sequence</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: WHY IT MATTERS (THE 4 PILLARS AS SHOWN IN SECTION 2) */}
        {/* ============================================================ */}
        {activeTab === 'four_pillars' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="text-center max-w-3xl mx-auto space-y-2">
              <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-xs font-mono font-bold">
                SECTION 2 • CORE CREATOR ADVANTAGES
              </span>
              <h2 className="text-2xl font-black text-white">
                Why AI Sketch-to-Animation Matters for Modern Creators
              </h2>
              <p className="text-xs text-gray-400">
                Traditional hand-drawn frame-by-frame animation requires hundreds of manual inbetweens. AI generative pipelines unlock instant visualization and infinite experimentation.
              </p>
            </div>

            {/* The 4 Iconic Glassmorphic Cards (Matching Section 2 of Image) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Card 1: Faster Prototyping */}
              <div className="p-6 rounded-3xl bg-gradient-to-b from-blue-900/60 to-gray-950 border border-blue-500/40 shadow-xl space-y-4 hover:scale-[1.02] transition">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/20 border border-blue-400/50 flex items-center justify-center text-3xl shadow-lg shadow-blue-500/30">
                  ⏱️
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Faster Prototyping</h3>
                  <p className="text-xs text-blue-200 mt-1 font-semibold">
                    Test animation ideas within minutes.
                  </p>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Turn rough storyboard thumbnail sketches into living proof-of-concepts before spending budget on full 3D pipelines or rendering farms.
                </p>
                <div className="pt-3 border-t border-blue-500/30 flex items-center justify-between text-[10px] font-mono text-blue-300">
                  <span>Speedup:</span>
                  <span className="font-bold text-white">100x Faster</span>
                </div>
              </div>

              {/* Card 2: Better Storytelling */}
              <div className="p-6 rounded-3xl bg-gradient-to-b from-purple-900/60 to-gray-950 border border-purple-500/40 shadow-xl space-y-4 hover:scale-[1.02] transition">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-3xl shadow-lg shadow-purple-500/30">
                  📖
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Better Storytelling</h3>
                  <p className="text-xs text-purple-200 mt-1 font-semibold">
                    Explore multiple creative directions effortlessly.
                  </p>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Iterate camera angles, dramatic lighting shifts, and emotional pacing without starting from scratch. Re-render alternate emotional beats instantly.
                </p>
                <div className="pt-3 border-t border-purple-500/30 flex items-center justify-between text-[10px] font-mono text-purple-300">
                  <span>Variations:</span>
                  <span className="font-bold text-white">Unlimited Pacing</span>
                </div>
              </div>

              {/* Card 3: Visual Experimentation */}
              <div className="p-6 rounded-3xl bg-gradient-to-b from-teal-900/60 to-gray-950 border border-teal-500/40 shadow-xl space-y-4 hover:scale-[1.02] transition">
                <div className="w-14 h-14 rounded-2xl bg-teal-500/20 border border-teal-400/50 flex items-center justify-center text-3xl shadow-lg shadow-teal-500/30">
                  🧪
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Visual Experimentation</h3>
                  <p className="text-xs text-teal-200 mt-1 font-semibold">
                    Try effects before full production.
                  </p>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Test complex atmospheric fog, glowing bioluminescence, particle disintegration, and liquid dynamics right over initial line drawings.
                </p>
                <div className="pt-3 border-t border-teal-500/30 flex items-center justify-between text-[10px] font-mono text-teal-300">
                  <span>Shader VFX:</span>
                  <span className="font-bold text-white">Zero Pre-bake</span>
                </div>
              </div>

              {/* Card 4: More Time for Creativity */}
              <div className="p-6 rounded-3xl bg-gradient-to-b from-amber-900/60 to-gray-950 border border-amber-500/40 shadow-xl space-y-4 hover:scale-[1.02] transition">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-3xl shadow-lg shadow-amber-500/30">
                  🎨
                </div>
                <div>
                  <h3 className="text-base font-black text-white">More Time for Creativity</h3>
                  <p className="text-xs text-amber-200 mt-1 font-semibold">
                    Spend less time producing and more time imagining.
                  </p>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Automate tedious rotoscoping, clean-up linework, and tweening so creators can focus purely on vision, world-building, and character narrative.
                </p>
                <div className="pt-3 border-t border-amber-500/30 flex items-center justify-between text-[10px] font-mono text-amber-300">
                  <span>Workflow:</span>
                  <span className="font-bold text-white">Pure Imagination</span>
                </div>
              </div>
            </div>

            {/* Comparison Benchmark Table */}
            <div className="p-6 rounded-3xl bg-gray-900/70 border border-gray-800 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Traditional Manual 2D/3D Animation vs. TrueArtAvatar SketchAnim AI Workflow
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-400 font-mono">
                      <th className="pb-3">Production Metric</th>
                      <th className="pb-3 text-red-400">Traditional Studio Pipeline</th>
                      <th className="pb-3 text-cyan-400">TrueArtAvatar SketchAnim Method</th>
                      <th className="pb-3 text-right">Advantage Factor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60 font-mono text-gray-300">
                    <tr>
                      <td className="py-3 font-semibold text-white">Concept to Animatics</td>
                      <td className="py-3 text-gray-400">3 – 7 Days</td>
                      <td className="py-3 text-cyan-300 font-bold">15 – 30 Seconds</td>
                      <td className="py-3 text-right text-emerald-400 font-bold">⚡ 200x Faster</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-white">In-betweening & Tweening</td>
                      <td className="py-3 text-gray-400">Manual (24 frames/sec)</td>
                      <td className="py-3 text-cyan-300 font-bold">Neural 4D Flow Matching</td>
                      <td className="py-3 text-right text-emerald-400 font-bold">🤖 100% Automated</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-white">Volumetric Lighting & VFX</td>
                      <td className="py-3 text-gray-400">Heavy 3D Node / Viewport Shading</td>
                      <td className="py-3 text-cyan-300 font-bold">Prompt-driven Raytracing</td>
                      <td className="py-3 text-right text-emerald-400 font-bold">✨ Instant Preview</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-white">Minimum Team Size</td>
                      <td className="py-3 text-gray-400">5 – 15 Specialists</td>
                      <td className="py-3 text-cyan-300 font-bold">1 Solo Creator</td>
                      <td className="py-3 text-right text-purple-400 font-bold">👑 Solo Studio</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: ANIMATION IS BECOMING ACCESSIBLE (PIPELINE SIMULATOR) */}
        {/* ============================================================ */}
        {activeTab === 'pipeline_simulator' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-950/50 via-indigo-950/40 to-purple-950/50 border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                  SECTION 3 • ACCESSIBLE TO EVERYONE
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Animation Is Becoming Accessible
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Build concepts without a large studio. Prototype scenes quickly. Explore imaginative worlds with AI.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 text-xs font-mono text-cyan-400">
                  Solo Creator Mode
                </span>
              </div>
            </div>

            {/* The 4-Step Linear Pipeline (Idea ➔ Prompt ➔ AI Generation ➔ Animated Scene) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
              {/* Step 1 */}
              <div className="p-5 rounded-2xl bg-gray-900/80 border border-amber-500/40 space-y-3 relative group">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center text-lg font-bold font-mono">
                    💡
                  </span>
                  <span className="text-[10px] font-mono text-amber-400 font-bold">Step 1</span>
                </div>
                <h4 className="text-sm font-black text-white">Idea & Sketch</h4>
                <p className="text-xs text-gray-400">
                  Formulate a creative seed or draw a rough outline on canvas.
                </p>
                <div className="text-[10px] font-mono text-gray-500 pt-2 border-t border-gray-800">
                  Input: Rough Shapes / Brainstorm
                </div>
              </div>

              {/* Step 2 */}
              <div className="p-5 rounded-2xl bg-gray-900/80 border border-cyan-500/40 space-y-3 relative group">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-lg font-bold font-mono">
                    💬
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">Step 2</span>
                </div>
                <h4 className="text-sm font-black text-white">Prompt Guidance</h4>
                <p className="text-xs text-gray-400">
                  Add style, camera motion, cinematic lighting, and mood cues.
                </p>
                <div className="text-[10px] font-mono text-gray-500 pt-2 border-t border-gray-800">
                  Input: Natural Language Cues
                </div>
              </div>

              {/* Step 3 */}
              <div className="p-5 rounded-2xl bg-gray-900/80 border border-purple-500/40 space-y-3 relative group">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center text-lg font-bold font-mono">
                    🧠
                  </span>
                  <span className="text-[10px] font-mono text-purple-400 font-bold">Step 3</span>
                </div>
                <h4 className="text-sm font-black text-white">AI Generation</h4>
                <p className="text-xs text-gray-400">
                  Latent DiT denoises frames with physics and temporal coherence.
                </p>
                <div className="text-[10px] font-mono text-gray-500 pt-2 border-t border-gray-800">
                  Engine: 4D Diffusion Transformer
                </div>
              </div>

              {/* Step 4 */}
              <div className="p-5 rounded-2xl bg-gray-900/80 border border-emerald-500/40 space-y-3 relative group">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-lg font-bold font-mono">
                    🎬
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">Step 4</span>
                </div>
                <h4 className="text-sm font-black text-white">Animated Scene</h4>
                <p className="text-xs text-gray-400">
                  Export 4K 60fps MP4 or seamlessly string shots into a movie.
                </p>
                <div className="text-[10px] font-mono text-gray-500 pt-2 border-t border-gray-800">
                  Output: Hollywood-grade Animation
                </div>
              </div>
            </div>

            {/* Interactive Scene Sequencer / Storyboard Prototyper */}
            <div className="p-6 rounded-3xl bg-gray-900/70 border border-gray-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <span>🎞️</span> Interactive Storyboard Prototyper (3-Shot Sequence)
                </h3>
                <span className="text-xs text-cyan-400 font-mono">Real-time Scene Stitching</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    shot: 'Shot 01: Establishing',
                    title: 'Origami Jet Takes Flight',
                    time: '0.0s – 3.0s',
                    camera: 'Wide Dolly Zoom',
                    emoji: '✈️',
                    desc: 'Paper airplane lifts off hand sketch, glowing with neon blue contrails.',
                  },
                  {
                    shot: 'Shot 02: Action Peak',
                    title: 'Golden Koi Leap Over Clouds',
                    time: '3.0s – 6.5s',
                    camera: 'Dynamic FPV Orbit',
                    emoji: '🐠',
                    desc: 'Golden fish breaches water clouds, splashing crystal droplets in sunset rays.',
                  },
                  {
                    shot: 'Shot 03: Grand Climax',
                    title: 'Tree of Life Radiant Bloom',
                    time: '6.5s – 10.0s',
                    camera: 'Crane Tilt Up',
                    emoji: '🌳',
                    desc: 'Ancient redwood illuminates with glowing bioluminescent spores and flowers.',
                  },
                ].map((shot, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-gray-950 border border-gray-800 space-y-2.5 hover:border-cyan-500/50 transition"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-cyan-400 font-bold">{shot.shot}</span>
                      <span className="text-gray-400">{shot.time}</span>
                    </div>

                    <div className="aspect-video rounded-xl bg-gradient-to-tr from-gray-900 via-indigo-950 to-gray-900 flex items-center justify-center text-4xl shadow-inner border border-gray-800">
                      {shot.emoji}
                    </div>

                    <div className="text-xs font-bold text-white">{shot.title}</div>
                    <div className="text-[11px] text-gray-400">{shot.desc}</div>
                    <div className="pt-2 border-t border-gray-800/80 text-[10px] font-mono text-purple-400">
                      Cam: {shot.camera}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: AI EXPANDS CREATIVE POSSIBILITIES (NEURAL NODE GRAPH) */}
        {/* ============================================================ */}
        {activeTab === 'neural_node_graph' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/50 via-indigo-950/50 to-blue-950/50 border border-purple-500/40 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-mono font-bold">
                  SECTION 4 • NEURAL MINDMAP & GRAPH
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  AI Expands Creative Possibilities
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  AI shortens the distance between imagination and visualization, helping creators test ideas, explore concepts, and bring stories to life faster.
                </p>
              </div>

              <div className="text-xs font-mono text-cyan-400 bg-gray-900 px-3 py-1.5 rounded-xl border border-gray-800">
                Interactive Node Engine: Synapse Active
              </div>
            </div>

            {/* Interactive Mindmap Visual Graph (Recreating Section 4 of Infographic) */}
            <div className="p-8 rounded-3xl bg-[#06081e] border-2 border-indigo-500/40 shadow-2xl relative overflow-hidden space-y-6">
              {/* Background Synaptic Glow Lines */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15)_0,transparent_70%)] pointer-events-none" />

              <div className="text-center">
                <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest">
                  ● SYNAPTIC CREATIVE FLOW ARCHITECTURE ●
                </span>
              </div>

              {/* Central Node Graph Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Left Branch: Inputs (3 Cols) */}
                <div className="lg:col-span-3 space-y-4">
                  <div className="text-xs font-bold text-purple-300 uppercase tracking-wider font-mono">
                    Creative Ingestion Nodes:
                  </div>

                  {[
                    { id: 'node_imagination', label: 'Imagination', icon: '💭', desc: 'Concept seeds, mental visuals & story worlds' },
                    { id: 'node_prompt', label: 'Prompt', icon: '💬', desc: 'Style adjectives, cinematic optics & emotion tokens' },
                    { id: 'node_story', label: 'Story', icon: '📖', desc: 'Character arcs, scene pacing & story beats' },
                  ].map((node) => (
                    <button
                      key={node.id}
                      onClick={() => setActiveNode(node.id)}
                      className={`w-full p-3.5 rounded-2xl border text-left transition flex items-center gap-3 ${
                        activeNode === node.id
                          ? 'bg-purple-950 border-purple-400 text-white shadow-lg shadow-purple-500/30 scale-105'
                          : 'bg-gray-900/80 border-gray-800 text-gray-300 hover:border-gray-700'
                      }`}
                    >
                      <span className="text-2xl">{node.icon}</span>
                      <div>
                        <div className="text-xs font-black">{node.label}</div>
                        <div className="text-[10px] text-gray-400 font-mono mt-0.5">{node.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Center Core: AI Neural Brain Synapse (6 Cols) */}
                <div className="lg:col-span-6 flex flex-col items-center justify-center p-6 space-y-4 text-center">
                  <div
                    onClick={() => setActiveNode('ai_brain')}
                    className="w-44 h-44 rounded-full bg-gradient-to-tr from-cyan-600 via-indigo-600 to-purple-600 p-1 shadow-[0_0_50px_rgba(99,102,241,0.5)] cursor-pointer hover:scale-105 transition"
                  >
                    <div className="w-full h-full rounded-full bg-[#050716] flex flex-col items-center justify-center p-4 border-2 border-white/20">
                      <span className="text-5xl animate-pulse">🧠</span>
                      <span className="text-xs font-black text-white mt-1 uppercase tracking-widest font-mono">
                        AI Neural Brain
                      </span>
                      <span className="text-[9px] text-cyan-400 font-mono">Diffusion Core</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveNode('node_animation_play')}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-black tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-cyan-500/30 hover:scale-105 transition"
                    >
                      <span>▶️</span> Animation Playback
                    </button>
                  </div>
                </div>

                {/* Right Branch: Generated Capabilities (3 Cols) */}
                <div className="lg:col-span-3 space-y-3">
                  <div className="text-xs font-bold text-cyan-300 uppercase tracking-wider font-mono">
                    Output Synthesis Nodes:
                  </div>

                  {[
                    { id: 'node_motion', label: 'Motion Physics', icon: '🏃', color: 'border-amber-500/60 text-amber-300' },
                    { id: 'node_vfx', label: 'Visual Effects', icon: '✨', color: 'border-blue-500/60 text-blue-300' },
                    { id: 'node_char_design', label: 'Character Design', icon: '👤', color: 'border-emerald-500/60 text-emerald-300' },
                    { id: 'node_scene_building', label: 'Scene Building', icon: '🏔️', color: 'border-purple-500/60 text-purple-300' },
                  ].map((node) => (
                    <button
                      key={node.id}
                      onClick={() => setActiveNode(node.id)}
                      className={`w-full p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                        activeNode === node.id
                          ? 'bg-gray-900 border-cyan-400 text-white shadow-md scale-105'
                          : `bg-gray-950 ${node.color} hover:bg-gray-900`
                      }`}
                    >
                      <span className="text-xl">{node.icon}</span>
                      <div className="text-xs font-black">{node.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom 5 Feature Ribbons (Matching Bottom Bar of Section 4) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-4 border-t border-gray-800">
                {[
                  { icon: '👁️', title: 'Faster Visualization', desc: 'Instant frame renders' },
                  { icon: '🚀', title: 'Rapid Experimentation', desc: 'Pivot themes in seconds' },
                  { icon: '💬', title: 'Better Storytelling', desc: 'Nuanced emotional timing' },
                  { icon: '🧠', title: 'AI-Powered Creativity', desc: 'Infinite generative ideas' },
                  { icon: '🎬', title: 'Animation Prototyping', desc: 'Ready for film & social' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-gray-950/80 border border-gray-800 text-center space-y-1 hover:border-indigo-500/50 transition"
                  >
                    <div className="text-xl">{item.icon}</div>
                    <div className="text-xs font-bold text-white">{item.title}</div>
                    <div className="text-[10px] text-gray-400 font-mono">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: INFOGRAPHIC POSTER & SOCIAL EXPORT VIEW */}
        {/* ============================================================ */}
        {activeTab === 'infographic_poster' && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white">
                  TrueArtAvatar SketchAnim • Infographic Whiteboard Poster
                </h3>
                <p className="text-xs text-gray-400">
                  High-fidelity representation of the metallic whiteboard infographic summary.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPosterStatus('Infographic prepared as high-resolution PNG master ready for social media.')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 transition flex items-center gap-1.5"
                >
                  <span>⬇️</span> Download High-Res Poster
                </button>
              </div>
            </div>

            {posterStatus && (
              <div className="px-4 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center justify-between">
                <span>{posterStatus}</span>
                <button onClick={() => setPosterStatus(null)} className="text-cyan-200 hover:text-white ml-4">Dismiss</button>
              </div>
            )}

            {/* Poster Frame Container (Simulating the Metallic Whiteboard Border) */}
            <div className="p-4 sm:p-8 rounded-[36px] bg-gradient-to-b from-gray-200 via-gray-100 to-gray-300 border-[10px] border-[#c0c6d4] shadow-[0_25px_60px_rgba(0,0,0,0.8)] text-gray-900 space-y-6 relative overflow-hidden">
              {/* Top Banner with Logo & Title */}
              <div className="flex items-start justify-between border-b-2 border-gray-300 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-6 h-6 rounded-lg bg-gradient-to-tr from-purple-600 to-cyan-500 text-white text-xs font-black flex items-center justify-center">
                      ✍️
                    </span>
                    <span className="font-black font-mono text-sm tracking-wider text-purple-900 uppercase">
                      TRUEARTAVATAR SKETCHANIM
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight leading-tight">
                    How AI Turns Simple Ideas Into{' '}
                    <span className="bg-gradient-to-r from-purple-700 via-pink-600 to-cyan-600 bg-clip-text text-transparent">
                      Stunning Animation
                    </span>
                  </h1>
                  <p className="text-xs text-gray-600 mt-1 max-w-xl font-medium">
                    Discover how a single prompt helps creators visualize ideas, prototype animations faster, and unlock new creative possibilities.
                  </p>
                </div>

                <div className="hidden sm:block text-right">
                  <div className="text-3xl">✨🪄</div>
                </div>
              </div>

              {/* Section 1 & 2 Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. From Sketch to Animation */}
                <div className="p-4 rounded-2xl bg-white/90 border border-gray-300 shadow-sm space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                    <span className="text-xs font-bold text-gray-900 uppercase font-mono">
                      From Sketch to Animation
                    </span>
                  </div>

                  <div className="space-y-1 text-[11px] text-gray-700">
                    <div className="flex items-center gap-1.5">
                      <span>✓</span>
                      <span>AI transforms simple ideas into animated visual concepts.</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span>✓</span>
                      <span className="font-bold text-blue-900">Objects come alive the moment they're drawn.</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span>✓</span>
                      <span>Rapid prototyping replaces hours of manual experimentation.</span>
                    </div>
                  </div>

                  {/* 5 Row Transformation Mini-List */}
                  <div className="space-y-1.5 pt-2 border-t border-gray-200">
                    {PRESET_SKETCHES.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-1.5 rounded-lg bg-gray-50 border border-gray-200 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{p.emoji}</span>
                          <span className="font-medium text-gray-800">{p.name}</span>
                        </div>
                        <span className="font-bold text-purple-700">➔ Live 3D AI Render</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Why It Matters */}
                <div className="p-4 rounded-2xl bg-white/90 border border-gray-300 shadow-sm space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center">
                      2
                    </span>
                    <span className="text-xs font-bold text-gray-900 uppercase font-mono">Why It Matters</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-center space-y-1">
                      <div className="text-xl">⏱️</div>
                      <div className="text-xs font-bold text-blue-900">Faster Prototyping</div>
                      <div className="text-[10px] text-gray-600">Test ideas within minutes.</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200 text-center space-y-1">
                      <div className="text-xl">📖</div>
                      <div className="text-xs font-bold text-purple-900">Better Storytelling</div>
                      <div className="text-[10px] text-gray-600">Explore multiple directions.</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-200 text-center space-y-1">
                      <div className="text-xl">🧪</div>
                      <div className="text-xs font-bold text-teal-900">Visual Experimentation</div>
                      <div className="text-[10px] text-gray-600">Try effects before production.</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-center space-y-1">
                      <div className="text-xl">🎨</div>
                      <div className="text-xs font-bold text-amber-900">More Time for Creativity</div>
                      <div className="text-[10px] text-gray-600">Less production, more imagining.</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3 & 4 */}
              <div className="p-4 rounded-2xl bg-white/90 border border-gray-300 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                    3 & 4
                  </span>
                  <span className="text-xs font-bold text-gray-900 uppercase font-mono">
                    Animation Is Becoming Accessible • AI Expands Creative Possibilities
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-indigo-50/80 border border-indigo-200">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">💡</span>
                    <span className="text-xs font-bold">Idea</span>
                  </div>
                  <span>➔</span>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">💬</span>
                    <span className="text-xs font-bold">Prompt</span>
                  </div>
                  <span>➔</span>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🧠</span>
                    <span className="text-xs font-bold text-purple-900">AI Generation</span>
                  </div>
                  <span>➔</span>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🎬</span>
                    <span className="text-xs font-bold text-emerald-900">Animated Scene</span>
                  </div>
                </div>
              </div>

              {/* Bottom Footer Bar */}
              <div className="p-3.5 rounded-2xl bg-[#090b1c] text-white flex flex-wrap items-center justify-between gap-3 shadow-md">
                <div className="flex items-center gap-2">
                  <span className="text-lg">✍️</span>
                  <span className="font-bold text-xs">TRUEARTAVATAR SKETCHANIM</span>
                </div>
                <div className="text-xs text-gray-300">
                  Built Inside Unified Production Suite:{' '}
                  <span className="font-bold text-cyan-400">TrueArtAvatar.studio</span>
                </div>
                <div className="text-xl">🌐</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default SketchToAnimationStudio;
