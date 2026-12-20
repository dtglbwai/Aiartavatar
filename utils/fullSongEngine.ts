import {
  ComposedArrangement,
  DEFAULT_MASTERING_DSP,
  DrumPatternStyle,
  InstrumentTimbre,
  MasteringDspSettings,
  MixerTrackState,
  MusicSection,
  audioBufferToWavBlob,
  renderCompositionToWavBlob,
} from './musicAudioEngine';

export type SongSectionRole =
  | 'Intro'
  | 'Verse 1'
  | 'Pre-Chorus'
  | 'Chorus'
  | 'Verse 2'
  | 'Bridge'
  | 'Final Chorus'
  | 'Outro';

export type ChorusHarmonyMode =
  | 'unison_double'
  | 'triad_choir'
  | 'octave_stack'
  | 'call_response';

export interface SingerProfile {
  id: string;
  name: string;
  voiceName: string;
  range: 'Soprano' | 'Alto' | 'Tenor' | 'Baritone';
  tone: string;
  stylePrompt: string;
  pitchShiftSemitones: number;
}

export interface SongSectionInput {
  id: string;
  role: SongSectionRole;
  bars: number;
  energy: number; // 0.2 - 1.0
  lyrics: string;
  includeChorusStack: boolean;
}

export interface FullSongProject {
  id: string;
  title: string;
  artistName: string;
  presetId: string;
  language: string;
  key: string;
  scale: 'Major' | 'Minor';
  bpm: number;
  timbre: InstrumentTimbre;
  drumStyle: DrumPatternStyle;
  singerId: string;
  vocalPitchShift: number;
  chorusHarmony: ChorusHarmonyMode;
  chorusRepeats: 1 | 2;
  chorusLeadLyrics: string;
  bgmDuckingDb: number;
  leadVocalVolume: number;
  chorusVolume: number;
  bgmVolume: number;
  reverbMix: number;
  sections: SongSectionInput[];
}

export interface SongGenrePreset {
  id: string;
  label: string;
  key: string;
  scale: 'Major' | 'Minor';
  bpm: number;
  timbre: InstrumentTimbre;
  drumStyle: DrumPatternStyle;
  verseChords: string[];
  chorusChords: string[];
  bridgeChords: string[];
  verseMelody: string[];
  chorusMelody: string[];
  bassPattern: string[];
}

export const SINGER_PROFILES: SingerProfile[] = [
  {
    id: 'aria-pop',
    name: 'Aria · Bright Pop Lead',
    voiceName: 'Zephyr',
    range: 'Soprano',
    tone: 'Airy, crisp modern pop lead',
    stylePrompt: 'Sing expressively with bright melodic pop phrasing, gentle breathiness, and strong hook lift on the chorus.',
    pitchShiftSemitones: 0,
  },
  {
    id: 'maya-soul',
    name: 'Maya · Warm Soul Alto',
    voiceName: 'Kore',
    range: 'Alto',
    tone: 'Velvety, intimate emotional delivery',
    stylePrompt: 'Deliver in a soulful warm alto voice with smooth dynamic swells and heartfelt emotional resonance.',
    pitchShiftSemitones: 0,
  },
  {
    id: 'rohan-indie',
    name: 'Rohan · Indie Acoustic Tenor',
    voiceName: 'Puck',
    range: 'Tenor',
    tone: 'Youthful, upbeat rhythmic tenor',
    stylePrompt: 'Sing smoothly with crisp rhythmic cadence and uplifting acoustic-pop warmth.',
    pitchShiftSemitones: 0,
  },
  {
    id: 'vikram-rock',
    name: 'Vikram · Power Baritone',
    voiceName: 'Fenrir',
    range: 'Baritone',
    tone: 'Bold, gritty anthem projection',
    stylePrompt: 'Deliver with strong chest resonance, steady anthem drive, and commanding power on the chorus.',
    pitchShiftSemitones: -1,
  },
  {
    id: 'elena-ballad',
    name: 'Elena · Soft Ballad Vocal',
    voiceName: 'Aoede',
    range: 'Soprano',
    tone: 'Tender, cinematic storyteller',
    stylePrompt: 'Perform tenderly with delicate phrasing, sustained melodic vowels, and cinematic emotion.',
    pitchShiftSemitones: 0,
  },
  {
    id: 'dev-deep',
    name: 'Dev · Deep Bass-Baritone',
    voiceName: 'Charon',
    range: 'Baritone',
    tone: 'Smooth, grounded late-night tone',
    stylePrompt: 'Deliver smoothly in a grounded deep tone suited for lo-fi grooves and cinematic ballads.',
    pitchShiftSemitones: -2,
  },
];

