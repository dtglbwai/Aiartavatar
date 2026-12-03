// TrueArtAvatar Web Audio API Multi-Track Music Engine, DSP Mastering Bus, Offline WAV Renderer & Binary MIDI Exporter

export type InstrumentTimbre = 'piano' | 'pad' | 'rhodes' | 'pluck' | 'strings';
export type DrumPatternStyle = 'four-on-floor' | 'boom-bap' | 'rock' | 'lofi' | 'halftime' | 'cinematic' | 'none';

export interface MusicSection {
  name: string;
  bars: number;
  chords: string[];
  melodyNotes: string[];
  bassNotes: string[];
  drumStyle: DrumPatternStyle | string;
  energy: number;
  lyrics: string;
  arrangementNotes: string;
}

export interface ComposedArrangement {
  songTitle: string;
  key: string;
  scale: string;
  bpm: number;
  timeSignature: string;
  chordProgressionSummary: string;
  melodyDescription: string;
  rhythmNotes: string;
  mixingTips: string;
  fullLyrics: string;
  sections: MusicSection[];
}

export interface MasteringDspSettings {
  enabled: boolean;
  lowGainDb: number;
  lowFreqHz: number;
  midGainDb: number;
  midFreqHz: number;
  highGainDb: number;
  highFreqHz: number;
  compThresholdDb: number;
  compRatio: number;
  compAttackMs: number;
  compReleaseMs: number;
  reverbMix: number; // 0 to 1
  masterGain: number; // 0 to 1.5
}

export const DEFAULT_MASTERING_DSP: MasteringDspSettings = {
  enabled: true,
  lowGainDb: 1.5,
  lowFreqHz: 110,
  midGainDb: 0.5,
  midFreqHz: 1800,
  highGainDb: 2.0,
  highFreqHz: 8500,
  compThresholdDb: -16,
  compRatio: 3.5,
  compAttackMs: 12,
  compReleaseMs: 140,
  reverbMix: 0.22,
  masterGain: 0.9,
};

export interface MixerTrackState {
  chordsVolume: number;
  melodyVolume: number;
  bassVolume: number;
  drumsVolume: number;
  chordsMuted: boolean;
  melodyMuted: boolean;
  bassMuted: boolean;
  drumsMuted: boolean;
  timbre: InstrumentTimbre;
}

export const DEFAULT_MIXER_STATE: MixerTrackState = {
  chordsVolume: 0.78,
  melodyVolume: 0.75,
  bassVolume: 0.82,
  drumsVolume: 0.76,
  chordsMuted: false,
  melodyMuted: false,
  bassMuted: false,
  drumsMuted: false,
  timbre: 'piano',
};

const NOTE_SEMITONES: Record<string, number> = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  'E#': 5,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

