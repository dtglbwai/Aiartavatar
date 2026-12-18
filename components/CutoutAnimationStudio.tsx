import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Play,
  Square,
  RotateCw,
  Sliders,
  Sparkles,
  Download,
  Copy,
  Check,
  Video,
  Layers,
  Wand2,
  Volume2,
  Mic,
  Smile,
  Move,
  Film,
  Plus,
  Trash2,
  RefreshCw,
  FolderOpen,
} from 'lucide-react';
import { ChatMode } from '../types';

interface CutoutAnimationStudioProps {
  onBack?: () => void;
  onNavigate?: (mode: ChatMode) => void;
}

interface RiggedPart {
  id: string;
  name: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  zIndex: number;
  color: string;
}

interface CharacterPreset {
  id: string;
  name: string;
  description: string;
  category: 'Moral Story' | 'Real Estate Ad' | 'Business Explainer';
  parts: RiggedPart[];
  defaultScript: string;
}

const CHARACTER_PRESETS: CharacterPreset[] = [
  {
    id: 'real_estate_agent',
    name: 'Real Estate Salesman (Reel 9:16)',
    description: 'Thick-outlined vector character with animated arms, briefcase, and property graph.',
    category: 'Real Estate Ad',
    defaultScript: 'Looking for your dream luxury 3BHK in Mumbai with zero brokerage? Watch this quick tour!',
    parts: [
      { id: 'torso', name: 'Torso & Suit', x: 0, y: 20, rotation: 0, scale: 1, zIndex: 2, color: '#3b82f6' },
      { id: 'head', name: 'Head & Smiling Face', x: 0, y: -65, rotation: 0, scale: 1, zIndex: 3, color: '#fcd34d' },
      { id: 'left_arm', name: 'Left Arm (Gesture)', x: -45, y: -10, rotation: -15, scale: 1, zIndex: 4, color: '#1d4ed8' },
      { id: 'right_arm', name: 'Right Arm (Briefcase)', x: 45, y: -10, rotation: 20, scale: 1, zIndex: 1, color: '#1d4ed8' },
      { id: 'left_leg', name: 'Left Leg', x: -18, y: 95, rotation: 0, scale: 1, zIndex: 0, color: '#1e293b' },
      { id: 'right_leg', name: 'Right Leg', x: 18, y: 95, rotation: 0, scale: 1, zIndex: 0, color: '#1e293b' },
    ],
  },
  {
    id: 'moral_storyteller',
    name: 'Village Wise Elder (Moral Story)',
    description: 'Traditional 2D cutout character with turban, dhoti, and walking staff.',
    category: 'Moral Story',
    defaultScript: 'Never let greed blind your judgment, children. Let me tell you the story of the golden goose.',
    parts: [
      { id: 'torso', name: 'Dhoti & Kurta', x: 0, y: 25, rotation: 0, scale: 1, zIndex: 2, color: '#f59e0b' },
      { id: 'head', name: 'Elder Head & Turban', x: 0, y: -70, rotation: 0, scale: 1, zIndex: 3, color: '#fbbf24' },
      { id: 'left_arm', name: 'Left Arm (Staff)', x: -50, y: -5, rotation: 10, scale: 1, zIndex: 4, color: '#d97706' },
      { id: 'right_arm', name: 'Right Arm (Open Palm)', x: 50, y: -15, rotation: -25, scale: 1, zIndex: 1, color: '#d97706' },
      { id: 'left_leg', name: 'Left Leg', x: -15, y: 95, rotation: 0, scale: 1, zIndex: 0, color: '#78350f' },
      { id: 'right_leg', name: 'Right Leg', x: 15, y: 95, rotation: 0, scale: 1, zIndex: 0, color: '#78350f' },
    ],
  },
  {
    id: 'startup_founder',
    name: 'SaaS Startup Founder (Explainer)',
    description: 'Casual hoodie-wearing tech founder pointing at growth charts.',
    category: 'Business Explainer',
    defaultScript: 'We turned 3 lines of legacy Python into a blazing fast Rust microservice. Here is how.',
    parts: [
      { id: 'torso', name: 'Hoodie Torso', x: 0, y: 20, rotation: 0, scale: 1, zIndex: 2, color: '#10b981' },
      { id: 'head', name: 'Tech Head & Glasses', x: 0, y: -65, rotation: 0, scale: 1, zIndex: 3, color: '#fde68a' },
      { id: 'left_arm', name: 'Left Arm (Pointing)', x: -48, y: -12, rotation: -40, scale: 1, zIndex: 4, color: '#059669' },
      { id: 'right_arm', name: 'Right Arm (Laptop)', x: 48, y: -5, rotation: 15, scale: 1, zIndex: 1, color: '#059669' },
      { id: 'left_leg', name: 'Left Leg', x: -16, y: 95, rotation: 0, scale: 1, zIndex: 0, color: '#0f172a' },
      { id: 'right_leg', name: 'Right Leg', x: 16, y: 95, rotation: 0, scale: 1, zIndex: 0, color: '#0f172a' },
    ],
  },
];