export const SONG_GENRE_PRESETS: SongGenrePreset[] = [
  {
    id: 'pop-anthem',
    label: 'Pop Anthem',
    key: 'C',
    scale: 'Major',
    bpm: 118,
    timbre: 'piano',
    drumStyle: 'four-on-floor',
    verseChords: ['C', 'G', 'Am', 'F'],
    chorusChords: ['F', 'G', 'Am', 'C'],
    bridgeChords: ['Dm', 'Am', 'F', 'G'],
    verseMelody: ['E4', 'G4', 'A4', 'G4', 'E4', 'D4', 'C4', 'D4'],
    chorusMelody: ['C5', 'B4', 'A4', 'G4', 'A4', 'C5', 'D5', 'C5'],
    bassPattern: ['C2', 'G2', 'A2', 'F2'],
  },
  {
    id: 'bollywood-fusion',
    label: 'Acoustic / Fusion Pop',
    key: 'D',
    scale: 'Major',
    bpm: 104,
    timbre: 'pluck',
    drumStyle: 'rock',
    verseChords: ['D', 'A', 'Bm', 'G'],
    chorusChords: ['G', 'D', 'A', 'Bm'],
    bridgeChords: ['Em', 'Bm', 'G', 'A'],
    verseMelody: ['F#4', 'A4', 'B4', 'A4', 'F#4', 'E4', 'D4', 'E4'],
    chorusMelody: ['D5', 'C#5', 'B4', 'A4', 'B4', 'D5', 'E5', 'D5'],
    bassPattern: ['D2', 'A2', 'B2', 'G2'],
  },
  {
    id: 'soft-ballad',
    label: 'Emotional Ballad',
    key: 'G',
    scale: 'Major',
    bpm: 82,
    timbre: 'strings',
    drumStyle: 'halftime',
    verseChords: ['G', 'D', 'Em', 'C'],
    chorusChords: ['C', 'G', 'D', 'Em'],
    bridgeChords: ['Am', 'Em', 'C', 'D'],
    verseMelody: ['B3', 'D4', 'E4', 'D4', 'B3', 'A3', 'G3', 'A3'],
    chorusMelody: ['G4', 'A4', 'B4', 'D5', 'C5', 'B4', 'A4', 'G4'],
    bassPattern: ['G2', 'D2', 'E2', 'C2'],
  },
  {
    id: 'lofi-chill',
    label: 'Lo-Fi Chillhop',
    key: 'A',
    scale: 'Minor',
    bpm: 88,
    timbre: 'rhodes',
    drumStyle: 'lofi',
    verseChords: ['Am', 'F', 'C', 'G'],
    chorusChords: ['Dm', 'Am', 'F', 'G'],
    bridgeChords: ['F', 'G', 'Em', 'Am'],
    verseMelody: ['C4', 'E4', 'G4', 'E4', 'D4', 'C4', 'A3', 'B3'],
    chorusMelody: ['A4', 'G4', 'E4', 'G4', 'A4', 'C5', 'B4', 'A4'],
    bassPattern: ['A2', 'F2', 'C2', 'G2'],
  },
  {
    id: 'rock-drive',
    label: 'Electric Rock Drive',
    key: 'E',
    scale: 'Minor',
    bpm: 132,
    timbre: 'pad',
    drumStyle: 'rock',
    verseChords: ['Em', 'C', 'G', 'D'],
    chorusChords: ['C', 'G', 'D', 'Em'],
    bridgeChords: ['Am', 'C', 'D', 'B'],
    verseMelody: ['E4', 'G4', 'B4', 'A4', 'G4', 'E4', 'D4', 'E4'],
    chorusMelody: ['E5', 'D5', 'B4', 'A4', 'B4', 'D5', 'E5', 'G5'],
    bassPattern: ['E2', 'C2', 'G2', 'D2'],
  },
];

