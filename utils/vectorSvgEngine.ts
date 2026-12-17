export type VectorDomainMode =
  | 'cad_technical'
  | 'diagram_flowchart'
  | 'icon_logo'
  | 'illustration_art';

export type CanvasPaddingMode = 'neutral_gray' | 'pure_white' | 'tight_fit';

export type VectorizerEngineMode = 'deterministic_local' | 'neural_multimodal';

export interface SvgPreprocessingOptions {
  targetResolution: 512 | 1024 | 2048;
  alphaToWhite: boolean;
  paddingMode: CanvasPaddingMode;
  showTokenGrid: boolean;
}

export interface VectorizerConfig {
  engine: VectorizerEngineMode;
  domain: VectorDomainMode;
  temperature: number; // 0.0 (deterministic/CAD) to 0.8 (creative natural)
  paletteColors: number; // 2..24 for region tracing
  curveSmoothing: number; // 0..1 cubic Bezier tension
  rdpTolerance: number; // 0.5..6.0 polyline simplification
  edgeStrokeThreshold: number; // 15..120 for CAD edge contour mode
  decimalPrecision: 0 | 1 | 2 | 3;
  maxTokensBudget: 4096 | 8192 | 12288 | 16384;
  customInstruction: string;
}

export interface SvgLayerInfo {
  id: string;
  label: string;
  tag: string;
  elementCount: number;
  primaryColor: string;
  visible: boolean;
}

export interface SvgTelemetryStats {
  rawBytes: number;
  optimizedBytes: number;
  reductionPct: number;
  pathCount: number;
  primitiveCount: number;
  groupCount: number;
  estimatedTokens: number;
  viewBox: string;
}

export interface PreprocessedRasterResult {
  dataUrl: string;
  width: number;
  height: number;
  sourceWidth: number;
  sourceHeight: number;
  hadTransparency: boolean;
  canvasBgHex: string;
  tokenGridSize: number; // 32x32 = 1024 vision tokens
}

export interface DomainPresetSpec {
  id: VectorDomainMode;
  name: string;
  recommendedTemp: number;
  paletteColors: number;
  rdpTolerance: number;
  curveSmoothing: number;
  summary: string;
  promptHint: string;
}

export const DOMAIN_PRESETS: DomainPresetSpec[] = [
  {
    id: 'cad_technical',
    name: 'CAD & Floor Plans',
    recommendedTemp: 0.1,
    paletteColors: 4,
    rdpTolerance: 1.0,
    curveSmoothing: 0.05,
    summary: 'Orthogonal strokes, crisp structural paths, thin architectural lines, minimal rounding.',
    promptHint: 'Prioritize exact geometric lines, orthogonal walls, thin uniform strokes, and clean semantic <g> structural layers.',
  },
  {
    id: 'diagram_flowchart',
    name: 'Diagrams & Wireframes',
    recommendedTemp: 0.2,
    paletteColors: 8,
    rdpTolerance: 1.2,
    curveSmoothing: 0.2,
    summary: 'Sharp boxes, connectors, readable labels, UI components, and flowcharts.',
    promptHint: 'Use crisp <rect>, <line>, <polygon>, and <path> connectors grouped by node and flow hierarchy with clean typography.',
  },
  {
    id: 'icon_logo',
    name: 'Icons & Brand Marks',
    recommendedTemp: 0.25,
    paletteColors: 6,
    rdpTolerance: 1.5,
    curveSmoothing: 0.65,
    summary: 'Smooth cubic Bezier curves, balanced fills, compact scalable symbol geometry.',
    promptHint: 'Trace smooth closed Bezier <path> shapes with minimal anchor points and cohesive flat color layers.',
  },
  {
    id: 'illustration_art',
    name: 'Illustrations & Scenes',
    recommendedTemp: 0.65,
    paletteColors: 16,
    rdpTolerance: 1.8,
    curveSmoothing: 0.75,
    summary: 'Multi-layered color regions, organic contours, depth ordering, painterly detail.',
    promptHint: 'Render layered back-to-front organic vector regions with nuanced palette separation and rich atmospheric detail.',
  },
];

export type SampleAssetId =
  | 'cad_floorplan'
  | 'architecture_diagram'
  | 'brand_emblem'
  | 'editorial_scene';

export interface SampleAssetSpec {
  id: SampleAssetId;
  title: string;
  domain: VectorDomainMode;
  dimensions: string;
  description: string;
}

