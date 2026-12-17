export type BroadcastOrientation = 'horizontal_16_9' | 'vertical_9_16';

export type MultiViewLayout =
  | 'single'
  | 'pip'
  | 'side_by_side'
  | 'split_1_2'
  | 'triple'
  | 'quad';

export type TransitionType = 'cut' | 'fade' | 'wipe_left' | 'slide';

export type InputSourceKind = 'hdmi' | 'usb' | 'ndi' | 'media' | 'guest' | 'live_cam' | 'live_screen';

export interface PtzState {
  pan: number; // -1..1
  tilt: number; // -1..1
  zoom: number; // 1..4
  focusMode: 'auto' | 'manual';
  presets: { id: number; label: string; pan: number; tilt: number; zoom: number }[];
}

export interface ChromaKeyConfig {
  enabled: boolean;
  keyColor: string;
  similarity: number; // 0..100
  smoothness: number; // 0..100
  spillReduction: number; // 0..100
  bgPreset: 'studio_desk' | 'tech_stage' | 'sports_arena' | 'midnight_grid';
}

export interface VideoInputSource {
  id: string;
  label: string;
  shortTag: string;
  kind: InputSourceKind;
  resolution: string;
  fps: number;
  accentHex: string;
  sceneTheme: 'anchor_desk' | 'tight_speaker' | 'overhead_cad' | 'slides_deck' | 'sports_court' | 'guest_remote' | 'live_stream';
  ptz?: PtzState;
  chromaKey: ChromaKeyConfig;
  mediaElement?: HTMLVideoElement | null;
}

export interface AudioChannel {
  id: string;
  label: string;
  linkedSourceId?: string;
  gainDb: number; // -40 to +12
  muted: boolean;
  afv: boolean; // Audio-Follows-Video
  peakLevel: number; // 0..1
}

export interface LowerThirdOverlay {
  enabled: boolean;
  title: string;
  subtitle: string;
  accentHex: string;
}

export interface CountdownOverlay {
  enabled: boolean;
  remainingSec: number;
  running: boolean;
  label: string;
}

export interface TickerOverlay {
  enabled: boolean;
  text: string;
  speed: number;
}

export interface ScoreboardOverlay {
  enabled: boolean;
  sport: 'Basketball' | 'Soccer' | 'Tennis' | 'Esports';
  homeName: string;
  homeScore: number;
  homeColor: string;
  awayName: string;
  awayScore: number;
  awayColor: string;
  periodLabel: string;
  clockSec: number;
  clockRunning: boolean;
}

export interface PinnedCommentOverlay {
  enabled: boolean;
  author: string;
  platform: 'YouTube' | 'Twitch' | 'Instagram' | 'Custom';
  message: string;
}

export interface StreamDestination {
  id: string;
  platform: string;
  protocol: 'RTMP' | 'RTMPS' | 'SRT';
  ingestUrl: string;
  streamKey: string;
  enabled: boolean;
  status: 'standby' | 'live' | 'reconnecting';
  bitrateKbps: number;
}

export interface BondingLink {
  id: string;
  name: string;
  interfaceType: 'LTE_SIM' | 'USB_MODEM' | 'WIFI_6' | 'ETHERNET';
  enabled: boolean;
  connected: boolean;
  upMbps: number;
  latencyMs: number;
  lossPct: number;
}

