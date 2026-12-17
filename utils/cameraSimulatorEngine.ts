// TrueArtAvatar CamSim — Optical Physics, Exposure Triangle, Multi-Plane Renderer & Challenge Engine

export type ShootingMode = 'M' | 'Av' | 'Tv' | 'P' | 'AUTO';
export type MeteringMode = 'evaluative' | 'center' | 'spot';
export type WhiteBalancePreset =
  | 'auto'
  | 'daylight'
  | 'cloudy'
  | 'shade'
  | 'tungsten'
  | 'fluorescent'
  | 'flash'
  | 'custom';
export type PictureProfile = 'standard' | 'portrait' | 'landscape' | 'monochrome' | 'flat_log';
export type CompositionOverlay = 'none' | 'thirds' | 'golden' | 'diagonal' | 'crosshair';
export type SceneId =
  | 'pinwheel_park'
  | 'waterfall_gorge'
  | 'golden_cyclist'
  | 'night_trails'
  | 'studio_bokeh'
  | 'macro_watch';

export interface CameraSensorFormat {
  id: string;
  name: string;
  shortName: string;
  widthMm: number;
  heightMm: number;
  cropFactor: number;
  cocMm: number;
  baseDynamicRangeEv: number;
}

export interface LensProfile {
  id: string;
  name: string;
  minFocalMm: number;
  maxFocalMm: number;
  minAperture: number;
  maxAperture: number;
  blades: number;
  hasOIS: boolean;
}

export interface ShutterOption {
  seconds: number;
  label: string;
}

export interface CamSimSceneSpec {
  id: SceneId;
  name: string;
  environment: string;
  ev100: number; // Base scene luminance LV at ISO 100
  ambientKelvin: number;
  subjectDistanceDefaultM: number;
  foregroundDistanceM: number;
  backgroundDistanceM: number;
  motionSpeedScore: number; // 0 (static) to 10 (ultra-fast)
  lightingHint: string;
}

export interface CameraSimSettings {
  mode: ShootingMode;
  sceneId: SceneId;
  sensorId: string;
  lensId: string;
  focalLengthMm: number;
  apertureFStop: number;
  shutterSeconds: number;
  iso: number;
  autoIso: boolean;
  exposureCompEv: number; // -3.0 to +3.0
  focusDistanceM: number; // 0.35m to 30m
  meteringMode: MeteringMode;
  whiteBalance: WhiteBalancePreset;
  customKelvin: number;
  wbTint: number; // -10 (green) to +10 (magenta)
  pictureProfile: PictureProfile;
  tripodEnabled: boolean;
  ibisEnabled: boolean;
  ibisStops: number;
  ndFilterStops: number; // 0, 3, 6, 10 stops ND filter
  overlay: CompositionOverlay;
  showZebras: boolean;
  showFocusPeaking: boolean;
  spotPoint: { x: number; y: number }; // 0..1 normalized
  apertureBlades: number;
}

export interface OpticalMetricsResult {
  effectiveAperture: number;
  effectiveShutterSeconds: number;
  effectiveShutterLabel: string;
  effectiveIso: number;
  equivalentFocalMm: number;
  sceneEv100: number;
  ndAdjustedSceneEv100: number;
  cameraEv100: number;
  evDifference: number; // >0 overexposed, <0 underexposed
  safeHandholdShutterSec: number;
  handShakeRisk: 'safe' | 'borderline' | 'blur_risk';
  motionBlurAmount: number; // 0..1
  isoNoiseLevel: number; // 0..1
  dynamicRangeStops: number;
  hyperfocalDistanceM: number;
  nearFocusM: number;
  farFocusM: number | 'infinity';
  totalDofM: number | 'infinity';
  horizontalFovDeg: number;
  subjectBlurPx: number;
  backgroundBlurPx: number;
  foregroundBlurPx: number;
  kelvinUsed: number;
  kelvinRgbMultiplier: [number, number, number];
  exposureStatusLabel: 'Balanced' | 'Slightly Dark' | 'Underexposed' | 'Slightly Bright' | 'Overexposed';
}

export interface HistogramSummary {
  r: number[];
  g: number[];
  b: number[];
  luma: number[];
  clippedHighlightsPct: number;
  crushedShadowsPct: number;
  meanLumaPct: number;
}

export interface CameraChallengeSpec {
  id: string;
  title: string;
  sceneId: SceneId;
  difficulty: 'Beginner' | 'Intermediate' | 'Master';
  objective: string;
  hint: string;
  recommendedSettings: Partial<CameraSimSettings>;
}

export interface ChallengeEvaluation {
  passed: boolean;
  checks: { label: string; ok: boolean; detail: string }[];
}

export const APERTURE_STOPS: number[] = [
  1.2, 1.4, 1.8, 2.0, 2.4, 2.8, 3.5, 4.0, 4.5, 5.6, 6.3, 7.1, 8.0, 9.0, 10.0, 11.0, 13.0, 14.0, 16.0, 18.0, 20.0, 22.0,
];

export const SHUTTER_STOPS: ShutterOption[] = [
  { seconds: 1 / 4000, label: '1/4000s' },
  { seconds: 1 / 3200, label: '1/3200s' },
  { seconds: 1 / 2500, label: '1/2500s' },
  { seconds: 1 / 2000, label: '1/2000s' },
  { seconds: 1 / 1600, label: '1/1600s' },
  { seconds: 1 / 1250, label: '1/1250s' },
  { seconds: 1 / 1000, label: '1/1000s' },
  { seconds: 1 / 800, label: '1/800s' },
  { seconds: 1 / 640, label: '1/640s' },
  { seconds: 1 / 500, label: '1/500s' },
  { seconds: 1 / 400, label: '1/400s' },
  { seconds: 1 / 320, label: '1/320s' },
  { seconds: 1 / 250, label: '1/250s' },
  { seconds: 1 / 200, label: '1/200s' },
  { seconds: 1 / 160, label: '1/160s' },
  { seconds: 1 / 125, label: '1/125s' },
  { seconds: 1 / 100, label: '1/100s' },
  { seconds: 1 / 80, label: '1/80s' },
  { seconds: 1 / 60, label: '1/60s' },
  { seconds: 1 / 50, label: '1/50s' },
  { seconds: 1 / 40, label: '1/40s' },
  { seconds: 1 / 30, label: '1/30s' },
  { seconds: 1 / 25, label: '1/25s' },
  { seconds: 1 / 20, label: '1/20s' },
  { seconds: 1 / 15, label: '1/15s' },
  { seconds: 1 / 13, label: '1/13s' },
  { seconds: 1 / 10, label: '1/10s' },
  { seconds: 1 / 8, label: '1/8s' },
  { seconds: 1 / 6, label: '1/6s' },
  { seconds: 1 / 5, label: '1/5s' },
  { seconds: 1 / 4, label: '1/4s' },
  { seconds: 0.3, label: '0.3s' },
  { seconds: 0.4, label: '0.4s' },
  { seconds: 0.5, label: '0.5s' },
  { seconds: 0.6, label: '0.6s' },
  { seconds: 0.8, label: '0.8s' },
  { seconds: 1.0, label: '1.0s' },
  { seconds: 1.3, label: '1.3s' },
  { seconds: 1.6, label: '1.6s' },
  { seconds: 2.0, label: '2.0s' },
  { seconds: 2.5, label: '2.5s' },
  { seconds: 3.2, label: '3.2s' },
  { seconds: 4.0, label: '4.0s' },
  { seconds: 5.0, label: '5.0s' },
  { seconds: 6.0, label: '6.0s' },
  { seconds: 8.0, label: '8.0s' },
  { seconds: 10.0, label: '10s' },
  { seconds: 15.0, label: '15s' },
  { seconds: 30.0, label: '30s' },
];

export const ISO_STOPS: number[] = [
  100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400, 8000, 10000, 12800, 16000, 20000, 25600,
];

export const CAMERA_SENSORS: CameraSensorFormat[] = [
  { id: 'full_frame', name: 'Full Frame 35mm', shortName: 'FF 35mm', widthMm: 36, heightMm: 24, cropFactor: 1.0, cocMm: 0.03, baseDynamicRangeEv: 14.5 },
  { id: 'aps_c', name: 'APS-C Crop (1.5x)', shortName: 'APS-C', widthMm: 23.5, heightMm: 15.6, cropFactor: 1.53, cocMm: 0.02, baseDynamicRangeEv: 13.8 },
  { id: 'mft', name: 'Micro Four Thirds (2.0x)', shortName: 'MFT', widthMm: 17.3, heightMm: 13.0, cropFactor: 2.0, cocMm: 0.015, baseDynamicRangeEv: 13.1 },
  { id: 'one_inch', name: '1-Inch Compact (2.7x)', shortName: '1" Type', widthMm: 13.2, heightMm: 8.8, cropFactor: 2.73, cocMm: 0.011, baseDynamicRangeEv: 12.2 },
  { id: 'medium_format', name: 'Medium Format (44x33mm)', shortName: 'MF 44x33', widthMm: 43.8, heightMm: 32.9, cropFactor: 0.79, cocMm: 0.038, baseDynamicRangeEv: 15.2 },
];