export const SAMPLE_ASSETS: SampleAssetSpec[] = [
  {
    id: 'cad_floorplan',
    title: 'Studio Loft CAD Floorplan',
    domain: 'cad_technical',
    dimensions: '1024 × 1024',
    description: 'Architectural blueprint with walls, door swings, dimension ticks & furniture blocks.',
  },
  {
    id: 'architecture_diagram',
    title: 'MoE Inference Pipeline Diagram',
    domain: 'diagram_flowchart',
    dimensions: '1024 × 1024',
    description: 'Technical system flowchart with blocks, directional arrows & routing branches.',
  },
  {
    id: 'brand_emblem',
    title: 'Precision Geometric Emblem',
    domain: 'icon_logo',
    dimensions: '1024 × 1024',
    description: 'High-contrast multi-tone brand mark with crisp arcs and transparent background.',
  },
  {
    id: 'editorial_scene',
    title: 'Sunset Observatory Illustration',
    domain: 'illustration_art',
    dimensions: '1024 × 1024',
    description: 'Layered landscape composition with ridges, observatory dome & atmospheric gradients.',
  },
];

/**
 * Generates self-contained, zero-dependency procedural raster sample images on Canvas
 * so the workspace loads immediately with rich test subjects across all 4 SVG-Anything domains.
 */
export function generateSampleRasterDataUrl(sampleId: SampleAssetId): string {
  const size = 768;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (sampleId === 'cad_floorplan') {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, size, size);

    // Subtle drafting grid
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 48; i < size; i += 48) {
      ctx.beginPath();
      ctx.moveTo(i, 32);
      ctx.lineTo(i, size - 32);
      ctx.moveTo(32, i);
      ctx.lineTo(size - 32, i);
      ctx.stroke();
    }

    // Outer structural perimeter walls
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10;
    ctx.strokeRect(96, 96, 576, 576);

    // Interior room partitions
    ctx.lineWidth = 6;
    ctx.beginPath();
    // Studio partition
    ctx.moveTo(96, 360);
    ctx.lineTo(390, 360);
    ctx.moveTo(450, 360);
    ctx.lineTo(672, 360);
    // Vertical partition
    ctx.moveTo(420, 96);
    ctx.lineTo(420, 290);
    ctx.moveTo(420, 360);
    ctx.lineTo(420, 520);
    ctx.stroke();

    // Door swing arcs
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(390, 360, 60, Math.PI, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(390, 360);
    ctx.lineTo(390, 300);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(420, 290, 56, 0, Math.PI * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(420, 290);
    ctx.lineTo(476, 290);
    ctx.stroke();

    // Desk, table & studio blocks
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.fillRect(136, 136, 180, 74);
    ctx.strokeRect(136, 136, 180, 74);

    ctx.fillRect(475, 136, 155, 95);
    ctx.strokeRect(475, 136, 155, 95);

    ctx.beginPath();
    ctx.arc(250, 520, 64, 0, Math.PI * 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();
    ctx.stroke();

    // CAD dimension callouts
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('WORKBENCH 2400mm', 142, 244);
    ctx.fillText('RENDER BAY', 485, 265);
    ctx.fillText('COMMON ATRIUM', 180, 622);
    ctx.fillText('7200mm', 345, 76);
  } else if (sampleId === 'architecture_diagram') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    const drawNode = (x: number, y: number, w: number, h: number, fill: string, stroke: string, label: string, sub: string) => {
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(label, x + 20, y + 36);
      ctx.fillStyle = '#475569';
      ctx.font = '15px monospace';
      ctx.fillText(sub, x + 20, y + 62);
    };

    const drawArrow = (x1: number, y1: number, x2: number, y2: number, color = '#334155') => {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const angle = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 12 * Math.cos(angle - 0.4), y2 - 12 * Math.sin(angle - 0.4));
      ctx.lineTo(x2 - 12 * Math.cos(angle + 0.4), y2 - 12 * Math.sin(angle + 0.4));
      ctx.closePath();
      ctx.fill();
    };

    drawNode(234, 68, 300, 86, '#eff6ff', '#2563eb', '2048x2048 Canvas Input', 'Alpha Flatten + Pad');
    drawArrow(384, 154, 384, 212, '#2563eb');
    drawNode(194, 218, 380, 92, '#f0fdf4', '#16a34a', 'DeepEncoder (32x32 Grid)', '1024 Vision Tokens');
    drawArrow(304, 310, 200, 392, '#0f766e');
    drawArrow(464, 310, 568, 392, '#0f766e');
    drawNode(64, 398, 272, 92, '#fefce8', '#ca8a04', 'MoE Router (0.5B Act)', 'Geometry + CAD Expert');
    drawNode(432, 398, 272, 92, '#fdf2f8', '#db2777', 'MoE Router (0.5B Act)', 'Curve + Color Expert');
    drawArrow(200, 490, 340, 578, '#475569');
    drawArrow(568, 490, 428, 578, '#475569');
    drawNode(184, 584, 400, 96, '#f8fafc', '#0f172a', 'Structured SVG-Anything', '<g> Layers · Bezier <path>');
  } else if (sampleId === 'brand_emblem') {
    // Transparent canvas with crisp geometric shield/prism emblem to test alpha-to-white flattening
    ctx.clearRect(0, 0, size, size);

    // Outer hexagonal ring
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const x = 384 + 270 * Math.cos(a);
      const y = 384 + 270 * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // Inner bright indigo prism
    ctx.fillStyle = '#4f46e5';
    ctx.beginPath();
    ctx.moveTo(384, 175);
    ctx.lineTo(560, 470);
    ctx.lineTo(208, 470);
    ctx.closePath();
    ctx.fill();

    // Overlapping teal vector arc
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.arc(384, 410, 112, 0, Math.PI * 2);
    ctx.fill();

    // Inner crisp white vector aperture triangle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(384, 326);
    ctx.lineTo(458, 456);
    ctx.lineTo(310, 456);
    ctx.closePath();
    ctx.fill();
  } else {
    // Sunset observatory illustration
    const sky = ctx.createLinearGradient(0, 0, 0, 520);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.55, '#312e81');
    sky.addColorStop(1, '#f97316');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, size, size);

    // Sun disc
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(540, 260, 86, 0, Math.PI * 2);
    ctx.fill();

    // Distant ridge
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.lineTo(190, 340);
    ctx.lineTo(370, 420);
    ctx.lineTo(590, 320);
    ctx.lineTo(size, 440);
    ctx.lineTo(size, size);
    ctx.lineTo(0, size);
    ctx.closePath();
    ctx.fill();

    // Foreground ridge
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(240, 450);
    ctx.lineTo(520, 535);
    ctx.lineTo(size, 490);
    ctx.lineTo(size, size);
    ctx.lineTo(0, size);
    ctx.closePath();
    ctx.fill();

    // Observatory dome
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(240, 450, 68, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(172, 450, 136, 62);

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(228, 392, 24, 58);
  }

  return canvas.toDataURL('image/png');
}

