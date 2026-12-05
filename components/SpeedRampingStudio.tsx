import React, { useState, useRef, useEffect } from 'react';

interface KeyframePoint {
  id: string;
  timeSec: number; // 0.0 to duration
  speed: number; // 0.1x to 8.0x
  curve: 'linear' | 'ease-in-out' | 'bezier' | 'step';
}

interface SpeedPreset {
  id: string;
  name: string;
  category: 'Action' | 'Cinematic' | 'Transition' | 'Sports';
  description: string;
  points: KeyframePoint[];
}

interface SpeedRampingStudioProps {
  onBack?: () => void;
  onNavigateToRemotion?: () => void;
}

export const SpeedRampingStudio: React.FC<SpeedRampingStudioProps> = ({
  onBack,
  onNavigateToRemotion,
}) => {
  // Video duration in seconds
  const [videoDuration, setVideoDuration] = useState<number>(6.0);
  const [currentTime, setCurrentTime] = useState<number>(0.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [fps, setFps] = useState<number>(60);
  const [opticalFlow, setOpticalFlow] = useState<boolean>(true);
  const [motionBlurIntensity, setMotionBlurIntensity] = useState<number>(75); // 0 to 100%
  const [pitchCorrection, setPitchCorrection] = useState<boolean>(true);
  const [selectedPreset, setSelectedPreset] = useState<string>('whip-pan');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const showStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  // Keyframes for the velocity curve
  const [keyframes, setKeyframes] = useState<KeyframePoint[]>([
    { id: '1', timeSec: 0.0, speed: 1.0, curve: 'ease-in-out' },
    { id: '2', timeSec: 1.5, speed: 4.5, curve: 'bezier' },
    { id: '3', timeSec: 2.8, speed: 0.25, curve: 'bezier' },
    { id: '4', timeSec: 4.2, speed: 4.0, curve: 'ease-in-out' },
    { id: '5', timeSec: 6.0, speed: 1.0, curve: 'linear' },
  ]);

  const presets: SpeedPreset[] = [
    {
      id: 'whip-pan',
      name: 'Whip Pan Hero Ramp (4.5x → 0.25x → 4.0x)',
      category: 'Transition',
      description: 'Ultra fast entrance whip, dramatic slow-mo impact, and smooth exit ramp.',
      points: [
        { id: '1', timeSec: 0.0, speed: 1.0, curve: 'ease-in-out' },
        { id: '2', timeSec: 1.5, speed: 4.5, curve: 'bezier' },
        { id: '3', timeSec: 2.8, speed: 0.25, curve: 'bezier' },
        { id: '4', timeSec: 4.2, speed: 4.0, curve: 'ease-in-out' },
        { id: '5', timeSec: 6.0, speed: 1.0, curve: 'linear' },
      ],
    },
    {
      id: 'matrix-bullet',
      name: 'Matrix Bullet-Time Freeze (1.0x → 0.1x → 1.0x)',
      category: 'Action',
      description: 'Instant optical flow ultra-slow motion freeze during peak action moments.',
      points: [
        { id: '1', timeSec: 0.0, speed: 1.0, curve: 'linear' },
        { id: '2', timeSec: 2.0, speed: 1.0, curve: 'bezier' },
        { id: '3', timeSec: 2.2, speed: 0.1, curve: 'bezier' },
        { id: '4', timeSec: 4.0, speed: 0.1, curve: 'bezier' },
        { id: '5', timeSec: 4.3, speed: 1.0, curve: 'ease-in-out' },
        { id: '6', timeSec: 6.0, speed: 1.0, curve: 'linear' },
      ],
    },
    {
      id: 'beat-drop',
      name: 'Audio Beat-Drop Sync Ramp (0.5x → 3.5x → 0.3x)',
      category: 'Sports',
      description: 'Synchronized velocity bursts that lock onto kick drums and bass drops.',
      points: [
        { id: '1', timeSec: 0.0, speed: 0.5, curve: 'ease-in-out' },
        { id: '2', timeSec: 2.0, speed: 3.5, curve: 'bezier' },
        { id: '3', timeSec: 3.2, speed: 0.3, curve: 'bezier' },
        { id: '4', timeSec: 4.8, speed: 2.8, curve: 'bezier' },
        { id: '5', timeSec: 6.0, speed: 1.0, curve: 'linear' },
      ],
    },
    {
      id: 'cinematic-ease',
      name: 'Cinematic Deceleration (3.0x → 0.5x)',
      category: 'Cinematic',
      description: 'Smooth organic glide into emotional landscapes and slow-motion reveals.',
      points: [
        { id: '1', timeSec: 0.0, speed: 3.0, curve: 'ease-in-out' },
        { id: '2', timeSec: 2.5, speed: 1.2, curve: 'bezier' },
        { id: '3', timeSec: 4.0, speed: 0.5, curve: 'bezier' },
        { id: '4', timeSec: 6.0, speed: 0.5, curve: 'linear' },
      ],
    },
  ];

  // Calculate current speed from keyframe interpolation
  const getCurrentSpeed = (t: number) => {
    if (keyframes.length === 0) return 1.0;
    if (t <= keyframes[0].timeSec) return keyframes[0].speed;
    if (t >= keyframes[keyframes.length - 1].timeSec) return keyframes[keyframes.length - 1].speed;

    for (let i = 0; i < keyframes.length - 1; i++) {
      const k1 = keyframes[i];
      const k2 = keyframes[i + 1];
      if (t >= k1.timeSec && t <= k2.timeSec) {
        const factor = (t - k1.timeSec) / (k2.timeSec - k1.timeSec);
        // Smooth Hermite / Bezier easing
        const eased = factor * factor * (3 - 2 * factor);
        return k1.speed + eased * (k2.speed - k1.speed);
      }
    }
    return 1.0;
  };

  const currentSpeed = getCurrentSpeed(currentTime);

  // Playback timer taking dynamic speed into account
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const speed = getCurrentSpeed(prev);
        const next = prev + (0.033 * speed);
        if (next >= videoDuration) {
          return 0;
        }
        return next;
      });
    }, 33);

    return () => clearInterval(interval);
  }, [isPlaying, videoDuration, keyframes]);

  // Apply preset
  const handleApplyPreset = (preset: SpeedPreset) => {
    setSelectedPreset(preset.id);
    setKeyframes([...preset.points]);
  };

  // Add new keyframe at current time
  const handleAddKeyframe = () => {
    const existingIndex = keyframes.findIndex((k) => Math.abs(k.timeSec - currentTime) < 0.15);
    if (existingIndex >= 0) {
      const updated = [...keyframes];
      updated[existingIndex].speed = currentSpeed;
      setKeyframes(updated);
    } else {
      const newPoint: KeyframePoint = {
        id: Date.now().toString(),
        timeSec: Number(currentTime.toFixed(2)),
        speed: Number(currentSpeed.toFixed(2)),
        curve: 'bezier',
      };
      const sorted = [...keyframes, newPoint].sort((a, b) => a.timeSec - b.timeSec);
      setKeyframes(sorted);
    }
  };

  // Generate TrueArtAvatar CodeVid snippet for speed ramping
  const speedRampRemotionSnippet = `// TrueArtAvatar CodeVid Speed Ramping Implementation
import { interpolate, useCurrentFrame, useVideoConfig } from '@trueartavatar/codevid';

export const SpeedRampedVideo = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeInSeconds = frame / fps;

  // Keyframes mapping
  const timeStops = [${keyframes.map((k) => k.timeSec.toFixed(2)).join(', ')}];
  const speedStops = [${keyframes.map((k) => k.speed.toFixed(2)).join(', ')}];

  // Interpolated playback rate
  const currentSpeed = interpolate(
    timeInSeconds,
    timeStops,
    speedStops,
    { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' }
  );

  return (
    <Video
      src="source-clip.mp4"
      playbackRate={currentSpeed}
      style={{
        filter: \`blur(\${currentSpeed > 2.0 ? '${(motionBlurIntensity * 0.05).toFixed(1)}px' : '0px'})\`,
        transform: \`scale(\${1 + (currentSpeed > 2 ? 0.05 : 0)})\`,
      }}
    />
  );
};`;

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-950 text-gray-100 overflow-hidden">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-purple-950/90 via-indigo-950/90 to-blue-950/90 border-b border-purple-500/30 p-4 px-6 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-300 hover:text-white transition"
              title="Back"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}
          <div className="p-2 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 shadow-md">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
              TRUEARTAVATAR SPEEDFX <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">PRO SUITE</span>
            </h1>
            <p className="text-xs text-gray-400">Non-linear velocity curves, optical flow frame blending & CodeVid time-warp sync</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onNavigateToRemotion}
            className="px-3.5 py-1.5 rounded-lg bg-blue-950 hover:bg-blue-900 border border-blue-500/40 text-xs font-semibold text-blue-200 flex items-center gap-2 transition"
          >
            <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            </svg>
            TrueArtAvatar CodeVid Studio
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Side: Video Preview & Velocity Graph */}
        <div className="flex-1 flex flex-col p-4 gap-4 overflow-y-auto bg-gray-900/40 border-r border-gray-800">
          {/* Visual Video Preview Monitor */}
          <div className="relative w-full max-w-3xl mx-auto aspect-video bg-black rounded-2xl overflow-hidden border-2 border-purple-500/40 shadow-2xl flex items-center justify-center">
            <div
              className="absolute inset-0 bg-cover bg-center transition-all duration-75"
              style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80)',
                filter: `brightness(0.85) blur(${currentSpeed > 2.5 ? (motionBlurIntensity * 0.04).toFixed(1) : 0}px)`,
                transform: `scale(${currentSpeed < 0.5 ? 1.08 : currentSpeed > 3.0 ? 1.12 : 1.0})`,
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 pointer-events-none" />

            {/* Live Velocity Overlay HUD */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-purple-500 text-xs font-mono font-bold text-white shadow-xl flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-ping" />
                Velocity: <span className="text-yellow-300 text-sm">{currentSpeed.toFixed(2)}x</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-blue-500 text-xs font-mono text-blue-300">
                Time: {currentTime.toFixed(2)}s / {videoDuration.toFixed(2)}s
              </div>
            </div>

            {/* Optical Flow & Motion Vector Indicator */}
            {opticalFlow && currentSpeed < 0.5 && (
              <div className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-[11px] font-bold flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Optical Flow AI Interpolation Active
              </div>
            )}
          </div>

          {/* Interactive Velocity Curve Canvas */}
          <div className="w-full max-w-3xl mx-auto bg-gray-950 p-4 rounded-2xl border border-gray-800 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-white">Bézier Velocity Graph (Speed vs Time)</span>
                <span className="text-xs text-purple-400 font-mono">0.1x to 8.0x Multiplier</span>
              </div>
              <button
                onClick={handleAddKeyframe}
                className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold shadow flex items-center gap-1.5"
              >
                + Add Keyframe @ {currentTime.toFixed(2)}s
              </button>
            </div>

            {/* Graph Visualizer SVG */}
            <div className="relative h-44 bg-gray-900 rounded-xl border border-gray-800 p-2 overflow-hidden select-none">
              {/* Grid Lines */}
              <div className="absolute inset-0 flex flex-col justify-between p-3 opacity-20 pointer-events-none">
                <div className="border-b border-gray-400 flex justify-between text-[10px] text-gray-400"><span>8.0x Hyper</span></div>
                <div className="border-b border-gray-400 flex justify-between text-[10px] text-gray-400"><span>4.0x Fast</span></div>
                <div className="border-b border-purple-400 flex justify-between text-[10px] text-purple-300 font-bold"><span>1.0x Realtime</span></div>
                <div className="border-b border-gray-400 flex justify-between text-[10px] text-gray-400"><span>0.25x Slow</span></div>
              </div>

              {/* Dynamic SVG Curve */}
              <svg className="absolute inset-0 w-full h-full p-3 overflow-visible pointer-events-none">
                <defs>
                  <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="50%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
                {/* Draw Bezier Polyline */}
                <path
                  d={keyframes.reduce((acc, point, index) => {
                    const x = (point.timeSec / videoDuration) * 100;
                    // Invert speed to SVG Y (0 is top, 100 is bottom)
                    // 8x is 0%, 1x is 60%, 0.1x is 95%
                    const y = 95 - (Math.min(point.speed, 8) / 8) * 85;
                    return index === 0 ? `M ${x}% ${y}%` : `${acc} L ${x}% ${y}%`;
                  }, '')}
                  fill="none"
                  stroke="url(#curveGradient)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              {/* Keyframe Interactive Handle Points */}
              {keyframes.map((k, idx) => {
                const leftPercent = (k.timeSec / videoDuration) * 100;
                const topPercent = 95 - (Math.min(k.speed, 8) / 8) * 85;
                return (
                  <div
                    key={k.id}
                    style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                  >
                    <div className="w-4 h-4 rounded-full bg-purple-500 border-2 border-white shadow-lg group-hover:scale-125 transition-transform" />
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-black/90 text-[10px] font-mono font-bold text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap border border-purple-500">
                      {k.timeSec}s: {k.speed}x
                    </div>
                  </div>
                );
              })}

              {/* Playhead Vertical Line */}
              <div
                style={{ left: `${(currentTime / videoDuration) * 100}%` }}
                className="absolute top-0 bottom-0 w-0.5 bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.9)] pointer-events-none"
              >
                <div className="w-2.5 h-2.5 bg-yellow-400 rotate-45 -translate-x-[3px] -translate-y-1 shadow" />
              </div>
            </div>

            {/* Playback Scrub & Control Bar */}
            <div className="flex items-center justify-between gap-4 mt-1">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-md"
              >
                {isPlaying ? (
                  <>
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                    </svg>
                    Pause Velocity Preview
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    Play Speed Ramp
                  </>
                )}
              </button>

              <div className="flex-1 flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={videoDuration}
                  step={0.05}
                  value={currentTime}
                  onChange={(e) => {
                    setCurrentTime(Number(e.target.value));
                    setIsPlaying(false);
                  }}
                  className="flex-1 accent-purple-500 bg-gray-800 h-2 rounded-lg cursor-pointer"
                />
                <span className="font-mono text-xs text-gray-400 w-16 text-right">
                  {currentTime.toFixed(2)}s
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Speed Presets & Render Config */}
        <div className="w-full lg:w-96 bg-gray-950 p-4 border-l border-gray-800 flex flex-col gap-4 overflow-y-auto">
          {/* Preset Selector */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Speed Ramping Presets
            </h3>
            <div className="space-y-2">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    selectedPreset === preset.id
                      ? 'bg-purple-950/60 border-purple-500 ring-1 ring-purple-500/40 shadow-md'
                      : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-white">{preset.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-900/60 text-purple-300 font-semibold">
                      {preset.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400">{preset.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Optical Flow & Motion Blur Engine */}
          <div className="bg-gray-900/80 p-3.5 rounded-xl border border-gray-800 space-y-3 text-xs">
            <span className="font-bold text-gray-200 block">Render Physics & Frame Interpolation</span>

            <div className="flex items-center justify-between">
              <span className="text-gray-400">Optical Flow Frame Blending</span>
              <button
                onClick={() => setOpticalFlow(!opticalFlow)}
                className={`w-10 h-5 rounded-full transition-colors relative ${opticalFlow ? 'bg-purple-600' : 'bg-gray-700'}`}
              >
                <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-transform ${opticalFlow ? 'right-1' : 'left-1'}`} />
              </button>
            </div>

            <div>
              <div className="flex justify-between text-gray-400 mb-1">
                <span>Directional Motion Blur (Shutter Angle)</span>
                <span className="font-mono text-purple-300">{motionBlurIntensity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={motionBlurIntensity}
                onChange={(e) => setMotionBlurIntensity(Number(e.target.value))}
                className="w-full accent-purple-500 bg-gray-800 h-1.5 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-400">Audio Pitch Preservation (Time-Stretch)</span>
              <button
                onClick={() => setPitchCorrection(!pitchCorrection)}
                className={`w-10 h-5 rounded-full transition-colors relative ${pitchCorrection ? 'bg-purple-600' : 'bg-gray-700'}`}
              >
                <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 transition-transform ${pitchCorrection ? 'right-1' : 'left-1'}`} />
              </button>
            </div>
          </div>

          {/* Export Code Box */}
          <div className="bg-gray-900/60 p-3 rounded-xl border border-gray-800 text-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-gray-300">TrueArtAvatar CodeVid Speed Curve</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(speedRampRemotionSnippet);
                  showStatus('Speed ramping code snippet copied to clipboard.');
                }}
                className="text-purple-400 hover:text-purple-300 font-bold"
              >
                Copy
              </button>
            </div>
            <pre className="bg-black/90 p-2.5 rounded text-[11px] font-mono text-purple-300 overflow-x-auto max-h-36">
              {speedRampRemotionSnippet}
            </pre>
          </div>

          {statusMessage && (
            <div className="px-3 py-2 rounded-xl bg-purple-500/15 border border-purple-500/40 text-purple-200 text-xs font-medium">
              {statusMessage}
            </div>
          )}

          {/* Export Formats */}
          <div className="space-y-2 mt-auto">
            <button
              onClick={() => showStatus('Prepared TrueArtAvatar SpeedFX Timeline XML & ColorSuite EDL package.')}
              className="w-full py-2 bg-gray-800 hover:bg-gray-700 text-white font-semibold text-xs rounded-xl border border-gray-700 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Export Timeline XML / ColorSuite EDL
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpeedRampingStudio;
