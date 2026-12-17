import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Sliders,
  Aperture,
  Focus,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Grid,
  Compass,
  Award,
  Layers,
  Eye,
  Wand2,
} from 'lucide-react';
import {
  APERTURE_STOPS,
  CAMERA_CHALLENGES,
  CAMERA_SENSORS,
  CAMSIM_SCENES,
  CameraChallengeSpec,
  CameraSimSettings,
  CompositionOverlay,
  DEFAULT_CAMSIM_SETTINGS,
  HistogramSummary,
  ISO_STOPS,
  LENS_PROFILES,
  MeteringMode,
  OpticalMetricsResult,
  PictureProfile,
  SHUTTER_STOPS,
  SceneId,
  ShootingMode,
  WhiteBalancePreset,
  evaluateCameraChallenge,
  findClosestAperture,
  findClosestIso,
  findClosestShutter,
  playShutterClickSound,
  renderCameraViewfinderFrame,
  solveCameraOptics,
} from '../utils/cameraSimulatorEngine';

export interface SimulatedCapturePayload {
  dataUrl: string;
  presetName: string;
  lensSummary: string;
  lightingSummary: string;
  promptSummary: string;
  metrics: OpticalMetricsResult;
  settings: CameraSimSettings;
}

interface OpticalCameraSimulatorProps {
  onCaptureFrame: (payload: SimulatedCapturePayload) => void;
  onSyncRigToAIStudio: (payload: Omit<SimulatedCapturePayload, 'dataUrl'>, triggerGenerate?: boolean) => void;
}

