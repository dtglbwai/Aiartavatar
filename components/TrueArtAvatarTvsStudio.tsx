import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Radio,
  Video,
  Layers,
  Sliders,
  Trophy,
  Sparkles,
  Volume2,
  VolumeX,
  Compass,
  Wifi,
  HardDrive,
  ArrowLeft,
  Camera,
  Monitor,
  Play,
  Pause,
  RotateCcw,
  Download,
  Rewind,
  Plus,
  Minus,
  Check,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Circle,
  Square,
  Smartphone,
  Tv,
  MessageSquare,
  Scissors,
} from 'lucide-react';
import {
  AudioChannel,
  BondingLink,
  BroadcastOrientation,
  CountdownOverlay,
  INITIAL_AUDIO_CHANNELS,
  INITIAL_BONDING_LINKS,
  INITIAL_DESTINATIONS,
  INITIAL_VIDEO_SOURCES,
  LowerThirdOverlay,
  MultiViewLayout,
  PinnedCommentOverlay,
  ScoreboardOverlay,
  StreamDestination,
  TickerOverlay,
  TransitionType,
  VideoInputSource,
  renderProgramFrame,
} from '../utils/trueArtAvatarTvsEngine';

interface TrueArtAvatarTvsStudioProps {
  onBack?: () => void;
}

type RackTab =
  | 'overlays'
  | 'scoreboard'
  | 'chromakey'
  | 'audio'
  | 'ptz'
  | 'multistream'
  | 'recording';

interface RecordedTake {
  id: string;
  label: string;
  url: string;
  durationSec: number;
  orientation: BroadcastOrientation;
  createdAt: string;
}

const AUDIENCE_FEED_SAMPLES = [
  { id: 'c1', author: 'Marcus V.', platform: 'YouTube' as const, message: 'Audio levels and multi-cam angles look broadcast crisp!' },
  { id: 'c2', author: 'Elena R.', platform: 'Twitch' as const, message: 'Can you trigger instant replay on that last goal?' },
  { id: 'c3', author: 'Kenji T.', platform: 'Instagram' as const, message: 'Vertical 9:16 framing fits full-screen perfectly!' },
];

