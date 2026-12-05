import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  MusicCompositionBrief,
  MusicGenre,
  MusicMood,
  StudioProductionBrief,
  ProductionGoal,
} from '../types';
import RecordingStudio from './RecordingStudio';
import {
  ComposedArrangement,
  DEFAULT_MASTERING_DSP,
  DEFAULT_MIXER_STATE,
  InstrumentTimbre,
  MasteringDspSettings,
  MixerTrackState,
  MusicSequencerEngine,
  exportCompositionToMidiBlob,
  renderCompositionToWavBlob,
} from '../utils/musicAudioEngine';
import {
  Music,
  Play,
  Square,
  Sparkles,
  Download,
  Sliders,
  Mic,
  Volume2,
  VolumeX,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  Repeat,
  FileAudio,
  Wand2,
  ArrowRight,
} from 'lucide-react';

interface MusicComposerProps {
  onGenerate?: (payload: { task: 'compose' | 'produce'; data: any }) => void;
  onVocalFeedback?: (audioBase64: string) => void;
}

type StudioStep = 'compose' | 'record' | 'produce';

interface MasteringChainResult {
  trackTitle: string;
  productionGoal: string;
  targetLufs: number;
  truePeakCeilingDb: number;
  stereoWidthPercent: number;
  eqBands: {
    lowGainDb: number;
    lowFreqHz: number;
    midGainDb: number;
    midFreqHz: number;
    highGainDb: number;
    highFreqHz: number;
  };
  compressor: {
    thresholdDb: number;
    ratio: number;
    attackMs: number;
    releaseMs: number;
    makeupGainDb: number;
  };
  reverb: {
    mixPercent: number;
    decaySec: number;
    preDelayMs: number;
  };
  signalChain: {
    stage: string;
    pluginType: string;
    parameters: string;
    rationale: string;
  }[];
  masteringSummary: string;
  vocalMixNotes: string;
  automationCues: string;
}

const PRESET_BRIEFS = [
  {
    label: 'Neon Synthwave',
    songTitle: 'Midnight Skyline',
    genre: MusicGenre.EDM,
    mood: MusicMood.EPIC_HEROIC,
    tempo: '118',
    keySignature: 'F# Minor',
    instrumentation: 'Analog Juno Synth Pad, Arpeggiated Lead, Punchy Synth Bass, Gated Electronic Drums',
    theme: 'Driving through neon rain-slicked city streets at 2 AM chasing tomorrow',
  },
  {
    label: 'Lo-Fi Study Groove',
    songTitle: 'Rainy Cafe Window',
    genre: MusicGenre.LOFI,
    mood: MusicMood.RELAXED_CHILL,
    tempo: '82',
    keySignature: 'C Major',
    instrumentation: 'Warm Rhodes Electric Piano, Dusty Boom-Bap Kit, Deep Sub Bass, Vinyl Texture',
    theme: 'Late night coffee shop warmth while rain taps gently outside',
  },
  {
    label: 'Radio Pop Anthem',
    songTitle: 'Golden Horizon',
    genre: MusicGenre.POP,
    mood: MusicMood.HAPPY_UPBEAT,
    tempo: '124',
    keySignature: 'G Major',
    instrumentation: 'Bright Acoustic Piano, Layered Synth Chords, Funk Bass Guitar, Crisp Pop Drums',
    theme: 'Celebrating a breakthrough moment with unstoppable energy and bright summer vibes',
  },
  {
    label: 'Cinema Trailer Score',
    songTitle: 'Awakening The Titan',
    genre: MusicGenre.CINEMATIC_SCORE,
    mood: MusicMood.TENSE_SUSPENSEFUL,
    tempo: '96',
    keySignature: 'D Minor',
    instrumentation: 'Orchestral Strings, Brass Swells, Sub Hits, Taiko Percussion, Piano Motif',
    theme: 'Slow mysterious tension building into a massive heroic climax',
  },
];

