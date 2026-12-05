import React, { useState, useRef } from 'react';
import {
  FileUp,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Download,
  Terminal,
  Sliders,
  Film,
  Music,
  Scissors,
  Gauge,
  RefreshCw,
} from 'lucide-react';
import {
  readFileAsBase64,
  base64ToBlobUrl,
  buildFfmpegCommandPreview,
} from '../utils/deterministicVideoEngine';

type OutputFormat = 'mp4' | 'webm' | 'mov' | 'gif' | 'wav' | 'mp3';
type TranscodeAction = 'convert' | 'trim' | 'speed' | 'audio_extract';

const FORMAT_OPTIONS: { value: OutputFormat; label: string; codec: string; isAudio?: boolean }[] = [
  { value: 'mp4', label: 'MP4 (H.264 / AAC)', codec: 'libx264' },
  { value: 'webm', label: 'WebM (VP9 / Opus)', codec: 'libvpx-vp9' },
  { value: 'mov', label: 'MOV (Cinema ProRes 422)', codec: 'prores_ks' },
  { value: 'gif', label: 'Animated GIF (Palettegen)', codec: 'paletteuse' },
  { value: 'wav', label: 'WAV Audio Extract (PCM 16-bit)', codec: 'pcm_s16le', isAudio: true },
  { value: 'mp3', label: 'MP3 Audio Extract (192k)', codec: 'libmp3lame', isAudio: true },
];

