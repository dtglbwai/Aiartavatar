// TrueArtAvatar AutoShorts Factory Engine
// Deterministic multi-stage pipeline: Script -> Keyword Extraction -> Stock Sourcing ->
// Voice Synthesis -> Word-Aligned Subtitles & SRT -> BGM Auto-Ducking WAV -> FFmpeg Frame Render

export type AspectRatioPreset = '9:16' | '16:9' | '1:1' | '4:5';
export type VideoConcatMode = 'random' | 'sequential';
export type VideoTransitionMode =
  | 'None'
  | 'Shuffle'
  | 'FadeIn'
  | 'FadeOut'
  | 'SlideIn'
  | 'SlideOut'
  | 'ZoomIn'
  | 'ZoomOut';

export type MaterialSourceMode = 'pexels_pixabay' | 'pexels' | 'pixabay' | 'procedural' | 'local';
export type TtsProviderId = 'gemini_tts' | 'browser_neural' | 'custom_audio';
export type SubtitleProviderId = 'whisper_aligned' | 'edge_timestamps' | 'disabled';
export type SubtitlePositionId = 'top' | 'center' | 'bottom' | 'custom';
export type SubtitleAnimationId = 'karaoke_glow' | 'pop_bounce' | 'classic_box' | 'bold_outline' | 'typewriter';
export type BgmModeId = 'preset' | 'random' | 'custom' | 'none';

export interface VoiceOption {
  id: string;
  label: string;
  lang: string;
  gender: 'Male' | 'Female';
  style: string;
  geminiVoice: 'Zephyr' | 'Puck' | 'Charon' | 'Kore' | 'Fenrir';
}

export interface BgmPresetTrack {
  id: string;
  name: string;
  genre: string;
  bpm: number;
  rootHz: number;
  scaleIntervals: number[];
  mood: string;
}

export interface MediaAssetItem {
  id: string;
  provider: 'pexels' | 'pixabay' | 'procedural' | 'local';
  type: 'image' | 'video';
  url: string;
  previewUrl: string;
  query: string;
  width: number;
  height: number;
  duration?: number;
  accentHex?: string;
}

export interface AutoShortScene {
  id: string;
  order: number;
  text: string;
  searchTerm: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'procedural';
  mediaProvider: 'pexels' | 'pixabay' | 'procedural' | 'local';
  durationSeconds: number;
  transition: Exclude<VideoTransitionMode, 'Shuffle'>;
  accentHex: string;
  highlightedWord: string;
}

export interface SubtitleWordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

export interface SubtitleCue {
  id: number;
  startSec: number;
  endSec: number;
  text: string;
  words: SubtitleWordTiming[];
}

export interface AutoShortsConfig {
  videoSubject: string;
  scriptMode: 'ai_prompt' | 'custom_script';
  videoScript: string;
  videoLanguage: string;
  videoTone: 'fast_paced' | 'dramatic' | 'educational' | 'storytelling' | 'humorous';
  targetDurationSec: number;
  videoAspect: AspectRatioPreset;
  videoResolution: '720p' | '1080p';
  videoConcatMode: VideoConcatMode;
  videoTransitionMode: VideoTransitionMode;
  videoClipDuration: number;
  videoCount: number;
  nThreads: number;
  materialSource: MaterialSourceMode;
  pexelsApiKeysRaw: string;
  pixabayApiKeysRaw: string;
  ttsProvider: TtsProviderId;
  voiceName: string;
  voiceRate: number;
  voicePitch: number;
  voiceVolume: number;
  bgmMode: BgmModeId;
  bgmPresetId: string;
  bgmVolume: number;
  autoDuckingDb: number;
  includeTransitionSfx: boolean;
  subtitleEnabled: boolean;
  subtitleProvider: SubtitleProviderId;
  subtitleAnimation: SubtitleAnimationId;
  subtitlePosition: SubtitlePositionId;
  customPositionPct: number;
  fontName: string;
  fontSize: number;
  textForeColor: string;
  strokeColor: string;
  strokeWidth: number;
  highlightColor: string;
}

