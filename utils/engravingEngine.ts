// TrueArtAvatar Deterministic Engraving, Halftone, Vector Tracing, G-Code, DXF & Relief STL Engine

export type EngravingAlgorithm =
  | 'jarvis'
  | 'floyd_steinberg'
  | 'stucki'
  | 'atkinson'
  | 'bayer4'
  | 'halftone'
  | 'crosshatch'
  | 'edge_contour'
  | 'guilloche'
  | 'grayscale_laser'
  | 'relief_heightmap';

export type HalftoneShape = 'circle' | 'diamond' | 'square' | 'hexagon';

export type MaterialPresetId =
  | 'birch_wood'
  | 'slate_stone'
  | 'clear_acrylic'
  | 'anodized_metal'
  | 'vegetable_leather'
  | 'cnc_relief';

export type SampleSubjectId =
  | 'compass_medallion'
  | 'botanical_crest'
  | 'classic_bust'
  | 'guilloche_rosette';

export interface EngravingSettings {
  algorithm: EngravingAlgorithm;
  materialPreset: MaterialPresetId;
  physicalWidthMm: number;
  dpi: number;
  brightness: number; // -100..100
  contrast: number; // -100..100
  gamma: number; // 0.3..3.0
  sharpen: number; // 0..100
  blackPoint: number; // 0..120
  whitePoint: number; // 135..255
  threshold: number; // 1..254
  invert: boolean;
  mirrorX: boolean;
  dotSpacingPx: number; // 4..18
  halftoneShape: HalftoneShape;
  hatchAngleDeg: number; // 0..90
  edgeSensitivity: number; // 15..160
  guillocheRings: number; // 18..75
  laserMode: 'M4' | 'M3';
  laserMinPower: number; // 0..500
  laserMaxPower: number; // 100..1000
  feedRateMmMin: number; // 300..6000
  travelRateMmMin: number; // 3000..12000
  serpentine: boolean;
  skipWhitespace: boolean;
  lineIntervalMm: number; // 0.08..0.3
  stlBaseMm: number; // 0.8..5.0
  stlReliefMm: number; // 1.0..10.0
}

export interface VectorPoint {
  x: number;
  y: number;
}

export interface VectorPolyline {
  points: VectorPoint[];
  closed?: boolean;
}

export interface HalftonePrimitive {
  x: number;
  y: number;
  radius: number;
  shape: HalftoneShape;
}

export interface LineSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface EngravingStats {
  widthPx: number;
  heightPx: number;
  physicalWidthMm: number;
  physicalHeightMm: number;
  activeCoveragePct: number;
  vectorElementCount: number;
  burnDistanceMm: number;
  travelDistanceMm: number;
  estimatedMinutes: number;
}

export interface ProcessedEngravingResult {
  processedCanvas: HTMLCanvasElement;
  originalCanvas: HTMLCanvasElement;
  widthPx: number;
  heightPx: number;
  binaryGrid: Uint8Array; // 1 = burn/engrave, 0 = background
  grayGrid: Uint8Array; // 0..255 calibrated intensity (255 = max height/white, 0 = black)
  halftones: HalftonePrimitive[];
  lines: LineSegment[];
  polylines: VectorPolyline[];
  stats: EngravingStats;
  gcodePreview: string;
}

export const MATERIAL_PRESETS: Record<
  MaterialPresetId,
  {
    name: string;
    subtitle: string;
    plateBg: string;
    plateInk: string;
    plateTexture: string;
    patch: Partial<EngravingSettings>;
  }
> = {
  birch_wood: {
    name: 'Baltic Birch Plywood',
    subtitle: 'Diode/CO2 warm wood burn · JJN dither',
    plateBg: '#dfb882',
    plateInk: '#2f1909',
    plateTexture: 'repeating-linear-gradient(12deg, rgba(120,66,20,0.06) 0px, rgba(120,66,20,0.06) 2px, transparent 2px, transparent 11px)',
    patch: {
      algorithm: 'jarvis',
      invert: false,
      mirrorX: false,
      gamma: 1.15,
      contrast: 18,
      sharpen: 35,
      laserMode: 'M4',
      laserMaxPower: 780,
      feedRateMmMin: 2400,
      lineIntervalMm: 0.1,
    },
  },
  slate_stone: {
    name: 'Natural Black Slate',
    subtitle: 'Inverted white thermal fracture · Stucki dither',
    plateBg: '#1d222b',
    plateInk: '#e6ebf2',
    plateTexture: 'radial-gradient(circle at 28% 30%, rgba(255,255,255,0.05), transparent 60%)',
    patch: {
      algorithm: 'stucki',
      invert: true,
      mirrorX: false,
      gamma: 0.95,
      contrast: 26,
      sharpen: 45,
      laserMode: 'M4',
      laserMaxPower: 900,
      feedRateMmMin: 1800,
      lineIntervalMm: 0.1,
    },
  },
  clear_acrylic: {
    name: 'Cast Clear Acrylic',
    subtitle: 'Mirrored rear-face frost etch · Halftone dot screen',
    plateBg: '#122230',
    plateInk: '#dbeafe',
    plateTexture: 'linear-gradient(135deg, rgba(186,230,253,0.08) 0%, transparent 50%, rgba(186,230,253,0.06) 100%)',
    patch: {
      algorithm: 'halftone',
      invert: true,
      mirrorX: true,
      gamma: 1.0,
      contrast: 22,
      sharpen: 25,
      dotSpacingPx: 7,
      halftoneShape: 'circle',
      laserMode: 'M3',
      laserMaxPower: 650,
      feedRateMmMin: 2800,
      lineIntervalMm: 0.12,
    },
  },
  anodized_metal: {
    name: 'Anodized Aluminum',
    subtitle: 'High-DPI inverted fiber/diode mark · Jarvis',
    plateBg: '#121318',
    plateInk: '#f1f5f9',
    plateTexture: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 4px)',
    patch: {
      algorithm: 'jarvis',
      invert: true,
      mirrorX: false,
      gamma: 1.05,
      contrast: 30,
      sharpen: 50,
      dpi: 318,
      laserMode: 'M4',
      laserMaxPower: 1000,
      feedRateMmMin: 1500,
      lineIntervalMm: 0.08,
    },
  },
  vegetable_leather: {
    name: 'Vegetable-Tanned Leather',
    subtitle: 'Low-char crisp engraving · Atkinson woodcut',
    plateBg: '#9d6840',
    plateInk: '#200f04',
    plateTexture: 'radial-gradient(circle at 60% 40%, rgba(0,0,0,0.08), transparent 70%)',
    patch: {
      algorithm: 'atkinson',
      invert: false,
      mirrorX: false,
      gamma: 0.88,
      contrast: 16,
      sharpen: 30,
      laserMode: 'M4',
      laserMaxPower: 520,
      feedRateMmMin: 3000,
      lineIntervalMm: 0.12,
    },
  },
  cnc_relief: {
    name: 'CNC Relief / Lithophane',
    subtitle: 'Continuous Z-depth heightmap & watertight STL',
    plateBg: '#f3f0e6',
    plateInk: '#475569',
    plateTexture: 'linear-gradient(180deg, rgba(255,255,255,0.2), rgba(0,0,0,0.06))',
    patch: {
      algorithm: 'relief_heightmap',
      invert: false,
      mirrorX: false,
      gamma: 1.0,
      contrast: 12,
      sharpen: 10,
      stlBaseMm: 1.2,
      stlReliefMm: 3.6,
    },
  },
};

