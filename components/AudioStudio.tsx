import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Sparkles,
  Volume2,
  Mic,
  Download,
  Loader2,
  Music,
  Upload,
  AlertCircle,
} from 'lucide-react';
import {
  DEFAULT_MASTERING_DSP,
  DEFAULT_MIXER_STATE,
  audioBufferToWavBlob,
  renderCompositionToWavBlob,
  renderSfxToWavBlob,
} from '../utils/musicAudioEngine';

const AudioStudio: React.FC = () => {
  // 1. Sound FX Generator
  const [sfxKind, setSfxKind] = useState<'impact' | 'whoosh' | 'laser' | 'rain' | 'footstep' | 'chime'>('whoosh');
  const [sfxPrompt, setSfxPrompt] = useState('Cinematic sub-bass whoosh transition into dramatic impact');
  const [sfxLoading, setSfxLoading] = useState(false);
  const [sfxWavUrl, setSfxWavUrl] = useState<string | null>(null);
  const [sfxNotes, setSfxNotes] = useState<string>('');

  // 2. Dialogue & Voice Processor (real Web Audio OfflineAudioContext DSP)
  const [dialogueMode, setDialogueMode] = useState<'Broadcast Clarity' | 'Warm Podcast' | 'De-Mud & Crisp'>('Broadcast Clarity');
  const [dialogueFile, setDialogueFile] = useState<File | null>(null);
  const [dialogueLoading, setDialogueLoading] = useState(false);
  const [dialogueWavUrl, setDialogueWavUrl] = useState<string | null>(null);

  // 3. 10-Band Master Cleanup / EQ Processor
  const [eqFile, setEqFile] = useState<File | null>(null);
  const [lowBoostDb, setLowBoostDb] = useState(2.5);
  const [midCutDb, setMidCutDb] = useState(-1.0);
  const [highAirDb, setHighAirDb] = useState(3.0);
  const [eqLoading, setEqLoading] = useState(false);
  const [eqWavUrl, setEqWavUrl] = useState<string | null>(null);

  // 4. Soundtrack Cue Generator
  const [scorePrompt, setScorePrompt] = useState('Moody nocturnal strings with pulsing ambient synth bass');
  const [scoreLoading, setScoreLoading] = useState(false);
  const [scoreWavUrl, setScoreWavUrl] = useState<string | null>(null);
  const [scoreSummary, setScoreSummary] = useState<string>('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sfxWavUrl) URL.revokeObjectURL(sfxWavUrl);
      if (dialogueWavUrl) URL.revokeObjectURL(dialogueWavUrl);
      if (eqWavUrl) URL.revokeObjectURL(eqWavUrl);
      if (scoreWavUrl) URL.revokeObjectURL(scoreWavUrl);
    };
  }, [sfxWavUrl, dialogueWavUrl, eqWavUrl, scoreWavUrl]);

  const handleGenerateSfx = async () => {
    setErrorMsg(null);
    setSfxLoading(true);
    try {
      const blob = await renderSfxToWavBlob(sfxKind, 2.2);
      setSfxWavUrl(URL.createObjectURL(blob));

      const res = await fetch('/api/gemini/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemini-4-hydrogen',
          contents: [
            {
              parts: [
                {
                  text: `Give a concise 3-line cinema sound-design layering recipe (frequencies, transients, reverb tail) for: "${sfxPrompt}" (Preset base: ${sfxKind}).`,
                },
              ],
            },
          ],
        }),
      });
      const data = await res.json();
      if (data?.text) setSfxNotes(data.text);
    } catch (err: any) {
      setErrorMsg(err?.message || 'SFX synthesis failed.');
    } finally {
      setSfxLoading(false);
    }
  };

  const processAudioFileWithDsp = async (
    file: File,
    opts: { highpassHz: number; lowGain: number; midGain: number; highGain: number; compThresh: number }
  ): Promise<string> => {
    const arrayBuf = await file.arrayBuffer();
    const decodeCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const decoded = await decodeCtx.decodeAudioData(arrayBuf);
    await decodeCtx.close().catch(() => {});

    const offline = new OfflineAudioContext(decoded.numberOfChannels, decoded.length, decoded.sampleRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;

    const hp = offline.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = opts.highpassHz;

    const low = offline.createBiquadFilter();
    low.type = 'lowshelf';
    low.frequency.value = 120;
    low.gain.value = opts.lowGain;

    const mid = offline.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = 2800;
    mid.gain.value = opts.midGain;

    const high = offline.createBiquadFilter();
    high.type = 'highshelf';
    high.frequency.value = 8500;
    high.gain.value = opts.highGain;

    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = opts.compThresh;
    comp.ratio.value = 4;
    comp.attack.value = 0.008;
    comp.release.value = 0.14;

    src.connect(hp);
    hp.connect(low);
    low.connect(mid);
    mid.connect(high);
    high.connect(comp);
    comp.connect(offline.destination);
    src.start(0);

    const rendered = await offline.startRendering();
    return URL.createObjectURL(audioBufferToWavBlob(rendered));
  };

  const handleProcessDialogue = async () => {
    if (!dialogueFile) {
      setErrorMsg('Please select an audio file in Dialogue & Voice Polish first.');
      return;
    }
    setErrorMsg(null);
    setDialogueLoading(true);
    try {
      const preset =
        dialogueMode === 'Broadcast Clarity'
          ? { highpassHz: 95, lowGain: 1.0, midGain: 3.5, highGain: 2.5, compThresh: -20 }
          : dialogueMode === 'Warm Podcast'
          ? { highpassHz: 75, lowGain: 3.0, midGain: 2.0, highGain: 1.5, compThresh: -18 }
          : { highpassHz: 120, lowGain: -1.5, midGain: 4.0, highGain: 3.5, compThresh: -22 };
      const url = await processAudioFileWithDsp(dialogueFile, preset);
      setDialogueWavUrl(url);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not decode or process dialogue audio file.');
    } finally {
      setDialogueLoading(false);
    }
  };

  const handleEnhanceEq = async () => {
    if (!eqFile) {
      setErrorMsg('Please choose an audio file in Master EQ & Cleanup first.');
      return;
    }
    setErrorMsg(null);
    setEqLoading(true);
    try {
      const url = await processAudioFileWithDsp(eqFile, {
        highpassHz: 35,
        lowGain: lowBoostDb,
        midGain: midCutDb,
        highGain: highAirDb,
        compThresh: -15,
      });
      setEqWavUrl(url);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not process audio file.');
    } finally {
      setEqLoading(false);
    }
  };

  const handleGenerateScore = async () => {
    setErrorMsg(null);
    setScoreLoading(true);
    try {
      const res = await fetch('/api/music/compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          songTitle: 'Cinema Score Cue',
          genre: 'Cinematic Score',
          mood: 'Tense / Suspenseful',
          tempoBpm: 94,
          theme: scorePrompt,
          instrumentation: 'Orchestral Strings, Analog Synth Pad, Deep Sub Bass, Taiko Percussions',
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data?.error || 'Failed to generate score.');
      const blob = await renderCompositionToWavBlob(
        data,
        { ...DEFAULT_MIXER_STATE, timbre: 'strings' },
        DEFAULT_MASTERING_DSP
      );
      setScoreWavUrl(URL.createObjectURL(blob));
      setScoreSummary(`${data.key} ${data.scale} (${data.bpm} BPM) — ${data.chordProgressionSummary}`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Score generation failed.');
    } finally {
      setScoreLoading(false);
    }
  };

  return (
    <div className="p-6 bg-[#070812] text-slate-100 max-w-6xl mx-auto w-full space-y-6">
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="w-10 h-10 rounded-xl bg-fuchsia-600/20 border border-fuchsia-400/40 flex items-center justify-center">
          <Sliders className="w-5 h-5 text-fuchsia-300" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white">Audio Mastering & Sound Design Studio</h1>
          <p className="text-xs text-slate-400">
            Synthesize WAV Foley SFX, process voice tracks through Web Audio DSP EQ/compression, and compose cinematic cues.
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
        {/* 1. Sound FX Generator */}
        <div className="p-5 bg-[#0d1122] border border-white/10 rounded-2xl space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-cyan-400" /> Sound FX Synthesizer
          </h2>
          <select
            value={sfxKind}
            onChange={(e) => setSfxKind(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
          >
            <option value="whoosh">Cinematic Whoosh Riser</option>
            <option value="impact">Sub Impact Boom</option>
            <option value="laser">Sci-Fi Plasma Zap</option>
            <option value="chime">UI Harmonic Shimmer Chime</option>
            <option value="rain">Ambient Rain Texture</option>
            <option value="footstep">Gravel Footsteps</option>
          </select>
          <textarea
            value={sfxPrompt}
            onChange={(e) => setSfxPrompt(e.target.value)}
            rows={2}
            className="w-full p-2.5 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
            placeholder="Describe sound effect..."
          />
          <button
            type="button"
            onClick={handleGenerateSfx}
            disabled={sfxLoading}
            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
          >
            {sfxLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{sfxLoading ? 'Synthesizing SFX...' : 'Generate SFX Audio'}</span>
          </button>
          {sfxWavUrl && (
            <div className="space-y-2 pt-2">
              <audio src={sfxWavUrl} controls className="w-full h-9" />
              <a
                href={sfxWavUrl}
                download={`sfx_${sfxKind}.wav`}
                className="text-xs text-cyan-300 hover:underline inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Download WAV
              </a>
            </div>
          )}
          {sfxNotes && <p className="text-[11px] text-slate-300 whitespace-pre-wrap">{sfxNotes}</p>}
        </div>

        {/* 2. Dialogue & Voice DSP */}
        <div className="p-5 bg-[#0d1122] border border-white/10 rounded-2xl space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Mic className="w-4 h-4 text-pink-400" /> Dialogue & Voice Polish DSP
          </h2>
          <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-white/20 bg-slate-900/70 hover:border-pink-400/60 cursor-pointer text-xs text-slate-300">
            <Upload className="w-4 h-4 text-pink-400" />
            <span>{dialogueFile ? dialogueFile.name : 'Choose Vocal / Dialogue File (MP3/WAV)'}</span>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setDialogueFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
          <select
            value={dialogueMode}
            onChange={(e) => setDialogueMode(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
          >
            <option value="Broadcast Clarity">Broadcast Clarity (HP 95Hz + Presence + Comp)</option>
            <option value="Warm Podcast">Warm Podcast (Rich Low + Smooth Air)</option>
            <option value="De-Mud & Crisp">De-Mud & Crisp (HP 120Hz + Crisp 3kHz)</option>
          </select>
          <button
            type="button"
            onClick={handleProcessDialogue}
            disabled={dialogueLoading}
            className="w-full py-2.5 bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
          >
            {dialogueLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sliders className="w-4 h-4" />}
            <span>{dialogueLoading ? 'Processing DSP...' : 'Process Dialogue Audio'}</span>
          </button>
          {dialogueWavUrl && (
            <div className="space-y-2 pt-2">
              <audio src={dialogueWavUrl} controls className="w-full h-9" />
              <a
                href={dialogueWavUrl}
                download="polished_dialogue.wav"
                className="text-xs text-pink-300 hover:underline inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Download Polished WAV
              </a>
            </div>
          )}
        </div>

        {/* 3. Master EQ & Limiter */}
        <div className="p-5 bg-[#0d1122] border border-white/10 rounded-2xl space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" /> Master EQ & Limiter Cleanup
          </h2>
          <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-white/20 bg-slate-900/70 hover:border-emerald-400/60 cursor-pointer text-xs text-slate-300">
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>{eqFile ? eqFile.name : 'Choose Audio Mix to Master (MP3/WAV)'}</span>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setEqFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="bg-slate-900 p-2 rounded-lg">
              <div className="flex justify-between"><span>Low</span><span className="font-mono">{lowBoostDb}dB</span></div>
              <input type="range" min={-8} max={8} step={0.5} value={lowBoostDb} onChange={(e) => setLowBoostDb(parseFloat(e.target.value))} className="w-full" />
            </div>
            <div className="bg-slate-900 p-2 rounded-lg">
              <div className="flex justify-between"><span>Mid</span><span className="font-mono">{midCutDb}dB</span></div>
              <input type="range" min={-8} max={8} step={0.5} value={midCutDb} onChange={(e) => setMidCutDb(parseFloat(e.target.value))} className="w-full" />
            </div>
            <div className="bg-slate-900 p-2 rounded-lg">
              <div className="flex justify-between"><span>Air</span><span className="font-mono">{highAirDb}dB</span></div>
              <input type="range" min={-8} max={8} step={0.5} value={highAirDb} onChange={(e) => setHighAirDb(parseFloat(e.target.value))} className="w-full" />
            </div>
          </div>
          <button
            type="button"
            onClick={handleEnhanceEq}
            disabled={eqLoading}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
          >
            {eqLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{eqLoading ? 'Rendering Master...' : 'Enhance & Master Audio'}</span>
          </button>
          {eqWavUrl && (
            <div className="space-y-2 pt-2">
              <audio src={eqWavUrl} controls className="w-full h-9" />
              <a
                href={eqWavUrl}
                download="mastered_audio.wav"
                className="text-xs text-emerald-300 hover:underline inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Download Mastered WAV
              </a>
            </div>
          )}
        </div>

        {/* 4. Soundtrack Score Generator */}
        <div className="p-5 bg-[#0d1122] border border-white/10 rounded-2xl space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Music className="w-4 h-4 text-indigo-400" /> AI Soundtrack Score Cue
          </h2>
          <textarea
            value={scorePrompt}
            onChange={(e) => setScorePrompt(e.target.value)}
            rows={3}
            className="w-full p-2.5 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
            placeholder="Describe cinematic mood (e.g., moody orchestral score)..."
          />
          <button
            type="button"
            onClick={handleGenerateScore}
            disabled={scoreLoading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
          >
            {scoreLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Music className="w-4 h-4" />}
            <span>{scoreLoading ? 'Composing Score Cue...' : 'Generate Soundtrack Cue'}</span>
          </button>
          {scoreSummary && <p className="text-[11px] text-indigo-200">{scoreSummary}</p>}
          {scoreWavUrl && (
            <div className="space-y-2 pt-2">
              <audio src={scoreWavUrl} controls className="w-full h-9" />
              <a
                href={scoreWavUrl}
                download="cinema_score_cue.wav"
                className="text-xs text-indigo-300 hover:underline inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Download Score WAV
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AudioStudio;