export interface BatchRenderJob {
  id: string;
  variantIndex: number;
  topic: string;
  aspectRatio: AspectRatioPreset;
  voiceName: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  durationSec: number;
  createdAt: string;
  scenesCount: number;
  videoUrl?: string;
  audioUrl?: string;
  srtText?: string;
  error?: string;
}

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'en-US-ChristopherNeural', label: 'Christopher (US Male · Energetic Shorts)', lang: 'en-US', gender: 'Male', style: 'High-retention viral narrator', geminiVoice: 'Fenrir' },
  { id: 'en-US-AriaNeural', label: 'Aria (US Female · Expressive)', lang: 'en-US', gender: 'Female', style: 'Dynamic storytelling & trivia', geminiVoice: 'Zephyr' },
  { id: 'en-US-GuyNeural', label: 'Guy (US Male · Deep Documentary)', lang: 'en-US', gender: 'Male', style: 'Measured authoritative tone', geminiVoice: 'Charon' },
  { id: 'en-US-JennyNeural', label: 'Jenny (US Female · Conversational)', lang: 'en-US', gender: 'Female', style: 'Clear educational explainer', geminiVoice: 'Kore' },
  { id: 'en-GB-RyanNeural', label: 'Ryan (UK Male · Crisp Studio)', lang: 'en-GB', gender: 'Male', style: 'Refined narrative delivery', geminiVoice: 'Puck' },
  { id: 'hi-IN-MadhurNeural', label: 'Madhur (Hindi/English · Upbeat)', lang: 'hi-IN', gender: 'Male', style: 'Fast-paced regional creator', geminiVoice: 'Fenrir' },
  { id: 'hi-IN-SwaraNeural', label: 'Swara (Hindi/English · Clear)', lang: 'hi-IN', gender: 'Female', style: 'Warm informational narration', geminiVoice: 'Zephyr' },
  { id: 'es-ES-AlvaroNeural', label: 'Alvaro (Spanish · Dramatic)', lang: 'es-ES', gender: 'Male', style: 'Cinematic Hispanic shorts', geminiVoice: 'Charon' },
  { id: 'fr-FR-DeniseNeural', label: 'Denise (French · Editorial)', lang: 'fr-FR', gender: 'Female', style: 'Smooth documentary voice', geminiVoice: 'Kore' },
  { id: 'ja-JP-NanamiNeural', label: 'Nanami (Japanese · Studio)', lang: 'ja-JP', gender: 'Female', style: 'Fast clear commentary', geminiVoice: 'Zephyr' },
];

export const BGM_PRESET_TRACKS: BgmPresetTrack[] = [
  { id: 'dark_phonk', name: 'Midnight Tension Pulse', genre: 'Electronic / Suspense', bpm: 128, rootHz: 110, scaleIntervals: [0, 3, 7, 10, 12], mood: 'Mystery & Hook' },
  { id: 'cinematic_build', name: 'Horizon Orchestral Swell', genre: 'Cinematic Score', bpm: 100, rootHz: 130.81, scaleIntervals: [0, 2, 3, 7, 10], mood: 'Epic Documentary' },
  { id: 'lofi_tech', name: 'Silicon Skyline Lo-Fi', genre: 'Lo-Fi Beats', bpm: 88, rootHz: 146.83, scaleIntervals: [0, 4, 7, 11, 14], mood: 'Tech Explainer' },
  { id: 'energetic_pulse', name: 'Velocity Arcade Drive', genre: 'Synthwave', bpm: 136, rootHz: 164.81, scaleIntervals: [0, 3, 5, 7, 10], mood: 'Fast Facts' },
  { id: 'ambient_doc', name: 'Deep Cosmos Atmosphere', genre: 'Ambient Drone', bpm: 76, rootHz: 98.0, scaleIntervals: [0, 5, 7, 12, 14], mood: 'Science & Space' },
  { id: 'warm_acoustic', name: 'Morning Studio Rhodes', genre: 'Warm Neo-Soul', bpm: 94, rootHz: 174.61, scaleIntervals: [0, 4, 7, 9, 11], mood: 'Lifestyle & Recipes' },
];