export const DEFAULT_SONG_PROJECT: FullSongProject = {
  id: 'song-midnight-horizon',
  title: 'Midnight Horizon',
  artistName: 'TrueArtAvatar Studio',
  presetId: 'pop-anthem',
  language: 'English',
  key: 'C',
  scale: 'Major',
  bpm: 118,
  timbre: 'piano',
  drumStyle: 'four-on-floor',
  singerId: 'aria-pop',
  vocalPitchShift: 0,
  chorusHarmony: 'triad_choir',
  chorusRepeats: 1,
  chorusLeadLyrics:
    'We chase the lights across the midnight sky,\nEvery heartbeat lifting higher now,\nHold this moment, never let it fade,\nWe are rising as the dawn breaks loud!',
  bgmDuckingDb: -5,
  leadVocalVolume: 0.92,
  chorusVolume: 0.72,
  bgmVolume: 0.74,
  reverbMix: 0.24,
  sections: [
    {
      id: 'sec-intro',
      role: 'Intro',
      bars: 4,
      energy: 0.35,
      lyrics: '(Instrumental shimmer and rhythmic pulse rising)',
      includeChorusStack: false,
    },
    {
      id: 'sec-v1',
      role: 'Verse 1',
      bars: 8,
      energy: 0.58,
      lyrics:
        'City glass is glowing amber in the rain,\nQuiet footsteps counting down the final train,\nEvery whisper turns into a spark tonight,\nDrawing silver rivers under neon light.',
      includeChorusStack: false,
    },
    {
      id: 'sec-pre',
      role: 'Pre-Chorus',
      bars: 4,
      energy: 0.74,
      lyrics:
        'Feel the rhythm pulling closer to the edge,\nEvery echo turning promises to breath.',
      includeChorusStack: true,
    },
    {
      id: 'sec-ch1',
      role: 'Chorus',
      bars: 8,
      energy: 0.95,
      lyrics:
        'We chase the lights across the midnight sky,\nEvery heartbeat lifting higher now,\nHold this moment, never let it fade,\nWe are rising as the dawn breaks loud!',
      includeChorusStack: true,
    },
    {
      id: 'sec-v2',
      role: 'Verse 2',
      bars: 8,
      energy: 0.64,
      lyrics:
        'Turn the dial past the static and the doubt,\nEvery open melody is pouring out,\nShadows fade behind the headlights on the lane,\nNothing left to carry, nothing to explain.',
      includeChorusStack: false,
    },
    {
      id: 'sec-br',
      role: 'Bridge',
      bars: 4,
      energy: 0.52,
      lyrics:
        'Slow the seconds down, let the harmony stay,\nEven in the dark we can hear the day.',
      includeChorusStack: true,
    },
    {
      id: 'sec-ch2',
      role: 'Final Chorus',
      bars: 8,
      energy: 1.0,
      lyrics:
        'We chase the lights across the midnight sky,\nEvery heartbeat lifting higher now,\nHold this moment, never let it fade,\nWe are rising as the dawn breaks loud!',
      includeChorusStack: true,
    },
    {
      id: 'sec-outro',
      role: 'Outro',
      bars: 4,
      energy: 0.32,
      lyrics: 'Rising as the dawn breaks loud... (soft fade)',
      includeChorusStack: false,
    },
  ],
};