export function noteNameToMidi(noteStr: string, fallbackMidi = 60): number {
  if (!noteStr || typeof noteStr !== 'string') return fallbackMidi;
  const cleaned = noteStr.trim().replace(/♯/g, '#').replace(/♭/g, 'b');
  const match = cleaned.match(/^([A-Ga-g][#b]?)(-?\d+)?$/);
  if (!match) return fallbackMidi;
  const letter = match[1].charAt(0).toUpperCase() + match[1].slice(1);
  const semitone = NOTE_SEMITONES[letter];
  if (semitone === undefined) return fallbackMidi;
  const octave = match[2] !== undefined ? parseInt(match[2], 10) : 4;
  return Math.max(24, Math.min(108, (octave + 1) * 12 + semitone));
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function parseChordToMidiNotes(chordSymbol: string, baseOctave = 4): number[] {
  if (!chordSymbol || typeof chordSymbol !== 'string') return [60, 64, 67];
  const raw = chordSymbol.trim().split('/')[0].replace(/♯/g, '#').replace(/♭/g, 'b');
  const match = raw.match(/^([A-Ga-g][#b]?)(.*)$/);
  if (!match) return [60, 64, 67];

  const rootName = match[1].charAt(0).toUpperCase() + match[1].slice(1);
  const rootSemitone = NOTE_SEMITONES[rootName] ?? 0;
  const rootMidi = (baseOctave + 1) * 12 + rootSemitone;
  const q = (match[2] || '').toLowerCase();

  let intervals = [0, 4, 7]; // Major triad default
  if (q.startsWith('maj7') || q.startsWith('ma7') || q.includes('Δ')) {
    intervals = [0, 4, 7, 11];
  } else if (q.startsWith('m7b5') || q.includes('ø')) {
    intervals = [0, 3, 6, 10];
  } else if (q.startsWith('m7') || q.startsWith('min7')) {
    intervals = [0, 3, 7, 10];
  } else if (q.startsWith('madd9')) {
    intervals = [0, 3, 7, 14];
  } else if (q.startsWith('m') && !q.startsWith('maj')) {
    intervals = [0, 3, 7];
  } else if (q.startsWith('dim7')) {
    intervals = [0, 3, 6, 9];
  } else if (q.startsWith('dim')) {
    intervals = [0, 3, 6];
  } else if (q.startsWith('aug') || q.startsWith('+')) {
    intervals = [0, 4, 8];
  } else if (q.startsWith('sus2')) {
    intervals = [0, 2, 7];
  } else if (q.startsWith('sus4') || q === 'sus') {
    intervals = [0, 5, 7];
  } else if (q.startsWith('add9')) {
    intervals = [0, 4, 7, 14];
  } else if (q.startsWith('9')) {
    intervals = [0, 4, 7, 10, 14];
  } else if (q.startsWith('7')) {
    intervals = [0, 4, 7, 10];
  } else if (q === '5') {
    intervals = [0, 7, 12];
  } else if (q.startsWith('6')) {
    intervals = [0, 4, 7, 9];
  }

  return intervals.map((i) => rootMidi + i);
}

function createStereoImpulse(ctx: BaseAudioContext, decaySec = 1.8): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(rate * decaySec));
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, 2.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return impulse;
}

function triggerInstrumentNote(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  gainAmount: number,
  timbre: InstrumentTimbre
) {
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';

  if (timbre === 'piano' || timbre === 'rhodes') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = timbre === 'piano' ? 'triangle' : 'sine';
    osc2.type = timbre === 'piano' ? 'sine' : 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(timbre === 'piano' ? 0.25 : 0.14, startTime);

    filter.frequency.setValueAtTime(timbre === 'piano' ? 3600 : 2200, startTime);
    filter.frequency.exponentialRampToValueAtTime(750, startTime + Math.max(0.1, duration));

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainAmount, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, gainAmount * 0.45), startTime + Math.min(0.25, duration * 0.5));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.06);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.08);
    osc2.stop(startTime + duration + 0.08);
  } else if (timbre === 'pad' || timbre === 'strings') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq, startTime);
    osc1.detune.setValueAtTime(-7, startTime);
    osc2.detune.setValueAtTime(7, startTime);

    filter.frequency.setValueAtTime(timbre === 'strings' ? 2400 : 1400, startTime);
    const attack = Math.min(0.22, duration * 0.35);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainAmount * 0.72, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.14);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.18);
    osc2.stop(startTime + duration + 0.18);
  } else {
    // pluck
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    filter.frequency.setValueAtTime(4200, startTime);
    filter.frequency.exponentialRampToValueAtTime(450, startTime + Math.min(0.35, duration));

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainAmount * 1.1, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(0.45, duration + 0.05));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + Math.min(0.5, duration + 0.08));
  }
}

function triggerLeadNote(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  gainAmount: number
) {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, startTime);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(3200, startTime);
  filter.frequency.exponentialRampToValueAtTime(1100, startTime + duration);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainAmount, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.04);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.06);
}

function triggerBassNote(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  gainAmount: number
) {
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  sub.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);
  sub.frequency.setValueAtTime(freq, startTime);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(480, startTime);
  filter.frequency.exponentialRampToValueAtTime(180, startTime + duration);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainAmount, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(startTime);
  sub.start(startTime);
  osc.stop(startTime + duration + 0.04);
  sub.stop(startTime + duration + 0.04);
}

function triggerDrumHit(
  ctx: BaseAudioContext,
  dest: AudioNode,
  kind: 'kick' | 'snare' | 'hihat',
  startTime: number,
  gainAmount: number
) {
  if (kind === 'kick') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.14);
    gain.gain.setValueAtTime(gainAmount * 1.15, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.24);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + 0.26);
  } else if (kind === 'snare') {
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainAmount * 0.75, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(startTime);
  } else {
    const bufferSize = Math.floor(ctx.sampleRate * 0.05);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7500, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainAmount * 0.32, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(startTime);
  }
}

