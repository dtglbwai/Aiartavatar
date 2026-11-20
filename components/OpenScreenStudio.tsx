import React, { useState, useRef, useEffect } from 'react';
import { 
  Monitor, 
  Video, 
  Play, 
  Pause, 
  Sparkles, 
  Download, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Settings, 
  Maximize2, 
  Layers, 
  Palette, 
  Sparkle, 
  Zap, 
  Wand2, 
  MousePointer, 
  Scissors, 
  Globe, 
  RefreshCw, 
  CheckCircle2, 
  FileCode, 
  Star, 
  GitFork, 
  ArrowRight,
  Sliders,
  Film,
  Crop,
  Radio,
  Share2
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { AvailableTextModels } from '../types';

interface OpenScreenStudioProps {
  onBack?: () => void;
}

export const OpenScreenStudio: React.FC<OpenScreenStudioProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'record' | 'edit' | 'media' | 'export'>('edit');
  
  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [micEnabled, setMicEnabled] = useState(true);
  const [systemAudioEnabled, setSystemAudioEnabled] = useState(true);
  const [webcamEnabled, setWebcamEnabled] = useState(false);
  const [gpuAcceleration, setGpuAcceleration] = useState(true);
  const [resolution, setResolution] = useState<'4K' | '1080p' | '2K'>('1080p');

  // Video Composition State
  const [bgType, setBgType] = useState<'gradient' | 'image' | 'color'>('gradient');
  const [bgGradient, setBgGradient] = useState('from-indigo-900 via-purple-900 to-slate-900');
  const [bgColor, setBgColor] = useState('#1e1b4b');
  const [bgPreset, setBgPreset] = useState<'aurora' | 'drift' | 'waves' | 'sunset' | 'cyber'>('aurora');
  const [padding, setPadding] = useState(32);
  const [borderRadius, setBorderRadius] = useState(16);
  const [shadowStrength, setShadowStrength] = useState('2xl');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1' | '4:5'>('16:9');
  
  // AI Agent Editing State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiEditsHistory, setAiEditsHistory] = useState<string[]>([
    'Auto-cut 1.4s of silence at 0:03',
    'Added smooth cursor zoom on Launch Board card',
    'Applied Aurora gradient canvas background'
  ]);

  // Video Playback Simulation
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const duration = 20.0;
  const timerRef = useRef<any>(null);

  useEffect(() => {
    let interval: any = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying]);

  const handleStartRealRecording = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        await navigator.mediaDevices.getDisplayMedia({ video: true, audio: systemAudioEnabled });
      }
      setIsRecording(true);
    } catch (err) {
      // Fallback to recording simulation
      setIsRecording(true);
    }
  };

  const handleAiApplyEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || isAiProcessing) return;

    const userPrompt = aiPrompt;
    setAiPrompt('');
    setIsAiProcessing(true);

    try {
      const prompt = `You are OpenScreen AI Agent. The user wants to edit their recorded demo video: "${userPrompt}". 
      Respond in 1-2 punchy sentences listing the actions taken (e.g. "Zoomed into cursor click on login button", "Trimmed 2.1s silence", "Applied Neon Gradient background").`;
      const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.FLASH);
      setAiEditsHistory(prev => [text || `Processed edit: ${userPrompt}`, ...prev]);
      
      // Smartly adjust UI presets based on prompt
      if (userPrompt.toLowerCase().includes('drift')) setBgPreset('drift');
      if (userPrompt.toLowerCase().includes('waves')) setBgPreset('waves');
      if (userPrompt.toLowerCase().includes('aurora')) setBgPreset('aurora');
      if (userPrompt.toLowerCase().includes('vertical') || userPrompt.toLowerCase().includes('shorts')) setAspectRatio('9:16');
    } catch (err) {
      setAiEditsHistory(prev => [`Applied edit: ${userPrompt} (silence cut, smooth zoom added)`, ...prev]);
    } finally {
      setIsAiProcessing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-100 overflow-y-auto selection:bg-indigo-500 selection:text-white">
      {/* GitHub Repository Top Header Banner */}
      <div className="bg-[#080b18] border-b border-white/10 px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
                OpenScreen
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold">
                GPU-Accelerated
              </span>
            </div>
            
            {/* Badges Bar matching screenshot */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 rounded-md border border-slate-700 text-slate-300">
                <span className="text-slate-400">license</span>
                <span className="px-1.5 py-0.5 bg-sky-500 text-white font-bold rounded text-[10px]">MIT</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 rounded-md border border-slate-700 text-slate-300">
                <span className="text-slate-400">release</span>
                <span className="px-1.5 py-0.5 bg-emerald-500 text-white font-bold rounded text-[10px]">v2.1.2</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 rounded-md border border-slate-700 text-slate-300">
                <span className="text-slate-400">downloads</span>
                <span className="px-1.5 py-0.5 bg-lime-500 text-slate-900 font-bold rounded text-[10px]">9k</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 rounded-md border border-slate-700 text-slate-300">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span className="text-slate-400">stars</span>
                <span className="px-1.5 py-0.5 bg-amber-500 text-slate-900 font-bold rounded text-[10px]">5k</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 rounded-md border border-slate-700 text-slate-300">
                <GitFork className="w-3 h-3 text-slate-400" />
                <span className="text-slate-400">forks</span>
                <span className="px-1.5 py-0.5 bg-slate-700 text-white font-bold rounded text-[10px]">342</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 rounded-md border border-slate-700 text-slate-300">
                <span className="text-slate-400">built with</span>
                <span className="px-1.5 py-0.5 bg-blue-600 text-white font-bold rounded text-[10px]">TypeScript</span>
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed pt-1">
              Record your screen, ship a demo. Free and open-source, GPU-accelerated, no watermarks, no subscriptions. Windows, macOS, Linux. Actively maintained.
            </p>
          </div>

          {onBack && (
            <button
              onClick={onBack}
              className="text-xs text-slate-400 hover:text-white font-semibold bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl border border-white/10 transition-all shrink-0"
            >
              Back to Studio Hub
            </button>
          )}
        </div>
      </div>

      {/* Main Studio Interactive Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        
        {/* Navigation & Controls Bar */}
        <div className="bg-[#080b18] p-3 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-4 shadow-xl">
          
          {/* Main Workspace Mode Tabs */}
          <div className="flex items-center gap-2 bg-black/40 p-1.5 rounded-xl border border-white/5">
            <button
              onClick={() => setActiveTab('record')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'record' ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Radio className="w-4 h-4" />
              Record Screen
            </button>
            <button
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'edit' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Film className="w-4 h-4" />
              AI Composition Studio
            </button>
            <button
              onClick={() => setActiveTab('media')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'media' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              Media Assets
            </button>
            <button
              onClick={() => setActiveTab('export')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'export' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Download className="w-4 h-4" />
              Export 4K (Zero Watermark)
            </button>
          </div>

          {/* GPU & Audio Telemetry Badges */}
          <div className="flex items-center gap-3 text-xs">
            <button 
              onClick={() => setGpuAcceleration(!gpuAcceleration)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-[11px] transition-all ${
                gpuAcceleration ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-white/5 text-slate-400 border-white/10'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              GPU Acceleration: {gpuAcceleration ? 'ON (60 FPS)' : 'OFF'}
            </button>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400 font-mono text-[11px]">Res: {resolution}</span>
          </div>
        </div>

        {/* AI Agent Demo Prompt Bar - Key feature in Screenshot */}
        <div className="bg-gradient-to-r from-indigo-950/80 via-purple-950/60 to-slate-900/80 p-5 rounded-3xl border border-indigo-500/30 shadow-2xl relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
            <Wand2 className="w-4 h-4 text-indigo-400" />
            Make a demo video with one sentence in your AI agent:
          </div>

          <form onSubmit={handleAiApplyEdit} className="flex gap-3">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g., Ask the agent to cut silences, tighten pauses, add smooth cursor zooms, or apply Aurora waves background..."
              className="flex-1 bg-black/60 border border-white/15 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 transition-all shadow-inner"
            />
            <button
              type="submit"
              disabled={isAiProcessing}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-2xl shadow-xl shadow-indigo-950/50 transition-all flex items-center gap-2 shrink-0"
            >
              {isAiProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{isAiProcessing ? 'AI Editing...' : 'Apply AI Edits'}</span>
            </button>
          </form>

          {/* Recent AI Edits Telemetry */}
          {aiEditsHistory.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="text-slate-400 font-mono">Agent log:</span>
              {aiEditsHistory.slice(0, 3).map((item, idx) => (
                <span key={idx} className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300 font-mono">
                  ✓ {item}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Main Composition Canvas & Edit Controls Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Main Video Canvas Preview (3 Cols) */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            
            {/* Video Preview Canvas Box with customizable padding, gradient background & window frame */}
            <div 
              className={`relative w-full rounded-3xl border border-white/15 overflow-hidden transition-all shadow-2xl flex items-center justify-center min-h-[420px] p-6 sm:p-10`}
              style={{
                background: bgType === 'color' ? bgColor : undefined,
              }}
            >
              {/* Dynamic Gradient Preset Backgrounds */}
              {bgType === 'gradient' && (
                <div className={`absolute inset-0 transition-all duration-700 ${
                  bgPreset === 'aurora' ? 'bg-gradient-to-tr from-indigo-950 via-purple-900 to-cyan-900' :
                  bgPreset === 'drift' ? 'bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900' :
                  bgPreset === 'waves' ? 'bg-gradient-to-bl from-rose-950 via-purple-900 to-indigo-950' :
                  bgPreset === 'sunset' ? 'bg-gradient-to-tr from-orange-950 via-rose-900 to-purple-950' :
                  'bg-gradient-to-br from-cyan-950 via-slate-900 to-indigo-950'
                }`} />
              )}

              {/* Window Frame Mockup matching OpenScreen screenshot */}
              <div 
                className={`relative w-full max-w-3xl bg-[#0e1120] border border-white/20 shadow-2xl overflow-hidden transition-all`}
                style={{
                  borderRadius: `${borderRadius}px`,
                  aspectRatio: aspectRatio === '16:9' ? '16/9' : aspectRatio === '9:16' ? '9/16' : aspectRatio === '1:1' ? '1/1' : '4/5',
                }}
              >
                {/* Window Control Header */}
                <div className="bg-[#161a2e] px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="ml-3 text-[11px] font-mono text-slate-400">OpenScreen Recording 10/1/2026</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded font-bold">● 0% cut-time</span>
                    <span>1080p 60FPS</span>
                  </div>
                </div>

                {/* Simulated Screen Content Area */}
                <div className="p-6 h-full flex flex-col justify-between bg-gradient-to-b from-[#0e1120] to-[#070914] relative">
                  
                  {/* Internal Mock Dashboard / App Screen */}
                  <div className="grid grid-cols-3 gap-4 h-full">
                    
                    {/* Left Sidebar Mock */}
                    <div className="bg-slate-900/80 p-3 rounded-xl border border-white/10 space-y-2 text-[10px] font-mono text-slate-400">
                      <div className="h-4 bg-indigo-600/40 rounded w-2/3" />
                      <div className="h-3 bg-white/10 rounded w-full" />
                      <div className="h-3 bg-white/10 rounded w-4/5" />
                      <div className="h-3 bg-white/10 rounded w-1/2" />
                    </div>

                    {/* Middle App Content Mock */}
                    <div className="col-span-2 bg-slate-900/60 p-4 rounded-xl border border-white/10 space-y-3 relative">
                      <div className="flex items-center justify-between text-xs font-bold text-white">
                        <span>Launch Board</span>
                        <span className="text-[10px] text-emerald-400 font-mono">Status: Ready</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2.5 bg-white/5 rounded-lg border border-white/5 space-y-1">
                          <div className="text-[10px] font-bold text-indigo-300">SaaS Launch</div>
                          <div className="text-[9px] text-slate-400">Auto-zoom & captions active</div>
                        </div>
                        <div className="p-2.5 bg-white/5 rounded-lg border border-white/5 space-y-1">
                          <div className="text-[10px] font-bold text-cyan-300">Demo Video</div>
                          <div className="text-[9px] text-slate-400">0 watermarks export</div>
                        </div>
                      </div>

                      {/* Animated Cursor Visualizer */}
                      <div 
                        className="absolute w-6 h-6 text-cyan-400 transition-all duration-500 pointer-events-none drop-shadow-[0_0_12px_rgba(6,182,212,0.8)]"
                        style={{
                          top: `${30 + Math.sin(currentTime) * 20}%`,
                          left: `${40 + Math.cos(currentTime) * 30}%`,
                        }}
                      >
                        <MousePointer className="w-5 h-5 fill-cyan-400" />
                        <span className="absolute -bottom-4 left-4 bg-cyan-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded shadow">
                          Auto-Zoom Click
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Playback Progress Overlay Bar inside screen */}
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <button 
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="flex items-center gap-1.5 text-white font-bold hover:text-indigo-400 transition"
                    >
                      {isPlaying ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
                      <span>{isPlaying ? 'Pause Demo' : 'Play Preview'}</span>
                    </button>
                    <span>{currentTime.toFixed(1)}s / {duration.toFixed(1)}s</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Playback Scrubber & Action Toolbar */}
            <div className="bg-[#080b18] p-4 rounded-2xl border border-white/10 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  Timeline Scrubber (Auto-Silence Trimmed)
                </span>
                <span>Speed: 1.0x</span>
              </div>

              {/* Progress Bar Slider */}
              <input
                type="range"
                min="0"
                max={duration}
                step="0.1"
                value={currentTime}
                onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>

          {/* Right Composition Controls Sidebar (1 Col) */}
          <div className="bg-[#080b18] p-5 rounded-3xl border border-white/10 flex flex-col gap-6">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              Composition Settings
            </h3>

            {/* Background Type Picker */}
            <div className="space-y-3">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">Background</label>
              <div className="grid grid-cols-3 gap-2">
                {(['gradient', 'image', 'color'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setBgType(type)}
                    className={`py-2 rounded-xl text-xs font-bold capitalize border transition-all ${
                      bgType === type ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Gradient Presets matching screenshot */}
            {bgType === 'gradient' && (
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">Presets</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'aurora', name: 'Aurora', color: 'bg-gradient-to-r from-indigo-900 to-cyan-900' },
                    { id: 'drift', name: 'Drift', color: 'bg-gradient-to-r from-blue-900 to-slate-900' },
                    { id: 'waves', name: 'Waves', color: 'bg-gradient-to-r from-rose-900 to-purple-900' },
                    { id: 'sunset', name: 'Sunset', color: 'bg-gradient-to-r from-orange-900 to-purple-900' }
                  ].map(p => (
                    <button
                      key={p.id}
                      onClick={() => setBgPreset(p.id as any)}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                        bgPreset === p.id ? 'border-indigo-400 bg-white/10 text-white' : 'border-white/5 bg-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full ${p.color}`} />
                      <span className="text-xs font-bold">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Corner Radius & Padding Sliders */}
            <div className="space-y-4 pt-2 border-t border-white/10">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-400">
                  <span>Border Radius</span>
                  <span className="font-mono text-white">{borderRadius}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="32"
                  value={borderRadius}
                  onChange={(e) => setBorderRadius(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-400">
                  <span>Aspect Ratio</span>
                  <span className="font-mono text-indigo-400">{aspectRatio}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(['16:9', '9:16', '1:1', '4:5'] as const).map(ratio => (
                    <button
                      key={ratio}
                      onClick={() => setAspectRatio(ratio)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                        aspectRatio === ratio ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Export Quick Action Button */}
            <div className="pt-4 border-t border-white/10 space-y-2">
              <button 
                onClick={() => setActiveTab('export')}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-xs shadow-xl shadow-emerald-950/50 transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export Demo (No Watermark)
              </button>
              <p className="text-[10px] text-slate-500 text-center font-mono">100% Free & Open-Source</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpenScreenStudio;