export interface SectionTiming {
  sectionId: string;
  role: SongSectionRole;
  startSec: number;
  durationSec: number;
  endSec: number;
  bars: number;
  lyrics: string;
  includeChorusStack: boolean;
}

export function getSectionTimings(project: FullSongProject): SectionTiming[] {
  const secPerBar = (60 / Math.max(40, project.bpm)) * 4;
  let cursor = 0;
  return project.sections.map((sec) => {
    const effectiveBars =
      (sec.role === 'Chorus' || sec.role === 'Final Chorus') && project.chorusRepeats === 2
        ? sec.bars * 2
        : sec.bars;
    const dur = Number((effectiveBars * secPerBar).toFixed(3));
    const entry: SectionTiming = {
      sectionId: sec.id,
      role: sec.role,
      startSec: Number(cursor.toFixed(3)),
      durationSec: dur,
      endSec: Number((cursor + dur).toFixed(3)),
      bars: effectiveBars,
      lyrics:
        sec.role === 'Chorus' || sec.role === 'Final Chorus'
          ? project.chorusRepeats === 2
            ? `${project.chorusLeadLyrics}\n${project.chorusLeadLyrics}`
            : project.chorusLeadLyrics
          : sec.lyrics,
      includeChorusStack: sec.includeChorusStack,
    };
    cursor += dur;
    return entry;
  });
}

export function buildArrangementFromProject(project: FullSongProject): ComposedArrangement {
  const preset =
    SONG_GENRE_PRESETS.find((p) => p.id === project.presetId) || SONG_GENRE_PRESETS[0];

  const sections: MusicSection[] = project.sections.map((sec) => {
    const isChorus = sec.role === 'Chorus' || sec.role === 'Final Chorus';
    const isBridge = sec.role === 'Bridge';
    const effectiveBars = isChorus && project.chorusRepeats === 2 ? sec.bars * 2 : sec.bars;
    const baseLyrics = isChorus
      ? project.chorusRepeats === 2
        ? `${project.chorusLeadLyrics}\n${project.chorusLeadLyrics}`
        : project.chorusLeadLyrics
      : sec.lyrics;

    return {
      name: sec.role,
      bars: effectiveBars,
      chords: isChorus
        ? preset.chorusChords
        : isBridge
        ? preset.bridgeChords
        : preset.verseChords,
      melodyNotes: isChorus ? preset.chorusMelody : preset.verseMelody,
      bassNotes: preset.bassPattern,
      drumStyle: sec.role === 'Intro' || sec.role === 'Outro' ? 'none' : project.drumStyle,
      energy: sec.energy,
      lyrics: baseLyrics,
      arrangementNotes: sec.includeChorusStack
        ? `Stacked chorus harmony (${project.chorusHarmony.replace('_', ' ')})`
        : 'Lead vocal & BGM groove',
    };
  });

  return {
    songTitle: project.title || 'Untitled Song',
    key: project.key,
    scale: project.scale,
    bpm: project.bpm,
    timeSignature: '4/4',
    chordProgressionSummary: `${preset.verseChords.join(' - ')} / Chorus: ${preset.chorusChords.join(' - ')}`,
    melodyDescription: `${project.timbre} lead with ${project.drumStyle} BGM pocket`,
    rhythmNotes: `${project.bpm} BPM · ${project.key} ${project.scale}`,
    mixingTips: `Lead vocal centered, chorus stack spread stereo L/R, BGM ducked ${project.bgmDuckingDb} dB during vocals.`,
    fullLyrics: sections
      .map((s) => `[${s.name}]\n${s.lyrics}`)
      .join('\n\n'),
    sections,
  };
}

export function compileLrcLyrics(project: FullSongProject): string {
  const timings = getSectionTimings(project);
  const lines: string[] = [
    `[ti:${project.title}]`,
    `[ar:${project.artistName}]`,
    `[by:TrueArtAvatar SongGen]`,
  ];

  for (const t of timings) {
    const lyricLines = t.lyrics
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('('));
    if (lyricLines.length === 0) continue;
    const step = t.durationSec / lyricLines.length;
    lyricLines.forEach((line, idx) => {
      const time = t.startSec + idx * step;
      const mins = Math.floor(time / 60);
      const secs = time % 60;
      lines.push(
        `[${String(mins).padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}] ${line}`
      );
    });
  }
  return lines.join('\n');
}

