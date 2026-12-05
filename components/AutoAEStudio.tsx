import React, { useState, useEffect, useRef } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Zap, Play, Pause, Download, Sliders, Type, 
  Sparkles, Layers, RefreshCw, CheckCircle, Code, Video 
} from 'lucide-react';

interface AnimationPreset {
  id: string;
  name: string;
  category: 'captions' | 'overlay' | 'social' | 'hud' | 'progress';
  description: string;
  defaultText: string;
  primaryColor: string;
  secondaryColor: string;
}

const AUTOAE_PRESETS: AnimationPreset[] = [
  {
    id: 'hormozi_captions',
    name: '🔥 TrueArtAvatar Viral Kinetic Captions',
    category: 'captions',
    description: 'High-energy bold pop-up subtitles with yellow/green word highlights for maximum retention.',
    defaultText: 'HOW TO MAKE $10,000/MO',
    primaryColor: '#FACC15',
    secondaryColor: '#22C55E'
  },
  {
    id: 'neon_glow_callout',
    name: '✨ Neon Glow Focus Highlighter',
    category: 'overlay',
    description: 'Cyberpunk animated neon border box and glowing stroke that draws instant eye focus.',
    defaultText: 'MUST WATCH THIS TIP',
    primaryColor: '#06B6D4',
    secondaryColor: '#EC4899'
  },
  {
    id: 'audio_spectrum_wave',
    name: '🎵 Dynamic Audio Spectrum Waveform',
    category: 'hud',
    description: 'Bouncing reactive sound spectrum equalizer for podcasts, voiceovers, and music reels.',
    defaultText: 'EPISODE 42 • LIVE PODCAST',
    primaryColor: '#8B5CF6',
    secondaryColor: '#3B82F6'
  },
  {
    id: 'social_subscribe_pop',
    name: '🔔 Creator Subscribe & Like Pop',
    category: 'social',
    description: 'Smooth 3D bounce subscribe button with ringing notification bell and heart particles.',
    defaultText: 'SUBSCRIBE FOR DAILY AI TIPS',
    primaryColor: '#EF4444',
    secondaryColor: '#FFFFFF'
  },
  {
    id: 'progress_countdown_bar',
    name: '⏱️ Retention Booster Progress Bar',
    category: 'progress',
    description: 'Smooth animated top/bottom progress indicator that prevents viewers from swiping away.',
    defaultText: 'WAIT FOR THE END 😱',
    primaryColor: '#F97316',
    secondaryColor: '#EAB308'
  }
];