function shouldTriggerDrum(style: string, beatStepInBar: number): ('kick' | 'snare' | 'hihat')[] {
  const s = (style || 'four-on-floor').toLowerCase();
  if (s === 'none') return [];
  // beatStepInBar is 0..7 (eighth notes in a 4/4 bar)
  const hits: ('kick' | 'snare' | 'hihat')[] = [];
  if (s === 'four-on-floor') {
    if (beatStepInBar % 2 === 0) hits.push('kick');
    if (beatStepInBar === 2 || beatStepInBar === 6) hits.push('snare');
    if (beatStepInBar % 2 === 1) hits.push('hihat');
  } else if (s === 'boom-bap' || s === 'lofi') {
    if (beatStepInBar === 0 || beatStepInBar === 3 || beatStepInBar === 5) hits.push('kick');
    if (beatStepInBar === 2 || beatStepInBar === 6) hits.push('snare');
    hits.push('hihat');
  } else if (s === 'halftime' || s === 'cinematic') {
    if (beatStepInBar === 0) hits.push('kick');
    if (beatStepInBar === 4) hits.push('snare');
    if (beatStepInBar % 2 === 0) hits.push('hihat');
  } else {
    // rock / standard
    if (beatStepInBar === 0 || beatStepInBar === 4) hits.push('kick');
    if (beatStepInBar === 2 || beatStepInBar === 6) hits.push('snare');
    hits.push('hihat');
  }
  return hits;
}

function buildMasterBus(ctx: BaseAudioContext, dsp: MasteringDspSettings) {
  const inputNode = ctx.createGain();
  const lowFilter = ctx.createBiquadFilter();
  const midFilter = ctx.createBiquadFilter();
  const highFilter = ctx.createBiquadFilter();
  const compressor = ctx.createDynamicsCompressor();
  const dryGain = ctx.createGain();
  const wetGain = ctx.createGain();
  const convolver = ctx.createConvolver();
  const masterGain = ctx.createGain();

  lowFilter.type = 'lowshelf';
  midFilter.type = 'peaking';
  highFilter.type = 'highshelf';
  convolver.buffer = createStereoImpulse(ctx, 1.7);

  const applyDsp = (settings: MasteringDspSettings) => {
    const now = ctx.currentTime;
    lowFilter.frequency.setValueAtTime(settings.lowFreqHz || 110, now);
    midFilter.frequency.setValueAtTime(settings.midFreqHz || 1800, now);
    highFilter.frequency.setValueAtTime(settings.highFreqHz || 8500, now);

    lowFilter.gain.setValueAtTime(settings.enabled ? settings.lowGainDb : 0, now);
    midFilter.gain.setValueAtTime(settings.enabled ? settings.midGainDb : 0, now);
    highFilter.gain.setValueAtTime(settings.enabled ? settings.highGainDb : 0, now);

    compressor.threshold.setValueAtTime(settings.enabled ? settings.compThresholdDb : -2, now);
    compressor.ratio.setValueAtTime(settings.enabled ? Math.max(1, settings.compRatio) : 1, now);
    compressor.attack.setValueAtTime((settings.compAttackMs || 12) / 1000, now);
    compressor.release.setValueAtTime((settings.compReleaseMs || 140) / 1000, now);

    const mix = settings.enabled ? Math.max(0, Math.min(0.65, settings.reverbMix)) : 0.08;
    dryGain.gain.setValueAtTime(1 - mix * 0.45, now);
    wetGain.gain.setValueAtTime(mix, now);
    masterGain.gain.setValueAtTime(settings.masterGain ?? 0.9, now);
  };

  applyDsp(dsp);

  inputNode.connect(lowFilter);
  lowFilter.connect(midFilter);
  midFilter.connect(highFilter);
  highFilter.connect(compressor);
  compressor.connect(dryGain);
  compressor.connect(convolver);
  convolver.connect(wetGain);
  dryGain.connect(masterGain);
  wetGain.connect(masterGain);

  return { inputNode, outputNode: masterGain, applyDsp };
}

