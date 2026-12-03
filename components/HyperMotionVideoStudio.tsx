import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Code,
  Film,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Download,
  Sparkles,
  Video,
  Cpu,
  Scissors,
  Gauge,
  Zap,
  Copy,
  Check,
  FileCode,
  ShieldCheck,
  AlertTriangle,
  Wrench,
  Upload,
  AlertCircle,
  Loader2,
  Layers,
} from 'lucide-react';
import {
  parseCompositionClips,
  lintCompositionHtml,
  autoFixCompositionHtml,
  buildSeekableHtmlDocument,
  rasterizeCompositionFrameToPng,
  buildFfmpegCommandPreview,
  readFileAsBase64,
  base64ToBlobUrl,
} from '../utils/deterministicVideoEngine';

interface TemplatePreset {
  id: string;
  name: string;
  duration: number;
  fps: number;
  resolution: '1080p' | 'shorts';
  htmlCode: string;
}

const TEMPLATES: TemplatePreset[] = [
  {
    id: 'code-walkthrough',
    name: 'Code Diff Walkthrough',
    duration: 5,
    fps: 30,
    resolution: '1080p',
    htmlCode: `<style>
  @keyframes revealLine {
    0% { opacity: 0.15; transform: translateX(-18px); }
    100% { opacity: 1; transform: translateX(0); }
  }
</style>
<div class="viewport" style="background:#070a14;color:#e2e8f0;font-family:monospace;padding:48px;display:flex;flex-direction:column;justify-content:center;gap:20px;">
  <div class="clip" data-start="0" data-duration="5" data-track-index="0" data-label="Editor Window" data-transition="fade"
       style="background:#0f1629;border:1px solid #1e293b;border-radius:14px;padding:28px;">
    <div style="color:#38bdf8;font-size:14px;font-weight:700;margin-bottom:14px;">pipeline_engine.ts</div>
    <div class="clip" data-start="0.4" data-duration="4.6" data-track-index="1" data-label="Import Line" data-transition="fade"
         style="font-size:18px;line-height:1.7;animation:revealLine 0.8s ease-out both;">
      <span style="color:#f472b6;">import</span> { captureFrame, compileVideo } <span style="color:#f472b6;">from</span> <span style="color:#a3e635;">'./media-codec'</span>;
    </div>
    <div class="clip" data-start="1.4" data-duration="3.6" data-track-index="1" data-label="Capture Call" data-transition="fade"
         style="margin-top:8px;padding:8px 12px;background:rgba(16,185,129,0.12);border-radius:6px;font-size:18px;color:#6ee7b7;animation:revealLine 0.8s 1.2s ease-out both;">
      + const frames = await seekTimeline(composition, { fps: 30 });
    </div>
    <div class="clip" data-start="2.5" data-duration="2.5" data-track-index="2" data-label="FFmpeg Encode" data-transition="fade"
         style="margin-top:8px;padding:8px 12px;background:rgba(56,189,248,0.12);border-radius:6px;font-size:18px;color:#7dd3fc;animation:revealLine 0.8s 2.2s ease-out both;">
      + return await transcodeSequence(frames, { codec: 'libx264', crf: 18 });
    </div>
  </div>
</div>`,
  },
  {
    id: 'kinetic-title',
    name: 'Kinetic Title Card',
    duration: 4,
    fps: 30,
    resolution: '1080p',
    htmlCode: `<style>
  @keyframes titleSlide {
    0% { opacity: 0; transform: translateY(28px) scale(0.96); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
</style>
<div class="viewport" style="background:linear-gradient(135deg,#050814,#0f172a);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:sans-serif;padding:48px;">
  <div class="clip" data-start="0" data-duration="4" data-track-index="0" data-label="Studio Kicker" data-transition="fade"
       style="font-size:16px;letter-spacing:5px;text-transform:uppercase;color:#38bdf8;font-weight:700;margin-bottom:16px;">
    TrueArtAvatar Motion Codec
  </div>
  <h1 class="clip" data-start="0.5" data-duration="3.5" data-track-index="1" data-label="Hero Headline" data-transition="fade"
      style="font-size:68px;font-weight:800;line-height:1.08;color:#f8fafc;animation:titleSlide 1s 0.4s ease-out both;">
    Write Web Code.<br/>Compile Real Video.
  </h1>
  <p class="clip" data-start="1.4" data-duration="2.6" data-track-index="2" data-label="Subhead" data-transition="fade"
     style="margin-top:20px;font-size:22px;color:#94a3b8;max-width:680px;">
    Deterministic frame-exact CSS/SVG timelines encoded natively with H.264, VP9, and ProRes.
  </p>
</div>`,
  },
  {
    id: 'telemetry-bars',
    name: 'Data Growth Chart',
    duration: 5,
    fps: 30,
    resolution: '1080p',
    htmlCode: `<style>
  @keyframes growBar {
    0% { transform: scaleY(0.1); }
    100% { transform: scaleY(1); }
  }
</style>
<div class="viewport" style="background:#080c18;padding:56px;font-family:sans-serif;display:flex;flex-direction:column;justify-content:center;color:#f8fafc;">
  <div class="clip" data-start="0" data-duration="5" data-track-index="0" data-label="Metric Header" data-transition="fade" style="margin-bottom:32px;">
    <div style="font-size:14px;color:#38bdf8;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Render Throughput Growth</div>
    <div style="font-size:46px;font-weight:800;margin-top:6px;">4.8x Faster Output</div>
  </div>
  <div class="clip" data-start="0.4" data-duration="4.6" data-track-index="1" data-label="Chart Columns" data-transition="fade"
       style="display:flex;align-items:flex-end;gap:20px;height:260px;border-bottom:1px solid #334155;padding-bottom:8px;">
    <div style="flex:1;height:35%;background:#334155;border-radius:8px 8px 0 0;transform-origin:bottom;animation:growBar 1.2s ease-out both;"></div>
    <div style="flex:1;height:52%;background:#0284c7;border-radius:8px 8px 0 0;transform-origin:bottom;animation:growBar 1.4s 0.2s ease-out both;"></div>
    <div style="flex:1;height:74%;background:#0ea5e9;border-radius:8px 8px 0 0;transform-origin:bottom;animation:growBar 1.6s 0.4s ease-out both;"></div>
    <div style="flex:1;height:96%;background:#10b981;border-radius:8px 8px 0 0;transform-origin:bottom;animation:growBar 1.8s 0.6s ease-out both;"></div>
  </div>
</div>`,
  },
];