export const LENS_PROFILES: LensProfile[] = [
  { id: 'lab_all_in_one', name: '18-200mm f/1.2-22 Lab Master', minFocalMm: 18, maxFocalMm: 200, minAperture: 1.2, maxAperture: 22, blades: 9, hasOIS: true },
  { id: 'zoom_24_70', name: '24-70mm f/2.8 Standard Pro', minFocalMm: 24, maxFocalMm: 70, minAperture: 2.8, maxAperture: 22, blades: 9, hasOIS: false },
  { id: 'prime_50', name: '50mm f/1.2 Reference Prime', minFocalMm: 50, maxFocalMm: 50, minAperture: 1.2, maxAperture: 16, blades: 11, hasOIS: false },
  { id: 'prime_85', name: '85mm f/1.4 Portrait Prime', minFocalMm: 85, maxFocalMm: 85, minAperture: 1.4, maxAperture: 16, blades: 9, hasOIS: false },
  { id: 'tele_70_200', name: '70-200mm f/2.8 Telephoto', minFocalMm: 70, maxFocalMm: 200, minAperture: 2.8, maxAperture: 22, blades: 9, hasOIS: true },
  { id: 'kit_18_55', name: '18-55mm f/3.5-5.6 Compact Kit', minFocalMm: 18, maxFocalMm: 55, minAperture: 3.5, maxAperture: 22, blades: 7, hasOIS: true },
];

export const CAMSIM_SCENES: CamSimSceneSpec[] = [
  {
    id: 'pinwheel_park',
    name: 'Sunny Park & Spinning Pinwheel',
    environment: 'Bright Sunlit Lawn • LV 14.5',
    ev100: 14.5,
    ambientKelvin: 5600,
    subjectDistanceDefaultM: 2.5,
    foregroundDistanceM: 1.1,
    backgroundDistanceM: 18,
    motionSpeedScore: 8,
    lightingHint: 'Direct afternoon sunlight (Sunny 16 baseline)',
  },
  {
    id: 'waterfall_gorge',
    name: 'Forest Cascade Waterfall',
    environment: 'Overcast Canopy • LV 11.5',
    ev100: 11.5,
    ambientKelvin: 6500,
    subjectDistanceDefaultM: 5.5,
    foregroundDistanceM: 1.6,
    backgroundDistanceM: 24,
    motionSpeedScore: 7,
    lightingHint: 'Diffused forest overcast; try ND filter for silky water',
  },
  {
    id: 'golden_cyclist',
    name: 'Golden Hour Street Cyclist',
    environment: 'Warm Sunset Boulevard • LV 11.0',
    ev100: 11.0,
    ambientKelvin: 3900,
    subjectDistanceDefaultM: 4.5,
    foregroundDistanceM: 1.8,
    backgroundDistanceM: 32,
    motionSpeedScore: 9,
    lightingHint: 'Warm directional backlight with urban bokeh reflections',
  },
  {
    id: 'night_trails',
    name: 'City Night Avenue & Light Trails',
    environment: 'Urban Night • LV 4.5',
    ev100: 4.5,
    ambientKelvin: 3300,
    subjectDistanceDefaultM: 9.0,
    foregroundDistanceM: 3.0,
    backgroundDistanceM: 55,
    motionSpeedScore: 10,
    lightingHint: 'Low light streetlights & moving traffic headlamps',
  },
  {
    id: 'studio_bokeh',
    name: 'Indoor Portrait & Specular Bokeh',
    environment: 'Studio Key + Fairy Lights • LV 7.5',
    ev100: 7.5,
    ambientKelvin: 4800,
    subjectDistanceDefaultM: 2.0,
    foregroundDistanceM: 0.9,
    backgroundDistanceM: 7.5,
    motionSpeedScore: 1,
    lightingHint: 'Soft studio key light with specular background orbs',
  },
  {
    id: 'macro_watch',
    name: 'Macro Precision Chronometer Bench',
    environment: 'Diffused Tabletop Softbox • LV 10.0',
    ev100: 10.0,
    ambientKelvin: 5200,
    subjectDistanceDefaultM: 0.45,
    foregroundDistanceM: 0.25,
    backgroundDistanceM: 1.8,
    motionSpeedScore: 3,
    lightingHint: 'Close-range shallow focal plane with sweeping watch second-hand',
  },
];

export const WHITE_BALANCE_KELVINS: Record<WhiteBalancePreset, number> = {
  auto: 5500,
  daylight: 5500,
  cloudy: 6500,
  shade: 7500,
  tungsten: 3200,
  fluorescent: 4000,
  flash: 5800,
  custom: 5500,
};

export const CAMERA_CHALLENGES: CameraChallengeSpec[] = [
  {
    id: 'freeze_pinwheel',
    title: '1. Freeze Fast Motion',
    sceneId: 'pinwheel_park',
    difficulty: 'Beginner',
    objective: 'Freeze the spinning pinwheel blades crisp & razor-sharp with clean, balanced exposure.',
    hint: 'Set Shutter Speed to 1/1000s or faster, open Aperture around f/2.8–f/4, and keep ISO at 100–400.',
    recommendedSettings: { mode: 'Tv', shutterSeconds: 1 / 1250, apertureFStop: 2.8, iso: 200, focusDistanceM: 2.5, ndFilterStops: 0 },
  },
  {
    id: 'sunlit_bokeh',
    title: '2. Creamy Bokeh in Bright Sun',
    sceneId: 'pinwheel_park',
    difficulty: 'Beginner',
    objective: 'Isolate the subject at f/1.8 or wider in bright daylight without blowing out highlights.',
    hint: 'Drop Aperture to f/1.4–f/1.8, lock ISO at 100, and raise Shutter Speed toward 1/3200s–1/4000s (or add 3-stop ND).',
    recommendedSettings: { mode: 'Av', apertureFStop: 1.4, shutterSeconds: 1 / 4000, iso: 100, focusDistanceM: 2.5, ndFilterStops: 3 },
  },
  {
    id: 'silky_waterfall',
    title: '3. Silky Waterfall Long Exposure',
    sceneId: 'waterfall_gorge',
    difficulty: 'Intermediate',
    objective: 'Smooth cascading water into silky mist using 0.5s+ shutter speed without camera shake or overexposure.',
    hint: 'Enable Tripod Mount, slow Shutter to 0.5s–1.0s, stop down to f/11–f/16, keep ISO 100, and engage 3–6 stop ND filter.',
    recommendedSettings: { mode: 'M', shutterSeconds: 0.8, apertureFStop: 11, iso: 100, tripodEnabled: true, ndFilterStops: 6, focusDistanceM: 5.5 },
  },
  {
    id: 'night_trails_clean',
    title: '4. Noise-Free Night Light Trails',
    sceneId: 'night_trails',
    difficulty: 'Intermediate',
    objective: 'Capture sweeping city traffic light ribbons with minimal ISO grain and zero camera shake.',
    hint: 'Mount on Tripod, hold Shutter open >= 2.0s, lock ISO <= 400, and balance exposure around f/5.6–f/8.',
    recommendedSettings: { mode: 'M', shutterSeconds: 2.5, apertureFStop: 5.6, iso: 200, tripodEnabled: true, ndFilterStops: 0, focusDistanceM: 9.0 },
  },
  {
    id: 'portrait_orbs',
    title: '5. Studio Circular Bokeh Orbs',
    sceneId: 'studio_bokeh',
    difficulty: 'Beginner',
    objective: 'Create dramatic glowing background bokeh discs behind the studio portrait with accurate skin exposure.',
    hint: 'Use 85mm+ focal length, shoot wide open at f/1.4–f/2.0, focus accurately at 2.0m, and match shutter/ISO for 0.0 EV.',
    recommendedSettings: { mode: 'Av', focalLengthMm: 85, apertureFStop: 1.4, shutterSeconds: 1 / 125, iso: 400, focusDistanceM: 2.0, ndFilterStops: 0 },
  },
  {
    id: 'street_hyperfocal',
    title: '6. Telephoto Compression Shot',
    sceneId: 'golden_cyclist',
    difficulty: 'Master',
    objective: 'Compress sunset street distance with >= 105mm focal length while freezing the cyclist cleanly.',
    hint: 'Zoom to 105mm–135mm, keep Shutter <= 1/500s to prevent telephoto motion blur, and compensate exposure cleanly.',
    recommendedSettings: { mode: 'M', focalLengthMm: 135, shutterSeconds: 1 / 640, apertureFStop: 2.8, iso: 400, focusDistanceM: 4.5, ndFilterStops: 0 },
  },
];