export const OpticalCameraSimulator: React.FC<OpticalCameraSimulatorProps> = ({
  onCaptureFrame,
  onSyncRigToAIStudio,
}) => {
  const [settings, setSettings] = useState<CameraSimSettings>(DEFAULT_CAMSIM_SETTINGS);
  const [deckTab, setDeckTab] = useState<'exposure' | 'optics' | 'color' | 'challenges'>('exposure');
  const [isPlayingMotion, setIsPlayingMotion] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [shutterFlash, setShutterFlash] = useState<boolean>(false);
  const [histogram, setHistogram] = useState<HistogramSummary | null>(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(CAMERA_CHALLENGES[0].id);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [captureBanner, setCaptureBanner] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);

  const metrics = useMemo(() => solveCameraOptics(settings), [settings]);
  const currentLens = useMemo(
    () => LENS_PROFILES.find((l) => l.id === settings.lensId) || LENS_PROFILES[0],
    [settings.lensId]
  );
  const currentScene = useMemo(
    () => CAMSIM_SCENES.find((s) => s.id === settings.sceneId) || CAMSIM_SCENES[0],
    [settings.sceneId]
  );
  const activeChallenge: CameraChallengeSpec = useMemo(
    () => CAMERA_CHALLENGES.find((c) => c.id === selectedChallengeId) || CAMERA_CHALLENGES[0],
    [selectedChallengeId]
  );
  const challengeEval = useMemo(
    () => evaluateCameraChallenge(activeChallenge, settings, metrics),
    [activeChallenge, settings, metrics]
  );

  // Sync lens constraints when switching lens profile
  const handleSelectLens = (lensId: string) => {
    const lens = LENS_PROFILES.find((l) => l.id === lensId) || LENS_PROFILES[0];
    setSettings((prev) => ({
      ...prev,
      lensId,
      focalLengthMm: Math.max(lens.minFocalMm, Math.min(lens.maxFocalMm, prev.focalLengthMm)),
      apertureFStop: findClosestAperture(prev.apertureFStop, lens.minAperture, lens.maxAperture),
      apertureBlades: lens.blades,
    }));
  };

  const handleSelectScene = (sceneId: SceneId) => {
    const spec = CAMSIM_SCENES.find((s) => s.id === sceneId) || CAMSIM_SCENES[0];
    setSettings((prev) => ({
      ...prev,
      sceneId,
      focusDistanceM: spec.subjectDistanceDefaultM,
    }));
  };

  // Animation & optical canvas render loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let frameCount = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (isPlayingMotion) {
        timeRef.current += dt;
      }
      if (canvasRef.current) {
        const shouldSampleHist = frameCount % 3 === 0;
        const hist = renderCameraViewfinderFrame(
          canvasRef.current,
          settings,
          metrics,
          timeRef.current,
          shouldSampleHist
        );
        if (hist) setHistogram(hist);
      }
      frameCount++;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [settings, metrics, isPlayingMotion]);

  // Valid aperture indices restricted to active lens limits
  const validApertures = useMemo(
    () => APERTURE_STOPS.filter((f) => f >= currentLens.minAperture - 0.01 && f <= currentLens.maxAperture + 0.01),
    [currentLens]
  );

  const apertureIndex = useMemo(() => {
    const idx = validApertures.findIndex((f) => Math.abs(f - metrics.effectiveAperture) < 0.06);
    return idx >= 0 ? idx : 0;
  }, [validApertures, metrics.effectiveAperture]);

  const shutterIndex = useMemo(() => {
    const target = findClosestShutter(metrics.effectiveShutterSeconds).seconds;
    const idx = SHUTTER_STOPS.findIndex((s) => Math.abs(s.seconds - target) < 0.00001);
    return idx >= 0 ? idx : 10;
  }, [metrics.effectiveShutterSeconds]);

  const isoIndex = useMemo(() => {
    const target = findClosestIso(metrics.effectiveIso);
    const idx = ISO_STOPS.indexOf(target);
    return idx >= 0 ? idx : 0;
  }, [metrics.effectiveIso]);

  const buildRigSummary = (): Omit<SimulatedCapturePayload, 'dataUrl'> => ({
    presetName: `${currentScene.name} (${settings.focalLengthMm}mm f/${metrics.effectiveAperture})`,
    lensSummary: `${settings.focalLengthMm}mm (${metrics.equivalentFocalMm}mm eq) · f/${metrics.effectiveAperture} · ${metrics.effectiveShutterLabel} · ISO ${metrics.effectiveIso}`,
    lightingSummary: `${currentScene.environment} · WB ${metrics.kelvinUsed}K`,
    promptSummary: `Photographed on ${currentLens.name} at ${settings.focalLengthMm}mm, aperture f/${metrics.effectiveAperture}, shutter ${metrics.effectiveShutterLabel}, ISO ${metrics.effectiveIso}, ${metrics.kelvinUsed}K white balance, ${settings.pictureProfile} color profile, scene: ${currentScene.name}.`,
    metrics,
    settings,
  });

  const handleTriggerShutter = () => {
    if (!canvasRef.current) return;
    if (soundEnabled) {
      playShutterClickSound();
    }
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 140);

    // Ensure crisp current frame is rendered before capturing snapshot
    renderCameraViewfinderFrame(canvasRef.current, settings, metrics, timeRef.current, true);
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const rig = buildRigSummary();
    onCaptureFrame({ ...rig, dataUrl });
    setCaptureBanner(`Captured EXIF frame: ${rig.lensSummary}`);
    setTimeout(() => setCaptureBanner(''), 3500);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
    // Clicking central hero zone snaps focus onto subject plane; clicking outer background pulls focus back
    const distFromCenter = Math.hypot(nx - 0.5, ny - 0.48);
    const autoFocusDist =
      distFromCenter < 0.24
        ? currentScene.subjectDistanceDefaultM
        : distFromCenter > 0.36
        ? currentScene.backgroundDistanceM
        : Number(((currentScene.subjectDistanceDefaultM + currentScene.backgroundDistanceM) * 0.35).toFixed(1));

    setSettings((prev) => ({
      ...prev,
      spotPoint: { x: nx, y: ny },
      focusDistanceM: autoFocusDist,
    }));
  };

  // Interactive SVG Aperture Blade Path Generator
  const apertureRadiusNorm = Math.max(0.14, Math.min(0.92, 1.35 / metrics.effectiveAperture));

  return (
    <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 p-4 sm:p-6 max-w-[1600px] mx-auto w-full">
      {/* Left / Main Viewport Stage (7 cols) */}
      <div className="xl:col-span-7 flex flex-col gap-4">
        {/* Scene & Viewfinder Toolbar */}
        <div className="bg-slate-900/90 border border-white/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Camera className="w-4 h-4 text-cyan-400 shrink-0" />
            <label htmlFor="camsim-scene-select" className="sr-only">
              Select Simulation Scene
            </label>
            <select
              id="camsim-scene-select"
              value={settings.sceneId}
              onChange={(e) => handleSelectScene(e.target.value as SceneId)}
              className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white focus:outline-none focus:border-cyan-400"
            >
              {CAMSIM_SCENES.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.name}
                </option>
              ))}
            </select>
            <span className="text-xs text-slate-400 hidden sm:inline truncate">
              {currentScene.environment}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <select
              aria-label="Composition Grid Overlay"
              value={settings.overlay}
              onChange={(e) => setSettings((p) => ({ ...p, overlay: e.target.value as CompositionOverlay }))}
              className="bg-slate-950 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="thirds">Rule of Thirds</option>
              <option value="golden">Golden Ratio</option>
              <option value="diagonal">Diagonals</option>
              <option value="crosshair">Level Crosshair</option>
              <option value="none">Clean View</option>
            </select>

            <button
              type="button"
              onClick={() => setSettings((p) => ({ ...p, showZebras: !p.showZebras }))}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 transition ${
                settings.showZebras
                  ? 'bg-rose-600/90 border-rose-400 text-white'
                  : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              Zebras
            </button>

            <button
              type="button"
              onClick={() => setSettings((p) => ({ ...p, showFocusPeaking: !p.showFocusPeaking }))}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 transition ${
                settings.showFocusPeaking
                  ? 'bg-emerald-600/90 border-emerald-400 text-white'
                  : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              Peaking
            </button>

            <button
              type="button"
              onClick={() => setIsPlayingMotion((v) => !v)}
              title={isPlayingMotion ? 'Pause scene motion' : 'Resume scene motion'}
              className="p-1.5 rounded-lg bg-slate-950 border border-white/15 text-slate-300 hover:text-white transition"
            >
              {isPlayingMotion ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title={soundEnabled ? 'Mute shutter click' : 'Enable shutter click'}
              className="p-1.5 rounded-lg bg-slate-950 border border-white/15 text-slate-300 hover:text-white transition"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Live Optical Viewfinder Screen + DSLR LCD Telemetry Strip */}
        <div className="bg-black border border-white/15 rounded-xl overflow-hidden shadow-2xl flex flex-col">
          <div className="relative w-full aspect-[5/3] bg-slate-950 cursor-crosshair select-none overflow-hidden">
            <canvas
              ref={canvasRef}
              width={900}
              height={540}
              onClick={handleCanvasClick}
              className="w-full h-full block object-cover"
            />

            {/* Shutter Curtain Flash Effect */}
            {shutterFlash && (
              <div className="absolute inset-0 bg-white/85 pointer-events-none transition-opacity duration-75" />
            )}

            {/* Top-Left Subtle Focus Hint */}
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/70 border border-white/15 text-[11px] text-slate-200 pointer-events-none flex items-center gap-2">
              <Focus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Click frame to set AF &amp; Spot target</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="font-mono tabular-nums text-cyan-300">
                {settings.focusDistanceM.toFixed(2)}m
              </span>
            </div>

            {/* Top-Right Exposure Readout Status */}
            <div
              className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-mono tabular-nums border pointer-events-none flex items-center gap-1.5 ${
                metrics.exposureStatusLabel === 'Balanced'
                  ? 'bg-emerald-950/85 border-emerald-500/40 text-emerald-300'
                  : Math.abs(metrics.evDifference) > 1.1
                  ? 'bg-rose-950/85 border-rose-500/40 text-rose-300'
                  : 'bg-amber-950/85 border-amber-500/40 text-amber-300'
              }`}
            >
              <span>{metrics.exposureStatusLabel}</span>
              <span>
                ({metrics.evDifference >= 0 ? '+' : ''}
                {metrics.evDifference.toFixed(1)} EV)
              </span>
            </div>
          </div>

          {/* Authentic DSLR Bottom LCD Telemetry Strip */}
          <div className="bg-[#080c14] border-t border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 font-mono tabular-nums text-xs">
            <div className="flex items-center gap-4">
              <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold">
                {settings.mode}
              </span>
              <span className="text-white font-semibold">{metrics.effectiveShutterLabel}</span>
              <span className="text-white font-semibold">f/{metrics.effectiveAperture}</span>
              <span className="text-amber-300">
                ISO {metrics.effectiveIso}
                {settings.autoIso && settings.mode !== 'AUTO' ? ' (A)' : ''}
              </span>
              <span className="text-slate-400 hidden sm:inline">
                {settings.focalLengthMm}mm
              </span>
            </div>

            {/* Light Meter (-3 .. 0 .. +3 EV Scale) */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-500">-3</span>
              <div className="relative w-32 h-3 bg-slate-900 border border-white/15 rounded-sm flex items-center justify-between px-1.5">
                {[-3, -2, -1, 0, 1, 2, 3].map((tick) => (
                  <span
                    key={tick}
                    className={`w-px ${tick === 0 ? 'h-2.5 bg-white' : 'h-1.5 bg-slate-500'}`}
                  />
                ))}
                <div
                  className={`absolute top-0 bottom-0 w-1.5 rounded-sm -translate-x-1/2 transition-all ${
                    Math.abs(metrics.evDifference) <= 0.4
                      ? 'bg-emerald-400'
                      : Math.abs(metrics.evDifference) <= 1.2
                      ? 'bg-amber-400'
                      : 'bg-rose-500'
                  }`}
                  style={{
                    left: `${Math.max(4, Math.min(96, 50 + (metrics.evDifference / 3) * 46))}%`,
                  }}
                />
              </div>
              <span className="text-[10px] text-slate-500">+3</span>
            </div>

            {/* Capture & AI Bridge Action */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTriggerShutter}
                className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-sans font-bold text-xs flex items-center gap-1.5 transition whitespace-nowrap shrink-0 shadow"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Shutter Release</span>
              </button>
              <button
                type="button"
                onClick={() => onSyncRigToAIStudio(buildRigSummary(), true)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-semibold text-xs flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Studio Shoot</span>
              </button>
            </div>
          </div>
        </div>

        {captureBanner && (
          <div className="px-3.5 py-2 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
            <span>{captureBanner}</span>
            <span className="text-emerald-400 font-medium">Saved to Filmstrip below</span>
          </div>
        )}

        {/* Analytical Telemetry Strip: Live RGB Histogram + Aperture Iris + Ray DoF Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 1. Real-Time RGB & Luma Histogram */}
          <div className="bg-slate-900/85 border border-white/10 rounded-xl p-3.5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">Live RGB Histogram</span>
              <span className="font-mono tabular-nums text-[11px] text-slate-400">
                DR {metrics.dynamicRangeStops} EV
              </span>
            </div>
            <div className="h-20 bg-slate-950 border border-white/10 rounded-lg p-1.5 flex items-end gap-[2px] overflow-hidden">
              {(histogram?.luma || new Array(32).fill(15)).map((val, idx) => (
                <div key={idx} className="flex-1 h-full flex flex-col justify-end relative">
                  <div
                    className="w-full bg-slate-300/65 rounded-t-[1px]"
                    style={{ height: `${Math.max(3, val)}%` }}
                  />
                  {histogram && (
                    <div
                      className="w-full bg-cyan-400/35 absolute bottom-0 left-0"
                      style={{ height: `${Math.max(2, histogram.b[idx])}%` }}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
              <span>Shadows: {histogram ? `${histogram.crushedShadowsPct}%` : '0.0%'}</span>
              <span>Clipped: {histogram ? `${histogram.clippedHighlightsPct}%` : '0.0%'}</span>
            </div>
          </div>

          {/* 2. Live Aperture Blade Iris Visualization */}
          <div className="bg-slate-900/85 border border-white/10 rounded-xl p-3.5 flex items-center gap-3">
            <svg viewBox="0 0 100 100" className="w-20 h-20 shrink-0">
              <circle cx="50" cy="50" r="46" fill="#090d16" stroke="#334155" strokeWidth="2" />
              <circle
                cx="50"
                cy="50"
                r={Math.round(apertureRadiusNorm * 38)}
                fill="#0284c7"
                fillOpacity="0.22"
                stroke="#38bdf8"
                strokeWidth="1.8"
              />
              {Array.from({ length: settings.apertureBlades }).map((_, idx) => {
                const a = (idx / settings.apertureBlades) * Math.PI * 2;
                const rInner = apertureRadiusNorm * 36;
                const x1 = 50 + Math.cos(a) * rInner;
                const y1 = 50 + Math.sin(a) * rInner;
                const x2 = 50 + Math.cos(a + 0.55) * 44;
                const y2 = 50 + Math.sin(a + 0.55) * 44;
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#64748b"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
            <div className="min-w-0 space-y-1">
              <div className="text-xs font-semibold text-white">Aperture Iris</div>
              <div className="text-sm font-mono tabular-nums text-cyan-300 font-bold">
                f/{metrics.effectiveAperture} · {settings.apertureBlades} Blades
              </div>
              <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                BG Bokeh: {metrics.backgroundBlurPx.toFixed(1)}px blur
              </div>
              <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                Subject Blur: {metrics.subjectBlurPx.toFixed(1)}px
              </div>
            </div>
          </div>

          {/* 3. Thin-Lens DoF Zone & Handhold Stability */}
          <div className="bg-slate-900/85 border border-white/10 rounded-xl p-3.5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">Depth of Field &amp; Shake</span>
              <span className="font-mono tabular-nums text-[11px] text-slate-400">
                FOV {metrics.horizontalFovDeg}°
              </span>
            </div>
            <div className="space-y-1 text-xs font-mono tabular-nums">
              <div className="flex justify-between text-slate-300">
                <span>Sharp Zone</span>
                <span>
                  {metrics.nearFocusM}m –{' '}
                  {metrics.farFocusM === 'infinity' ? '∞' : `${metrics.farFocusM}m`}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total DoF</span>
                <span>
                  {metrics.totalDofM === 'infinity' ? 'Infinite' : `${metrics.totalDofM}m`}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Hyperfocal</span>
                <span>{metrics.hyperfocalDistanceM}m</span>
              </div>
            </div>
            <div
              className={`text-[11px] font-medium flex items-center gap-1.5 ${
                metrics.handShakeRisk === 'safe'
                  ? 'text-emerald-400'
                  : metrics.handShakeRisk === 'borderline'
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {metrics.handShakeRisk === 'safe' ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {settings.tripodEnabled
                  ? 'Tripod Locked (0 Shake)'
                  : metrics.handShakeRisk === 'safe'
                  ? `Handhold Safe (Min 1/${Math.round(1 / metrics.safeHandholdShutterSec)}s)`
                  : 'Slow Shutter Shake Risk'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Control Deck (5 cols) */}
      <div className="xl:col-span-5 flex flex-col gap-4">
        {/* Control Deck Sub-Tabs + Mode Dial */}
        <div className="bg-slate-900/90 border border-white/10 rounded-xl p-4 space-y-4">
          {/* Shooting Mode Dial + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-white/10">
              {(['M', 'Av', 'Tv', 'P', 'AUTO'] as ShootingMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSettings((p) => ({ ...p, mode: m }))}
                  className={`px-3 py-1.5 rounded-md font-mono text-xs font-bold whitespace-nowrap shrink-0 transition ${
                    settings.mode === m
                      ? 'bg-cyan-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSettings(DEFAULT_CAMSIM_SETTINGS)}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Camera</span>
            </button>
          </div>

          {/* 4 Deck Section Tabs */}
          <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-lg border border-white/10">
            {(
              [
                { id: 'exposure', label: 'Exposure', icon: Sliders },
                { id: 'optics', label: 'Lens/DoF', icon: Aperture },
                { id: 'color', label: 'Color/Body', icon: Compass },
                { id: 'challenges', label: 'Challenges', icon: Award },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDeckTab(tab.id)}
                  className={`py-1.5 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                    deckTab === tab.id
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Deck 1: Core Exposure Triangle */}
          {deckTab === 'exposure' && (
            <div className="space-y-4">
              {/* Aperture F-Stop */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">
                    Aperture (Depth of Field)
                    {settings.mode === 'Tv' || settings.mode === 'P' || settings.mode === 'AUTO' ? (
                      <span className="ml-2 text-[11px] text-cyan-400">Auto-Calculated</span>
                    ) : null}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-white">
                    f/{metrics.effectiveAperture}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, validApertures.length - 1)}
                  value={apertureIndex}
                  disabled={settings.mode === 'Tv' || settings.mode === 'P' || settings.mode === 'AUTO'}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      apertureFStop: validApertures[Number(e.target.value)] ?? 2.8,
                    }))
                  }
                  className="w-full accent-cyan-500 h-2 bg-slate-950 rounded-lg cursor-pointer disabled:opacity-45"
                />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Wide Open (Shallow DoF)</span>
                  <span>Stopped Down (Deep Sharpness)</span>
                </div>
              </div>

              {/* Shutter Speed */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">
                    Shutter Speed (Motion Blur)
                    {settings.mode === 'Av' || settings.mode === 'P' || settings.mode === 'AUTO' ? (
                      <span className="ml-2 text-[11px] text-cyan-400">Auto-Calculated</span>
                    ) : null}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-white">
                    {metrics.effectiveShutterLabel}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={SHUTTER_STOPS.length - 1}
                  value={shutterIndex}
                  disabled={settings.mode === 'Av' || settings.mode === 'P' || settings.mode === 'AUTO'}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      shutterSeconds: SHUTTER_STOPS[Number(e.target.value)].seconds,
                    }))
                  }
                  className="w-full accent-cyan-500 h-2 bg-slate-950 rounded-lg cursor-pointer disabled:opacity-45"
                />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>1/4000s (Freeze)</span>
                  <span>Motion Blur: {Math.round(metrics.motionBlurAmount * 100)}%</span>
                  <span>30s (Long Exp)</span>
                </div>
              </div>

              {/* ISO Sensitivity */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">ISO Sensitivity (Sensor Noise)</span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.autoIso}
                        disabled={settings.mode === 'AUTO'}
                        onChange={(e) => setSettings((p) => ({ ...p, autoIso: e.target.checked }))}
                        className="accent-cyan-500"
                      />
                      <span>Auto ISO</span>
                    </label>
                    <span className="font-mono tabular-nums font-bold text-amber-300">
                      ISO {metrics.effectiveIso}
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={ISO_STOPS.length - 1}
                  value={isoIndex}
                  disabled={settings.autoIso || settings.mode === 'AUTO'}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      iso: ISO_STOPS[Number(e.target.value)],
                    }))
                  }
                  className="w-full accent-amber-500 h-2 bg-slate-950 rounded-lg cursor-pointer disabled:opacity-45"
                />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>ISO 100 (Cleanest)</span>
                  <span>Grain Index: {Math.round(metrics.isoNoiseLevel * 100)}%</span>
                  <span>ISO 25600</span>
                </div>
              </div>

              {/* Exposure Compensation + Tripod + ND Filter */}
              <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Exposure Comp (EC)</span>
                    <span className="font-mono tabular-nums text-cyan-300">
                      {settings.exposureCompEv >= 0 ? '+' : ''}
                      {settings.exposureCompEv.toFixed(1)} EV
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    step={0.3}
                    value={settings.exposureCompEv}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, exposureCompEv: Number(e.target.value) }))
                    }
                    className="w-full accent-cyan-500 h-1.5 bg-slate-950 rounded cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-300 block">ND Filter (Daylight Long Exp)</label>
                  <select
                    value={settings.ndFilterStops}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, ndFilterStops: Number(e.target.value) }))
                    }
                    className="w-full bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                  >
                    <option value={0}>None (0 Stops)</option>
                    <option value={3}>ND8 (-3 Stops Light)</option>
                    <option value={6}>ND64 (-6 Stops Light)</option>
                    <option value={10}>ND1000 (-10 Stops Light)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSettings((p) => ({ ...p, tripodEnabled: !p.tripodEnabled }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition ${
                    settings.tripodEnabled
                      ? 'bg-emerald-600 border-emerald-400 text-white'
                      : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{settings.tripodEnabled ? 'Tripod Mounted' : 'Mount Tripod'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSettings((p) => ({ ...p, ibisEnabled: !p.ibisEnabled }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition ${
                    settings.ibisEnabled
                      ? 'bg-indigo-600/80 border-indigo-400 text-white'
                      : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{settings.ibisEnabled ? 'IBIS 4-Stop ON' : 'IBIS OFF'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Deck 2: Lens, Focal Length & Focus Plane */}
          {deckTab === 'optics' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">Lens Profile</label>
                <select
                  value={settings.lensId}
                  onChange={(e) => handleSelectLens(e.target.value)}
                  className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  {LENS_PROFILES.map((lens) => (
                    <option key={lens.id} value={lens.id}>
                      {lens.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200 font-medium">
                    Focal Length (Zoom &amp; Compression)
                  </span>
                  <span className="font-mono tabular-nums font-bold text-cyan-300">
                    {settings.focalLengthMm}mm ({metrics.equivalentFocalMm}mm eq)
                  </span>
                </div>
                <input
                  type="range"
                  min={currentLens.minFocalMm}
                  max={currentLens.maxFocalMm}
                  step={1}
                  disabled={currentLens.minFocalMm === currentLens.maxFocalMm}
                  value={settings.focalLengthMm}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, focalLengthMm: Number(e.target.value) }))
                  }
                  className="w-full accent-cyan-500 h-2 bg-slate-950 rounded-lg cursor-pointer disabled:opacity-50"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[24, 35, 50, 85, 105, 135, 200]
                    .filter((f) => f >= currentLens.minFocalMm && f <= currentLens.maxFocalMm)
                    .map((fl) => (
                      <button
                        key={fl}
                        type="button"
                        onClick={() => setSettings((p) => ({ ...p, focalLengthMm: fl }))}
                        className={`px-2 py-1 rounded text-[11px] font-mono transition ${
                          settings.focalLengthMm === fl
                            ? 'bg-cyan-500 text-slate-950 font-bold'
                            : 'bg-slate-950 border border-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        {fl}mm
                      </button>
                    ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-medium">Manual Focus Distance</span>
                  <span className="font-mono tabular-nums font-bold text-emerald-300">
                    {settings.focusDistanceM.toFixed(2)}m
                  </span>
                </div>
                <input
                  type="range"
                  min={0.35}
                  max={25}
                  step={0.05}
                  value={settings.focusDistanceM}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, focusDistanceM: Number(e.target.value) }))
                  }
                  className="w-full accent-emerald-500 h-2 bg-slate-950 rounded-lg cursor-pointer"
                />
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSettings((p) => ({
                        ...p,
                        focusDistanceM: currentScene.subjectDistanceDefaultM,
                      }))
                    }
                    className="px-2.5 py-1 rounded bg-emerald-600/25 border border-emerald-500/40 text-[11px] text-emerald-300 hover:bg-emerald-600/40 transition"
                  >
                    AF Lock Subject ({currentScene.subjectDistanceDefaultM}m)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings((p) => ({
                        ...p,
                        focusDistanceM: Math.min(25, metrics.hyperfocalDistanceM),
                      }))
                    }
                    className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[11px] text-slate-300 hover:text-white transition"
                  >
                    Set Hyperfocal ({metrics.hyperfocalDistanceM}m)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">Iris Blade Geometry (Bokeh Shape)</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {settings.apertureBlades} Blades
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[6, 9, 11].map((blades) => (
                    <button
                      key={blades}
                      type="button"
                      onClick={() => setSettings((p) => ({ ...p, apertureBlades: blades }))}
                      className={`py-1.5 rounded-lg text-xs font-mono border transition ${
                        settings.apertureBlades === blades
                          ? 'bg-indigo-600 border-indigo-400 text-white font-bold'
                          : 'bg-slate-950 border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      {blades}-Blade {blades === 11 ? '(Round)' : blades === 6 ? '(Hex)' : ''}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Deck 3: Sensor Size, Metering, White Balance & Picture Profile */}
          {deckTab === 'color' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Camera Sensor Format</label>
                  <select
                    value={settings.sensorId}
                    onChange={(e) => setSettings((p) => ({ ...p, sensorId: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    {CAMERA_SENSORS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-300 block mb-1">Light Metering Mode</label>
                  <select
                    value={settings.meteringMode}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, meteringMode: e.target.value as MeteringMode }))
                    }
                    className="w-full bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="evaluative">Evaluative / Matrix</option>
                    <option value="center">Center-Weighted</option>
                    <option value="spot">Spot (Click Reticle)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">White Balance</label>
                  <select
                    value={settings.whiteBalance}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        whiteBalance: e.target.value as WhiteBalancePreset,
                      }))
                    }
                    className="w-full bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="auto">Auto WB (AWB)</option>
                    <option value="daylight">Daylight (5500K)</option>
                    <option value="cloudy">Cloudy (6500K)</option>
                    <option value="shade">Shade (7500K)</option>
                    <option value="tungsten">Tungsten (3200K)</option>
                    <option value="fluorescent">Fluorescent (4000K)</option>
                    <option value="flash">Flash (5800K)</option>
                    <option value="custom">Custom Kelvin</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-300 block mb-1">Picture Profile</label>
                  <select
                    value={settings.pictureProfile}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        pictureProfile: e.target.value as PictureProfile,
                      }))
                    }
                    className="w-full bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="standard">Standard</option>
                    <option value="portrait">Portrait Soft Skin</option>
                    <option value="landscape">Landscape Vivid</option>
                    <option value="monochrome">B&amp;W Monochrome</option>
                    <option value="flat_log">Flat Log Profile</option>
                  </select>
                </div>
              </div>

              {settings.whiteBalance === 'custom' && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Custom Color Temperature</span>
                    <span className="font-mono tabular-nums text-amber-300">
                      {settings.customKelvin}K
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2500}
                    max={10000}
                    step={100}
                    value={settings.customKelvin}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, customKelvin: Number(e.target.value) }))
                    }
                    className="w-full accent-amber-500 h-2 bg-slate-950 rounded cursor-pointer"
                  />
                </div>
              )}

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">Tint Correction (Green / Magenta)</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    {settings.wbTint > 0 ? `+${settings.wbTint}` : settings.wbTint}
                  </span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={1}
                  value={settings.wbTint}
                  onChange={(e) => setSettings((p) => ({ ...p, wbTint: Number(e.target.value) }))}
                  className="w-full accent-indigo-500 h-1.5 bg-slate-950 rounded cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Deck 4: Guided Interactive Photography Challenges */}
          {deckTab === 'challenges' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Select Practical Challenge
                </label>
                <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {CAMERA_CHALLENGES.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setSelectedChallengeId(ch.id);
                        setShowHint(false);
                        handleSelectScene(ch.sceneId);
                      }}
                      className={`text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between transition ${
                        selectedChallengeId === ch.id
                          ? 'bg-indigo-950/60 border-indigo-400 text-white font-semibold'
                          : 'bg-slate-950/70 border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <span>{ch.title}</span>
                      <span className="text-[11px] text-slate-400">{ch.difficulty}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950 border border-white/10 rounded-xl p-3 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {activeChallenge.objective}
                  </p>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded shrink-0 ${
                      challengeEval.passed
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {challengeEval.passed ? 'Passed' : 'In Progress'}
                  </span>
                </div>

                <div className="space-y-1.5 pt-1 border-t border-white/10">
                  {challengeEval.checks.map((chk) => (
                    <div key={chk.label} className="flex items-center justify-between text-[11px]">
                      <span className={chk.ok ? 'text-emerald-300' : 'text-slate-400'}>
                        {chk.ok ? '✓ ' : '○ '}
                        {chk.label}
                      </span>
                      <span className="font-mono tabular-nums text-slate-300">{chk.detail}</span>
                    </div>
                  ))}
                </div>

                {showHint && (
                  <p className="text-[11px] text-cyan-200 bg-cyan-950/40 border border-cyan-500/30 rounded-lg px-2.5 py-2">
                    {activeChallenge.hint}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 transition"
                  >
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({
                        ...prev,
                        sceneId: activeChallenge.sceneId,
                        ...activeChallenge.recommendedSettings,
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-[11px] font-semibold text-white flex items-center gap-1.5 transition"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Apply Solution Rig</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bridge Card: Connect Camera Optics to AI Photography Studio */}
        <div className="bg-slate-900/90 border border-white/10 rounded-xl p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-white">Sync Optics to AI Photo Studio</h3>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
              {settings.focalLengthMm}mm · f/{metrics.effectiveAperture} ·{' '}
              {metrics.effectiveShutterLabel} · ISO {metrics.effectiveIso}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSyncRigToAIStudio(buildRigSummary(), false)}
              className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-medium text-slate-200 whitespace-nowrap transition"
            >
              Apply to Studio
            </button>
            <button
              type="button"
              onClick={() => onSyncRigToAIStudio(buildRigSummary(), true)}
              className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap transition"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Render AI Photo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpticalCameraSimulator;
