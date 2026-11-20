import React, { useState, useEffect, useRef } from 'react';
import {
  Code,
  Film,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Sliders,
  Download,
  Sparkles,
  Terminal,
  Video,
  Layers,
  Settings,
  RefreshCw,
  Copy,
  Check,
  FileCode,
  Scissors,
  Zap,
  Cpu,
  Monitor,
  Flame,
  Gauge,
  ArrowRight
} from 'lucide-react';
import { geminiService } from '../services/geminiService';

// Preset Animation Templates
interface TemplatePreset {
  id: string;
  name: string;
  category: 'code' | 'kinetic' | 'product' | 'chart';
  duration: number; // in seconds
  fps: number;
  width: number;
  height: number;
  htmlCode: string;
}

const TEMPLATES: TemplatePreset[] = [
  {
    id: 'code-walkthrough',
    name: 'Terminal Code Walkthrough & Diff',
    category: 'code',
    duration: 6,
    fps: 60,
    width: 1920,
    height: 1080,
    htmlCode: `<div class="viewport" style="background:#090a14;color:#00f0ff;font-family:'Fira Code',monospace;padding:48px;height:100%;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box;">
  <div style="background:#13152c;border:1px solid #2d3266;border-radius:16px;overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,0.8);">
    <div style="background:#1d2042;padding:12px 20px;display:flex;gap:8px;align-items:center;">
      <span style="width:12px;height:12px;border-radius:50%;background:#ff5f56;display:inline-block;"></span>
      <span style="width:12px;height:12px;border-radius:50%;background:#ffbd2e;display:inline-block;"></span>
      <span style="width:12px;height:12px;border-radius:50%;background:#27c93f;display:inline-block;"></span>
      <span style="color:#8b93cf;font-size:12px;margin-left:12px;font-weight:bold;">neural_engine.ts</span>
    </div>
    <div style="padding:28px;font-size:18px;line-height:1.7;">
      <div style="color:#6c76b8;">// Agent-Native Frame Synchronization Engine</div>
      <div><span style="color:#ff79c6;">import</span> { <span style="color:#50fa7b;">renderFrame</span>, <span style="color:#50fa7b;">transcodeStream</span> } <span style="color:#ff79c6;">from</span> <span style="color:#f1fa8c;">'@core/motion'</span>;</div>
      <br/>
      <div><span style="color:#ff79c6;">export async function</span> <span style="color:#8be9fd;">compileVideo</span>(<span style="color:#ffb86c;">htmlDocument</span>: <span style="color:#8be9fd;">string</span>) {</div>
      <div style="padding-left:24px;background:#50fa7b15;border-left:3px solid #50fa7b;"><span style="color:#6272a4;">+ </span><span style="color:#ff79c6;">const</span> timeline = <span style="color:#ff79c6;">await</span> headlessBrowser.<span style="color:#50fa7b;">captureFrames</span>(60);</div>
      <div style="padding-left:24px;background:#50fa7b15;border-left:3px solid #50fa7b;"><span style="color:#6272a4;">+ </span><span style="color:#ff79c6;">return await</span> codecTranscoder.<span style="color:#50fa7b;">encodeMP4</span>(timeline, { crf: 18 });</div>
      <div>}</div>
    </div>
  </div>
</div>`
  },
  {
    id: 'kinetic-typography',
    name: 'Kinetic Typography & Brand Pulse',
    category: 'kinetic',
    duration: 5,
    fps: 60,
    width: 1920,
    height: 1080,
    htmlCode: `<div class="viewport" style="background:#050711;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;color:#ffffff;text-align:center;">
  <div style="font-size:14px;letter-spacing:6px;text-transform:uppercase;color:#818cf8;font-weight:900;margin-bottom:16px;">
    NEXT-GEN MOTION ENGINE
  </div>
  <h1 style="font-size:76px;font-weight:900;line-height:1.05;margin:0;background:linear-gradient(135deg,#60a5fa,#c084fc,#f43f5e);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
    Write HTML.<br/>Render Cinema.
  </h1>
  <p style="color:#94a3b8;font-size:22px;max-width:640px;margin-top:24px;line-height:1.5;">
    Deterministic frame-by-frame HTML/CSS animation compiled through our high-throughput transcoding pipeline.
  </p>
</div>`
  },
  {
    id: 'product-feature',
    name: 'SaaS Metric Growth & Data Chart',
    category: 'chart',
    duration: 6,
    fps: 60,
    width: 1920,
    height: 1080,
    htmlCode: `<div class="viewport" style="background:#090d16;height:100%;padding:60px;box-sizing:border-box;font-family:sans-serif;display:flex;flex-direction:column;justify-content:center;">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:36px;">
    <div>
      <span style="color:#38bdf8;font-size:14px;font-weight:800;letter-spacing:2px;text-transform:uppercase;">Monthly ARR Velocity</span>
      <h2 style="color:#ffffff;font-size:48px;font-weight:900;margin:6px 0 0 0;">$1,840,000 <span style="color:#4ade80;font-size:20px;">+142%</span></h2>
    </div>
    <span style="background:#1e293b;color:#cbd5e1;padding:8px 16px;border-radius:20px;font-size:13px;font-weight:bold;">Realtime Sync</span>
  </div>
  <div style="display:flex;align-items:flex-end;gap:18px;height:240px;padding-top:20px;border-bottom:2px solid #1e293b;">
    <div style="flex:1;background:linear-gradient(to top,#38bdf8,#818cf8);height:35%;border-radius:8px 8px 0 0;"></div>
    <div style="flex:1;background:linear-gradient(to top,#38bdf8,#818cf8);height:48%;border-radius:8px 8px 0 0;"></div>
    <div style="flex:1;background:linear-gradient(to top,#38bdf8,#818cf8);height:62%;border-radius:8px 8px 0 0;"></div>
    <div style="flex:1;background:linear-gradient(to top,#38bdf8,#818cf8);height:78%;border-radius:8px 8px 0 0;"></div>
    <div style="flex:1;background:linear-gradient(to top,#4ade80,#38bdf8);height:100%;border-radius:8px 8px 0 0;box-shadow:0 0 30px rgba(56,189,248,0.4);"></div>
  </div>
</div>`
  }
];