export const INITIAL_VIDEO_SOURCES: VideoInputSource[] = [
  {
    id: 'hdmi-1',
    label: 'HDMI 1 · Main Studio Cam A',
    shortTag: 'CAM 1',
    kind: 'hdmi',
    resolution: '4K30',
    fps: 30,
    accentHex: '#3b82f6',
    sceneTheme: 'anchor_desk',
    chromaKey: {
      enabled: false,
      keyColor: '#00b140',
      similarity: 42,
      smoothness: 18,
      spillReduction: 35,
      bgPreset: 'studio_desk',
    },
  },
  {
    id: 'hdmi-2',
    label: 'HDMI 2 · Close-Up Cam B',
    shortTag: 'CAM 2',
    kind: 'hdmi',
    resolution: '1080p60',
    fps: 60,
    accentHex: '#10b981',
    sceneTheme: 'tight_speaker',
    chromaKey: {
      enabled: false,
      keyColor: '#00b140',
      similarity: 42,
      smoothness: 18,
      spillReduction: 35,
      bgPreset: 'tech_stage',
    },
  },
  {
    id: 'hdmi-3',
    label: 'HDMI 3 · Sports / Wide Angle',
    shortTag: 'CAM 3',
    kind: 'hdmi',
    resolution: '1080p60',
    fps: 60,
    accentHex: '#f59e0b',
    sceneTheme: 'sports_court',
    chromaKey: {
      enabled: false,
      keyColor: '#00b140',
      similarity: 40,
      smoothness: 15,
      spillReduction: 30,
      bgPreset: 'sports_arena',
    },
  },
  {
    id: 'usb-1',
    label: 'USB-C · Keynote / Deck Feed',
    shortTag: 'USB DECK',
    kind: 'usb',
    resolution: '1080p60',
    fps: 60,
    accentHex: '#8b5cf6',
    sceneTheme: 'slides_deck',
    chromaKey: {
      enabled: false,
      keyColor: '#00b140',
      similarity: 40,
      smoothness: 15,
      spillReduction: 30,
      bgPreset: 'midnight_grid',
    },
  },
  {
    id: 'ndi-1',
    label: 'NDI|HX3 · Motorized PTZ A',
    shortTag: 'NDI PTZ 1',
    kind: 'ndi',
    resolution: '1080p60',
    fps: 60,
    accentHex: '#06b6d4',
    sceneTheme: 'overhead_cad',
    ptz: {
      pan: 0,
      tilt: 0,
      zoom: 1.0,
      focusMode: 'auto',
      presets: [
        { id: 1, label: 'Wide Master', pan: 0, tilt: 0, zoom: 1.0 },
        { id: 2, label: 'Podium Left', pan: -0.45, tilt: 0.1, zoom: 1.8 },
        { id: 3, label: 'Stage Center', pan: 0, tilt: 0.05, zoom: 2.2 },
        { id: 4, label: 'Demo Table', pan: 0.5, tilt: -0.25, zoom: 2.4 },
      ],
    },
    chromaKey: {
      enabled: false,
      keyColor: '#00b140',
      similarity: 40,
      smoothness: 15,
      spillReduction: 30,
      bgPreset: 'tech_stage',
    },
  },
  {
    id: 'guest-1',
    label: 'Remote Guest · WebRTC Link',
    shortTag: 'GUEST 1',
    kind: 'guest',
    resolution: '1080p30',
    fps: 30,
    accentHex: '#ec4899',
    sceneTheme: 'guest_remote',
    chromaKey: {
      enabled: false,
      keyColor: '#00b140',
      similarity: 40,
      smoothness: 15,
      spillReduction: 30,
      bgPreset: 'studio_desk',
    },
  },
];

export const INITIAL_AUDIO_CHANNELS: AudioChannel[] = [
  { id: 'aud-mic', label: 'Mic In (3.5mm)', gainDb: 0, muted: false, afv: false, peakLevel: 0.42 },
  { id: 'aud-line', label: 'Line In (Stereo)', gainDb: -6, muted: false, afv: false, peakLevel: 0.28 },
  { id: 'aud-hdmi1', label: 'HDMI 1 Audio', linkedSourceId: 'hdmi-1', gainDb: -3, muted: false, afv: true, peakLevel: 0.35 },
  { id: 'aud-hdmi2', label: 'HDMI 2 Audio', linkedSourceId: 'hdmi-2', gainDb: -4, muted: true, afv: true, peakLevel: 0.18 },
  { id: 'aud-usb', label: 'USB-C Media', linkedSourceId: 'usb-1', gainDb: -8, muted: true, afv: true, peakLevel: 0.22 },
  { id: 'aud-ndi', label: 'NDI|HX3 Audio', linkedSourceId: 'ndi-1', gainDb: -6, muted: true, afv: true, peakLevel: 0.15 },
];