export function decodeBase64ToArrayBuffer(base64: string): ArrayBuffer {
  const cleaned = base64.replace(/^data:[^;]+;base64,/, '');
  const binary = atob(cleaned);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function createStereoReverbImpulse(ctx: BaseAudioContext, decaySec = 1.6): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.floor(sr * decaySec);
  const impulse = ctx.createBuffer(2, length, sr);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
    }
  }
  return impulse;
}

/**
 * Renders a complete stereo .WAV full song mixing:
 * 1) Multi-track BGM arrangement (chords, bass, melody, drums)
 * 2) Time-aligned Lead Singer vocal stems per section (when available)
 * 3) Stereo-panned Chorus Harmony Stacks (unison double, triad +4/+7, octave, or call & response)
 * 4) Auto-ducking on BGM during vocal phrases + Master Compressor & Reverb
 */
export async function renderFullSongMasterWav(options: {
  project: FullSongProject;
  mixerState: MixerTrackState;
  vocalBuffersBySectionId: Record<string, AudioBuffer>;
}): Promise<{
  masterWavBlob: Blob;
  bgmWavBlob: Blob;
  durationSec: number;
  mixedVocalCount: number;
}> {
  const { project, mixerState, vocalBuffersBySectionId } = options;
  const arrangement = buildArrangementFromProject(project);
  const timings = getSectionTimings(project);
  const totalDurationSec = Math.max(
    4,
    timings[timings.length - 1]?.endSec || 30
  );

  const dsp: MasteringDspSettings = {
    ...DEFAULT_MASTERING_DSP,
    reverbMix: project.reverbMix,
    masterGain: 0.92,
  };

  // Step 1: Render BGM stem via existing Web Audio engine
  const bgmWavBlob = await renderCompositionToWavBlob(arrangement, mixerState, dsp);

  const sr = 44100;
  const offline = new OfflineAudioContext(2, Math.ceil((totalDurationSec + 1.5) * sr), sr);

  const bgmArrayBuf = await bgmWavBlob.arrayBuffer();
  const bgmBuffer = await offline.decodeAudioData(bgmArrayBuf.slice(0));

  // Master Bus: Compressor + Reverb Send
  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.value = -14;
  compressor.knee.value = 18;
  compressor.ratio.value = 3.2;
  compressor.attack.value = 0.008;
  compressor.release.value = 0.16;

  const masterGain = offline.createGain();
  masterGain.gain.value = 0.94;
  compressor.connect(masterGain);
  masterGain.connect(offline.destination);

  const convolver = offline.createConvolver();
  convolver.buffer = createStereoReverbImpulse(offline, 1.8);
  const reverbReturn = offline.createGain();
  reverbReturn.gain.value = Math.max(0, Math.min(0.65, project.reverbMix));
  convolver.connect(reverbReturn);
  reverbReturn.connect(compressor);

  // BGM Track with auto-ducking automation
  const bgmSrc = offline.createBufferSource();
  bgmSrc.buffer = bgmBuffer;
  const bgmGain = offline.createGain();
  const baseBgmVol = Math.max(0, Math.min(1.2, project.bgmVolume));
  const duckRatio = Math.pow(10, project.bgmDuckingDb / 20);
  bgmGain.gain.setValueAtTime(baseBgmVol, 0);

  let mixedVocalCount = 0;

  // Schedule vocals & chorus harmonies
  for (const timing of timings) {
    const vocalBuf = vocalBuffersBySectionId[timing.sectionId];
    if (!vocalBuf) continue;
    mixedVocalCount++;

    // Duck BGM gently during active vocal window
    const activeEnd = Math.min(timing.endSec, timing.startSec + vocalBuf.duration);
    bgmGain.gain.setTargetAtTime(baseBgmVol * duckRatio, timing.startSec, 0.08);
    bgmGain.gain.setTargetAtTime(baseBgmVol, activeEnd, 0.18);

    // Lead Singer (centered)
    const leadSrc = offline.createBufferSource();
    leadSrc.buffer = vocalBuf;
    const baseRate = Math.pow(2, project.vocalPitchShift / 12);
    // Keep vocal snugly fitted if longer than section
    const speedFit = vocalBuf.duration > timing.durationSec * 1.05
      ? Math.min(1.28, vocalBuf.duration / timing.durationSec)
      : 1;
    leadSrc.playbackRate.value = baseRate * speedFit;

    const leadGain = offline.createGain();
    leadGain.gain.value = Math.max(0, Math.min(1.3, project.leadVocalVolume));
    leadSrc.connect(leadGain);
    leadGain.connect(compressor);
    leadGain.connect(convolver);
    leadSrc.start(timing.startSec);

    // Chorus Harmony Layers
    if (timing.includeChorusStack && project.chorusVolume > 0.02) {
      const harmonyDefs: Array<{ semitones: number; detuneCents: number; pan: number; delaySec: number; gainMult: number }> =
        project.chorusHarmony === 'unison_double'
          ? [
              { semitones: 0, detuneCents: -12, pan: -0.68, delaySec: 0.022, gainMult: 0.65 },
              { semitones: 0, detuneCents: 12, pan: 0.68, delaySec: 0.028, gainMult: 0.65 },
            ]
          : project.chorusHarmony === 'triad_choir'
          ? [
              { semitones: 4, detuneCents: -8, pan: -0.75, delaySec: 0.025, gainMult: 0.45 },
              { semitones: 7, detuneCents: 8, pan: 0.75, delaySec: 0.032, gainMult: 0.45 },
              { semitones: 0, detuneCents: 14, pan: 0.3, delaySec: 0.04, gainMult: 0.35 },
            ]
          : project.chorusHarmony === 'octave_stack'
          ? [
              { semitones: -12, detuneCents: -5, pan: -0.55, delaySec: 0.018, gainMult: 0.42 },
              { semitones: 12, detuneCents: 7, pan: 0.55, delaySec: 0.024, gainMult: 0.28 },
            ]
          : [
              // Call & Response echo choir
              { semitones: 0, detuneCents: -10, pan: -0.72, delaySec: 0.26, gainMult: 0.5 },
              { semitones: 5, detuneCents: 10, pan: 0.72, delaySec: 0.32, gainMult: 0.38 },
            ];

      for (const h of harmonyDefs) {
        const hSrc = offline.createBufferSource();
        hSrc.buffer = vocalBuf;
        hSrc.playbackRate.value = baseRate * speedFit * Math.pow(2, h.semitones / 12);
        hSrc.detune.value = h.detuneCents;

        const panner = offline.createStereoPanner();
        panner.pan.value = h.pan;

        const hFilter = offline.createBiquadFilter();
        hFilter.type = 'lowpass';
        hFilter.frequency.value = h.semitones > 0 ? 4800 : 3400;

        const hGain = offline.createGain();
        hGain.gain.value = project.chorusVolume * h.gainMult;

        hSrc.connect(hFilter);
        hFilter.connect(panner);
        panner.connect(hGain);
        hGain.connect(compressor);
        hGain.connect(convolver);
        hSrc.start(timing.startSec + h.delaySec);
      }
    }
  }

  bgmSrc.connect(bgmGain);
  bgmGain.connect(compressor);
  bgmSrc.start(0);

  const renderedMaster = await offline.startRendering();
  const masterWavBlob = audioBufferToWavBlob(renderedMaster);

  return {
    masterWavBlob,
    bgmWavBlob,
    durationSec: renderedMaster.duration,
    mixedVocalCount,
  };
}