export const DEFAULT_AUTOSHORTS_CONFIG: AutoShortsConfig = {
  videoSubject: '5 Psychology Habits That Quietly Transform Focus',
  scriptMode: 'ai_prompt',
  videoScript: `Most people mistake constant busyness for meaningful progress.\nPsychologists found that ninety seconds of deliberate quiet resets your prefrontal cortex.\nWhen you protect the first forty minutes of your morning, deep cognitive flow doubles naturally.\nRemove visual phone triggers from your desk to stop micro-dopamine context switching.\nSave this framework and test one focused sprint tomorrow morning.`,
  videoLanguage: 'en-US',
  videoTone: 'fast_paced',
  targetDurationSec: 30,
  videoAspect: '9:16',
  videoResolution: '1080p',
  videoConcatMode: 'random',
  videoTransitionMode: 'Shuffle',
  videoClipDuration: 4.0,
  videoCount: 1,
  nThreads: 4,
  materialSource: 'pexels_pixabay',
  pexelsApiKeysRaw: '',
  pixabayApiKeysRaw: '',
  ttsProvider: 'browser_neural',
  voiceName: 'en-US-ChristopherNeural',
  voiceRate: 1.05,
  voicePitch: 0,
  voiceVolume: 100,
  bgmMode: 'preset',
  bgmPresetId: 'dark_phonk',
  bgmVolume: 0.22,
  autoDuckingDb: -18,
  includeTransitionSfx: true,
  subtitleEnabled: true,
  subtitleProvider: 'whisper_aligned',
  subtitleAnimation: 'karaoke_glow',
  subtitlePosition: 'bottom',
  customPositionPct: 78,
  fontName: 'Montserrat',
  fontSize: 44,
  textForeColor: '#FFFFFF',
  strokeColor: '#000000',
  strokeWidth: 4,
  highlightColor: '#38BDF8',
};

const PALETTE_CYCLE = [
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#6366f1',
  '#ec4899',
  '#14b8a6',
];

const STOP_WORDS = new Set([
  'the', 'and', 'that', 'have', 'for', 'not', 'with', 'you', 'this', 'but', 'his', 'from',
  'they', 'say', 'her', 'she', 'will', 'one', 'all', 'would', 'there', 'their', 'what',
  'out', 'about', 'who', 'get', 'which', 'when', 'make', 'can', 'like', 'just', 'know',
  'take', 'into', 'your', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now',
  'only', 'come', 'its', 'over', 'also', 'most', 'people', 'mistake', 'found', 'most',
  'if', 'in', 'on', 'at', 'to', 'of', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'a', 'an', 'as', 'by', 'or', 'it', 'do', 'does', 'did',
]);

export function getResolutionDimensions(
  aspect: AspectRatioPreset,
  resolution: '720p' | '1080p' = '1080p',
  previewScaled = false
): { width: number; height: number } {
  const factor = previewScaled ? 0.5 : resolution === '720p' ? 0.6667 : 1;
  let w = 1080;
  let h = 1920;
  if (aspect === '16:9') {
    w = 1920;
    h = 1080;
  } else if (aspect === '1:1') {
    w = 1080;
    h = 1080;
  } else if (aspect === '4:5') {
    w = 1080;
    h = 1350;
  }
  return {
    width: Math.max(256, Math.round((w * factor) / 2) * 2),
    height: Math.max(256, Math.round((h * factor) / 2) * 2),
  };
}

export function extractKeywordsFromSentence(sentence: string, fallbackSubject = ''): string {
  const words = sentence
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  const picked = words.slice(0, 3);
  if (picked.length > 0) return picked.join(' ');
  const subjWords = fallbackSubject
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return subjWords.slice(0, 3).join(' ') || 'cinematic motion abstract';
}

