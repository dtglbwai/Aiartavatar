// TrueAvatarM (Loomtune counterpart) — AI Track Mastering, EQ Balancing, LOUDNESS Normalization & YouTube Playlist Compilation Engine

export type MasteringProfile = 'youtube_loudness' | 'warm_vinyl' | 'podcast_broadcast' | 'club_bass' | 'clean_acoustic';

export interface TrackItem {
  id: string;
  name: string;
  durationSec: number;
  fileSizeKb: number;
  audioBuffer?: AudioBuffer;
  blobUrl?: string;
  status: 'ready' | 'mastering' | 'mastered' | 'error';
  eqLow: number; // -12 to +12 dB
  eqMid: number;
  eqHigh: number;
  limiterCeilingDb: number; // -1.0 to 0 dB
  targetLufs: number; // e.g. -14.0 for YouTube
}

export interface PlaylistCompilation {
  title: string;
  artist: string;
  crossfadeSec: number;
  totalDurationSec: number;
  chapters: { title: string; startTimeSec: number; startTimeFormatted: string }[];
}

export const SAMPLE_AI_TRACKS: { name: string; durationSec: number; genre: string; url?: string }[] = [
  { name: 'Suno Synthwave Voyage (Master 1)', durationSec: 194, genre: 'Synthwave' },
  { name: 'Udio Lofi Chillhop Anthem', durationSec: 168, genre: 'Lofi HipHop' },
  { name: 'Acoustic Guitar AI Ballad', durationSec: 215, genre: 'Acoustic' },
  { name: 'Cyberpunk Electro Groove', durationSec: 182, genre: 'Electronic' },
];

export const PRESET_MASTERING_PROFILES: Record<MasteringProfile, { name: string; eqLow: number; eqMid: number; eqHigh: number; ceiling: number; targetLufs: number; desc: string }> = {
  youtube_loudness: {
    name: 'YouTube Standard (-14 LUFS)',
    eqLow: 2.5,
    eqMid: -0.8,
    eqHigh: 3.2,
    ceiling: -1.0,
    targetLufs: -14.0,
    desc: 'Optimized for YouTube streaming loudness norms without digital clipping or inter-sample peaks.',
  },
  warm_vinyl: {
    name: 'Warm Analog Vintage',
    eqLow: 4.5,
    eqMid: 1.2,
    eqHigh: -1.5,
    ceiling: -1.5,
    targetLufs: -16.0,
    desc: 'Rolled-off digital harshness, boosted low-mid warmth reminiscent of classic vinyl master tapes.',
  },
  podcast_broadcast: {
    name: 'Podcast & Vocal Broadcast',
    eqLow: -1.0,
    eqMid: 3.5,
    eqHigh: 4.0,
    ceiling: -1.0,
    targetLufs: -16.0,
    desc: 'Speech clarity enhancement, high-pass rumble filter, and aggressive transparent vocal compression.',
  },
  club_bass: {
    name: 'Club Bass & EDM Heavy',
    eqLow: 6.0,
    eqMid: -2.0,
    eqHigh: 4.5,
    ceiling: -0.3,
    targetLufs: -10.0,
    desc: 'Maximum low-end sub-bass impact and crisp high-frequency crispness for club sound systems.',
  },
  clean_acoustic: {
    name: 'Clean Transparent Master',
    eqLow: 0.5,
    eqMid: 0.0,
    eqHigh: 1.5,
    ceiling: -1.0,
    targetLufs: -15.0,
    desc: 'Minimal coloration, preserves original acoustic dynamics and transient fidelity.',
  },
};

export function formatTimeSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export async function processTrackMasteringOffline(
  audioBuffer: AudioBuffer,
  track: TrackItem
): Promise<AudioBuffer> {
  const offline = new OfflineAudioContext(
    audioBuffer.numberOfChannels,
    audioBuffer.length,
    audioBuffer.sampleRate
  );

  const source = offline.createBufferSource();
  source.buffer = audioBuffer;

  // 1. Highpass rumble filter
  const hp = offline.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 35;

  // 2. Lowshelf EQ
  const low = offline.createBiquadFilter();
  low.type = 'lowshelf';
  low.frequency.value = 110;
  low.gain.value = track.eqLow;

  // 3. Mid peaking EQ
  const mid = offline.createBiquadFilter();
  mid.type = 'peaking';
  mid.frequency.value = 2500;
  mid.gain.value = track.eqMid;

  // 4. Highshelf EQ / Air
  const high = offline.createBiquadFilter();
  high.type = 'highshelf';
  high.frequency.value = 9000;
  high.gain.value = track.eqHigh;

  // 5. Transparent Mastering Compressor
  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 3.2;
  comp.attack.value = 0.012;
  comp.release.value = 0.16;

  // 6. Peak Brickwall Limiter
  const limiter = offline.createDynamicsCompressor();
  limiter.threshold.value = track.limiterCeilingDb;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.001;
  limiter.release.value = 0.05;

  source.connect(hp);
  hp.connect(low);
  low.connect(mid);
  mid.connect(high);
  high.connect(comp);
  comp.connect(limiter);
  limiter.connect(offline.destination);

  source.start(0);
  return await offline.startRendering();
}

export function generatePlaylistChapters(tracks: TrackItem[], crossfadeSec: number = 3): PlaylistCompilation {
  let currentTime = 0;
  const chapters: { title: string; startTimeSec: number; startTimeFormatted: string }[] = [];

  tracks.forEach((t, idx) => {
    const startTimeSec = Math.max(0, currentTime - (idx === 0 ? 0 : crossfadeSec));
    chapters.push({
      title: t.name.replace(/\.[^/.]+$/, ''),
      startTimeSec,
      startTimeFormatted: formatTimeSeconds(startTimeSec),
    });
    currentTime += t.durationSec - (idx === tracks.length - 1 ? 0 : crossfadeSec);
  });

  return {
    title: 'AI Music Mastered Compilation Mix',
    artist: 'TrueAvatarM Studio',
    crossfadeSec,
    totalDurationSec: currentTime,
    chapters,
  };
}