export const INITIAL_DESTINATIONS: StreamDestination[] = [
  {
    id: 'dest-yt',
    platform: 'YouTube Live (4K / 1080p)',
    protocol: 'RTMPS',
    ingestUrl: 'rtmps://a.rtmp.youtube.com/live2',
    streamKey: 'tvs-yt-9482-live-key',
    enabled: true,
    status: 'standby',
    bitrateKbps: 8500,
  },
  {
    id: 'dest-twitch',
    platform: 'Twitch Broadcast',
    protocol: 'RTMPS',
    ingestUrl: 'rtmps://live.twitch.tv/app',
    streamKey: 'tvs-tw-4410-stream',
    enabled: true,
    status: 'standby',
    bitrateKbps: 6000,
  },
  {
    id: 'dest-ig-vert',
    platform: 'Vertical Reels / Shorts Feed',
    protocol: 'RTMPS',
    ingestUrl: 'rtmps://live-upload.social.net/rtmp/',
    streamKey: 'tvs-vert-916-feed',
    enabled: false,
    status: 'standby',
    bitrateKbps: 4500,
  },
  {
    id: 'dest-srt',
    platform: 'Studio Remote SRT Contribution',
    protocol: 'SRT',
    ingestUrl: 'srt://studio-ingest.trueartavatartvs.net:9000',
    streamKey: 'latency=120ms',
    enabled: false,
    status: 'standby',
    bitrateKbps: 12000,
  },
];

export const INITIAL_BONDING_LINKS: BondingLink[] = [
  { id: 'eth', name: 'Gigabit Ethernet (RJ45)', interfaceType: 'ETHERNET', enabled: true, connected: true, upMbps: 42.5, latencyMs: 11, lossPct: 0.0 },
  { id: 'wifi6', name: 'Wi-Fi 6 Dual-Band', interfaceType: 'WIFI_6', enabled: true, connected: true, upMbps: 24.8, latencyMs: 22, lossPct: 0.1 },
  { id: 'lte-sim', name: 'Built-in 4G/5G SIM', interfaceType: 'LTE_SIM', enabled: true, connected: true, upMbps: 14.2, latencyMs: 38, lossPct: 0.3 },
  { id: 'usb-1', name: 'USB Cellular Modem 1', interfaceType: 'USB_MODEM', enabled: true, connected: true, upMbps: 11.6, latencyMs: 44, lossPct: 0.4 },
  { id: 'usb-2', name: 'USB Cellular Modem 2', interfaceType: 'USB_MODEM', enabled: false, connected: false, upMbps: 0.0, latencyMs: 0, lossPct: 0.0 },
];

/**
 * Draws an individual camera or media source inside a rectangular viewport (x, y, w, h)
 * with live PTZ pan/tilt/zoom transform and optional chroma-key green screen swap.
 */