export class MusicSequencerEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private bus: ReturnType<typeof buildMasterBus> | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private nextStepTime = 0;
  private currentSectionIdx = 0;
  private currentStepInSection = 0;
  private loop = true;
  private arrangement: ComposedArrangement | null = null;
  private mixer: MixerTrackState = { ...DEFAULT_MIXER_STATE };
  private dsp: MasteringDspSettings = { ...DEFAULT_MASTERING_DSP };
  private onStepCallback?: (sectionIdx: number, chordIdx: number, stepIdx: number) => void;
  private onEndCallback?: () => void;

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public updateMixer(nextMixer: MixerTrackState) {
    this.mixer = { ...nextMixer };
  }

  public updateDsp(nextDsp: MasteringDspSettings) {
    this.dsp = { ...nextDsp };
    if (this.bus) {
      this.bus.applyDsp(this.dsp);
    }
  }

  public setLoop(shouldLoop: boolean) {
    this.loop = shouldLoop;
  }

  public jumpToSection(sectionIdx: number) {
    if (!this.arrangement) return;
    this.currentSectionIdx = Math.max(0, Math.min(sectionIdx, this.arrangement.sections.length - 1));
    this.currentStepInSection = 0;
  }

  public async play(
    arrangement: ComposedArrangement,
    mixer: MixerTrackState,
    dsp: MasteringDspSettings,
    onStep?: (sectionIdx: number, chordIdx: number, stepIdx: number) => void,
    onEnd?: () => void,
    startSectionIdx = 0
  ) {
    this.stop();
    this.arrangement = arrangement;
    this.mixer = { ...mixer };
    this.dsp = { ...dsp };
    this.onStepCallback = onStep;
    this.onEndCallback = onEnd;
    this.currentSectionIdx = Math.max(0, Math.min(startSectionIdx, Math.max(0, arrangement.sections.length - 1)));
    this.currentStepInSection = 0;

    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.bus = buildMasterBus(this.ctx, this.dsp);
    this.bus.outputNode.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.isPlaying = true;
    this.nextStepTime = this.ctx.currentTime + 0.05;
    this.timerId = window.setInterval(() => this.schedulerTick(), 25);
  }

  private schedulerTick() {
    if (!this.isPlaying || !this.ctx || !this.bus || !this.arrangement) return;
    const lookahead = 0.14;
    const sections = this.arrangement.sections;
    if (!sections || sections.length === 0) {
      this.stop();
      return;
    }

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      const section = sections[this.currentSectionIdx];
      if (!section) {
        if (this.loop) {
          this.currentSectionIdx = 0;
          this.currentStepInSection = 0;
          continue;
        } else {
          this.stop();
          this.onEndCallback?.();
          return;
        }
      }

      const bpm = Math.max(50, Math.min(220, this.arrangement.bpm || 120));
      const eighthDuration = 60 / bpm / 2;
      const chords = section.chords?.length ? section.chords : ['C', 'G', 'Am', 'F'];
      const stepsPerChord = 8; // 1 bar of 8th notes per chord
      const totalStepsInSection = chords.length * stepsPerChord;

      const chordIdx = Math.floor(this.currentStepInSection / stepsPerChord) % chords.length;
      const stepInBar = this.currentStepInSection % stepsPerChord;

      // Schedule chord at downbeat of each chord bar
      if (stepInBar === 0 && !this.mixer.chordsMuted) {
        const midiNotes = parseChordToMidiNotes(chords[chordIdx], 4);
        const perNoteGain = (this.mixer.chordsVolume * 0.22) / Math.max(1, midiNotes.length / 2);
        midiNotes.forEach((m) => {
          triggerInstrumentNote(
            this.ctx!,
            this.bus!.inputNode,
            midiToFreq(m),
            this.nextStepTime,
            eighthDuration * stepsPerChord * 0.92,
            perNoteGain,
            this.mixer.timbre
          );
        });
      }

      // Schedule bass on bar downbeat and half-bar syncopation
      if ((stepInBar === 0 || stepInBar === 4) && !this.mixer.bassMuted) {
        const bassToken = section.bassNotes?.[chordIdx];
        const bassMidi = bassToken
          ? noteNameToMidi(bassToken, 40)
          : parseChordToMidiNotes(chords[chordIdx], 2)[0];
        triggerBassNote(
          this.ctx,
          this.bus.inputNode,
          midiToFreq(bassMidi),
          this.nextStepTime,
          eighthDuration * (stepInBar === 0 ? 3.5 : 2.5),
          this.mixer.bassVolume * 0.24
        );
      }

      // Schedule melody note on every 2nd eighth note (or custom array)
      if (stepInBar % 2 === 0 && !this.mixer.melodyMuted) {
        const melArr = section.melodyNotes?.length ? section.melodyNotes : ['C5', 'E5', 'G5', 'A5'];
        const melIdx = Math.floor(this.currentStepInSection / 2) % melArr.length;
        const melMidi = noteNameToMidi(melArr[melIdx], 72);
        triggerLeadNote(
          this.ctx,
          this.bus.inputNode,
          midiToFreq(melMidi),
          this.nextStepTime,
          eighthDuration * 1.75,
          this.mixer.melodyVolume * 0.16
        );
      }

      // Schedule drums
      if (!this.mixer.drumsMuted) {
        const hits = shouldTriggerDrum(section.drumStyle, stepInBar);
        hits.forEach((h) => {
          triggerDrumHit(this.ctx!, this.bus!.inputNode, h, this.nextStepTime, this.mixer.drumsVolume * 0.28);
        });
      }

      this.onStepCallback?.(this.currentSectionIdx, chordIdx, this.currentStepInSection);

      this.nextStepTime += eighthDuration;
      this.currentStepInSection += 1;

      if (this.currentStepInSection >= totalStepsInSection) {
        this.currentStepInSection = 0;
        this.currentSectionIdx += 1;
        if (this.currentSectionIdx >= sections.length) {
          if (this.loop) {
            this.currentSectionIdx = 0;
          } else {
            this.stop();
            this.onEndCallback?.();
            return;
          }
        }
      }
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.bus) {
      try {
        this.bus.outputNode.disconnect();
      } catch {}
      this.bus = null;
    }
  }

  public dispose() {
    this.stop();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length * numChannels * 2 + 44;
  const arrayBuffer = new ArrayBuffer(length);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, length - 8, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, buffer.length * numChannels * 2, true);

  let offset = 44;
  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) channels.push(buffer.getChannelData(ch));

  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export async function renderCompositionToWavBlob(
  arrangement: ComposedArrangement,
  mixer: MixerTrackState,
  dsp: MasteringDspSettings
): Promise<Blob> {
  const sampleRate = 44100;
  const bpm = Math.max(50, Math.min(220, arrangement.bpm || 120));
  const eighthDuration = 60 / bpm / 2;

  let totalSteps = 0;
  arrangement.sections.forEach((s) => {
    const chords = s.chords?.length ? s.chords : ['C', 'G', 'Am', 'F'];
    totalSteps += chords.length * 8;
  });

  const durationSec = Math.max(4, Math.min(180, totalSteps * eighthDuration + 1.5));
  const offline = new OfflineAudioContext(2, Math.floor(sampleRate * durationSec), sampleRate);
  const bus = buildMasterBus(offline, dsp);
  bus.outputNode.connect(offline.destination);

  let t = 0.05;
  for (const section of arrangement.sections) {
    const chords = section.chords?.length ? section.chords : ['C', 'G', 'Am', 'F'];
    const stepsInSec = chords.length * 8;

    for (let step = 0; step < stepsInSec; step++) {
      if (t >= durationSec - 0.5) break;
      const chordIdx = Math.floor(step / 8) % chords.length;
      const stepInBar = step % 8;

      if (stepInBar === 0 && !mixer.chordsMuted) {
        const midiNotes = parseChordToMidiNotes(chords[chordIdx], 4);
        const perNoteGain = (mixer.chordsVolume * 0.22) / Math.max(1, midiNotes.length / 2);
        midiNotes.forEach((m) => {
          triggerInstrumentNote(offline, bus.inputNode, midiToFreq(m), t, eighthDuration * 7.5, perNoteGain, mixer.timbre);
        });
      }

      if ((stepInBar === 0 || stepInBar === 4) && !mixer.bassMuted) {
        const bassToken = section.bassNotes?.[chordIdx];
        const bassMidi = bassToken ? noteNameToMidi(bassToken, 40) : parseChordToMidiNotes(chords[chordIdx], 2)[0];
        triggerBassNote(offline, bus.inputNode, midiToFreq(bassMidi), t, eighthDuration * 3.2, mixer.bassVolume * 0.24);
      }

      if (stepInBar % 2 === 0 && !mixer.melodyMuted) {
        const melArr = section.melodyNotes?.length ? section.melodyNotes : ['C5', 'E5', 'G5', 'A5'];
        const melMidi = noteNameToMidi(melArr[Math.floor(step / 2) % melArr.length], 72);
        triggerLeadNote(offline, bus.inputNode, midiToFreq(melMidi), t, eighthDuration * 1.75, mixer.melodyVolume * 0.16);
      }

      if (!mixer.drumsMuted) {
        const hits = shouldTriggerDrum(section.drumStyle, stepInBar);
        hits.forEach((h) => triggerDrumHit(offline, bus.inputNode, h, t, mixer.drumsVolume * 0.28));
      }

      t += eighthDuration;
    }
  }

  const rendered = await offline.startRendering();
  return audioBufferToWavBlob(rendered);
}

