import React, { useState, useRef, useEffect, useCallback } from 'react';
import { blobToBase64 } from '../utils/fileUtils';
import { Mic, Square, Upload, Sparkles, Volume2, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface RecordingStudioProps {
  onGetFeedback?: (audioBase64: string) => void;
  initialBackingTrackUrl?: string | null;
  initialBackingTrackLabel?: string;
  onAnalysisComplete?: (analysisText: string) => void;
}

const RecordingStudio: React.FC<RecordingStudioProps> = ({
  onGetFeedback,
  initialBackingTrackUrl = null,
  initialBackingTrackLabel = 'Step 1 Composed Instrumental',
  onAnalysisComplete,
}) => {
  const [backingTrackUrl, setBackingTrackUrl] = useState<string | null>(initialBackingTrackUrl);
  const [backingLabel, setBackingLabel] = useState<string>(initialBackingTrackLabel);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisText, setAnalysisText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const backingTrackRef = useRef<HTMLAudioElement>(null);
  const recordingRef = useRef<HTMLAudioElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const meterFrameRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialBackingTrackUrl) {
      setBackingTrackUrl(initialBackingTrackUrl);
      setBackingLabel(initialBackingTrackLabel || 'Step 1 Composed Instrumental');
    }
  }, [initialBackingTrackUrl, initialBackingTrackLabel]);

  useEffect(() => {
    if (!recordedBlob) {
      setRecordedUrl(null);
      return;
    }
    const url = URL.createObjectURL(recordedBlob);
    setRecordedUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [recordedBlob]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setBackingTrackUrl(URL.createObjectURL(file));
      setBackingLabel(file.name);
      setRecordedBlob(null);
      setAnalysisText('');
      setErrorMsg(null);
    }
  };

  const cleanupStream = useCallback(() => {
    if (meterFrameRef.current) {
      cancelAnimationFrame(meterFrameRef.current);
      meterFrameRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  }, []);

  const startRecording = async () => {
    setErrorMsg(null);
    try {
      cleanupStream();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Live mic VU meter
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const updateMeter = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, v) => sum + v, 0) / data.length;
        setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
        meterFrameRef.current = requestAnimationFrame(updateMeter);
      };
      updateMeter();

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(audioBlob);
        cleanupStream();
      };

      mediaRecorderRef.current.start();
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => setRecordSeconds((s) => s + 1), 1000);
      setIsRecording(true);
      if (backingTrackRef.current && backingTrackUrl) {
        backingTrackRef.current.currentTime = 0;
        backingTrackRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      console.error('Error starting recording:', err);
      setErrorMsg(err?.message || 'Microphone permission denied or unavailable.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (backingTrackRef.current) {
        backingTrackRef.current.pause();
        backingTrackRef.current.currentTime = 0;
      }
    }
  };

  useEffect(() => {
    return () => {
      cleanupStream();
    };
  }, [cleanupStream]);

  const handleGetFeedback = async () => {
    if (!recordedBlob) return;
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const base64Audio = await blobToBase64(recordedBlob);
      onGetFeedback?.(base64Audio);

      const prompt = `You are a professional vocal coach and audio engineer. Listen to this vocal take and provide concise, actionable feedback on:
1. Pitch Accuracy & Intonation
2. Timing, Groove & Breath Control
3. Tone, Dynamic Range & Articulation
4. Top 3 EQ/Compression Vocal Chain Tips for Mixing
5. 3 Targeted Warmup Exercises to improve this performance.`;

      const res = await fetch('/api/gemini/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          imageBase64: base64Audio,
          model: 'gemini-4-hydrogen',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to analyze vocal recording.');
      }
      const feedback = data?.text || 'Vocal analysis completed.';
      setAnalysisText(feedback);
      onAnalysisComplete?.(feedback);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not analyze vocal recording.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="w-full space-y-5">
      <div className="text-center">
        <h2 className="text-xl font-bold text-white">AI Vocal Booth & Coach</h2>
        <p className="text-xs text-slate-400 mt-1">
          Sing over your composed instrumental or upload any backing track, record via microphone, and run AI pitch & tone analysis.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Step 1: Backing Track */}
      <div className="p-4 bg-slate-900/80 border border-white/10 rounded-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-indigo-400" />
            1. Backing Track {backingTrackUrl ? `(${backingLabel})` : '(Optional)'}
          </span>
          <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload MP3 / WAV</span>
            <input
              id="backing-track-upload"
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {backingTrackUrl ? (
          <audio ref={backingTrackRef} src={backingTrackUrl} controls className="w-full h-10" />
        ) : (
          <p className="text-[11px] text-slate-400">
            No backing track loaded yet — you can generate one in Step 1 (Compose), upload an audio file above, or record dry vocals directly.
          </p>
        )}
      </div>

      {/* Step 2: Mic Recording */}
      <div className="p-4 bg-slate-900/80 border border-white/10 rounded-xl space-y-3 text-center">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="font-bold">2. Record Vocal Take</span>
          <span className="font-mono text-indigo-300">
            {isRecording ? `REC ${String(Math.floor(recordSeconds / 60)).padStart(2, '0')}:${String(recordSeconds % 60).padStart(2, '0')}` : 'Standby'}
          </span>
        </div>

        {isRecording && (
          <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-75"
              style={{ width: `${micLevel}%` }}
            />
          </div>
        )}

        <button
          type="button"
          onClick={isRecording ? stopRecording : startRecording}
          className={`px-6 py-3 rounded-xl font-bold text-xs text-white transition flex items-center justify-center gap-2 mx-auto ${
            isRecording ? 'bg-rose-600 hover:bg-rose-500 animate-pulse' : 'bg-emerald-600 hover:bg-emerald-500'
          }`}
        >
          {isRecording ? (
            <>
              <Square className="w-4 h-4 fill-white" />
              <span>Stop Recording</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" />
              <span>{backingTrackUrl ? 'Record Vocals Over Backing Track' : 'Record Dry Vocals'}</span>
            </>
          )}
        </button>
      </div>

      {/* Step 3: Review & Analyze */}
      {recordedUrl && (
        <div className="p-4 bg-slate-900/80 border border-white/10 rounded-xl space-y-3">
          <h3 className="text-xs font-bold text-slate-200">3. Review Take & Get AI Vocal Coach Analysis</h3>
          <audio ref={recordingRef} src={recordedUrl} controls className="w-full h-10" />
          <button
            type="button"
            onClick={handleGetFeedback}
            disabled={isAnalyzing}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 transition"
          >
            {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isAnalyzing ? 'Analyzing Pitch, Timing & Tone...' : 'Analyze Vocal Performance with TrueArtAvatar AI'}</span>
          </button>

          {analysisText && (
            <div className="mt-3 p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-slate-200 text-xs whitespace-pre-wrap leading-relaxed">
              <div className="flex items-center gap-1.5 text-emerald-300 font-bold mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>AI Vocal Coach Analysis (Synced to Step 3 Producer)</span>
              </div>
              {analysisText}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecordingStudio;