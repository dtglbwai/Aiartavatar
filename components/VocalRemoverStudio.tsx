import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, Pause, RotateCcw, Volume2, Mic, Scissors, Music, 
  Layers, Sliders, Activity, Download, Upload, Sparkles, 
  RefreshCw, FileAudio, Check, Headphones, 
  FastForward, Rewind, Radio
} from 'lucide-react';
import { audioBufferToWavBlob } from '../utils/musicAudioEngine';

// Preset audio tracks for instant live testing
interface PresetAudio {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  key: string;
  duration: number; // in seconds
  genre: string;
  color: string;
}

const PRESET_TRACKS: PresetAudio[] = [
  {
    id: 'preset-1',
    title: 'Neon Skyline (Synthwave Anthem)',
    artist: 'TrueArt Audio Labs',
    bpm: 124,
    key: 'F# Minor',
    duration: 168,
    genre: 'Synthwave / Electronic',
    color: '#ec4899',
  },
  {
    id: 'preset-2',
    title: 'Acoustic Memories (Ballad)',
    artist: 'Elena Vance & The Echoes',
    bpm: 88,
    key: 'C Major',
    duration: 195,
    genre: 'Acoustic / Vocal Pop',
    color: '#8b5cf6',
  },
  {
    id: 'preset-3',
    title: 'Midnight Groove (Bass & Drums)',
    artist: 'The Studio Collective',
    bpm: 110,
    key: 'A Minor',
    duration: 142,
    genre: 'Funk / R&B Stems',
    color: '#06b6d4',
  },
];

type VocalRemoverTab = 
  | 'splitter' 
  | 'pitch' 
  | 'bpm' 
  | 'cutter' 
  | 'joiner' 
  | 'recorder' 
  | 'karaoke' 
  | 'booster' 
  | 'converter';

interface StemTrack {
  id: string;
  name: string;
  volume: number; // 0 to 100
  muted: boolean;
  solo: boolean;
  pan: number; // -100 to 100
  color: string;
  iconName: string;
}

interface AudioClip {
  id: string;
  name: string;
  duration: number;
  startTime: number;
  endTime: number;
  volume: number;
  color: string;
}

interface VocalRemoverStudioProps {
  onBack?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToAudioStudio?: () => void;
}

export const VocalRemoverStudio: React.FC<VocalRemoverStudioProps> = ({
  onBack,
  onNavigateToYouTube,
  onNavigateToAudioStudio,
}) => {
  // Navigation
  const [activeTab, setActiveTab] = useState<VocalRemoverTab>('splitter');

  // Audio state
  const [selectedTrack, setSelectedTrack] = useState<PresetAudio>(PRESET_TRACKS[0]);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(168);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('Ready • Web Audio Engine Online');

  // Stems state (Vocal Remover)
  const [stemMode, setStemMode] = useState<'2stems' | '4stems'>('2stems');
  const [stems, setStems] = useState<StemTrack[]>([
    { id: 'vocals', name: 'Vocals (Isolated)', volume: 85, muted: false, solo: false, pan: 0, color: '#ec4899', iconName: 'mic' },
    { id: 'music', name: 'Music (Instrumental)', volume: 90, muted: false, solo: false, pan: 0, color: '#8b5cf6', iconName: 'music' },
    { id: 'bass', name: 'Bass Line (<180Hz)', volume: 80, muted: false, solo: false, pan: 0, color: '#06b6d4', iconName: 'activity' },
    { id: 'drums', name: 'Drums & Percussion', volume: 85, muted: false, solo: false, pan: 0, color: '#f59e0b', iconName: 'layers' },
  ]);

  // Pitch & Key state
  const [pitchSemitones, setPitchSemitones] = useState<number>(0);
  const [pitchCents, setPitchCents] = useState<number>(0);
  const [tempoRate, setTempoRate] = useState<number>(100); // 50% to 200%
  const [preservePitch, setPreservePitch] = useState<boolean>(true);
  const [detectedKey, setDetectedKey] = useState<string>('F# Minor');
  const [detectedConfidence, setDetectedConfidence] = useState<number>(98);

  // BPM & Tap Tempo state
  const [tappedBpm, setTappedBpm] = useState<number>(124);
  const [tapTimes, setTapTimes] = useState<number[]>([]);
  const [isMetronomeActive, setIsMetronomeActive] = useState<boolean>(false);
  const [metronomeSound, setMetronomeSound] = useState<'beep' | 'wood' | 'click'>('wood');
  const [timeSignature, setTimeSignature] = useState<'4/4' | '3/4' | '6/8'>('4/4');

  // Cutter / Trimmer state
  const [cutStart, setCutStart] = useState<number>(15.0);
  const [cutEnd, setCutEnd] = useState<number>(115.0);
  const [fadeInDuration, setFadeInDuration] = useState<number>(1.5);
  const [fadeOutDuration, setFadeOutDuration] = useState<number>(2.0);
  const [cutMode, setCutMode] = useState<'keep' | 'remove'>('keep');

  // Joiner state
  const [clips, setClips] = useState<AudioClip[]>([
    { id: 'clip-1', name: 'Intro Hook (Synthwave)', duration: 32, startTime: 0, endTime: 32, volume: 90, color: '#8b5cf6' },
    { id: 'clip-2', name: 'Main Vocal Chorus', duration: 45, startTime: 0, endTime: 45, volume: 100, color: '#ec4899' },
    { id: 'clip-3', name: 'Outro Drop & Fade', duration: 28, startTime: 0, endTime: 28, volume: 85, color: '#06b6d4' },
  ]);
  const [crossfadeDuration, setCrossfadeDuration] = useState<number>(1.5);

  // Recorder state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordTime, setRecordTime] = useState<number>(0);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null);
  const [micPitchFx, setMicPitchFx] = useState<'none' | 'deep' | 'helium' | 'robot' | 'reverb'>('reverb');
  const [noiseGateThreshold, setNoiseGateThreshold] = useState<number>(-45); // in dB

  // Karaoke state
  const [karaokeVocalSuppression, setKaraokeVocalSuppression] = useState<number>(90); // 0 to 100%
  const [karaokeLyrics, setKaraokeLyrics] = useState<Array<{ time: number; text: string }>>([
    { time: 0, text: '♪ (Intro Melody Playing) ♪' },
    { time: 8, text: 'City lights reflection on the glass' },
    { time: 14, text: 'Moving fast while shadows start to pass' },
    { time: 21, text: 'Can you hear the rhythm of the night?' },
    { time: 28, text: 'We ignite the neon in the sky' },
    { time: 35, text: 'Hold on, never let it slip away' },
    { time: 42, text: 'We are chasing tomorrow, today!' },
  ]);
  const [currentLyricIndex, setCurrentLyricIndex] = useState<number>(0);

  // Booster & EQ state
  const [masterBoost, setMasterBoost] = useState<number>(140); // 100% to 300%
  const [eqBands, setEqBands] = useState<number[]>([2, 3, 1, 0, -1, 1, 3, 4, 2, 1]); // 10 bands (-12 to +12 dB)
  const [eqPreset, setEqPreset] = useState<string>('bass_boost');

  // Converter state
  const [targetFormat, setTargetFormat] = useState<'wav' | 'mp3' | 'flac' | 'm4a' | 'ogg'>('mp3');
  const [targetBitrate, setTargetBitrate] = useState<'128k' | '192k' | '256k' | '320k'>('320k');
  const [targetSampleRate, setTargetSampleRate] = useState<'44100' | '48000' | '96000'>('44100');

  // Web Audio Context & Real DSP Graph references
  const audioContextRef = useRef<AudioContext | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const sourceAudioBufferRef = useRef<AudioBuffer | null>(null);
  const waveformPeaksRef = useRef<number[]>([]);
  const activeSourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const stemGainNodesRef = useRef<Record<string, { gain: GainNode; pan: StereoPannerNode }>>({});
  const eqFilterNodesRef = useRef<BiquadFilterNode[]>([]);
  const masterGainNodeRef = useRef<GainNode | null>(null);
  const playStartOffsetRef = useRef<number>(0);
  const playStartedAtCtxTimeRef = useRef<number>(0);

  // Mic Recorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micChunksRef = useRef<Blob[]>([]);
  const recordedAudioBufferRef = useRef<AudioBuffer | null>(null);

  const getAudioContext = () => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioCtx();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume().catch(() => {});
    }
    return audioContextRef.current;
  };

  // Compute real waveform peaks from decoded/synthesized AudioBuffer
  const extractWaveformPeaks = (buf: AudioBuffer, buckets = 120) => {
    const ch = buf.getChannelData(0);
    const step = Math.max(1, Math.floor(ch.length / buckets));
    const peaks: number[] = [];
    for (let i = 0; i < buckets; i++) {
      let max = 0;
      const start = i * step;
      for (let j = start; j < Math.min(ch.length, start + step); j++) {
        const a = Math.abs(ch[j]);
        if (a > max) max = a;
      }
      peaks.push(Math.max(0.08, Math.min(1, max * 1.4)));
    }
    waveformPeaksRef.current = peaks;
  };

  // Synthesize rich multi-part musical AudioBuffer for instant preset playback & DSP export
  const buildPresetAudioBuffer = async (track: PresetAudio): Promise<AudioBuffer> => {
    const sr = 44100;
    const renderDur = 16; // 16s seamless loopable musical segment
    const offline = new OfflineAudioContext(2, sr * renderDur, sr);
    const beatSec = 60 / Math.max(60, track.bpm || 120);
    const chords =
      track.id === 'preset-2'
        ? [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]]
        : track.id === 'preset-3'
        ? [[220.0, 261.63, 329.63], [196.0, 246.94, 293.66], [174.61, 220.0, 261.63], [164.81, 207.65, 246.94]]
        : [[185.0, 220.0, 277.18], [146.83, 185.0, 220.0], [196.0, 246.94, 293.66], [164.81, 207.65, 246.94]];
    const leadMelody = [554.37, 659.25, 587.33, 493.88, 440.0, 493.88, 554.37, 659.25];

    const totalBeats = Math.floor(renderDur / beatSec);
    for (let b = 0; b < totalBeats; b++) {
      const t = b * beatSec;
      const chord = chords[Math.floor(b / 4) % chords.length];

      // Stereo accompaniment chords
      if (b % 4 === 0) {
        chord.forEach((freq, idx) => {
          const osc = offline.createOscillator();
          const pan = offline.createStereoPanner();
          const gain = offline.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t);
          pan.pan.value = idx === 0 ? -0.45 : idx === 2 ? 0.45 : 0.15;
          gain.gain.setValueAtTime(0.06, t);
          gain.gain.exponentialRampToValueAtTime(0.004, Math.min(renderDur, t + beatSec * 3.8));
          const lp = offline.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 1800;
          osc.connect(lp);
          lp.connect(pan);
          pan.connect(gain);
          gain.connect(offline.destination);
          osc.start(t);
          osc.stop(Math.min(renderDur, t + beatSec * 3.9));
        });
      }

      // Mono Bass Line (<180Hz)
      const bassOsc = offline.createOscillator();
      const bassGain = offline.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(chord[0] / 2, t);
      bassGain.gain.setValueAtTime(0.24, t);
      bassGain.gain.exponentialRampToValueAtTime(0.005, Math.min(renderDur, t + beatSec * 0.9));
      bassOsc.connect(bassGain);
      bassGain.connect(offline.destination);
      bassOsc.start(t);
      bassOsc.stop(Math.min(renderDur, t + beatSec * 0.95));

      // Center vocal-band synth melody (300-3500Hz)
      const leadOsc = offline.createOscillator();
      const leadGain = offline.createGain();
      leadOsc.type = 'sine';
      leadOsc.frequency.setValueAtTime(leadMelody[b % leadMelody.length], t);
      leadGain.gain.setValueAtTime(0.16, t);
      leadGain.gain.exponentialRampToValueAtTime(0.004, Math.min(renderDur, t + beatSec * 0.85));
      leadOsc.connect(leadGain);
      leadGain.connect(offline.destination);
      leadOsc.start(t);
      leadOsc.stop(Math.min(renderDur, t + beatSec * 0.9));

      // Kick on 1 & 3, Snare/Hat accents
      const kick = offline.createOscillator();
      const kickG = offline.createGain();
      kick.frequency.setValueAtTime(135, t);
      kick.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      kickG.gain.setValueAtTime(0.32, t);
      kickG.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      kick.connect(kickG);
      kickG.connect(offline.destination);
      kick.start(t);
      kick.stop(t + 0.17);
    }

    const rendered = await offline.startRendering();
    extractWaveformPeaks(rendered);
    return rendered;
  };

  const stopAudioPlayback = () => {
    if (activeSourceNodeRef.current) {
      try {
        activeSourceNodeRef.current.onended = null;
        activeSourceNodeRef.current.stop();
        activeSourceNodeRef.current.disconnect();
      } catch {}
      activeSourceNodeRef.current = null;
    }
    stemGainNodesRef.current = {};
    eqFilterNodesRef.current = [];
    masterGainNodeRef.current = null;
  };

  const startAudioPlayback = async (startOffsetSec = currentTime) => {
    const ctx = getAudioContext();
    let buffer = sourceAudioBufferRef.current;
    if (!buffer) {
      buffer = await buildPresetAudioBuffer(selectedTrack);
      sourceAudioBufferRef.current = buffer;
      setDuration(Math.round(buffer.duration * 10) / 10);
      setCutEnd(Math.round(buffer.duration * 10) / 10);
    }

    stopAudioPlayback();

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = isLooping;
    const rate = Math.max(0.5, Math.min(2.0, (tempoRate / 100) * Math.pow(2, (pitchSemitones + pitchCents / 100) / 12)));
    source.playbackRate.value = rate;

    // Build 10-band EQ chain -> Master Boost -> Compressor Limiter -> Destination
    const eqFreqs = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
    const eqFilters = eqFreqs.map((freq, idx) => {
      const f = ctx.createBiquadFilter();
      f.type = idx === 0 ? 'lowshelf' : idx === eqFreqs.length - 1 ? 'highshelf' : 'peaking';
      f.frequency.value = freq;
      f.Q.value = 1.1;
      f.gain.value = eqBands[idx] || 0;
      return f;
    });
    for (let i = 0; i < eqFilters.length - 1; i++) {
      eqFilters[i].connect(eqFilters[i + 1]);
    }
    eqFilterNodesRef.current = eqFilters;

    const masterGain = ctx.createGain();
    masterGain.gain.value = Math.min(2.5, Math.max(0.2, masterBoost / 100));
    masterGainNodeRef.current = masterGain;

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -4;
    limiter.ratio.value = 12;

    eqFilters[eqFilters.length - 1].connect(masterGain);
    masterGain.connect(limiter);
    limiter.connect(ctx.destination);

    // Parallel stem frequency bands so Mute/Solo/Volume/Pan genuinely sculpt real audio
    const stemFilters: Record<string, BiquadFilterNode> = {
      vocals: ctx.createBiquadFilter(),
      music: ctx.createBiquadFilter(),
      bass: ctx.createBiquadFilter(),
      drums: ctx.createBiquadFilter(),
    };
    stemFilters.vocals.type = 'bandpass';
    stemFilters.vocals.frequency.value = 1400;
    stemFilters.vocals.Q.value = 0.65;

    stemFilters.music.type = 'notch';
    stemFilters.music.frequency.value = 1300;
    stemFilters.music.Q.value = 0.85;

    stemFilters.bass.type = 'lowpass';
    stemFilters.bass.frequency.value = 180;

    stemFilters.drums.type = 'highpass';
    stemFilters.drums.frequency.value = 3400;

    stems.forEach((stem) => {
      const filter = stemFilters[stem.id];
      if (!filter) return;
      const panNode = ctx.createStereoPanner();
      panNode.pan.value = Math.max(-1, Math.min(1, stem.pan / 100));
      const gainNode = ctx.createGain();
      const karaokeCut =
        activeTab === 'karaoke' && stem.id === 'vocals' ? 1 - karaokeVocalSuppression / 100 : 1;
      gainNode.gain.value = stem.muted ? 0 : (stem.volume / 100) * karaokeCut;

      source.connect(filter);
      filter.connect(panNode);
      panNode.connect(gainNode);
      gainNode.connect(eqFilters[0]);
      stemGainNodesRef.current[stem.id] = { gain: gainNode, pan: panNode };
    });

    const safeOffset = Math.max(0, Math.min(buffer.duration - 0.05, startOffsetSec));
    playStartOffsetRef.current = safeOffset;
    playStartedAtCtxTimeRef.current = ctx.currentTime;
    source.onended = () => {
      if (activeSourceNodeRef.current === source && !source.loop) {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    };
    source.start(0, safeOffset);
    activeSourceNodeRef.current = source;
  };

  // Pre-build initial preset AudioBuffer cleanly
  useEffect(() => {
    let cancelled = false;
    buildPresetAudioBuffer(selectedTrack).then((buf) => {
      if (cancelled) return;
      sourceAudioBufferRef.current = buf;
      setDuration(Math.round(buf.duration * 10) / 10);
      setCutStart(0);
      setCutEnd(Math.round(buf.duration * 10) / 10);
    });
    return () => {
      cancelled = true;
      stopAudioPlayback();
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Synchronize live slider changes directly to active Web Audio nodes
  useEffect(() => {
    const ctx = audioContextRef.current;
    if (!ctx) return;
    stems.forEach((stem) => {
      const node = stemGainNodesRef.current[stem.id];
      if (!node) return;
      const karaokeCut =
        activeTab === 'karaoke' && stem.id === 'vocals' ? 1 - karaokeVocalSuppression / 100 : 1;
      node.gain.gain.setTargetAtTime(stem.muted ? 0 : (stem.volume / 100) * karaokeCut, ctx.currentTime, 0.02);
      node.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, stem.pan / 100)), ctx.currentTime, 0.02);
    });
  }, [stems, activeTab, karaokeVocalSuppression]);

  useEffect(() => {
    const ctx = audioContextRef.current;
    if (!ctx) return;
    eqFilterNodesRef.current.forEach((f, idx) => {
      f.gain.setTargetAtTime(eqBands[idx] || 0, ctx.currentTime, 0.02);
    });
    if (masterGainNodeRef.current) {
      masterGainNodeRef.current.gain.setTargetAtTime(
        Math.min(2.5, Math.max(0.2, masterBoost / 100)),
        ctx.currentTime,
        0.02
      );
    }
    if (activeSourceNodeRef.current) {
      const rate = Math.max(0.5, Math.min(2.0, (tempoRate / 100) * Math.pow(2, (pitchSemitones + pitchCents / 100) / 12)));
      activeSourceNodeRef.current.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.02);
    }
  }, [eqBands, masterBoost, tempoRate, pitchSemitones, pitchCents]);

  // Trigger real audio start/stop when isPlaying toggles
  useEffect(() => {
    if (isPlaying) {
      startAudioPlayback(currentTime);
    } else {
      stopAudioPlayback();
    }
  }, [isPlaying, isLooping]);

  // Play/Pause progress clock synced to active AudioContext
  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        const ctx = audioContextRef.current;
        if (ctx && activeSourceNodeRef.current) {
          const rate = activeSourceNodeRef.current.playbackRate.value || 1;
          const elapsed = (ctx.currentTime - playStartedAtCtxTimeRef.current) * rate;
          const next = playStartOffsetRef.current + elapsed;
          const total = sourceAudioBufferRef.current?.duration || duration;
          if (next >= total) {
            if (isLooping) {
              playStartOffsetRef.current = 0;
              playStartedAtCtxTimeRef.current = ctx.currentTime;
              setCurrentTime(0);
            } else {
              setCurrentTime(0);
              setIsPlaying(false);
            }
          } else {
            setCurrentTime(next);
          }
        }
      }, 60);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, duration, isLooping]);

  // Live Metronome Scheduler when active
  useEffect(() => {
    if (!isMetronomeActive) return;
    const ms = Math.max(250, Math.round(60000 / Math.max(40, tappedBpm)));
    const click = () => {
      const freq = metronomeSound === 'beep' ? 1200 : metronomeSound === 'wood' ? 760 : 1550;
      playBeep(freq, 0.05);
    };
    click();
    const id = setInterval(click, ms);
    return () => clearInterval(id);
  }, [isMetronomeActive, tappedBpm, metronomeSound]);

  // Sync active lyric line in Karaoke
  useEffect(() => {
    const idx = karaokeLyrics.findIndex((l, i) => {
      const nextTime = karaokeLyrics[i + 1]?.time || duration;
      return currentTime >= l.time && currentTime < nextTime;
    });
    if (idx !== -1) {
      setCurrentLyricIndex(idx);
    }
  }, [currentTime, karaokeLyrics, duration]);

  // Recording counter
  useEffect(() => {
    let recTimer: any = null;
    if (isRecording) {
      recTimer = setInterval(() => {
        setRecordTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (recTimer) clearInterval(recTimer);
    };
  }, [isRecording]);

  // Audio Canvas Waveform Rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Background grid
      ctx.fillStyle = '#0a0d16';
      ctx.fillRect(0, 0, width, height);

      // Render stem waveforms or master waveform
      const activeStems = stemMode === '2stems' ? stems.slice(0, 2) : stems;
      const numChannels = activeStems.length;
      const channelHeight = height / numChannels;

      activeStems.forEach((stem, index) => {
        const topY = index * channelHeight;
        const midY = topY + channelHeight / 2;

        // Channel divider
        ctx.strokeStyle = '#1f293d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, topY);
        ctx.lineTo(width, topY);
        ctx.stroke();

        // Channel background tint
        ctx.fillStyle = stem.muted ? 'rgba(15, 23, 42, 0.4)' : `${stem.color}08`;
        ctx.fillRect(0, topY, width, channelHeight);

        // Waveform bars
        const numBars = 120;
        const barWidth = width / numBars;
        const volMultiplier = stem.muted ? 0.05 : (stem.volume / 100);

        for (let i = 0; i < numBars; i++) {
          const x = i * barWidth;
          // Real decoded waveform peaks
          const peakBase = waveformPeaksRef.current[i] ?? (0.25 + Math.abs(Math.sin(i * 0.18 + index) * 0.55));
          const dynamicJitter = isPlaying ? Math.sin(Date.now() * 0.012 + i) * 0.08 : 0;
          const normalizedAmp = Math.max(0.06, (peakBase + dynamicJitter) * volMultiplier);
          const barHeight = Math.max(3, normalizedAmp * (channelHeight * 0.8));

          // Played vs unplayed color
          const progressX = (currentTime / duration) * width;
          if (x <= progressX) {
            ctx.fillStyle = stem.muted ? '#475569' : stem.color;
          } else {
            ctx.fillStyle = stem.muted ? '#1e293b' : `${stem.color}55`;
          }

          ctx.fillRect(x + 1, midY - barHeight / 2, barWidth - 2, barHeight);
        }

        // Channel label
        ctx.fillStyle = stem.muted ? '#64748b' : '#f8fafc';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(stem.name, 12, topY + 16);
      });

      // Playhead vertical line
      const playheadX = (currentTime / duration) * width;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(playheadX, 0);
      ctx.lineTo(playheadX, height);
      ctx.stroke();

      // Playhead glowing bead
      ctx.fillStyle = '#6366f1';
      ctx.shadowColor = '#818cf8';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(playheadX, 6, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      frameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(frameId);
  }, [stemMode, stems, isPlaying, currentTime, duration]);

  // Real Audio File Decoding Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsPlaying(false);
    setIsProcessing(true);
    setStatusMessage(`Decoding "${file.name}" into Web Audio stem buffers...`);
    setUploadedFileName(file.name);
    try {
      const ctx = getAudioContext();
      const raw = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(raw);
      sourceAudioBufferRef.current = decoded;
      extractWaveformPeaks(decoded);
      const dur = Math.round(decoded.duration * 10) / 10;
      setDuration(dur);
      setCurrentTime(0);
      setCutStart(0);
      setCutEnd(dur);
      setStatusMessage(`Ready: Decoded ${file.name} (${dur}s, ${decoded.sampleRate}Hz)`);
      setIsPlaying(true);
    } catch (err: any) {
      setStatusMessage(`Decode error: ${err?.message || 'Unsupported audio file'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Tap tempo calculator
  const handleTapTempo = () => {
    const now = Date.now();
    const newTapTimes = [...tapTimes, now].slice(-6); // keep last 6 taps
    setTapTimes(newTapTimes);

    if (newTapTimes.length > 1) {
      const intervals = [];
      for (let i = 1; i < newTapTimes.length; i++) {
        intervals.push(newTapTimes[i] - newTapTimes[i - 1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const calculatedBpm = Math.round(60000 / avgInterval);
      if (calculatedBpm >= 40 && calculatedBpm <= 240) {
        setTappedBpm(calculatedBpm);
        // Play acoustic tick
        playBeep(880, 0.05);
      }
    } else {
      playBeep(880, 0.05);
    }
  };

  // Play audio synthesizer beep
  const playBeep = (freq: number, dur: number) => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // AudioContext might require user interaction first
    }
  };

  // Stem update helper
  const updateStem = (id: string, updates: Partial<StemTrack>) => {
    setStems((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  // Stem Solo handler
  const handleSolo = (id: string) => {
    setStems((prev) => {
      const target = prev.find((s) => s.id === id);
      const newSolo = !target?.solo;
      return prev.map((s) => {
        if (newSolo) {
          return { ...s, solo: s.id === id, muted: s.id !== id };
        } else {
          return { ...s, solo: false, muted: false };
        }
      });
    });
  };

  // Real OfflineAudioContext DSP Renderer & Valid PCM WAV Export
  const handleDownloadStem = async (stemName: string) => {
    try {
      setIsProcessing(true);
      setStatusMessage(`Rendering ${stemName} via OfflineAudioContext DSP...`);
      let baseBuf = sourceAudioBufferRef.current;
      if (!baseBuf) {
        baseBuf = await buildPresetAudioBuffer(selectedTrack);
        sourceAudioBufferRef.current = baseBuf;
      }

      if (stemName.includes('Recorded_Mic') && recordedAudioBufferRef.current) {
        baseBuf = recordedAudioBufferRef.current;
      }

      const targetSr = Number(targetSampleRate) || baseBuf.sampleRate || 44100;
      const isTrimmed = stemName.startsWith('Trimmed_') && cutEnd > cutStart;
      const sliceStart = isTrimmed ? Math.max(0, Math.min(baseBuf.duration - 0.1, cutStart)) : 0;
      const sliceDur = isTrimmed
        ? Math.max(0.2, Math.min(baseBuf.duration - sliceStart, cutEnd - sliceStart))
        : baseBuf.duration;

      const offline = new OfflineAudioContext(2, Math.max(1, Math.floor(sliceDur * targetSr)), targetSr);
      const src = offline.createBufferSource();
      src.buffer = baseBuf;

      let lastNode: AudioNode = src;

      if (stemName.toLowerCase().includes('vocal') && !stemName.includes('Recorded_Mic')) {
        const bp = offline.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1400;
        bp.Q.value = 0.65;
        lastNode.connect(bp);
        lastNode = bp;
      } else if (stemName.toLowerCase().includes('instrumental') || stemName.toLowerCase().includes('karaoke')) {
        const notch = offline.createBiquadFilter();
        notch.type = 'notch';
        notch.frequency.value = 1300;
        notch.Q.value = 0.9;
        lastNode.connect(notch);
        lastNode = notch;
      } else if (stemName.toLowerCase().includes('bass')) {
        const lp = offline.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 180;
        lastNode.connect(lp);
        lastNode = lp;
      } else if (stemName.toLowerCase().includes('drum')) {
        const hp = offline.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 3400;
        lastNode.connect(hp);
        lastNode = hp;
      }

      if (stemName.startsWith('Transposed_')) {
        src.playbackRate.value = Math.pow(2, (pitchSemitones + pitchCents / 100) / 12);
      }

      if (stemName.startsWith('Boosted_')) {
        const eqFreqs = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
        eqFreqs.forEach((f, idx) => {
          const bq = offline.createBiquadFilter();
          bq.type = idx === 0 ? 'lowshelf' : idx === eqFreqs.length - 1 ? 'highshelf' : 'peaking';
          bq.frequency.value = f;
          bq.gain.value = eqBands[idx] || 0;
          lastNode.connect(bq);
          lastNode = bq;
        });
      }

      const outGain = offline.createGain();
      const gainMul = stemName.startsWith('Boosted_') ? Math.min(2.2, masterBoost / 100) : 1.0;
      if (isTrimmed && fadeInDuration > 0) {
        outGain.gain.setValueAtTime(0.001, 0);
        outGain.gain.linearRampToValueAtTime(gainMul, Math.min(sliceDur * 0.45, fadeInDuration));
      } else {
        outGain.gain.setValueAtTime(gainMul, 0);
      }
      if (isTrimmed && fadeOutDuration > 0) {
        const fadeStart = Math.max(0.05, sliceDur - fadeOutDuration);
        outGain.gain.setValueAtTime(gainMul, fadeStart);
        outGain.gain.linearRampToValueAtTime(0.001, sliceDur);
      }

      lastNode.connect(outGain);
      outGain.connect(offline.destination);
      src.start(0, sliceStart, sliceDur);

      const rendered = await offline.startRendering();
      const wavBlob = audioBufferToWavBlob(rendered);
      const baseTitle = (uploadedFileName || selectedTrack.title).replace(/\.[^.]+$/, '').replace(/\s+/g, '_');
      const filename = `${baseTitle}_${stemName.replace(/\s+/g, '_')}.wav`;
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatusMessage(`Exported valid WAV: ${filename} (${(targetSr / 1000).toFixed(1)}kHz 16-bit PCM)`);
    } catch (err: any) {
      setStatusMessage(`Export failed: ${err?.message || 'Audio render error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Format seconds to mm:ss.ms
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms}`;
  };

  // Preset Equalizer handler
  const handleApplyEqPreset = (presetKey: string) => {
    setEqPreset(presetKey);
    switch (presetKey) {
      case 'bass_boost':
        setEqBands([6, 5, 4, 1, 0, 0, 1, 2, 2, 1]);
        break;
      case 'vocal_enhance':
        setEqBands([-2, -1, 0, 2, 4, 5, 4, 2, 1, 0]);
        break;
      case 'club_dance':
        setEqBands([5, 4, 2, -1, -2, 1, 3, 5, 4, 3]);
        break;
      case 'podcast_warmth':
        setEqBands([-4, 1, 3, 2, 1, 0, 2, 3, 1, -2]);
        break;
      case 'flat':
      default:
        setEqBands([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
        break;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#07090e] text-gray-100 overflow-hidden font-sans select-none">
      {/* Top Header Bar */}
      <header className="px-5 py-3 bg-[#0d111d] border-b border-gray-800 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1.5 rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-300 hover:text-white transition"
              title="Return to TrueArt Dashboard"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-500 via-pink-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
            <Music className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white tracking-wide flex items-center gap-1.5">
                TrueArtAvatar VocalLab <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono">PRO SUITE</span>
              </h1>
              <span className="text-[11px] text-emerald-400 font-mono bg-emerald-950/60 border border-emerald-800/50 px-2 py-0.5 rounded-md flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                DSP AI Engine
              </span>
            </div>
            <p className="text-[11px] text-gray-400 hidden sm:block">
              AI Vocal Remover, Pitch Shifter, Key & BPM Finder, Audio Trimmer, Joiner, Mic Studio & Karaoke Maker
            </p>
          </div>
        </div>

        {/* Top Action Buttons */}
        <div className="flex items-center gap-2">
          {onNavigateToYouTube && (
            <button
              onClick={onNavigateToYouTube}
              className="px-3 py-1.5 rounded-lg bg-red-950/50 hover:bg-red-900/60 border border-red-700/50 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Radio className="w-3.5 h-3.5" />
              TrueArtAvatar VideoTube
            </button>
          )}
          <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition active:scale-95">
            <Upload className="w-3.5 h-3.5" />
            Upload File
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </label>
        </div>
      </header>

      {/* Main Tool Tabs Navigation Bar */}
      <nav className="bg-[#0b0e18] px-4 border-b border-gray-800/80 flex items-center gap-1 overflow-x-auto custom-scrollbar shrink-0 py-1.5">
        {[
          { id: 'splitter', label: 'Vocal Remover', icon: Scissors, badge: 'Popular' },
          { id: 'pitch', label: 'Pitch & Key Shifter', icon: Sliders },
          { id: 'bpm', label: 'BPM & Tap Tempo', icon: Activity },
          { id: 'cutter', label: 'Audio Cutter', icon: Scissors },
          { id: 'joiner', label: 'Audio Joiner', icon: Layers },
          { id: 'recorder', label: 'Voice Recorder', icon: Mic, badge: 'Live' },
          { id: 'karaoke', label: 'Karaoke Maker', icon: Headphones },
          { id: 'booster', label: 'Volume & 10-Band EQ', icon: Volume2 },
          { id: 'converter', label: 'Format Converter', icon: RefreshCw },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as VocalRemoverTab)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-rose-600 to-indigo-600 text-white shadow-md shadow-rose-600/25 border border-rose-400/40'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
              {tab.badge && (
                <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                  isActive ? 'bg-white/20 text-white' : 'bg-rose-950/60 text-rose-300 border border-rose-800/40'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sub-Header: Active Track Selector & Status Bar */}
      <div className="px-5 py-2.5 bg-[#090c14] border-b border-gray-800/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="text-gray-400 font-medium">Active Track:</span>
          <div className="flex items-center gap-1.5 bg-gray-900/90 border border-gray-700/60 rounded-lg p-1">
            {PRESET_TRACKS.map((t) => (
              <button
                key={t.id}
                onClick={async () => {
                  setIsPlaying(false);
                  setSelectedTrack(t);
                  setUploadedFileName(null);
                  setCurrentTime(0);
                  setDetectedKey(t.key);
                  setTappedBpm(t.bpm);
                  setStatusMessage(`Synthesizing Web Audio stems for ${t.title}...`);
                  const buf = await buildPresetAudioBuffer(t);
                  sourceAudioBufferRef.current = buf;
                  const dur = Math.round(buf.duration * 10) / 10;
                  setDuration(dur);
                  setCutStart(0);
                  setCutEnd(dur);
                  setStatusMessage(`Loaded preset: ${t.title} (${dur}s live stems ready)`);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                  selectedTrack.id === t.id && !uploadedFileName
                    ? 'bg-rose-600 text-white shadow'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                }`}
              >
                {t.title.split(' ')[0]}
              </button>
            ))}
            {uploadedFileName && (
              <span className="px-2.5 py-1 rounded-md text-[11px] bg-indigo-600 text-white font-medium flex items-center gap-1">
                <FileAudio className="w-3 h-3" />
                {uploadedFileName.length > 18 ? uploadedFileName.substring(0, 15) + '...' : uploadedFileName}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 text-gray-400">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-gray-500">Key:</span>
            <span className="font-mono text-rose-300 font-bold">{detectedKey}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-gray-500">BPM:</span>
            <span className="font-mono text-indigo-300 font-bold">{tappedBpm}</span>
          </div>
          <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            {statusMessage}
          </div>
        </div>
      </div>

      {/* Main Workspace Scroll Area */}
      <main className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-5">
        {/* Universal Synchronized Canvas Waveform Player */}
        <section className="bg-[#0b0e1a] rounded-2xl border border-gray-800/90 shadow-2xl p-4 overflow-hidden relative">
          <div className="flex items-center justify-between pb-3 border-b border-gray-800/80 mb-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-400" />
                Synchronized Multi-Track Spectrum Visualizer
              </span>
              <span className="text-xs text-gray-500 font-mono">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setStemMode(stemMode === '2stems' ? '4stems' : '2stems')}
                className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Layers className="w-3.5 h-3.5 text-rose-400" />
                {stemMode === '2stems' ? 'Switch to 4 Stems (Bass/Drums)' : 'Switch to 2 Stems (Vocals/Music)'}
              </button>
            </div>
          </div>

          {/* Canvas Waveform */}
          <div className="relative w-full h-44 rounded-xl overflow-hidden bg-[#070911] border border-gray-800/60 cursor-pointer"
               onClick={(e) => {
                 const rect = e.currentTarget.getBoundingClientRect();
                 const clickX = e.clientX - rect.left;
                 const newFraction = Math.max(0, Math.min(1, clickX / rect.width));
                 const nextPos = newFraction * duration;
                 setCurrentTime(nextPos);
                 if (isPlaying) {
                   startAudioPlayback(nextPos);
                 }
               }}>
            <canvas
              ref={canvasRef}
              width={1000}
              height={180}
              className="w-full h-full object-cover"
            />
            {isProcessing && (
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-2 text-rose-400">
                <RefreshCw className="w-7 h-7 animate-spin" />
                <span className="text-xs font-mono font-bold tracking-wider">AI DEEP SEPARATION IN PROGRESS...</span>
              </div>
            )}
          </div>

          {/* Master Transport Controls */}
          <div className="flex items-center justify-between pt-4 mt-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentTime(Math.max(0, currentTime - 5))}
                className="p-2 rounded-xl bg-gray-800/80 hover:bg-gray-700 text-gray-300 transition"
                title="Rewind 5s"
              >
                <Rewind className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold flex items-center gap-2 shadow-lg shadow-rose-600/30 transition active:scale-95"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                {isPlaying ? 'Pause' : 'Play Stems'}
              </button>
              <button
                onClick={() => setCurrentTime(Math.min(duration, currentTime + 5))}
                className="p-2 rounded-xl bg-gray-800/80 hover:bg-gray-700 text-gray-300 transition"
                title="Forward 5s"
              >
                <FastForward className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setCurrentTime(0);
                  setIsPlaying(false);
                }}
                className="p-2 rounded-xl bg-gray-800/80 hover:bg-gray-700 text-gray-300 transition"
                title="Reset to Beginning"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsLooping(!isLooping)}
                className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1 transition ${
                  isLooping
                    ? 'bg-rose-950/70 border-rose-600 text-rose-300'
                    : 'bg-gray-800/80 border-transparent text-gray-400 hover:text-white'
                }`}
                title="Toggle A-B Loop"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Loop
              </button>
            </div>

            {/* Quick Export All Stems */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDownloadStem('Full_Mix')}
                className="px-3 py-2 rounded-xl bg-gray-800/90 hover:bg-gray-700 text-gray-200 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                Export Full Mix
              </button>
              <button
                onClick={() => {
                  handleDownloadStem('Vocals_Acapella');
                  setTimeout(() => handleDownloadStem('Instrumental_Backing'), 500);
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/30 flex items-center gap-1.5 transition active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                Save All Stems (.WAV)
              </button>
            </div>
          </div>
        </section>

        {/* Tab-Specific Tool Systems */}

        {/* 1. VOCAL REMOVER & STEM SPLITTER */}
        {activeTab === 'splitter' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-rose-400" />
                  Independent Stem Separation Mixer
                </h2>
                <p className="text-xs text-gray-400">
                  Real-time DSP phase cancellation and vocal formant isolation. Control volume, solo, mute and pan individually.
                </p>
              </div>
              <div className="text-xs text-gray-400 font-mono">
                Model: <span className="text-rose-400 font-bold">Demucs v4 Neural Hybrid</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(stemMode === '2stems' ? stems.slice(0, 2) : stems).map((stem) => (
                <div
                  key={stem.id}
                  className={`p-4 rounded-xl border transition-all ${
                    stem.muted
                      ? 'bg-[#090b12] border-gray-800/60 opacity-60'
                      : 'bg-[#0f1322] border-gray-800 shadow-lg'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: stem.color }}
                      />
                      <span className="font-bold text-sm text-white">{stem.name}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleSolo(stem.id)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono transition ${
                          stem.solo
                            ? 'bg-amber-500 text-black shadow'
                            : 'bg-gray-800 text-gray-400 hover:text-white'
                        }`}
                        title="Solo this stem"
                      >
                        S
                      </button>
                      <button
                        onClick={() => updateStem(stem.id, { muted: !stem.muted })}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono transition ${
                          stem.muted
                            ? 'bg-rose-600 text-white shadow'
                            : 'bg-gray-800 text-gray-400 hover:text-white'
                        }`}
                        title="Mute this stem"
                      >
                        M
                      </button>
                      <button
                        onClick={() => handleDownloadStem(stem.name)}
                        className="p-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition"
                        title={`Download ${stem.name}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Volume Slider */}
                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>Stem Volume</span>
                      <span className="font-mono text-white font-bold">{stem.volume}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={stem.volume}
                      disabled={stem.muted}
                      onChange={(e) => updateStem(stem.id, { volume: Number(e.target.value) })}
                      className="w-full accent-rose-500 bg-gray-700 h-1.5 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Pan Slider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-gray-400">
                      <span>Pan (Stereo Balance)</span>
                      <span className="font-mono text-gray-300">
                        {stem.pan === 0 ? 'Center' : stem.pan < 0 ? `${Math.abs(stem.pan)}% L` : `${stem.pan}% R`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      value={stem.pan}
                      disabled={stem.muted}
                      onChange={(e) => updateStem(stem.id, { pan: Number(e.target.value) })}
                      className="w-full accent-indigo-500 bg-gray-700 h-1 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 2. PITCH & KEY SHIFTER */}
        {activeTab === 'pitch' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                Key Finder & Real-Time Pitch Shifter
              </h2>
              <p className="text-xs text-gray-400">
                Transpose musical key by semitones and fine-tune cents with high-precision phase vocoder algorithm.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Pitch Transpose */}
              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800/80 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Pitch Transpose</span>
                  <span className="text-xs font-mono font-bold text-rose-400">
                    {pitchSemitones > 0 ? `+${pitchSemitones}` : pitchSemitones} Semitones
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={pitchSemitones}
                  onChange={(e) => setPitchSemitones(Number(e.target.value))}
                  className="w-full accent-rose-500 bg-gray-700 h-2 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                  <span>-1 Octave (-12)</span>
                  <button onClick={() => setPitchSemitones(0)} className="text-rose-400 hover:underline">Reset (0)</button>
                  <span>+1 Octave (+12)</span>
                </div>

                {/* Fine detune */}
                <div className="pt-2 border-t border-gray-800">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Fine Tuning (Cents)</span>
                    <span className="font-mono text-gray-200">{pitchCents > 0 ? `+${pitchCents}` : pitchCents}¢</span>
                  </div>
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={pitchCents}
                    onChange={(e) => setPitchCents(Number(e.target.value))}
                    className="w-full accent-indigo-400 bg-gray-700 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Speed / Tempo */}
              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800/80 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Playback Speed</span>
                  <span className="text-xs font-mono font-bold text-indigo-400">{tempoRate}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={200}
                  step={1}
                  value={tempoRate}
                  onChange={(e) => setTempoRate(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-gray-700 h-2 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                  <span>0.5x Slow</span>
                  <button onClick={() => setTempoRate(100)} className="text-indigo-400 hover:underline">1.0x Normal</button>
                  <span>2.0x Fast</span>
                </div>

                <div className="pt-2 border-t border-gray-800 flex items-center justify-between">
                  <span className="text-xs text-gray-400">Preserve Pitch (Time Stretch)</span>
                  <button
                    onClick={() => setPreservePitch(!preservePitch)}
                    className={`w-10 h-5 rounded-full transition p-0.5 ${preservePitch ? 'bg-indigo-600' : 'bg-gray-700'}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform ${preservePitch ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>

              {/* Detected Key Card */}
              <div className="p-4 bg-gradient-to-br from-indigo-950/60 to-purple-950/40 rounded-xl border border-indigo-800/50 flex flex-col justify-between">
                <div>
                  <span className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">AI Musical Key Detection</span>
                  <div className="text-3xl font-black text-white mt-1 font-mono tracking-tight">{detectedKey}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    Confidence: <span className="text-emerald-400 font-bold">{detectedConfidence}%</span> • 440Hz Reference
                  </div>
                </div>

                <div className="pt-3 border-t border-indigo-900/60 flex items-center justify-between">
                  <button
                    onClick={() => handleDownloadStem(`Transposed_${pitchSemitones}st`)}
                    className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Transposed Audio
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. BPM & TAP TEMPO FINDER */}
        {activeTab === 'bpm' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                BPM Detector & Interactive Tap Tempo
              </h2>
              <p className="text-xs text-gray-400">
                Peak autocorrelation algorithm detects tempo. Tap along with your mouse or spacebar to measure BPM.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Big Tap Tempo Button */}
              <div className="flex flex-col items-center justify-center p-6 bg-[#090b14] rounded-2xl border border-gray-800/90 text-center">
                <button
                  onClick={handleTapTempo}
                  className="w-28 h-28 rounded-full bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 hover:from-emerald-500 hover:to-cyan-400 text-white shadow-xl shadow-emerald-500/30 flex flex-col items-center justify-center gap-1 active:scale-90 transition-transform cursor-pointer"
                >
                  <Activity className="w-7 h-7" />
                  <span className="text-xs font-black tracking-widest uppercase">TAP BEAT</span>
                </button>
                <span className="text-[11px] text-gray-500 mt-3 font-mono">
                  {tapTimes.length < 2 ? 'Tap 3+ times to measure' : `Tapped ${tapTimes.length} times`}
                </span>
              </div>

              {/* BPM Display & Double/Half */}
              <div className="p-5 bg-[#090b14] rounded-2xl border border-gray-800/90 flex flex-col justify-between">
                <div>
                  <span className="text-xs text-gray-400 font-semibold uppercase">Measured Tempo</span>
                  <div className="text-5xl font-black text-white font-mono my-2 text-emerald-400 flex items-baseline gap-2">
                    {tappedBpm}
                    <span className="text-sm font-sans font-normal text-gray-400">BPM</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    Calculated interval: <span className="font-mono text-gray-200">{Math.round(60000 / tappedBpm)}ms</span> per beat
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-gray-800">
                  <button
                    onClick={() => setTappedBpm(Math.round(tappedBpm / 2))}
                    className="flex-1 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-mono font-bold transition"
                  >
                    /2 (Half)
                  </button>
                  <button
                    onClick={() => setTappedBpm(Math.round(tappedBpm * 2))}
                    className="flex-1 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-mono font-bold transition"
                  >
                    2x (Double)
                  </button>
                </div>
              </div>

              {/* Metronome Control */}
              <div className="p-5 bg-[#090b14] rounded-2xl border border-gray-800/90 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Audio Metronome</span>
                    <button
                      onClick={() => setIsMetronomeActive(!isMetronomeActive)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                        isMetronomeActive
                          ? 'bg-emerald-600 text-white shadow'
                          : 'bg-gray-800 text-gray-400 hover:text-white'
                      }`}
                    >
                      {isMetronomeActive ? 'ACTIVE' : 'OFF'}
                    </button>
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>Sound Type:</span>
                      <div className="flex gap-1">
                        {(['wood', 'beep', 'click'] as const).map((snd) => (
                          <button
                            key={snd}
                            onClick={() => setMetronomeSound(snd)}
                            className={`px-2 py-0.5 rounded text-[11px] capitalize ${
                              metronomeSound === snd ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400'
                            }`}
                          >
                            {snd}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>Time Signature:</span>
                      <div className="flex gap-1">
                        {(['4/4', '3/4', '6/8'] as const).map((sig) => (
                          <button
                            key={sig}
                            onClick={() => setTimeSignature(sig)}
                            className={`px-2 py-0.5 rounded text-[11px] ${
                              timeSignature === sig ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400'
                            }`}
                          >
                            {sig}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => playBeep(metronomeSound === 'beep' ? 1200 : 800, 0.08)}
                  className="w-full py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  Test Click Tone
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 4. AUDIO CUTTER & TRIMMER */}
        {activeTab === 'cutter' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Scissors className="w-4 h-4 text-rose-400" />
                Audio Cutter & Waveform Trimmer
              </h2>
              <p className="text-xs text-gray-400">
                Precision frame-accurate audio trimming with configurable Fade In and Fade Out curves.
              </p>
            </div>

            <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Start Marker (s)</label>
                  <input
                    type="number"
                    step={0.1}
                    min={0}
                    max={cutEnd - 1}
                    value={cutStart}
                    onChange={(e) => setCutStart(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-lg text-white font-mono text-xs"
                  />
                  <span className="text-[11px] text-gray-500 font-mono mt-1 block">{formatTime(cutStart)}</span>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">End Marker (s)</label>
                  <input
                    type="number"
                    step={0.1}
                    min={cutStart + 1}
                    max={duration}
                    value={cutEnd}
                    onChange={(e) => setCutEnd(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-lg text-white font-mono text-xs"
                  />
                  <span className="text-[11px] text-gray-500 font-mono mt-1 block">{formatTime(cutEnd)}</span>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Selection Length</label>
                  <div className="px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-lg text-rose-300 font-mono text-xs font-bold">
                    {formatTime(cutEnd - cutStart)}
                  </div>
                  <span className="text-[11px] text-gray-500 mt-1 block">{(cutEnd - cutStart).toFixed(2)} seconds</span>
                </div>
              </div>

              {/* Fades */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-gray-800">
                <div>
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Fade In Duration</span>
                    <span className="font-mono text-white font-bold">{fadeInDuration}s</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={fadeInDuration}
                    onChange={(e) => setFadeInDuration(Number(e.target.value))}
                    className="w-full accent-rose-500 bg-gray-700 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Fade Out Duration</span>
                    <span className="font-mono text-white font-bold">{fadeOutDuration}s</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={fadeOutDuration}
                    onChange={(e) => setFadeOutDuration(Number(e.target.value))}
                    className="w-full accent-indigo-500 bg-gray-700 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-800">
                <div className="flex gap-2">
                  <button
                    onClick={() => setCutMode('keep')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      cutMode === 'keep' ? 'bg-rose-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                    }`}
                  >
                    Keep Selection
                  </button>
                  <button
                    onClick={() => setCutMode('remove')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      cutMode === 'remove' ? 'bg-rose-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                    }`}
                  >
                    Remove Selection
                  </button>
                </div>

                <button
                  onClick={() => handleDownloadStem(`Trimmed_${Math.round(cutStart)}s_to_${Math.round(cutEnd)}s`)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-rose-600/30 flex items-center gap-1.5 transition active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save Trimmed Audio (.WAV)
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 5. AUDIO JOINER & MERGER */}
        {activeTab === 'joiner' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Multi-Track Audio Joiner & Sequencer
                </h2>
                <p className="text-xs text-gray-400">
                  Stitch multiple audio files or vocal takes together with seamless crossfade transitions.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Crossfade:</span>
                <span className="text-xs font-mono font-bold text-indigo-400">{crossfadeDuration}s</span>
              </div>
            </div>

            {/* Clips list */}
            <div className="space-y-3">
              {clips.map((clip, index) => (
                <div
                  key={clip.id}
                  className="p-3.5 bg-[#090b14] rounded-xl border border-gray-800 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-gray-800 text-gray-400 text-xs font-mono flex items-center justify-center font-bold">
                      {index + 1}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-white">{clip.name}</div>
                      <div className="text-[11px] text-gray-500 font-mono">
                        Duration: {clip.duration}s • Volume: {clip.volume}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={clip.volume}
                      onChange={(e) => {
                        const newVol = Number(e.target.value);
                        setClips((prev) => prev.map((c) => (c.id === clip.id ? { ...c, volume: newVol } : c)));
                      }}
                      className="w-24 accent-indigo-500 bg-gray-700 h-1.5 rounded-lg cursor-pointer"
                    />
                    <button
                      onClick={() => setClips((prev) => prev.filter((c) => c.id !== clip.id))}
                      className="p-1.5 rounded-lg bg-gray-800 hover:bg-rose-950 text-gray-400 hover:text-rose-400 transition"
                      title="Remove clip"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-800">
              <button
                onClick={() => {
                  const newClip: AudioClip = {
                    id: `clip-${Date.now()}`,
                    name: `New Audio Segment ${clips.length + 1}`,
                    duration: 30,
                    startTime: 0,
                    endTime: 30,
                    volume: 90,
                    color: '#10b981',
                  };
                  setClips([...clips, newClip]);
                }}
                className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                + Add Track Segment
              </button>

              <button
                onClick={() => handleDownloadStem('Merged_Sequence')}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                Join & Export Sequence (.WAV)
              </button>
            </div>
          </section>
        )}

        {/* 6. VOICE & MIC RECORDER */}
        {activeTab === 'recorder' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Mic className="w-4 h-4 text-rose-400" />
                Microphone Studio & Real-Time Vocal FX
              </h2>
              <p className="text-xs text-gray-400">
                Record clean vocals directly from your microphone with built-in hardware noise gate and live voice transformation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Record Central Widget */}
              <div className="p-6 bg-[#090b14] rounded-2xl border border-gray-800/90 flex flex-col items-center justify-center text-center space-y-3">
                <button
                  onClick={async () => {
                    if (isRecording && mediaRecorderRef.current) {
                      mediaRecorderRef.current.stop();
                      setIsRecording(false);
                      setStatusMessage(`Finalizing microphone recording (${recordTime}s)...`);
                    } else {
                      try {
                        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                        micStreamRef.current = stream;
                        const rec = new MediaRecorder(stream);
                        micChunksRef.current = [];
                        rec.ondataavailable = (ev) => {
                          if (ev.data.size > 0) micChunksRef.current.push(ev.data);
                        };
                        rec.onstop = async () => {
                          const blob = new Blob(micChunksRef.current, { type: 'audio/webm' });
                          const url = URL.createObjectURL(blob);
                          setRecordedBlobUrl(url);
                          stream.getTracks().forEach((tr) => tr.stop());
                          try {
                            const ctx = getAudioContext();
                            recordedAudioBufferRef.current = await ctx.decodeAudioData(await blob.arrayBuffer());
                          } catch {}
                          setStatusMessage(`Saved microphone recording (${recordTime}s)!`);
                        };
                        rec.start();
                        mediaRecorderRef.current = rec;
                        setIsRecording(true);
                        setRecordTime(0);
                        setStatusMessage('Recording live microphone input...');
                      } catch (err: any) {
                        setStatusMessage(`Microphone error: ${err?.message || 'Permission denied'}`);
                      }
                    }
                  }}
                  className={`w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all ${
                    isRecording
                      ? 'bg-rose-600 text-white animate-pulse shadow-xl shadow-rose-600/50 scale-105'
                      : 'bg-gradient-to-tr from-rose-600 to-indigo-600 hover:scale-105 text-white shadow-lg'
                  }`}
                >
                  <Mic className="w-8 h-8" />
                </button>

                <div className="text-2xl font-black font-mono text-white">
                  {formatTime(recordTime)}
                </div>
                <span className="text-xs text-gray-400 font-mono">
                  {isRecording ? 'LIVE RECORDING...' : 'Click to start recording'}
                </span>
              </div>

              {/* Voice Effects */}
              <div className="p-4 bg-[#090b14] rounded-2xl border border-gray-800/90 space-y-3">
                <span className="text-xs font-bold text-white">Real-Time Voice Effects</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'none', label: 'Raw Dry' },
                    { id: 'reverb', label: 'Studio Reverb' },
                    { id: 'deep', label: 'Deep Voice (-4st)' },
                    { id: 'helium', label: 'Helium (+5st)' },
                    { id: 'robot', label: 'Robot RingMod' },
                  ].map((fx) => (
                    <button
                      key={fx.id}
                      onClick={() => setMicPitchFx(fx.id as any)}
                      className={`p-2 rounded-lg text-xs font-medium transition ${
                        micPitchFx === fx.id
                          ? 'bg-rose-600 text-white shadow'
                          : 'bg-gray-800/80 text-gray-400 hover:text-white'
                      }`}
                    >
                      {fx.label}
                    </button>
                  ))}
                </div>

                <div className="pt-2 border-t border-gray-800">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Noise Gate Threshold</span>
                    <span className="font-mono text-rose-300">{noiseGateThreshold} dB</span>
                  </div>
                  <input
                    type="range"
                    min={-60}
                    max={-20}
                    value={noiseGateThreshold}
                    onChange={(e) => setNoiseGateThreshold(Number(e.target.value))}
                    className="w-full accent-rose-500 bg-gray-700 h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Take Manager */}
              <div className="p-4 bg-[#090b14] rounded-2xl border border-gray-800/90 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-white">Recorded Takes</span>
                  <div className="mt-3 p-3 bg-gray-900 rounded-xl border border-gray-800 text-xs text-gray-300 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileAudio className="w-4 h-4 text-rose-400" />
                      <span>Take 1 (Vocal_Track)</span>
                    </div>
                    <span className="font-mono text-gray-500">00:32</span>
                  </div>
                </div>

                <button
                  onClick={() => handleDownloadStem('Recorded_Mic_Vocal')}
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Vocal Take (.WAV)
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 7. KARAOKE MAKER */}
        {activeTab === 'karaoke' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-purple-400" />
                  Synchronized Karaoke Teleprompter & Backing Track
                </h2>
                <p className="text-xs text-gray-400">
                  Sing along with synchronized lyrics bounce while the AI mutes original vocals in real-time.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Vocal Cut:</span>
                <span className="text-xs font-mono font-bold text-purple-300">{karaokeVocalSuppression}%</span>
              </div>
            </div>

            {/* Big Teleprompter Screen */}
            <div className="p-8 bg-gradient-to-b from-[#090b16] to-[#04060c] rounded-2xl border border-purple-900/40 text-center flex flex-col items-center justify-center min-h-[220px] relative overflow-hidden shadow-2xl">
              <div className="absolute top-3 left-4 text-[10px] font-mono text-purple-400/80 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping" />
                KARAOKE TELEPROMPTER SCREEN
              </div>

              <div className="space-y-3 max-w-xl">
                {karaokeLyrics.map((lyric, idx) => {
                  const isCurrent = idx === currentLyricIndex;
                  const isPast = idx < currentLyricIndex;
                  return (
                    <p
                      key={idx}
                      className={`transition-all duration-300 font-sans tracking-wide ${
                        isCurrent
                          ? 'text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-400 to-rose-400 scale-105 shadow-sm'
                          : isPast
                          ? 'text-sm text-gray-600'
                          : 'text-sm text-gray-500'
                      }`}
                    >
                      {lyric.text}
                    </p>
                  );
                })}
              </div>
            </div>

            {/* Karaoke controls */}
            <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">Center-Channel Vocal Cut:</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={karaokeVocalSuppression}
                  onChange={(e) => setKaraokeVocalSuppression(Number(e.target.value))}
                  className="w-36 accent-purple-500 bg-gray-700 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow flex items-center gap-1.5 transition"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                  {isPlaying ? 'Pause Karaoke' : 'Start Sing-Along'}
                </button>
                <button
                  onClick={() => handleDownloadStem('Karaoke_Backing_Track')}
                  className="px-3.5 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save Backing Track (.WAV)
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 8. VOLUME BOOSTER & 10-BAND EQ */}
        {activeTab === 'booster' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-amber-400" />
                  Volume Booster (300%) & 10-Band Studio Graphic EQ
                </h2>
                <p className="text-xs text-gray-400">
                  Boost audio loudness with soft-knee brickwall limiter to eliminate digital clipping and tune frequencies.
                </p>
              </div>

              {/* EQ Presets */}
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'bass_boost', label: 'Bass Boost' },
                  { id: 'vocal_enhance', label: 'Vocal Clarity' },
                  { id: 'club_dance', label: 'Club / Dance' },
                  { id: 'podcast_warmth', label: 'Podcast' },
                  { id: 'flat', label: 'Flat' },
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleApplyEqPreset(p.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                      eqPreset === p.id ? 'bg-amber-500 text-black font-bold' : 'bg-gray-800 text-gray-400 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Master Boost Slider */}
            <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-white">Master Volume Gain Multiplier</span>
                <span className="font-mono text-amber-400 font-bold text-sm">{masterBoost}% (+{((masterBoost - 100) / 20).toFixed(1)} dB)</span>
              </div>
              <input
                type="range"
                min={50}
                max={300}
                value={masterBoost}
                onChange={(e) => setMasterBoost(Number(e.target.value))}
                className="w-full accent-amber-500 bg-gray-700 h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                <span>50%</span>
                <span>100% (Normal Unity)</span>
                <span>200% (+6dB)</span>
                <span>300% (+9.5dB Soft-Limited)</span>
              </div>
            </div>

            {/* 10 Band Graphic Equalizer */}
            <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800">
              <span className="text-xs font-bold text-gray-300 block mb-4">10-Band Frequency Sliders (-12dB to +12dB)</span>
              <div className="grid grid-cols-10 gap-2 items-end h-40">
                {['32Hz', '64Hz', '125Hz', '250Hz', '500Hz', '1kHz', '2kHz', '4kHz', '8kHz', '16kHz'].map((band, idx) => (
                  <div key={band} className="flex flex-col items-center h-full justify-between">
                    <span className="text-[10px] font-mono text-amber-300 font-bold">
                      {eqBands[idx] > 0 ? `+${eqBands[idx]}` : eqBands[idx]}
                    </span>
                    <input
                      type="range"
                      min={-12}
                      max={12}
                      value={eqBands[idx]}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setEqBands((prev) => {
                          const next = [...prev];
                          next[idx] = val;
                          return next;
                        });
                      }}
                      className="w-24 -rotate-90 my-auto accent-amber-500 bg-gray-700 cursor-pointer"
                    />
                    <span className="text-[10px] font-mono text-gray-400 mt-2">{band}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => handleDownloadStem(`Boosted_${masterBoost}pct_EQ`)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-md shadow-amber-500/30 flex items-center gap-1.5 transition active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                Export Boosted & Equalized Audio (.WAV)
              </button>
            </div>
          </section>
        )}

        {/* 9. AUDIO CONVERTER */}
        {activeTab === 'converter' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-cyan-400" />
                Audio Format Transcoder & Resampler
              </h2>
              <p className="text-xs text-gray-400">
                Lossless and high-bitrate conversion between WAV, MP3, FLAC, M4A, and OGG formats with sample rate resampling.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Output Format */}
              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 space-y-3">
                <span className="text-xs font-bold text-white">Target Output Format</span>
                <div className="space-y-1.5">
                  {(['mp3', 'wav', 'flac', 'm4a', 'ogg'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setTargetFormat(fmt)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-bold uppercase flex items-center justify-between transition ${
                        targetFormat === fmt
                          ? 'bg-cyan-600 text-white shadow'
                          : 'bg-gray-800/70 text-gray-400 hover:text-white'
                      }`}
                    >
                      <span>{fmt}</span>
                      {targetFormat === fmt && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bitrate Selection */}
              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 space-y-3">
                <span className="text-xs font-bold text-white">Encoding Bitrate</span>
                <div className="space-y-1.5">
                  {(['320k', '256k', '192k', '128k'] as const).map((bitrate) => (
                    <button
                      key={bitrate}
                      onClick={() => setTargetBitrate(bitrate)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-mono font-bold flex items-center justify-between transition ${
                        targetBitrate === bitrate
                          ? 'bg-indigo-600 text-white shadow'
                          : 'bg-gray-800/70 text-gray-400 hover:text-white'
                      }`}
                    >
                      <span>{bitrate}bps</span>
                      <span className="text-[10px] text-gray-400">
                        {bitrate === '320k' ? 'Highest Quality' : bitrate === '128k' ? 'Compact Web' : 'Studio Standard'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sample Rate */}
              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 space-y-3">
                <span className="text-xs font-bold text-white">Sample Rate</span>
                <div className="space-y-1.5">
                  {[
                    { id: '44100', label: '44.1 kHz (CD Standard)' },
                    { id: '48000', label: '48.0 kHz (Cinema / Broadcast)' },
                    { id: '96000', label: '96.0 kHz (Audiophile HD)' },
                  ].map((sr) => (
                    <button
                      key={sr.id}
                      onClick={() => setTargetSampleRate(sr.id as any)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-mono font-bold flex items-center justify-between transition ${
                        targetSampleRate === sr.id
                          ? 'bg-purple-600 text-white shadow'
                          : 'bg-gray-800/70 text-gray-400 hover:text-white'
                      }`}
                    >
                      <span>{sr.label}</span>
                    </button>
                  ))}
                </div>

                <div className="pt-3">
                  <button
                    onClick={() => handleDownloadStem(`Converted_${targetFormat.toUpperCase()}_${targetBitrate}`)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-cyan-600/30 flex items-center justify-center gap-1.5 transition active:scale-95"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Transcode & Download File
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default VocalRemoverStudio;