export const HyperMotionVideoStudio: React.FC = () => {
  // Active Mode
  const [activeTab, setActiveTab] = useState<'editor' | 'transcoder' | 'ai_prompter'>('editor');

  // Animation & Frame Pipeline State
  const [selectedTemplate, setSelectedTemplate] = useState<TemplatePreset>(TEMPLATES[0]);
  const [htmlCode, setHtmlCode] = useState(TEMPLATES[0].htmlCode);
  const [fps, setFps] = useState(60);
  const [duration, setDuration] = useState(6);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Transcoding Options
  const [exportFormat, setExportFormat] = useState<'mp4' | 'webm' | 'prores' | 'gif'>('mp4');
  const [resolutionPreset, setResolutionPreset] = useState<'1080p' | '4k' | 'shorts'>('1080p');
  const [crfQuality, setCrfQuality] = useState(18);
  const [transcodePreset, setTranscodePreset] = useState<'ultrafast' | 'medium' | 'veryslow'>('medium');
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderedVideoUrl, setRenderedVideoUrl] = useState<string | null>(null);

  // AI Prompt State
  const [aiPrompt, setAiPrompt] = useState('Create a modern kinetic typography title card for a cyber-security product launch with glowing neon accents');
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);

  // Transcoder Video Tool State (Media Processing)
  const [transcoderAction, setTranscoderAction] = useState<'convert' | 'trim' | 'speed' | 'audio_extract'>('convert');
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [trimStart, setTrimStart] = useState('00:00:00');
  const [trimEnd, setTrimEnd] = useState('00:00:05');

  const totalFrames = Math.round(duration * fps);
  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);

  // Playback timer loop
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentFrame(f => {
          if (f >= totalFrames) {
            return 0;
          }
          return f + 1;
        });
      }, 1000 / fps);
    }
    return () => clearInterval(interval);
  }, [isPlaying, totalFrames, fps]);

  // Update iframe preview content
  useEffect(() => {
    if (previewIframeRef.current) {
      const doc = previewIframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                * { margin:0; padding:0; box-sizing:border-box; }
                body { background: #000; overflow: hidden; width: 100vw; height: 100vh; }
                .viewport { width: 100%; height: 100%; }
              </style>
            </head>
            <body>
              ${htmlCode}
            </body>
          </html>
        `);
        doc.close();
      }
    }
  }, [htmlCode]);

  // Render & Transcode Pipeline Simulation
  const handleStartRender = () => {
    setIsRendering(true);
    setRenderProgress(0);
    setRenderedVideoUrl(null);

    const interval = setInterval(() => {
      setRenderProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsRendering(false);
          setRenderedVideoUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
          return 100;
        }
        return p + 5;
      });
    }, 120);
  };

  // Generate HTML/CSS Animation with Gemini AI
  const handleGenerateAiAnimation = async () => {
    if (!aiPrompt.trim()) return;
    setIsGeneratingCode(true);

    try {
      const prompt = `Act as an expert frontend motion graphic animator and code-to-video engineer (HyperMotion engine).
Generate a self-contained HTML/CSS block designed to render as a motion graphic video frame.
Requirements:
- Target resolution: 1920x1080 (16:9).
- Use inline CSS styling with high visual aesthetic (dark mode, vibrant gradients, clean typography).
- Responsive and deterministic.
- User request: "${aiPrompt}".
Output ONLY the clean HTML snippet without wrapping markdown explanation or backticks.`;

      const response = await geminiService.chat(prompt, []);
      const cleanHtml = response.replace(/```html/g, '').replace(/```/g, '').trim();
      setHtmlCode(cleanHtml);
      setActiveTab('editor');
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsGeneratingCode(false);
    }
  };

  const copyGeneratedCommand = () => {
    const cmd = `media-transcoder -i input.mp4 -c:v libx264 -crf ${crfQuality} -preset ${transcodePreset} output.${exportFormat}`;
    navigator.clipboard.writeText(cmd);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#070810] text-slate-100 min-h-screen overflow-y-auto custom-scrollbar">
      {/* Header */}
      <header className="w-full bg-[#0d0e1f]/90 backdrop-blur-md border-b border-slate-800/80 px-6 py-3.5 sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-pink-500 flex items-center justify-center shadow-lg shadow-cyan-900/30">
            <Film className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">HyperMotion Studio</h1>
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-full">
                Agent-Native Video & Media Codec
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Write HTML/CSS • Render frame-accurate video • Universal media transcoding & CLI codec pipeline
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('editor')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'editor' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            HTML Motion Canvas
          </button>
          <button
            onClick={() => setActiveTab('transcoder')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'transcoder' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Media Transcoder
          </button>
          <button
            onClick={() => setActiveTab('ai_prompter')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'ai_prompter' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Video Generator
          </button>
        </div>
      </header>

      {/* Main Studio Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Tab 1: HTML Motion Canvas & Frame Scrubbing Engine */}
        {activeTab === 'editor' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Viewport Canvas & Timeline Playhead (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[#0c0d1c] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
                {/* Top Viewport Header */}
                <div className="bg-slate-900 border-b border-slate-800 px-5 py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-bold text-white">Live Frame Renderer</span>
                    <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded font-mono">
                      {resolutionPreset === 'shorts' ? '1080x1920 (9:16)' : '1920x1080 (16:9)'}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-slate-400">
                    Frame: <strong className="text-cyan-400">{currentFrame}</strong> / {totalFrames} ({(currentFrame / fps).toFixed(2)}s)
                  </span>
                </div>

                {/* Frame Preview Canvas Iframe */}
                <div className={`w-full bg-black relative flex items-center justify-center overflow-hidden ${resolutionPreset === 'shorts' ? 'aspect-[9/16] max-h-[520px]' : 'aspect-video'}`}>
                  <iframe
                    ref={previewIframeRef}
                    title="Motion Viewport"
                    className="w-full h-full border-none pointer-events-none"
                    sandbox="allow-scripts"
                  />
                </div>

                {/* Frame Scrubbing Playhead Bar */}
                <div className="bg-slate-950 p-4 border-t border-slate-800 space-y-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="p-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl shadow-lg transition-transform active:scale-95"
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                    </button>

                    <button
                      onClick={() => setCurrentFrame(0)}
                      className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors"
                      title="Reset to Frame 0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setCurrentFrame(f => Math.max(0, f - 1))}
                      className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors"
                      title="Step -1 Frame"
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setCurrentFrame(f => Math.min(totalFrames, f + 1))}
                      className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg transition-colors"
                      title="Step +1 Frame"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>

                    {/* Timeline Track Slider */}
                    <input
                      type="range"
                      min="0"
                      max={totalFrames}
                      value={currentFrame}
                      onChange={e => setCurrentFrame(Number(e.target.value))}
                      className="flex-1 accent-cyan-500 cursor-pointer"
                    />

                    <span className="text-xs font-mono text-cyan-400 font-bold min-w-[50px] text-right">
                      {Math.round((currentFrame / totalFrames) * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Render Pipeline Control Box */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Film className="w-4 h-4 text-cyan-400" /> Transcode & Render Sequence
                    </h3>
                    <p className="text-xs text-slate-400">Headless browser frame capture compiled through media transcoder</p>
                  </div>

                  <button
                    onClick={handleStartRender}
                    disabled={isRendering}
                    className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {isRendering ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Rendering... {renderProgress}%
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" /> Render {exportFormat.toUpperCase()} Video
                      </>
                    )}
                  </button>
                </div>

                {isRendering && (
                  <div className="space-y-1.5">
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full transition-all duration-150" style={{ width: `${renderProgress}%` }} />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>Capturing DOM Frames...</span>
                      <span>Speed: 4.8x • Frame {Math.round((renderProgress / 100) * totalFrames)} / {totalFrames}</span>
                    </div>
                  </div>
                )}

                {renderedVideoUrl && (
                  <div className="p-3 bg-emerald-950/30 border border-emerald-500/40 rounded-xl flex items-center justify-between text-xs text-emerald-300">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-400" /> Render Completed: <strong>animation.{exportFormat}</strong>
                    </span>
                    <a
                      href={renderedVideoUrl}
                      download={`animation.${exportFormat}`}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[11px] transition-colors"
                    >
                      Download Video
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Right: HTML/CSS Code Editor & Template Selector (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              {/* Template Buttons */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Motion Templates:</span>
                <div className="grid grid-cols-3 gap-2">
                  {TEMPLATES.map(t => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSelectedTemplate(t);
                        setHtmlCode(t.htmlCode);
                        setDuration(t.duration);
                        setFps(t.fps);
                      }}
                      className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all ${
                        selectedTemplate.id === t.id
                          ? 'bg-cyan-600/20 border-cyan-500 text-cyan-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {t.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* HTML Code Editor */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2 flex flex-col">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-cyan-400" /> HTML/CSS Frame Markup
                  </span>
                  <span className="font-mono text-[10px]">Plain HTML + CSS</span>
                </div>

                <textarea
                  value={htmlCode}
                  onChange={e => setHtmlCode(e.target.value)}
                  rows={14}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-cyan-300 font-mono focus:ring-2 focus:ring-cyan-500 outline-none resize-none custom-scrollbar"
                />
              </div>

              {/* Video Timeline Specs */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 grid grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] block">Frame Rate:</span>
                  <select
                    value={fps}
                    onChange={e => setFps(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono mt-1"
                  >
                    <option value={30}>30 FPS</option>
                    <option value={60}>60 FPS (Cinematic)</option>
                    <option value={120}>120 FPS</option>
                  </select>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] block">Duration:</span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={duration}
                    onChange={e => setDuration(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono mt-1"
                  />
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] block">Format:</span>
                  <select
                    value={exportFormat}
                    onChange={e => setExportFormat(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono mt-1"
                  >
                    <option value="mp4">MP4 (H.264)</option>
                    <option value="webm">WebM (VP9)</option>
                    <option value="prores">ProRes MOV</option>
                    <option value="gif">Animated GIF</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Universal Media Transcoder & Codec Suite */}
        {activeTab === 'transcoder' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-[#0c0d1c] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-indigo-400" /> Universal Media Codec & Video Transcoder
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  High-speed video transcoding, format conversion, trimming, time-stretching, and audio extraction pipeline.
                </p>
              </div>

              {/* Action Type Selector */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'convert', label: 'Format Transcode', icon: Video },
                  { id: 'trim', label: 'Precise Trim', icon: Scissors },
                  { id: 'speed', label: 'Speed & Motion', icon: Gauge },
                  { id: 'audio_extract', label: 'Audio Extract', icon: Zap },
                ].map(action => (
                  <button
                    key={action.id}
                    onClick={() => setTranscoderAction(action.id as any)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-1.5 ${
                      transcoderAction === action.id
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <action.icon className="w-4 h-4" />
                    <span>{action.label}</span>
                  </button>
                ))}
              </div>

              {/* Transcoder Settings Form */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                {transcoderAction === 'convert' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">Target Codec / Container:</label>
                      <select
                        value={exportFormat}
                        onChange={e => setExportFormat(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                      >
                        <option value="mp4">H.264 / MP4 (Universal)</option>
                        <option value="webm">VP9 / WebM (Web Optimized)</option>
                        <option value="prores">ProRes 422 HQ / MOV (Broadcast)</option>
                        <option value="gif">High-FPS Animated GIF</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">CRF Quality (Lower = Higher Quality):</label>
                      <input
                        type="range"
                        min="14"
                        max="28"
                        value={crfQuality}
                        onChange={e => setCrfQuality(Number(e.target.value))}
                        className="w-full accent-indigo-500 mt-2"
                      />
                      <span className="text-[10px] text-indigo-400 font-mono">CRF: {crfQuality} (Visually Lossless)</span>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">Encoding Preset:</label>
                      <select
                        value={transcodePreset}
                        onChange={e => setTranscodePreset(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                      >
                        <option value="ultrafast">UltraFast (Fastest Render)</option>
                        <option value="medium">Medium (Standard Balance)</option>
                        <option value="veryslow">VerySlow (Maximum Compression)</option>
                      </select>
                    </div>
                  </div>
                )}

                {transcoderAction === 'trim' && (
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">Start Timestamp (-ss):</label>
                      <input
                        type="text"
                        value={trimStart}
                        onChange={e => setTrimStart(e.target.value)}
                        placeholder="00:00:00"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">End Timestamp (-to):</label>
                      <input
                        type="text"
                        value={trimEnd}
                        onChange={e => setTrimEnd(e.target.value)}
                        placeholder="00:00:05"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white font-mono"
                      />
                    </div>
                  </div>
                )}

                {transcoderAction === 'speed' && (
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Speed Factor (setpts filter):</span>
                      <span className="font-bold text-cyan-400 font-mono">{speedMultiplier}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.25"
                      max="4.0"
                      step="0.25"
                      value={speedMultiplier}
                      onChange={e => setSpeedMultiplier(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>
                )}

                {transcoderAction === 'audio_extract' && (
                  <div className="text-xs text-slate-300 space-y-2">
                    <p>Extract pristine uncompressed PCM / MP3 / AAC audio streams from any video file without re-encoding video tracks.</p>
                  </div>
                )}
              </div>

              {/* CLI Command Generator Preview */}
              <div className="bg-black p-4 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 flex items-center justify-between gap-4">
                <code className="break-all">
                  media-transcoder -i input.mp4 -c:v libx264 -crf {crfQuality} -preset {transcodePreset} output.{exportFormat}
                </code>
                <button
                  onClick={copyGeneratedCommand}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[11px] font-bold transition-colors shrink-0 flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy CLI
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: AI Code-to-Video Generator */}
        {activeTab === 'ai_prompter' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-[#0c0d1c] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" /> AI Code-to-Video Generator
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Describe any video motion concept in natural language. Gemini AI writes the full deterministic HTML/CSS animation code ready for video transcoding.
                </p>
              </div>

              <div className="space-y-3">
                <textarea
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  rows={4}
                  placeholder="e.g. Generate an animated cybernetic HUD title card with pulsing neon borders and typing text..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-white focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                />

                <button
                  onClick={handleGenerateAiAnimation}
                  disabled={isGeneratingCode}
                  className="w-full py-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white rounded-2xl font-black text-xs shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isGeneratingCode ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Synthesizing Motion Frame Code...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Generate HTML Motion Scene
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default HyperMotionVideoStudio;