export function pickHighlightedWord(sentence: string): string {
  const words = sentence
    .replace(/[^a-zA-Z0-9\s'-]/g, '')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w.toLowerCase()));
  if (words.length === 0) {
    const any = sentence.split(/\s+/).filter(Boolean);
    return (any[Math.floor(any.length / 2)] || '').toUpperCase();
  }
  return words.sort((a, b) => b.length - a.length)[0].toUpperCase();
}

const SINGLE_TRANSITIONS: Exclude<VideoTransitionMode, 'Shuffle'>[] = [
  'FadeIn',
  'FadeOut',
  'SlideIn',
  'SlideOut',
  'ZoomIn',
  'ZoomOut',
];

export function splitScriptIntoScenes(
  script: string,
  config: Pick<AutoShortsConfig, 'videoSubject' | 'videoClipDuration' | 'videoConcatMode' | 'videoTransitionMode' | 'voiceRate'>,
  mediaPool: MediaAssetItem[] = [],
  variantSeed = 0
): AutoShortScene[] {
  const rawLines = script
    .split(/\n+|(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);

  const lines = rawLines.length > 0 ? rawLines : [config.videoSubject || 'Visual narration clip'];

  return lines.map((line, index) => {
    const wordCount = line.split(/\s+/).filter(Boolean).length;
    const speechSeconds = wordCount / (2.4 * Math.max(0.6, config.voiceRate || 1));
    const clampedDuration = Number(
      Math.max(2.2, Math.min(config.videoClipDuration * 1.6, Math.max(speechSeconds, config.videoClipDuration * 0.85))).toFixed(1)
    );

    const searchTerm = extractKeywordsFromSentence(line, config.videoSubject);

    let chosenMedia: MediaAssetItem | undefined;
    if (mediaPool.length > 0) {
      if (config.videoConcatMode === 'random') {
        const poolIdx = (index * 3 + variantSeed * 2 + searchTerm.length) % mediaPool.length;
        chosenMedia = mediaPool[poolIdx];
      } else {
        chosenMedia = mediaPool[index % mediaPool.length];
      }
    }

    const transition: Exclude<VideoTransitionMode, 'Shuffle'> =
      config.videoTransitionMode === 'Shuffle'
        ? SINGLE_TRANSITIONS[(index + variantSeed) % SINGLE_TRANSITIONS.length]
        : config.videoTransitionMode;

    return {
      id: `scene-${variantSeed}-${index + 1}-${Date.now().toString(36).slice(-4)}`,
      order: index + 1,
      text: line,
      searchTerm,
      mediaUrl: chosenMedia?.url || chosenMedia?.previewUrl || '',
      mediaType: chosenMedia?.type === 'video' ? 'video' : chosenMedia?.url ? 'image' : 'procedural',
      mediaProvider: chosenMedia?.provider || 'procedural',
      durationSeconds: clampedDuration,
      transition,
      accentHex: chosenMedia?.accentHex || PALETTE_CYCLE[(index + variantSeed) % PALETTE_CYCLE.length],
      highlightedWord: pickHighlightedWord(line),
    };
  });
}

export function buildSubtitlesFromScenes(scenes: AutoShortScene[]): SubtitleCue[] {
  let cursor = 0;
  return scenes.map((scene, idx) => {
    const startSec = Number(cursor.toFixed(3));
    const endSec = Number((cursor + scene.durationSeconds).toFixed(3));
    const rawWords = scene.text.split(/\s+/).filter(Boolean);
    const totalChars = rawWords.reduce((sum, w) => sum + Math.max(2, w.length), 0) || 1;
    let wCursor = startSec;
    const span = endSec - startSec;
    const words: SubtitleWordTiming[] = rawWords.map((w) => {
      const weight = Math.max(2, w.length) / totalChars;
      const wStart = wCursor;
      const wEnd = wCursor + span * weight;
      wCursor = wEnd;
      return {
        word: w,
        startSec: Number(wStart.toFixed(3)),
        endSec: Number(wEnd.toFixed(3)),
      };
    });
    cursor = endSec;
    return {
      id: idx + 1,
      startSec,
      endSec,
      text: scene.text,
      words,
    };
  });
}

export function formatSrtTimestamp(sec: number): string {
  const safe = Math.max(0, sec);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}

export function serializeSubtitlesToSrt(cues: SubtitleCue[]): string {
  return cues
    .map((c) => `${c.id}\n${formatSrtTimestamp(c.startSec)} --> ${formatSrtTimestamp(c.endSec)}\n${c.text}\n`)
    .join('\n');
}

export function parseSrtTimestamp(ts: string): number {
  const match = ts.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!match) return 0;
  return (
    Number(match[1]) * 3600 +
    Number(match[2]) * 60 +
    Number(match[3]) +
    Number(match[4]) / 1000
  );
}

export function parseSrtToCues(srtText: string): SubtitleCue[] {
  const blocks = srtText.trim().split(/\r?\n\r?\n+/);
  const cues: SubtitleCue[] = [];
  blocks.forEach((blk, idx) => {
    const lines = blk.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return;
    const timingLineIdx = lines[0].includes('-->') ? 0 : 1;
    const timingLine = lines[timingLineIdx];
    if (!timingLine || !timingLine.includes('-->')) return;
    const [a, b] = timingLine.split('-->');
    const startSec = parseSrtTimestamp(a);
    const endSec = Math.max(startSec + 0.3, parseSrtTimestamp(b));
    const text = lines.slice(timingLineIdx + 1).join(' ');
    const rawWords = text.split(/\s+/).filter(Boolean);
    const span = (endSec - startSec) / Math.max(1, rawWords.length);
    const words = rawWords.map((w, wi) => ({
      word: w,
      startSec: Number((startSec + wi * span).toFixed(3)),
      endSec: Number((startSec + (wi + 1) * span).toFixed(3)),
    }));
    cues.push({ id: idx + 1, startSec, endSec, text, words });
  });
  return cues;
}

/**
 * Generates deterministic script locally if API key quota is unavailable so the pipeline always completes cleanly.
 */
export function buildDeterministicFallbackScript(subject: string, language = 'en-US', durationSec = 30): string {
  const cleanSubject = (subject || 'Creative Productivity').trim();
  const count = durationSec >= 90 ? 7 : durationSec >= 55 ? 5 : 4;
  const templates = [
    `Wait until you see what researchers uncovered about ${cleanSubject}.`,
    `Most creators overlook the foundational pattern driving ${cleanSubject} results.`,
    `When broken into tight focused intervals, small repeatable shifts compound rapidly.`,
    `Tracking every milestone visually keeps momentum high without burning cognitive energy.`,
    `Notice how aligning clear audio pacing with crisp visuals boosts viewer retention dramatically.`,
    `The key difference comes down to deliberate timing and consistent structure across each frame.`,
    `Save this breakdown and apply step one on your very next project today.`,
  ];
  return templates.slice(0, count).join('\n') + (language !== 'en-US' ? `\n[${language}]` : '');
}

/**
 * Encodes Float32Array PCM samples to a standard RIFF 16-bit WAV Uint8Array.
 */
export function encodeWavPcm16(samples: Float32Array, sampleRate = 24000): Uint8Array {
  const numChannels = 1;
  const bytesPerSample = 2;
  const dataByteLength = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true); // Bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }
  return new Uint8Array(buffer);
}

/**
 * Synthesizes a complete Master Audio Mix (BGM preset + auto-ducking -18dB during speech windows + subtle cut SFX + optional uploaded/Gemini voice buffer) into WAV bytes.
 */
export function synthesizeMasterMixWav(
  totalDurationSec: number,
  cues: SubtitleCue[],
  config: AutoShortsConfig,
  voiceSamples?: Float32Array,
  voiceSampleRate = 24000,
  customBgmSamples?: Float32Array
): { wavBytes: Uint8Array; base64: string; sampleRate: number } {
  const sampleRate = 24000;
  const length = Math.max(sampleRate, Math.floor(totalDurationSec * sampleRate));
  const out = new Float32Array(length);

  const preset = BGM_PRESET_TRACKS.find((b) => b.id === config.bgmPresetId) || BGM_PRESET_TRACKS[0];
  const duckLinear = Math.pow(10, (config.autoDuckingDb || -18) / 20);
  const bgmBaseGain = config.bgmMode === 'none' ? 0 : Math.max(0, Math.min(1, config.bgmVolume));
  const beatSec = 60 / preset.bpm;

  // Build quick speech mask lookup per sample block (50ms blocks for fast smooth envelope)
  const blockSize = Math.floor(sampleRate * 0.05);
  const blockCount = Math.ceil(length / blockSize);
  const blockGain = new Float32Array(blockCount);

  for (let b = 0; b < blockCount; b++) {
    const tSec = (b * blockSize) / sampleRate;
    const isSpeaking = cues.some((c) => tSec >= c.startSec && tSec <= c.endSec);
    blockGain[b] = isSpeaking ? bgmBaseGain * duckLinear : bgmBaseGain;
  }

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const bIdx = Math.min(blockCount - 1, Math.floor(i / blockSize));
    const gain = blockGain[bIdx];

    let bgmSample = 0;
    if (bgmBaseGain > 0) {
      if (config.bgmMode === 'custom' && customBgmSamples && customBgmSamples.length > 0) {
        bgmSample = customBgmSamples[i % customBgmSamples.length];
      } else {
        const stepIdx = Math.floor(t / (beatSec * 0.5)) % preset.scaleIntervals.length;
        const interval = preset.scaleIntervals[stepIdx];
        const freq = preset.rootHz * Math.pow(2, interval / 12);
        const beatPhase = (t % beatSec) / beatSec;
        const kickEnv = Math.exp(-beatPhase * 8);
        const kickFreq = 52 + 80 * Math.exp(-beatPhase * 22);
        const kick = Math.sin(2 * Math.PI * kickFreq * t) * kickEnv * 0.45;
        const pad =
          (Math.sin(2 * Math.PI * freq * t) * 0.3 +
            Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.15) *
          (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.5 * t));
        bgmSample = (kick + pad) * 0.7;
      }
    }

    let voiceSample = 0;
    if (voiceSamples && voiceSamples.length > 0) {
      const mappedIdx = Math.floor((t * voiceSampleRate));
      if (mappedIdx < voiceSamples.length) {
        voiceSample = voiceSamples[mappedIdx] * (config.voiceVolume / 100);
      }
    }

    // Subtle soft transition marker pulse on scene cuts
    let sfxSample = 0;
    if (config.includeTransitionSfx) {
      for (let c = 0; c < cues.length; c++) {
        const dt = t - cues[c].startSec;
        if (dt >= 0 && dt < 0.08) {
          sfxSample = Math.sin(2 * Math.PI * (340 + dt * 1800) * dt) * Math.exp(-dt * 42) * 0.14;
          break;
        }
      }
    }

    out[i] = Math.tanh(bgmSample * gain + voiceSample + sfxSample);
  }

  const wavBytes = encodeWavPcm16(out, sampleRate);
  // Chunked base64 encode without call-stack blowup
  let bin = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < wavBytes.length; i += chunkSize) {
    bin += String.fromCharCode(...wavBytes.subarray(i, i + chunkSize));
  }
  const base64 = typeof btoa !== 'undefined' ? btoa(bin) : Buffer.from(wavBytes).toString('base64');
  return { wavBytes, base64, sampleRate };
}