/**
 * Implements Unlimited-SVG input preprocessing pipeline:
 * 1. Detect transparent alpha pixels & flatten onto pure #FFFFFF canvas if enabled.
 * 2. Scale longest edge to targetResolution (2048px default) preserving aspect ratio.
 * 3. Center on square #808080 neutral gray canvas (or #FFFFFF / tight crop).
 */
export function preprocessRasterForSvg(
  img: HTMLImageElement,
  options: SvgPreprocessingOptions
): PreprocessedRasterResult {
  const srcW = img.naturalWidth || img.width || 512;
  const srcH = img.naturalHeight || img.height || 512;

  // Inspect alpha channel presence
  const probeCanvas = document.createElement('canvas');
  const probeSize = 96;
  probeCanvas.width = probeSize;
  probeCanvas.height = probeSize;
  const pCtx = probeCanvas.getContext('2d');
  let hadTransparency = false;
  if (pCtx) {
    pCtx.drawImage(img, 0, 0, probeSize, probeSize);
    const pixels = pCtx.getImageData(0, 0, probeSize, probeSize).data;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 250) {
        hadTransparency = true;
        break;
      }
    }
  }

  const target = options.targetResolution;
  const scale = target / Math.max(srcW, srcH);
  const scaledW = Math.max(1, Math.round(srcW * scale));
  const scaledH = Math.max(1, Math.round(srcH * scale));

  const outW = options.paddingMode === 'tight_fit' ? scaledW : target;
  const outH = options.paddingMode === 'tight_fit' ? scaledH : target;
  const bgHex =
    options.paddingMode === 'neutral_gray' ? '#808080' : '#ffffff';

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      dataUrl: '',
      width: outW,
      height: outH,
      sourceWidth: srcW,
      sourceHeight: srcH,
      hadTransparency,
      canvasBgHex: bgHex,
      tokenGridSize: 32,
    };
  }

  // Square canvas padding fill
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, outW, outH);

  const offsetX = Math.floor((outW - scaledW) / 2);
  const offsetY = Math.floor((outH - scaledH) / 2);

  // Alpha-to-white composite under image bounds so transparent PNG icons never render black shapes
  if (options.alphaToWhite) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(offsetX, offsetY, scaledW, scaledH);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, offsetX, offsetY, scaledW, scaledH);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: outW,
    height: outH,
    sourceWidth: srcW,
    sourceHeight: srcH,
    hadTransparency,
    canvasBgHex: bgHex,
    tokenGridSize: 32,
  };
}