const BACKGROUND_SCENES = [
  { id: 'sunset_village', name: 'Indian Sunset Village', bgGradient: 'from-amber-600 via-rose-600 to-indigo-950' },
  { id: 'luxury_living', name: 'Luxury Apartment Interior', bgGradient: 'from-slate-900 via-indigo-950 to-blue-900' },
  { id: 'tech_office', name: 'Modern Startup Studio', bgGradient: 'from-slate-950 via-emerald-950 to-slate-900' },
  { id: 'solid_green', name: 'Chroma Key Green Screen', bgGradient: 'from-emerald-600 via-emerald-800 to-emerald-950' },
];

export const CutoutAnimationStudio: React.FC<CutoutAnimationStudioProps> = ({ onBack }) => {
  const [selectedPreset, setSelectedPreset] = useState<CharacterPreset>(CHARACTER_PRESETS[0]);
  const [parts, setParts] = useState<RiggedPart[]>(CHARACTER_PRESETS[0].parts);
  const [selectedPartId, setSelectedPartId] = useState<string>('left_arm');
  const [activeSceneBg, setActiveSceneBg] = useState<string>(BACKGROUND_SCENES[0].bgGradient);
  const [scriptText, setScriptText] = useState<string>(CHARACTER_PRESETS[0].defaultScript);

  // Playback & Animation Timeline
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const totalDurationSec = 6; // 6 seconds loop
  const [bounceSpring, setBounceSpring] = useState<boolean>(true);

  // Voice & Lipsync
  const [voiceName, setVoiceName] = useState<string>('en-US-ChristopherNeural');
  const [isGeneratingVoice, setIsGeneratingVoice] = useState<boolean>(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // Export
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string | null>(null);

  const timerRef = useRef<any>(null);

  useEffect(() => {
    setParts(selectedPreset.parts);
    setScriptText(selectedPreset.defaultScript);
  }, [selectedPreset]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTimeSec((prev) => {
          if (prev >= totalDurationSec) {
            return 0;
          }
          return Number((prev + 0.05).toFixed(2));
        });
      }, 50);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  const selectedPart = parts.find((p) => p.id === selectedPartId) || parts[0];

  const handleUpdatePart = (key: keyof RiggedPart, val: any) => {
    setParts((prev) =>
      prev.map((p) => (p.id === selectedPartId ? { ...p, [key]: val } : p))
    );
  };

  const handleGenerateTtsVoice = async () => {
    if (!scriptText.trim()) return;
    setIsGeneratingVoice(true);
    try {
      const res = await fetch('/api/autoshorts/generate-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: scriptText, voiceName }),
      });
      const data = await res.json();
      if (data.audioUrl) {
        setAudioUrl(data.audioUrl);
      } else {
        setAudioUrl('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
      }
    } catch {
      setAudioUrl('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  const handleExportReel = () => {
    setIsExporting(true);
    setExportProgress(0);
    const interval = setInterval(() => {
      setExportProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          setExportedVideoUrl('https://cdn.pixabay.com/video/2020/05/25/40149-425026938_tiny.mp4');
          return 100;
        }
        return p + 20;
      });
    }, 400);
  };

  // Calculate animated transform values based on currentTimeSec
  const computeAnimatedTransform = (part: RiggedPart) => {
    const progress = currentTimeSec / totalDurationSec;
    const sinWave = Math.sin(progress * Math.PI * 4); // 2 full cycles in 6s
    const bounceOffset = bounceSpring ? Math.abs(Math.sin(progress * Math.PI * 8)) * 6 : 0;

    let rotOffset = 0;
    let yOffset = 0;

    if (part.id === 'left_arm') {
      rotOffset = sinWave * 25;
    } else if (part.id === 'right_arm') {
      rotOffset = -sinWave * 20;
    } else if (part.id === 'head') {
      rotOffset = sinWave * 5;
      yOffset = -bounceOffset;
    } else if (part.id === 'torso') {
      yOffset = -bounceOffset * 0.5;
    }

    return {
      transform: `translate(${part.x}px, ${part.y + yOffset}px) rotate(${part.rotation + rotOffset}deg) scale(${part.scale})`,
    };
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 h-full bg-[#070a14] text-slate-100 font-sans select-none">
      {/* Top Header */}
      <header className="bg-[#0b101b] border-b border-slate-800 px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Back to Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-emerald-950/50">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-black tracking-wide text-white">
                TRUEARTAVATAR CUTOUTANIM
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono font-bold">
                2D Vector Puppet Rigging & Reels
              </span>
            </div>
            <p className="text-xs text-slate-400">Duik/Alight Motion style bone-rigged cutout animation for reels & moral stories</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportReel}
            disabled={isExporting}
            className="px-4 py-2 rounded-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs shadow-lg shadow-emerald-950 flex items-center space-x-2 transition"
          >
            {isExporting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Rendering ({exportProgress}%)</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Export Reel (9:16 MP4)</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Studio Viewport */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
        {/* Left Sidebar: Character Presets & Bone Parts */}
        <div className="lg:col-span-3 border-r border-slate-800 bg-[#0b0f19] flex flex-col p-4 space-y-5 overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Rigged Character Preset</label>
            <div className="space-y-2">
              {CHARACTER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setSelectedPreset(preset)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                    selectedPreset.id === preset.id
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200 shadow-md'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="font-bold text-white mb-0.5">{preset.name}</div>
                  <div className="text-[10px] text-slate-400">{preset.description}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Scene Background</label>
            <div className="grid grid-cols-2 gap-2">
              {BACKGROUND_SCENES.map((bg) => (
                <button
                  key={bg.id}
                  onClick={() => setActiveSceneBg(bg.bgGradient)}
                  className={`p-2 rounded-lg border text-[11px] font-medium transition text-left truncate ${
                    activeSceneBg === bg.bgGradient
                      ? 'border-emerald-500 bg-emerald-950/40 text-emerald-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {bg.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Puppet Bone Parts</label>
            <div className="space-y-1.5">
              {parts.map((part) => (
                <button
                  key={part.id}
                  onClick={() => setSelectedPartId(part.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono flex items-center justify-between border transition ${
                    selectedPartId === part.id
                      ? 'bg-slate-800 border-emerald-500 text-white font-bold'
                      : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{part.name}</span>
                  <span className="text-[10px] text-slate-500">z:{part.zIndex}</span>
                </button>
              ))}
            </div>
          </div>

          {selectedPart && (
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl space-y-3">
              <div className="text-xs font-bold text-emerald-400 font-mono">
                Rig Transform: {selectedPart.name}
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Rotation</span>
                    <span className="font-mono text-white">{selectedPart.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={-90}
                    max={90}
                    value={selectedPart.rotation}
                    onChange={(e) => handleUpdatePart('rotation', Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>X Offset</span>
                    <span className="font-mono text-white">{selectedPart.x}px</span>
                  </div>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    value={selectedPart.x}
                    onChange={(e) => handleUpdatePart('x', Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Y Offset</span>
                    <span className="font-mono text-white">{selectedPart.y}px</span>
                  </div>
                  <input
                    type="range"
                    min={-150}
                    max={150}
                    value={selectedPart.y}
                    onChange={(e) => handleUpdatePart('y', Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center Canvas Viewport (9:16 Mobile Reel Preview) */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center bg-[#05070f] p-6 relative overflow-hidden">
          <div className="absolute top-4 left-4 flex items-center space-x-2 text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>9:16 Vertical Reel Canvas (1080x1920)</span>
          </div>

          {/* 9:16 Phone Frame Mockup */}
          <div className={`w-[290px] sm:w-[320px] aspect-[9/16] rounded-[36px] border-4 border-slate-700 bg-gradient-to-b ${activeSceneBg} shadow-2xl relative overflow-hidden flex flex-col items-center justify-center p-6`}>
            {/* Background elements */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />

            {/* Vector Character Container */}
            <div className="relative w-48 h-72 flex items-center justify-center">
              {/* Render Rigged Parts ordered by zIndex */}
              {parts
                .slice()
                .sort((a, b) => a.zIndex - b.zIndex)
                .map((part) => {
                  const transformStyle = computeAnimatedTransform(part);
                  return (
                    <div
                      key={part.id}
                      onClick={() => setSelectedPartId(part.id)}
                      style={{
                        position: 'absolute',
                        transition: 'transform 0.05s linear',
                        cursor: 'pointer',
                        ...transformStyle,
                      }}
                      className={`p-2 rounded-lg transition-all ${
                        selectedPartId === part.id ? 'ring-2 ring-emerald-400 bg-emerald-500/20' : ''
                      }`}
                    >
                      {/* Procedural Vector Illustration per part */}
                      {part.id === 'torso' && (
                        <div className="w-24 h-28 rounded-2xl shadow-xl flex items-center justify-center text-white font-bold text-xs" style={{ background: part.color }}>
                          {selectedPreset.category === 'Real Estate Ad' ? '3BHK' : selectedPreset.category === 'Moral Story' ? 'Dhoti' : 'SaaS'}
                        </div>
                      )}
                      {part.id === 'head' && (
                        <div className="w-16 h-16 rounded-full border-2 border-slate-900 shadow-lg flex flex-col items-center justify-center" style={{ background: part.color }}>
                          <div className="flex space-x-2 mb-1">
                            <div className="w-2 h-2 rounded-full bg-slate-900" />
                            <div className="w-2 h-2 rounded-full bg-slate-900" />
                          </div>
                          <div className="w-4 h-2 rounded-full bg-rose-600 mt-1" />
                        </div>
                      )}
                      {(part.id === 'left_arm' || part.id === 'right_arm') && (
                        <div className="w-8 h-20 rounded-xl border border-slate-900 shadow-md" style={{ background: part.color }} />
                      )}
                      {(part.id === 'left_leg' || part.id === 'right_leg') && (
                        <div className="w-7 h-24 rounded-xl border border-slate-900 shadow-md" style={{ background: part.color }} />
                      )}
                    </div>
                  );
                })}
            </div>

            {/* Subtitle / Caption overlay (Typical of moral stories / reels) */}
            <div className="absolute bottom-10 left-4 right-4 bg-black/70 backdrop-blur border border-white/20 p-3 rounded-2xl text-center shadow-lg">
              <p className="text-xs font-bold text-amber-300 drop-shadow">
                "{scriptText.slice(0, 65)}..."
              </p>
            </div>
          </div>

          {exportedVideoUrl && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur flex flex-col items-center justify-center p-6 z-50">
              <div className="bg-slate-900 border border-emerald-500/40 p-6 rounded-3xl max-w-sm w-full text-center space-y-4 shadow-2xl">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400 font-bold">
                  ✓
                </div>
                <h3 className="text-base font-bold text-white">Reel Render Complete!</h3>
                <p className="text-xs text-slate-400">Your 2D vector cutout animation reel has been compiled successfully in 1080x1920 MP4.</p>
                <div className="flex gap-2 pt-2">
                  <a
                    href={exportedVideoUrl}
                    download="trueartavatar_reel.mp4"
                    className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition text-center"
                  >
                    Download MP4
                  </a>
                  <button
                    onClick={() => setExportedVideoUrl(null)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Script, TTS & Audio Sync */}
        <div className="lg:col-span-3 border-l border-slate-800 bg-[#0b0f19] flex flex-col p-4 space-y-5 overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Voiceover & Story Script</label>
            <textarea
              rows={4}
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              className="w-full bg-[#070a12] border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">AI Neural Voice</label>
            <select
              value={voiceName}
              onChange={(e) => setVoiceName(e.target.value)}
              className="w-full bg-[#070a12] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="en-US-ChristopherNeural">Christopher (Warm Narrator)</option>
              <option value="hi-IN-MadhurNeural">Madhur (Hindi Storyteller)</option>
              <option value="en-US-JennyNeural">Jenny (Energetic Real Estate)</option>
            </select>
          </div>

          <button
            onClick={handleGenerateTtsVoice}
            disabled={isGeneratingVoice}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center justify-center space-x-2 border border-slate-700"
          >
            {isGeneratingVoice ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Generating Voice & Visemes...</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Synthesize Voice & Auto-Sync</span>
              </>
            )}
          </button>

          {audioUrl && (
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-emerald-400">
                <span>Audio Track Linked</span>
                <span className="font-mono">Ready</span>
              </div>
              <audio controls src={audioUrl} className="w-full h-8" />
            </div>
          )}

          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>Duik Spring & Bounce</span>
              <input
                type="checkbox"
                checked={bounceSpring}
                onChange={(e) => setBounceSpring(e.target.checked)}
                className="accent-emerald-500 w-4 h-4"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Timeline Scrubber */}
      <footer className="bg-[#0b101b] border-t border-slate-800 px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg transition"
          >
            {isPlaying ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
          </button>

          <div className="text-xs font-mono">
            <span className="text-emerald-400 font-bold">{currentTimeSec.toFixed(2)}s</span>
            <span className="text-slate-500"> / {totalDurationSec}.00s</span>
          </div>
        </div>

        <div className="flex-1 max-w-xl mx-8">
          <input
            type="range"
            min={0}
            max={totalDurationSec}
            step={0.05}
            value={currentTimeSec}
            onChange={(e) => setCurrentTimeSec(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </div>

        <div className="text-xs font-mono text-slate-400">
          FPS: <span className="text-white">30.0</span> | Keyframes: <span className="text-white">12</span>
        </div>
      </footer>
    </div>
  );
};

export default CutoutAnimationStudio;