const AutoAEStudio: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState<AnimationPreset>(AUTOAE_PRESETS[0]);
  const [customText, setCustomText] = useState(AUTOAE_PRESETS[0].defaultText);
  const [primaryColor, setPrimaryColor] = useState(AUTOAE_PRESETS[0].primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(AUTOAE_PRESETS[0].secondaryColor);
  const [animationSpeed, setAnimationSpeed] = useState<number>(1.2);
  const [glowIntensity, setGlowIntensity] = useState<number>(20);
  const [isPlaying, setIsPlaying] = useState(true);
  const [exportFormat, setExportFormat] = useState<'mp4' | 'webm' | 'gif' | 'lottie'>('mp4');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // When preset changes, update defaults
  const handleSelectPreset = (preset: AnimationPreset) => {
    setSelectedPreset(preset);
    setCustomText(preset.defaultText);
    setPrimaryColor(preset.primaryColor);
    setSecondaryColor(preset.secondaryColor);
  };

  // Canvas Animation Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let tick = 0;

    const render = () => {
      if (isPlaying) {
        tick += 0.05 * animationSpeed;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Dark Studio Backdrop
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Render preset animation types
      if (selectedPreset.id === 'hormozi_captions') {
        const bounce = Math.abs(Math.sin(tick * 3)) * 12;
        const scale = 1 + Math.sin(tick * 3) * 0.08;

        ctx.save();
        ctx.translate(centerX, centerY - bounce);
        ctx.scale(scale, scale);

        // Word background badge
        const textWidth = ctx.measureText(customText).width || 320;
        ctx.fillStyle = '#000000';
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = glowIntensity;
        ctx.beginPath();
        ctx.roundRect(-textWidth / 2 - 24, -36, textWidth + 48, 72, 16);
        ctx.fill();

        // Border Glow
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 4;
        ctx.stroke();

        // Text
        ctx.font = '900 28px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = primaryColor;
        ctx.fillText(customText, 0, 0);

        ctx.restore();
      } else if (selectedPreset.id === 'audio_spectrum_wave') {
        const numBars = 32;
        const barWidth = 10;
        const spacing = 6;
        const totalWidth = numBars * (barWidth + spacing);
        const startX = centerX - totalWidth / 2;

        ctx.save();
        for (let i = 0; i < numBars; i++) {
          const height = Math.abs(Math.sin(tick * 2 + i * 0.4)) * 90 + 15;
          const gradient = ctx.createLinearGradient(0, centerY - height, 0, centerY + height);
          gradient.addColorStop(0, primaryColor);
          gradient.addColorStop(1, secondaryColor);

          ctx.fillStyle = gradient;
          ctx.shadowColor = primaryColor;
          ctx.shadowBlur = glowIntensity / 2;

          ctx.beginPath();
          ctx.roundRect(startX + i * (barWidth + spacing), centerY - height / 2, barWidth, height, 6);
          ctx.fill();
        }

        // Caption Below
        ctx.font = 'bold 18px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(customText, centerX, centerY + 90);
        ctx.restore();
      } else if (selectedPreset.id === 'neon_glow_callout') {
        const pulse = Math.sin(tick * 2) * 5;

        ctx.save();
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = glowIntensity;
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 4;

        // Animated glowing box
        ctx.beginPath();
        ctx.roundRect(centerX - 220 - pulse, centerY - 50 - pulse, 440 + pulse * 2, 100 + pulse * 2, 18);
        ctx.stroke();

        // Text
        ctx.font = '900 26px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(customText, centerX, centerY);
        ctx.restore();
      } else {
        // Default / Progress / Social
        const progress = (Math.sin(tick) + 1) / 2;
        ctx.save();

        // Progress bar on top
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(40, 40, canvas.width - 80, 12);
        ctx.fillStyle = primaryColor;
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = glowIntensity;
        ctx.fillRect(40, 40, (canvas.width - 80) * progress, 12);

        // Center card
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = secondaryColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(centerX - 200, centerY - 45, 400, 90, 16);
        ctx.fill();
        ctx.stroke();

        ctx.font = 'bold 22px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(customText, centerX, centerY);

        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [selectedPreset, customText, primaryColor, secondaryColor, animationSpeed, glowIntensity, isPlaying]);

  const handleExportDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (exportFormat === 'lottie') {
      // Export Lottie / AE Expression JSON
      const aeData = {
        name: selectedPreset.name,
        text: customText,
        primaryColor,
        secondaryColor,
        speed: animationSpeed,
        expressions: {
          scale: `Math.sin(time*${animationSpeed}*3)*8 + 100`,
          position: `[value[0], value[1] - Math.abs(Math.sin(time*${animationSpeed}*3)*12)]`,
          glow: `wiggle(5, ${glowIntensity})`
        }
      };
      const blob = new Blob([JSON.stringify(aeData, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `TrueArtAvatar_MotionAE_${selectedPreset.id}_preset.json`;
      a.click();
    } else {
      // Download Canvas Snapshot / MP4 WebM proxy
      const imageUri = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = imageUri;
      a.download = `TrueArtAvatar_MotionAE_${selectedPreset.id}_motion_asset.png`;
      a.click();
    }
  };

  return (
    <StudioBase mode={ChatMode.AUTOAE_STUDIO} title="TrueArtAvatar MotionAE Studio">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border border-purple-500/30 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-purple-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/40 rounded-full">MotionFX Suite</span>
                <span>Viral Motion Graphics & Presets</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white flex items-center gap-2">
                <Zap className="text-purple-400 w-7 h-7" /> TrueArtAvatar MotionAE Studio
              </h1>
              <p className="text-gray-300 text-sm mt-1 max-w-2xl">
                Create trending viral kinetic captions, glowing highlights, sound waveforms, and retention animations in seconds for Reels & Shorts!
              </p>
            </div>
            <div className="flex items-center gap-2 bg-black/50 border border-purple-500/40 px-4 py-2 rounded-xl text-xs text-purple-300">
              <CheckCircle className="w-4 h-4 text-emerald-400" /> Export MP4, WebM Alpha & Motion JSON
            </div>
          </div>

          {/* Interactive Animation Studio */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Canvas Monitor & Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white text-sm font-semibold">
                    <Play className="w-4 h-4 text-purple-400" /> Live Motion Canvas Preview
                  </div>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-xs text-gray-200 rounded-lg border border-gray-700 flex items-center gap-1.5"
                  >
                    {isPlaying ? <Pause size={12} /> : <Play size={12} />} {isPlaying ? 'Pause' : 'Play'}
                  </button>
                </div>

                {/* HTML5 Canvas */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-gray-800 flex items-center justify-center shadow-2xl">
                  <canvas 
                    ref={canvasRef} 
                    width={720} 
                    height={405} 
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Customizer Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-gray-800">
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400 flex items-center gap-1">
                      <Type size={12} /> Headline / Caption Text
                    </label>
                    <input 
                      type="text" 
                      value={customText}
                      onChange={e => setCustomText(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-2.5 focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] text-gray-400">Primary Color</label>
                      <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-xl p-1.5">
                        <input 
                          type="color" 
                          value={primaryColor}
                          onChange={e => setPrimaryColor(e.target.value)}
                          className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                        />
                        <span className="text-xs text-gray-300 font-mono">{primaryColor}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-gray-400">Accent Color</label>
                      <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-xl p-1.5">
                        <input 
                          type="color" 
                          value={secondaryColor}
                          onChange={e => setSecondaryColor(e.target.value)}
                          className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                        />
                        <span className="text-xs text-gray-300 font-mono">{secondaryColor}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>Speed: {animationSpeed}x</span>
                      <span>Glow: {glowIntensity}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="3.0" 
                      step="0.1"
                      value={animationSpeed} 
                      onChange={e => setAnimationSpeed(parseFloat(e.target.value))}
                      className="w-full accent-purple-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-gray-400">Export Format</label>
                    <select
                      value={exportFormat}
                      onChange={e => setExportFormat(e.target.value as any)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-2.5 focus:outline-none focus:border-purple-500"
                    >
                      <option value="mp4">🎬 MP4 Video Animation</option>
                      <option value="webm">✨ WebM (Transparent Alpha)</option>
                      <option value="gif">🎞️ Animated GIF</option>
                      <option value="lottie">⚙️ Motion Expression / Lottie JSON</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleExportDownload}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition"
                >
                  <Download size={16} /> Export & Download Motion Asset ({exportFormat.toUpperCase()})
                </button>
              </div>
            </div>

            {/* Right Column: Viral Preset Library & AI Animator */}
            <div className="lg:col-span-5 space-y-4">
              {/* Presets List */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Layers size={14} className="text-purple-400" /> Trending Motion Presets
                </h3>

                <div className="space-y-2 max-h-[290px] overflow-y-auto custom-scrollbar pr-1">
                  {AUTOAE_PRESETS.map(preset => {
                    const isSelected = selectedPreset.id === preset.id;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => handleSelectPreset(preset)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-purple-500/10 border-purple-500 shadow-md' 
                            : 'bg-gray-800/80 hover:bg-gray-800 border-gray-700/80'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{preset.name}</span>
                          <span className="text-[10px] bg-gray-800 text-purple-300 px-2 py-0.5 rounded border border-gray-700">
                            {preset.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">{preset.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* AI Auto-Animation Script Generator */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center gap-2 text-white text-xs font-bold">
                  <Sparkles className="w-4 h-4 text-purple-400" /> AI Motion Script & Hook Animator
                </div>
                <p className="text-[11px] text-gray-400">
                  Enter your video topic to generate punchy 3-second kinetic typography hooks and keyframe timing.
                </p>
                <button
                  onClick={() => handleGenerate(`Generate TrueArtAvatar MotionAE Viral Motion Graphic Script for: "${customText}". Provide 5 punchy on-screen caption hooks, keyframe duration, color timing, and sound effect cues (whoosh/pop) for Vertical Reels & Shorts.`)}
                  disabled={loading}
                  className="w-full py-2.5 bg-gray-800 hover:bg-gray-700 border border-purple-500/40 text-purple-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <Sparkles size={14} /> {loading ? 'Generating Hooks...' : 'Generate Viral Caption Hooks'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudioBase>
  );
};

export default AutoAEStudio;