// ============================================================================
// DETERMINISTIC CLIENT-SIDE VECTORIZER (Color Region + RDP + Bezier + Edge CAD)
// ============================================================================

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function rgbDistSq(a: RgbColor, b: RgbColor): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return dr * dr + dg * dg + db * db;
}

function rgbToHex(c: RgbColor): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(c.r)}${h(c.g)}${h(c.b)}`;
}

function quantizeImageColors(data: Uint8ClampedArray, k: number): { palette: RgbColor[]; labels: Uint8Array } {
  const pixelCount = data.length / 4;
  // Seed centroids via deterministic uniform stride sampling
  const samples: RgbColor[] = [];
  const stride = Math.max(1, Math.floor(pixelCount / 1800));
  for (let i = 0; i < pixelCount; i += stride) {
    const idx = i * 4;
    samples.push({ r: data[idx], g: data[idx + 1], b: data[idx + 2] });
  }

  const palette: RgbColor[] = [];
  const used = new Set<string>();
  // Prefer most distinct spread
  if (samples.length > 0) {
    palette.push({ ...samples[0] });
    used.add(rgbToHex(samples[0]));
  }
  while (palette.length < k && palette.length < samples.length) {
    let bestSample = samples[0];
    let bestMinDist = -1;
    for (const s of samples) {
      let minD = Infinity;
      for (const p of palette) {
        const d = rgbDistSq(s, p);
        if (d < minD) minD = d;
      }
      if (minD > bestMinDist) {
        bestMinDist = minD;
        bestSample = s;
      }
    }
    if (bestMinDist < 48 && palette.length >= 2) break;
    palette.push({ ...bestSample });
  }

  // 4 fast K-means refinement iterations
  for (let iter = 0; iter < 4; iter++) {
    const sums = palette.map(() => ({ r: 0, g: 0, b: 0, count: 0 }));
    for (const s of samples) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let p = 0; p < palette.length; p++) {
        const d = rgbDistSq(s, palette[p]);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = p;
        }
      }
      sums[bestIdx].r += s.r;
      sums[bestIdx].g += s.g;
      sums[bestIdx].b += s.b;
      sums[bestIdx].count++;
    }
    for (let p = 0; p < palette.length; p++) {
      if (sums[p].count > 0) {
        palette[p] = {
          r: Math.round(sums[p].r / sums[p].count),
          g: Math.round(sums[p].g / sums[p].count),
          b: Math.round(sums[p].b / sums[p].count),
        };
      }
    }
  }

  // Assign every pixel
  const labels = new Uint8Array(pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    const idx = i * 4;
    const c = { r: data[idx], g: data[idx + 1], b: data[idx + 2] };
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let p = 0; p < palette.length; p++) {
      const d = rgbDistSq(c, palette[p]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = p;
      }
    }
    labels[i] = bestIdx;
  }

  return { palette, labels };
}

interface Pt {
  x: number;
  y: number;
}

function perpendicularDistance(pt: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(pt.x - a.x, pt.y - a.y);
  const num = Math.abs(dy * pt.x - dx * pt.y + b.x * a.y - b.y * a.x);
  return num / Math.sqrt(lenSq);
}

function simplifyRdp(points: Pt[], epsilon: number): Pt[] {
  if (points.length <= 2) return points;
  let maxDist = 0;
  let index = 0;
  const end = points.length - 1;
  for (let i = 1; i < end; i++) {
    const d = perpendicularDistance(points[i], points[0], points[end]);
    if (d > maxDist) {
      index = i;
      maxDist = d;
    }
  }
  if (maxDist > epsilon) {
    const left = simplifyRdp(points.slice(0, index + 1), epsilon);
    const right = simplifyRdp(points.slice(index), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [points[0], points[end]];
}

function pointsToSvgPathD(
  pts: Pt[],
  closed: boolean,
  scaleX: number,
  scaleY: number,
  smoothing: number,
  decimals: number
): string {
  if (pts.length < 2) return '';
  const fmt = (n: number) => Number(n.toFixed(decimals));
  const scaled = pts.map((p) => ({ x: p.x * scaleX, y: p.y * scaleY }));

  if (smoothing <= 0.08 || scaled.length < 3) {
    let d = `M ${fmt(scaled[0].x)} ${fmt(scaled[0].y)}`;
    for (let i = 1; i < scaled.length; i++) {
      d += ` L ${fmt(scaled[i].x)} ${fmt(scaled[i].y)}`;
    }
    return closed ? `${d} Z` : d;
  }

  // Smooth Catmull-Rom to cubic Bezier conversion
  const tension = smoothing * 0.35;
  let d = `M ${fmt(scaled[0].x)} ${fmt(scaled[0].y)}`;
  const n = scaled.length;
  const limit = closed ? n : n - 1;

  for (let i = 0; i < limit; i++) {
    const p0 = scaled[(i - 1 + n) % n];
    const p1 = scaled[i];
    const p2 = scaled[(i + 1) % n];
    const p3 = scaled[(i + 2) % n];

    const c1x = p1.x + (p2.x - (i === 0 && !closed ? p1.x : p0.x)) * tension;
    const c1y = p1.y + (p2.y - (i === 0 && !closed ? p1.y : p0.y)) * tension;
    const c2x = p2.x - ((i === n - 2 && !closed ? p2.x : p3.x) - p1.x) * tension;
    const c2y = p2.y - ((i === n - 2 && !closed ? p2.y : p3.y) - p1.y) * tension;

    d += ` C ${fmt(c1x)} ${fmt(c1y)}, ${fmt(c2x)} ${fmt(c2y)}, ${fmt(p2.x)} ${fmt(p2.y)}`;
  }

  return closed ? `${d} Z` : d;
}

/**
 * Traces connected foreground boundary polygons for a binary mask via grid edge chaining.
 */
function traceMaskContours(mask: Uint8Array, w: number, h: number): Pt[][] {
  // Build directed half-edges on grid corners (0..w, 0..h)
  const edgesMap = new Map<number, number[]>();
  const key = (x: number, y: number) => y * (w + 1) + x;

  const isInside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x] === 1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!isInside(x, y)) continue;
      // Top edge (left -> right)
      if (!isInside(x, y - 1)) {
        const k1 = key(x, y);
        const k2 = key(x + 1, y);
        const arr = edgesMap.get(k1) || [];
        arr.push(k2);
        edgesMap.set(k1, arr);
      }
      // Right edge (top -> bottom)
      if (!isInside(x + 1, y)) {
        const k1 = key(x + 1, y);
        const k2 = key(x + 1, y + 1);
        const arr = edgesMap.get(k1) || [];
        arr.push(k2);
        edgesMap.set(k1, arr);
      }
      // Bottom edge (right -> left)
      if (!isInside(x, y + 1)) {
        const k1 = key(x + 1, y + 1);
        const k2 = key(x, y + 1);
        const arr = edgesMap.get(k1) || [];
        arr.push(k2);
        edgesMap.set(k1, arr);
      }
      // Left edge (bottom -> top)
      if (!isInside(x - 1, y)) {
        const k1 = key(x, y + 1);
        const k2 = key(x, y);
        const arr = edgesMap.get(k1) || [];
        arr.push(k2);
        edgesMap.set(k1, arr);
      }
    }
  }

  const loops: Pt[][] = [];
  for (const [startK, targets] of edgesMap.entries()) {
    while (targets.length > 0) {
      const nextK = targets.pop()!;
      const loop: Pt[] = [
        { x: startK % (w + 1), y: Math.floor(startK / (w + 1)) },
        { x: nextK % (w + 1), y: Math.floor(nextK / (w + 1)) },
      ];
      let curK = nextK;
      let guard = 0;
      while (curK !== startK && guard < 25000) {
        guard++;
        const nextList = edgesMap.get(curK);
        if (!nextList || nextList.length === 0) break;
        const nK = nextList.pop()!;
        loop.push({ x: nK % (w + 1), y: Math.floor(nK / (w + 1)) });
        curK = nK;
      }
      if (loop.length >= 4) {
        // Collinear vertex prune before RDP
        const pruned: Pt[] = [loop[0]];
        for (let i = 1; i < loop.length - 1; i++) {
          const a = pruned[pruned.length - 1];
          const b = loop[i];
          const c = loop[i + 1];
          if ((b.x - a.x) * (c.y - b.y) !== (b.y - a.y) * (c.x - b.x)) {
            pruned.push(b);
          }
        }
        if (pruned.length >= 3) {
          loops.push(pruned);
        }
      }
    }
  }
  return loops;
}

/**
 * Extracts crisp line polylines from Sobel edges for CAD / Blueprint precision mode.
 */
function traceSobelEdgeStrokes(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  threshold: number
): Pt[][] {
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const idx = i * 4;
    lum[i] = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
  }

  const edges = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const gx =
        -lum[(y - 1) * w + (x - 1)] +
        lum[(y - 1) * w + (x + 1)] -
        2 * lum[y * w + (x - 1)] +
        2 * lum[y * w + (x + 1)] -
        lum[(y + 1) * w + (x - 1)] +
        lum[(y + 1) * w + (x + 1)];
      const gy =
        -lum[(y - 1) * w + (x - 1)] -
        2 * lum[(y - 1) * w + x] -
        lum[(y - 1) * w + (x + 1)] +
        lum[(y + 1) * w + (x - 1)] +
        2 * lum[(y + 1) * w + x] +
        lum[(y + 1) * w + (x + 1)];
      if (Math.hypot(gx, gy) > threshold) {
        edges[y * w + x] = 1;
      }
    }
  }

  const visited = new Uint8Array(w * h);
  const strokes: Pt[][] = [];
  const dirs = [
    [1, 0], [1, 1], [0, 1], [-1, 1],
    [-1, 0], [-1, -1], [0, -1], [1, -1],
  ];

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const startIdx = y * w + x;
      if (!edges[startIdx] || visited[startIdx]) continue;
      const chain: Pt[] = [{ x, y }];
      visited[startIdx] = 1;
      let cx = x;
      let cy = y;
      for (let step = 0; step < 3000; step++) {
        let moved = false;
        for (const [dx, dy] of dirs) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx >= 1 && ny >= 1 && nx < w - 1 && ny < h - 1) {
            const ni = ny * w + nx;
            if (edges[ni] && !visited[ni]) {
              visited[ni] = 1;
              chain.push({ x: nx, y: ny });
              cx = nx;
              cy = ny;
              moved = true;
              break;
            }
          }
        }
        if (!moved) break;
      }
      if (chain.length >= 4) {
        strokes.push(chain);
      }
    }
  }
  return strokes;
}

/**
 * Deterministic Raster-to-SVG tracer emitting layered, editable <g> groups
 * normalized onto the 2048x2048 coordinate canvas.
 */
export async function traceRasterToSvgDeterministic(
  preprocessedDataUrl: string,
  config: VectorizerConfig,
  viewBoxSize = 2048
): Promise<string> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to decode preprocessed canvas.'));
    img.src = preprocessedDataUrl;
  });

  // Work at balanced trace grid (256x256 for snappy contour chaining, scaled to 2048x2048 viewBox)
  const traceDim = config.domain === 'cad_technical' ? 280 : 224;
  const aspect = (img.naturalWidth || 1) / (img.naturalHeight || 1);
  const w = aspect >= 1 ? traceDim : Math.max(64, Math.round(traceDim * aspect));
  const h = aspect >= 1 ? Math.max(64, Math.round(traceDim / aspect)) : traceDim;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h).data;
  const vbW = aspect >= 1 ? viewBoxSize : Math.round(viewBoxSize * aspect);
  const vbH = aspect >= 1 ? Math.round(viewBoxSize / aspect) : viewBoxSize;
  const scaleX = vbW / w;
  const scaleY = vbH / h;

  const { palette, labels } = quantizeImageColors(imgData, config.paletteColors);

  // Count pixels per palette color to pick dominant backdrop + order layers large-to-small
  const counts = new Array(palette.length).fill(0);
  for (let i = 0; i < labels.length; i++) counts[labels[i]]++;

  const sortedIndices = palette
    .map((_, i) => i)
    .sort((a, b) => counts[b] - counts[a]);

  const bgIdx = sortedIndices[0];
  const bgColorHex = rgbToHex(palette[bgIdx]);

  const layerXmlParts: string[] = [];
  layerXmlParts.push(
    `  <g id="layer-backdrop" data-layer-name="Canvas Backdrop">\n    <rect x="0" y="0" width="${vbW}" height="${vbH}" fill="${bgColorHex}" />\n  </g>`
  );

  // Foreground color fill layers
  let layerNum = 1;
  for (const cIdx of sortedIndices) {
    if (cIdx === bgIdx) continue;
    if (counts[cIdx] < 12) continue;

    const hex = rgbToHex(palette[cIdx]);
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < labels.length; i++) {
      if (labels[i] === cIdx) mask[i] = 1;
    }

    const rawLoops = traceMaskContours(mask, w, h);
    const paths: string[] = [];
    for (const loop of rawLoops) {
      if (loop.length < 5) continue;
      const simplified = simplifyRdp(loop, config.rdpTolerance * 0.45);
      if (simplified.length < 3) continue;
      const d = pointsToSvgPathD(
        simplified,
        true,
        scaleX,
        scaleY,
        config.curveSmoothing,
        config.decimalPrecision
      );
      if (d) {
        paths.push(`    <path d="${d}" fill="${hex}" />`);
      }
    }

    if (paths.length > 0) {
      layerXmlParts.push(
        `  <g id="layer-color-${layerNum}" data-layer-name="Color Region ${layerNum} (${hex})">\n${paths.join('\n')}\n  </g>`
      );
      layerNum++;
    }
  }

  // Add crisp structural CAD / diagram edge overlay for technical modes
  if (config.domain === 'cad_technical' || config.domain === 'diagram_flowchart') {
    const strokes = traceSobelEdgeStrokes(imgData, w, h, config.edgeStrokeThreshold);
    const strokePaths: string[] = [];
    for (const s of strokes) {
      const simplified = simplifyRdp(s, Math.max(0.6, config.rdpTolerance * 0.4));
      if (simplified.length < 2) continue;
      const d = pointsToSvgPathD(
        simplified,
        false,
        scaleX,
        scaleY,
        config.domain === 'cad_technical' ? 0.05 : config.curveSmoothing * 0.5,
        config.decimalPrecision
      );
      if (d) {
        strokePaths.push(
          `    <path d="${d}" fill="none" stroke="#0f172a" stroke-width="${config.domain === 'cad_technical' ? 2.5 : 3}" stroke-linecap="round" stroke-linejoin="round" />`
        );
      }
    }
    if (strokePaths.length > 0) {
      layerXmlParts.push(
        `  <g id="layer-structural-strokes" data-layer-name="Structural Edge Paths">\n${strokePaths.slice(0, 450).join('\n')}\n  </g>`
      );
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${vbW}" height="${vbH}" viewBox="0 0 ${vbW} ${vbH}">\n${layerXmlParts.join('\n')}\n</svg>`;
}

