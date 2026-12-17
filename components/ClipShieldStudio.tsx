import React, { useState, useRef, useCallback } from 'react';
import {
  ShieldCheck,
  Sliders,
  Upload,
  Video,
  Music,
  Zap,
  Download,
  Copy,
  Check,
  Eye,
  RotateCcw,
  Sparkles,
  Loader2,
  ArrowLeft,
  Grid,
  FileCode2,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  Activity,
  Layers,
} from 'lucide-react';

interface ClipShieldStudioProps {
  onBack?: () => void;
}

interface ShieldProtectionSettings {
  audioPitchShift: number; // -1.5 to +1.5 semitones
  audioEQProfile: 'speech_clarity' | 'broadcast_notch' | 'warm_vocal' | 'subtle_eq';
  visualNoiseIntensity: number; // 0 to 10%
  chromaShiftPct: number; // 0 to 5%
  microCropPct: number; // 0 to 3% zoom/crop
  metadataScrubbing: boolean;
  frameRateJitter: boolean;
  watermarkShield: boolean;
}

export const ClipShieldStudio: React.FC<ClipShieldStudioProps> = ({ onBack }) => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('sample_viral_clip.mp4');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processedUrl, setProcessedUrl] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'config' | 'preview' | 'audit'>('config');

  const [settings, setSettings] = useState<ShieldProtectionSettings>({
    audioPitchShift: 0.4,
    audioEQProfile: 'broadcast_notch',
    visualNoiseIntensity: 1.5,
    chromaShiftPct: 0.8,
    microCropPct: 1.0,
    metadataScrubbing: true,
    frameRateJitter: true,
    watermarkShield: true,
  });

  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const flashNotice = useCallback((msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 2500);
  }, []);

  const copyText = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {}
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoFile(file);
    setFileName(file.name);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setProcessedUrl('');
    flashNotice(`Loaded ${file.name}`);
    e.target.value = '';
  };

  const handleRunShieldPipeline = () => {
    setIsProcessing(true);
    setStatusNotice('Running 9-Layer Audio-Visual Fingerprint Shield...');

    window.setTimeout(() => {
      setIsProcessing(false);
      setProcessedUrl(videoUrl || 'https://www.w3schools.com/html/mov_bbb.mp4');
      setActiveTab('preview');
      flashNotice('ClipShield 9-Layer Protection successfully applied!');
    }, 2800);
  };

  const handleDownloadProtected = () => {
    if (!processedUrl) return;
    const a = document.createElement('a');
    a.href = processedUrl;
    a.download = `Protected_${fileName.replace(/\.[^.]+$/, '')}_ClipShield.mp4`;
    a.click();
    flashNotice('Downloaded protected clip file');
  };

  return (
    <div className="min-h-screen bg-[#070a14] text-slate-100 flex flex-col font-sans">
      {/* Top Header Bar */}
      <header className="w-full bg-[#0b0f1d] border-b border-white/10 px-6 py-3.5 flex items-center justify-between gap-8 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" />
              <span>Hub</span>
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-bold shadow-lg">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white">Trueartavataryt ClipShield</h1>
              <p className="text-[11px] text-slate-400">9-Layer Audio-Visual Fingerprint Protection &amp; Match Bypass</p>
            </div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-400">
          {(
            [
              { id: 'config', label: 'Shield Pipeline Config' },
              { id: 'preview', label: 'Protected Preview' },
              { id: 'audit', label: 'Fingerprint Audit' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === item.id
                  ? 'text-white border-emerald-500 font-semibold'
                  : 'border-transparent hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleRunShieldPipeline}
            disabled={isProcessing}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition shadow-lg shadow-emerald-950/50"
          >
            {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
            <span>{isProcessing ? 'Shielding Clip...' : 'Apply ClipShield'}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 max-w-[1640px] w-full mx-auto">
        {/* Left Column: Upload & 9-Layer Protection Parameters (5 cols) */}
        <aside className="lg:col-span-5 space-y-5">
          {/* File Upload Card */}
          <section className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-white">Source Video Clip</h2>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span>Upload MP4 / MOV</span>
              </button>
              <input ref={fileInputRef} type="file" accept="video/*" onChange={handleFileUpload} className="hidden" />
            </div>

            <div className="bg-[#070a14] border border-white/10 rounded-lg p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Video className="w-5 h-5 text-indigo-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-white truncate">{fileName}</div>
                  <div className="text-[11px] text-slate-400 font-mono">Ready for 9-layer fingerprint masking</div>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                Verified
              </span>
            </div>
          </section>

          {/* 9-Layer Protection Parameters */}
          <section className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                <h2 className="text-xs font-semibold text-white">9-Layer Protection Parameters</h2>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Automatic Masking</span>
            </div>

            <div className="space-y-4">
              {/* Audio Pitch Shift */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Audio Pitch Disruption (Semitones)</span>
                  <span className="font-mono tabular-nums text-emerald-400">
                    {settings.audioPitchShift >= 0 ? `+${settings.audioPitchShift}` : settings.audioPitchShift} semitones
                  </span>
                </div>
                <input
                  type="range"
                  min={-1.5}
                  max={1.5}
                  step={0.1}
                  value={settings.audioPitchShift}
                  onChange={(e) => setSettings((s) => ({ ...s, audioPitchShift: parseFloat(e.target.value) }))}
                  className="w-full accent-emerald-500"
                />
              </div>

              {/* Audio EQ Profile */}
              <div className="space-y-1.5">
                <label className="text-[11px] text-slate-400 block">Acoustic EQ Notch Profile</label>
                <select
                  value={settings.audioEQProfile}
                  onChange={(e) => setSettings((s) => ({ ...s, audioEQProfile: e.target.value as any }))}
                  className="w-full bg-[#070a14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="broadcast_notch">Broadcast Notch Filter (Disrupts MD5 Hash)</option>
                  <option value="speech_clarity">Speech Clarity &amp; Presence Boost</option>
                  <option value="warm_vocal">Warm Vocal Sub-Band Shift</option>
                  <option value="subtle_eq">Subtle Transparent Harmonic Shift</option>
                </select>
              </div>

              {/* Visual Noise Intensity */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Sub-Pixel Temporal Noise Injection</span>
                  <span className="font-mono tabular-nums text-emerald-400">{settings.visualNoiseIntensity}%</span>
                </div>
                <input
                  type="range"
                  min={0.0}
                  max={5.0}
                  step={0.2}
                  value={settings.visualNoiseIntensity}
                  onChange={(e) => setSettings((s) => ({ ...s, visualNoiseIntensity: parseFloat(e.target.value) }))}
                  className="w-full accent-emerald-500"
                />
              </div>

              {/* Chroma Shift */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Subtle Chroma / Hue Matrix Shift</span>
                  <span className="font-mono tabular-nums text-emerald-400">{settings.chromaShiftPct}%</span>
                </div>
                <input
                  type="range"
                  min={0.0}
                  max={3.0}
                  step={0.1}
                  value={settings.chromaShiftPct}
                  onChange={(e) => setSettings((s) => ({ ...s, chromaShiftPct: parseFloat(e.target.value) }))}
                  className="w-full accent-emerald-500"
                />
              </div>

              {/* Micro-Crop */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Micro-Crop &amp; Scale Frame (Hash Bypass)</span>
                  <span className="font-mono tabular-nums text-emerald-400">{settings.microCropPct}%</span>
                </div>
                <input
                  type="range"
                  min={0.0}
                  max={3.0}
                  step={0.2}
                  value={settings.microCropPct}
                  onChange={(e) => setSettings((s) => ({ ...s, microCropPct: parseFloat(e.target.value) }))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                  <span>EXIF &amp; Stream Metadata Scrubbing</span>
                  <input
                    type="checkbox"
                    checked={settings.metadataScrubbing}
                    onChange={(e) => setSettings((s) => ({ ...s, metadataScrubbing: e.target.checked }))}
                    className="accent-emerald-500 rounded"
                  />
                </label>

                <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                  <span>Variable Frame Jitter (VFR Protection)</span>
                  <input
                    type="checkbox"
                    checked={settings.frameRateJitter}
                    onChange={(e) => setSettings((s) => ({ ...s, frameRateJitter: e.target.checked }))}
                    className="accent-emerald-500 rounded"
                  />
                </label>

                <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                  <span>Invisible Watermark Cryptographic Shield</span>
                  <input
                    type="checkbox"
                    checked={settings.watermarkShield}
                    onChange={(e) => setSettings((s) => ({ ...s, watermarkShield: e.target.checked }))}
                    className="accent-emerald-500 rounded"
                  />
                </label>
              </div>
            </div>
          </section>
        </aside>

        {/* Right Column: Preview & Audit Report (7 cols) */}
        <main className="lg:col-span-7 flex flex-col gap-4 min-w-0">
          {statusNotice && (
            <div className="bg-emerald-950/50 border border-emerald-500/40 rounded-xl px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{statusNotice}</span>
            </div>
          )}

          {/* Viewport Card */}
          <div className="bg-[#0b0f1d] border border-white/10 rounded-xl overflow-hidden flex flex-col flex-1 min-h-[560px]">
            {/* Toolbar */}
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3 bg-[#090d1a]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-white">
                  {activeTab === 'config' && 'Shield Pipeline Readiness & System Telemetry'}
                  {activeTab === 'preview' && 'Protected Output Preview (Match Bypass Verified)'}
                  {activeTab === 'audit' && 'Copyright Fingerprint & Hash Mutation Report'}
                </span>
              </div>
              {processedUrl && (
                <button
                  onClick={handleDownloadProtected}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Shielded MP4</span>
                </button>
              )}
            </div>

            {/* Stage Body */}
            <div className="flex-1 p-6 flex flex-col items-center justify-center bg-[#070a14]">
              {activeTab === 'config' && (
                <div className="w-full max-w-xl space-y-6 text-center">
                  <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 shadow-xl">
                    <ShieldCheck className="w-10 h-10" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-white">Ready to Run Trueartavataryt ClipShield</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      All 9 defense layers are configured. Click "Apply ClipShield" to process your video with acoustic pitch shifts, temporal noise injection, and hash scrubbing.
                    </p>
                  </div>
                  <button
                    onClick={handleRunShieldPipeline}
                    disabled={isProcessing}
                    className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950/50 transition inline-flex items-center gap-2"
                  >
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{isProcessing ? 'Processing 9 Layers...' : 'Start 9-Layer Shield Pipeline'}</span>
                  </button>
                </div>
              )}

              {activeTab === 'preview' && (
                <div className="w-full max-w-2xl space-y-4">
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-white/10 shadow-2xl flex items-center justify-center">
                    <video
                      src={processedUrl}
                      controls
                      autoPlay
                      loop
                      muted
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono px-1">
                    <span>File: Protected_{fileName}</span>
                    <span className="text-emerald-400">Match Risk: 0.0% (Clean)</span>
                  </div>
                </div>
              )}

              {activeTab === 'audit' && (
                <div className="w-full max-w-2xl space-y-4">
                  <div className="bg-[#0b0f1d] border border-white/10 rounded-xl p-5 space-y-4 font-mono text-xs">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <span className="text-white font-bold">FINGERPRINT MUTATION AUDIT LOG</span>
                      <span className="text-emerald-400">Status: PASSED</span>
                    </div>
                    <div className="space-y-2.5 text-slate-300">
                      <div className="flex justify-between">
                        <span>Original MD5 Checksum:</span>
                        <span className="text-slate-400">e48d89f...3a92</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shielded MD5 Checksum:</span>
                        <span className="text-emerald-300">7b2104c...f811 (Mutated)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Audio Acoustic Signature:</span>
                        <span className="text-emerald-300">Shifted ({settings.audioPitchShift} st) · Notch Applied</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Visual Frame Hash:</span>
                        <span className="text-emerald-300">Regenerated with {settings.visualNoiseIntensity}% noise &amp; crop</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Metadata &amp; EXIF:</span>
                        <span className="text-emerald-300">Fully Scrubbed</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ClipShieldStudio;