export const DEFAULT_ENGRAVING_SETTINGS: EngravingSettings = {
  algorithm: 'jarvis',
  materialPreset: 'birch_wood',
  physicalWidthMm: 120,
  dpi: 254,
  brightness: 0,
  contrast: 18,
  gamma: 1.15,
  sharpen: 35,
  blackPoint: 8,
  whitePoint: 248,
  threshold: 128,
  invert: false,
  mirrorX: false,
  dotSpacingPx: 7,
  halftoneShape: 'circle',
  hatchAngleDeg: 45,
  edgeSensitivity: 55,
  guillocheRings: 42,
  laserMode: 'M4',
  laserMinPower: 0,
  laserMaxPower: 800,
  feedRateMmMin: 2400,
  travelRateMmMin: 6000,
  serpentine: true,
  skipWhitespace: true,
  lineIntervalMm: 0.1,
  stlBaseMm: 1.2,
  stlReliefMm: 3.6,
};

export const ALGORITHM_CATALOG: {
  id: EngravingAlgorithm;
  label: string;
  category: 'Dither' | 'Vector' | 'CNC & Depth';
  note: string;
}[] = [
  { id: 'jarvis', label: 'Jarvis-Judice-Ninke', category: 'Dither', note: '12-neighbor wide diffusion for clean tonal photos on wood/metal.' },
  { id: 'floyd_steinberg', label: 'Floyd-Steinberg', category: 'Dither', note: 'Classic 4-neighbor error diffusion balancing edge sharpness & tone.' },
  { id: 'stucki', label: 'Stucki Matrix', category: 'Dither', note: 'Crisp high-contrast 12-neighbor screen suited for slate & hard woods.' },
  { id: 'atkinson', label: 'Atkinson Diffusion', category: 'Dither', note: 'Bright midtone conservation minimizing thermal over-burn.' },
  { id: 'bayer4', label: 'Bayer 4x4 Ordered', category: 'Dither', note: 'Deterministic structured geometric dot screen without randomness.' },
  { id: 'halftone', label: 'Vector Halftone Screen', category: 'Vector', note: 'Variable-radius circles, diamonds, hexagons & squares exported as true SVG/DXF.' },
  { id: 'crosshatch', label: 'Copperplate Crosshatch', category: 'Vector', note: 'Multi-angle engraved line hatching exported as vector SVG, DXF, and G-code paths.' },
  { id: 'edge_contour', label: 'Edge Contour Tracer', category: 'Vector', note: 'Sobel edge vectorization into continuous toolpath polylines (SVG/DXF/G-code).' },
  { id: 'guilloche', label: 'Spiral Guilloche Screen', category: 'Vector', note: 'Continuous Archimedes spiral modulated radially by image luminance.' },
  { id: 'grayscale_laser', label: '8-Bit Variable PWM', category: 'CNC & Depth', note: 'Translates luminance directly to per-pixel laser power (S0..S1000).' },
  { id: 'relief_heightmap', label: '3D Relief / Lithophane', category: 'CNC & Depth', note: 'Smoothed Z-depth heightmap for CNC 2.5D carving and binary STL export.' },
];

/**
 * Generates crisp built-in monochrome-friendly test subjects so the studio works immediately with zero uploads.
 */
export function generateProceduralSampleDataUrl(sampleId: SampleSubjectId): string {
  const size = 640;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Clean off-white paper backdrop for natural engraving contrast
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  if (sampleId === 'compass_medallion') {
    const radial = ctx.createRadialGradient(cx, cy, 40, cx, cy, 290);
    radial.addColorStop(0, '#ffffff');
    radial.addColorStop(0.55, '#d4d8e0');
    radial.addColorStop(0.85, '#3b4252');
    radial.addColorStop(1, '#ffffff');
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(cx, cy, 285, 0, Math.PI * 2);
    ctx.fill();

    // Concentric degree rings
    ctx.strokeStyle = '#0f172a';
    for (const r of [275, 255, 215, 130, 56]) {
      ctx.lineWidth = r === 275 || r === 215 ? 4 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Degree tick marks
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const inner = deg % 30 === 0 ? 222 : deg % 15 === 0 ? 234 : 244;
      ctx.lineWidth = deg % 30 === 0 ? 3 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
      ctx.lineTo(cx + Math.cos(rad) * 255, cy + Math.sin(rad) * 255);
      ctx.stroke();
    }

    // 8-point compass rose triangles with light/shadow halves
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const tipR = i % 2 === 0 ? 205 : 155;
      const sideR = 36;

      // Dark facet
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * tipR, cy + Math.sin(angle) * tipR);
      ctx.lineTo(cx + Math.cos(angle + Math.PI / 8) * sideR, cy + Math.sin(angle + Math.PI / 8) * sideR);
      ctx.closePath();
      ctx.fill();

      // Light facet
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * tipR, cy + Math.sin(angle) * tipR);
      ctx.lineTo(cx + Math.cos(angle - Math.PI / 8) * sideR, cy + Math.sin(angle - Math.PI / 8) * sideR);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (sampleId === 'botanical_crest') {
    const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 300);
    bgGrad.addColorStop(0, '#f8fafc');
    bgGrad.addColorStop(0.7, '#cbd5e1');
    bgGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Ornate shield outline
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 170, 120);
    ctx.lineTo(cx + 170, 120);
    ctx.quadraticCurveTo(cx + 185, 390, cx, 530);
    ctx.quadraticCurveTo(cx - 185, 390, cx - 170, 120);
    ctx.closePath();
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.stroke();

    // Central stem & shaded petals
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, 480);
    ctx.lineTo(cx, 175);
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const y = 420 - i * 44;
      const span = 110 - i * 11;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(cx, y);
        ctx.rotate(side * 0.55);
        const leafGrad = ctx.createLinearGradient(0, -18, span, 18);
        leafGrad.addColorStop(0, '#1e293b');
        leafGrad.addColorStop(0.5, '#64748b');
        leafGrad.addColorStop(1, '#f8fafc');
        ctx.fillStyle = leafGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * span * 0.5, -34, side * span, -6);
        ctx.quadraticCurveTo(side * span * 0.5, 22, 0, 0);
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Top crown star
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx, 155, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (sampleId === 'classic_bust') {
    // Soft studio key lighting relief gradient sphere + sculptural silhouette
    const halo = ctx.createRadialGradient(cx, cy, 40, cx, cy, 290);
    halo.addColorStop(0, '#334155');
    halo.addColorStop(0.7, '#94a3b8');
    halo.addColorStop(1, '#ffffff');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 275, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted head + shoulder cameo relief shading
    const bustGrad = ctx.createLinearGradient(cx - 120, 140, cx + 140, 520);
    bustGrad.addColorStop(0, '#f8fafc');
    bustGrad.addColorStop(0.45, '#94a3b8');
    bustGrad.addColorStop(0.85, '#1e293b');
    bustGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = bustGrad;

    // Shoulders
    ctx.beginPath();
    ctx.moveTo(cx - 155, 535);
    ctx.quadraticCurveTo(cx - 130, 410, cx - 50, 390);
    ctx.lineTo(cx + 50, 390);
    ctx.quadraticCurveTo(cx + 130, 410, cx + 155, 535);
    ctx.closePath();
    ctx.fill();

    // Head profile & jawline relief
    ctx.beginPath();
    ctx.ellipse(cx, 255, 86, 110, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted directional highlight facets
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx - 24, 232, 34, 60, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Frame border ring
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 265, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // guilloche_rosette
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    const petals = 18;
    for (let ring = 0; ring < petals; ring++) {
      const a = (ring / petals) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 68, cy + Math.sin(a) * 68, 175, 68, a, 0, Math.PI * 2);
      ctx.stroke();
    }
    const coreGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 180);
    coreGrad.addColorStop(0, 'rgba(15,23,42,0.85)');
    coreGrad.addColorStop(0.5, 'rgba(71,85,105,0.35)');
    coreGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 180, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toDataURL('image/png');
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