export const DEFAULT_CAMSIM_SETTINGS: CameraSimSettings = {
  mode: 'M',
  sceneId: 'pinwheel_park',
  sensorId: 'full_frame',
  lensId: 'lab_all_in_one',
  focalLengthMm: 50,
  apertureFStop: 2.8,
  shutterSeconds: 1 / 500,
  iso: 100,
  autoIso: false,
  exposureCompEv: 0,
  focusDistanceM: 2.5,
  meteringMode: 'evaluative',
  whiteBalance: 'auto',
  customKelvin: 5500,
  wbTint: 0,
  pictureProfile: 'standard',
  tripodEnabled: false,
  ibisEnabled: true,
  ibisStops: 4,
  ndFilterStops: 0,
  overlay: 'thirds',
  showZebras: false,
  showFocusPeaking: false,
  spotPoint: { x: 0.5, y: 0.48 },
  apertureBlades: 9,
};

export function findClosestAperture(targetF: number, minF: number = 1.2, maxF: number = 22): number {
  const valid = APERTURE_STOPS.filter((f) => f >= minF - 0.05 && f <= maxF + 0.05);
  const pool = valid.length ? valid : APERTURE_STOPS;
  let best = pool[0];
  let bestDiff = Math.abs(Math.log2(targetF) - Math.log2(best));
  for (const f of pool) {
    const d = Math.abs(Math.log2(targetF) - Math.log2(f));
    if (d < bestDiff) {
      best = f;
      bestDiff = d;
    }
  }
  return best;
}

export function findClosestShutter(targetSec: number): ShutterOption {
  let best = SHUTTER_STOPS[0];
  let bestDiff = Math.abs(Math.log2(targetSec) - Math.log2(best.seconds));
  for (const s of SHUTTER_STOPS) {
    const d = Math.abs(Math.log2(targetSec) - Math.log2(s.seconds));
    if (d < bestDiff) {
      best = s;
      bestDiff = d;
    }
  }
  return best;
}

export function findClosestIso(targetIso: number): number {
  let best = ISO_STOPS[0];
  let bestDiff = Math.abs(Math.log2(targetIso) - Math.log2(best));
  for (const iso of ISO_STOPS) {
    const d = Math.abs(Math.log2(targetIso) - Math.log2(iso));
    if (d < bestDiff) {
      best = iso;
      bestDiff = d;
    }
  }
  return best;
}

export function formatShutterLabel(seconds: number): string {
  return findClosestShutter(seconds).label;
}

// Convert color temperature ratio (camera WB vs scene ambient Kelvin) to RGB multipliers
export function computeKelvinShiftRgb(
  sceneAmbientKelvin: number,
  cameraKelvin: number,
  tint: number
): [number, number, number] {
  // If camera Kelvin > scene Kelvin -> warmer image; if < scene Kelvin -> cooler image
  const deltaK = (cameraKelvin - sceneAmbientKelvin) / 3500;
  const r = Math.max(0.68, Math.min(1.42, 1 + deltaK * 0.24));
  const b = Math.max(0.68, Math.min(1.42, 1 - deltaK * 0.26));
  const g = Math.max(0.75, Math.min(1.25, 1 - (tint / 10) * 0.1));
  return [Number(r.toFixed(3)), Number(g.toFixed(3)), Number(b.toFixed(3))];
}