export function drawSourceFeed(
  ctx: CanvasRenderingContext2D,
  source: VideoInputSource,
  x: number,
  y: number,
  w: number,
  h: number,
  timeSec: number,
  isProgramActive: boolean
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // If live webcam / screen share HTMLVideoElement is active and ready
  if (source.mediaElement && source.mediaElement.readyState >= 2) {
    const vid = source.mediaElement;
    const vAspect = (vid.videoWidth || 16) / (vid.videoHeight || 9);
    const boxAspect = w / h;
    let drawW = w;
    let drawH = h;
    if (vAspect > boxAspect) {
      drawH = h;
      drawW = h * vAspect;
    } else {
      drawW = w;
      drawH = w / vAspect;
    }
    const dx = x + (w - drawW) / 2;
    const dy = y + (h - drawH) / 2;
    ctx.drawImage(vid, dx, dy, drawW, drawH);
    ctx.restore();
    return;
  }

  // Apply PTZ pan/tilt/zoom if defined
  if (source.ptz) {
    const z = source.ptz.zoom;
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.translate(cx - source.ptz.pan * w * 0.25, cy - source.ptz.tilt * h * 0.25);
    ctx.scale(z, z);
    ctx.translate(-cx, -cy);
  }

  // Background fill (replaced when Chroma Key enabled)
  if (source.chromaKey.enabled) {
    const bgMap = {
      studio_desk: ['#0f172a', '#1e293b', '#312e81'],
      tech_stage: ['#090d16', '#0f2942', '#065f46'],
      sports_arena: ['#18181b', '#27272a', '#7c2d12'],
      midnight_grid: ['#030712', '#111827', '#1e1b4b'],
    }[source.chromaKey.bgPreset];

    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, bgMap[0]);
    grad.addColorStop(0.55, bgMap[1]);
    grad.addColorStop(1, bgMap[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Subtle virtual studio light bars
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = Math.max(1, w * 0.003);
    for (let i = 1; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 6) * i, y);
      ctx.lineTo(x + (w / 6) * i, y + h);
      ctx.stroke();
    }
  } else {
    const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
    if (source.sceneTheme === 'anchor_desk') {
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(1, '#1e1b4b');
    } else if (source.sceneTheme === 'tight_speaker') {
      bgGrad.addColorStop(0, '#052e16');
      bgGrad.addColorStop(1, '#064e3b');
    } else if (source.sceneTheme === 'sports_court') {
      bgGrad.addColorStop(0, '#14532d');
      bgGrad.addColorStop(1, '#052e16');
    } else if (source.sceneTheme === 'slides_deck') {
      bgGrad.addColorStop(0, '#090d16');
      bgGrad.addColorStop(1, '#1e293b');
    } else if (source.sceneTheme === 'overhead_cad') {
      bgGrad.addColorStop(0, '#082f49');
      bgGrad.addColorStop(1, '#0f172a');
    } else {
      bgGrad.addColorStop(0, '#1f122b');
      bgGrad.addColorStop(1, '#0f172a');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x, y, w, h);
  }

  // Scene-specific live animated visual elements
  const cx = x + w / 2;
  const cy = y + h / 2;

  if (source.sceneTheme === 'anchor_desk' || source.sceneTheme === 'tight_speaker' || source.sceneTheme === 'guest_remote') {
    const bob = Math.sin(timeSec * 2.1 + (source.sceneTheme === 'tight_speaker' ? 1.5 : 0)) * h * 0.012;
    const scale = source.sceneTheme === 'tight_speaker' ? 1.35 : 1.0;

    // Key rim light glow behind presenter
    const glow = ctx.createRadialGradient(cx, cy, w * 0.05, cx, cy, w * 0.42);
    glow.addColorStop(0, source.chromaKey.enabled ? 'rgba(56,189,248,0.28)' : 'rgba(99,102,241,0.25)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);

    // Presenter shoulders & head silhouette with broadcast lighting
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(cx, cy - h * 0.06 * scale + bob, Math.min(w, h) * 0.11 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = source.sceneTheme === 'guest_remote' ? '#ec4899' : '#334155';
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy + h * 0.24 * scale + bob,
      Math.min(w, h) * 0.23 * scale,
      Math.min(w, h) * 0.22 * scale,
      0,
      Math.PI,
      0
    );
    ctx.fill();

    if (source.sceneTheme === 'anchor_desk') {
      // Studio desk edge
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + w * 0.1, y + h * 0.78, w * 0.8, h * 0.22);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + w * 0.1, y + h * 0.78, w * 0.8, Math.max(2, h * 0.01));
    }
  } else if (source.sceneTheme === 'sports_court') {
    // Live moving players / ball on sports field for Replay testing
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = Math.max(1.5, w * 0.004);
    ctx.strokeRect(x + w * 0.08, y + h * 0.14, w * 0.84, h * 0.72);
    ctx.beginPath();
    ctx.moveTo(cx, y + h * 0.14);
    ctx.lineTo(cx, y + h * 0.86);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w, h) * 0.16, 0, Math.PI * 2);
    ctx.stroke();

    // Animated ball trajectory
    const bx = x + w * (0.5 + 0.34 * Math.sin(timeSec * 1.9));
    const by = y + h * (0.5 + 0.25 * Math.cos(timeSec * 2.7));
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(bx, by, Math.max(5, Math.min(w, h) * 0.032), 0, Math.PI * 2);
    ctx.fill();

    // Players
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(bx - w * 0.08, by + h * 0.05, Math.max(5, Math.min(w, h) * 0.028), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(bx + w * 0.09, by - h * 0.04, Math.max(5, Math.min(w, h) * 0.028), 0, Math.PI * 2);
    ctx.fill();
  } else if (source.sceneTheme === 'slides_deck') {
    // Crisp presentation slide deck simulation
    const padX = w * 0.1;
    const padY = h * 0.14;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + padX, y + padY, w * 0.8, h * 0.72);
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = Math.max(1.5, w * 0.003);
    ctx.strokeRect(x + padX, y + padY, w * 0.8, h * 0.72);

    ctx.fillStyle = '#f8fafc';
    ctx.font = `bold ${Math.max(11, Math.round(h * 0.06))}px sans-serif`;
    ctx.fillText('Q4 LIVE PRODUCTION METRICS', x + padX + w * 0.05, y + padY + h * 0.14);

    // Animated telemetry bar chart on slide
    const barColors = ['#38bdf8', '#818cf8', '#34d399', '#f472b6'];
    for (let i = 0; i < 4; i++) {
      const val = 0.25 + 0.22 * Math.abs(Math.sin(timeSec * 0.8 + i * 0.9));
      const bh = h * 0.35 * val;
      const bw = w * 0.1;
      const bx = x + padX + w * 0.08 + i * w * 0.17;
      const by = y + padY + h * 0.58 - bh;
      ctx.fillStyle = barColors[i];
      ctx.fillRect(bx, by, bw, bh);
    }
  } else if (source.sceneTheme === 'overhead_cad') {
    // NDI PTZ engineering grid / CAD object
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
    ctx.lineWidth = 1;
    for (let gx = x; gx < x + w; gx += Math.max(20, w / 10)) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y; gy < y + h; gy += Math.max(20, h / 8)) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
    // Rotating wireframe target
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(timeSec * 0.45);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = Math.max(2, w * 0.005);
    const box = Math.min(w, h) * 0.28;
    ctx.strokeRect(-box / 2, -box / 2, box, box);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = '#818cf8';
    ctx.strokeRect(-box / 2.3, -box / 2.3, box / 1.15, box / 1.15);
    ctx.restore();
  }

  // Subtle top-left badge showing live input source
  const tagPad = Math.max(6, Math.round(w * 0.015));
  ctx.fillStyle = isProgramActive ? 'rgba(220, 38, 38, 0.85)' : 'rgba(15, 23, 42, 0.8)';
  ctx.fillRect(x + tagPad, y + tagPad, Math.max(64, w * 0.14), Math.max(20, h * 0.055));
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.max(10, Math.round(h * 0.03))}px monospace`;
  ctx.fillText(source.shortTag, x + tagPad + 6, y + tagPad + Math.max(14, h * 0.038));

  ctx.restore();
}

export interface ProgramRenderState {
  orientation: BroadcastOrientation;
  layout: MultiViewLayout;
  primarySource: VideoInputSource;
  secondarySource: VideoInputSource;
  sources: VideoInputSource[];
  lowerThird: LowerThirdOverlay;
  countdown: CountdownOverlay;
  ticker: TickerOverlay;
  scoreboard: ScoreboardOverlay;
  pinnedComment: PinnedCommentOverlay;
  replayActive: boolean;
  replaySpeed: number;
  replayCountdownSec: number;
  logoText: string;
  showWatermark: boolean;
}

export function renderProgramFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: ProgramRenderState,
  timeSec: number
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#030712';
  ctx.fillRect(0, 0, width, height);

  // 1. Render Multi-Cam Layout
  if (state.layout === 'single') {
    drawSourceFeed(ctx, state.primarySource, 0, 0, width, height, timeSec, true);
  } else if (state.layout === 'pip') {
    drawSourceFeed(ctx, state.primarySource, 0, 0, width, height, timeSec, true);
    const pipW = state.orientation === 'horizontal_16_9' ? width * 0.28 : width * 0.36;
    const pipH = state.orientation === 'horizontal_16_9' ? height * 0.28 : height * 0.22;
    const margin = width * 0.03;
    const px = width - pipW - margin;
    const py = margin;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 2, py - 2, pipW + 4, pipH + 4);
    drawSourceFeed(ctx, state.secondarySource, px, py, pipW, pipH, timeSec, false);
  } else if (state.layout === 'side_by_side') {
    if (state.orientation === 'horizontal_16_9') {
      const gap = 8;
      const cellW = (width - gap * 3) / 2;
      const cellH = cellW * (9 / 16);
      const topY = (height - cellH) / 2;
      drawSourceFeed(ctx, state.primarySource, gap, topY, cellW, cellH, timeSec, true);
      drawSourceFeed(ctx, state.secondarySource, gap * 2 + cellW, topY, cellW, cellH, timeSec, false);
    } else {
      const gap = 8;
      const cellH = (height - gap * 3) / 2;
      drawSourceFeed(ctx, state.primarySource, gap, gap, width - gap * 2, cellH, timeSec, true);
      drawSourceFeed(ctx, state.secondarySource, gap, gap * 2 + cellH, width - gap * 2, cellH, timeSec, false);
    }
  } else if (state.layout === 'split_1_2') {
    const gap = 8;
    const mainW = width * 0.65 - gap * 1.5;
    const sideW = width * 0.35 - gap * 1.5;
    const sideH = (height - gap * 3) / 2;
    drawSourceFeed(ctx, state.primarySource, gap, gap, mainW, height - gap * 2, timeSec, true);
    drawSourceFeed(ctx, state.secondarySource, gap * 2 + mainW, gap, sideW, sideH, timeSec, false);
    const third = state.sources[2] || state.primarySource;
    drawSourceFeed(ctx, third, gap * 2 + mainW, gap * 2 + sideH, sideW, sideH, timeSec, false);
  } else if (state.layout === 'triple') {
    const gap = 8;
    const cellW = (width - gap * 4) / 3;
    const cellH = height * 0.56;
    const topY = (height - cellH) / 2;
    for (let i = 0; i < 3; i++) {
      const s = state.sources[i] || state.primarySource;
      drawSourceFeed(ctx, s, gap + i * (cellW + gap), topY, cellW, cellH, timeSec, i === 0);
    }
  } else if (state.layout === 'quad') {
    const gap = 6;
    const cw = (width - gap * 3) / 2;
    const ch = (height - gap * 3) / 2;
    for (let i = 0; i < 4; i++) {
      const s = state.sources[i] || state.primarySource;
      const col = i % 2;
      const row = Math.floor(i / 2);
      drawSourceFeed(ctx, s, gap + col * (cw + gap), gap + row * (ch + gap), cw, ch, timeSec, i === 0);
    }
  }

  // 2. Corner Watermark / Brand Bug
  if (state.showWatermark) {
    const wmW = Math.max(130, width * 0.16);
    const wmH = Math.max(26, height * 0.045);
    const wx = width - wmW - width * 0.025;
    const wy = height * 0.03;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fillRect(wx, wy, wmW, wmH);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(wx, wy, 4, wmH);
    ctx.fillStyle = '#f8fafc';
    ctx.font = `bold ${Math.max(11, Math.round(wmH * 0.48))}px sans-serif`;
    ctx.fillText(state.logoText || 'TrueArtAvatarTVS', wx + 10, wy + wmH * 0.66);
  }

  // 3. Countdown Timer Overlay
  if (state.countdown.enabled) {
    const mins = Math.floor(state.countdown.remainingSec / 60);
    const secs = Math.floor(state.countdown.remainingSec % 60);
    const clockStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const boxW = Math.max(150, width * 0.22);
    const boxH = Math.max(48, height * 0.09);
    const bx = width * 0.03;
    const by = height * 0.12;
    ctx.fillStyle = 'rgba(9, 13, 26, 0.88)';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, boxW, boxH);
    ctx.fillStyle = '#94a3b8';
    ctx.font = `bold ${Math.max(9, Math.round(boxH * 0.24))}px sans-serif`;
    ctx.fillText(state.countdown.label.toUpperCase(), bx + 12, by + boxH * 0.34);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(16, Math.round(boxH * 0.48))}px monospace`;
    ctx.fillText(clockStr, bx + 12, by + boxH * 0.82);
  }

  // 4. Live Sports Scoreboard Overlay
  if (state.scoreboard.enabled) {
    const sbW = Math.min(width * 0.86, 460);
    const sbH = Math.max(40, height * 0.075);
    const sx = width * 0.03;
    const sy = height * 0.03;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(sx, sy, sbW, sbH);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, sy, sbW, sbH);

    // Home block
    ctx.fillStyle = state.scoreboard.homeColor;
    ctx.fillRect(sx, sy, 6, sbH);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(11, Math.round(sbH * 0.4))}px sans-serif`;
    ctx.fillText(state.scoreboard.homeName.slice(0, 10), sx + 14, sy + sbH * 0.62);
    ctx.fillStyle = '#fbbf24';
    ctx.font = `bold ${Math.max(13, Math.round(sbH * 0.5))}px monospace`;
    ctx.fillText(String(state.scoreboard.homeScore), sx + sbW * 0.33, sy + sbH * 0.65);

    // Divider & Clock
    const mins = Math.floor(state.scoreboard.clockSec / 60);
    const secs = Math.floor(state.scoreboard.clockSec % 60);
    const gameClk = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sx + sbW * 0.44, sy + 4, sbW * 0.18, sbH - 8);
    ctx.fillStyle = '#38bdf8';
    ctx.font = `bold ${Math.max(9, Math.round(sbH * 0.28))}px monospace`;
    ctx.fillText(state.scoreboard.periodLabel, sx + sbW * 0.46, sy + sbH * 0.38);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(11, Math.round(sbH * 0.36))}px monospace`;
    ctx.fillText(gameClk, sx + sbW * 0.46, sy + sbH * 0.78);

    // Away block
    ctx.fillStyle = state.scoreboard.awayColor;
    ctx.fillRect(sx + sbW - 6, sy, 6, sbH);
    ctx.fillStyle = '#fbbf24';
    ctx.font = `bold ${Math.max(13, Math.round(sbH * 0.5))}px monospace`;
    ctx.fillText(String(state.scoreboard.awayScore), sx + sbW * 0.66, sy + sbH * 0.65);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(11, Math.round(sbH * 0.4))}px sans-serif`;
    ctx.fillText(state.scoreboard.awayName.slice(0, 10), sx + sbW * 0.76, sy + sbH * 0.62);
  }

  // 5. Pinned Audience Comment Overlay
  if (state.pinnedComment.enabled) {
    const cw = Math.min(width * 0.85, 420);
    const ch = Math.max(54, height * 0.1);
    const cx = width * 0.03;
    const cy = height - ch - (state.lowerThird.enabled ? height * 0.18 : height * 0.08);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(cx, cy, 5, ch);
    ctx.fillStyle = '#f472b6';
    ctx.font = `bold ${Math.max(10, Math.round(ch * 0.25))}px sans-serif`;
    ctx.fillText(`${state.pinnedComment.author} · ${state.pinnedComment.platform}`, cx + 14, cy + ch * 0.36);
    ctx.fillStyle = '#f8fafc';
    ctx.font = `${Math.max(11, Math.round(ch * 0.28))}px sans-serif`;
    ctx.fillText(state.pinnedComment.message.slice(0, 52), cx + 14, cy + ch * 0.74);
  }

  // 6. Lower Third Title Graphic
  if (state.lowerThird.enabled) {
    const ltW = Math.min(width * 0.76, 480);
    const ltH = Math.max(54, height * 0.11);
    const lx = width * 0.03;
    const ly = height - ltH - (state.ticker.enabled ? height * 0.075 : height * 0.04);

    ctx.fillStyle = 'rgba(9, 13, 26, 0.92)';
    ctx.fillRect(lx, ly, ltW, ltH);
    ctx.fillStyle = state.lowerThird.accentHex;
    ctx.fillRect(lx, ly, 6, ltH);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(13, Math.round(ltH * 0.34))}px sans-serif`;
    ctx.fillText(state.lowerThird.title, lx + 16, ly + ltH * 0.44);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `${Math.max(11, Math.round(ltH * 0.26))}px sans-serif`;
    ctx.fillText(state.lowerThird.subtitle, lx + 16, ly + ltH * 0.78);
  }

  // 7. Rolling Bottom Ticker
  if (state.ticker.enabled) {
    const th = Math.max(26, height * 0.055);
    const ty = height - th;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.fillRect(0, ty, width, th);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(0, ty, width, 2);
    ctx.fillStyle = '#f8fafc';
    ctx.font = `bold ${Math.max(11, Math.round(th * 0.48))}px sans-serif`;
    const scrollX = width - ((timeSec * 85 * state.ticker.speed) % (width + 650));
    ctx.fillText(state.ticker.text, scrollX, ty + th * 0.68);
  }

  // 8. Instant Replay Active Badge
  if (state.replayActive) {
    const rw = Math.max(160, width * 0.24);
    const rh = Math.max(32, height * 0.06);
    const rx = (width - rw) / 2;
    const ry = height * 0.03;
    ctx.fillStyle = 'rgba(220, 38, 38, 0.92)';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(11, Math.round(rh * 0.48))}px monospace`;
    ctx.fillText(
      `INSTANT REPLAY ${state.replaySpeed}x (${state.replayCountdownSec.toFixed(1)}s)`,
      rx + 12,
      ry + rh * 0.66
    );
  }
}
