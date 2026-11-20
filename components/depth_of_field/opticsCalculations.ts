import { SensorSpec, CameraOpticsState, DOFCalculations, PresetLensSetup, DistanceUnit } from './types';

export const STANDARD_SENSORS: SensorSpec[] = [
  {
    id: 'full_frame',
    name: 'Full Frame (35mm)',
    category: 'Full Frame',
    widthMm: 36.0,
    heightMm: 24.0,
    cropFactor: 1.0,
    circleOfConfusionMm: 0.030,
    description: 'Standard 35mm benchmark (Sony A7, Canon R5, Nikon Z8)',
  },
  {
    id: 'aps_c_standard',
    name: 'APS-C (Sony / Nikon / Fuji)',
    category: 'APS-C',
    widthMm: 23.5,
    heightMm: 15.6,
    cropFactor: 1.53,
    circleOfConfusionMm: 0.020,
    description: '1.5x Crop (Sony A6700, Fujifilm X-T5, Nikon Z50)',
  },
  {
    id: 'aps_c_canon',
    name: 'APS-C (Canon)',
    category: 'APS-C',
    widthMm: 22.2,
    heightMm: 14.8,
    cropFactor: 1.62,
    circleOfConfusionMm: 0.019,
    description: '1.6x Crop (Canon R7, R10, R50)',
  },
  {
    id: 'micro_four_thirds',
    name: 'Micro Four Thirds (MFT)',
    category: 'Compact Interchangeable',
    widthMm: 17.3,
    heightMm: 13.0,
    cropFactor: 2.0,
    circleOfConfusionMm: 0.015,
    description: '2.0x Crop (OM System OM-1, Panasonic Lumix GH6/G9 II)',
  },
  {
    id: 'one_inch',
    name: '1-inch Type',
    category: 'Premium Compact',
    widthMm: 13.2,
    heightMm: 8.8,
    cropFactor: 2.73,
    circleOfConfusionMm: 0.011,
    description: 'Sony RX100 VII, DJI Osmo Pocket 3',
  },
  {
    id: 'smartphone_large',
    name: 'Smartphone (1/1.3" Main Sensor)',
    category: 'Mobile Phone',
    widthMm: 9.6,
    heightMm: 7.2,
    cropFactor: 3.75,
    circleOfConfusionMm: 0.007,
    description: 'iPhone 15/16 Pro, Samsung Galaxy S24 Ultra main wide sensor',
  },
  {
    id: 'smartphone_small',
    name: 'Smartphone (1/2.55" Standard)',
    category: 'Mobile Phone',
    widthMm: 5.76,
    heightMm: 4.29,
    cropFactor: 6.0,
    circleOfConfusionMm: 0.005,
    description: 'Standard ultra-wide or telephoto mobile smartphone sensor',
  },
  {
    id: 'medium_format_44x33',
    name: 'Medium Format (44x33mm)',
    category: 'Large Format',
    widthMm: 43.8,
    heightMm: 32.9,
    cropFactor: 0.79,
    circleOfConfusionMm: 0.038,
    description: 'Fujifilm GFX 100 II, Hasselblad X2D 100C',
  },
  {
    id: 'super_35_cinema',
    name: 'Super 35 Cinema',
    category: 'Cinema',
    widthMm: 24.89,
    heightMm: 18.66,
    cropFactor: 1.44,
    circleOfConfusionMm: 0.021,
    description: 'ARRI Alexa 35, Sony FX6/FX30, RED Komodo',
  },
];

export const STANDARD_APERTURES: number[] = [
  1.0, 1.2, 1.4, 1.8, 2.0, 2.8, 4.0, 5.6, 8.0, 11.0, 16.0, 22.0, 32.0
];

