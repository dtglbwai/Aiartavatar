export type DistanceUnit = 'metric' | 'imperial';

export interface SensorSpec {
  id: string;
  name: string;
  category: string;
  widthMm: number;
  heightMm: number;
  cropFactor: number;
  circleOfConfusionMm: number; // CoC (d / 1500 or d / 1730)
  description: string;
}

export interface CameraOpticsState {
  sensorId: string;
  focalLengthMm: number; // e.g. 50
  apertureFStop: number; // e.g. 1.8
  subjectDistanceM: number; // in meters, e.g. 2.0
  unit: DistanceUnit;
  apertureBlades: number; // e.g. 9
  backgroundDistanceM: number; // e.g. 10.0
}

export interface DOFCalculations {
  sensor: SensorSpec;
  focalLengthMm: number;
  equivalentFocalLengthMm: number;
  apertureFStop: number;
  entrancePupilDiameterMm: number;
  subjectDistanceM: number;
  hyperfocalDistanceM: number;
  nearLimitM: number;
  farLimitM: number | 'infinity';
  totalDofM: number | 'infinity';
  dofInFrontM: number;
  dofBehindM: number | 'infinity';
  percentInFront: number; // e.g. 33%
  percentBehind: number; // e.g. 67%
  horizontalAovDeg: number;
  diagonalAovDeg: number;
  backgroundBlurDiameterMm: number;
  isInfiniteDof: boolean;
}

export interface PresetLensSetup {
  id: string;
  title: string;
  sensorId: string;
  focalLengthMm: number;
  apertureFStop: number;
  subjectDistanceM: number;
  description: string;
  category: 'portrait' | 'landscape' | 'macro' | 'mobile' | 'cinema' | 'street';
}
