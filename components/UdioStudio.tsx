import React, { useState, useRef, useEffect } from 'react';
import { Music, Sparkles, Play, Square, Download, Loader2, AlertCircle } from 'lucide-react';
import {
  ComposedArrangement,
  DEFAULT_MASTERING_DSP,
  DEFAULT_MIXER_STATE,
  MusicSequencerEngine,
  exportCompositionToMidiBlob,
  renderCompositionToWavBlob,
} from '../utils/musicAudioEngine';

const UdioStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('Upbeat synth-pop track with bright arpeggios, punchy bassline, and anthemic chorus lyrics');
  const [genre, setGenre] = useState('Pop / Electronic');
  const [bpm, setBpm] = useState(122);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [track, setTrack] = useState<ComposedArrangement | null>(null);
  const [wavUrl, setWavUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const engineRef = useRef<MusicSequencerEngine | null>(null);

  useEffect(() => {
    engineRef.current = new MusicSequencerEngine();
    return () => engineRef.current?.dispose();
  }, []);

  useEffect(() => {
    return () => {
      if (wavUrl) URL.revokeObjectURL(wavUrl);
    };
  }, [wavUrl]);

  const handleGenerate = async () => {
    setErrorMsg(null);
    setLoading(true);
    engineRef.current?.stop();
    setIsPlaying(false);
    try {
      const res = await fetch('/api/music/compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          songTitle: 'TrueArt High-Fidelity Track',
          genre,
          mood: 'Dynamic & Expressive',
          tempoBpm: bpm,
          theme: prompt.trim() || 'Modern full-length vocal song with verses, chorus, and drop',
          instrumentation: 'Synth Lead, Lush Pad, Punchy Bass, Acoustic & Electronic Drums',
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data?.error || 'Failed to generate song.');
      setTrack(data);
      const wavBlob = await renderCompositionToWavBlob(data, DEFAULT_MIXER_STATE, DEFAULT_MASTERING_DSP);
      setWavUrl(URL.createObjectURL(wavBlob));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to create music.');
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = async () => {
    if (!track || !engineRef.current) return;
    if (isPlaying) {
      engineRef.current.stop();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      await engineRef.current.play(track, DEFAULT_MIXER_STATE, DEFAULT_MASTERING_DSP, undefined, () =>
        setIsPlaying(false)
      );
    }
  };

  return (
    <div className="p-6 bg-[#070812] text-gray-100 max-w-4xl mx-auto w-full space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
          <Music className="w-5 h-5 text-amber-300" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white">High-Fidelity Song Synthesis Studio</h1>
          <p className="text-xs text-slate-400">Compose structured vocal & instrumental arrangements with playable WAV and MIDI export.</p>
        </div>
      </div>

      <div className="bg-[#0d1122] p-5 rounded-2xl border border-white/10 shadow-lg space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full h-24 p-3.5 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
          placeholder="Describe the music you want to create (genre, mood, instruments, lyrics)..."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
            placeholder="Genre / Style"
          />
          <div className="flex items-center gap-2 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs">
            <span className="text-slate-400">BPM:</span>
            <input
              type="number"
              min={60}
              max={190}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value) || 120)}
              className="w-full bg-transparent text-white font-mono outline-none"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-500 hover:to-amber-500 disabled:opacity-60 p-3 rounded-xl font-bold text-xs text-white transition"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          <span>{loading ? 'Composing Arrangement & Audio...' : 'Create Music'}</span>
        </button>
      </div>

      {track && (
        <div className="bg-[#0d1122] p-5 rounded-2xl border border-indigo-500/30 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">{track.songTitle}</h3>
              <p className="text-xs text-slate-400">
                {track.key} {track.scale} • {track.bpm} BPM • {track.chordProgressionSummary}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={togglePlay}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
                  isPlaying ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                }`}
              >
                {isPlaying ? <Square className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                <span>{isPlaying ? 'Stop' : 'Play'}</span>
              </button>
              {wavUrl && (
                <a
                  href={wavUrl}
                  download="song_synthesis.wav"
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-xs font-bold text-white inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>WAV</span>
                </a>
              )}
              <button
                onClick={() => {
                  const blob = exportCompositionToMidiBlob(track);
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'song_synthesis.mid';
                  a.click();
                }}
                className="px-3 py-1.5 rounded-lg bg-purple-600 text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>MIDI</span>
              </button>
            </div>
          </div>

          {wavUrl && <audio src={wavUrl} controls className="w-full h-9" />}

          <div className="p-3 bg-slate-950/80 border border-white/10 rounded-xl text-xs text-slate-300 whitespace-pre-wrap">
            {track.fullLyrics}
          </div>
        </div>
      )}
    </div>
  );
};

export default UdioStudio;