export const HyperMotionVideoStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'editor' | 'lint' | 'transcoder' | 'ai_prompter'>('editor');

  // Motion canvas state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(TEMPLATES[0].id);
  const [htmlCode, setHtmlCode] = useState<string>(TEMPLATES[0].htmlCode);
  const [fps, setFps] = useState<number>(30);
  const [duration, setDuration] = useState<number>(5);
  const [resolutionPreset, setResolutionPreset] = useState<'1080p' | '720p' | 'shorts'>('720p');
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // FFmpeg Frame-Sequence Render State
  const [exportFormat, setExportFormat] = useState<'mp4' | 'webm' | 'mov' | 'gif'>('mp4');
  const [crfQuality, setCrfQuality] = useState<number>(18);
  const [transcodePreset, setTranscodePreset] = useState<'ultrafast' | 'fast' | 'medium'>('fast');
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderPhase, setRenderPhase] = useState<string>('');
  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [renderedMedia, setRenderedMedia] = useState<{
    url: string;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    ffmpegCommand: string;
  } | null>(null);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  // FFmpeg Transcoder & Probe State
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [probeData, setProbeData] = useState<any>(null);
  const [isProbing, setIsProbing] = useState<boolean>(false);
  const [transcoderAction, setTranscoderAction] = useState<'convert' | 'trim' | 'speed' | 'audio_extract'>('convert');
  const [trimStart, setTrimStart] = useState<string>('00:00:00');
  const [trimEnd, setTrimEnd] = useState<string>('00:00:04');
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.5);
  const [audioFormat, setAudioFormat] = useState<'wav' | 'mp3'>('wav');
  const [isTranscoding, setIsTranscoding] = useState<boolean>(false);
  const [transcodeResult, setTranscodeResult] = useState<{
    url: string;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    ffmpegCommand: string;
    probe: any;
  } | null>(null);

  // AI Composition Generator State
  const [aiPrompt, setAiPrompt] = useState(
    'Create a product metric launch showcase with 3 staggered headline clips, geometric accent grid, and smooth bar progression.'
  );
  const [isGeneratingCode, setIsGeneratingCode] = useState<boolean>(false);

  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const totalFrames = Math.max(1, Math.round(duration * fps));
  const currentTimeSec = currentFrame / fps;

  // Derived clips & lint audit
  const parsedClips = useMemo(() => parseCompositionClips(htmlCode), [htmlCode]);
  const lintReport = useMemo(() => lintCompositionHtml(htmlCode), [htmlCode]);

  const flashNotice = (msg: string) => {
    setCopiedNotice(msg);
    setTimeout(() => setCopiedNotice(null), 2000);
  };

  // Playback loop
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentFrame((f) => (f >= totalFrames - 1 ? 0 : f + 1));
    }, 1000 / fps);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalFrames, fps]);

  // Write isolated seekable HTML document whenever htmlCode/duration/fps changes
  useEffect(() => {
    const iframe = previewIframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(buildSeekableHtmlDocument(htmlCode, currentTimeSec, duration, fps));
    doc.close();
  }, [htmlCode, duration, fps]);

  // Deterministically seek iframe playhead whenever currentFrame updates
  useEffect(() => {
    const win = previewIframeRef.current?.contentWindow as any;
    if (win && typeof win.__seekTimeline === 'function') {
      win.__seekTimeline(currentTimeSec, duration);
    }
  }, [currentFrame, currentTimeSec, duration]);

  const getTargetDimensions = () => {
    if (resolutionPreset === 'shorts') return { width: 720, height: 1280 };
    if (resolutionPreset === '1080p') return { width: 1280, height: 720 };
    return { width: 960, height: 540 };
  };

  // Deterministic Frame Capture -> Real Server FFmpeg Compilation
  const handleCompileWithFfmpeg = async () => {
    if (isRendering) return;
    setStudioError(null);
    setRenderedMedia(null);
    setIsRendering(true);
    setRenderProgress(0);

    try {
      const { width, height } = getTargetDimensions();
      // Keep capture responsive & within server 600-frame cap cleanly
      const renderFps = Math.min(fps, 30);
      const captureCount = Math.min(240, Math.max(2, Math.round(duration * renderFps)));
      const frames: string[] = [];

      for (let i = 0; i < captureCount; i++) {
        const tSec = (i / captureCount) * duration;
        setRenderPhase(`Capturing frame ${i + 1} / ${captureCount}`);
        setRenderProgress(Math.round(((i + 1) / captureCount) * 70));
        const pngDataUrl = await rasterizeCompositionFrameToPng(
          htmlCode,
          tSec,
          duration,
          width,
          height,
          'TrueArtAvatar Motion Frame'
        );
        frames.push(pngDataUrl);
      }

      setRenderPhase('Encoding sequence with FFmpeg...');
      setRenderProgress(85);

      const res = await fetch('/api/media/render-frames', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frames,
          fps: renderFps,
          width,
          height,
          format: exportFormat,
          crf: crfQuality,
          preset: transcodePreset,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.videoBase64) {
        throw new Error(data?.error || 'FFmpeg frame compilation failed.');
      }

      const url = base64ToBlobUrl(data.videoBase64, data.mimeType);
      setRenderedMedia({
        url,
        filename: data.filename,
        mimeType: data.mimeType,
        sizeBytes: data.sizeBytes,
        ffmpegCommand: data.ffmpegCommand,
      });
      setRenderProgress(100);
      setRenderPhase('Render complete');
    } catch (err: any) {
      setStudioError(err?.message || 'Unable to compile frames with FFmpeg.');
    } finally {
      setIsRendering(false);
    }
  };

  // Upload & Probe real media file
  const handleSelectUploadFile = async (file: File) => {
    setStudioError(null);
    setTranscodeResult(null);
    setProbeData(null);
    setUploadedFile(file);
    setIsProbing(true);

    try {
      const b64 = await readFileAsBase64(file);
      setUploadedBase64(b64);

      const res = await fetch('/api/media/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileBase64: b64, filename: file.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'FFprobe inspection failed.');
      setProbeData(data.probe);
    } catch (err: any) {
      setStudioError(err?.message || 'Unable to inspect uploaded media file.');
    } finally {
      setIsProbing(false);
    }
  };

  // Use last rendered video directly as input for FFmpeg Transcoder
  const loadLastRenderIntoTranscoder = async () => {
    if (!renderedMedia) return;
    const blob = await fetch(renderedMedia.url).then((r) => r.blob());
    const file = new File([blob], renderedMedia.filename, { type: renderedMedia.mimeType });
    setActiveTab('transcoder');
    await handleSelectUploadFile(file);
  };

  // Execute real FFmpeg Transcode job
  const handleRunTranscode = async () => {
    if (!uploadedBase64 || !uploadedFile || isTranscoding) return;
    setStudioError(null);
    setTranscodeResult(null);
    setIsTranscoding(true);

    try {
      const res = await fetch('/api/media/transcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: uploadedBase64,
          filename: uploadedFile.name,
          action: transcoderAction,
          format: exportFormat,
          crf: crfQuality,
          preset: transcodePreset,
          trimStart,
          trimEnd,
          speedMultiplier,
          scalePreset: resolutionPreset,
          audioFormat,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.outputBase64) {
        throw new Error(data?.error || 'FFmpeg transcoding failed.');
      }

      setTranscodeResult({
        url: base64ToBlobUrl(data.outputBase64, data.mimeType),
        filename: data.filename,
        mimeType: data.mimeType,
        sizeBytes: data.sizeBytes,
        ffmpegCommand: data.ffmpegCommand,
        probe: data.probe,
      });
    } catch (err: any) {
      setStudioError(err?.message || 'Unable to complete FFmpeg transcode job.');
    } finally {
      setIsTranscoding(false);
    }
  };

  // Generate AI deterministic composition
  const handleGenerateAiComposition = async () => {
    if (!aiPrompt.trim() || isGeneratingCode) return;
    setStudioError(null);
    setIsGeneratingCode(true);

    try {
      const res = await fetch('/api/media/generate-composition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          resolutionPreset,
          durationSec: duration,
          fps,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.htmlCode) {
        throw new Error(data?.error || 'Failed to generate HTML motion composition.');
      }
      setHtmlCode(data.htmlCode);
      if (data.durationSec) setDuration(data.durationSec);
      if (data.fps) setFps(data.fps);
      setCurrentFrame(0);
      setActiveTab('editor');
      flashNotice(`Loaded "${data.title}"`);
    } catch (err: any) {
      setStudioError(err?.message || 'AI composition generation failed.');
    } finally {
      setIsGeneratingCode(false);
    }
  };

  const trackIndices = Array.from(new Set([0, 1, 2, ...parsedClips.map((c) => c.trackIndex)])).sort((a, b) => a - b);

  return (
    <div className="flex-1 flex flex-col bg-[#060913] text-slate-100 min-h-full overflow-y-auto">
      {/* Studio Top Bar */}
      <header className="w-full bg-[#0a0f1c] border-b border-white/10 px-6 py-3.5 sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-cyan-600 flex items-center justify-center shrink-0">
            <Film className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-white tracking-tight truncate">
              HyperMotion Frame & Codec Studio
            </h1>
            <p className="text-xs text-slate-400 truncate">
              Deterministic HTML-to-Video Engine · Multi-Track Clip Seeker · Native FFmpeg Transcoder
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {copiedNotice && (
            <span className="text-xs text-emerald-400 font-medium inline-flex items-center gap-1 px-2 whitespace-nowrap">
              <Check className="w-3.5 h-3.5" />
              {copiedNotice}
            </span>
          )}
          <div className="flex items-center bg-[#060913] p-1 rounded-lg border border-white/10">
            {[
              { id: 'editor', label: 'Motion Canvas', icon: Code },
              { id: 'lint', label: `Audit (${lintReport.errorCount})`, icon: ShieldCheck },
              { id: 'transcoder', label: 'FFmpeg Transcoder', icon: Cpu },
              { id: 'ai_prompter', label: 'AI Composer', icon: Sparkles },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === tab.id ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-5">
        {studioError && (
          <div className="bg-rose-500/10 border border-rose-500/40 text-rose-200 rounded-xl px-4 py-3 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{studioError}</span>
            </div>
            <button onClick={() => setStudioError(null)} className="text-rose-300 hover:text-white text-xs font-semibold">
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: DETERMINISTIC HTML MOTION CANVAS */}
        {activeTab === 'editor' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Viewport & Multi-Track Timeline (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[#0b101d] border border-white/10 rounded-xl overflow-hidden">
                <div className="bg-[#0e1424] border-b border-white/10 px-4 py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-slate-300">
                    <span className="font-semibold text-white">Seekable Viewport</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-400">
                      {resolutionPreset === 'shorts' ? '720x1280 (9:16)' : resolutionPreset === '1080p' ? '1280x720 (16:9)' : '960x540 (16:9)'}
                    </span>
                  </div>
                  <div className="font-mono text-slate-400 tabular-nums">
                    Frame <strong className="text-cyan-400">{currentFrame}</strong> / {totalFrames} · {currentTimeSec.toFixed(2)}s / {duration.toFixed(1)}s
                  </div>
                </div>

                <div className={`w-full bg-black relative flex items-center justify-center overflow-hidden ${resolutionPreset === 'shorts' ? 'aspect-[9/16] max-h-[460px] mx-auto' : 'aspect-video'}`}>
                  <iframe
                    ref={previewIframeRef}
                    title="Deterministic Frame Viewport"
                    className="w-full h-full border-none pointer-events-none"
                    sandbox="allow-scripts allow-same-origin"
                  />
                </div>

                {/* Scrubber Controls */}
                <div className="bg-[#070a14] px-4 py-3 border-t border-white/10 flex items-center gap-2.5">
                  <button
                    onClick={() => setIsPlaying((p) => !p)}
                    className="p-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors shrink-0"
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentFrame(0);
                    }}
                    className="p-2 bg-[#0f1628] hover:bg-white/10 text-slate-300 rounded-lg border border-white/10 shrink-0"
                    title="Reset to Frame 0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentFrame((f) => Math.max(0, f - 1));
                    }}
                    className="p-2 bg-[#0f1628] hover:bg-white/10 text-slate-300 rounded-lg border border-white/10 shrink-0"
                    title="Previous Frame"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentFrame((f) => Math.min(totalFrames, f + 1));
                    }}
                    className="p-2 bg-[#0f1628] hover:bg-white/10 text-slate-300 rounded-lg border border-white/10 shrink-0"
                    title="Next Frame"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={totalFrames}
                    value={currentFrame}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setCurrentFrame(Number(e.target.value));
                    }}
                    className="flex-1 accent-cyan-500 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-cyan-400 font-semibold tabular-nums min-w-[44px] text-right">
                    {Math.round((currentFrame / totalFrames) * 100)}%
                  </span>
                </div>
              </div>

              {/* Declarative Clip Track Inspector */}
              <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    Declarative Clip Timeline ({parsedClips.length} clips)
                  </span>
                  <span className="text-slate-400 font-mono tabular-nums">
                    Tracks: {trackIndices.length} · Total Span: {duration}s
                  </span>
                </div>

                {parsedClips.length === 0 ? (
                  <div className="text-xs text-slate-400 py-3 border border-dashed border-white/10 rounded-lg text-center">
                    No timed elements found. Add <code className="text-cyan-300">class="clip" data-start="0" data-duration="3"</code> to markup elements.
                  </div>
                ) : (
                  <div className="space-y-2 relative">
                    {trackIndices.map((trackIdx) => {
                      const trackClips = parsedClips.filter((c) => c.trackIndex === trackIdx);
                      return (
                        <div key={trackIdx} className="flex items-center gap-2 text-[11px]">
                          <span className="w-14 font-mono text-slate-400 shrink-0">Track {trackIdx}</span>
                          <div className="flex-1 h-7 bg-[#060913] border border-white/10 rounded relative overflow-hidden">
                            {/* Playhead needle */}
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-rose-400 z-10 pointer-events-none"
                              style={{ left: `${Math.min(100, (currentTimeSec / duration) * 100)}%` }}
                            />
                            {trackClips.map((clip) => {
                              const leftPct = Math.min(100, (clip.startSec / duration) * 100);
                              const widthPct = Math.max(4, Math.min(100 - leftPct, (clip.durationSec / duration) * 100));
                              const isActiveNow =
                                currentTimeSec >= clip.startSec &&
                                currentTimeSec <= clip.startSec + clip.durationSec;
                              return (
                                <button
                                  key={clip.id}
                                  onClick={() => {
                                    setIsPlaying(false);
                                    setCurrentFrame(Math.round(clip.startSec * fps));
                                  }}
                                  title={`${clip.label} (${clip.startSec}s -> ${(clip.startSec + clip.durationSec).toFixed(1)}s)`}
                                  className={`absolute top-1 bottom-1 rounded px-1.5 text-[10px] truncate text-left font-medium border ${
                                    isActiveNow
                                      ? 'bg-cyan-600/35 border-cyan-400 text-white'
                                      : 'bg-slate-800/80 border-white/15 text-slate-300 hover:bg-slate-700'
                                  }`}
                                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                                >
                                  {clip.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Real Server-Side FFmpeg Render Card */}
              <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">FFmpeg Frame Sequence Renderer</h3>
                    <p className="text-xs text-slate-400">
                      Captures deterministic PNG frames at exact timestamps and compiles via server FFmpeg.
                    </p>
                  </div>
                  <button
                    onClick={handleCompileWithFfmpeg}
                    disabled={isRendering}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {isRendering ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                    <span>{isRendering ? `Rendering ${renderProgress}%` : `Render ${exportFormat.toUpperCase()} via FFmpeg`}</span>
                  </button>
                </div>

                {isRendering && (
                  <div className="space-y-1.5">
                    <div className="w-full bg-[#060913] rounded-full h-2 overflow-hidden border border-white/10">
                      <div className="bg-cyan-500 h-full transition-all duration-150" style={{ width: `${renderProgress}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                      <span>{renderPhase}</span>
                      <span>{renderProgress}%</span>
                    </div>
                  </div>
                )}

                {renderedMedia && (
                  <div className="bg-[#060913] border border-emerald-500/30 rounded-lg p-3 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-emerald-300 font-semibold">
                        Compiled: {renderedMedia.filename} · {(renderedMedia.sizeBytes / 1024).toFixed(1)} KB
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={loadLastRenderIntoTranscoder}
                          className="px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-[11px] text-slate-200 whitespace-nowrap"
                        >
                          Send to FFmpeg Transcoder
                        </button>
                        <a
                          href={renderedMedia.url}
                          download={renderedMedia.filename}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-semibold text-[11px] inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download {exportFormat.toUpperCase()}</span>
                        </a>
                      </div>
                    </div>

                    {renderedMedia.mimeType === 'image/gif' ? (
                      <img src={renderedMedia.url} alt="Rendered GIF preview" className="w-full max-h-64 object-contain rounded border border-white/10" />
                    ) : (
                      <video controls src={renderedMedia.url} className="w-full max-h-64 rounded border border-white/10 bg-black" />
                    )}

                    <div className="text-[11px] font-mono text-slate-400 break-all">
                      {renderedMedia.ffmpegCommand}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Templates, HTML Markup & Codec Config (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-2.5">
                <span className="text-xs font-semibold text-white block">Motion Templates</span>
                <div className="grid grid-cols-3 gap-2">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSelectedTemplateId(t.id);
                        setHtmlCode(t.htmlCode);
                        setDuration(t.duration);
                        setFps(t.fps);
                        setCurrentFrame(0);
                      }}
                      className={`px-2.5 py-2 rounded-lg border text-xs font-semibold text-left truncate transition-colors ${
                        selectedTemplateId === t.id
                          ? 'bg-cyan-600/20 border-cyan-500 text-cyan-200'
                          : 'bg-[#060913] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                    Seekable HTML / CSS Markup
                  </span>
                  <button
                    onClick={() => setActiveTab('lint')}
                    className={`text-[11px] font-mono ${lintReport.valid ? 'text-emerald-400' : 'text-amber-400'} hover:underline`}
                  >
                    {lintReport.valid ? 'Lint: Passed' : `Lint: ${lintReport.errorCount} Errors, ${lintReport.warningCount} Warnings`}
                  </button>
                </div>
                <textarea
                  value={htmlCode}
                  onChange={(e) => setHtmlCode(e.target.value)}
                  rows={15}
                  className="w-full bg-[#060913] border border-white/10 rounded-lg p-3 text-xs text-cyan-200 font-mono focus:border-cyan-500 outline-none resize-none"
                />
              </div>

              <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">FPS</label>
                  <select
                    value={fps}
                    onChange={(e) => setFps(Number(e.target.value))}
                    className="w-full bg-[#060913] border border-white/10 rounded-lg p-2 text-white font-mono outline-none"
                  >
                    <option value={24}>24 FPS</option>
                    <option value={30}>30 FPS</option>
                    <option value={60}>60 FPS</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Duration (s)</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={duration}
                    onChange={(e) => setDuration(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    className="w-full bg-[#060913] border border-white/10 rounded-lg p-2 text-white font-mono outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Container</label>
                  <select
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as any)}
                    className="w-full bg-[#060913] border border-white/10 rounded-lg p-2 text-white font-mono outline-none"
                  >
                    <option value="mp4">MP4 (H.264)</option>
                    <option value="webm">WebM (VP9)</option>
                    <option value="mov">MOV (ProRes)</option>
                    <option value="gif">GIF</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Aspect / Size</label>
                  <select
                    value={resolutionPreset}
                    onChange={(e) => setResolutionPreset(e.target.value as any)}
                    className="w-full bg-[#060913] border border-white/10 rounded-lg p-2 text-white font-mono outline-none"
                  >
                    <option value="720p">540p (Fast)</option>
                    <option value="1080p">720p HD</option>
                    <option value="shorts">9:16 Vertical</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMPOSITION LINTER & READINESS AUDIT */}
        {activeTab === 'lint' && (
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="bg-[#0b101d] border border-white/10 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className={`w-4 h-4 ${lintReport.valid ? 'text-emerald-400' : 'text-amber-400'}`} />
                  <span>Deterministic Composition Linter</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1 tabular-nums">
                  {lintReport.clipCount} Timed Clips · Computed Max Span {lintReport.totalComputedDurationSec}s · {lintReport.errorCount} Errors · {lintReport.warningCount} Warnings
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(JSON.stringify(lintReport, null, 2));
                    flashNotice('Audit JSON copied');
                  }}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 rounded-lg inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Audit JSON</span>
                </button>
                <button
                  onClick={() => {
                    const fixed = autoFixCompositionHtml(htmlCode);
                    setHtmlCode(fixed);
                    flashNotice('Auto-fixed clip rules');
                  }}
                  className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Auto-Fix Clip Rules</span>
                </button>
              </div>
            </div>

            {lintReport.issues.length === 0 ? (
              <div className="bg-[#0b101d] border border-emerald-500/30 rounded-xl p-8 text-center space-y-2">
                <Check className="w-8 h-8 text-emerald-400 mx-auto" />
                <h3 className="text-sm font-bold text-white">All Deterministic Checks Passed</h3>
                <p className="text-xs text-slate-400">
                  Your composition contains zero live timers, imperative playback calls, or broken clip timing attributes.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {lintReport.issues.map((issue, i) => (
                  <div key={i} className="bg-[#0b101d] border border-white/10 rounded-xl p-4 flex items-start gap-3 text-xs">
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        issue.severity === 'error' ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-white">{issue.ruleId}</span>
                        <span className={issue.severity === 'error' ? 'text-rose-400' : 'text-amber-400'}>
                          {issue.severity}
                        </span>
                      </div>
                      <p className="text-slate-200">{issue.message}</p>
                      <p className="text-slate-400">Fix: {issue.suggestion}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REAL SERVER-SIDE FFMPEG TRANSCODER & PROBE */}
        {activeTab === 'transcoder' && (
          <div className="max-w-5xl mx-auto space-y-5">
            <div className="bg-[#0b101d] border border-white/10 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <span>Native FFmpeg Transcoder & FFprobe Inspector</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Inspect real streams with ffprobe and transcode, trim, time-stretch, or extract lossless audio on server FFmpeg.
                  </p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white rounded-lg inline-flex items-center gap-2"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadedFile ? uploadedFile.name : 'Upload Media File'}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*,audio/*,.mp4,.webm,.mov,.mkv,.avi,.mp3,.wav"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleSelectUploadFile(f);
                  }}
                />
              </div>

              {/* FFprobe Metadata Readout */}
              {isProbing && (
                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                  <span>Inspecting container and streams with ffprobe...</span>
                </div>
              )}

              {probeData && (
                <div className="bg-[#060913] border border-white/10 rounded-lg p-4 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300 font-mono tabular-nums">
                    <span>Format: {probeData.format?.format_long_name || probeData.format?.format_name || 'Unknown'}</span>
                    <span>Duration: {Number(probeData.format?.duration || 0).toFixed(2)}s</span>
                    <span>Size: {((Number(probeData.format?.size || 0)) / 1024).toFixed(1)} KB</span>
                  </div>
                  {Array.isArray(probeData.streams) && (
                    <div className="overflow-x-auto pt-1">
                      <table className="w-full text-left font-mono text-[11px]">
                        <thead>
                          <tr className="border-b border-white/10 text-slate-400">
                            <th className="py-1.5 pr-3">Stream</th>
                            <th className="py-1.5 pr-3">Codec</th>
                            <th className="py-1.5 pr-3">Geometry / Rate</th>
                            <th className="py-1.5">Pixel / Sample</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-slate-200 tabular-nums">
                          {probeData.streams.map((st: any, idx: number) => (
                            <tr key={idx}>
                              <td className="py-1.5 pr-3">#{st.index} ({st.codec_type})</td>
                              <td className="py-1.5 pr-3">{st.codec_name}</td>
                              <td className="py-1.5 pr-3">
                                {st.width ? `${st.width}x${st.height} · ${st.r_frame_rate}` : `${st.sample_rate || '-'} Hz`}
                              </td>
                              <td className="py-1.5">{st.pix_fmt || `${st.channels || '-'} ch`}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Operation Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'convert', label: 'Format Transcode', icon: Video },
                  { id: 'trim', label: 'Precision Trim (-ss/-to)', icon: Scissors },
                  { id: 'speed', label: 'Speed Ramp (setpts)', icon: Gauge },
                  { id: 'audio_extract', label: 'Extract Audio (-vn)', icon: Zap },
                ].map((act) => (
                  <button
                    key={act.id}
                    onClick={() => setTranscoderAction(act.id as any)}
                    className={`p-3 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1.5 transition-colors ${
                      transcoderAction === act.id
                        ? 'bg-cyan-600/20 border-cyan-500 text-white'
                        : 'bg-[#060913] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <act.icon className="w-4 h-4" />
                    <span>{act.label}</span>
                  </button>
                ))}
              </div>

              <div className="bg-[#060913] border border-white/10 rounded-lg p-4 space-y-4 text-xs">
                {transcoderAction === 'convert' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-slate-400 block mb-1">Output Container & Codec</label>
                      <select
                        value={exportFormat}
                        onChange={(e) => setExportFormat(e.target.value as any)}
                        className="w-full bg-[#0b101d] border border-white/10 rounded-lg p-2 text-white outline-none"
                      >
                        <option value="mp4">MP4 (H.264 / AAC)</option>
                        <option value="webm">WebM (VP9 / Opus)</option>
                        <option value="mov">MOV (ProRes 422)</option>
                        <option value="gif">Animated GIF</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">CRF Quality ({crfQuality})</label>
                      <input
                        type="range"
                        min={14}
                        max={28}
                        value={crfQuality}
                        onChange={(e) => setCrfQuality(Number(e.target.value))}
                        className="w-full accent-cyan-500 mt-2"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Encoder Speed Preset</label>
                      <select
                        value={transcodePreset}
                        onChange={(e) => setTranscodePreset(e.target.value as any)}
                        className="w-full bg-[#0b101d] border border-white/10 rounded-lg p-2 text-white outline-none"
                      >
                        <option value="ultrafast">UltraFast</option>
                        <option value="fast">Fast</option>
                        <option value="medium">Medium</option>
                      </select>
                    </div>
                  </div>
                )}

                {transcoderAction === 'trim' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-slate-400 block mb-1">Start Timestamp (-ss)</label>
                      <input
                        value={trimStart}
                        onChange={(e) => setTrimStart(e.target.value)}
                        className="w-full bg-[#0b101d] border border-white/10 rounded-lg p-2 text-white font-mono outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">End Timestamp (-to)</label>
                      <input
                        value={trimEnd}
                        onChange={(e) => setTrimEnd(e.target.value)}
                        className="w-full bg-[#0b101d] border border-white/10 rounded-lg p-2 text-white font-mono outline-none"
                      />
                    </div>
                  </div>
                )}

                {transcoderAction === 'speed' && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-slate-300 tabular-nums">
                      <span>Velocity Multiplier (setpts + atempo)</span>
                      <span className="font-mono font-bold text-cyan-400">{speedMultiplier}x</span>
                    </div>
                    <input
                      type="range"
                      min={0.25}
                      max={4}
                      step={0.25}
                      value={speedMultiplier}
                      onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>
                )}

                {transcoderAction === 'audio_extract' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-slate-400 block mb-1">Audio Format</label>
                      <select
                        value={audioFormat}
                        onChange={(e) => setAudioFormat(e.target.value as any)}
                        className="w-full bg-[#0b101d] border border-white/10 rounded-lg p-2 text-white outline-none"
                      >
                        <option value="wav">Uncompressed PCM WAV (44.1kHz)</option>
                        <option value="mp3">MP3 (320 kbps)</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-black border border-white/10 rounded-lg p-3 font-mono text-xs text-emerald-400 flex items-center justify-between gap-3">
                <code className="break-all">
                  {buildFfmpegCommandPreview({
                    action: transcoderAction,
                    format: exportFormat,
                    crf: crfQuality,
                    preset: transcodePreset,
                    trimStart,
                    trimEnd,
                    speedMultiplier,
                  })}
                </code>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      buildFfmpegCommandPreview({
                        action: transcoderAction,
                        format: exportFormat,
                        crf: crfQuality,
                        preset: transcodePreset,
                        trimStart,
                        trimEnd,
                        speedMultiplier,
                      })
                    );
                    flashNotice('FFmpeg command copied');
                  }}
                  className="px-2.5 py-1 bg-white/10 hover:bg-white/15 text-white rounded text-[11px] shrink-0"
                >
                  Copy
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleRunTranscode}
                  disabled={!uploadedBase64 || isTranscoding}
                  className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2"
                >
                  {isTranscoding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  <span>{isTranscoding ? 'Running Server FFmpeg...' : 'Run Real FFmpeg Job'}</span>
                </button>
              </div>

              {transcodeResult && (
                <div className="bg-[#060913] border border-emerald-500/30 rounded-lg p-4 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-emerald-300 font-semibold tabular-nums">
                      Completed: {transcodeResult.filename} · {(transcodeResult.sizeBytes / 1024).toFixed(1)} KB
                    </span>
                    <a
                      href={transcodeResult.url}
                      download={transcodeResult.filename}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Output</span>
                    </a>
                  </div>
                  {transcodeResult.mimeType.startsWith('audio/') ? (
                    <audio controls src={transcodeResult.url} className="w-full" />
                  ) : transcodeResult.mimeType === 'image/gif' ? (
                    <img src={transcodeResult.url} alt="Processed GIF" className="w-full max-h-64 object-contain rounded" />
                  ) : (
                    <video controls src={transcodeResult.url} className="w-full max-h-64 rounded bg-black" />
                  )}
                  <div className="text-[11px] font-mono text-slate-400 break-all">{transcodeResult.ffmpegCommand}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: AI COMPOSITION GENERATOR */}
        {activeTab === 'ai_prompter' && (
          <div className="max-w-3xl mx-auto">
            <div className="bg-[#0b101d] border border-white/10 rounded-xl p-6 space-y-5">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>AI Deterministic Motion Composition Author</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Describe any multi-clip motion graphic. Gemini authors seekable <code className="text-cyan-300">class="clip"</code> markup ready for live timeline scrubbing and FFmpeg rendering.
                </p>
              </div>

              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                rows={4}
                placeholder="Describe scenes, typography reveals, chart progressions, or terminal walkthroughs..."
                className="w-full bg-[#060913] border border-white/10 rounded-xl p-3.5 text-xs text-white focus:border-cyan-500 outline-none resize-none"
              />

              <button
                onClick={handleGenerateAiComposition}
                disabled={isGeneratingCode || !aiPrompt.trim()}
                className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl font-semibold text-xs inline-flex items-center justify-center gap-2"
              >
                {isGeneratingCode ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{isGeneratingCode ? 'Synthesizing Seekable Clips...' : 'Generate Motion Composition'}</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default HyperMotionVideoStudio;