const FormatConverterStudio: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sourceBase64, setSourceBase64] = useState<string>('');
  const [sourceProbe, setSourceProbe] = useState<any>(null);
  const [isProbing, setIsProbing] = useState(false);

  const [action, setAction] = useState<TranscodeAction>('convert');
  const [targetFormat, setTargetFormat] = useState<OutputFormat>('mp4');
  const [qualityProfile, setQualityProfile] = useState<'balanced' | 'lossless' | 'compact'>('balanced');
  const [preset, setPreset] = useState<'ultrafast' | 'fast' | 'medium'>('fast');
  const [trimStart, setTrimStart] = useState('00:00:00');
  const [trimEnd, setTrimEnd] = useState('00:00:05');
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.5);

  const [isConverting, setIsConverting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [outputResult, setOutputResult] = useState<{
    url: string;
    mimeType: string;
    filename: string;
    sizeBytes: number;
    ffmpegCommand: string;
    probe: any;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const crfValue = qualityProfile === 'lossless' ? 14 : qualityProfile === 'balanced' ? 21 : 28;

  const effectiveAction: TranscodeAction =
    targetFormat === 'wav' || targetFormat === 'mp3' ? 'audio_extract' : action;

  const commandPreview = buildFfmpegCommandPreview({
    action: effectiveAction,
    format: targetFormat,
    crf: crfValue,
    preset,
    trimStart,
    trimEnd,
    speedMultiplier,
  });

  const handleLoadFile = async (file: File) => {
    setSelectedFile(file);
    setErrorMsg(null);
    setOutputResult(null);
    setSourceProbe(null);
    setIsProbing(true);

    try {
      if (file.size > 65 * 1024 * 1024) {
        throw new Error('Source media file exceeds the 65 MB browser-to-engine upload limit.');
      }
      const b64 = await readFileAsBase64(file);
      setSourceBase64(b64);

      const res = await fetch('/api/media/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileBase64: b64, filename: file.name }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to inspect media streams via ffprobe.');
      }
      setSourceProbe(data.probe || data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to read or probe media file.');
    } finally {
      setIsProbing(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      handleLoadFile(event.target.files[0]);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      handleLoadFile(event.dataTransfer.files[0]);
    }
  };

  const handleConvert = async () => {
    if (!selectedFile || !sourceBase64 || isConverting) return;
    setIsConverting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/media/transcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: sourceBase64,
          filename: selectedFile.name,
          action: effectiveAction,
          format: targetFormat,
          audioFormat: targetFormat === 'mp3' ? 'mp3' : 'wav',
          crf: crfValue,
          preset,
          trimStart,
          trimEnd,
          speedMultiplier,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'FFmpeg transcode failed.');
      }
      const url = base64ToBlobUrl(data.outputBase64, data.mimeType);
      setOutputResult({
        url,
        mimeType: data.mimeType,
        filename: data.filename,
        sizeBytes: data.sizeBytes,
        ffmpegCommand: data.ffmpegCommand,
        probe: data.probe,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Media transcode encountered an error.');
    } finally {
      setIsConverting(false);
    }
  };

  const formatDuration = (sec: any) => {
    const val = Number(sec);
    if (!Number.isFinite(val)) return '—';
    return `${val.toFixed(2)}s`;
  };

  const formatBytes = (bytes: any) => {
    const val = Number(bytes);
    if (!Number.isFinite(val) || val <= 0) return '—';
    if (val >= 1024 * 1024) return `${(val / (1024 * 1024)).toFixed(2)} MB`;
    return `${(val / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="min-h-full bg-[#050711] text-slate-100 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">File Conversion Matrix</h1>
            <p className="text-xs text-slate-400 mt-1">
              Server-side ffprobe stream inspection & native FFmpeg video/audio transcoding, precision trimming, speed ramping, and stem extraction.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400 font-mono tabular-nums">
            <span>Engine: FFmpeg 4.4 · Native</span>
            <span>·</span>
            <span>Max Upload: 65 MB</span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Upload + Probe + Settings */}
          <div className="lg:col-span-7 space-y-5">
            {/* Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="bg-[#0b101e] border border-dashed border-white/20 hover:border-amber-400/60 rounded-xl p-6 text-center cursor-pointer transition-colors"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="video/*,audio/*,.mp4,.webm,.mov,.mkv,.avi,.wav,.mp3,.m4a"
                className="hidden"
              />
              <FileUp className="mx-auto h-9 w-9 text-amber-400 mb-3" />
              <div className="text-sm font-semibold text-white">
                {selectedFile ? selectedFile.name : 'Drop video or audio media here, or click to browse'}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {selectedFile
                  ? `${formatBytes(selectedFile.size)} · Click to replace source media`
                  : 'Supports MP4, WebM, MOV, MKV, AVI, WAV, MP3'}
              </p>
            </div>

            {/* Source ffprobe readout */}
            {(isProbing || sourceProbe) && (
              <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Source Stream Inspection (ffprobe)</span>
                  {isProbing && (
                    <span className="text-amber-300 inline-flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Inspecting streams...
                    </span>
                  )}
                </div>

                {sourceProbe && (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                      <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                        <span className="text-[10px] text-slate-500 block">CONTAINER</span>
                        <span className="text-slate-200">{sourceProbe.format?.format_name || '—'}</span>
                      </div>
                      <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                        <span className="text-[10px] text-slate-500 block">DURATION</span>
                        <span className="text-slate-200">{formatDuration(sourceProbe.format?.duration)}</span>
                      </div>
                      <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                        <span className="text-[10px] text-slate-500 block">BITRATE</span>
                        <span className="text-slate-200">
                          {sourceProbe.format?.bit_rate
                            ? `${Math.round(Number(sourceProbe.format.bit_rate) / 1000)} kbps`
                            : '—'}
                        </span>
                      </div>
                    </div>

                    {Array.isArray(sourceProbe.streams) && sourceProbe.streams.length > 0 && (
                      <div className="overflow-x-auto border border-white/5 rounded-lg">
                        <table className="w-full text-left font-mono text-[11px] tabular-nums">
                          <thead className="bg-[#060913] text-slate-400 border-b border-white/5">
                            <tr>
                              <th className="px-3 py-1.5">Stream</th>
                              <th className="px-3 py-1.5">Type</th>
                              <th className="px-3 py-1.5">Codec</th>
                              <th className="px-3 py-1.5">Geometry / Rate</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {sourceProbe.streams.map((st: any, idx: number) => (
                              <tr key={idx} className="text-slate-300">
                                <td className="px-3 py-1.5">#{st.index ?? idx}</td>
                                <td className="px-3 py-1.5 uppercase">{st.codec_type}</td>
                                <td className="px-3 py-1.5 text-amber-300">{st.codec_name}</td>
                                <td className="px-3 py-1.5">
                                  {st.width && st.height
                                    ? `${st.width}x${st.height} · ${st.r_frame_rate || ''}`
                                    : st.sample_rate
                                    ? `${st.sample_rate} Hz · ${st.channels || 2}ch`
                                    : '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Transcode Configuration */}
            <div className="bg-[#0b101e] border border-white/10 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white">Pipeline Operation & Target Codec</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'convert', label: 'Convert', icon: Film },
                    { id: 'trim', label: 'Trim', icon: Scissors },
                    { id: 'speed', label: 'Speed', icon: Gauge },
                    { id: 'audio_extract', label: 'Audio', icon: Music },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = effectiveAction === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setAction(item.id as TranscodeAction);
                          if (item.id === 'audio_extract' && targetFormat !== 'wav' && targetFormat !== 'mp3') {
                            setTargetFormat('wav');
                          } else if (item.id !== 'audio_extract' && (targetFormat === 'wav' || targetFormat === 'mp3')) {
                            setTargetFormat('mp4');
                          }
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                            : 'bg-[#060913] border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Target Format</label>
                  <select
                    value={targetFormat}
                    onChange={(e) => setTargetFormat(e.target.value as OutputFormat)}
                    className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                  >
                    {FORMAT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Compression Profile</label>
                  <select
                    value={qualityProfile}
                    onChange={(e) => setQualityProfile(e.target.value as any)}
                    className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                  >
                    <option value="lossless">Near-Lossless (CRF 14)</option>
                    <option value="balanced">Production Balanced (CRF 21)</option>
                    <option value="compact">Compact Web (CRF 28)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Encoder Preset</label>
                  <select
                    value={preset}
                    onChange={(e) => setPreset(e.target.value as any)}
                    className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                  >
                    <option value="ultrafast">Ultrafast (Fastest Render)</option>
                    <option value="fast">Fast (Recommended)</option>
                    <option value="medium">Medium (High Compression)</option>
                  </select>
                </div>
              </div>

              {effectiveAction === 'trim' && (
                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Trim Start (-ss)</label>
                    <input
                      value={trimStart}
                      onChange={(e) => setTrimStart(e.target.value)}
                      placeholder="00:00:00"
                      className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 font-mono text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Trim End (-to)</label>
                    <input
                      value={trimEnd}
                      onChange={(e) => setTrimEnd(e.target.value)}
                      placeholder="00:00:05"
                      className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 font-mono text-xs text-white outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}

              {effectiveAction === 'speed' && (
                <div className="pt-1 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-medium text-slate-400">Speed Multiplier (setpts + atempo)</label>
                    <span className="font-mono font-bold text-amber-300 tabular-nums">{speedMultiplier.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.0}
                    step={0.25}
                    value={speedMultiplier}
                    onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
              )}

              {/* Command Preview */}
              <div className="bg-[#060913] border border-white/5 rounded-lg p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold">
                  <Terminal className="w-3.5 h-3.5 text-amber-400" />
                  <span>FFmpeg Execution Graph</span>
                </div>
                <pre className="text-[11px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap break-all">
                  {commandPreview}
                </pre>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-lg text-xs text-rose-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleConvert}
                disabled={!selectedFile || !sourceBase64 || isConverting || isProbing}
                className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs rounded-lg inline-flex items-center justify-center gap-2 transition"
              >
                {isConverting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Running Server-Side FFmpeg Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Sliders className="w-4 h-4" />
                    <span>Transcode via FFmpeg</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Rendered Output & Download */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#0b101e] border border-white/10 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-white">Transcoded Output Monitor</h2>
                {outputResult && (
                  <span className="text-[11px] font-mono text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                )}
              </div>

              {outputResult ? (
                <div className="space-y-4">
                  <div className="bg-[#060913] border border-white/10 rounded-lg overflow-hidden">
                    {outputResult.mimeType.startsWith('video/') ? (
                      <video controls src={outputResult.url} className="w-full max-h-64 bg-black" />
                    ) : outputResult.mimeType === 'image/gif' ? (
                      <img src={outputResult.url} alt="Transcoded GIF output" className="w-full max-h-64 object-contain bg-black" />
                    ) : (
                      <div className="p-4">
                        <audio controls src={outputResult.url} className="w-full" />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                    <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                      <span className="text-[10px] text-slate-500 block">OUTPUT FILE</span>
                      <span className="text-slate-200 truncate block">{outputResult.filename}</span>
                    </div>
                    <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                      <span className="text-[10px] text-slate-500 block">SIZE / DURATION</span>
                      <span className="text-slate-200">
                        {formatBytes(outputResult.sizeBytes)} · {formatDuration(outputResult.probe?.format?.duration)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#060913] border border-white/5 rounded-lg p-3 space-y-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                      Executed Command
                    </span>
                    <pre className="text-[11px] font-mono text-emerald-300 whitespace-pre-wrap break-all">
                      {outputResult.ffmpegCommand}
                    </pre>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={outputResult.url}
                      download={outputResult.filename}
                      className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg inline-flex items-center justify-center gap-2 transition"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download {outputResult.filename}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setOutputResult(null)}
                      className="px-3 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs text-slate-300"
                      title="Clear output"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#060913] border border-white/5 rounded-lg p-8 text-center space-y-2">
                  <Film className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-400">
                    Upload a media file and run FFmpeg Transcode to inspect output streams, preview playback, and download the master file.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormatConverterStudio;