export function solveCameraOptics(settings: CameraSimSettings): OpticalMetricsResult {
  const sensor = CAMERA_SENSORS.find((s) => s.id === settings.sensorId) || CAMERA_SENSORS[0];
  const lens = LENS_PROFILES.find((l) => l.id === settings.lensId) || LENS_PROFILES[0];
  const scene = CAMSIM_SCENES.find((sc) => sc.id === settings.sceneId) || CAMSIM_SCENES[0];

  const focal = Math.max(lens.minFocalMm, Math.min(lens.maxFocalMm, settings.focalLengthMm));
  const clampedUserAperture = findClosestAperture(settings.apertureFStop, lens.minAperture, lens.maxAperture);

  // Effective scene luminance factoring metering spot adjustment & ND filter
  let meteringOffsetEv = 0;
  if (settings.meteringMode === 'spot') {
    // Upper sky area is brighter (+1.4 EV), deep lower corners darker (-0.8 EV)
    if (settings.spotPoint.y < 0.28) meteringOffsetEv = 1.3;
    else if (settings.spotPoint.y > 0.72) meteringOffsetEv = -0.8;
    else meteringOffsetEv = 0.15;
  } else if (settings.meteringMode === 'center') {
    meteringOffsetEv = 0.1;
  }

  const sceneEv100 = scene.ev100 + meteringOffsetEv;
  const ndAdjustedSceneEv100 = sceneEv100 - settings.ndFilterStops;
  const targetEv100 = ndAdjustedSceneEv100 - settings.exposureCompEv;

  let effectiveAperture = clampedUserAperture;
  let effectiveShutterSeconds = settings.shutterSeconds;
  let effectiveIso = settings.iso;

  const evFromCamera = (N: number, t: number, isoVal: number) =>
    Math.log2((N * N) / t) - Math.log2(isoVal / 100);

  if (settings.mode === 'Av') {
    // User fixes aperture, camera calculates shutter speed
    if (settings.autoIso) {
      effectiveIso = 100;
    }
    const desiredT = (effectiveAperture * effectiveAperture) / Math.pow(2, targetEv100 + Math.log2(effectiveIso / 100));
    const snapped = findClosestShutter(desiredT);
    effectiveShutterSeconds = snapped.seconds;
    if (settings.autoIso) {
      const safeLimit = 1 / Math.max(60, focal * sensor.cropFactor);
      if (!settings.tripodEnabled && effectiveShutterSeconds > safeLimit) {
        effectiveShutterSeconds = findClosestShutter(safeLimit).seconds;
        const neededIso = 100 * ((effectiveAperture * effectiveAperture) / effectiveShutterSeconds) / Math.pow(2, targetEv100);
        effectiveIso = findClosestIso(Math.max(100, Math.min(25600, neededIso)));
      }
    }
  } else if (settings.mode === 'Tv') {
    if (settings.autoIso) {
      effectiveIso = 100;
    }
    const desiredN = Math.sqrt(effectiveShutterSeconds * Math.pow(2, targetEv100 + Math.log2(effectiveIso / 100)));
    effectiveAperture = findClosestAperture(desiredN, lens.minAperture, lens.maxAperture);
    if (settings.autoIso) {
      const actualEv = evFromCamera(effectiveAperture, effectiveShutterSeconds, 100);
      const deficit = actualEv - targetEv100;
      if (Math.abs(deficit) > 0.35) {
        effectiveIso = findClosestIso(Math.max(100, Math.min(25600, 100 * Math.pow(2, deficit))));
      }
    }
  } else if (settings.mode === 'P' || settings.mode === 'AUTO') {
    effectiveIso = settings.mode === 'AUTO' || settings.autoIso ? 100 : settings.iso;
    // Program AE aims for safe handhold shutter first, balanced around f/2.8..f/8
    const minSafeT = 1 / Math.max(60, focal * sensor.cropFactor * 1.2);
    let candidateN = 4.0;
    if (targetEv100 < 9) candidateN = Math.max(lens.minAperture, 2.0);
    if (targetEv100 > 13.5) candidateN = 8.0;
    effectiveAperture = findClosestAperture(candidateN, lens.minAperture, lens.maxAperture);
    let candidateT = (effectiveAperture * effectiveAperture) / Math.pow(2, targetEv100 + Math.log2(effectiveIso / 100));
    if (candidateT > minSafeT && !settings.tripodEnabled) {
      effectiveAperture = lens.minAperture;
      candidateT = (effectiveAperture * effectiveAperture) / Math.pow(2, targetEv100 + Math.log2(effectiveIso / 100));
      if (candidateT > minSafeT && (settings.mode === 'AUTO' || settings.autoIso)) {
        candidateT = minSafeT;
        const isoNeeded = 100 * ((effectiveAperture * effectiveAperture) / candidateT) / Math.pow(2, targetEv100);
        effectiveIso = findClosestIso(Math.max(100, Math.min(12800, isoNeeded)));
      }
    }
    effectiveShutterSeconds = findClosestShutter(candidateT).seconds;
  } else if (settings.mode === 'M' && settings.autoIso) {
    const evAt100 = evFromCamera(effectiveAperture, effectiveShutterSeconds, 100);
    const isoNeeded = 100 * Math.pow(2, evAt100 - targetEv100);
    effectiveIso = findClosestIso(Math.max(100, Math.min(25600, isoNeeded)));
  }

  const cameraEv100 = evFromCamera(effectiveAperture, effectiveShutterSeconds, effectiveIso);
  // Positive evDifference means camera lets in MORE light than scene needs -> overexposed
  const evDifference = ndAdjustedSceneEv100 - cameraEv100;

  // Handhold blur safety calculation
  const equivalentFocalMm = Math.round(focal * sensor.cropFactor);
  const stabilizationFactor = settings.ibisEnabled ? Math.pow(2, Math.min(5, settings.ibisStops) * 0.65) : 1;
  const safeHandholdShutterSec = settings.tripodEnabled
    ? 60
    : stabilizationFactor / Math.max(20, equivalentFocalMm);

  let handShakeRisk: 'safe' | 'borderline' | 'blur_risk' = 'safe';
  if (!settings.tripodEnabled) {
    if (effectiveShutterSeconds > safeHandholdShutterSec * 2.1) {
      handShakeRisk = 'blur_risk';
    } else if (effectiveShutterSeconds > safeHandholdShutterSec * 1.05) {
      handShakeRisk = 'borderline';
    }
  }

  // Subject motion blur factor (0 crisp -> 1 silky smear)
  const motionExposureFactor = (effectiveShutterSeconds * scene.motionSpeedScore) / 0.14;
  const motionBlurAmount = Math.max(0, Math.min(1, Math.log10(1 + motionExposureFactor * 4) / 2.2));

  // ISO noise & dynamic range physics
  const isoStopsAbove100 = Math.max(0, Math.log2(effectiveIso / 100));
  const sensorPenalty = (sensor.cropFactor - 1) * 0.08;
  const isoNoiseLevel = Math.max(0, Math.min(1, isoStopsAbove100 / 8.2 + sensorPenalty * (isoStopsAbove100 > 1 ? 1 : 0)));
  const dynamicRangeStops = Math.max(6.5, Number((sensor.baseDynamicRangeEv - isoStopsAbove100 * 0.65).toFixed(1)));

  // Thin-lens Depth of Field math
  const sMm = settings.focusDistanceM * 1000;
  const hyperfocalMm = (focal * focal) / (effectiveAperture * sensor.cocMm) + focal;
  const hyperfocalDistanceM = Number((hyperfocalMm / 1000).toFixed(2));
  const nearLimitMm = (sMm * (hyperfocalMm - focal)) / Math.max(1, hyperfocalMm + sMm - 2 * focal);
  const nearFocusM = Number(Math.max(0.05, nearLimitMm / 1000).toFixed(2));

  let farFocusM: number | 'infinity' = 'infinity';
  let totalDofM: number | 'infinity' = 'infinity';
  if (sMm < hyperfocalMm - focal) {
    const farMm = (sMm * (hyperfocalMm - focal)) / Math.max(1, hyperfocalMm - sMm);
    farFocusM = Number(Math.max(nearFocusM, farMm / 1000).toFixed(2));
    totalDofM = Number((farFocusM - nearFocusM).toFixed(2));
  }

  // Blur pixel radii for canvas planes (background, hero subject, foreground)
  const cocAtPlane = (planeDistM: number) => {
    const planeMm = planeDistM * 1000;
    const rawBlurMm = Math.abs(((focal * focal) / effectiveAperture) * ((planeMm - sMm) / Math.max(1, sMm * planeMm)));
    // Scale sensor mm into aesthetic viewfinder px radius (0..26px)
    return Math.min(26, Math.max(0, (rawBlurMm / Math.max(0.008, sensor.cocMm)) * 0.85));
  };

  const subjectBlurPx = Number(cocAtPlane(scene.subjectDistanceDefaultM).toFixed(2));
  const backgroundBlurPx = Number(cocAtPlane(scene.backgroundDistanceM).toFixed(2));
  const foregroundBlurPx = Number(cocAtPlane(scene.foregroundDistanceM).toFixed(2));

  const horizontalFovDeg = Number((2 * Math.atan(sensor.widthMm / (2 * focal)) * (180 / Math.PI)).toFixed(1));

  const kelvinUsed =
    settings.whiteBalance === 'auto'
      ? scene.ambientKelvin
      : settings.whiteBalance === 'custom'
      ? settings.customKelvin
      : WHITE_BALANCE_KELVINS[settings.whiteBalance];
  const kelvinRgbMultiplier = computeKelvinShiftRgb(scene.ambientKelvin, kelvinUsed, settings.wbTint);

  let exposureStatusLabel: OpticalMetricsResult['exposureStatusLabel'] = 'Balanced';
  if (evDifference < -1.1) exposureStatusLabel = 'Underexposed';
  else if (evDifference < -0.4) exposureStatusLabel = 'Slightly Dark';
  else if (evDifference > 1.1) exposureStatusLabel = 'Overexposed';
  else if (evDifference > 0.4) exposureStatusLabel = 'Slightly Bright';

  return {
    effectiveAperture,
    effectiveShutterSeconds,
    effectiveShutterLabel: formatShutterLabel(effectiveShutterSeconds),
    effectiveIso,
    equivalentFocalMm,
    sceneEv100: Number(sceneEv100.toFixed(1)),
    ndAdjustedSceneEv100: Number(ndAdjustedSceneEv100.toFixed(1)),
    cameraEv100: Number(cameraEv100.toFixed(1)),
    evDifference: Number(evDifference.toFixed(2)),
    safeHandholdShutterSec,
    handShakeRisk,
    motionBlurAmount,
    isoNoiseLevel,
    dynamicRangeStops,
    hyperfocalDistanceM,
    nearFocusM,
    farFocusM,
    totalDofM,
    horizontalFovDeg,
    subjectBlurPx,
    backgroundBlurPx,
    foregroundBlurPx,
    kelvinUsed,
    kelvinRgbMultiplier,
    exposureStatusLabel,
  };
}