/**
 * Draws a single deterministic composited frame (media backdrop + transition motion + vignette + kinetic subtitle overlay).
 */
export function drawAutoShortFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: AutoShortScene,
  loadedImage: HTMLImageElement | HTMLVideoElement | null,
  elapsedSec: number,
  sceneLocalSec: number,
  subtitleCue: SubtitleCue | null,
  config: AutoShortsConfig
): void {
  const dur = Math.max(0.5, scene.durationSeconds);
  const progress = Math.max(0, Math.min(1, sceneLocalSec / dur));

  // Clear stage
  ctx.fillStyle = '#07090f';
  ctx.fillRect(0, 0, width, height);

  ctx.save();

  // Compute transition camera transform
  let scale = 1.04;
  let tx = 0;
  let ty = 0;
  let alpha = 1;

  switch (scene.transition) {
    case 'ZoomIn':
      scale = 1.0 + progress * 0.14;
      break;
    case 'ZoomOut':
      scale = 1.15 - progress * 0.13;
      break;
    case 'SlideIn':
      tx = Math.max(0, 1 - Math.min(1, progress * 3.5)) * width * 0.12;
      break;
    case 'SlideOut':
      tx = progress > 0.72 ? -((progress - 0.72) / 0.28) * width * 0.12 : 0;
      break;
    case 'FadeIn':
      alpha = Math.min(1, progress * 4);
      scale = 1.0 + progress * 0.05;
      break;
    case 'FadeOut':
      alpha = progress > 0.75 ? Math.max(0, (1 - progress) * 4) : 1;
      scale = 1.02 + progress * 0.04;
      break;
    default:
      scale = 1.0 + progress * 0.03;
      break;
  }

  ctx.globalAlpha = alpha;
  ctx.translate(width / 2 + tx, height / 2 + ty);
  ctx.scale(scale, scale);

  // Draw real fetched/uploaded media cover-fitted if available, otherwise procedural studio scene
  const imgW =
    loadedImage && 'naturalWidth' in loadedImage
      ? loadedImage.naturalWidth
      : loadedImage && 'videoWidth' in loadedImage
      ? loadedImage.videoWidth
      : 0;
  const imgH =
    loadedImage && 'naturalHeight' in loadedImage
      ? loadedImage.naturalHeight
      : loadedImage && 'videoHeight' in loadedImage
      ? loadedImage.videoHeight
      : 0;

  if (loadedImage && imgW > 0 && imgH > 0) {
    const coverScale = Math.max(width / imgW, height / imgH);
    const drawW = imgW * coverScale;
    const drawH = imgH * coverScale;
    ctx.drawImage(loadedImage, -drawW / 2, -drawH / 2, drawW, drawH);
  } else {
    // Rich deterministic procedural motion canvas tailored to scene palette & searchTerm
    const grad = ctx.createRadialGradient(
      Math.sin(elapsedSec * 0.6) * width * 0.25,
      Math.cos(elapsedSec * 0.45) * height * 0.22,
      width * 0.08,
      0,
      0,
      Math.max(width, height) * 0.85
    );
    grad.addColorStop(0, scene.accentHex + '66');
    grad.addColorStop(0.45, '#0f172a');
    grad.addColorStop(1, '#04060b');
    ctx.fillStyle = grad;
    ctx.fillRect(-width / 2, -height / 2, width, height);

    // Subtle geometric perspective grid & floating bokeh rings
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = Math.max(1, width * 0.0015);
    const gridStep = Math.round(width / 10);
    const panOffset = (elapsedSec * 24) % gridStep;
    for (let x = -width / 2; x <= width / 2; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x + panOffset, -height / 2);
      ctx.lineTo(x + panOffset, height / 2);
      ctx.stroke();
    }
    for (let y = -height / 2; y <= height / 2; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(-width / 2, y + panOffset * 0.5);
      ctx.lineTo(width / 2, y + panOffset * 0.5);
      ctx.stroke();
    }

    // Topic visual badge watermark in backdrop
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.font = `700 ${Math.round(width * 0.04)}px "${config.fontName}", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(scene.searchTerm.toUpperCase(), 0, -height * 0.26);
  }

  ctx.restore();

  // Contrast gradient scrim so captions read cleanly over bright footage
  const scrim = ctx.createLinearGradient(0, 0, 0, height);
  scrim.addColorStop(0, 'rgba(0,0,0,0.42)');
  scrim.addColorStop(0.45, 'rgba(0,0,0,0.12)');
  scrim.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width, height);

  // Burned-in Kinetic Subtitles
  if (config.subtitleEnabled && subtitleCue && subtitleCue.words.length > 0) {
    const scaleRatio = width / 1080;
    const pxFontSize = Math.max(18, Math.round(config.fontSize * scaleRatio));
    const lineHeight = pxFontSize * 1.32;
    const maxLineW = width * 0.86;

    ctx.font = `900 ${pxFontSize}px "${config.fontName}", system-ui, sans-serif`;
    ctx.textBaseline = 'middle';

    // Word-wrap into 2-4 word kinetic lines (shorts standard)
    const lines: SubtitleWordTiming[][] = [];
    let currentLine: SubtitleWordTiming[] = [];
    let currentLineW = 0;
    const spaceW = ctx.measureText(' ').width;

    subtitleCue.words.forEach((wt) => {
      const displayWord = wt.word;
      const wWidth = ctx.measureText(displayWord).width;
      if (currentLine.length > 0 && (currentLineW + spaceW + wWidth > maxLineW || currentLine.length >= 4)) {
        lines.push(currentLine);
        currentLine = [wt];
        currentLineW = wWidth;
      } else {
        currentLine.push(wt);
        currentLineW += (currentLine.length > 1 ? spaceW : 0) + wWidth;
      }
    });
    if (currentLine.length > 0) lines.push(currentLine);

    const anchorY =
      config.subtitlePosition === 'top'
        ? height * 0.18
        : config.subtitlePosition === 'center'
        ? height * 0.5
        : config.subtitlePosition === 'custom'
        ? height * (Math.max(12, Math.min(90, config.customPositionPct)) / 100)
        : height * 0.80;

    const totalBlockH = lines.length * lineHeight;
    let startY = anchorY - totalBlockH / 2 + lineHeight / 2;

    if (config.subtitleAnimation === 'classic_box') {
      ctx.fillStyle = 'rgba(0,0,0,0.78)';
      const padX = Math.round(28 * scaleRatio);
      const padY = Math.round(16 * scaleRatio);
      ctx.beginPath();
      ctx.roundRect(width * 0.06, anchorY - totalBlockH / 2 - padY, width * 0.88, totalBlockH + padY * 2, 12 * scaleRatio);
      ctx.fill();
      void padX;
    }

    lines.forEach((lineWords) => {
      // Measure full line to center horizontally while coloring individual active word
      const fullLineStr = lineWords.map((w) => w.word).join(' ');
      const fullW = ctx.measureText(fullLineStr).width;
      let cursorX = width / 2 - fullW / 2;

      lineWords.forEach((wt) => {
        const isCurrentWord = elapsedSec >= wt.startSec && elapsedSec <= wt.endSec;
        const isPassed = elapsedSec > wt.endSec;
        const showWord =
          config.subtitleAnimation === 'typewriter' ? elapsedSec >= wt.startSec : true;

        const wWidth = ctx.measureText(wt.word).width;
        if (showWord) {
          ctx.save();
          const cx = cursorX + wWidth / 2;
          const cy = startY;
          ctx.translate(cx, cy);
          if (isCurrentWord && (config.subtitleAnimation === 'pop_bounce' || config.subtitleAnimation === 'karaoke_glow')) {
            ctx.scale(1.12, 1.12);
          }

          ctx.textAlign = 'center';
          ctx.lineJoin = 'round';
          if (config.strokeWidth > 0) {
            ctx.strokeStyle = config.strokeColor;
            ctx.lineWidth = Math.max(1, config.strokeWidth * 2 * scaleRatio);
            ctx.strokeText(wt.word, 0, 0);
          }

          if (isCurrentWord && config.subtitleAnimation === 'karaoke_glow') {
            ctx.shadowColor = config.highlightColor;
            ctx.shadowBlur = 16 * scaleRatio;
            ctx.fillStyle = config.highlightColor;
          } else if (isCurrentWord || (config.subtitleAnimation === 'karaoke_glow' && isPassed)) {
            ctx.fillStyle = isCurrentWord ? config.highlightColor : config.textForeColor;
          } else {
            ctx.fillStyle = config.textForeColor;
          }

          ctx.fillText(wt.word, 0, 0);
          ctx.restore();
        }
        cursorX += wWidth + spaceW;
      });
      startY += lineHeight;
    });
  }
}

/**
 * Generates an authentic TOML config mirroring standard desktop/CLI runner configs under TrueArtAvatar branding.
 */
export function generateAutoShortsToml(config: AutoShortsConfig, scenes: AutoShortScene[]): string {
  const pexelsList = config.pexelsApiKeysRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((k) => `"${k}"`)
    .join(', ');
  const pixabayList = config.pixabayApiKeysRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((k) => `"${k}"`)
    .join(', ');

  return `# TrueArtAvatar AutoShorts Factory Configuration
[app]
video_subject = "${config.videoSubject.replace(/"/g, '\\"')}"
video_language = "${config.videoLanguage}"
video_aspect = "${config.videoAspect}"
video_resolution = "${config.videoResolution}"
video_concat_mode = "${config.videoConcatMode}"
video_transition_mode = "${config.videoTransitionMode}"
video_clip_duration = ${config.videoClipDuration}
video_count = ${config.videoCount}
n_threads = ${config.nThreads}

