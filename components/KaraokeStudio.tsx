import React, { useState, useRef, useEffect } from 'react';
import { Mic, Music, Upload, Square, Play, Sparkles, Loader2, AlertCircle } from 'lucide-react';

const KaraokeStudio: React.FC = () => {
  const [micVolume, setMicVolume] = useState(0.7);
  const [musicVolume, setMusicVolume] = useState(0.75);
  const [echoAmount, setEchoAmount] = useState(0.28);
  const [vocalCutEnabled, setVocalCutEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [backingUrl, setBackingUrl] = useState<string | null>(null);
  const [backingName, setBackingName] = useState<string>('');
  const [lyricTopic, setLyricTopic] = useState('Acoustic Sunset Sing-Along');
  const [lyrics, setLyrics] = useState('');
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const micGainNode = useRef<GainNode | null>(null);
  const musicGainNode = useRef<GainNode | null>(null);
  const echoFeedbackNode = useRef<GainNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const stopKaraoke = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    return () => {
      stopKaraoke();
    };
  }, []);

  const startKaraoke = async () => {
    setErrorMsg(null);
    stopKaraoke();
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const micSource = ctx.createMediaStreamSource(stream);

      const micGain = ctx.createGain();
      micGain.gain.value = micVolume;
      micGainNode.current = micGain;

      const delayNode = ctx.createDelay();
      delayNode.delayTime.value = 0.26;
      const echoFb = ctx.createGain();
      echoFb.gain.value = echoAmount;
      echoFeedbackNode.current = echoFb;

      micSource.connect(micGain);
      micGain.connect(ctx.destination);
      micGain.connect(delayNode);
      delayNode.connect(echoFb);
      echoFb.connect(delayNode);
      delayNode.connect(ctx.destination);

      if (audioElRef.current && backingUrl) {
        const musicSource = ctx.createMediaElementSource(audioElRef.current);
        const musicGain = ctx.createGain();
        musicGain.gain.value = musicVolume;
        musicGainNode.current = musicGain;

        if (vocalCutEnabled) {
          // Center-channel notch filter to suppress lead vocal midrange while keeping stereo instruments
          const notch = ctx.createBiquadFilter();
          notch.type = 'notch';
          notch.frequency.value = 1100;
          notch.Q.value = 1.4;
          musicSource.connect(notch);
          notch.connect(musicGain);
        } else {
          musicSource.connect(musicGain);
        }
        musicGain.connect(ctx.destination);
        await audioElRef.current.play();
      }

      setIsPlaying(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Microphone permission or audio setup failed.');
      stopKaraoke();
    }
  };

  const handleGenerateLyrics = async () => {
    setErrorMsg(null);
    setLoadingLyrics(true);
    try {
      const res = await fetch('/api/gemini/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemini-4-hydrogen',
          contents: [
            {
              parts: [
                {
                  text: `Write timed karaoke lyrics with [00:00] timestamps for a sing-along song titled "${lyricTopic}". Include Verse 1, Chorus, and Bridge.`,
                },
              ],
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to generate lyrics.');
      setLyrics(data.text || '');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to generate karaoke lyrics.');
    } finally {
      setLoadingLyrics(false);
    }
  };

  return (
    <div className="p-6 bg-[#070812] text-slate-100 max-w-4xl mx-auto w-full space-y-6">
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-400/40 flex items-center justify-center">
          <Music className="w-5 h-5 text-emerald-300" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white">Karaoke Studio & Live Vocal Mixer</h1>
          <p className="text-xs text-slate-400">
            Load an instrumental/song, toggle vocal suppression, sing live with mic echo, and generate timestamped karaoke lyrics.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#0d1122] p-5 rounded-2xl border border-white/10 space-y-4">
          <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-white/20 bg-slate-900/80 hover:border-emerald-400/60 cursor-pointer text-xs">
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>{backingName || 'Upload Song / Backing Track (MP3/WAV)'}</span>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  stopKaraoke();
                  setBackingUrl(URL.createObjectURL(file));
                  setBackingName(file.name);
                }
              }}
              className="hidden"
            />
          </label>

          {backingUrl && <audio ref={audioElRef} src={backingUrl} controls className="w-full h-9" />}

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span>Mic Volume</span>
                <span className="font-mono text-emerald-300">{Math.round(micVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1.5"
                step="0.05"
                value={micVolume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setMicVolume(val);
                  if (micGainNode.current) micGainNode.current.gain.value = val;
                }}
                className="w-full accent-emerald-400"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Music Volume</span>
                <span className="font-mono text-cyan-300">{Math.round(musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1.2"
                step="0.05"
                value={musicVolume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setMusicVolume(val);
                  if (musicGainNode.current) musicGainNode.current.gain.value = val;
                }}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span>Live Vocal Echo Feedback</span>
                <span className="font-mono text-indigo-300">{Math.round(echoAmount * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.7"
                step="0.05"
                value={echoAmount}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setEchoAmount(val);
                  if (echoFeedbackNode.current) echoFeedbackNode.current.gain.value = val;
                }}
                className="w-full accent-indigo-400"
              />
            </div>

            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={vocalCutEnabled}
                onChange={(e) => setVocalCutEnabled(e.target.checked)}
                className="accent-emerald-500"
              />
              <span>Center Vocal Attenuation Filter</span>
            </label>
          </div>

          <button
            type="button"
            onClick={isPlaying ? stopKaraoke : startKaraoke}
            className={`w-full py-3 rounded-xl font-bold text-xs text-white flex items-center justify-center gap-2 transition ${
              isPlaying ? 'bg-rose-600 hover:bg-rose-500' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {isPlaying ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
            <span>{isPlaying ? 'Stop Karaoke Mixer' : 'Start Live Karaoke Mixer'}</span>
          </button>
        </div>

        <div className="bg-[#0d1122] p-5 rounded-2xl border border-white/10 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Mic className="w-4 h-4 text-indigo-400" /> Synchronized Lyric Generator
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={lyricTopic}
              onChange={(e) => setLyricTopic(e.target.value)}
              className="flex-1 px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
              placeholder="Song title or karaoke theme..."
            />
            <button
              type="button"
              onClick={handleGenerateLyrics}
              disabled={loadingLyrics}
              className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
            >
              {loadingLyrics ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Lyrics</span>
            </button>
          </div>
          <div className="h-64 overflow-y-auto bg-slate-950/90 border border-white/10 rounded-xl p-3 text-xs text-slate-300 whitespace-pre-wrap leading-relaxed font-mono">
            {lyrics || 'Click "Lyrics" to generate timestamped karaoke lyrics for your sing-along session.'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KaraokeStudio;
