import React, { useState, useRef, useEffect } from 'react';
import { Mic, Upload, Sparkles, Square, Download, Sliders, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { audioBufferToWavBlob } from '../utils/musicAudioEngine';
import { blobToBase64 } from '../utils/fileUtils';

const AdobePodcastStudio: React.FC = () => {
  const [sourceFileName, setSourceFileName] = useState<string | null>(null);
  const [rawBlobUrl, setRawBlobUrl] = useState<string | null>(null);
  const [enhancedBlobUrl, setEnhancedBlobUrl] = useState<string | null>(null);
  const [sourceBuffer, setSourceBuffer] = useState<AudioBuffer | null>(null);

  const [deRumbleHz, setDeRumbleHz] = useState(85);
  const [presenceDb, setPresenceDb] = useState(4.5);
  const [deEssDb, setDeEssDb] = useState(-3.0);
  const [compressionRatio, setCompressionRatio] = useState(4.0);
  const [deEchoGate, setDeEchoGate] = useState(0.015);

  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stats, setStats] = useState<{ peakDb: string; duration: string; sampleRate: number } | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const rawBlobRef = useRef<Blob | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    return () => {
      if (rawBlobUrl) URL.revokeObjectURL(rawBlobUrl);
    };
  }, [rawBlobUrl]);

  useEffect(() => {
    return () => {
      if (enhancedBlobUrl) URL.revokeObjectURL(enhancedBlobUrl);
    };
  }, [enhancedBlobUrl]);

  const decodeAudioBlob = async (blob: Blob, label: string) => {
    setErrorMsg(null);
    setEnhancedBlobUrl(null);
    setAiReport(null);
    rawBlobRef.current = blob;
    setSourceFileName(label);
    setRawBlobUrl(URL.createObjectURL(blob));

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioCtx();
    try {
      const arrayBuf = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuf);
      setSourceBuffer(decoded);
    } finally {
      ctx.close().catch(() => {});
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await decodeAudioBlob(file, file.name);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to decode selected audio file.');
    }
  };

  const toggleRecording = async () => {
    setErrorMsg(null);
    if (isRecording && recorderRef.current) {
      recorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        try {
          await decodeAudioBlob(blob, `Mic_Capture_${new Date().toLocaleTimeString()}.webm`);
        } catch (err: any) {
          setErrorMsg(err?.message || 'Unable to decode recorded vocal take.');
        }
      };
      rec.start();
      recorderRef.current = rec;
      setIsRecording(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Microphone access denied.');
    }
  };

  const runVoicePolishDsp = async () => {
    if (!sourceBuffer) {
      setErrorMsg('Please upload a voice audio file or record a microphone take first.');
      return;
    }
    setErrorMsg(null);
    setIsProcessing(true);
    try {
      const sampleRate = sourceBuffer.sampleRate;
      const numChannels = sourceBuffer.numberOfChannels;
      const offline = new OfflineAudioContext(numChannels, sourceBuffer.length, sampleRate);

      // Copy buffer with downward expander noise-gate / room-echo suppression pass
      const gatedBuffer = offline.createBuffer(numChannels, sourceBuffer.length, sampleRate);
      for (let ch = 0; ch < numChannels; ch++) {
        const input = sourceBuffer.getChannelData(ch);
        const output = gatedBuffer.getChannelData(ch);
        let env = 0;
        for (let i = 0; i < input.length; i++) {
          const abs = Math.abs(input[i]);
          env = env * 0.992 + abs * 0.008;
          const gateFactor = env < deEchoGate ? Math.max(0.18, env / Math.max(0.001, deEchoGate)) : 1.0;
          output[i] = input[i] * gateFactor;
        }
      }

      const src = offline.createBufferSource();
      src.buffer = gatedBuffer;

      const hpFilter = offline.createBiquadFilter();
      hpFilter.type = 'highpass';
      hpFilter.frequency.value = deRumbleHz;

      const mudCut = offline.createBiquadFilter();
      mudCut.type = 'peaking';
      mudCut.frequency.value = 240;
      mudCut.Q.value = 1.1;
      mudCut.gain.value = -3.2;

      const presenceBoost = offline.createBiquadFilter();
      presenceBoost.type = 'peaking';
      presenceBoost.frequency.value = 3200;
      presenceBoost.Q.value = 0.9;
      presenceBoost.gain.value = presenceDb;

      const deEsser = offline.createBiquadFilter();
      deEsser.type = 'highshelf';
      deEsser.frequency.value = 7200;
      deEsser.gain.value = deEssDb;

      const comp = offline.createDynamicsCompressor();
      comp.threshold.value = -22;
      comp.knee.value = 10;
      comp.ratio.value = compressionRatio;
      comp.attack.value = 0.006;
      comp.release.value = 0.14;

      const makeup = offline.createGain();
      makeup.gain.value = 1.35;

      src.connect(hpFilter);
      hpFilter.connect(mudCut);
      mudCut.connect(presenceBoost);
      presenceBoost.connect(deEsser);
      deEsser.connect(comp);
      comp.connect(makeup);
      makeup.connect(offline.destination);

      src.start(0);
      const rendered = await offline.startRendering();

      // Peak normalize to -0.8 dBFS for studio broadcast clarity
      let maxPeak = 0.001;
      for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
        const data = rendered.getChannelData(ch);
        for (let i = 0; i < data.length; i++) {
          const a = Math.abs(data[i]);
          if (a > maxPeak) maxPeak = a;
        }
      }
      const normScale = Math.min(2.2, 0.91 / maxPeak);
      for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
        const data = rendered.getChannelData(ch);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.max(-0.98, Math.min(0.98, data[i] * normScale));
        }
      }

      const wavBlob = audioBufferToWavBlob(rendered);
      setEnhancedBlobUrl(URL.createObjectURL(wavBlob));
      setStats({
        peakDb: `${(20 * Math.log10(0.91)).toFixed(1)} dBFS`,
        duration: `${rendered.duration.toFixed(1)}s`,
        sampleRate,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'DSP enhancement failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const runGeminiAcousticReport = async () => {
    if (!rawBlobRef.current) {
      setErrorMsg('Upload or record audio before running AI vocal analysis.');
      return;
    }
    setErrorMsg(null);
    setIsAnalyzing(true);
    try {
      const audioBase64 = await blobToBase64(rawBlobRef.current);
      const res = await fetch('/api/gemini/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Listen to this voice recording and provide a concise broadcast vocal engineering report: (1) Room reverb & background noise assessment, (2) EQ & de-essing adjustments, (3) Recommended compression & LUFS loudness target.`,
          imageBase64: audioBase64,
          model: 'gemini-4-hydrogen',
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        throw new Error(data?.error || 'AI acoustic analysis failed.');
      }
      setAiReport(data.text);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to run AI acoustic analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-6 bg-[#070913] text-slate-100 rounded-2xl max-w-4xl mx-auto w-full space-y-5 border border-white/10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
          <Mic className="w-5 h-5 text-cyan-300" />
        </div>
        <div>
          <h2 className="text-xl font-black text-white">TrueArtAvatar PodClean Studio</h2>
          <p className="text-xs text-slate-400">
            Real Web Audio speech enhancement DSP: de-rumble high-pass, boxiness cut, presence EQ, de-esser, downward de-echo gate, and broadcast compression.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#0d1122] p-4 rounded-xl border border-white/10 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">1. Source Voice Audio</div>
          <div className="flex flex-wrap gap-2">
            <label className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition">
              <Upload className="w-4 h-4 text-cyan-400" />
              <span>{sourceFileName ? 'Replace Audio' : 'Upload Audio'}</span>
              <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={toggleRecording}
              className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                isRecording ? 'bg-rose-600 text-white animate-pulse' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              {isRecording ? <Square className="w-3.5 h-3.5 fill-white" /> : <Mic className="w-4 h-4" />}
              <span>{isRecording ? 'Stop Recording' : 'Record Mic'}</span>
            </button>
          </div>

          {sourceFileName && (
            <div className="text-[11px] text-emerald-300 font-mono truncate">Loaded: {sourceFileName}</div>
          )}

          {rawBlobUrl && (
            <div className="space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Original (Dry)</div>
              <audio src={rawBlobUrl} controls className="w-full h-9" />
            </div>
          )}
        </div>

        <div className="bg-[#0d1122] p-4 rounded-xl border border-white/10 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" /> 2. Voice DSP Calibration
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>De-Rumble High-Pass</span>
              <span className="font-mono text-cyan-300">{deRumbleHz} Hz</span>
            </div>
            <input type="range" min={50} max={180} value={deRumbleHz} onChange={(e) => setDeRumbleHz(Number(e.target.value))} className="w-full accent-cyan-400" />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>Vocal Presence (3.2kHz)</span>
              <span className="font-mono text-cyan-300">+{presenceDb.toFixed(1)} dB</span>
            </div>
            <input type="range" min={0} max={9} step={0.5} value={presenceDb} onChange={(e) => setPresenceDb(Number(e.target.value))} className="w-full accent-cyan-400" />
          </div>
          <div>
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>De-Esser Attenuation</span>
              <span className="font-mono text-cyan-300">{deEssDb.toFixed(1)} dB</span>
            </div>
            <input type="range" min={-8} max={0} step={0.5} value={deEssDb} onChange={(e) => setDeEssDb(Number(e.target.value))} className="w-full accent-indigo-400" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="flex justify-between text-[11px] text-slate-300">
                <span>Compression</span>
                <span className="font-mono text-indigo-300">{compressionRatio}:1</span>
              </div>
              <input type="range" min={1.5} max={8} step={0.5} value={compressionRatio} onChange={(e) => setCompressionRatio(Number(e.target.value))} className="w-full accent-indigo-400" />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-slate-300">
                <span>De-Echo Gate</span>
                <span className="font-mono text-indigo-300">{(deEchoGate * 100).toFixed(1)}%</span>
              </div>
              <input type="range" min={0} max={0.05} step={0.005} value={deEchoGate} onChange={(e) => setDeEchoGate(Number(e.target.value))} className="w-full accent-emerald-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={runVoicePolishDsp}
          disabled={isProcessing || !sourceBuffer}
          className="flex-1 min-w-[200px] py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
        >
          {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{isProcessing ? 'Rendering Enhanced Voice...' : 'Enhance Voice Audio (DSP Render)'}</span>
        </button>

        <button
          type="button"
          onClick={runGeminiAcousticReport}
          disabled={isAnalyzing || !sourceBuffer}
          className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 text-xs font-bold flex items-center justify-center gap-2 border border-white/10 transition"
        >
          {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-purple-300" />}
          <span>{isAnalyzing ? 'Analyzing...' : 'AI Acoustic Diagnostic'}</span>
        </button>
      </div>

      {enhancedBlobUrl && (
        <div className="bg-[#0d1122] p-4 rounded-xl border border-emerald-500/40 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              <span>Polished Studio Output Ready</span>
              {stats && (
                <span className="text-[11px] font-mono text-slate-400">
                  ({stats.duration} • {stats.sampleRate}Hz • Peak {stats.peakDb})
                </span>
              )}
            </div>
            <a
              href={enhancedBlobUrl}
              download="polished_voice_output.wav"
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Enhanced WAV</span>
            </a>
          </div>
          <audio src={enhancedBlobUrl} controls className="w-full h-9" />
        </div>
      )}

      {aiReport && (
        <div className="bg-[#0d1122] p-4 rounded-xl border border-purple-500/30 space-y-1.5">
          <div className="text-xs font-bold text-purple-300">TrueArtAvatar PodClean Acoustic Report</div>
          <div className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">{aiReport}</div>
        </div>
      )}
    </div>
  );
};

export default AdobePodcastStudio;