[material]
source = "${config.materialSource}"
pexels_api_keys = [${pexelsList}]
pixabay_api_keys = [${pixabayList}]
video_terms = [${scenes.map((s) => `"${s.searchTerm.replace(/"/g, '\\"')}"`).join(', ')}]

[voice]
tts_provider = "${config.ttsProvider}"
voice_name = "${config.voiceName}"
voice_rate = ${config.voiceRate}
voice_pitch = ${config.voicePitch}
voice_volume = ${config.voiceVolume / 100}

[bgm]
bgm_type = "${config.bgmMode}"
bgm_preset = "${config.bgmPresetId}"
bgm_volume = ${config.bgmVolume}
auto_ducking_db = ${config.autoDuckingDb}
transition_sfx = ${config.includeTransitionSfx}

[subtitle]
subtitle_enabled = ${config.subtitleEnabled}
subtitle_provider = "${config.subtitleProvider}"
subtitle_animation = "${config.subtitleAnimation}"
subtitle_position = "${config.subtitlePosition}"
custom_position_pct = ${config.customPositionPct}
font_name = "${config.fontName}"
font_size = ${config.fontSize}
text_fore_color = "${config.textForeColor}"
highlight_color = "${config.highlightColor}"
stroke_color = "${config.strokeColor}"
stroke_width = ${config.strokeWidth}
`;
}