/**
 * Main deterministic raster, halftone, crosshatch, vector trace & relief heightmap processor.
 */
export function processEngravingImage(
  sourceImg: HTMLImageElement,
  settings: EngravingSettings
): ProcessedEngravingResult {
  const aspect = (sourceImg.naturalHeight || sourceImg.height || 1) / Math.max(1, sourceImg.naturalWidth || sourceImg.width || 1);
  // Keep working grid crisp & interactive (max 640px along longest edge) while preserving physical dimensions
  const maxDim = 600;
  let widthPx = aspect <= 1 ? maxDim : Math.max(120, Math.round(maxDim / aspect));
  let heightPx = aspect <= 1 ? Math.max(120, Math.round(maxDim * aspect)) : maxDim;
  widthPx = Math.max(64, widthPx);
  heightPx = Math.max(64, heightPx);

  const physicalWidthMm = Math.max(10, Number(settings.physicalWidthMm) || 120);
  const physicalHeightMm = Number((physicalWidthMm * aspect).toFixed(2));

  const originalCanvas = document.createElement('canvas');
  originalCanvas.width = widthPx;
  originalCanvas.height = heightPx;
  const origCtx = originalCanvas.getContext('2d');
  if (!origCtx) throw new Error('Unable to initialize canvas context.');

  origCtx.fillStyle = '#ffffff';
  origCtx.fillRect(0, 0, widthPx, heightPx);
  if (settings.mirrorX) {
    origCtx.save();
    origCtx.translate(widthPx, 0);
    origCtx.scale(-1, 1);
    origCtx.drawImage(sourceImg, 0, 0, widthPx, heightPx);
    origCtx.restore();
  } else {
    origCtx.drawImage(sourceImg, 0, 0, widthPx, heightPx);
  }

  const srcData = origCtx.getImageData(0, 0, widthPx, heightPx).data;
  const count = widthPx * heightPx;
  let lum = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const idx = i * 4;
    const alpha = srcData[idx + 3] / 255;
    // Composite over white paper if image has transparency
    const r = srcData[idx] * alpha + 255 * (1 - alpha);
    const g = srcData[idx + 1] * alpha + 255 * (1 - alpha);
    const b = srcData[idx + 2] * alpha + 255 * (1 - alpha);
    lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // Optional 3x3 unsharp kernel for crisp engraving edges
  if (settings.sharpen > 0) {
    const amount = (settings.sharpen / 100) * 1.4;
    const sharp = new Float32Array(lum);
    for (let y = 1; y < heightPx - 1; y++) {
      for (let x = 1; x < widthPx - 1; x++) {
        const c = y * widthPx + x;
        const avg =
          (lum[c - widthPx] + lum[c + widthPx] + lum[c - 1] + lum[c + 1]) * 0.25;
        sharp[c] = clampByte(lum[c] + (lum[c] - avg) * amount);
      }
    }
    lum = sharp;
  }

  // Apply brightness, contrast, gamma, black/white clipping & optional inversion
  const cFactor = (259 * (settings.contrast + 255)) / (255 * (259 - settings.contrast));
  const gammaInv = 1 / Math.max(0.25, settings.gamma || 1);
  const bp = Math.min(200, Math.max(0, settings.blackPoint));
  const wp = Math.max(bp + 10, Math.min(255, settings.whitePoint));

  const grayGrid = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    let v = lum[i] + settings.brightness * 1.6;
    v = cFactor * (v - 128) + 128;
    v = clampByte(v);
    // Clip range stretch
    v = clampByte(((v - bp) / (wp - bp)) * 255);
    // Gamma curve
    v = clampByte(255 * Math.pow(v / 255, gammaInv));
    if (settings.invert) v = 255 - v;
    grayGrid[i] = v;
  }

  const processedCanvas = document.createElement('canvas');
  processedCanvas.width = widthPx;
  processedCanvas.height = heightPx;
  const pCtx = processedCanvas.getContext('2d');
  if (!pCtx) throw new Error('Unable to initialize engraving output canvas.');

  const binaryGrid = new Uint8Array(count);
  const halftones: HalftonePrimitive[] = [];
  const lines: LineSegment[] = [];
  const polylines: VectorPolyline[] = [];

  const algo = settings.algorithm;
  const threshold = settings.threshold;

  // 1. Error-Diffusion Dithering Kernels
  if (algo === 'floyd_steinberg' || algo === 'jarvis' || algo === 'stucki' || algo === 'atkinson') {
    const work = new Float32Array(grayGrid);
    const kernel =
      algo === 'floyd_steinberg'
        ? [
            [1, 0, 7 / 16],
            [-1, 1, 3 / 16],
            [0, 1, 5 / 16],
            [1, 1, 1 / 16],
          ]
        : algo === 'atkinson'
        ? [
            [1, 0, 1 / 8],
            [2, 0, 1 / 8],
            [-1, 1, 1 / 8],
            [0, 1, 1 / 8],
            [1, 1, 1 / 8],
            [0, 2, 1 / 8],
          ]
        : algo === 'stucki'
        ? [
            [1, 0, 8 / 42], [2, 0, 4 / 42],
            [-2, 1, 2 / 42], [-1, 1, 4 / 42], [0, 1, 8 / 42], [1, 1, 4 / 42], [2, 1, 2 / 42],
            [-2, 2, 1 / 42], [-1, 2, 2 / 42], [0, 2, 4 / 42], [1, 2, 2 / 42], [2, 2, 1 / 42],
          ]
        : [
            // Jarvis-Judice-Ninke (48 divisor)
            [1, 0, 7 / 48], [2, 0, 5 / 48],
            [-2, 1, 3 / 48], [-1, 1, 5 / 48], [0, 1, 7 / 48], [1, 1, 5 / 48], [2, 1, 3 / 48],
            [-2, 2, 1 / 48], [-1, 2, 3 / 48], [0, 2, 5 / 48], [1, 2, 3 / 48], [2, 2, 1 / 48],
          ];

    for (let y = 0; y < heightPx; y++) {
      const rowOffset = y * widthPx;
      for (let x = 0; x < widthPx; x++) {
        const idx = rowOffset + x;
        const oldVal = work[idx];
        const newVal = oldVal < threshold ? 0 : 255;
        const err = oldVal - newVal;
        binaryGrid[idx] = newVal === 0 ? 1 : 0;
        for (let k = 0; k < kernel.length; k++) {
          const nx = x + kernel[k][0];
          const ny = y + kernel[k][1];
          if (nx >= 0 && nx < widthPx && ny >= 0 && ny < heightPx) {
            work[ny * widthPx + nx] += err * kernel[k][2];
          }
        }
      }
    }
    paintBinaryToCanvas(pCtx, binaryGrid, widthPx, heightPx);
  }
  // 2. Bayer 4x4 Ordered Threshold Matrix
  else if (algo === 'bayer4') {
    const bayer = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ];
    for (let y = 0; y < heightPx; y++) {
      for (let x = 0; x < widthPx; x++) {
        const idx = y * widthPx + x;
        const bias = ((bayer[y & 3][x & 3] + 0.5) / 16) * 255;
        const adj = grayGrid[idx] + (threshold - 128) * 0.5;
        binaryGrid[idx] = adj < bias ? 1 : 0;
      }
    }
    paintBinaryToCanvas(pCtx, binaryGrid, widthPx, heightPx);
  }
  // 3. Vector Halftone Screen (Circles, Diamonds, Squares, Hexagons)
  else if (algo === 'halftone') {
    const step = Math.max(4, Math.min(20, Math.round(settings.dotSpacingPx)));
    const maxR = step * 0.48;
    pCtx.fillStyle = '#ffffff';
    pCtx.fillRect(0, 0, widthPx, heightPx);
    pCtx.fillStyle = '#090d16';

    for (let cy = step / 2; cy < heightPx; cy += step) {
      for (let cx = step / 2; cx < widthPx; cx += step) {
        const px = Math.min(widthPx - 1, Math.floor(cx));
        const py = Math.min(heightPx - 1, Math.floor(cy));
        // Average cell brightness
        let sum = 0;
        let samples = 0;
        const yEnd = Math.min(heightPx, py + Math.ceil(step / 2));
        const xEnd = Math.min(widthPx, px + Math.ceil(step / 2));
        for (let yy = Math.max(0, py - Math.floor(step / 2)); yy < yEnd; yy++) {
          for (let xx = Math.max(0, px - Math.floor(step / 2)); xx < xEnd; xx++) {
            sum += grayGrid[yy * widthPx + xx];
            samples++;
          }
        }
        const darkness = 1 - sum / Math.max(1, samples) / 255;
        const r = Math.sqrt(Math.max(0, darkness)) * maxR;
        if (r >= 0.45) {
          halftones.push({ x: cx, y: cy, radius: Number(r.toFixed(2)), shape: settings.halftoneShape });
          drawHalftonePrimitive(pCtx, cx, cy, r, settings.halftoneShape);
        }
      }
    }
    extractBinaryFromCanvas(pCtx, binaryGrid, widthPx, heightPx);
  }
  // 4. Copperplate / Woodcut Crosshatch Vector Line Screen
  else if (algo === 'crosshatch') {
    const spacing = Math.max(4, Math.min(16, Math.round(settings.dotSpacingPx)));
    const angleRad = ((settings.hatchAngleDeg || 45) * Math.PI) / 180;
    const passes: { ang: number; darknessThreshold: number }[] = [
      { ang: angleRad, darknessThreshold: 0.22 },
      { ang: -angleRad, darknessThreshold: 0.48 },
      { ang: 0, darknessThreshold: 0.74 },
    ];

    pCtx.fillStyle = '#ffffff';
    pCtx.fillRect(0, 0, widthPx, heightPx);
    pCtx.strokeStyle = '#090d16';
    pCtx.lineWidth = 1.15;
    pCtx.lineCap = 'round';

    const diag = Math.hypot(widthPx, heightPx);
    const centerX = widthPx / 2;
    const centerY = heightPx / 2;

    passes.forEach((pass) => {
      const cosA = Math.cos(pass.ang);
      const sinA = Math.sin(pass.ang);
      for (let d = -diag / 2; d <= diag / 2; d += spacing) {
        let segStart: VectorPoint | null = null;
        for (let t = -diag / 2; t <= diag / 2; t += 2) {
          const x = centerX + t * cosA - d * sinA;
          const y = centerY + t * sinA + d * cosA;
          const inside = x >= 0 && x < widthPx && y >= 0 && y < heightPx;
          let active = false;
          if (inside) {
            const g = grayGrid[Math.floor(y) * widthPx + Math.floor(x)];
            const darkness = 1 - g / 255;
            active = darkness >= pass.darknessThreshold;
          }
          if (active && !segStart) {
            segStart = { x, y };
          } else if (!active && segStart) {
            const prevX = centerX + (t - 2) * cosA - d * sinA;
            const prevY = centerY + (t - 2) * sinA + d * cosA;
            if (Math.hypot(prevX - segStart.x, prevY - segStart.y) >= 2.5) {
              lines.push({
                x1: Number(segStart.x.toFixed(1)),
                y1: Number(segStart.y.toFixed(1)),
                x2: Number(prevX.toFixed(1)),
                y2: Number(prevY.toFixed(1)),
              });
              pCtx.beginPath();
              pCtx.moveTo(segStart.x, segStart.y);
              pCtx.lineTo(prevX, prevY);
              pCtx.stroke();
            }
            segStart = null;
          }
        }
        if (segStart) {
          const endX = Math.max(0, Math.min(widthPx - 1, centerX + (diag / 2) * cosA - d * sinA));
          const endY = Math.max(0, Math.min(heightPx - 1, centerY + (diag / 2) * sinA + d * cosA));
          if (Math.hypot(endX - segStart.x, endY - segStart.y) >= 2.5) {
            lines.push({
              x1: Number(segStart.x.toFixed(1)),
              y1: Number(segStart.y.toFixed(1)),
              x2: Number(endX.toFixed(1)),
              y2: Number(endY.toFixed(1)),
            });
            pCtx.beginPath();
            pCtx.moveTo(segStart.x, segStart.y);
            pCtx.lineTo(endX, endY);
            pCtx.stroke();
          }
        }
      }
    });
    extractBinaryFromCanvas(pCtx, binaryGrid, widthPx, heightPx);
  }
  // 5. Sobel Edge Contour Tracing & Polyline Vectorizer
  else if (algo === 'edge_contour') {
    const sens = Math.max(15, Math.min(180, settings.edgeSensitivity));
    const edgeMap = new Uint8Array(count);
    for (let y = 1; y < heightPx - 1; y++) {
      for (let x = 1; x < widthPx - 1; x++) {
        const tl = grayGrid[(y - 1) * widthPx + (x - 1)];
        const tc = grayGrid[(y - 1) * widthPx + x];
        const tr = grayGrid[(y - 1) * widthPx + (x + 1)];
        const ml = grayGrid[y * widthPx + (x - 1)];
        const mr = grayGrid[y * widthPx + (x + 1)];
        const bl = grayGrid[(y + 1) * widthPx + (x - 1)];
        const bc = grayGrid[(y + 1) * widthPx + x];
        const br = grayGrid[(y + 1) * widthPx + (x + 1)];

        const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
        const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
        const mag = Math.sqrt(gx * gx + gy * gy) * 0.5;
        if (mag >= sens) {
          edgeMap[y * widthPx + x] = 1;
        }
      }
    }

    // Chain connected edge pixels into continuous vector polylines
    const visited = new Uint8Array(count);
    const dirs = [
      [1, 0], [1, 1], [0, 1], [-1, 1],
      [-1, 0], [-1, -1], [0, -1], [1, -1],
    ];

    for (let y = 1; y < heightPx - 1; y++) {
      for (let x = 1; x < widthPx - 1; x++) {
        const startIdx = y * widthPx + x;
        if (!edgeMap[startIdx] || visited[startIdx]) continue;

        const pts: VectorPoint[] = [];
        let cx = x;
        let cy = y;
        while (true) {
          const cur = cy * widthPx + cx;
          visited[cur] = 1;
          pts.push({ x: cx, y: cy });
          let moved = false;
          for (let d = 0; d < dirs.length; d++) {
            const nx = cx + dirs[d][0];
            const ny = cy + dirs[d][1];
            if (nx > 0 && nx < widthPx - 1 && ny > 0 && ny < heightPx - 1) {
              const nIdx = ny * widthPx + nx;
              if (edgeMap[nIdx] && !visited[nIdx]) {
                cx = nx;
                cy = ny;
                moved = true;
                break;
              }
            }
          }
          if (!moved || pts.length > 1500) break;
        }

        if (pts.length >= 3) {
          // Thin vertices mildly (keep every 2nd vertex plus endpoint) for crisp SVG/DXF
          const simplified: VectorPoint[] = [pts[0]];
          for (let k = 2; k < pts.length - 1; k += 2) {
            simplified.push(pts[k]);
          }
          simplified.push(pts[pts.length - 1]);
          polylines.push({ points: simplified });
        }
      }
    }

    pCtx.fillStyle = '#ffffff';
    pCtx.fillRect(0, 0, widthPx, heightPx);
    pCtx.strokeStyle = '#090d16';
    pCtx.lineWidth = 1.3;
    pCtx.lineJoin = 'round';
    pCtx.lineCap = 'round';
    polylines.forEach((poly) => {
      if (poly.points.length < 2) return;
      pCtx.beginPath();
      pCtx.moveTo(poly.points[0].x, poly.points[0].y);
      for (let i = 1; i < poly.points.length; i++) {
        pCtx.lineTo(poly.points[i].x, poly.points[i].y);
      }
      pCtx.stroke();
    });
    extractBinaryFromCanvas(pCtx, binaryGrid, widthPx, heightPx);
  }
  // 6. Continuous Archimedes Spiral Guilloche Screen
  else if (algo === 'guilloche') {
    const rings = Math.max(16, Math.min(80, Math.round(settings.guillocheRings)));
    const cx = widthPx / 2;
    const cy = heightPx / 2;
    const maxRadius = Math.min(widthPx, heightPx) * 0.48;
    const spacing = maxRadius / rings;

    const spiralPts: VectorPoint[] = [];
    let theta = 0;
    const maxTheta = rings * Math.PI * 2;
    let wavePhase = 0;

    while (theta <= maxTheta) {
      const baseR = (theta / (Math.PI * 2)) * spacing;
      const sx = Math.min(widthPx - 1, Math.max(0, Math.round(cx + baseR * Math.cos(theta))));
      const sy = Math.min(heightPx - 1, Math.max(0, Math.round(cy + baseR * Math.sin(theta))));
      const darkness = 1 - grayGrid[sy * widthPx + sx] / 255;

      const amp = darkness * spacing * 0.44;
      wavePhase += 0.42 + darkness * 0.65;
      const rMod = Math.max(0, baseR + Math.sin(wavePhase) * amp);
      const px = cx + rMod * Math.cos(theta);
      const py = cy + rMod * Math.sin(theta);

      if (px >= 0 && px < widthPx && py >= 0 && py < heightPx) {
        spiralPts.push({ x: Number(px.toFixed(2)), y: Number(py.toFixed(2)) });
      }
      const dTheta = Math.max(0.015, Math.min(0.16, 1.9 / Math.max(8, baseR)));
      theta += dTheta;
    }

    if (spiralPts.length > 2) {
      polylines.push({ points: spiralPts });
    }

    pCtx.fillStyle = '#ffffff';
    pCtx.fillRect(0, 0, widthPx, heightPx);
    pCtx.strokeStyle = '#090d16';
    pCtx.lineWidth = 1.05;
    pCtx.beginPath();
    spiralPts.forEach((pt, idx) => {
      if (idx === 0) pCtx.moveTo(pt.x, pt.y);
      else pCtx.lineTo(pt.x, pt.y);
    });
    pCtx.stroke();
    extractBinaryFromCanvas(pCtx, binaryGrid, widthPx, heightPx);
  }
  // 7. Continuous Grayscale PWM / CNC Depth Relief Heightmap
  else {
    const outImg = pCtx.createImageData(widthPx, heightPx);
    const out = outImg.data;
    // Slight Gaussian blur on relief heightmap for clean 3D machining surfaces
    let map = new Uint8Array(grayGrid);
    if (algo === 'relief_heightmap') {
      const smoothed = new Uint8Array(count);
      for (let y = 1; y < heightPx - 1; y++) {
        for (let x = 1; x < widthPx - 1; x++) {
          const i = y * widthPx + x;
          smoothed[i] = Math.round(
            (grayGrid[i] * 4 +
              grayGrid[i - 1] * 2 +
              grayGrid[i + 1] * 2 +
              grayGrid[i - widthPx] * 2 +
              grayGrid[i + widthPx] * 2 +
              grayGrid[i - widthPx - 1] +
              grayGrid[i - widthPx + 1] +
              grayGrid[i + widthPx - 1] +
              grayGrid[i + widthPx + 1]) /
              16
          );
        }
      }
      map = smoothed;
    }
    for (let i = 0; i < count; i++) {
      const v = map[i];
      out[i * 4] = v;
      out[i * 4 + 1] = v;
      out[i * 4 + 2] = v;
      out[i * 4 + 3] = 255;
      binaryGrid[i] = v < 245 ? 1 : 0;
    }
    pCtx.putImageData(outImg, 0, 0);
  }

  // Generate G-code preview and exact telemetry metrics
  const gcodeObj = buildGcodeDocument(
    {
      widthPx,
      heightPx,
      binaryGrid,
      grayGrid,
      halftones,
      lines,
      polylines,
    },
    settings,
    physicalWidthMm,
    physicalHeightMm
  );

  let activePixels = 0;
  for (let i = 0; i < count; i++) {
    if (binaryGrid[i]) activePixels++;
  }

  const vectorElementCount = halftones.length + lines.length + polylines.length;

  return {
    processedCanvas,
    originalCanvas,
    widthPx,
    heightPx,
    binaryGrid,
    grayGrid,
    halftones,
    lines,
    polylines,
    stats: {
      widthPx,
      heightPx,
      physicalWidthMm,
      physicalHeightMm,
      activeCoveragePct: Number(((activePixels / Math.max(1, count)) * 100).toFixed(1)),
      vectorElementCount,
      burnDistanceMm: gcodeObj.burnDistanceMm,
      travelDistanceMm: gcodeObj.travelDistanceMm,
      estimatedMinutes: gcodeObj.estimatedMinutes,
    },
    gcodePreview: gcodeObj.gcode,
  };
}