const MusicComposer: React.FC<MusicComposerProps> = ({ onGenerate, onVocalFeedback }) => {
  const [step, setStep] = useState<StudioStep>('compose');

  // Step 1 Brief State
  const [compositionBrief, setCompositionBrief] = useState<MusicCompositionBrief>({
    songTitle: 'Midnight Skyline',
    genre: MusicGenre.POP,
    mood: MusicMood.HAPPY_UPBEAT,
    instrumentation: 'Grand Piano, Warm Analog Pad, Deep Bass, Modern Drum Kit',
    tempo: '120',
    theme: 'Uplifting modern track with memorable melodic hook and dynamic chorus lift',
  });
  const [keySignature, setKeySignature] = useState<string>('Auto (Best for Mood)');
  const [timeSignature, setTimeSignature] = useState<string>('4/4');
  const [structurePreset, setStructurePreset] = useState<string>(
    'Intro -> Verse 1 -> Chorus -> Verse 2 -> Bridge -> Chorus -> Outro'
  );

  // Composition & Playback State
  const [isComposing, setIsComposing] = useState(false);
  const [composeError, setComposeError] = useState<string | null>(null);
  const [arrangement, setArrangement] = useState<ComposedArrangement | null>(null);
  const [mixer, setMixer] = useState<MixerTrackState>(DEFAULT_MIXER_STATE);
  const [dsp, setDsp] = useState<MasteringDspSettings>(DEFAULT_MASTERING_DSP);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loopPlayback, setLoopPlayback] = useState(true);
  const [activeSectionIdx, setActiveSectionIdx] = useState<number>(0);
  const [activeChordIdx, setActiveChordIdx] = useState<number>(0);
  const [spectrumBars, setSpectrumBars] = useState<number[]>(Array(20).fill(6));
  const [renderedWavUrl, setRenderedWavUrl] = useState<string | null>(null);
  const [isRenderingWav, setIsRenderingWav] = useState(false);
  const [copiedLyrics, setCopiedLyrics] = useState(false);

  // Step 3 Mastering State
  const [productionBrief, setProductionBrief] = useState<StudioProductionBrief>({
    trackTitle: 'Midnight Skyline',
    productionGoal: ProductionGoal.RADIO_READY_POP,
    compositionPlan: '',
    vocalPerformanceAnalysis: '',
    additionalNotes: 'Wide stereo chorus, warm low-end punch, crisp vocal air at 10kHz',
  });
  const [isProducing, setIsProducing] = useState(false);
  const [produceError, setProduceError] = useState<string | null>(null);
  const [masteringResult, setMasteringResult] = useState<MasteringChainResult | null>(null);
  const [masteredWavUrl, setMasteredWavUrl] = useState<string | null>(null);

  const engineRef = useRef<MusicSequencerEngine | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    engineRef.current = new MusicSequencerEngine();
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      engineRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    engineRef.current?.updateMixer(mixer);
  }, [mixer]);

  useEffect(() => {
    engineRef.current?.updateDsp(dsp);
  }, [dsp]);

  useEffect(() => {
    engineRef.current?.setLoop(loopPlayback);
  }, [loopPlayback]);

  useEffect(() => {
    return () => {
      if (renderedWavUrl) URL.revokeObjectURL(renderedWavUrl);
    };
  }, [renderedWavUrl]);

  useEffect(() => {
    return () => {
      if (masteredWavUrl) URL.revokeObjectURL(masteredWavUrl);
    };
  }, [masteredWavUrl]);

  const startSpectrumLoop = useCallback(() => {
    const tick = () => {
      const analyser = engineRef.current?.getAnalyser();
      if (analyser) {
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        const bars: number[] = [];
        const stepSize = Math.max(1, Math.floor(data.length / 20));
        for (let i = 0; i < 20; i++) {
          const val = data[Math.min(data.length - 1, i * stepSize)] || 0;
          bars.push(Math.max(6, Math.round((val / 255) * 100)));
        }
        setSpectrumBars(bars);
      }
      animFrameRef.current = requestAnimationFrame(tick);
    };
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  const stopSpectrumLoop = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setSpectrumBars(Array(20).fill(6));
  }, []);

  const handleStopPlayback = useCallback(() => {
    engineRef.current?.stop();
    setIsPlaying(false);
    stopSpectrumLoop();
  }, [stopSpectrumLoop]);

  const handlePlayArrangement = async (startSection = 0, overrideArrangement?: ComposedArrangement) => {
    const target = overrideArrangement || arrangement;
    if (!target || !engineRef.current) return;
    setIsPlaying(true);
    await engineRef.current.play(
      target,
      mixer,
      dsp,
      (secIdx, chIdx) => {
        setActiveSectionIdx(secIdx);
        setActiveChordIdx(chIdx);
      },
      () => {
        setIsPlaying(false);
        stopSpectrumLoop();
      },
      startSection
    );
    startSpectrumLoop();
  };

  const applyPreset = (preset: (typeof PRESET_BRIEFS)[number]) => {
    setCompositionBrief({
      songTitle: preset.songTitle,
      genre: preset.genre,
      mood: preset.mood,
      tempo: preset.tempo,
      instrumentation: preset.instrumentation,
      theme: preset.theme,
    });
    setKeySignature(preset.keySignature);
    setProductionBrief((p) => ({ ...p, trackTitle: preset.songTitle }));
  };

  const handleComposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setComposeError(null);
    setIsComposing(true);
    handleStopPlayback();

    const safeBrief: MusicCompositionBrief = {
      ...compositionBrief,
      songTitle: compositionBrief.songTitle.trim() || 'TrueArt Resonance',
      instrumentation:
        compositionBrief.instrumentation.trim() ||
        'Grand Piano, Analog Synth Pad, Deep Bass, Modern Drum Kit',
      tempo: compositionBrief.tempo.trim() || '120',
      theme:
        compositionBrief.theme.trim() ||
        `${compositionBrief.mood} ${compositionBrief.genre} original studio arrangement`,
    };

    try {
      const res = await fetch('/api/music/compose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...safeBrief,
          keySignature: keySignature === 'Auto (Best for Mood)' ? '' : keySignature,
          timeSignature,
          structurePreset,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data?.error || 'Failed to generate music composition.');
      }

      const composed: ComposedArrangement = {
        songTitle: data.songTitle || safeBrief.songTitle,
        key: data.key || 'C',
        scale: data.scale || 'Major',
        bpm: Number(data.bpm) || parseInt(safeBrief.tempo, 10) || 120,
        timeSignature: data.timeSignature || timeSignature,
        chordProgressionSummary: data.chordProgressionSummary || '',
        melodyDescription: data.melodyDescription || '',
        rhythmNotes: data.rhythmNotes || '',
        mixingTips: data.mixingTips || '',
        fullLyrics: data.fullLyrics || '',
        sections: Array.isArray(data.sections) && data.sections.length > 0
          ? data.sections
          : [
              {
                name: 'Chorus',
                bars: 4,
                chords: ['C', 'G', 'Am', 'F'],
                melodyNotes: ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'G4'],
                bassNotes: ['C2', 'G2', 'A2', 'F2'],
                drumStyle: 'four-on-floor',
                energy: 8,
                lyrics: 'Instrumental groove ready for playback.',
                arrangementNotes: 'Full band arrangement.',
              },
            ],
      };

      setArrangement(composed);
      setActiveSectionIdx(0);
      setActiveChordIdx(0);

      // Build human-readable summary for Step 3 auto-fill
      const summaryText = [
        `Title: ${composed.songTitle} (${composed.key} ${composed.scale}, ${composed.bpm} BPM, ${composed.timeSignature})`,
        `Progression: ${composed.chordProgressionSummary}`,
        `Melody: ${composed.melodyDescription}`,
        `Rhythm: ${composed.rhythmNotes}`,
        ...composed.sections.map(
          (s) => `[${s.name}] Chords: ${s.chords.join(' - ')} | Drums: ${s.drumStyle}`
        ),
      ].join('\n');

      setProductionBrief((prev) => ({
        ...prev,
        trackTitle: composed.songTitle,
        compositionPlan: summaryText,
      }));

      // Notify parent chat log if callback provided (non-blocking)
      onGenerate?.({ task: 'compose', data: safeBrief });

      // Render WAV in background so `<audio>` + Step 2 backing track are immediately ready
      setIsRenderingWav(true);
      try {
        const wavBlob = await renderCompositionToWavBlob(composed, mixer, dsp);
        const url = URL.createObjectURL(wavBlob);
        setRenderedWavUrl(url);
      } finally {
        setIsRenderingWav(false);
      }
    } catch (err: any) {
      console.error('Compose error:', err);
      setComposeError(err?.message || 'Unable to generate music arrangement. Check API key configuration.');
    } finally {
      setIsComposing(false);
    }
  };

  const handleRenderAndDownloadWav = async (customName?: string, useCurrentDsp = true) => {
    if (!arrangement) return;
    setIsRenderingWav(true);
    try {
      const effectiveDsp = useCurrentDsp ? dsp : { ...dsp, enabled: false };
      const wavBlob = await renderCompositionToWavBlob(arrangement, mixer, effectiveDsp);
      const url = URL.createObjectURL(wavBlob);
      if (useCurrentDsp) {
        setMasteredWavUrl(url);
      } else {
        setRenderedWavUrl(url);
      }
      const a = document.createElement('a');
      a.href = url;
      const cleanName = (customName || arrangement.songTitle || 'trueart_track')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_');
      a.download = `${cleanName}.wav`;
      a.click();
    } finally {
      setIsRenderingWav(false);
    }
  };

  const handleDownloadMidi = () => {
    if (!arrangement) return;
    const midiBlob = exportCompositionToMidiBlob(arrangement);
    const url = URL.createObjectURL(midiBlob);
    const a = document.createElement('a');
    a.href = url;
    const cleanName = (arrangement.songTitle || 'trueart_track')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');
    a.download = `${cleanName}.mid`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleChordEdit = (secIdx: number, chIdx: number, nextChord: string) => {
    if (!arrangement) return;
    const nextSections = arrangement.sections.map((sec, sI) => {
      if (sI !== secIdx) return sec;
      const nextChords = sec.chords.map((c, cI) => (cI === chIdx ? nextChord : c));
      return { ...sec, chords: nextChords };
    });
    const updated = { ...arrangement, sections: nextSections };
    setArrangement(updated);
    if (isPlaying) {
      handlePlayArrangement(activeSectionIdx, updated);
    }
  };

  const handleBpmChange = (nextBpm: number) => {
    const clamped = Math.max(50, Math.min(200, nextBpm));
    setCompositionBrief((p) => ({ ...p, tempo: String(clamped) }));
    if (arrangement) {
      const updated = { ...arrangement, bpm: clamped };
      setArrangement(updated);
      if (isPlaying) {
        handlePlayArrangement(activeSectionIdx, updated);
      }
    }
  };

  const handleSendToVocalBooth = async () => {
    if (arrangement && !renderedWavUrl) {
      setIsRenderingWav(true);
      try {
        const wavBlob = await renderCompositionToWavBlob(arrangement, mixer, dsp);
        setRenderedWavUrl(URL.createObjectURL(wavBlob));
      } finally {
        setIsRenderingWav(false);
      }
    }
    handleStopPlayback();
    setStep('record');
  };

  const handleProduceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProduceError(null);
    setIsProducing(true);

    const safePayload: StudioProductionBrief = {
      ...productionBrief,
      trackTitle: productionBrief.trackTitle.trim() || arrangement?.songTitle || 'TrueArt Master',
      compositionPlan:
        productionBrief.compositionPlan.trim() ||
        'Multi-track harmonic arrangement with chords, bassline, melody, and drum kit.',
      vocalPerformanceAnalysis:
        productionBrief.vocalPerformanceAnalysis.trim() ||
        'Studio vocal track needing gentle 100Hz high-pass, 3kHz presence, and transparent compression.',
    };

    try {
      const res = await fetch('/api/music/produce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(safePayload),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data?.error || 'Failed to generate mastering plan.');
      }
      setMasteringResult(data);

      // Apply AI-designed numeric DSP values live to the Web Audio Master Bus!
      if (data.eqBands && data.compressor && data.reverb) {
        const nextDsp: MasteringDspSettings = {
          enabled: true,
          lowGainDb: Number(data.eqBands.lowGainDb) || 1.5,
          lowFreqHz: Number(data.eqBands.lowFreqHz) || 110,
          midGainDb: Number(data.eqBands.midGainDb) || 0.5,
          midFreqHz: Number(data.eqBands.midFreqHz) || 1800,
          highGainDb: Number(data.eqBands.highGainDb) || 2.0,
          highFreqHz: Number(data.eqBands.highFreqHz) || 8500,
          compThresholdDb: Number(data.compressor.thresholdDb) || -16,
          compRatio: Number(data.compressor.ratio) || 3.5,
          compAttackMs: Number(data.compressor.attackMs) || 12,
          compReleaseMs: Number(data.compressor.releaseMs) || 140,
          reverbMix: Math.max(0, Math.min(0.6, (Number(data.reverb.mixPercent) || 20) / 100)),
          masterGain: 0.95,
        };
        setDsp(nextDsp);
        if (arrangement) {
          const masteredBlob = await renderCompositionToWavBlob(arrangement, mixer, nextDsp);
          setMasteredWavUrl(URL.createObjectURL(masteredBlob));
        }
      }

      onGenerate?.({ task: 'produce', data: safePayload });
    } catch (err: any) {
      console.error('Produce error:', err);
      setProduceError(err?.message || 'Unable to generate mastering chain.');
    } finally {
      setIsProducing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#060812] text-slate-100 overflow-y-auto custom-scrollbar p-4 sm:p-6">
      <div className="max-w-6xl mx-auto w-full space-y-6">
        {/* Studio Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-900/40 shrink-0">
              <Music className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                TrueArtAvatar MusicLab & Mastering Workstation
              </h1>
              <p className="text-xs text-slate-400">
                Compose polyphonic arrangements with TrueArtAvatar AI, audition live with Web Audio synthesis, record vocals, & export WAV/MIDI.
              </p>
            </div>
          </div>

          {/* Clickable 3-Stage Workflow Bar */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-2xl border border-white/10 shrink-0">
            {[
              { id: 'compose' as StudioStep, label: '1. Compose', icon: <Wand2 className="w-3.5 h-3.5" /> },
              { id: 'record' as StudioStep, label: '2. Vocal Booth', icon: <Mic className="w-3.5 h-3.5" /> },
              { id: 'produce' as StudioStep, label: '3. Master', icon: <Sliders className="w-3.5 h-3.5" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStep(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  step === tab.id
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* STEP 1: COMPOSE & SYNTHESIZE */}
        {step === 'compose' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Creative Brief Form */}
            <form
              onSubmit={handleComposeSubmit}
              className="lg:col-span-5 bg-[#0c1020] border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Composition Brief
                </h2>
                <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/15 px-2 py-0.5 rounded-md border border-indigo-500/30">
                  TrueArtAvatar Engine + Web Audio
                </span>
              </div>

              {/* Quick Genre Presets */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400">Quick Studio Presets:</span>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_BRIEFS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-indigo-600/30 border border-white/10 hover:border-indigo-400/50 text-[11px] font-medium text-slate-200 transition"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Song Title</label>
                <input
                  type="text"
                  value={compositionBrief.songTitle}
                  onChange={(e) =>
                    setCompositionBrief((p) => ({ ...p, songTitle: e.target.value }))
                  }
                  placeholder="e.g., Midnight Skyline"
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Genre</label>
                  <select
                    value={compositionBrief.genre}
                    onChange={(e) =>
                      setCompositionBrief((p) => ({ ...p, genre: e.target.value as MusicGenre }))
                    }
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {Object.values(MusicGenre).map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Mood</label>
                  <select
                    value={compositionBrief.mood}
                    onChange={(e) =>
                      setCompositionBrief((p) => ({ ...p, mood: e.target.value as MusicMood }))
                    }
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {Object.values(MusicMood).map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Tempo (BPM)</label>
                  <input
                    type="number"
                    min={50}
                    max={200}
                    value={compositionBrief.tempo}
                    onChange={(e) =>
                      setCompositionBrief((p) => ({ ...p, tempo: e.target.value }))
                    }
                    className="w-full px-2.5 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Key / Scale</label>
                  <select
                    value={keySignature}
                    onChange={(e) => setKeySignature(e.target.value)}
                    className="w-full px-2 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Auto (Best for Mood)">Auto</option>
                    <option value="C Major">C Maj</option>
                    <option value="A Minor">A Min</option>
                    <option value="G Major">G Maj</option>
                    <option value="E Minor">E Min</option>
                    <option value="F Major">F Maj</option>
                    <option value="D Minor">D Min</option>
                    <option value="F# Minor">F# Min</option>
                    <option value="Bb Major">Bb Maj</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Meter</label>
                  <select
                    value={timeSignature}
                    onChange={(e) => setTimeSignature(e.target.value)}
                    className="w-full px-2 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="4/4">4/4</option>
                    <option value="3/4">3/4</option>
                    <option value="6/8">6/8</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Song Structure</label>
                <select
                  value={structurePreset}
                  onChange={(e) => setStructurePreset(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Intro -> Verse 1 -> Chorus -> Verse 2 -> Bridge -> Chorus -> Outro">
                    Full Pop / Song Structure (7 Sections)
                  </option>
                  <option value="Intro Build -> Main Drop -> Breakdown -> Final Drop">
                    Electronic / EDM Drop (4 Sections)
                  </option>
                  <option value="Theme A -> Variation B -> Groove C">
                    Lo-Fi / Instrumental Loop (3 Sections)
                  </option>
                  <option value="Atmospheric Intro -> Rising Tension -> Heroic Climax -> Resolve">
                    Cinematic Score Arc (4 Sections)
                  </option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Instrumentation</label>
                <textarea
                  value={compositionBrief.instrumentation}
                  onChange={(e) =>
                    setCompositionBrief((p) => ({ ...p, instrumentation: e.target.value }))
                  }
                  placeholder="Piano, Analog Synth, Fingered Bass, Crisp Drums..."
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Theme, Story & Musical Direction
                </label>
                <textarea
                  value={compositionBrief.theme}
                  onChange={(e) =>
                    setCompositionBrief((p) => ({ ...p, theme: e.target.value }))
                  }
                  placeholder="Describe the vibe, lyrics theme, or harmonic feel..."
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {composeError && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{composeError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isComposing}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 disabled:opacity-60 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-950/60 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {isComposing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Composing Chords, Melody & Audio...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Music & Composition</span>
                  </>
                )}
              </button>
            </form>

            {/* Right: Live DAW Player, Multi-Track Stem Mixer, Chord Editor & Exports */}
            <div className="lg:col-span-7 space-y-4">
              {!arrangement && !isComposing && (
                <div className="bg-[#0c1020] border border-white/10 rounded-2xl p-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-3xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center mx-auto">
                    <Music className="w-8 h-8 text-indigo-400" />
                  </div>
                  <div className="space-y-1 max-w-md mx-auto">
                    <h3 className="text-base font-bold text-white">
                      Interactive Music & Audio Workstation Ready
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Click <strong className="text-indigo-300">Generate Music & Composition</strong> on the left to compose full chord progressions, melodies, basslines, drums, and lyrics — then play, edit chords live, and export WAV or MIDI.
                    </p>
                  </div>
                </div>
              )}

              {isComposing && (
                <div className="bg-[#0c1020] border border-indigo-500/30 rounded-2xl p-10 text-center space-y-3">
                  <Loader2 className="w-9 h-9 text-indigo-400 animate-spin mx-auto" />
                  <h3 className="text-sm font-bold text-white">
                    Composing Multi-Track Harmony & Synthesis Arrangement...
                  </h3>
                  <p className="text-xs text-slate-400">
                    Generating sections, chord voicings, lead melody, bassline, rhythm groove, and lyrics.
                  </p>
                </div>
              )}

              {arrangement && !isComposing && (
                <>
                  {/* Live Transport & Visualizer */}
                  <div className="bg-[#0c1020] border border-indigo-500/30 rounded-2xl p-5 space-y-4 shadow-xl">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-black text-white">{arrangement.songTitle}</h3>
                          <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 text-[11px] font-mono font-bold">
                            {arrangement.key} {arrangement.scale}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[11px] font-mono font-bold">
                            {arrangement.bpm} BPM • {arrangement.timeSignature}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{arrangement.chordProgressionSummary}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            isPlaying ? handleStopPlayback() : handlePlayArrangement(activeSectionIdx)
                          }
                          className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shadow-md ${
                            isPlaying
                              ? 'bg-rose-600 hover:bg-rose-500 text-white'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          }`}
                        >
                          {isPlaying ? (
                            <>
                              <Square className="w-3.5 h-3.5 fill-white" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 fill-white" />
                              <span>Play Track</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setLoopPlayback((l) => !l)}
                          className={`p-2 rounded-xl border text-xs transition ${
                            loopPlayback
                              ? 'bg-indigo-600/30 border-indigo-400/50 text-indigo-200'
                              : 'bg-white/5 border-white/10 text-slate-400'
                          }`}
                          title="Toggle Loop Playback"
                        >
                          <Repeat className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Live Audio Spectrum Visualizer */}
                    <div className="h-14 bg-slate-950/90 border border-white/10 rounded-xl px-3 py-2 flex items-end gap-1.5">
                      {spectrumBars.map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t-sm bg-gradient-to-t from-indigo-600 via-purple-500 to-cyan-400 transition-all duration-75"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>

                    {/* Tempo Live Slider + Instrument Timbre */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="bg-slate-900/80 border border-white/10 rounded-xl p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-400 font-semibold">Live Tempo</span>
                          <span className="font-mono text-cyan-300 font-bold">{arrangement.bpm} BPM</span>
                        </div>
                        <input
                          type="range"
                          min={60}
                          max={180}
                          value={arrangement.bpm}
                          onChange={(e) => handleBpmChange(Number(e.target.value))}
                          className="w-full accent-indigo-500"
                        />
                      </div>

                      <div className="bg-slate-900/80 border border-white/10 rounded-xl p-3 space-y-1.5">
                        <label className="block text-[11px] text-slate-400 font-semibold">
                          Chord & Keys Synth Patch
                        </label>
                        <select
                          value={mixer.timbre}
                          onChange={(e) =>
                            setMixer((m) => ({ ...m, timbre: e.target.value as InstrumentTimbre }))
                          }
                          className="w-full px-2.5 py-1.5 bg-slate-950 border border-white/10 rounded-lg text-xs text-white"
                        >
                          <option value="piano">Concert Grand Keys</option>
                          <option value="rhodes">Lo-Fi Warm Electric Piano</option>
                          <option value="pad">Analog Poly Synth Pad</option>
                          <option value="strings">Cinematic Strings Ensemble</option>
                          <option value="pluck">Acoustic Pluck Synth</option>
                        </select>
                      </div>
                    </div>

                    {/* 4-Channel Stem Mixer */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {(
                        [
                          { key: 'chords', label: 'Chords / Keys', volKey: 'chordsVolume', muteKey: 'chordsMuted' },
                          { key: 'melody', label: 'Lead Melody', volKey: 'melodyVolume', muteKey: 'melodyMuted' },
                          { key: 'bass', label: 'Bassline', volKey: 'bassVolume', muteKey: 'bassMuted' },
                          { key: 'drums', label: 'Drums & Groove', volKey: 'drumsVolume', muteKey: 'drumsMuted' },
                        ] as const
                      ).map((tr) => {
                        const isMuted = mixer[tr.muteKey];
                        const volVal = mixer[tr.volKey];
                        return (
                          <div
                            key={tr.key}
                            className="bg-slate-900/80 border border-white/10 rounded-xl p-2.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-bold text-slate-200 truncate">
                                {tr.label}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setMixer((m) => ({ ...m, [tr.muteKey]: !m[tr.muteKey] }))
                                }
                                className={`p-1 rounded-md text-[10px] ${
                                  isMuted
                                    ? 'bg-rose-500/20 text-rose-300'
                                    : 'bg-white/5 text-slate-300 hover:text-white'
                                }`}
                                title={isMuted ? 'Unmute Track' : 'Mute Track'}
                              >
                                {isMuted ? (
                                  <VolumeX className="w-3.5 h-3.5" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.02}
                              value={volVal}
                              onChange={(e) =>
                                setMixer((m) => ({ ...m, [tr.volKey]: parseFloat(e.target.value) }))
                              }
                              className="w-full accent-cyan-400"
                            />
                          </div>
                        );
                      })}
                    </div>

                    {/* Rendered WAV Audio Player & Export Action Bar */}
                    <div className="pt-2 border-t border-white/10 space-y-3">
                      {renderedWavUrl && (
                        <div className="bg-slate-950/80 border border-white/10 rounded-xl p-2.5 flex flex-col sm:flex-row sm:items-center gap-2">
                          <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5 shrink-0">
                            <FileAudio className="w-3.5 h-3.5" />
                            Rendered Audio:
                          </span>
                          <audio src={renderedWavUrl} controls className="w-full h-8" />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRenderAndDownloadWav(arrangement.songTitle, false)}
                          disabled={isRenderingWav}
                          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                        >
                          {isRenderingWav ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>Download WAV Audio</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleDownloadMidi}
                          className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export Multi-Track MIDI (.mid)</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSendToVocalBooth}
                          className="ml-auto px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>Record Vocals Over Track</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Section Timeline & Editable Chord Grid */}
                  <div className="bg-[#0c1020] border border-white/10 rounded-2xl p-5 space-y-3 shadow-xl">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Song Sections & Editable Chord Progression
                      </h4>
                      <span className="text-[11px] text-slate-400">
                        Click a section to audition • Edit any chord symbol live
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {arrangement.sections.map((sec, sIdx) => {
                        const isSecActive = isPlaying && activeSectionIdx === sIdx;
                        return (
                          <div
                            key={`${sec.name}-${sIdx}`}
                            className={`p-3.5 rounded-xl border transition ${
                              isSecActive
                                ? 'bg-indigo-950/50 border-indigo-400/60'
                                : 'bg-slate-900/70 border-white/10'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handlePlayArrangement(sIdx)}
                                  className="px-2.5 py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white text-[11px] font-bold inline-flex items-center gap-1 transition"
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  <span>{sec.name}</span>
                                </button>
                                <span className="text-[10px] font-mono text-slate-400">
                                  {sec.bars} bars • Drums: {sec.drumStyle} • Energy {sec.energy}/10
                                </span>
                              </div>
                            </div>

                            {/* Editable Chords */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                              {sec.chords.map((chord, cIdx) => {
                                const isChordLit = isSecActive && activeChordIdx === cIdx;
                                return (
                                  <input
                                    key={`${sIdx}-ch-${cIdx}`}
                                    type="text"
                                    value={chord}
                                    onChange={(e) => handleChordEdit(sIdx, cIdx, e.target.value)}
                                    className={`px-2.5 py-1.5 rounded-lg text-center font-mono text-xs font-bold border focus:outline-none transition ${
                                      isChordLit
                                        ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-sm'
                                        : 'bg-slate-950 border-white/10 text-indigo-200 focus:border-indigo-400'
                                    }`}
                                    aria-label={`${sec.name} chord ${cIdx + 1}`}
                                  />
                                );
                              })}
                            </div>

                            {sec.lyrics && (
                              <p className="text-[11px] text-slate-300 italic">{sec.lyrics}</p>
                            )}
                            {sec.arrangementNotes && (
                              <p className="text-[10px] text-slate-400 mt-1">{sec.arrangementNotes}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Lyrics & Production Notes */}
                  <div className="bg-[#0c1020] border border-white/10 rounded-2xl p-5 space-y-3 shadow-xl">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Lyrics, Melody & Mixing Blueprint
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(arrangement.fullLyrics || '');
                          setCopiedLyrics(true);
                          setTimeout(() => setCopiedLyrics(false), 1800);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 inline-flex items-center gap-1"
                      >
                        {copiedLyrics ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedLyrics ? 'Copied' : 'Copy Lyrics'}</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="bg-slate-900/70 border border-white/10 rounded-xl p-3 space-y-1.5">
                        <div className="font-bold text-indigo-300">Lyrics Sheet</div>
                        <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                          {arrangement.fullLyrics}
                        </p>
                      </div>
                      <div className="bg-slate-900/70 border border-white/10 rounded-xl p-3 space-y-2 text-slate-300">
                        <div>
                          <span className="font-bold text-cyan-300">Melody: </span>
                          {arrangement.melodyDescription}
                        </div>
                        <div>
                          <span className="font-bold text-emerald-300">Rhythm: </span>
                          {arrangement.rhythmNotes}
                        </div>
                        <div>
                          <span className="font-bold text-amber-300">Mix Guidance: </span>
                          {arrangement.mixingTips}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: VOCAL RECORDING BOOTH */}
        {step === 'record' && (
          <div className="bg-[#0c1020] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <RecordingStudio
              onGetFeedback={onVocalFeedback}
              initialBackingTrackUrl={renderedWavUrl}
              initialBackingTrackLabel={
                arrangement ? `${arrangement.songTitle} (${arrangement.bpm} BPM Instrumental)` : undefined
              }
              onAnalysisComplete={(analysis) => {
                setProductionBrief((p) => ({
                  ...p,
                  vocalPerformanceAnalysis: analysis,
                }));
              }}
            />
            <div className="flex justify-between pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setStep('compose')}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300"
              >
                ← Back to Compose
              </button>
              <button
                type="button"
                onClick={() => setStep('produce')}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                <span>Proceed to AI Mastering</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: MIXING & MASTERING ENGINEER */}
        {step === 'produce' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleProduceSubmit}
              className="lg:col-span-5 bg-[#0c1020] border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl"
            >
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                AI Mixing & Mastering Brief
              </h2>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Track Title</label>
                <input
                  type="text"
                  value={productionBrief.trackTitle}
                  onChange={(e) =>
                    setProductionBrief((p) => ({ ...p, trackTitle: e.target.value }))
                  }
                  placeholder="Midnight Skyline"
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Target Sonic Profile</label>
                <select
                  value={productionBrief.productionGoal}
                  onChange={(e) =>
                    setProductionBrief((p) => ({
                      ...p,
                      productionGoal: e.target.value as ProductionGoal,
                    }))
                  }
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
                >
                  {Object.values(ProductionGoal).map((goal) => (
                    <option key={goal} value={goal}>
                      {goal}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Composition Blueprint (Auto-filled from Step 1)
                </label>
                <textarea
                  value={productionBrief.compositionPlan}
                  onChange={(e) =>
                    setProductionBrief((p) => ({ ...p, compositionPlan: e.target.value }))
                  }
                  placeholder="Describe or compose your track in Step 1..."
                  rows={4}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs font-mono text-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Vocal Performance Notes (Auto-filled from Step 2)
                </label>
                <textarea
                  value={productionBrief.vocalPerformanceAnalysis}
                  onChange={(e) =>
                    setProductionBrief((p) => ({
                      ...p,
                      vocalPerformanceAnalysis: e.target.value,
                    }))
                  }
                  placeholder="Optional vocal notes or feedback from Step 2..."
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs font-mono text-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Additional Producer Notes</label>
                <input
                  type="text"
                  value={productionBrief.additionalNotes}
                  onChange={(e) =>
                    setProductionBrief((p) => ({ ...p, additionalNotes: e.target.value }))
                  }
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white"
                />
              </div>

              {produceError && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{produceError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isProducing}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 disabled:opacity-60 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
              >
                {isProducing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Computing DSP Mastering Chain...</span>
                  </>
                ) : (
                  <>
                    <Sliders className="w-4 h-4" />
                    <span>Generate Mastering Chain & Apply DSP</span>
                  </>
                )}
              </button>
            </form>

            {/* Right: Live Master Bus Controls & AI Mastering Output */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[#0c1020] border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-emerald-400" />
                    Live Web Audio Master Bus DSP
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDsp((d) => ({ ...d, enabled: !d.enabled }))}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                        dsp.enabled
                          ? 'bg-emerald-600/30 border-emerald-400/60 text-emerald-200'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      {dsp.enabled ? 'Master DSP: ACTIVE' : 'Master DSP: BYPASSED'}
                    </button>
                    {arrangement && (
                      <button
                        type="button"
                        onClick={() =>
                          isPlaying ? handleStopPlayback() : handlePlayArrangement(0)
                        }
                        className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                          isPlaying ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white'
                        }`}
                      >
                        {isPlaying ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                        <span>{isPlaying ? 'Stop' : 'Audition Master'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Live EQ / Compression / Reverb Sliders */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-slate-900/70 border border-white/10 rounded-xl p-3 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Low EQ</span>
                      <span className="font-mono text-indigo-300">{dsp.lowGainDb.toFixed(1)} dB</span>
                    </div>
                    <input
                      type="range"
                      min={-10}
                      max={10}
                      step={0.5}
                      value={dsp.lowGainDb}
                      onChange={(e) => setDsp((d) => ({ ...d, lowGainDb: parseFloat(e.target.value) }))}
                      className="w-full accent-indigo-500"
                    />
                  </div>
                  <div className="bg-slate-900/70 border border-white/10 rounded-xl p-3 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Mid EQ</span>
                      <span className="font-mono text-indigo-300">{dsp.midGainDb.toFixed(1)} dB</span>
                    </div>
                    <input
                      type="range"
                      min={-10}
                      max={10}
                      step={0.5}
                      value={dsp.midGainDb}
                      onChange={(e) => setDsp((d) => ({ ...d, midGainDb: parseFloat(e.target.value) }))}
                      className="w-full accent-indigo-500"
                    />
                  </div>
                  <div className="bg-slate-900/70 border border-white/10 rounded-xl p-3 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">High Air</span>
                      <span className="font-mono text-indigo-300">{dsp.highGainDb.toFixed(1)} dB</span>
                    </div>
                    <input
                      type="range"
                      min={-10}
                      max={10}
                      step={0.5}
                      value={dsp.highGainDb}
                      onChange={(e) => setDsp((d) => ({ ...d, highGainDb: parseFloat(e.target.value) }))}
                      className="w-full accent-indigo-500"
                    />
                  </div>
                  <div className="bg-slate-900/70 border border-white/10 rounded-xl p-3 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Reverb Mix</span>
                      <span className="font-mono text-cyan-300">{Math.round(dsp.reverbMix * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.6}
                      step={0.02}
                      value={dsp.reverbMix}
                      onChange={(e) => setDsp((d) => ({ ...d, reverbMix: parseFloat(e.target.value) }))}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                </div>

                {masteredWavUrl && (
                  <div className="bg-slate-950/90 border border-emerald-500/30 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-300">Final Mastered WAV Render</span>
                      {arrangement && (
                        <button
                          type="button"
                          onClick={() => handleRenderAndDownloadWav(`${arrangement.songTitle}_master`, true)}
                          className="text-indigo-300 hover:text-white inline-flex items-center gap-1 font-semibold"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Mastered WAV</span>
                        </button>
                      )}
                    </div>
                    <audio src={masteredWavUrl} controls className="w-full h-9" />
                  </div>
                )}
              </div>

              {masteringResult && (
                <div className="bg-[#0c1020] border border-emerald-500/30 rounded-2xl p-5 space-y-4 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-white">
                      {masteringResult.trackTitle} — Mastering Spec
                    </h4>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        {masteringResult.targetLufs} LUFS
                      </span>
                      <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                        {masteringResult.truePeakCeilingDb} dBTP
                      </span>
                      <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                        Width {masteringResult.stereoWidthPercent}%
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {masteringResult.masteringSummary}
                  </p>

                  <div className="space-y-2">
                    {masteringResult.signalChain.map((s, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-900/70 border border-white/10 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between font-bold text-indigo-300">
                          <span>
                            {idx + 1}. {s.stage} — {s.pluginType}
                          </span>
                          <span className="font-mono text-cyan-300">{s.parameters}</span>
                        </div>
                        <p className="text-slate-400">{s.rationale}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900/70 border border-white/10">
                      <div className="font-bold text-pink-300 mb-1">Vocal Mix Chain</div>
                      <p className="text-slate-300">{masteringResult.vocalMixNotes}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/70 border border-white/10">
                      <div className="font-bold text-amber-300 mb-1">Automation Cues</div>
                      <p className="text-slate-300">{masteringResult.automationCues}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MusicComposer;