export const PRESET_SETUPS: PresetLensSetup[] = [
  {
    id: 'nifty_fifty',
    title: 'Classic 50mm "Nifty Fifty"',
    sensorId: 'full_frame',
    focalLengthMm: 50,
    apertureFStop: 1.8,
    subjectDistanceM: 2.0,
    description: 'The standard portrait reference: smooth bokeh isolation with natural eye-level perspective.',
    category: 'portrait',
  },
  {
    id: 'portrait_85',
    title: '85mm f/1.4 Creamy Bokeh Master',
    sensorId: 'full_frame',
    focalLengthMm: 85,
    apertureFStop: 1.4,
    subjectDistanceM: 2.5,
    description: 'Razor-thin depth of field, complete background melt, favored for editorial headshots.',
    category: 'portrait',
  },
  {
    id: 'telephoto_135',
    title: '135mm f/2.0 Cinema Telephoto',
    sensorId: 'full_frame',
    focalLengthMm: 135,
    apertureFStop: 2.0,
    subjectDistanceM: 4.0,
    description: 'Dramatic background compression and giant circular bokeh discs.',
    category: 'cinema',
  },
  {
    id: 'smartphone_comparison',
    title: 'Smartphone 24mm f/1.8 (vs Full Frame)',
    sensorId: 'smartphone_large',
    focalLengthMm: 6.8, // ~25mm equiv
    apertureFStop: 1.8,
    subjectDistanceM: 1.5,
    description: 'Demonstrates deep natural mobile DOF due to tiny focal length; highlights why computational portrait mode is needed.',
    category: 'mobile',
  },
  {
    id: 'landscape_hyperfocal',
    title: '24mm f/8.0 Landscape Hyperfocal',
    sensorId: 'full_frame',
    focalLengthMm: 24,
    apertureFStop: 8.0,
    subjectDistanceM: 2.4, // near hyperfocal
    description: 'Focused at hyperfocal distance (2.4m): everything from 1.2m to infinity is acceptably sharp!',
    category: 'landscape',
  },
  {
    id: 'macro_extreme',
    title: '100mm f/2.8 Macro Close-Up',
    sensorId: 'full_frame',
    focalLengthMm: 100,
    apertureFStop: 2.8,
    subjectDistanceM: 0.35, // 35cm
    description: 'Extreme close-up macro: depth of field narrows down to millimeters (critical focus required).',
    category: 'macro',
  },
  {
    id: 'street_zone_focus',
    title: '35mm f/8.0 Street Zone Focus',
    sensorId: 'full_frame',
    focalLengthMm: 35,
    apertureFStop: 8.0,
    subjectDistanceM: 3.5,
    description: 'Zone focusing technique used by street documentary photographers to shoot without autofocus delay.',
    category: 'street',
  },
  {
    id: 'medium_format_editorial',
    title: 'Medium Format 110mm f/2.0',
    sensorId: 'medium_format_44x33',
    focalLengthMm: 110,
    apertureFStop: 2.0,
    subjectDistanceM: 2.2,
    description: 'Sublime micro-contrast and three-dimensional pop characteristic of medium format digital sensors.',
    category: 'portrait',
  },
];