export function evaluateCameraChallenge(
  challenge: CameraChallengeSpec,
  settings: CameraSimSettings,
  metrics: OpticalMetricsResult
): ChallengeEvaluation {
  const balancedExposure = Math.abs(metrics.evDifference) <= 0.75;
  const stableHands = metrics.handShakeRisk !== 'blur_risk';

  if (challenge.id === 'freeze_pinwheel') {
    const fastShutter = metrics.effectiveShutterSeconds <= 1 / 1000;
    const onSubject = settings.sceneId === 'pinwheel_park' && Math.abs(settings.focusDistanceM - 2.5) <= 1.0;
    const checks = [
      { label: 'Correct Scene (Spinning Pinwheel)', ok: settings.sceneId === 'pinwheel_park', detail: settings.sceneId === 'pinwheel_park' ? 'Active' : 'Switch scene' },
      { label: 'Shutter <= 1/1000s', ok: fastShutter, detail: metrics.effectiveShutterLabel },
      { label: 'Focus on Subject (~2.5m)', ok: onSubject, detail: `${settings.focusDistanceM.toFixed(1)}m` },
      { label: 'Balanced Exposure (+/-0.7 EV)', ok: balancedExposure, detail: `${metrics.evDifference >= 0 ? '+' : ''}${metrics.evDifference.toFixed(1)} EV` },
    ];
    return { passed: checks.every((c) => c.ok), checks };
  }

  if (challenge.id === 'sunlit_bokeh') {
    const wideAperture = metrics.effectiveAperture <= 2.0;
    const cleanIso = metrics.effectiveIso <= 200;
    const checks = [
      { label: 'Aperture <= f/2.0', ok: wideAperture, detail: `f/${metrics.effectiveAperture}` },
      { label: 'Low ISO <= 200', ok: cleanIso, detail: `ISO ${metrics.effectiveIso}` },
      { label: 'Balanced Exposure (+/-0.7 EV)', ok: balancedExposure, detail: `${metrics.evDifference >= 0 ? '+' : ''}${metrics.evDifference.toFixed(1)} EV` },
    ];
    return { passed: checks.every((c) => c.ok), checks };
  }

  if (challenge.id === 'silky_waterfall') {
    const slowShutter = metrics.effectiveShutterSeconds >= 0.45;
    const checks = [
      { label: 'Waterfall Scene Active', ok: settings.sceneId === 'waterfall_gorge', detail: settings.sceneId === 'waterfall_gorge' ? 'Active' : 'Switch scene' },
      { label: 'Slow Shutter >= 0.5s', ok: slowShutter, detail: metrics.effectiveShutterLabel },
      { label: 'Tripod Stabilized', ok: settings.tripodEnabled, detail: settings.tripodEnabled ? 'Tripod ON' : 'Enable Tripod' },
      { label: 'Balanced Exposure (+/-0.7 EV)', ok: balancedExposure, detail: `${metrics.evDifference >= 0 ? '+' : ''}${metrics.evDifference.toFixed(1)} EV` },
    ];
    return { passed: checks.every((c) => c.ok), checks };
  }

  if (challenge.id === 'night_trails_clean') {
    const longShutter = metrics.effectiveShutterSeconds >= 1.6;
    const lowNoiseIso = metrics.effectiveIso <= 400;
    const checks = [
      { label: 'Night Avenue Scene', ok: settings.sceneId === 'night_trails', detail: settings.sceneId === 'night_trails' ? 'Active' : 'Switch scene' },
      { label: 'Long Shutter >= 1.6s', ok: longShutter, detail: metrics.effectiveShutterLabel },
      { label: 'Low Grain ISO <= 400', ok: lowNoiseIso, detail: `ISO ${metrics.effectiveIso}` },
      { label: 'Tripod Stabilized', ok: settings.tripodEnabled, detail: settings.tripodEnabled ? 'Tripod ON' : 'Enable Tripod' },
      { label: 'Exposure Within +/-1.0 EV', ok: Math.abs(metrics.evDifference) <= 1.0, detail: `${metrics.evDifference >= 0 ? '+' : ''}${metrics.evDifference.toFixed(1)} EV` },
    ];
    return { passed: checks.every((c) => c.ok), checks };
  }

  if (challenge.id === 'portrait_orbs') {
    const teleLens = settings.focalLengthMm >= 75;
    const wideOpen = metrics.effectiveAperture <= 2.2;
    const crispSubject = metrics.subjectBlurPx <= 1.2;
    const checks = [
      { label: 'Studio Bokeh Scene', ok: settings.sceneId === 'studio_bokeh', detail: settings.sceneId === 'studio_bokeh' ? 'Active' : 'Switch scene' },
      { label: 'Focal Length >= 75mm', ok: teleLens, detail: `${settings.focalLengthMm}mm` },
      { label: 'Aperture <= f/2.2', ok: wideOpen, detail: `f/${metrics.effectiveAperture}` },
      { label: 'Crisp Focus on Portrait', ok: crispSubject, detail: `${settings.focusDistanceM.toFixed(1)}m` },
      { label: 'Balanced Exposure', ok: balancedExposure, detail: `${metrics.evDifference >= 0 ? '+' : ''}${metrics.evDifference.toFixed(1)} EV` },
    ];
    return { passed: checks.every((c) => c.ok), checks };
  }

  // street_hyperfocal (Telephoto Compression Shot)
  const checks = [
    { label: 'Golden Cyclist Scene', ok: settings.sceneId === 'golden_cyclist', detail: settings.sceneId === 'golden_cyclist' ? 'Active' : 'Switch scene' },
    { label: 'Focal Length >= 105mm', ok: settings.focalLengthMm >= 105, detail: `${settings.focalLengthMm}mm` },
    { label: 'Shutter <= 1/500s', ok: metrics.effectiveShutterSeconds <= 1 / 500, detail: metrics.effectiveShutterLabel },
    { label: 'No Camera Shake', ok: stableHands, detail: stableHands ? 'Stable' : 'Shake Blur' },
    { label: 'Balanced Exposure', ok: balancedExposure, detail: `${metrics.evDifference >= 0 ? '+' : ''}${metrics.evDifference.toFixed(1)} EV` },
  ];
  return { passed: checks.every((c) => c.ok), checks };
}

// --- Offscreen Scratch Canvas Cache for Multi-Plane Optical Composition ---
interface LayerCanvases {
  bg: HTMLCanvasElement;
  subj: HTMLCanvasElement;
  fg: HTMLCanvasElement;
  out: HTMLCanvasElement;
  histSample: HTMLCanvasElement;
}

const layerCache = new WeakMap<HTMLCanvasElement, LayerCanvases>();

function getOrCreateLayers(mainCanvas: HTMLCanvasElement, w: number, h: number): LayerCanvases {
  let cached = layerCache.get(mainCanvas);
  if (!cached) {
    const mk = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    };
    const histSample = document.createElement('canvas');
    histSample.width = 128;
    histSample.height = 80;
    cached = { bg: mk(), subj: mk(), fg: mk(), out: mk(), histSample };
    layerCache.set(mainCanvas, cached);
  } else if (cached.bg.width !== w || cached.bg.height !== h) {
    cached.bg.width = w;
    cached.bg.height = h;
    cached.subj.width = w;
    cached.subj.height = h;
    cached.fg.width = w;
    cached.fg.height = h;
    cached.out.width = w;
    cached.out.height = h;
  }
  return cached;
}

function drawPolygonBokehOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  blades: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  if (blades >= 11 || radius < 4) {
    ctx.arc(x, y, radius, 0, Math.PI * 2);
  } else {
    for (let i = 0; i < blades; i++) {
      const a = (i / blades) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.fill();
  ctx.lineWidth = Math.max(1, radius * 0.12);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.stroke();
  ctx.restore();
}

function drawPinwheelParkBackground(ctx: CanvasRenderingContext2D, w: number, h: number, timeSec: number, bokehRadius: number, blades: number) {
  // Bright summer sky + clouds
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(0.55, '#bae6fd');
  sky.addColorStop(1, '#fef9c3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.64);

  // Sun disc
  ctx.fillStyle = 'rgba(255, 250, 220, 0.9)';
  ctx.beginPath();
  ctx.arc(w * 0.82, h * 0.16, 26, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds
  const cloudDrift = (timeSec * 8) % (w + 200);
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  [0.2, 0.55, 0.85].forEach((offset, idx) => {
    const cx = ((offset * w + cloudDrift) % (w + 180)) - 90;
    const cy = h * (0.14 + idx * 0.06);
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 35, cy - 8, 45, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Distant rolling hills
  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.6);
  ctx.quadraticCurveTo(w * 0.28, h * 0.48, w * 0.6, h * 0.57);
  ctx.quadraticCurveTo(w * 0.85, h * 0.62, w, h * 0.53);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Midground trees + park gazebo silhouettes
  const treePositions = [0.12, 0.24, 0.72, 0.88];
  treePositions.forEach((px, i) => {
    const tx = w * px;
    const ty = h * 0.57;
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(tx - 6, ty - 20, 12, 65);
    ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#166534';
    ctx.beginPath();
    ctx.arc(tx, ty - 45, 42, 0, Math.PI * 2);
    ctx.arc(tx - 24, ty - 28, 30, 0, Math.PI * 2);
    ctx.arc(tx + 24, ty - 28, 30, 0, Math.PI * 2);
    ctx.fill();

    // Sunlit leaf specular bokeh dots
    const specR = Math.max(4, bokehRadius * 1.15);
    drawPolygonBokehOrb(ctx, tx - 14, ty - 48, specR, blades, '#fef08a', 0.45);
    drawPolygonBokehOrb(ctx, tx + 16, ty - 34, specR * 0.8, blades, '#bbf7d0', 0.4);
  });

  // Sunlit foreground-sloping grass lawn
  const lawn = ctx.createLinearGradient(0, h * 0.6, 0, h);
  lawn.addColorStop(0, '#65a30d');
  lawn.addColorStop(1, '#365314');
  ctx.fillStyle = lawn;
  ctx.fillRect(0, h * 0.6, w, h * 0.4);
}

function drawPinwheelSubject(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  motionBlur: number
) {
  const cx = w * 0.5;
  const baseTop = h * 0.36;

  // Wooden stake / post
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 5, baseTop + 10, 10, h * 0.65);

  // Person / portrait bust slightly left holding stick
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(cx - 95, h * 0.85, 68, 95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2a478';
  ctx.beginPath();
  ctx.arc(cx - 95, h * 0.56, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx - 95, h * 0.51, 38, Math.PI, Math.PI * 2);
  ctx.fill();

  // Spinning Pinwheel with multi-pass directional motion smear
  const hubX = cx + 18;
  const hubY = baseTop;
  const bladeColors = ['#ef4444', '#f59e0b', '#10b981', '#0ea5e9', '#a855f7', '#f43f5e'];
  const baseAngle = timeSec * 5.2;
  const subSamples = motionBlur > 0.08 ? Math.min(22, Math.max(4, Math.round(motionBlur * 24))) : 1;
  const sweepRad = motionBlur * 2.2;

  for (let s = 0; s < subSamples; s++) {
    const frac = subSamples === 1 ? 0 : (s / (subSamples - 1) - 0.5) * sweepRad;
    ctx.save();
    ctx.translate(hubX, hubY);
    ctx.rotate(baseAngle + frac);
    ctx.globalAlpha = subSamples === 1 ? 1 : 1.45 / subSamples;
    for (let b = 0; b < 6; b++) {
      ctx.save();
      ctx.rotate((b * Math.PI) / 3);
      ctx.fillStyle = bladeColors[b];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(38, -28, 72, -6);
      ctx.quadraticCurveTo(44, 18, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Center pinwheel brass cap
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(hubX, hubY, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawWaterfallBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Misty canyon backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1e293b');
  bg.addColorStop(0.4, '#334155');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Mossy cliff walls
  ctx.fillStyle = '#1e3a2f';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.34, h * 0.08);
  ctx.lineTo(w * 0.28, h * 0.82);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, 0);
  ctx.lineTo(w * 0.65, h * 0.12);
  ctx.lineTo(w * 0.72, h * 0.85);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

function drawWaterfallSubject(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  motionBlur: number
) {
  const xCenter = w * 0.5;
  const streamWidth = w * 0.26;
  const left = xCenter - streamWidth / 2;

  // Water curtain base
  const grad = ctx.createLinearGradient(0, h * 0.1, 0, h * 0.82);
  grad.addColorStop(0, 'rgba(203, 213, 225, 0.85)');
  grad.addColorStop(0.5, 'rgba(226, 232, 240, 0.92)');
  grad.addColorStop(1, 'rgba(241, 245, 249, 0.96)');
  ctx.fillStyle = grad;
  ctx.fillRect(left, h * 0.1, streamWidth, h * 0.72);

  // Crisp droplets vs silky smooth ribbons depending on motionBlur!
  if (motionBlur < 0.35) {
    // Fast shutter: crisp frozen droplets & turbulent facets
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 120; i++) {
      const rx = left + ((i * 53) % streamWidth);
      const ry = h * 0.12 + (((i * 97 + timeSec * 180) % (h * 0.68)));
      const streak = 3 + motionBlur * 26;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 2.1, streak, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Slow shutter: silky vertical ribbons + glowing mist pool
    const ribbons = 18;
    for (let i = 0; i < ribbons; i++) {
      const rx = left + (i / ribbons) * streamWidth + 6;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.65)' : 'rgba(186,230,253,0.45)';
      ctx.lineWidth = 5 + motionBlur * 10;
      ctx.beginPath();
      ctx.moveTo(rx, h * 0.1);
      ctx.bezierCurveTo(rx - 4, h * 0.35, rx + 4, h * 0.6, rx, h * 0.82);
      ctx.stroke();
    }
  }

  // Wet rocks & pool
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, h * 0.8, w, h * 0.2);
  const poolGlow = ctx.createRadialGradient(xCenter, h * 0.82, 8, xCenter, h * 0.82, streamWidth * (0.7 + motionBlur * 0.5));
  poolGlow.addColorStop(0, 'rgba(248, 250, 252, 0.92)');
  poolGlow.addColorStop(0.5, 'rgba(186, 230, 253, 0.35)');
  poolGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = poolGlow;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);
}

function drawGoldenCyclistBackground(ctx: CanvasRenderingContext2D, w: number, h: number, bokehRadius: number, blades: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0, '#1e1b4b');
  sky.addColorStop(0.45, '#9d174d');
  sky.addColorStop(0.75, '#ea580c');
  sky.addColorStop(1, '#fde047');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.68);

  // Golden hour sun flare orb
  drawPolygonBokehOrb(ctx, w * 0.72, h * 0.42, Math.max(24, bokehRadius * 1.4 + 22), blades, '#fef08a', 0.65);

  // Urban skyline silhouettes
  ctx.fillStyle = '#271a2c';
  for (let i = 0; i < 12; i++) {
    const bw = w / 11;
    const bh = h * (0.18 + ((i * 37) % 24) / 100);
    ctx.fillRect(i * bw - 10, h * 0.68 - bh, bw - 4, bh);
  }

  // Street lamps & distant warm bokeh discs
  [0.14, 0.32, 0.52, 0.84].forEach((xp, idx) => {
    drawPolygonBokehOrb(ctx, w * xp, h * (0.55 + (idx % 2) * 0.05), Math.max(6, bokehRadius * 0.95), blades, '#fbbf24', 0.72);
  });

  // Asphalt boulevard
  const road = ctx.createLinearGradient(0, h * 0.68, 0, h);
  road.addColorStop(0, '#3f3f46');
  road.addColorStop(1, '#18181b');
  ctx.fillStyle = road;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);
}

function drawGoldenCyclistSubject(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  motionBlur: number
) {
  const progress = ((timeSec * 0.28) % 1);
  const cx = w * (0.18 + progress * 0.64);
  const cy = h * 0.73;

  const passes = motionBlur > 0.08 ? Math.min(18, Math.max(3, Math.round(motionBlur * 20))) : 1;
  const trailPx = motionBlur * 75;

  for (let p = 0; p < passes; p++) {
    const offset = passes === 1 ? 0 : -(p / (passes - 1)) * trailPx;
    ctx.save();
    ctx.translate(cx + offset, cy);
    ctx.globalAlpha = passes === 1 ? 1 : (1 - p / (passes + 1)) * (1.8 / passes);

    // Wheels
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-44, 0, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(44, 0, 28, 0, Math.PI * 2);
    ctx.stroke();

    // Frame
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-44, 0);
    ctx.lineTo(-4, -30);
    ctx.lineTo(32, -30);
    ctx.lineTo(44, 0);
    ctx.moveTo(-4, -30);
    ctx.lineTo(8, 0);
    ctx.closePath();
    ctx.stroke();

    // Cyclist silhouette
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.ellipse(-6, -54, 16, 26, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(10, -82, 13, 0, Math.PI * 2);
    ctx.fill();

    // Rim highlight
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(10, -82, 13, -0.7, 0.9);
    ctx.stroke();

    ctx.restore();
  }
}

function drawNightTrailsBackground(ctx: CanvasRenderingContext2D, w: number, h: number, bokehRadius: number, blades: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
  sky.addColorStop(0, '#020617');
  sky.addColorStop(1, '#0f172a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // City towers + glowing lit windows
  for (let i = 0; i < 10; i++) {
    const bw = w / 9.5;
    const bx = i * bw;
    const bh = h * (0.24 + ((i * 29) % 26) / 100);
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(bx, h * 0.58 - bh, bw - 5, bh);

    // Bokeh window glints
    for (let wy = 0; wy < 5; wy++) {
      if ((i + wy) % 2 === 0) {
        drawPolygonBokehOrb(
          ctx,
          bx + bw * 0.42,
          h * 0.58 - bh + 20 + wy * 22,
          Math.max(3, bokehRadius * 0.55),
          blades,
          wy % 2 === 0 ? '#38bdf8' : '#fbbf24',
          0.55
        );
      }
    }
  }

  // Wet city street horizon
  const street = ctx.createLinearGradient(0, h * 0.58, 0, h);
  street.addColorStop(0, '#0f172a');
  street.addColorStop(1, '#020617');
  ctx.fillStyle = street;
  ctx.fillRect(0, h * 0.58, w, h * 0.42);
}

function drawNightTrailsSubject(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  motionBlur: number
) {
  const streakLen = 14 + motionBlur * 340;
  const lanes = [
    { y: h * 0.72, dir: 1, color: '#fef08a', tail: '#f8fafc' },
    { y: h * 0.81, dir: -1, color: '#ef4444', tail: '#fb7185' },
    { y: h * 0.90, dir: 1, color: '#38bdf8', tail: '#bae6fd' },
  ];

  lanes.forEach((lane, idx) => {
    for (let c = 0; c < 3; c++) {
      const base = ((timeSec * 0.22 * lane.dir + c * 0.34 + idx * 0.12) % 1.2 + 1.2) % 1.2 - 0.1;
      const x = base * w;

      ctx.save();
      const g = ctx.createLinearGradient(x - streakLen * lane.dir, lane.y, x, lane.y);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.65, lane.tail);
      g.addColorStop(1, lane.color);
      ctx.strokeStyle = g;
      ctx.lineWidth = motionBlur > 0.35 ? 6 : 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - streakLen * lane.dir, lane.y);
      ctx.lineTo(x, lane.y);
      ctx.stroke();

      // Headlight/taillight twin glow
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(x, lane.y - 3, 5, 0, Math.PI * 2);
      ctx.arc(x, lane.y + 5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
}

function drawStudioBokehBackground(ctx: CanvasRenderingContext2D, w: number, h: number, bokehRadius: number, blades: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#090d16');
  bg.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Specular fairy light orbs whose size & blade geometry visibly react to Aperture!
  const orbColors = ['#fbbf24', '#38bdf8', '#f472b6', '#a78bfa', '#34d399', '#fde047'];
  const coords = [
    [0.14, 0.22], [0.24, 0.38], [0.18, 0.65], [0.32, 0.18],
    [0.72, 0.2], [0.84, 0.34], [0.78, 0.62], [0.88, 0.72],
    [0.64, 0.48], [0.36, 0.56],
  ];
  const r = Math.max(5, bokehRadius * 1.45 + 4);
  coords.forEach(([px, py], i) => {
    drawPolygonBokehOrb(ctx, w * px, h * py, r * (0.8 + (i % 3) * 0.2), blades, orbColors[i % orbColors.length], 0.78);
  });
}

function drawStudioPortraitSubject(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w * 0.5;
  // Soft key light radial glow behind subject shoulders
  const key = ctx.createRadialGradient(cx, h * 0.42, 20, cx, h * 0.42, 240);
  key.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
  key.addColorStop(1, 'rgba(9, 13, 22, 0)');
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, w, h);

  // Shoulders & blazer
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.88, 132, 120, 0, 0, Math.PI * 2);
  ctx.fill();

  // Neck
  ctx.fillStyle = '#d99b72';
  ctx.fillRect(cx - 22, h * 0.53, 44, 64);

  // Face / Head
  const skin = ctx.createRadialGradient(cx - 14, h * 0.41, 8, cx, h * 0.43, 74);
  skin.addColorStop(0, '#f3c19d');
  skin.addColorStop(0.7, '#d5936a');
  skin.addColorStop(1, '#9c6042');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.43, 56, 70, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & studio catchlights
  [-21, 21].forEach((dx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx + dx, h * 0.41, 10, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(cx + dx, h * 0.41, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Catchlight glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + dx - 1.8, h * 0.405, 1.6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Hair + Rim highlight
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, h * 0.37, 60, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, h * 0.43, 59, -0.45, 0.45);
  ctx.stroke();
}

function drawMacroWatchBackground(ctx: CanvasRenderingContext2D, w: number, h: number, bokehRadius: number, blades: number) {
  const table = ctx.createLinearGradient(0, 0, w, h);
  table.addColorStop(0, '#292524');
  table.addColorStop(1, '#0c0a09');
  ctx.fillStyle = table;
  ctx.fillRect(0, 0, w, h);

  drawPolygonBokehOrb(ctx, w * 0.2, h * 0.24, Math.max(8, bokehRadius * 1.2), blades, '#fde047', 0.45);
  drawPolygonBokehOrb(ctx, w * 0.82, h * 0.28, Math.max(8, bokehRadius * 1.1), blades, '#bae6fd', 0.4);
}

function drawMacroWatchSubject(ctx: CanvasRenderingContext2D, w: number, h: number, timeSec: number, motionBlur: number) {
  const cx = w * 0.5;
  const cy = h * 0.52;
  const dialR = Math.min(w, h) * 0.25;

  // Leather strap
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(cx - 46, 0, 92, h);

  // Brushed steel bezel
  const bezel = ctx.createLinearGradient(cx - dialR, cy - dialR, cx + dialR, cy + dialR);
  bezel.addColorStop(0, '#f1f5f9');
  bezel.addColorStop(0.5, '#94a3b8');
  bezel.addColorStop(1, '#475569');
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(cx, cy, dialR + 14, 0, Math.PI * 2);
  ctx.fill();

  // Dial face
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy, dialR, 0, Math.PI * 2);
  ctx.fill();

  // Hour tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (dialR - 18), cy + Math.sin(a) * (dialR - 18));
    ctx.lineTo(cx + Math.cos(a) * (dialR - 6), cy + Math.sin(a) * (dialR - 6));
    ctx.stroke();
  }

  // Sweeping red chronometer second hand (motion blurred at slow shutter)
  const angle = timeSec * 1.8;
  const passes = motionBlur > 0.08 ? Math.min(14, Math.round(motionBlur * 16) + 2) : 1;
  for (let p = 0; p < passes; p++) {
    const da = passes === 1 ? 0 : -(p / passes) * motionBlur * 0.45;
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.globalAlpha = passes === 1 ? 1 : 1.5 / passes;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle + da) * (dialR - 14), cy + Math.sin(angle + da) * (dialR - 14));
    ctx.stroke();
    ctx.restore();
  }
}