// ============================================================================
// SVG PARSER, LAYER INSPECTOR, SVGO-STYLE OPTIMIZER & REACT TSX EXPORTER
// ============================================================================

export function sanitizeAndEnsureSvg(rawText: string): string {
  let clean = (rawText || '').trim();
  const fenced = clean.match(/```(?:svg|xml|html)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    clean = fenced[1].trim();
  }
  const svgStart = clean.indexOf('<svg');
  const svgEnd = clean.lastIndexOf('</svg>');
  if (svgStart !== -1 && svgEnd !== -1) {
    clean = clean.slice(svgStart, svgEnd + 6);
  }
  if (!clean.startsWith('<svg')) {
    throw new Error('Model output did not contain valid <svg> root markup.');
  }
  if (!/xmlns=/.test(clean)) {
    clean = clean.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return clean;
}

export function extractSvgLayers(svgCode: string): SvgLayerInfo[] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgCode, 'image/svg+xml');
    const svg = doc.querySelector('svg');
    if (!svg) return [];

    const groups = Array.from(svg.children).filter((el) => el.tagName.toLowerCase() === 'g');
    if (groups.length === 0) {
      const shapes = svg.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line, text');
      return [
        {
          id: 'root-geometry',
          label: 'Root Vector Geometry',
          tag: 'svg',
          elementCount: shapes.length,
          primaryColor: shapes[0]?.getAttribute('fill') || shapes[0]?.getAttribute('stroke') || '#4f46e5',
          visible: true,
        },
      ];
    }

    return groups.map((g, idx) => {
      const id = g.getAttribute('id') || `group-${idx + 1}`;
      const label = g.getAttribute('data-layer-name') || id.replace(/[-_]/g, ' ');
      const shapes = g.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line, text');
      let primaryColor = '#6366f1';
      for (const s of Array.from(shapes)) {
        const f = s.getAttribute('fill');
        const st = s.getAttribute('stroke');
        if (f && f !== 'none' && f !== 'transparent') {
          primaryColor = f;
          break;
        }
        if (st && st !== 'none') {
          primaryColor = st;
          break;
        }
      }
      const displayAttr = g.getAttribute('display');
      const opacityAttr = g.getAttribute('opacity');
      const visible = displayAttr !== 'none' && opacityAttr !== '0';

      return {
        id,
        label,
        tag: 'g',
        elementCount: shapes.length || 1,
        primaryColor,
        visible,
      };
    });
  } catch {
    return [];
  }
}

export function toggleSvgLayerVisibility(svgCode: string, layerId: string): string {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgCode, 'image/svg+xml');
    const svg = doc.querySelector('svg');
    if (!svg) return svgCode;

    const groups = Array.from(svg.children).filter((el) => el.tagName.toLowerCase() === 'g');
    groups.forEach((g, idx) => {
      const id = g.getAttribute('id') || `group-${idx + 1}`;
      if (id === layerId) {
        if (g.getAttribute('display') === 'none') {
          g.removeAttribute('display');
        } else {
          g.setAttribute('display', 'none');
        }
      }
    });

    return new XMLSerializer().serializeToString(svg);
  } catch {
    return svgCode;
  }
}

export function recolorSvgLayer(svgCode: string, layerId: string, newColor: string): string {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgCode, 'image/svg+xml');
    const svg = doc.querySelector('svg');
    if (!svg) return svgCode;

    const groups = Array.from(svg.children).filter((el) => el.tagName.toLowerCase() === 'g');
    groups.forEach((g, idx) => {
      const id = g.getAttribute('id') || `group-${idx + 1}`;
      if (id === layerId) {
        const shapes = g.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line');
        shapes.forEach((shape) => {
          const fill = shape.getAttribute('fill');
          const stroke = shape.getAttribute('stroke');
          if (fill && fill !== 'none') {
            shape.setAttribute('fill', newColor);
          } else if (stroke && stroke !== 'none') {
            shape.setAttribute('stroke', newColor);
          }
        });
      }
    });

    return new XMLSerializer().serializeToString(svg);
  } catch {
    return svgCode;
  }
}

export function optimizeSvgMarkup(
  svgCode: string,
  options: { decimals: number; minify: boolean; stripComments: boolean }
): string {
  let out = svgCode;
  if (options.stripComments) {
    out = out.replace(/<!--[\s\S]*?-->/g, '');
  }
  // Round floating point numbers inside SVG path/coordinate attributes
  out = out.replace(/(-?\d+\.\d+)/g, (match) => {
    const num = parseFloat(match);
    if (Number.isNaN(num)) return match;
    return Number(num.toFixed(options.decimals)).toString();
  });

  if (options.minify) {
    out = out
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
  return out;
}

export function computeSvgStats(rawSvg: string, activeSvg: string): SvgTelemetryStats {
  const encoder = new TextEncoder();
  const rawBytes = encoder.encode(rawSvg || '').length;
  const optimizedBytes = encoder.encode(activeSvg || '').length;
  const reductionPct = rawBytes > 0 ? Math.max(0, Math.round(((rawBytes - optimizedBytes) / rawBytes) * 1000) / 10) : 0;

  const pathCount = (activeSvg.match(/<path\b/gi) || []).length;
  const primitiveCount = (activeSvg.match(/<(path|rect|circle|ellipse|polygon|polyline|line|text)\b/gi) || []).length;
  const groupCount = (activeSvg.match(/<g\b/gi) || []).length;
  const viewBoxMatch = activeSvg.match(/viewBox=["']([^"']+)["']/i);
  const estimatedTokens = Math.ceil(optimizedBytes / 3.6);

  return {
    rawBytes,
    optimizedBytes,
    reductionPct,
    pathCount,
    primitiveCount,
    groupCount,
    estimatedTokens,
    viewBox: viewBoxMatch?.[1] || '0 0 2048 2048',
  };
}

export function convertSvgToReactTsx(svgCode: string, componentName = 'VectorArtwork'): string {
  const body = svgCode
    .replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '')
    .replace(/stroke-width=/g, 'strokeWidth=')
    .replace(/stroke-linecap=/g, 'strokeLinecap=')
    .replace(/stroke-linejoin=/g, 'strokeLinejoin=')
    .replace(/fill-rule=/g, 'fillRule=')
    .replace(/clip-rule=/g, 'clipRule=')
    .replace(/data-layer-name=/g, 'data-layer=')
    .replace('<svg', '<svg {...props}');

  return `import React from 'react';\n\nexport const ${componentName}: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (\n  ${body.split('\n').join('\n  ')}\n);\n`;
}

export async function rasterizeSvgToPngDownload(
  svgCode: string,
  targetDim: 1024 | 2048 | 4096,
  fileName: string
): Promise<void> {
  const blob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Unable to rasterize SVG for PNG export.'));
    img.src = url;
  });
  const canvas = document.createElement('canvas');
  canvas.width = targetDim;
  canvas.height = targetDim;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, targetDim, targetDim);
    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = fileName;
    a.click();
  }
  URL.revokeObjectURL(url);
}