export function calculateDOF(optics: CameraOpticsState): DOFCalculations {
  const sensor = STANDARD_SENSORS.find(s => s.id === optics.sensorId) || STANDARD_SENSORS[0];
  const f = optics.focalLengthMm; // in mm
  const N = optics.apertureFStop;
  const c = sensor.circleOfConfusionMm; // in mm
  const s = optics.subjectDistanceM; // in meters
  const sMm = s * 1000; // in mm

  // Entrance pupil diameter: D = f / N
  const entrancePupilDiameterMm = f / N;

  // Hyperfocal distance: H = (f^2 / (N * c)) + f
  // In meters:
  const hyperfocalDistanceMm = (f * f) / (N * c) + f;
  const hyperfocalDistanceM = hyperfocalDistanceMm / 1000;

  // Near Limit:
  // D_near = (s * (H - f)) / (H + s - 2f)
  // Converting with sMm and hyperfocalDistanceMm:
  const nearLimitMm = (sMm * (hyperfocalDistanceMm - f)) / (hyperfocalDistanceMm + sMm - 2 * f);
  const nearLimitM = Math.max(0.01, nearLimitMm / 1000);

  // Far Limit:
  // If s >= H, far limit is infinity!
  let farLimitM: number | 'infinity';
  let isInfiniteDof = false;

  if (sMm >= hyperfocalDistanceMm - f) {
    farLimitM = 'infinity';
    isInfiniteDof = true;
  } else {
    const farLimitMm = (sMm * (hyperfocalDistanceMm - f)) / (hyperfocalDistanceMm - sMm);
    farLimitM = Math.max(nearLimitM, farLimitMm / 1000);
  }

  // Total Depth of Field:
  let totalDofM: number | 'infinity';
  let dofBehindM: number | 'infinity';
  let percentInFront = 50;
  let percentBehind = 50;

  const dofInFrontM = Math.max(0, s - nearLimitM);

  if (farLimitM === 'infinity') {
    totalDofM = 'infinity';
    dofBehindM = 'infinity';
    percentInFront = 0;
    percentBehind = 100;
  } else {
    totalDofM = farLimitM - nearLimitM;
    dofBehindM = Math.max(0, farLimitM - s);
    if (totalDofM > 0) {
      percentInFront = Math.round((dofInFrontM / totalDofM) * 100);
      percentBehind = 100 - percentInFront;
    }
  }

  // Angle of View:
  // AOV = 2 * arctan(dimension / (2 * f))
  const horizontalAovDeg = 2 * Math.atan(sensor.widthMm / (2 * f)) * (180 / Math.PI);
  const sensorDiag = Math.sqrt(sensor.widthMm * sensor.widthMm + sensor.heightMm * sensor.heightMm);
  const diagonalAovDeg = 2 * Math.atan(sensorDiag / (2 * f)) * (180 / Math.PI);

  // Background Blur Circle at background distance (e.g. 10m):
  const sBg = optics.backgroundDistanceM || 10.0;
  const sBgMm = sBg * 1000;
  // Blur diameter on sensor: b = (f^2 / N) * |sBg - s| / (s * sBg)
  const blurCircleSensorMm = Math.abs((f * f / N) * ((sBgMm - sMm) / (sMm * sBgMm)));

  return {
    sensor,
    focalLengthMm: f,
    equivalentFocalLengthMm: Math.round(f * sensor.cropFactor),
    apertureFStop: N,
    entrancePupilDiameterMm: parseFloat(entrancePupilDiameterMm.toFixed(1)),
    subjectDistanceM: s,
    hyperfocalDistanceM: parseFloat(hyperfocalDistanceM.toFixed(2)),
    nearLimitM: parseFloat(nearLimitM.toFixed(2)),
    farLimitM: farLimitM === 'infinity' ? 'infinity' : parseFloat(farLimitM.toFixed(2)),
    totalDofM: totalDofM === 'infinity' ? 'infinity' : parseFloat(totalDofM.toFixed(3)),
    dofInFrontM: parseFloat(dofInFrontM.toFixed(3)),
    dofBehindM: dofBehindM === 'infinity' ? 'infinity' : parseFloat(dofBehindM.toFixed(3)),
    percentInFront,
    percentBehind,
    horizontalAovDeg: parseFloat(horizontalAovDeg.toFixed(1)),
    diagonalAovDeg: parseFloat(diagonalAovDeg.toFixed(1)),
    backgroundBlurDiameterMm: parseFloat(blurCircleSensorMm.toFixed(2)),
    isInfiniteDof,
  };
}

export function formatDistance(meters: number | 'infinity', unit: DistanceUnit): string {
  if (meters === 'infinity') return 'Infinity (∞)';
  if (unit === 'metric') {
    if (meters < 1.0) {
      return `${(meters * 100).toFixed(1)} cm`;
    }
    return `${meters.toFixed(2)} m`;
  } else {
    // Imperial: feet and inches
    const totalInches = meters * 39.3701;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    if (feet === 0) return `${inches} in`;
    return `${feet} ft ${inches} in`;
  }
}