export const TrueArtAvatarTvsStudio: React.FC<TrueArtAvatarTvsStudioProps> = ({ onBack }) => {
  const [orientation, setOrientation] = useState<BroadcastOrientation>('horizontal_16_9');
  const [layout, setLayout] = useState<MultiViewLayout>('single');
  const [studioMode, setStudioMode] = useState<boolean>(false);
  const [transitionType, setTransitionType] = useState<TransitionType>('fade');

  const [sources, setSources] = useState<VideoInputSource[]>(INITIAL_VIDEO_SOURCES);
  const [programSourceId, setProgramSourceId] = useState<string>('hdmi-1');
  const [previewSourceId, setPreviewSourceId] = useState<string>('hdmi-2');
  const [secondarySourceId, setSecondarySourceId] = useState<string>('usb-1');
  const [chromaTargetId, setChromaTargetId] = useState<string>('hdmi-1');

  const [audioChannels, setAudioChannels] = useState<AudioChannel[]>(INITIAL_AUDIO_CHANNELS);
  const [destinations, setDestinations] = useState<StreamDestination[]>(INITIAL_DESTINATIONS);
  const [bondingLinks, setBondingLinks] = useState<BondingLink[]>(INITIAL_BONDING_LINKS);
  const [videoCodec, setVideoCodec] = useState<'H.264' | 'HEVC_H265'>('HEVC_H265');

  // Graphic Overlays State
  const [showWatermark, setShowWatermark] = useState<boolean>(true);
  const [logoText, setLogoText] = useState<string>('TrueArtAvatarTVS');
  const [lowerThird, setLowerThird] = useState<LowerThirdOverlay>({
    enabled: true,
    title: 'LIVE STUDIO BROADCAST',
    subtitle: 'TrueArtAvatarTVS Multi-Cam Production Desk',
    accentHex: '#3b82f6',
  });
  const [countdown, setCountdown] = useState<CountdownOverlay>({
    enabled: false,
    remainingSec: 300,
    running: false,
    label: 'Starting Soon',
  });
  const [ticker, setTicker] = useState<TickerOverlay>({
    enabled: false,
    text: 'WELCOME TO TRUEARTAVATARTVS LIVE PRODUCTION · MULTI-CAM + NDI + INSTANT REPLAY ACTIVE · SUBSCRIBE FOR UPDATES',
    speed: 1.0,
  });
  const [pinnedComment, setPinnedComment] = useState<PinnedCommentOverlay>({
    enabled: false,
    author: AUDIENCE_FEED_SAMPLES[0].author,
    platform: AUDIENCE_FEED_SAMPLES[0].platform,
    message: AUDIENCE_FEED_SAMPLES[0].message,
  });

  // Sports Scoreboard State
  const [scoreboard, setScoreboard] = useState<ScoreboardOverlay>({
    enabled: false,
    sport: 'Basketball',
    homeName: 'HOME TIGERS',
    homeScore: 64,
    homeColor: '#2563eb',
    awayName: 'AWAY FALCONS',
    awayScore: 61,
    awayColor: '#dc2626',
    periodLabel: 'Q4',
    clockSec: 185,
    clockRunning: false,
  });

  // Instant Replay Circular Buffer State
  const [replayDurationSec, setReplayDurationSec] = useState<5 | 10 | 15>(5);
  const [replaySpeed, setReplaySpeed] = useState<0.25 | 0.5 | 0.75 | 1.0>(0.5);
  const [replayActive, setReplayActive] = useState<boolean>(false);
  const [replayRemainingSec, setReplayRemainingSec] = useState<number>(0);

  // Live Broadcast & Recording State
  const [isLive, setIsLive] = useState<boolean>(false);
  const [liveElapsedSec, setLiveElapsedSec] = useState<number>(0);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordElapsedSec, setRecordElapsedSec] = useState<number>(0);
  const [recordedTakes, setRecordedTakes] = useState<RecordedTake[]>([]);
  const [rackTab, setRackTab] = useState<RackTab>('overlays');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Refs for Canvas Loop, Instant Replay Ring Buffer, MediaRecorder & Live Streams
  const programCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);
  const replayRingRef = useRef<ImageData[]>([]);
  const replayFramesRef = useRef<ImageData[]>([]);
  const replayCursorRef = useRef<number>(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);
  const liveMediaStreamsRef = useRef<Map<string, MediaStream>>(new Map());

  const flashNotice = useCallback((msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 2600);
  }, []);

  const primarySource = useMemo(
    () => sources.find((s) => s.id === programSourceId) || sources[0],
    [sources, programSourceId]
  );
  const previewSource = useMemo(
    () => sources.find((s) => s.id === previewSourceId) || sources[1],
    [sources, previewSourceId]
  );
  const secondarySource = useMemo(
    () => sources.find((s) => s.id === secondarySourceId) || sources[2],
    [sources, secondarySourceId]
  );
  const ptzSource = useMemo(
    () => sources.find((s) => s.id === 'ndi-1') || sources[4],
    [sources]
  );
  const chromaSource = useMemo(
    () => sources.find((s) => s.id === chromaTargetId) || sources[0],
    [sources, chromaTargetId]
  );

  // Sync AFV (Audio-Follows-Video) when switching Program camera
  const switchProgramSource = useCallback((sourceId: string) => {
    if (studioMode) {
      setPreviewSourceId(sourceId);
      return;
    }
    setProgramSourceId(sourceId);
    setAudioChannels((prev) =>
      prev.map((ch) => {
        if (!ch.afv || !ch.linkedSourceId) return ch;
        return { ...ch, muted: ch.linkedSourceId !== sourceId };
      })
    );
  }, [studioMode]);

  const handleTakeTransition = useCallback(() => {
    const nextPgm = previewSourceId;
    setPreviewSourceId(programSourceId);
    setProgramSourceId(nextPgm);
    setAudioChannels((prev) =>
      prev.map((ch) => {
        if (!ch.afv || !ch.linkedSourceId) return ch;
        return { ...ch, muted: ch.linkedSourceId !== nextPgm };
      })
    );
    flashNotice(`Switched Program via ${transitionType.toUpperCase()}`);
  }, [previewSourceId, programSourceId, transitionType, flashNotice]);

  // Attach real browser Webcam or Display Screen Capture onto an input slot
  const handleAttachLiveDevice = async (sourceId: string, mode: 'camera' | 'screen') => {
    try {
      const stream =
        mode === 'camera'
          ? await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
          : await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });

      const existing = liveMediaStreamsRef.current.get(sourceId);
      if (existing) {
        existing.getTracks().forEach((t) => t.stop());
      }
      liveMediaStreamsRef.current.set(sourceId, stream);

      const videoEl = document.createElement('video');
      videoEl.srcObject = stream;
      videoEl.muted = true;
      videoEl.playsInline = true;
      await videoEl.play();

      setSources((prev) =>
        prev.map((s) =>
          s.id === sourceId
            ? {
                ...s,
                kind: mode === 'camera' ? 'live_cam' : 'live_screen',
                mediaElement: videoEl,
              }
            : s
        )
      );
      flashNotice(`Live ${mode === 'camera' ? 'webcam' : 'screen share'} bound to ${sourceId.toUpperCase()}`);
    } catch (err: any) {
      flashNotice(err?.message || `Unable to capture ${mode} input`);
    }
  };

  // Cleanup attached streams on unmount
  useEffect(() => {
    const streams = liveMediaStreamsRef.current;
    return () => {
      streams.forEach((s) => s.getTracks().forEach((t) => t.stop()));
    };
  }, []);

  // 1-second timer tick for Countdown, Scoreboard Clock, Live Duration, Recording & VU meters
  useEffect(() => {
    const id = window.setInterval(() => {
      if (countdown.running && countdown.remainingSec > 0) {
        setCountdown((c) => ({ ...c, remainingSec: Math.max(0, c.remainingSec - 1) }));
      }
      if (scoreboard.clockRunning && scoreboard.clockSec > 0) {
        setScoreboard((sb) => ({ ...sb, clockSec: Math.max(0, sb.clockSec - 1) }));
      }
      if (isLive) {
        setLiveElapsedSec((t) => t + 1);
      }
      if (isRecording) {
        setRecordElapsedSec((t) => t + 1);
      }
      // Subtle animated audio VU meters based on mute & gain state
      setAudioChannels((prev) =>
        prev.map((ch) => {
          if (ch.muted) return { ...ch, peakLevel: 0.02 };
          const gainFactor = Math.min(1, Math.max(0.15, (ch.gainDb + 40) / 52));
          const jitter = 0.35 + Math.random() * 0.55;
          return { ...ch, peakLevel: Math.min(0.98, gainFactor * jitter) };
        })
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [countdown.running, countdown.remainingSec, scoreboard.clockRunning, scoreboard.clockSec, isLive, isRecording]);

  // Continuous Canvas Render Loop (Program + Preview + Instant Replay Ring Buffer)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let frameCounter = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeRef.current += dt;
      frameCounter++;

      const pgmCanvas = programCanvasRef.current;
      if (pgmCanvas) {
        const ctx = pgmCanvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          if (replayActive && replayFramesRef.current.length > 0) {
            const idx = Math.floor(replayCursorRef.current) % replayFramesRef.current.length;
            ctx.putImageData(replayFramesRef.current[idx], 0, 0);
            // Draw replay HUD over frame
            renderProgramFrame(
              ctx,
              pgmCanvas.width,
              pgmCanvas.height,
              {
                orientation,
                layout: 'single',
                primarySource,
                secondarySource,
                sources,
                lowerThird: { ...lowerThird, enabled: false },
                countdown: { ...countdown, enabled: false },
                ticker: { ...ticker, enabled: false },
                scoreboard,
                pinnedComment: { ...pinnedComment, enabled: false },
                replayActive: true,
                replaySpeed,
                replayCountdownSec: replayRemainingSec,
                logoText,
                showWatermark,
              },
              timeRef.current
            );
            // Re-put frame and overlay replay badge cleanly
            ctx.putImageData(replayFramesRef.current[idx], 0, 0);
            const rw = Math.max(180, pgmCanvas.width * 0.28);
            const rh = 34;
            const rx = (pgmCanvas.width - rw) / 2;
            ctx.fillStyle = 'rgba(220, 38, 38, 0.92)';
            ctx.fillRect(rx, 14, rw, rh);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px monospace';
            ctx.fillText(
              `REPLAY ${replaySpeed}x · ${replayRemainingSec.toFixed(1)}s`,
              rx + 14,
              36
            );

            replayCursorRef.current += replaySpeed;
            setReplayRemainingSec((r) => {
              const next = r - dt;
              if (next <= 0) {
                setReplayActive(false);
                return 0;
              }
              return next;
            });
          } else {
            renderProgramFrame(
              ctx,
              pgmCanvas.width,
              pgmCanvas.height,
              {
                orientation,
                layout,
                primarySource,
                secondarySource,
                sources,
                lowerThird,
                countdown,
                ticker,
                scoreboard,
                pinnedComment,
                replayActive: false,
                replaySpeed,
                replayCountdownSec: 0,
                logoText,
                showWatermark,
              },
              timeRef.current
            );

            // Capture snapshot every 2nd frame (~15fps) into 15-second ring buffer
            if (frameCounter % 2 === 0) {
              try {
                const snap = ctx.getImageData(0, 0, pgmCanvas.width, pgmCanvas.height);
                replayRingRef.current.push(snap);
                if (replayRingRef.current.length > 225) {
                  replayRingRef.current.shift();
                }
              } catch {
                // Ignore tainted canvas if cross-origin media
              }
            }
          }
        }
      }

      const pvwCanvas = previewCanvasRef.current;
      if (studioMode && pvwCanvas) {
        const pCtx = pvwCanvas.getContext('2d');
        if (pCtx) {
          renderProgramFrame(
            pCtx,
            pvwCanvas.width,
            pvwCanvas.height,
            {
              orientation,
              layout: 'single',
              primarySource: previewSource,
              secondarySource,
              sources,
              lowerThird: { ...lowerThird, enabled: false },
              countdown: { ...countdown, enabled: false },
              ticker: { ...ticker, enabled: false },
              scoreboard: { ...scoreboard, enabled: false },
              pinnedComment: { ...pinnedComment, enabled: false },
              replayActive: false,
              replaySpeed: 1,
              replayCountdownSec: 0,
              logoText,
              showWatermark: false,
            },
            timeRef.current
          );
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    orientation,
    layout,
    primarySource,
    previewSource,
    secondarySource,
    sources,
    lowerThird,
    countdown,
    ticker,
    scoreboard,
    pinnedComment,
    replayActive,
    replaySpeed,
    replayRemainingSec,
    logoText,
    showWatermark,
    studioMode,
  ]);

  const handleTriggerReplay = () => {
    const ring = replayRingRef.current;
    if (ring.length < 10) {
      flashNotice('Buffering replay frames... wait 2 seconds');
      return;
    }
    const framesNeeded = Math.min(ring.length, replayDurationSec * 15);
    replayFramesRef.current = ring.slice(ring.length - framesNeeded);
    replayCursorRef.current = 0;
    setReplayRemainingSec(replayDurationSec / replaySpeed);
    setReplayActive(true);
    flashNotice(`Playing ${replayDurationSec}s Instant Replay at ${replaySpeed}x`);
  };

  // Real Browser MediaRecorder ISO / Program Capture
  const handleToggleRecording = () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    const canvas = programCanvasRef.current;
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      flashNotice('MediaRecorder not supported in this browser environment');
      return;
    }

    try {
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      recordedChunksRef.current = [];
      recordStartRef.current = Date.now();

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const dur = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
        setRecordedTakes((prev) => [
          {
            id: `rec-${Date.now()}`,
            label: `PGM_ISO_${prev.length + 1}.webm`,
            url,
            durationSec: dur,
            orientation,
            createdAt: new Date().toLocaleTimeString(),
          },
          ...prev,
        ]);
        setRecordElapsedSec(0);
        flashNotice(`Saved ${dur}s Program ISO recording`);
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setRecordElapsedSec(0);
      setIsRecording(true);
      flashNotice('Recording Program & ISO stream to memory');
    } catch {
      flashNotice('Unable to initialize canvas video recorder');
    }
  };

  const handleToggleLive = () => {
    const nextLive = !isLive;
    setIsLive(nextLive);
    if (nextLive) {
      setLiveElapsedSec(0);
    }
    setDestinations((prev) =>
      prev.map((d) => ({
        ...d,
        status: nextLive && d.enabled ? 'live' : 'standby',
      }))
    );
    flashNotice(nextLive ? 'Broadcast live across enabled RTMP/SRT targets' : 'Broadcast stream ended');
  };

  const updatePtz = (patch: Partial<NonNullable<VideoInputSource['ptz']>>) => {
    setSources((prev) =>
      prev.map((s) =>
        s.id === 'ndi-1' && s.ptz
          ? { ...s, ptz: { ...s.ptz, ...patch } }
          : s
      )
    );
  };

  const updateChroma = (patch: Partial<VideoInputSource['chromaKey']>) => {
    setSources((prev) =>
      prev.map((s) =>
        s.id === chromaTargetId
          ? { ...s, chromaKey: { ...s.chromaKey, ...patch } }
          : s
      )
    );
  };

  const totalBondedMbps = useMemo(
    () =>
      bondingLinks
        .filter((l) => l.enabled && l.connected)
        .reduce((acc, l) => acc + l.upMbps, 0),
    [bondingLinks]
  );

  const canvasW = orientation === 'horizontal_16_9' ? 800 : 450;
  const canvasH = orientation === 'horizontal_16_9' ? 450 : 800;

  const formatClock = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#070a14] text-slate-100 flex flex-col font-sans">
      {/* Top Broadcast Console Bar (3-Zone Contract) */}
      <header className="w-full bg-[#0b0f1d] border-b border-white/10 px-6 py-3 flex items-center justify-between gap-6 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" />
              <span>Hub</span>
            </button>
          )}
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            TrueArtAvatarTVS
          </span>
        </div>

        <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-400">
          {(
            [
              { id: 'overlays', label: 'Graphics & Comments' },
              { id: 'scoreboard', label: 'Scoreboard' },
              { id: 'chromakey', label: 'Chroma Key' },
              { id: 'audio', label: 'Audio Mixer' },
              { id: 'ptz', label: 'NDI & PTZ' },
              { id: 'multistream', label: 'Bonding & RTMP' },
              { id: 'recording', label: 'ISO Takes' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setRackTab(item.id)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                rackTab === item.id
                  ? 'text-white border-indigo-500 font-semibold'
                  : 'border-transparent hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleToggleLive}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition ${
              isLive
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{isLive ? `ON AIR · ${formatClock(liveElapsedSec)}` : 'Go Live'}</span>
          </button>
        </div>
      </header>

      {/* Main Broadcast Console */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 p-5 max-w-[1660px] w-full mx-auto">
        {/* Left/Center Program Viewport & Multi-Cam Switcher (7 cols) */}
        <section className="xl:col-span-7 flex flex-col gap-4 min-w-0">
          {/* Quick Hardware Controls Bar */}
          <div className="bg-[#0b0f1d] border border-white/10 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-[#070a14] p-1 rounded-lg border border-white/10">
              <button
                onClick={() => setOrientation('horizontal_16_9')}
                className={`px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                  orientation === 'horizontal_16_9'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                <span>16:9 Horizontal</span>
              </button>
              <button
                onClick={() => setOrientation('vertical_9_16')}
                className={`px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                  orientation === 'vertical_9_16'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>9:16 Vertical</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setStudioMode((s) => !s)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition ${
                  studioMode
                    ? 'bg-amber-600/20 border-amber-500/50 text-amber-200'
                    : 'bg-[#070a14] border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {studioMode ? 'PVW / PGM Studio On' : 'Direct Cut Mode'}
              </button>

              <button
                onClick={handleToggleRecording}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                  isRecording
                    ? 'bg-rose-950/60 border-rose-500 text-rose-200'
                    : 'bg-[#070a14] border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {isRecording ? <Square className="w-3 h-3 fill-current" /> : <Circle className="w-3 h-3 text-rose-400 fill-current" />}
                <span className="font-mono tabular-nums">
                  {isRecording ? `REC ${formatClock(recordElapsedSec)}` : 'Record ISO'}
                </span>
              </button>
            </div>
          </div>

          {statusNotice && (
            <div className="bg-indigo-950/60 border border-indigo-500/40 rounded-xl px-4 py-2 text-xs text-indigo-200 flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>{statusNotice}</span>
            </div>
          )}

          {/* Program (+ optional Preview) Broadcast Canvas */}
          <div className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className={`grid gap-4 ${studioMode ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
              {studioMode && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-400 font-semibold">PREVIEW (NEXT)</span>
                    <span className="text-slate-400">{previewSource.shortTag}</span>
                  </div>
                  <div className="bg-black rounded-lg border border-emerald-500/40 overflow-hidden flex items-center justify-center max-h-[360px]">
                    <canvas
                      ref={previewCanvasRef}
                      width={canvasW}
                      height={canvasH}
                      className="max-h-[360px] w-auto h-auto object-contain"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className={isLive ? 'text-rose-400 font-semibold' : 'text-indigo-300 font-semibold'}>
                    {isLive ? 'PROGRAM · LIVE' : 'PROGRAM OUT'}
                  </span>
                  <span className="text-slate-400">
                    {orientation === 'horizontal_16_9' ? '1920×1080' : '1080×1920'} · {videoCodec} · {totalBondedMbps.toFixed(1)} Mbps Bonded
                  </span>
                </div>
                <div className="bg-black rounded-lg border border-white/15 overflow-hidden flex items-center justify-center max-h-[420px]">
                  <canvas
                    ref={programCanvasRef}
                    width={canvasW}
                    height={canvasH}
                    className="max-h-[420px] w-auto h-auto object-contain"
                  />
                </div>
              </div>
            </div>

            {studioMode && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <select
                  value={transitionType}
                  onChange={(e) => setTransitionType(e.target.value as TransitionType)}
                  className="bg-[#070a14] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                >
                  <option value="cut">Instant Cut</option>
                  <option value="fade">Cross Dissolve (Fade)</option>
                  <option value="wipe_left">Broadcast Wipe</option>
                  <option value="slide">Push Slide</option>
                </select>
                <button
                  onClick={handleTakeTransition}
                  className="px-6 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold tracking-wide transition whitespace-nowrap shrink-0"
                >
                  TAKE TO PROGRAM
                </button>
              </div>
            )}

            {/* Multi-View Composition Layouts */}
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-400">Multi-View Layout</span>
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'single', label: 'Single' },
                    { id: 'pip', label: 'PiP' },
                    { id: 'side_by_side', label: '2-Up' },
                    { id: 'split_1_2', label: '1+2 Split' },
                    { id: 'triple', label: 'Triple' },
                    { id: 'quad', label: 'Quad' },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setLayout(l.id)}
                    className={`px-2.5 py-1 rounded-md text-xs transition whitespace-nowrap shrink-0 ${
                      layout === l.id
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'bg-[#070a14] text-slate-400 hover:text-white border border-white/10'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 6-Input Multi-Cam Switcher Deck */}
          <div className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-white">Multi-Cam &amp; NDI Source Switcher</h2>
              <span className="text-[11px] text-slate-400 font-mono">
                PiP Secondary: {secondarySource.shortTag}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {sources.map((src) => {
                const isPgm = src.id === programSourceId;
                const isPvw = studioMode && src.id === previewSourceId;
                return (
                  <div
                    key={src.id}
                    className={`rounded-lg border p-2.5 transition flex flex-col justify-between gap-2 ${
                      isPgm
                        ? 'bg-rose-950/35 border-rose-500/70'
                        : isPvw
                        ? 'bg-emerald-950/30 border-emerald-500/60'
                        : 'bg-[#070a14] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <button
                      onClick={() => switchProgramSource(src.id)}
                      className="text-left w-full"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-white truncate">{src.shortTag}</span>
                        <span className="text-[10px] font-mono text-slate-400">{src.resolution}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">{src.label}</div>
                    </button>

                    <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-white/10">
                      <button
                        onClick={() => setSecondarySourceId(src.id)}
                        className={`text-[10px] px-1.5 py-0.5 rounded ${
                          secondarySourceId === src.id
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Set PiP B
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleAttachLiveDevice(src.id, 'camera')}
                          title="Bind live webcam"
                          className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white"
                        >
                          <Camera className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleAttachLiveDevice(src.id, 'screen')}
                          title="Bind live screen share"
                          className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white"
                        >
                          <Monitor className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Instant Replay Deck */}
          <div className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Rewind className="w-4 h-4 text-rose-400" />
              <div>
                <div className="text-xs font-semibold text-white">MultiCam Instant Replay</div>
                <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                  Circular Frame Buffer · {replayDurationSec}s @ {replaySpeed}x Speed
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={replayDurationSec}
                onChange={(e) => setReplayDurationSec(Number(e.target.value) as 5 | 10 | 15)}
                className="bg-[#070a14] border border-white/10 rounded-lg px-2 py-1.5 text-xs font-mono text-slate-200"
              >
                <option value={5}>5s Clip</option>
                <option value={10}>10s Clip</option>
                <option value={15}>15s Clip</option>
              </select>

              <select
                value={replaySpeed}
                onChange={(e) => setReplaySpeed(Number(e.target.value) as 0.25 | 0.5 | 0.75 | 1.0)}
                className="bg-[#070a14] border border-white/10 rounded-lg px-2 py-1.5 text-xs font-mono text-slate-200"
              >
                <option value={0.25}>0.25x Slow-Mo</option>
                <option value={0.5}>0.50x Slow-Mo</option>
                <option value={0.75}>0.75x</option>
                <option value={1.0}>1.00x Real-Time</option>
              </select>

              <button
                onClick={replayActive ? () => setReplayActive(false) : handleTriggerReplay}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                  replayActive
                    ? 'bg-amber-600 text-white'
                    : 'bg-rose-600 hover:bg-rose-500 text-white'
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>{replayActive ? 'Stop Replay' : 'Trigger Replay'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right Broadcast Production Rack (5 cols) */}
        <aside className="xl:col-span-5 flex flex-col gap-4 min-w-0">
          {/* Mobile / Compact Rack Tab Switcher */}
          <div className="bg-[#0b0f1d] border border-white/10 rounded-xl p-2 flex flex-wrap gap-1">
            {(
              [
                { id: 'overlays', label: 'Overlays', icon: Layers },
                { id: 'scoreboard', label: 'Scoreboard', icon: Trophy },
                { id: 'chromakey', label: 'Chroma Key', icon: Sparkles },
                { id: 'audio', label: 'Audio Mixer', icon: Volume2 },
                { id: 'ptz', label: 'NDI / PTZ', icon: Compass },
                { id: 'multistream', label: 'Bonding', icon: Wifi },
                { id: 'recording', label: 'ISO Takes', icon: HardDrive },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setRackTab(tab.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                    rackTab === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="bg-[#0b0f1d] border border-white/10 rounded-xl p-5 flex-1 space-y-5 overflow-y-auto">
            {/* TAB 1: Overlays, Lower Thirds, Countdown, Ticker & Comments */}
            {rackTab === 'overlays' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-white">Lower Third Banner</h3>
                    <input
                      type="checkbox"
                      checked={lowerThird.enabled}
                      onChange={(e) => setLowerThird((l) => ({ ...l, enabled: e.target.checked }))}
                      className="accent-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <input
                      type="text"
                      value={lowerThird.title}
                      onChange={(e) => setLowerThird((l) => ({ ...l, title: e.target.value }))}
                      placeholder="Headline Title"
                      className="w-full bg-[#070a14] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={lowerThird.subtitle}
                        onChange={(e) => setLowerThird((l) => ({ ...l, subtitle: e.target.value }))}
                        placeholder="Subtitle / Role"
                        className="flex-1 bg-[#070a14] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                      />
                      <input
                        type="color"
                        value={lowerThird.accentHex}
                        onChange={(e) => setLowerThird((l) => ({ ...l, accentHex: e.target.value }))}
                        className="w-9 h-8 rounded bg-transparent border-0 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-white">Brand Watermark Bug</h3>
                    <input
                      type="checkbox"
                      checked={showWatermark}
                      onChange={(e) => setShowWatermark(e.target.checked)}
                      className="accent-indigo-500"
                    />
                  </div>
                  <input
                    type="text"
                    value={logoText}
                    onChange={(e) => setLogoText(e.target.value)}
                    placeholder="Brand Corner Text"
                    className="w-full bg-[#070a14] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-white">Countdown Timer</h3>
                    <input
                      type="checkbox"
                      checked={countdown.enabled}
                      onChange={(e) => setCountdown((c) => ({ ...c, enabled: e.target.checked }))}
                      className="accent-indigo-500"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={countdown.label}
                      onChange={(e) => setCountdown((c) => ({ ...c, label: e.target.value }))}
                      className="flex-1 bg-[#070a14] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <button
                      onClick={() => setCountdown((c) => ({ ...c, running: !c.running }))}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      {countdown.running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      <span>{countdown.running ? 'Pause' : 'Start'}</span>
                    </button>
                    <button
                      onClick={() => setCountdown((c) => ({ ...c, remainingSec: 300, running: false }))}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                      title="Reset 05:00"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-white">Rolling Broadcast Ticker</h3>
                    <input
                      type="checkbox"
                      checked={ticker.enabled}
                      onChange={(e) => setTicker((t) => ({ ...t, enabled: e.target.checked }))}
                      className="accent-indigo-500"
                    />
                  </div>
                  <input
                    type="text"
                    value={ticker.text}
                    onChange={(e) => setTicker((t) => ({ ...t, text: e.target.value }))}
                    className="w-full bg-[#070a14] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                </div>

                <div className="pt-4 border-t border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-pink-400" />
                      <h3 className="text-xs font-semibold text-white">Social Comments Overlay</h3>
                    </div>
                    <input
                      type="checkbox"
                      checked={pinnedComment.enabled}
                      onChange={(e) => setPinnedComment((p) => ({ ...p, enabled: e.target.checked }))}
                      className="accent-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    {AUDIENCE_FEED_SAMPLES.map((c) => (
                      <button
                        key={c.id}
                        onClick={() =>
                          setPinnedComment({
                            enabled: true,
                            author: c.author,
                            platform: c.platform,
                            message: c.message,
                          })
                        }
                        className="w-full text-left p-2 rounded-lg bg-[#070a14] hover:bg-white/5 border border-white/10 text-xs transition"
                      >
                        <div className="text-[11px] font-semibold text-pink-300">
                          {c.author} · {c.platform}
                        </div>
                        <div className="text-slate-300 truncate">{c.message}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Live Sports Scoreboard */}
            {rackTab === 'scoreboard' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Sports Scoreboard Control</h3>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <span>Show On Air</span>
                    <input
                      type="checkbox"
                      checked={scoreboard.enabled}
                      onChange={(e) => setScoreboard((s) => ({ ...s, enabled: e.target.checked }))}
                      className="accent-indigo-500"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Sport Template</label>
                    <select
                      value={scoreboard.sport}
                      onChange={(e) => setScoreboard((s) => ({ ...s, sport: e.target.value as any }))}
                      className="w-full bg-[#070a14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="Basketball">Basketball</option>
                      <option value="Soccer">Soccer / Football</option>
                      <option value="Tennis">Tennis / Pickleball</option>
                      <option value="Esports">Esports Match</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Period / Half</label>
                    <input
                      type="text"
                      value={scoreboard.periodLabel}
                      onChange={(e) => setScoreboard((s) => ({ ...s, periodLabel: e.target.value }))}
                      className="w-full bg-[#070a14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                  </div>
                </div>

                {/* Home & Away Controls */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#070a14] border border-white/10 rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={scoreboard.homeColor}
                        onChange={(e) => setScoreboard((s) => ({ ...s, homeColor: e.target.value }))}
                        className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={scoreboard.homeName}
                        onChange={(e) => setScoreboard((s) => ({ ...s, homeName: e.target.value }))}
                        className="w-full bg-transparent border-b border-white/15 text-xs font-bold text-white pb-0.5"
                      />
                    </div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-center text-white">
                      {scoreboard.homeScore}
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      <button
                        onClick={() => setScoreboard((s) => ({ ...s, homeScore: Math.max(0, s.homeScore - 1) }))}
                        className="py-1 rounded bg-white/5 hover:bg-white/10 text-xs font-mono"
                      >
                        -1
                      </button>
                      {[1, 2, 3].map((pts) => (
                        <button
                          key={pts}
                          onClick={() => setScoreboard((s) => ({ ...s, homeScore: s.homeScore + pts }))}
                          className="py-1 rounded bg-indigo-600/80 hover:bg-indigo-600 text-xs font-mono text-white"
                        >
                          +{pts}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#070a14] border border-white/10 rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={scoreboard.awayColor}
                        onChange={(e) => setScoreboard((s) => ({ ...s, awayColor: e.target.value }))}
                        className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={scoreboard.awayName}
                        onChange={(e) => setScoreboard((s) => ({ ...s, awayName: e.target.value }))}
                        className="w-full bg-transparent border-b border-white/15 text-xs font-bold text-white pb-0.5"
                      />
                    </div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-center text-white">
                      {scoreboard.awayScore}
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      <button
                        onClick={() => setScoreboard((s) => ({ ...s, awayScore: Math.max(0, s.awayScore - 1) }))}
                        className="py-1 rounded bg-white/5 hover:bg-white/10 text-xs font-mono"
                      >
                        -1
                      </button>
                      {[1, 2, 3].map((pts) => (
                        <button
                          key={pts}
                          onClick={() => setScoreboard((s) => ({ ...s, awayScore: s.awayScore + pts }))}
                          className="py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-xs font-mono text-white"
                        >
                          +{pts}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Game Clock Controls */}
                <div className="bg-[#070a14] border border-white/10 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-400">Game Clock</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-white">
                      {String(Math.floor(scoreboard.clockSec / 60)).padStart(2, '0')}:
                      {String(scoreboard.clockSec % 60).padStart(2, '0')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setScoreboard((s) => ({ ...s, clockRunning: !s.clockRunning }))}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      {scoreboard.clockRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{scoreboard.clockRunning ? 'Pause' : 'Start Clock'}</span>
                    </button>
                    <button
                      onClick={() => setScoreboard((s) => ({ ...s, clockSec: 600, clockRunning: false }))}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Chroma Key (Green Screen) */}
            {rackTab === 'chromakey' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Real-Time Chroma Key Studio</h3>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <span>Enable Keyer</span>
                    <input
                      type="checkbox"
                      checked={chromaSource.chromaKey.enabled}
                      onChange={(e) => updateChroma({ enabled: e.target.checked })}
                      className="accent-indigo-500"
                    />
                  </label>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Target Camera Input</label>
                  <select
                    value={chromaTargetId}
                    onChange={(e) => setChromaTargetId(e.target.value)}
                    className="w-full bg-[#070a14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  >
                    {sources.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Key Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={chromaSource.chromaKey.keyColor}
                        onChange={(e) => updateChroma({ keyColor: e.target.value })}
                        className="w-8 h-8 rounded bg-transparent border-0 cursor-pointer"
                      />
                      <span className="text-xs font-mono text-slate-300">
                        {chromaSource.chromaKey.keyColor}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Virtual Backdrop</label>
                    <select
                      value={chromaSource.chromaKey.bgPreset}
                      onChange={(e) => updateChroma({ bgPreset: e.target.value as any })}
                      className="w-full bg-[#070a14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="studio_desk">Broadcast News Desk</option>
                      <option value="tech_stage">Keynote Tech Stage</option>
                      <option value="sports_arena">Stadium Arena</option>
                      <option value="midnight_grid">Minimal Dark Grid</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Key Similarity</span>
                    <span className="font-mono tabular-nums text-white">{chromaSource.chromaKey.similarity}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={90}
                    value={chromaSource.chromaKey.similarity}
                    onChange={(e) => updateChroma({ similarity: Number(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Edge Smoothness</span>
                    <span className="font-mono tabular-nums text-white">{chromaSource.chromaKey.smoothness}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    value={chromaSource.chromaKey.smoothness}
                    onChange={(e) => updateChroma({ smoothness: Number(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Spill Reduction</span>
                    <span className="font-mono tabular-nums text-white">{chromaSource.chromaKey.spillReduction}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={chromaSource.chromaKey.spillReduction}
                    onChange={(e) => updateChroma({ spillReduction: Number(e.target.value) })}
                    className="w-full accent-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* TAB 4: Built-in Pro Audio Mixer */}
            {rackTab === 'audio' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Multi-Channel Audio Mixer</h3>
                  <span className="text-[11px] font-mono text-slate-400">AFV Enabled Channels Sync Live</span>
                </div>

                <div className="space-y-2.5">
                  {audioChannels.map((ch) => (
                    <div
                      key={ch.id}
                      className="bg-[#070a14] border border-white/10 rounded-lg p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white truncate">{ch.label}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {ch.linkedSourceId && (
                            <button
                              onClick={() =>
                                setAudioChannels((prev) =>
                                  prev.map((c) => (c.id === ch.id ? { ...c, afv: !c.afv } : c))
                                )
                              }
                              className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                                ch.afv ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-400'
                              }`}
                            >
                              AFV
                            </button>
                          )}
                          <button
                            onClick={() =>
                              setAudioChannels((prev) =>
                                prev.map((c) => (c.id === ch.id ? { ...c, muted: !c.muted } : c))
                              )
                            }
                            className={`p-1 rounded ${
                              ch.muted ? 'bg-rose-600 text-white' : 'bg-white/5 text-slate-300'
                            }`}
                            title={ch.muted ? 'Unmute' : 'Mute'}
                          >
                            {ch.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={-40}
                          max={12}
                          step={1}
                          value={ch.gainDb}
                          onChange={(e) =>
                            setAudioChannels((prev) =>
                              prev.map((c) =>
                                c.id === ch.id ? { ...c, gainDb: Number(e.target.value) } : c
                              )
                            )
                          }
                          className="flex-1 accent-indigo-500"
                        />
                        <span className="text-[11px] font-mono tabular-nums text-slate-300 w-12 text-right">
                          {ch.gainDb > 0 ? `+${ch.gainDb}` : ch.gainDb} dB
                        </span>
                      </div>

                      {/* Real-time VU Meter Bar */}
                      <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-150 ${
                            ch.muted
                              ? 'bg-slate-700'
                              : ch.peakLevel > 0.85
                              ? 'bg-rose-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.round(ch.peakLevel * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: NDI|HX3 & PTZ Camera Control */}
            {rackTab === 'ptz' && ptzSource.ptz && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">NDI|HX3 &amp; PTZ Rig Control</h3>
                  <span className="text-xs font-mono tabular-nums text-cyan-300">
                    Z {ptzSource.ptz.zoom.toFixed(1)}x
                  </span>
                </div>

                {/* 8-Way Pan/Tilt Pad */}
                <div className="bg-[#070a14] border border-white/10 rounded-xl p-4 flex flex-col items-center gap-3">
                  <div className="grid grid-cols-3 gap-2 w-40">
                    <div />
                    <button
                      onClick={() => updatePtz({ tilt: Math.min(1, ptzSource.ptz!.tilt + 0.2) })}
                      className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <div />
                    <button
                      onClick={() => updatePtz({ pan: Math.max(-1, ptzSource.ptz!.pan - 0.2) })}
                      className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => updatePtz({ pan: 0, tilt: 0, zoom: 1.0 })}
                      className="p-2.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-[10px] font-mono text-white"
                    >
                      HOME
                    </button>
                    <button
                      onClick={() => updatePtz({ pan: Math.min(1, ptzSource.ptz!.pan + 0.2) })}
                      className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <div />
                    <button
                      onClick={() => updatePtz({ tilt: Math.max(-1, ptzSource.ptz!.tilt - 0.2) })}
                      className="p-2.5 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <div />
                  </div>

                  <div className="w-full space-y-2 pt-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Optical Zoom</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updatePtz({ zoom: Math.max(1, ptzSource.ptz!.zoom - 0.25) })}
                          className="p-1 rounded bg-white/5 hover:bg-white/10"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono tabular-nums w-10 text-center">
                          {ptzSource.ptz.zoom.toFixed(2)}x
                        </span>
                        <button
                          onClick={() => updatePtz({ zoom: Math.min(3.5, ptzSource.ptz!.zoom + 0.25) })}
                          className="p-1 rounded bg-white/5 hover:bg-white/10"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* PTZ Camera Presets */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-300">Callable Camera Presets</div>
                  <div className="grid grid-cols-2 gap-2">
                    {ptzSource.ptz.presets.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          updatePtz({ pan: p.pan, tilt: p.tilt, zoom: p.zoom });
                          switchProgramSource('ndi-1');
                          flashNotice(`Recalled PTZ Preset: ${p.label}`);
                        }}
                        className="p-2.5 rounded-lg bg-[#070a14] hover:bg-indigo-600/20 border border-white/10 hover:border-indigo-500/50 text-left transition"
                      >
                        <div className="text-xs font-semibold text-white">{p.label}</div>
                        <div className="text-[10px] font-mono tabular-nums text-slate-400">
                          Zoom {p.zoom.toFixed(1)}x
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: Multistream Destinations & 5-Link Network Bonding */}
            {rackTab === 'multistream' && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-white">Multistream Targets (RTMP / SRT)</h3>
                    <select
                      value={videoCodec}
                      onChange={(e) => setVideoCodec(e.target.value as 'H.264' | 'HEVC_H265')}
                      className="bg-[#070a14] border border-white/10 rounded px-2 py-1 text-[11px] font-mono text-slate-200"
                    >
                      <option value="HEVC_H265">HEVC (H.265) 50% Bandwidth Saver</option>
                      <option value="H.264">H.264 High Profile</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    {destinations.map((dest) => (
                      <div
                        key={dest.id}
                        className="bg-[#070a14] border border-white/10 rounded-lg p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{dest.platform}</div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-400 truncate">
                            {dest.protocol} · {dest.bitrateKbps} kbps · {dest.status.toUpperCase()}
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={dest.enabled}
                          onChange={(e) =>
                            setDestinations((prev) =>
                              prev.map((d) =>
                                d.id === dest.id ? { ...d, enabled: e.target.checked } : d
                              )
                            )
                          }
                          className="accent-indigo-500 shrink-0"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-white">5-Link Network Bonding</h3>
                    <span className="text-xs font-mono tabular-nums text-emerald-400">
                      {totalBondedMbps.toFixed(1)} Mbps Total
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {bondingLinks.map((link) => (
                      <div
                        key={link.id}
                        className="bg-[#070a14] border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-slate-200 truncate">{link.name}</div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-400">
                            {link.enabled ? `${link.upMbps.toFixed(1)} Mbps · ${link.latencyMs}ms` : 'Standby'}
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={link.enabled}
                          onChange={(e) =>
                            setBondingLinks((prev) =>
                              prev.map((l) =>
                                l.id === link.id
                                  ? {
                                      ...l,
                                      enabled: e.target.checked,
                                      connected: e.target.checked,
                                      upMbps: e.target.checked ? (l.upMbps || 12.4) : 0,
                                      latencyMs: e.target.checked ? (l.latencyMs || 42) : 0,
                                    }
                                  : l
                              )
                            )
                          }
                          className="accent-indigo-500 shrink-0"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: ISO Recording & SD Media Archive */}
            {rackTab === 'recording' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Program &amp; ISO Recorded Takes</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Captures real WebM video from the live Program canvas via MediaRecorder
                    </p>
                  </div>
                  <button
                    onClick={handleToggleRecording}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isRecording
                        ? 'bg-rose-600 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    {isRecording ? 'Stop Capture' : 'Start New Take'}
                  </button>
                </div>

                {recordedTakes.length === 0 ? (
                  <div className="border border-dashed border-white/15 rounded-xl p-6 text-center text-xs text-slate-400">
                    No recorded takes yet. Click "Record ISO" or "Start New Take" to capture your multi-cam broadcast mix.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {recordedTakes.map((take) => (
                      <div
                        key={take.id}
                        className="bg-[#070a14] border border-white/10 rounded-xl p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold text-white">{take.label}</span>
                          <span className="text-[11px] font-mono tabular-nums text-slate-400">
                            {take.durationSec}s · {take.createdAt}
                          </span>
                        </div>
                        <video src={take.url} controls className="w-full rounded-lg bg-black max-h-40" />
                        <a
                          href={take.url}
                          download={take.label}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Video Take</span>
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default TrueArtAvatarTvsStudio;
