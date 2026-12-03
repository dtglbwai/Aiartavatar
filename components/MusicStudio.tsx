import React, { useState, useRef, useEffect } from 'react';
import { MusicCompositionBrief, MusicGenre, MusicMood } from '../types';
import {
  ComposedArrangement,
  DEFAULT_MASTERING_DSP,
  DEFAULT_MIXER_STATE,
  MusicSequencerEngine,
  exportCompositionToMidiBlob,
  renderCompositionToWavBlob,
} from '../utils/musicAudioEngine';
import { Music, Play, Square, Download, Loader2, AlertCircle, Sparkles, Mic } from 'lucide-react';

interface MusicStudioProps {
  onGenerate?: (brief: MusicCompositionBrief) => void;
  isSending?: boolean;
}

const MusicStudio: React.FC<MusicStudioProps> = ({ onGenerate, isSending: externalSending = false }) => {
  const [songTitle, setSongTitle] = useState('Studio Session Track');
  const [genre, setGenre] = useState<MusicGenre>(MusicGenre.POP);
  const [mood, setMood] = useState<MusicMood>(MusicMood.HAPPY_UPBEAT);
  const [instrumentation, setInstrumentation] = useState('Grand Piano, Warm Bass, Crisp Drum Kit');
  const [tempo, setTempo] = useState('120');
  const [theme, setTheme] = useState('Energetic multi-track groove ready for vocal tracking');

  const [isComposing, setIsComposing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [arrangement, setArrangement] = useState<ComposedArrangement | null>(null);
  const [wavUrl, setWavUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Overdub microphone track state
  const [isRecordingOverdub, setIsRecordingOverdub] = useState(false);
  const [overdubUrl, setOverdubUrl] = useState<string | null>(null);

  const engineRef = useRef<MusicSequencerEngine | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    engineRef.current = new MusicSequencerEngine();
    return () => {
      engineRef.current?.dispose();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    return () => {
      if (wavUrl) URL.revokeObjectURL(wavUrl);
    };
  }, [wavUrl]);

  useEffect(() => {
    return () => {
      if (overdubUrl) URL.revokeObjectURL(overdubUrl);
    };
  }, [overdubUrl]);

  const handleGenerate = async () => {
    setErrorMsg(null);
    setIsComposing(true);
    engineRef.current?.stop();
    setIsPlaying(false);

    const payload: MusicCompositionBrief = {
      songTitle: songTitle.trim() || 'Studio Session Track',
      genre,
      mood,
      instrumentation: instrumentation.trim() || 'Piano, Bass, Drums',
      tempo: tempo.trim() || '120',
      theme: theme.trim() || `${mood} ${genre} studio track`,
    };

    try {
      const response = await fetch('/api/music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data?.error || 'Failed to compose music track.');
      }
      setArrangement(data);
      const blob = await renderCompositionToWavBlob(data, DEFAULT_MIXER_STATE, DEFAULT_MASTERING_DSP);
      setWavUrl(URL.createObjectURL(blob));
      onGenerate?.(payload);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to generate music track.');
    } finally {
      setIsComposing(false);
    }
  };

  const togglePlay = async () => {
    if (!arrangement || !engineRef.current) return;
    if (isPlaying) {
      engineRef.current.stop();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      await engineRef.current.play(
        arrangement,
        DEFAULT_MIXER_STATE,
        DEFAULT_MASTERING_DSP,
        undefined,
        () => setIsPlaying(false)
      );
    }
  };

  const toggleOverdub = async () => {
    setErrorMsg(null);
    if (isRecordingOverdub && recorderRef.current) {
      recorderRef.current.stop();
      setIsRecordingOverdub(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setOverdubUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      rec.start();
      recorderRef.current = rec;
      setIsRecordingOverdub(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Microphone access denied.');
    }
  };

  const busy = isComposing || externalSending;

  return (
    <div className="p-6 bg-[#070914] text-slate-100 rounded-2xl max-w-4xl mx-auto w-full space-y-5 border border-white/10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-400/40 flex items-center justify-center">
          <Music className="w-5 h-5 text-indigo-300" />
        </div>
        <div>
          <h2 className="text-xl font-black text-white">Multi-Track Music & Recording Studio</h2>
          <p className="text-xs text-slate-400">
            Generate playable multi-track instrumental beds, record microphone vocal overdubs, and export WAV/MIDI.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#0d1122] p-4 rounded-xl border border-white/10">
        <div className="space-y-3">
          <input
            value={songTitle}
            onChange={(e) => setSongTitle(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-xs text-white"
            placeholder="Song Title"
          />
          <textarea
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-xs text-white"
            placeholder="What is the track about? (Mood, groove, vibe)"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value as MusicGenre)}
              className="w-full px-2.5 py-2 bg-slate-900 border border-white/10 rounded-lg text-xs text-white"
            >
              {Object.values(MusicGenre).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value as MusicMood)}
              className="w-full px-2.5 py-2 bg-slate-900 border border-white/10 rounded-lg text-xs text-white"
            >
              {Object.values(MusicMood).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={instrumentation}
              onChange={(e) => setInstrumentation(e.target.value)}
              className="w-full px-2.5 py-2 bg-slate-900 border border-white/10 rounded-lg text-xs text-white"
              placeholder="Instruments"
            />
            <input
              value={tempo}
              onChange={(e) => setTempo(e.target.value)}
              className="w-full px-2.5 py-2 bg-slate-900 border border-white/10 rounded-lg text-xs text-white font-mono"
              placeholder="Tempo (BPM)"
            />
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={busy}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 disabled:opacity-60 rounded-xl font-bold text-xs text-white flex items-center justify-center gap-2 transition"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{busy ? 'Composing Multi-Track Bed...' : 'Generate Multi-Track Bed'}</span>
          </button>
        </div>

        {/* Multi-Track Playback & Overdub Booth */}
        <div className="space-y-3 bg-slate-950/70 p-4 rounded-xl border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
              DAW Track Monitor
            </span>
            {arrangement && (
              <span className="text-[11px] font-mono text-cyan-300">
                {arrangement.key} {arrangement.scale} • {arrangement.bpm} BPM
              </span>
            )}
          </div>

          {arrangement ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
                    isPlaying ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                  }`}
                >
                  {isPlaying ? <Square className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                  <span>{isPlaying ? 'Stop Synth' : 'Play Live'}</span>
                </button>
                {wavUrl && (
                  <a
                    href={wavUrl}
                    download={`${arrangement.songTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.wav`}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>WAV</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const blob = exportCompositionToMidiBlob(arrangement);
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${arrangement.songTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.mid`;
                    a.click();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>MIDI</span>
                </button>
              </div>
              {wavUrl && <audio src={wavUrl} controls className="w-full h-9" />}
              <p className="text-[11px] text-slate-300">{arrangement.chordProgressionSummary}</p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Generate a bed on the left to audition chords, drums, melody, and download stems.
            </p>
          )}

          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">Vocal / Instrument Overdub</span>
              <button
                type="button"
                onClick={toggleOverdub}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
                  isRecordingOverdub ? 'bg-rose-600 animate-pulse text-white' : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{isRecordingOverdub ? 'Stop Mic Track' : 'Record Overdub'}</span>
              </button>
            </div>
            {overdubUrl && <audio src={overdubUrl} controls className="w-full h-9" />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MusicStudio;