function paintBinaryToCanvas(
  ctx: CanvasRenderingContext2D,
  binaryGrid: Uint8Array,
  width: number,
  height: number
) {
  const img = ctx.createImageData(width, height);
  const d = img.data;
  for (let i = 0; i < binaryGrid.length; i++) {
    const val = binaryGrid[i] ? 10 : 255;
    d[i * 4] = val;
    d[i * 4 + 1] = val;
    d[i * 4 + 2] = val;
    d[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

function extractBinaryFromCanvas(
  ctx: CanvasRenderingContext2D,
  binaryGrid: Uint8Array,
  width: number,
  height: number
) {
  const d = ctx.getImageData(0, 0, width, height).data;
  for (let i = 0; i < binaryGrid.length; i++) {
    binaryGrid[i] = d[i * 4] < 160 ? 1 : 0;
  }
}

function drawHalftonePrimitive(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  shape: HalftoneShape
) {
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  } else if (shape === 'square') {
    ctx.rect(cx - r, cy - r, r * 2, r * 2);
  } else if (shape === 'diamond') {
    ctx.moveTo(cx, cy - r * 1.15);
    ctx.lineTo(cx + r * 1.15, cy);
    ctx.lineTo(cx, cy + r * 1.15);
    ctx.lineTo(cx - r * 1.15, cy);
    ctx.closePath();
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = cx + Math.cos(a) * r * 1.1;
      const py = cy + Math.sin(a) * r * 1.1;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.fill();
}

function buildGcodeDocument(
  data: {
    widthPx: number;
    heightPx: number;
    binaryGrid: Uint8Array;
    grayGrid: Uint8Array;
    halftones: HalftonePrimitive[];
    lines: LineSegment[];
    polylines: VectorPolyline[];
  },
  settings: EngravingSettings,
  physicalWidthMm: number,
  physicalHeightMm: number
): {
  gcode: string;
  burnDistanceMm: number;
  travelDistanceMm: number;
  estimatedMinutes: number;
} {
  const sx = physicalWidthMm / data.widthPx;
  const sy = physicalHeightMm / data.heightPx;
  const sMax = Math.max(10, Math.round(settings.laserMaxPower));
  const sMin = Math.max(0, Math.round(settings.laserMinPower));
  const feed = Math.max(100, Math.round(settings.feedRateMmMin));
  const travel = Math.max(500, Math.round(settings.travelRateMmMin));
  const laserCmd = settings.laserMode === 'M3' ? 'M3' : 'M4';

  const header: string[] = [
    `; TrueArtAvatar Engraving & Relief Studio · GRBL 1.1 / Marlin Laser G-Code`,
    `; Algorithm: ${settings.algorithm} · Material: ${settings.materialPreset}`,
    `; Dimensions: ${physicalWidthMm.toFixed(1)}mm x ${physicalHeightMm.toFixed(1)}mm @ ${settings.dpi} DPI`,
    `G21 ; Millimeters`,
    `G90 ; Absolute positioning`,
    `G0 F${travel}`,
    `${laserCmd} S0`,
  ];

  const body: string[] = [];
  let burnMm = 0;
  let travelMm = 0;
  let curX = 0;
  let curY = 0;

  const moveRapid = (x: number, y: number) => {
    const dist = Math.hypot(x - curX, y - curY);
    travelMm += dist;
    curX = x;
    curY = y;
    body.push(`G0 X${x.toFixed(2)} Y${y.toFixed(2)}`);
  };

  const moveBurn = (x: number, y: number, power: number) => {
    const dist = Math.hypot(x - curX, y - curY);
    burnMm += dist;
    curX = x;
    curY = y;
    body.push(`G1 X${x.toFixed(2)} Y${y.toFixed(2)} S${power} F${feed}`);
  };

  // Vector Path G-code for Vector Algorithms
  if (settings.algorithm === 'halftone' && data.halftones.length > 0) {
    data.halftones.forEach((dot) => {
      const cx = dot.x * sx;
      const cy = physicalHeightMm - dot.y * sy;
      const r = dot.radius * sx;
      if (r < 0.08) return;
      moveRapid(cx + r, cy);
      // 8-segment polygon circle approximation for universal GRBL compatibility
      for (let step = 1; step <= 8; step++) {
        const ang = (step / 8) * Math.PI * 2;
        moveBurn(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, sMax);
      }
      body.push(`G1 S0`);
    });
  } else if (settings.algorithm === 'crosshatch' && data.lines.length > 0) {
    data.lines.forEach((ln) => {
      const x1 = ln.x1 * sx;
      const y1 = physicalHeightMm - ln.y1 * sy;
      const x2 = ln.x2 * sx;
      const y2 = physicalHeightMm - ln.y2 * sy;
      moveRapid(x1, y1);
      moveBurn(x2, y2, sMax);
      body.push(`G1 S0`);
    });
  } else if (
    (settings.algorithm === 'edge_contour' || settings.algorithm === 'guilloche') &&
    data.polylines.length > 0
  ) {
    data.polylines.forEach((poly) => {
      if (poly.points.length < 2) return;
      const firstX = poly.points[0].x * sx;
      const firstY = physicalHeightMm - poly.points[0].y * sy;
      moveRapid(firstX, firstY);
      for (let i = 1; i < poly.points.length; i++) {
        const px = poly.points[i].x * sx;
        const py = physicalHeightMm - poly.points[i].y * sy;
        moveBurn(px, py, sMax);
      }
      body.push(`G1 S0`);
    });
  } else {
    // Raster Serpentine / Bidirectional Run-Length Scanline Engine
    const rowStep = Math.max(1, Math.round((settings.lineIntervalMm || 0.1) / Math.max(0.05, sy)));
    let reverse = false;
    for (let y = 0; y < data.heightPx; y += rowStep) {
      const physY = Number((physicalHeightMm - y * sy).toFixed(2));
      const rowOffset = y * data.widthPx;

      // Scan runs inside row
      let hasBurn = false;
      for (let x = 0; x < data.widthPx; x++) {
        if (data.binaryGrid[rowOffset + x]) {
          hasBurn = true;
          break;
        }
      }
      if (!hasBurn && settings.skipWhitespace) continue;

      if (settings.algorithm === 'grayscale_laser' || settings.algorithm === 'relief_heightmap') {
        // Variable PWM horizontal quantization blocks
        let x = reverse ? data.widthPx - 1 : 0;
        const stepX = reverse ? -1 : 1;
        let inRow = false;
        while (x >= 0 && x < data.widthPx) {
          const g = data.grayGrid[rowOffset + x];
          const darkness = 1 - g / 255;
          const power = Math.round(sMin + darkness * (sMax - sMin));
          const px = x * sx;
          if (!settings.skipWhitespace || darkness > 0.04) {
            if (!inRow) {
              moveRapid(px, physY);
              inRow = true;
            }
            moveBurn(px, physY, power);
          } else if (inRow) {
            body.push(`G1 S0`);
            inRow = false;
          }
          x += stepX;
        }
        if (inRow) body.push(`G1 S0`);
      } else {
        // Binary run-length compressed scan runs (ultra compact G-code)
        const runs: { startX: number; endX: number }[] = [];
        let runStart = -1;
        for (let x = 0; x < data.widthPx; x++) {
          const on = data.binaryGrid[rowOffset + x] === 1;
          if (on && runStart === -1) runStart = x;
          else if (!on && runStart !== -1) {
            runs.push({ startX: runStart, endX: x - 1 });
            runStart = -1;
          }
        }
        if (runStart !== -1) runs.push({ startX: runStart, endX: data.widthPx - 1 });

        const orderedRuns = reverse ? runs.slice().reverse() : runs;
        orderedRuns.forEach((run) => {
          const xStart = (reverse ? run.endX : run.startX) * sx;
          const xEnd = (reverse ? run.startX : run.endX) * sx;
          moveRapid(xStart, physY);
          moveBurn(Math.abs(xEnd - xStart) < 0.05 ? xEnd + 0.08 : xEnd, physY, sMax);
          body.push(`G1 S0`);
        });
      }

      if (settings.serpentine) reverse = !reverse;
    }
  }

  const footer = [`M5 ; Laser Off`, `G0 X0 Y0 F${travel}`, `M2 ; End Program`];
  const estMinutes = burnMm / feed + travelMm / travel;

  return {
    gcode: [...header, ...body, ...footer].join('\n'),
    burnDistanceMm: Math.round(burnMm),
    travelDistanceMm: Math.round(travelMm),
    estimatedMinutes: Number(Math.max(0.05, estMinutes).toFixed(2)),
  };
}

/**
 * Computes PNG CRC-32 for physical DPI `pHYs` chunk injection.
 */
function crc32Bytes(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Exports a PNG Blob with an authentic embedded `pHYs` DPI metadata chunk (CAM / laser software compatible).
 */
export async function exportEngravingPngWithDpi(
  canvas: HTMLCanvasElement,
  dpi: number
): Promise<Blob> {
  const baseBlob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encode failed.'))), 'image/png');
  });
  const buf = new Uint8Array(await baseBlob.arrayBuffer());

  // Locate first IDAT chunk (insert pHYs right before IDAT)
  let offset = 8; // skip 8-byte PNG signature
  while (offset + 8 < buf.length) {
    const len =
      (buf[offset] << 24) |
      (buf[offset + 1] << 16) |
      (buf[offset + 2] << 8) |
      buf[offset + 3];
    const type = String.fromCharCode(
      buf[offset + 4],
      buf[offset + 5],
      buf[offset + 6],
      buf[offset + 7]
    );
    if (type === 'IDAT') break;
    offset += 12 + len;
  }

  const ppm = Math.round(Math.max(72, Math.min(1200, dpi)) * 39.3700787);
  // Build 21-byte pHYs chunk: 4 len (9) + 4 type ('pHYs') + 9 data + 4 crc
  const physChunk = new Uint8Array(21);
  const view = new DataView(physChunk.buffer);
  view.setUint32(0, 9, false);
  physChunk[4] = 112; // p
  physChunk[5] = 72;  // H
  physChunk[6] = 89;  // Y
  physChunk[7] = 115; // s
  view.setUint32(8, ppm, false);
  view.setUint32(12, ppm, false);
  physChunk[16] = 1; // unit specifier = meters
  const crc = crc32Bytes(physChunk.subarray(4, 17));
  view.setUint32(17, crc, false);

  const out = new Uint8Array(buf.length + physChunk.length);
  out.set(buf.subarray(0, offset), 0);
  out.set(physChunk, offset);
  out.set(buf.subarray(offset), offset + physChunk.length);

  return new Blob([out], { type: 'image/png' });
}

/**
 * Exports genuine millimeter-calibrated Vector SVG.
 */
export function exportEngravingSvg(
  result: ProcessedEngravingResult,
  settings: EngravingSettings
): string {
  const { widthPx, heightPx, halftones, lines, polylines, binaryGrid, stats } = result;
  const wMm = stats.physicalWidthMm;
  const hMm = stats.physicalHeightMm;
  const sx = wMm / widthPx;
  const sy = hMm / heightPx;

  const elements: string[] = [];

  if (settings.algorithm === 'halftone' && halftones.length > 0) {
    halftones.forEach((d) => {
      const cx = (d.x * sx).toFixed(2);
      const cy = (d.y * sy).toFixed(2);
      const r = (d.radius * sx).toFixed(2);
      if (d.shape === 'circle') {
        elements.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#090d16"/>`);
      } else if (d.shape === 'square') {
        const size = (Number(r) * 2).toFixed(2);
        const x0 = (Number(cx) - Number(r)).toFixed(2);
        const y0 = (Number(cy) - Number(r)).toFixed(2);
        elements.push(`<rect x="${x0}" y="${y0}" width="${size}" height="${size}" fill="#090d16"/>`);
      } else if (d.shape === 'diamond') {
        const rv = Number(r) * 1.15;
        const pts = `${cx},${(Number(cy) - rv).toFixed(2)} ${(Number(cx) + rv).toFixed(2)},${cy} ${cx},${(Number(cy) + rv).toFixed(2)} ${(Number(cx) - rv).toFixed(2)},${cy}`;
        elements.push(`<polygon points="${pts}" fill="#090d16"/>`);
      } else {
        const rv = Number(r) * 1.1;
        const hexPts: string[] = [];
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          hexPts.push(`${(Number(cx) + Math.cos(a) * rv).toFixed(2)},${(Number(cy) + Math.sin(a) * rv).toFixed(2)}`);
        }
        elements.push(`<polygon points="${hexPts.join(' ')}" fill="#090d16"/>`);
      }
    });
  } else if (settings.algorithm === 'crosshatch' && lines.length > 0) {
    lines.forEach((ln) => {
      elements.push(
        `<line x1="${(ln.x1 * sx).toFixed(2)}" y1="${(ln.y1 * sy).toFixed(2)}" x2="${(ln.x2 * sx).toFixed(2)}" y2="${(ln.y2 * sy).toFixed(2)}" stroke="#090d16" stroke-width="${Math.max(0.15, sx * 0.9).toFixed(2)}" stroke-linecap="round"/>`
      );
    });
  } else if ((settings.algorithm === 'edge_contour' || settings.algorithm === 'guilloche') && polylines.length > 0) {
    polylines.forEach((poly) => {
      const ptStr = poly.points.map((p) => `${(p.x * sx).toFixed(2)},${(p.y * sy).toFixed(2)}`).join(' ');
      elements.push(
        `<polyline points="${ptStr}" fill="none" stroke="#090d16" stroke-width="${Math.max(0.18, sx * 1.1).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`
      );
    });
  } else {
    // Run-length horizontal vector scan rects for dithered images
    const rectH = sy.toFixed(3);
    for (let y = 0; y < heightPx; y++) {
      let runStart = -1;
      for (let x = 0; x < widthPx; x++) {
        const on = binaryGrid[y * widthPx + x] === 1;
        if (on && runStart === -1) runStart = x;
        else if (!on && runStart !== -1) {
          const w = ((x - runStart) * sx).toFixed(3);
          elements.push(
            `<rect x="${(runStart * sx).toFixed(2)}" y="${(y * sy).toFixed(2)}" width="${w}" height="${rectH}" fill="#090d16"/>`
          );
          runStart = -1;
        }
      }
      if (runStart !== -1) {
        elements.push(
          `<rect x="${(runStart * sx).toFixed(2)}" y="${(y * sy).toFixed(2)}" width="${((widthPx - runStart) * sx).toFixed(3)}" height="${rectH}" fill="#090d16"/>`
        );
      }
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${wMm}mm" height="${hMm}mm" viewBox="0 0 ${wMm} ${hMm}">
  <title>TrueArtAvatar Engraving Vector (${settings.algorithm})</title>
  <rect x="0" y="0" width="${wMm}" height="${hMm}" fill="#ffffff"/>
  <g id="engraving-layer">
    ${elements.join('\n    ')}
  </g>
</svg>`;
}

/**
 * Exports standard AutoCAD R12 ASCII DXF (.dxf) with CARTESIAN coordinates in millimeters.
 */
export function exportEngravingDxf(
  result: ProcessedEngravingResult,
  settings: EngravingSettings
): string {
  const { widthPx, heightPx, halftones, lines, polylines, binaryGrid, stats } = result;
  const wMm = stats.physicalWidthMm;
  const hMm = stats.physicalHeightMm;
  const sx = wMm / widthPx;
  const sy = hMm / heightPx;

  const entities: string[] = [];

  if (settings.algorithm === 'halftone' && halftones.length > 0) {
    halftones.forEach((d) => {
      const cx = (d.x * sx).toFixed(3);
      const cy = (hMm - d.y * sy).toFixed(3);
      const r = Math.max(0.05, d.radius * sx).toFixed(3);
      entities.push(`0\nCIRCLE\n8\nENGRAVE\n10\n${cx}\n20\n${cy}\n30\n0.0\n40\n${r}`);
    });
  } else if (settings.algorithm === 'crosshatch' && lines.length > 0) {
    lines.forEach((ln) => {
      entities.push(
        `0\nLINE\n8\nENGRAVE\n10\n${(ln.x1 * sx).toFixed(3)}\n20\n${(hMm - ln.y1 * sy).toFixed(3)}\n30\n0.0\n11\n${(ln.x2 * sx).toFixed(3)}\n21\n${(hMm - ln.y2 * sy).toFixed(3)}\n31\n0.0`
      );
    });
  } else if ((settings.algorithm === 'edge_contour' || settings.algorithm === 'guilloche') && polylines.length > 0) {
    polylines.forEach((poly) => {
      if (poly.points.length < 2) return;
      entities.push(`0\nPOLYLINE\n8\nENGRAVE\n66\n1\n70\n0`);
      poly.points.forEach((pt) => {
        entities.push(`0\nVERTEX\n8\nENGRAVE\n10\n${(pt.x * sx).toFixed(3)}\n20\n${(hMm - pt.y * sy).toFixed(3)}\n30\n0.0`);
      });
      entities.push(`0\nSEQEND`);
    });
  } else {
    // Export black scanline horizontal line strokes cleanly
    for (let y = 0; y < heightPx; y += 2) {
      let runStart = -1;
      const py = (hMm - y * sy).toFixed(3);
      for (let x = 0; x < widthPx; x++) {
        const on = binaryGrid[y * widthPx + x] === 1;
        if (on && runStart === -1) runStart = x;
        else if (!on && runStart !== -1) {
          entities.push(
            `0\nLINE\n8\nENGRAVE\n10\n${(runStart * sx).toFixed(3)}\n20\n${py}\n30\n0.0\n11\n${(x * sx).toFixed(3)}\n21\n${py}\n31\n0.0`
          );
          runStart = -1;
        }
      }
      if (runStart !== -1) {
        entities.push(
          `0\nLINE\n8\nENGRAVE\n10\n${(runStart * sx).toFixed(3)}\n20\n${py}\n30\n0.0\n11\n${wMm.toFixed(3)}\n21\n${py}\n31\n0.0`
        );
      }
    }
  }

  return `0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$EXTMIN\n10\n0.0\n20\n0.0\n30\n0.0\n9\n$EXTMAX\n10\n${wMm.toFixed(3)}\n20\n${hMm.toFixed(3)}\n30\n0.0\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${entities.join('\n')}\n0\nENDSEC\n0\nEOF\n`;
}

/**
 * Generates a watertight Binary 3D STL Mesh for CNC 2.5D bas-relief carving or 3D-printed backlit lithophanes.
 */
export function exportReliefStlBinary(
  result: ProcessedEngravingResult,
  settings: EngravingSettings
): Blob {
  // Downsample height grid cleanly (~140 cols) so STL stays snappy (~30-70k triangles, ~2-4MB)
  const targetCols = Math.min(140, result.widthPx);
  const scale = targetCols / result.widthPx;
  const cols = targetCols;
  const rows = Math.max(24, Math.round(result.heightPx * scale));

  const wMm = result.stats.physicalWidthMm;
  const hMm = result.stats.physicalHeightMm;
  const baseMm = Math.max(0.4, settings.stlBaseMm);
  const reliefMm = Math.max(0.5, settings.stlReliefMm);

  const zGrid = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const sy = Math.min(result.heightPx - 1, Math.floor((r / (rows - 1)) * (result.heightPx - 1)));
    for (let c = 0; c < cols; c++) {
      const sx = Math.min(result.widthPx - 1, Math.floor((c / (cols - 1)) * (result.widthPx - 1)));
      const lumNorm = result.grayGrid[sy * result.widthPx + sx] / 255;
      // Lithophane standard: darker regions are thicker unless inverted
      const depthFactor = 1 - lumNorm;
      zGrid[r * cols + c] = baseMm + depthFactor * reliefMm;
    }
  }

  const topQuads = (cols - 1) * (rows - 1);
  const sideQuads = 2 * (cols - 1) + 2 * (rows - 1);
  const bottomTris = topQuads * 2;
  const totalTriangles = topQuads * 2 + sideQuads * 2 + bottomTris;

  const buffer = new ArrayBuffer(84 + totalTriangles * 50);
  const view = new DataView(buffer);

  // 80-byte STL ASCII header
  const headerStr = 'TrueArtAvatar Engraving Relief Binary STL (mm)';
  for (let i = 0; i < 80; i++) {
    view.setUint8(i, i < headerStr.length ? headerStr.charCodeAt(i) : 32);
  }
  view.setUint32(80, totalTriangles, true);

  let offset = 84;
  const writeTri = (
    x1: number, y1: number, z1: number,
    x2: number, y2: number, z2: number,
    x3: number, y3: number, z3: number
  ) => {
    const ux = x2 - x1, uy = y2 - y1, uz = z2 - z1;
    const vx = x3 - x1, vy = y3 - y1, vz = z3 - z1;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;

    view.setFloat32(offset, nx, true);
    view.setFloat32(offset + 4, ny, true);
    view.setFloat32(offset + 8, nz, true);

    view.setFloat32(offset + 12, x1, true);
    view.setFloat32(offset + 16, y1, true);
    view.setFloat32(offset + 20, z1, true);

    view.setFloat32(offset + 24, x2, true);
    view.setFloat32(offset + 28, y2, true);
    view.setFloat32(offset + 32, z2, true);

    view.setFloat32(offset + 36, x3, true);
    view.setFloat32(offset + 40, y3, true);
    view.setFloat32(offset + 44, z3, true);

    view.setUint16(offset + 48, 0, true);
    offset += 50;
  };

  const getX = (c: number) => (c / (cols - 1)) * wMm;
  const getY = (r: number) => hMm - (r / (rows - 1)) * hMm;
  const getZ = (r: number, c: number) => zGrid[r * cols + c];

  // Top relief surface + Bottom flat base
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const x0 = getX(c), x1 = getX(c + 1);
      const y0 = getY(r), y1 = getY(r + 1);
      const z00 = getZ(r, c), z10 = getZ(r, c + 1);
      const z01 = getZ(r + 1, c), z11 = getZ(r + 1, c + 1);

      writeTri(x0, y0, z00, x1, y1, z11, x1, y0, z10);
      writeTri(x0, y0, z00, x0, y1, z01, x1, y1, z11);

      writeTri(x0, y0, 0, x1, y0, 0, x1, y1, 0);
      writeTri(x0, y0, 0, x1, y1, 0, x0, y1, 0);
    }
  }

  // Side walls for watertight solid
  for (let c = 0; c < cols - 1; c++) {
    const x0 = getX(c), x1 = getX(c + 1);
    // Top edge (r = 0)
    writeTri(x0, hMm, getZ(0, c), x1, hMm, getZ(0, c + 1), x1, hMm, 0);
    writeTri(x0, hMm, getZ(0, c), x1, hMm, 0, x0, hMm, 0);
    // Bottom edge (r = rows - 1)
    writeTri(x0, 0, getZ(rows - 1, c), x1, 0, 0, x1, 0, getZ(rows - 1, c + 1));
    writeTri(x0, 0, getZ(rows - 1, c), x0, 0, 0, x1, 0, 0);
  }

  for (let r = 0; r < rows - 1; r++) {
    const y0 = getY(r), y1 = getY(r + 1);
    // Left edge (c = 0)
    writeTri(0, y0, getZ(r, 0), 0, y1, 0, 0, y1, getZ(r + 1, 0));
    writeTri(0, y0, getZ(r, 0), 0, y0, 0, 0, y1, 0);
    // Right edge (c = cols - 1)
    writeTri(wMm, y0, getZ(r, cols - 1), wMm, y1, getZ(r + 1, cols - 1), wMm, y1, 0);
    writeTri(wMm, y0, getZ(r, cols - 1), wMm, y1, 0, wMm, y0, 0);
  }

  return new Blob([buffer], { type: 'application/octet-stream' });
}