function encodeVlq(val: number): number[] {
  const bytes: number[] = [];
  let v = val >>> 0;
  bytes.push(v & 0x7f);
  while ((v >>= 7) > 0) bytes.unshift((v & 0x7f) | 0x80);
  return bytes;
}

function buildMidiTrackChunk(events: { tick: number; bytes: number[] }[]): Uint8Array {
  const sorted = [...events].sort((a, b) => a.tick - b.tick);
  const body: number[] = [];
  let prevTick = 0;
  for (const ev of sorted) {
    const delta = Math.max(0, ev.tick - prevTick);
    prevTick = ev.tick;
    body.push(...encodeVlq(delta), ...ev.bytes);
  }
  body.push(0x00, 0xff, 0x2f, 0x00); // End of track

  const chunk = new Uint8Array(8 + body.length);
  chunk.set([0x4d, 0x54, 0x72, 0x6b], 0); // MTrk
  const len = body.length;
  chunk[4] = (len >>> 24) & 0xff;
  chunk[5] = (len >>> 16) & 0xff;
  chunk[6] = (len >>> 8) & 0xff;
  chunk[7] = len & 0xff;
  chunk.set(body, 8);
  return chunk;
}

export function exportCompositionToMidiBlob(arrangement: ComposedArrangement): Blob {
  const ppq = 480;
  const bpm = Math.max(50, Math.min(220, arrangement.bpm || 120));
  const microPerQuarter = Math.round(60000000 / bpm);

  const tempoEvents: { tick: number; bytes: number[] }[] = [
    {
      tick: 0,
      bytes: [0xff, 0x51, 0x03, (microPerQuarter >> 16) & 0xff, (microPerQuarter >> 8) & 0xff, microPerQuarter & 0xff],
    },
  ];
  const chordEvents: { tick: number; bytes: number[] }[] = [];
  const melodyEvents: { tick: number; bytes: number[] }[] = [];
  const bassEvents: { tick: number; bytes: number[] }[] = [];

  let curTick = 0;
  const eighthTick = ppq / 2;

  for (const section of arrangement.sections) {
    const chords = section.chords?.length ? section.chords : ['C', 'G', 'Am', 'F'];
    const melArr = section.melodyNotes?.length ? section.melodyNotes : ['C5', 'E5', 'G5', 'A5'];
    for (let cIdx = 0; cIdx < chords.length; cIdx++) {
      const barStart = curTick;
      const barLen = ppq * 4;
      const midiChords = parseChordToMidiNotes(chords[cIdx], 4);
      midiChords.forEach((n) => {
        chordEvents.push({ tick: barStart, bytes: [0x90, n & 0x7f, 84] });
        chordEvents.push({ tick: barStart + barLen - 20, bytes: [0x80, n & 0x7f, 0] });
      });

      const bassMidi = section.bassNotes?.[cIdx]
        ? noteNameToMidi(section.bassNotes[cIdx], 40)
        : parseChordToMidiNotes(chords[cIdx], 2)[0];
      bassEvents.push({ tick: barStart, bytes: [0x91, bassMidi & 0x7f, 96] });
      bassEvents.push({ tick: barStart + barLen - 20, bytes: [0x81, bassMidi & 0x7f, 0] });

      for (let mStep = 0; mStep < 4; mStep++) {
        const mNote = noteNameToMidi(melArr[(cIdx * 4 + mStep) % melArr.length], 72);
        const mStart = barStart + mStep * eighthTick * 2;
        melodyEvents.push({ tick: mStart, bytes: [0x92, mNote & 0x7f, 100] });
        melodyEvents.push({ tick: mStart + eighthTick * 2 - 20, bytes: [0x82, mNote & 0x7f, 0] });
      }
      curTick += barLen;
    }
  }

  const tracks = [
    buildMidiTrackChunk(tempoEvents),
    buildMidiTrackChunk(chordEvents),
    buildMidiTrackChunk(melodyEvents),
    buildMidiTrackChunk(bassEvents),
  ];

  const header = new Uint8Array([
    0x4d, 0x54, 0x68, 0x64, // MThd
    0x00, 0x00, 0x00, 0x06,
    0x00, 0x01, // Format 1
    0x00, tracks.length,
    (ppq >> 8) & 0xff, ppq & 0xff,
  ]);

  return new Blob([header, ...tracks], { type: 'audio/midi' });
}