function drawForegroundFraming(ctx: CanvasRenderingContext2D, w: number, h: number, sceneId: SceneId) {
  if (sceneId === 'macro_watch') return;
  ctx.save();
  ctx.fillStyle = sceneId === 'night_trails' ? '#020617' : '#14532d';
  // Left corner subtle foreground leaf/silhouette edge
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.08, h * 0.72, w * 0.16, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderCameraViewfinderFrame(
  canvas: HTMLCanvasElement,
  settings: CameraSimSettings,
  metrics: OpticalMetricsResult,
  timeSec: number,
  computeHistogram: boolean = true
): HistogramSummary | null {
  const ctx = canvas.getContext('2d', { willReadFrequently: computeHistogram });
  if (!ctx) return null;

  const w = canvas.width;
  const h = canvas.height;
  const layers = getOrCreateLayers(canvas, w, h);

  const bgCtx = layers.bg.getContext('2d');
  const subjCtx = layers.subj.getContext('2d');
  const fgCtx = layers.fg.getContext('2d');
  const outCtx = layers.out.getContext('2d');
  if (!bgCtx || !subjCtx || !fgCtx || !outCtx) return null;

  // Clear all scratch planes
  bgCtx.clearRect(0, 0, w, h);
  subjCtx.clearRect(0, 0, w, h);
  fgCtx.clearRect(0, 0, w, h);
  outCtx.clearRect(0, 0, w, h);

  // Focal length optical zoom factor (50mm = 1.0x reference)
  const sensor = CAMERA_SENSORS.find((s) => s.id === settings.sensorId) || CAMERA_SENSORS[0];
  const eqFocal = settings.focalLengthMm * sensor.cropFactor;
  const baseZoom = Math.max(0.55, Math.min(3.2, eqFocal / 50));
  // Telephoto compression magnifies background proportionally faster than hero plane
  const bgZoom = Math.max(0.5, Math.min(3.8, baseZoom * (1 + (eqFocal - 50) / 380)));

  // 1. Background Plane
  bgCtx.save();
  bgCtx.translate(w / 2, h / 2);
  bgCtx.scale(bgZoom, bgZoom);
  bgCtx.translate(-w / 2, -h / 2);
  if (settings.sceneId === 'pinwheel_park') {
    drawPinwheelParkBackground(bgCtx, w, h, timeSec, metrics.backgroundBlurPx, settings.apertureBlades);
  } else if (settings.sceneId === 'waterfall_gorge') {
    drawWaterfallBackground(bgCtx, w, h);
  } else if (settings.sceneId === 'golden_cyclist') {
    drawGoldenCyclistBackground(bgCtx, w, h, metrics.backgroundBlurPx, settings.apertureBlades);
  } else if (settings.sceneId === 'night_trails') {
    drawNightTrailsBackground(bgCtx, w, h, metrics.backgroundBlurPx, settings.apertureBlades);
  } else if (settings.sceneId === 'studio_bokeh') {
    drawStudioBokehBackground(bgCtx, w, h, metrics.backgroundBlurPx, settings.apertureBlades);
  } else {
    drawMacroWatchBackground(bgCtx, w, h, metrics.backgroundBlurPx, settings.apertureBlades);
  }
  bgCtx.restore();

  // 2. Hero Subject Plane
  subjCtx.save();
  subjCtx.translate(w / 2, h / 2);
  subjCtx.scale(baseZoom, baseZoom);
  subjCtx.translate(-w / 2, -h / 2);
  if (settings.sceneId === 'pinwheel_park') {
    drawPinwheelSubject(subjCtx, w, h, timeSec, metrics.motionBlurAmount);
  } else if (settings.sceneId === 'waterfall_gorge') {
    drawWaterfallSubject(subjCtx, w, h, timeSec, metrics.motionBlurAmount);
  } else if (settings.sceneId === 'golden_cyclist') {
    drawGoldenCyclistSubject(subjCtx, w, h, timeSec, metrics.motionBlurAmount);
  } else if (settings.sceneId === 'night_trails') {
    drawNightTrailsSubject(subjCtx, w, h, timeSec, metrics.motionBlurAmount);
  } else if (settings.sceneId === 'studio_bokeh') {
    drawStudioPortraitSubject(subjCtx, w, h);
  } else {
    drawMacroWatchSubject(subjCtx, w, h, timeSec, metrics.motionBlurAmount);
  }
  subjCtx.restore();

  // 3. Foreground Plane
  fgCtx.save();
  fgCtx.translate(w / 2, h / 2);
  fgCtx.scale(baseZoom * 1.08, baseZoom * 1.08);
  fgCtx.translate(-w / 2, -h / 2);
  drawForegroundFraming(fgCtx, w, h, settings.sceneId);
  fgCtx.restore();

  // 4. Composite Planes onto outCtx with True Physical DoF Blur + Brightness/Contrast + Handshake
  const evBrightness = Math.max(0.06, Math.min(3.4, Math.pow(2, metrics.evDifference * 0.72)));
  const profileFilter =
    settings.pictureProfile === 'monochrome'
      ? 'grayscale(100%) contrast(116%)'
      : settings.pictureProfile === 'landscape'
      ? 'saturate(128%) contrast(108%)'
      : settings.pictureProfile === 'portrait'
      ? 'saturate(96%) contrast(98%)'
      : settings.pictureProfile === 'flat_log'
      ? 'saturate(72%) contrast(82%)'
      : 'saturate(104%)';

  const handShakeOffsetPx =
    metrics.handShakeRisk === 'blur_risk'
      ? Math.sin(timeSec * 38) * 3.5
      : metrics.handShakeRisk === 'borderline'
      ? Math.sin(timeSec * 28) * 1.4
      : 0;

  outCtx.fillStyle = '#000000';
  outCtx.fillRect(0, 0, w, h);

  // Draw Background with backgroundBlurPx
  outCtx.save();
  outCtx.filter = `blur(${metrics.backgroundBlurPx}px) brightness(${(evBrightness * 100).toFixed(0)}%) ${profileFilter}`;
  outCtx.drawImage(layers.bg, handShakeOffsetPx, handShakeOffsetPx * 0.6);
  outCtx.restore();

  // Draw Subject with subjectBlurPx
  outCtx.save();
  outCtx.filter = `blur(${metrics.subjectBlurPx}px) brightness(${(evBrightness * 100).toFixed(0)}%) ${profileFilter}`;
  outCtx.drawImage(layers.subj, handShakeOffsetPx, handShakeOffsetPx * 0.6);
  if (metrics.handShakeRisk === 'blur_risk') {
    outCtx.globalAlpha = 0.38;
    outCtx.drawImage(layers.subj, -handShakeOffsetPx * 1.4, -handShakeOffsetPx * 0.9);
  }
  outCtx.restore();

  // Draw Foreground with foregroundBlurPx
  outCtx.save();
  outCtx.filter = `blur(${metrics.foregroundBlurPx}px) brightness(${(evBrightness * 100).toFixed(0)}%) ${profileFilter}`;
  outCtx.drawImage(layers.fg, handShakeOffsetPx * 1.1, handShakeOffsetPx * 0.7);
  outCtx.restore();

  // White Balance Color Temperature Tint Pass
  const [rk, gk, bk] = metrics.kelvinRgbMultiplier;
  if (Math.abs(rk - 1) > 0.02 || Math.abs(bk - 1) > 0.02 || Math.abs(gk - 1) > 0.02) {
    outCtx.save();
    outCtx.globalCompositeOperation = 'soft-light';
    const rFill = Math.round(Math.min(255, Math.max(0, 128 * rk)));
    const gFill = Math.round(Math.min(255, Math.max(0, 128 * gk)));
    const bFill = Math.round(Math.min(255, Math.max(0, 128 * bk)));
    outCtx.fillStyle = `rgba(${rFill}, ${gFill}, ${bFill}, 0.55)`;
    outCtx.fillRect(0, 0, w, h);
    outCtx.restore();
  }

  // Optical Wide-Aperture Lens Vignette (strongest at f/1.2 - f/2.0)
  const vigAlpha = Math.max(0.08, Math.min(0.45, 0.55 / metrics.effectiveAperture));
  const vig = outCtx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(0,0,0,${vigAlpha.toFixed(2)})`);
  outCtx.fillStyle = vig;
  outCtx.fillRect(0, 0, w, h);

  // Copy composited optical buffer to main canvas
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(layers.out, 0, 0);

  // ISO Grain Simulation Overlay
  if (metrics.isoNoiseLevel > 0.08) {
    ctx.save();
    const grainDots = Math.round(metrics.isoNoiseLevel * 3200);
    for (let i = 0; i < grainDots; i++) {
      const gx = ((i * 7919 + Math.round(timeSec * 997)) % w);
      const gy = ((i * 3571 + Math.round(timeSec * 613)) % h);
      const bright = i % 2 === 0;
      ctx.fillStyle = bright
        ? `rgba(255,255,255,${(metrics.isoNoiseLevel * 0.19).toFixed(2)})`
        : `rgba(15,23,42,${(metrics.isoNoiseLevel * 0.22).toFixed(2)})`;
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
    ctx.restore();
  }

  // Compute Real-Time RGB & Luma Histogram from downsampled clean optical render (before UI reticles)
  let histogram: HistogramSummary | null = null;
  if (computeHistogram) {
    const hCtx = layers.histSample.getContext('2d', { willReadFrequently: true });
    if (hCtx) {
      hCtx.drawImage(canvas, 0, 0, 128, 80);
      const imgData = hCtx.getImageData(0, 0, 128, 80).data;
      const rBins = new Array(32).fill(0);
      const gBins = new Array(32).fill(0);
      const bBins = new Array(32).fill(0);
      const lBins = new Array(32).fill(0);
      let clipped = 0;
      let crushed = 0;
      let sumLuma = 0;
      const totalPx = imgData.length / 4;

      for (let i = 0; i < imgData.length; i += 4) {
        const rv = imgData[i];
        const gv = imgData[i + 1];
        const bv = imgData[i + 2];
        const lv = Math.round(0.299 * rv + 0.587 * gv + 0.114 * bv);
        rBins[Math.min(31, rv >> 3)]++;
        gBins[Math.min(31, gv >> 3)]++;
        bBins[Math.min(31, bv >> 3)]++;
        lBins[Math.min(31, lv >> 3)]++;
        sumLuma += lv;
        if (lv >= 246) clipped++;
        if (lv <= 10) crushed++;
      }

      const maxPeak = Math.max(1, ...lBins, ...rBins, ...gBins, ...bBins);
      histogram = {
        r: rBins.map((v) => Math.round((v / maxPeak) * 100)),
        g: gBins.map((v) => Math.round((v / maxPeak) * 100)),
        b: bBins.map((v) => Math.round((v / maxPeak) * 100)),
        luma: lBins.map((v) => Math.round((v / maxPeak) * 100)),
        clippedHighlightsPct: Number(((clipped / totalPx) * 100).toFixed(1)),
        crushedShadowsPct: Number(((crushed / totalPx) * 100).toFixed(1)),
        meanLumaPct: Number(((sumLuma / (totalPx * 255)) * 100).toFixed(1)),
      };
    }
  }

  // Zebra Highlight Clipping Pattern (if enabled and highlights clip)
  if (settings.showZebras && metrics.evDifference > 0.7) {
    ctx.save();
    ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
    for (let x = 0; x < w; x += 12) {
      ctx.fillRect(x, 0, 4, h * 0.4);
    }
    ctx.restore();
  }

  // Focus Peaking Edge Accent when sharp subject plane is focused
  if (settings.showFocusPeaking && metrics.subjectBlurPx < 1.1) {
    ctx.save();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(w * 0.34, h * 0.24, w * 0.32, h * 0.56);
    ctx.restore();
  }

  // Composition Grid Overlay
  if (settings.overlay !== 'none') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 1;
    if (settings.overlay === 'thirds') {
      [1 / 3, 2 / 3].forEach((f) => {
        ctx.beginPath();
        ctx.moveTo(w * f, 0);
        ctx.lineTo(w * f, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, h * f);
        ctx.lineTo(w, h * f);
        ctx.stroke();
      });
    } else if (settings.overlay === 'golden') {
      [0.382, 0.618].forEach((f) => {
        ctx.beginPath();
        ctx.moveTo(w * f, 0);
        ctx.lineTo(w * f, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, h * f);
        ctx.lineTo(w, h * f);
        ctx.stroke();
      });
    } else if (settings.overlay === 'diagonal') {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, h);
      ctx.moveTo(w, 0);
      ctx.lineTo(0, h);
      ctx.stroke();
    } else if (settings.overlay === 'crosshair') {
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Spot Metering / AF Target Reticle
  const sx = settings.spotPoint.x * w;
  const sy = settings.spotPoint.y * h;
  ctx.save();
  ctx.strokeStyle = metrics.subjectBlurPx < 1.3 ? '#34d399' : '#fbbf24';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(sx - 18, sy - 14, 36, 28);
  ctx.beginPath();
  ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  return histogram;
}

// Synthesize crisp physical mechanical DSLR shutter + mirror slap sound via Web Audio API
export function playShutterClickSound(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // First curtain metallic click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);

    // Second curtain snappy release 65ms later
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(980, now + 0.065);
    osc2.frequency.exponentialRampToValueAtTime(140, now + 0.11);
    gain2.gain.setValueAtTime(0.12, now + 0.065);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.115);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.065);
    osc2.stop(now + 0.12);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 300);
  } catch {
    // Ignore audio context autoplay blocks
  }
}