export function pcmBase64ToWavBlobUrl(base64Pcm: string, sampleRate = 24000): string {
  const binaryString = atob(base64Pcm);
  const pcmLength = binaryString.length;
  const wavBuffer = new ArrayBuffer(44 + pcmLength);
  const view = new DataView(wavBuffer);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcmLength, true);

  const bytes = new Uint8Array(wavBuffer, 44);
  for (let i = 0; i < pcmLength; i++) bytes[i] = binaryString.charCodeAt(i);
  return URL.createObjectURL(new Blob([wavBuffer], { type: 'audio/wav' }));
}

export async function renderSfxToWavBlob(
  kind: 'impact' | 'whoosh' | 'laser' | 'rain' | 'footstep' | 'chime',
  durationSec = 2.0
): Promise<Blob> {
  const sr = 44100;
  const offline = new OfflineAudioContext(2, Math.floor(sr * durationSec), sr);

  if (kind === 'impact') {
    const osc = offline.createOscillator();
    const g = offline.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, 0);
    osc.frequency.exponentialRampToValueAtTime(32, 0.8);
    g.gain.setValueAtTime(0.95, 0);
    g.gain.exponentialRampToValueAtTime(0.001, durationSec);
    osc.connect(g);
    g.connect(offline.destination);
    osc.start(0);
    osc.stop(durationSec);
  } else if (kind === 'laser') {
    const osc = offline.createOscillator();
    const g = offline.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1600, 0);
    osc.frequency.exponentialRampToValueAtTime(140, 0.45);
    g.gain.setValueAtTime(0.6, 0);
    g.gain.exponentialRampToValueAtTime(0.001, 0.55);
    osc.connect(g);
    g.connect(offline.destination);
    osc.start(0);
    osc.stop(0.6);
  } else if (kind === 'chime') {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = offline.createOscillator();
      const g = offline.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, idx * 0.14);
      g.gain.setValueAtTime(0.35, idx * 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, durationSec);
      osc.connect(g);
      g.connect(offline.destination);
      osc.start(idx * 0.14);
      osc.stop(durationSec);
    });
  } else {
    // whoosh / rain / footstep noise-based synthesis
    const buf = offline.createBuffer(2, Math.floor(sr * durationSec), sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = offline.createBufferSource();
    src.buffer = buf;
    const filter = offline.createBiquadFilter();
    const g = offline.createGain();
    if (kind === 'whoosh') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(180, 0);
      filter.frequency.exponentialRampToValueAtTime(2800, durationSec * 0.5);
      filter.frequency.exponentialRampToValueAtTime(220, durationSec);
      g.gain.setValueAtTime(0.01, 0);
      g.gain.linearRampToValueAtTime(0.7, durationSec * 0.5);
      g.gain.exponentialRampToValueAtTime(0.001, durationSec);
    } else if (kind === 'footstep') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, 0);
      g.gain.setValueAtTime(0.001, 0);
      [0.1, 0.6, 1.1, 1.6].forEach((stepT) => {
        if (stepT < durationSec) {
          g.gain.setValueAtTime(0.75, stepT);
          g.gain.exponentialRampToValueAtTime(0.001, stepT + 0.12);
        }
      });
    } else {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, 0);
      g.gain.setValueAtTime(0.28, 0);
    }
    src.connect(filter);
    filter.connect(g);
    g.connect(offline.destination);
    src.start(0);
  }

  const rendered = await offline.startRendering();
  return audioBufferToWavBlob(rendered);
}
