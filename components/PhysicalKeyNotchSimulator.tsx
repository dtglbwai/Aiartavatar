import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  KeyRound,
  Sliders,
  Upload,
  ScanLine,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  ArrowLeft,
  Ruler,
  BookOpen,
  Wrench,
  Copy,
  Check,
  Shuffle,
  Eye,
} from 'lucide-react';
import { PROJECT_OWNERSHIP_CODE, PROJECT_OWNER_EMAIL } from '../constants';

interface PhysicalKeyNotchSimulatorProps {
  onBack?: () => void;
}

interface KeySystemSpec {
  id: string;
  name: string;
  shortName: string;
  pins: number;
  minCut: number;
  maxCut: number;
  shallowestRootIn: number;
  stepIncrementIn: number;
  bladeHeightIn: number;
  firstPinFromShoulderIn: number;
  pinSpacingIn: number;
  bladeLengthIn: number;
  macs: number;
  stopType: 'Shoulder Stop' | 'Tip Stop';
  cutAngleDeg: number;
  toleranceIn: number;
  notes: string;
}

const KEY_SYSTEMS: KeySystemSpec[] = [
  {
    id: 'res-5a',
    name: '5-Pin Residential Standard (Type A)',
    shortName: '5-Pin Type A',
    pins: 5,
    minCut: 1,
    maxCut: 7,
    shallowestRootIn: 0.329,
    stepIncrementIn: 0.023,
    bladeHeightIn: 0.335,
    firstPinFromShoulderIn: 0.247,
    pinSpacingIn: 0.150,
    bladeLengthIn: 1.045,
    macs: 4,
    stopType: 'Shoulder Stop',
    cutAngleDeg: 90,
    toleranceIn: 0.004,
    notes: 'Wide 0.023" depth steps with 7 discrete notch levels and generous mechanical wear margin.',
  },
  {
    id: 'com-5b',
    name: '5-Pin Commercial Precision (Type B)',
    shortName: '5-Pin Type B',
    pins: 5,
    minCut: 0,
    maxCut: 9,
    shallowestRootIn: 0.335,
    stepIncrementIn: 0.015,
    bladeHeightIn: 0.343,
    firstPinFromShoulderIn: 0.231,
    pinSpacingIn: 0.156,
    bladeLengthIn: 1.020,
    macs: 7,
    stopType: 'Shoulder Stop',
    cutAngleDeg: 100,
    toleranceIn: 0.004,
    notes: 'Tighter 0.015" increments supporting 10 notch levels (0–9) with steep MACS tolerance.',
  },
  {
    id: 'com-6c',
    name: '6-Pin High-Density Commercial (Type C)',
    shortName: '6-Pin Type C',
    pins: 6,
    minCut: 0,
    maxCut: 9,
    shallowestRootIn: 0.335,
    stepIncrementIn: 0.015,
    bladeHeightIn: 0.343,
    firstPinFromShoulderIn: 0.231,
    pinSpacingIn: 0.156,
    bladeLengthIn: 1.180,
    macs: 7,
    stopType: 'Shoulder Stop',
    cutAngleDeg: 100,
    toleranceIn: 0.0035,
    notes: 'Extended 6-pin blade geometry increasing permutation count with tighter shear tolerances.',
  },
  {
    id: 'pad-4d',
    name: '4-Pin Compact Padlock (Type D)',
    shortName: '4-Pin Type D',
    pins: 4,
    minCut: 0,
    maxCut: 7,
    shallowestRootIn: 0.275,
    stepIncrementIn: 0.015,
    bladeHeightIn: 0.285,
    firstPinFromShoulderIn: 0.197,
    pinSpacingIn: 0.125,
    bladeLengthIn: 0.720,
    macs: 5,
    stopType: 'Shoulder Stop',
    cutAngleDeg: 90,
    toleranceIn: 0.005,
    notes: 'Compact short-pitch blade used in small cylindrical padlocks and utility enclosures.',
  },
  {
    id: 'eur-5e',
    name: '5-Pin Metric Profile Cylinder (Type E)',
    shortName: '5-Pin Metric E',
    pins: 5,
    minCut: 0,
    maxCut: 8,
    shallowestRootIn: 0.295,
    stepIncrementIn: 0.0197, // 0.50 mm
    bladeHeightIn: 0.310,
    firstPinFromShoulderIn: 0.220,
    pinSpacingIn: 0.145,
    bladeLengthIn: 0.980,
    macs: 5,
    stopType: 'Shoulder Stop',
    cutAngleDeg: 95,
    toleranceIn: 0.004,
    notes: 'Metric 0.50 mm step progression (7.50 mm root down to 3.50 mm) common on European profiles.',
  },
];

type SimulatorTab = 'mechanics' | 'optical' | 'failures' | 'reference';

interface DetectedPinResult {
  pinIndex: number;
  xRatio: number;
  detectedRootRatio: number;
  estimatedRootIn: number;
  nearestCut: number;
  exactCutRootIn: number;
  deviationIn: number;
}

const inToMm = (inches: number) => inches * 25.4;

const getRootIn = (spec: KeySystemSpec, cut: number): number => {
  const clamped = Math.max(spec.minCut, Math.min(spec.maxCut, cut));
  return spec.shallowestRootIn - (clamped - spec.minCut) * spec.stepIncrementIn;
};

const renderSyntheticKeyToCanvas = (
  canvas: HTMLCanvasElement,
  spec: KeySystemSpec,
  cuts: number[],
  tiltDeg = 0
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  // Neutral studio inspection mat background
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, w, h);

  // Subtle millimeter calibration grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 20) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 20) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((tiltDeg * Math.PI) / 180);
  ctx.translate(-w / 2, -h / 2);

  // Key layout constants matching default caliper guides
  const shoulderX = w * 0.24;
  const tipX = w * 0.84;
  const bladeLenPx = tipX - shoulderX;
  const bottomY = h * 0.66;
  const topSpineY = h * 0.34;
  const bladeH = bottomY - topSpineY;

  const pxPerInchX = bladeLenPx / spec.bladeLengthIn;
  const pxPerInchY = bladeH / spec.bladeHeightIn;

  // Draw metallic brass key silhouette with high contrast for optical scanning
  const grad = ctx.createLinearGradient(0, topSpineY - 30, 0, bottomY + 30);
  grad.addColorStop(0, '#fde68a');
  grad.addColorStop(0.5, '#d97706');
  grad.addColorStop(1, '#92400e');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 1.5;

  // Bow (handle)
  ctx.beginPath();
  ctx.roundRect(shoulderX - 115, topSpineY - 34, 108, bladeH + 68, 18);
  ctx.fill();
  ctx.stroke();

  // Bow hole
  ctx.fillStyle = '#0b1120';
  ctx.beginPath();
  ctx.arc(shoulderX - 78, (topSpineY + bottomY) / 2, 14, 0, Math.PI * 2);
  ctx.fill();

  // Shoulder stop collar
  ctx.fillStyle = grad;
  ctx.fillRect(shoulderX - 10, topSpineY - 10, 10, bladeH + 20);

  // Blade polygon with exact notches
  ctx.beginPath();
  ctx.moveTo(shoulderX, bottomY);
  ctx.lineTo(shoulderX, topSpineY);

  cuts.forEach((cut, idx) => {
    const centerIn = spec.firstPinFromShoulderIn + idx * spec.pinSpacingIn;
    const cx = shoulderX + centerIn * pxPerInchX;
    const rootIn = getRootIn(spec, cut);
    const rootY = bottomY - rootIn * pxPerInchY;
    const flatHalf = 0.022 * pxPerInchX;
    const slopeHalf = 0.056 * pxPerInchX;

    if (idx === 0) {
      ctx.lineTo(Math.max(shoulderX + 6, cx - slopeHalf), topSpineY);
    } else {
      const prevCenterIn = spec.firstPinFromShoulderIn + (idx - 1) * spec.pinSpacingIn;
      const prevCx = shoulderX + prevCenterIn * pxPerInchX;
      const midX = (prevCx + cx) / 2;
      if (cx - slopeHalf > prevCx + slopeHalf) {
        ctx.lineTo(midX, topSpineY);
      }
    }
    ctx.lineTo(cx - flatHalf, rootY);
    ctx.lineTo(cx + flatHalf, rootY);
  });

  // Tip taper
  const lastCenterIn = spec.firstPinFromShoulderIn + (cuts.length - 1) * spec.pinSpacingIn;
  const lastCx = shoulderX + lastCenterIn * pxPerInchX;
  ctx.lineTo(Math.min(tipX - 24, lastCx + 0.065 * pxPerInchX), topSpineY);
  ctx.lineTo(tipX - 14, topSpineY + 12);
  ctx.lineTo(tipX, (topSpineY + bottomY) / 2);
  ctx.lineTo(tipX - 10, bottomY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Milled keyway groove visual line along blade
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 4, bottomY - bladeH * 0.25);
  ctx.lineTo(tipX - 18, bottomY - bladeH * 0.25);
  ctx.stroke();

  ctx.restore();
};

export const PhysicalKeyNotchSimulator: React.FC<PhysicalKeyNotchSimulatorProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<SimulatorTab>('mechanics');
  const [selectedSystemId, setSelectedSystemId] = useState<string>(KEY_SYSTEMS[0].id);

  const spec = useMemo(
    () => KEY_SYSTEMS.find((s) => s.id === selectedSystemId) || KEY_SYSTEMS[0],
    [selectedSystemId]
  );

  // Cylinder target pins & Physical key notches
  const [cylinderCuts, setCylinderCuts] = useState<number[]>([3, 5, 2, 6, 4]);
  const [keyNotches, setKeyNotches] = useState<number[]>([3, 5, 2, 6, 4]);
  const [keyInsertionPct, setKeyInsertionPct] = useState<number>(100);
  const [bladeWearIn, setBladeWearIn] = useState<number>(0);
  const [attemptedTurnDeg, setAttemptedTurnDeg] = useState<number>(0);
  const [activeFaultLabel, setActiveFaultLabel] = useState<string>('Nominal Factory Alignment');

  // Optical Caliper Identifier state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [samplePresetName, setSamplePresetName] = useState<string>('Sample Reference A (3-5-2-6-4)');
  const [shoulderPct, setShoulderPct] = useState<number>(24);
  const [tipPct, setTipPct] = useState<number>(84);
  const [spineTopPct, setSpineTopPct] = useState<number>(34);
  const [bladeBottomPct, setBladeBottomPct] = useState<number>(66);
  const [tiltDeg, setTiltDeg] = useState<number>(0);
  const [lumaThreshold, setLumaThreshold] = useState<number>(58);
  const [detectedPins, setDetectedPins] = useState<DetectedPinResult[]>([]);
  const [copiedSpec, setCopiedSpec] = useState<boolean>(false);

  // Synchronize pin array lengths when switching key standards
  const handleSystemChange = (newId: string) => {
    const nextSpec = KEY_SYSTEMS.find((s) => s.id === newId) || KEY_SYSTEMS[0];
    setSelectedSystemId(newId);
    const defaultCuts = Array.from({ length: nextSpec.pins }, (_, idx) => {
      const span = nextSpec.maxCut - nextSpec.minCut;
      const pattern = [0.4, 0.7, 0.25, 0.8, 0.5, 0.6];
      return Math.round(nextSpec.minCut + pattern[idx % pattern.length] * span);
    });
    setCylinderCuts(defaultCuts);
    setKeyNotches(defaultCuts);
    setBladeWearIn(0);
    setAttemptedTurnDeg(0);
    setActiveFaultLabel('Nominal Factory Alignment');
    setDetectedPins([]);
  };

  // Pin-by-pin shear line physics calculation
  const pinPhysics = useMemo(() => {
    return Array.from({ length: spec.pins }, (_, idx) => {
      const targetCut = cylinderCuts[idx] ?? spec.minCut;
      const keyCut = keyNotches[idx] ?? spec.minCut;
      const targetRootIn = getRootIn(spec, targetCut);
      const actualRootIn = Math.max(0.1, getRootIn(spec, keyCut) - bladeWearIn);
      const inserted = keyInsertionPct >= 98;
      // Lift offset relative to shear line (0 = exact alignment)
      const deltaIn = inserted ? actualRootIn - targetRootIn : -0.14;
      const isAligned = inserted && Math.abs(deltaIn) <= spec.toleranceIn;

      let status: 'ALIGNED' | 'UNDER_LIFTED' | 'OVER_LIFTED' | 'WITHDRAWN' = 'WITHDRAWN';
      if (inserted) {
        if (isAligned) status = 'ALIGNED';
        else if (deltaIn < 0) status = 'UNDER_LIFTED';
        else status = 'OVER_LIFTED';
      }

      return {
        pinIndex: idx + 1,
        targetCut,
        keyCut,
        targetRootIn,
        actualRootIn,
        deltaIn,
        isAligned,
        status,
      };
    });
  }, [spec, cylinderCuts, keyNotches, keyInsertionPct, bladeWearIn]);

  const allPinsAligned = useMemo(
    () => keyInsertionPct >= 98 && pinPhysics.every((p) => p.isAligned),
    [keyInsertionPct, pinPhysics]
  );

  // MACS (Maximum Adjacent Cut Specification) check on current key notches
  const macsViolations = useMemo(() => {
    const violations: { pair: string; delta: number }[] = [];
    for (let i = 0; i < keyNotches.length - 1; i++) {
      const diff = Math.abs((keyNotches[i] ?? 0) - (keyNotches[i + 1] ?? 0));
      if (diff > spec.macs) {
        violations.push({ pair: `Pin ${i + 1}–${i + 2}`, delta: diff });
      }
    }
    return violations;
  }, [keyNotches, spec.macs]);

  // Effective rotation: physically jams at 3 degrees if any pin blocks shear line
  const effectiveRotationDeg = allPinsAligned ? attemptedTurnDeg : Math.min(attemptedTurnDeg, 3);

  const handleUpdateKeyNotch = (index: number, value: number) => {
    const clamped = Math.max(spec.minCut, Math.min(spec.maxCut, value));
    setKeyNotches((prev) => prev.map((v, i) => (i === index ? clamped : v)));
    setActiveFaultLabel('Custom Manual Adjustment');
  };

  const handleUpdateCylinderPin = (index: number, value: number) => {
    const clamped = Math.max(spec.minCut, Math.min(spec.maxCut, value));
    setCylinderCuts((prev) => prev.map((v, i) => (i === index ? clamped : v)));
    setActiveFaultLabel('Custom Cylinder Re-Pin');
  };

  const handleRandomizePair = () => {
    const next = Array.from({ length: spec.pins }, () => {
      return spec.minCut + Math.floor(Math.random() * (spec.maxCut - spec.minCut + 1));
    });
    // Ensure valid MACS for realistic mechanical sequence
    for (let i = 1; i < next.length; i++) {
      const diff = next[i] - next[i - 1];
      if (Math.abs(diff) > spec.macs) {
        next[i] = next[i - 1] + (diff > 0 ? spec.macs : -spec.macs);
      }
    }
    setCylinderCuts(next);
    setKeyNotches(next);
    setBladeWearIn(0);
    setKeyInsertionPct(100);
    setActiveFaultLabel('Randomized Validated Pair');
  };

  const applyFaultPreset = (
    preset: 'nominal' | 'undercut' | 'overcut' | 'macs' | 'wear'
  ) => {
    setKeyInsertionPct(100);
    if (preset === 'nominal') {
      setKeyNotches([...cylinderCuts]);
      setBladeWearIn(0);
      setAttemptedTurnDeg(45);
      setActiveFaultLabel('Nominal Factory Alignment');
    } else if (preset === 'undercut') {
      const mod = [...cylinderCuts];
      const idx = Math.min(2, mod.length - 1);
      mod[idx] = Math.min(spec.maxCut, mod[idx] + 2);
      setKeyNotches(mod);
      setBladeWearIn(0);
      setAttemptedTurnDeg(15);
      setActiveFaultLabel(`Over-Cut Notch at Pin #${idx + 1} (Driver Pin Drops Into Plug)`);
    } else if (preset === 'overcut') {
      const mod = [...cylinderCuts];
      const idx = Math.min(1, mod.length - 1);
      mod[idx] = Math.max(spec.minCut, mod[idx] - 2);
      setKeyNotches(mod);
      setBladeWearIn(0);
      setAttemptedTurnDeg(15);
      setActiveFaultLabel(`Shallow Under-Cut at Pin #${idx + 1} (Key Pin Pushes Into Bible)`);
    } else if (preset === 'macs') {
      const mod = [...cylinderCuts];
      if (mod.length >= 2) {
        mod[0] = spec.minCut;
        mod[1] = spec.maxCut;
      }
      setKeyNotches(mod);
      setBladeWearIn(0);
      setAttemptedTurnDeg(0);
      setActiveFaultLabel('MACS Steep Ramp Violation (Adjacent Notch Interference)');
    } else if (preset === 'wear') {
      setKeyNotches([...cylinderCuts]);
      setBladeWearIn(0.012);
      setAttemptedTurnDeg(20);
      setActiveFaultLabel('Brass Blade Wear (-0.012" Across Spine)');
    }
    setActiveTab('mechanics');
  };

  // --- Optical Notch Identifier Canvas & Pixel Scanner ---
  const drawOpticalScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    if (uploadedImage) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate((tiltDeg * Math.PI) / 180);
      const scale = Math.min((w * 0.88) / uploadedImage.width, (h * 0.82) / uploadedImage.height);
      const drawW = uploadedImage.width * scale;
      const drawH = uploadedImage.height * scale;
      ctx.drawImage(uploadedImage, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    } else {
      const sampleCuts =
        samplePresetName.includes('B')
          ? Array.from({ length: spec.pins }, (_, i) => [4, 8, 2, 6, 5, 3][i] ?? spec.minCut)
          : samplePresetName.includes('C')
          ? Array.from({ length: spec.pins }, (_, i) => [2, 4, 6, 3, 5, 2][i] ?? spec.minCut)
          : cylinderCuts;
      renderSyntheticKeyToCanvas(canvas, spec, sampleCuts, tiltDeg);
    }

    // Draw Caliper Overlay Guides (not sampled during edge scan because scan runs before overlay or uses raw image)
  }, [uploadedImage, samplePresetName, spec, cylinderCuts, tiltDeg]);

  const runOpticalNotchScan = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Render clean un-annotated image first so caliper overlays don't skew pixel brightness
    drawOpticalScene();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const shoulderX = (shoulderPct / 100) * w;
    const tipX = (tipPct / 100) * w;
    const topY = (spineTopPct / 100) * h;
    const bottomY = (bladeBottomPct / 100) * h;
    const bladeLenPx = Math.max(40, tipX - shoulderX);
    const bladeHeightPx = Math.max(20, bottomY - topY);

    const imgData = ctx.getImageData(0, 0, w, h).data;
    const results: DetectedPinResult[] = [];

    for (let i = 0; i < spec.pins; i++) {
      const centerIn = spec.firstPinFromShoulderIn + i * spec.pinSpacingIn;
      const ratioAlongBlade = centerIn / spec.bladeLengthIn;
      const pxX = Math.round(shoulderX + ratioAlongBlade * bladeLenPx);

      // Scan downward from spine top to blade bottom to locate first bright key metal pixel
      let detectedEdgeY = topY;
      for (let py = Math.max(0, Math.floor(topY - 8)); py <= Math.min(h - 1, Math.floor(bottomY)); py++) {
        // Sample 3-pixel horizontal strip for noise stability
        let avgLuma = 0;
        let samples = 0;
        for (let dx = -1; dx <= 1; dx++) {
          const sx = Math.max(0, Math.min(w - 1, pxX + dx));
          const offset = (py * w + sx) * 4;
          const r = imgData[offset];
          const g = imgData[offset + 1];
          const b = imgData[offset + 2];
          avgLuma += 0.299 * r + 0.587 * g + 0.114 * b;
          samples++;
        }
        avgLuma /= samples;
        if (avgLuma >= lumaThreshold) {
          detectedEdgeY = py;
          break;
        }
      }

      const rootRatio = Math.max(0.25, Math.min(1.0, (bottomY - detectedEdgeY) / bladeHeightPx));
      const estimatedRootIn = rootRatio * spec.bladeHeightIn;

      // Match nearest discrete standard cut code
      let bestCut = spec.minCut;
      let smallestDiff = Infinity;
      for (let c = spec.minCut; c <= spec.maxCut; c++) {
        const diff = Math.abs(estimatedRootIn - getRootIn(spec, c));
        if (diff < smallestDiff) {
          smallestDiff = diff;
          bestCut = c;
        }
      }

      const exactCutRootIn = getRootIn(spec, bestCut);
      results.push({
        pinIndex: i + 1,
        xRatio: ratioAlongBlade,
        detectedRootRatio: rootRatio,
        estimatedRootIn,
        nearestCut: bestCut,
        exactCutRootIn,
        deviationIn: estimatedRootIn - exactCutRootIn,
      });
    }

    setDetectedPins(results);

    // Draw Caliper Overlay Lines & Detected Notch Crosshairs
    ctx.save();
    // Shoulder & Tip datum lines
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(shoulderX, 20);
    ctx.lineTo(shoulderX, h - 20);
    ctx.moveTo(tipX, 20);
    ctx.lineTo(tipX, h - 20);
    ctx.stroke();

    // Spine Top & Blade Bottom datum lines
    ctx.strokeStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(shoulderX - 18, topY);
    ctx.lineTo(tipX + 18, topY);
    ctx.moveTo(shoulderX - 18, bottomY);
    ctx.lineTo(tipX + 18, bottomY);
    ctx.stroke();

    ctx.setLineDash([]);
    // Pin Centerlines & Detected Notch Points
    results.forEach((pin) => {
      const pxX = shoulderX + pin.xRatio * bladeLenPx;
      const pyY = bottomY - pin.detectedRootRatio * bladeHeightPx;

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pxX, topY - 18);
      ctx.lineTo(pxX, bottomY + 18);
      ctx.stroke();

      // Crosshair marker at notch root
      ctx.fillStyle = '#10b981';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pxX, pyY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Label above pin
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`#${pin.nearestCut}`, pxX, topY - 24);
    });

    // Labels for Shoulder / Tip
    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHOULDER', shoulderX, h - 8);
    ctx.fillText('TIP', tipX, h - 8);
    ctx.restore();
  }, [
    drawOpticalScene,
    shoulderPct,
    tipPct,
    spineTopPct,
    bladeBottomPct,
    spec,
    lumaThreshold,
  ]);

  useEffect(() => {
    if (activeTab === 'optical') {
      runOpticalNotchScan();
    }
  }, [activeTab, runOpticalNotchScan]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img);
        setSamplePresetName(`Uploaded Silhouette: ${file.name}`);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const applyScannedNotchesToSimulator = () => {
    if (detectedPins.length === 0) return;
    setKeyNotches(detectedPins.map((p) => p.nearestCut));
    setActiveFaultLabel('Loaded From Optical Notch Caliper');
    setActiveTab('mechanics');
  };

  const handleCopyReport = () => {
    const codeString = (detectedPins.length > 0 ? detectedPins.map((p) => p.nearestCut) : keyNotches).join('-');
    const details = (detectedPins.length > 0
      ? detectedPins.map(
          (p) =>
            `Pin ${p.pinIndex}: Notch #${p.nearestCut} (${p.estimatedRootIn.toFixed(3)}" / ${inToMm(p.estimatedRootIn).toFixed(2)} mm)`
        )
      : pinPhysics.map(
          (p) =>
            `Pin ${p.pinIndex}: Notch #${p.keyCut} (${p.actualRootIn.toFixed(3)}" / ${inToMm(p.actualRootIn).toFixed(2)} mm)`
        )
    ).join('\n');

    const report = `TrueArtAvatar Mechanical Key Notch Identification\nSystem: ${spec.name}\nNotch Sequence: ${codeString}\n${details}\nRegistry: ${PROJECT_OWNERSHIP_CODE}`;
    navigator.clipboard.writeText(report);
    setCopiedSpec(true);
    setTimeout(() => setCopiedSpec(false), 2000);
  };

  // --- SVG Geometry Helpers for Tab 1 Cutaway ---
  const svgShoulderX = 210;
  const svgBladeLen = 480;
  const svgPxPerInX = svgBladeLen / spec.bladeLengthIn;
  const svgBladeBottomY = 310;
  const svgBladeTopY = 212;
  const svgBladeH = svgBladeBottomY - svgBladeTopY;
  const svgPxPerInY = svgBladeH / spec.bladeHeightIn;
  const svgShearLineY = 190;
  // Horizontal shift for insertion animation
  const insertOffsetX = -((100 - keyInsertionPct) / 100) * 340;

  const keyBladePath = useMemo(() => {
    const startX = svgShoulderX;
    const tipX = svgShoulderX + svgBladeLen;
    let d = `M ${startX} ${svgBladeBottomY} L ${startX} ${svgBladeTopY}`;

    keyNotches.forEach((cut, idx) => {
      const centerIn = spec.firstPinFromShoulderIn + idx * spec.pinSpacingIn;
      const cx = startX + centerIn * svgPxPerInX;
      const rootIn = Math.max(0.1, getRootIn(spec, cut) - bladeWearIn);
      const rootY = svgBladeBottomY - rootIn * svgPxPerInY;
      const flatHalf = 0.021 * svgPxPerInX;
      const slopeHalf = 0.052 * svgPxPerInX;

      if (idx === 0) {
        d += ` L ${Math.max(startX + 8, cx - slopeHalf)} ${svgBladeTopY}`;
      } else {
        const prevCenterIn = spec.firstPinFromShoulderIn + (idx - 1) * spec.pinSpacingIn;
        const prevCx = startX + prevCenterIn * svgPxPerInX;
        const midX = (prevCx + cx) / 2;
        if (cx - slopeHalf > prevCx + slopeHalf) {
          d += ` L ${midX} ${svgBladeTopY}`;
        }
      }
      d += ` L ${cx - flatHalf} ${rootY} L ${cx + flatHalf} ${rootY}`;
    });

    const lastCenterIn = spec.firstPinFromShoulderIn + (keyNotches.length - 1) * spec.pinSpacingIn;
    const lastCx = startX + lastCenterIn * svgPxPerInX;
    d += ` L ${Math.min(tipX - 30, lastCx + 0.06 * svgPxPerInX)} ${svgBladeTopY}`;
    d += ` L ${tipX - 16} ${svgBladeTopY + 14} L ${tipX} ${(svgBladeTopY + svgBladeBottomY) / 2} L ${tipX - 14} ${svgBladeBottomY} Z`;
    return d;
  }, [keyNotches, spec, bladeWearIn, svgPxPerInX, svgPxPerInY]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="w-full px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-8 shrink-0">
        <div className="flex items-center gap-4 shrink-0">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
          )}
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            TrueArtAvatar Mechanical Key Notch Simulator
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
          {[
            { id: 'mechanics', label: 'Pin-Tumbler Mechanics' },
            { id: 'optical', label: 'Optical Notch Identifier' },
            { id: 'failures', label: 'Tolerance & Failure Lab' },
            { id: 'reference', label: 'Standard Specs' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as SimulatorTab)}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                activeTab === item.id
                  ? 'text-white font-semibold underline underline-offset-8 decoration-sky-500 decoration-2'
                  : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleCopyReport}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            {copiedSpec ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSpec ? 'Spec Copied' : 'Copy Notch Spec'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Tab Selector */}
      <div className="md:hidden flex items-center gap-1 p-2 bg-slate-900 border-b border-slate-800 overflow-x-auto">
        {[
          { id: 'mechanics', label: 'Mechanics' },
          { id: 'optical', label: 'Optical Scan' },
          { id: 'failures', label: 'Failure Lab' },
          { id: 'reference', label: 'Specs' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as SimulatorTab)}
            className={`px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              activeTab === item.id
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto p-6 space-y-6">
        {/* Quiet Metadata Header Strip (No pills) */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              {activeTab === 'mechanics' && 'Pin-Tumbler & Physical Key Notch Alignment'}
              {activeTab === 'optical' && 'Optical Caliper & Key Notch Identifier'}
              {activeTab === 'failures' && 'Mechanical Tolerance & Fault Simulation'}
              {activeTab === 'reference' && 'Mechanical Keyway & Bitting Depth Standards'}
            </h1>
            <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2">
              <span>{spec.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{spec.pins} Pin Chambers</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Step {spec.stepIncrementIn.toFixed(3)}" ({inToMm(spec.stepIncrementIn).toFixed(2)} mm)
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeFaultLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="key-system-select" className="text-xs font-medium text-slate-400">
              Keyway Standard
            </label>
            <select
              id="key-system-select"
              value={selectedSystemId}
              onChange={(e) => handleSystemChange(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-100 text-xs font-medium rounded-lg px-3 py-2 focus:outline-none focus:border-sky-500"
            >
              {KEY_SYSTEMS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TAB 1: PIN-TUMBLER MECHANICS SIMULATOR */}
        {activeTab === 'mechanics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Stage (7 cols): Interactive Cutaway Diagram */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    {allPinsAligned ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                        <Unlock className="w-4 h-4" />
                        <span>SHEAR ALIGNED · CYLINDER FREE TO TURN</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-amber-400 font-semibold">
                        <Lock className="w-4 h-4" />
                        <span>
                          {keyInsertionPct < 98
                            ? 'KEY PARTIALLY WITHDRAWN · PINS RESTING'
                            : 'SHEAR MISMATCH · CYLINDER LOCKED'}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-300">
                    <span>
                      Notches: <strong className="text-white">{keyNotches.join('-')}</strong>
                    </span>
                    <span aria-hidden="true">/</span>
                    <span>
                      Cylinder: <strong className="text-sky-400">{cylinderCuts.join('-')}</strong>
                    </span>
                  </div>
                </div>

                {/* Precision Mechanical Cutaway SVG */}
                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <svg
                    viewBox="0 0 820 390"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="Interactive Pin-Tumbler Cylinder and Key Notch Cutaway Diagram"
                  >
                    <defs>
                      <linearGradient id="brassBlade" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fcd34d" />
                        <stop offset="50%" stopColor="#d97706" />
                        <stop offset="100%" stopColor="#92400e" />
                      </linearGradient>
                      <linearGradient id="housingMetal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1e293b" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </linearGradient>
                      <linearGradient id="plugMetal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#334155" />
                        <stop offset="100%" stopColor="#1e293b" />
                      </linearGradient>
                    </defs>

                    {/* Upper Cylinder Bible Housing */}
                    <rect
                      x="220"
                      y="30"
                      width="495"
                      height={svgShearLineY - 30}
                      rx="6"
                      fill="url(#housingMetal)"
                      stroke="#334155"
                      strokeWidth="1.5"
                    />
                    <text x="234" y="52" fill="#94a3b8" fontSize="11" fontWeight="600">
                      Upper Bible Housing (Driver Pins & Springs)
                    </text>

                    {/* Rotating Plug Body */}
                    <rect
                      x="210"
                      y={svgShearLineY}
                      width="505"
                      height="138"
                      rx="6"
                      fill="url(#plugMetal)"
                      stroke="#475569"
                      strokeWidth="1.5"
                    />
                    <text x="224" y="346" fill="#94a3b8" fontSize="11" fontWeight="600">
                      Rotating Plug Core · Angle: {effectiveRotationDeg}°
                    </text>

                    {/* Keyway Slot Channel */}
                    <rect
                      x="210"
                      y={svgBladeTopY - 4}
                      width="495"
                      height={svgBladeH + 10}
                      fill="#020617"
                      stroke="#1e293b"
                      strokeWidth="1"
                    />

                    {/* Key & Notches Group (Moves with insertion slider) */}
                    <g transform={`translate(${insertOffsetX}, 0)`}>
                      {/* Bow */}
                      <rect
                        x="60"
                        y="175"
                        width="138"
                        height="168"
                        rx="22"
                        fill="url(#brassBlade)"
                        stroke="#fef3c7"
                        strokeWidth="1.5"
                      />
                      <circle cx="102" cy="259" r="18" fill="#020617" stroke="#b45309" strokeWidth="2" />
                      {/* Shoulder Stop */}
                      <rect
                        x={svgShoulderX - 12}
                        y="196"
                        width="12"
                        height="126"
                        rx="2"
                        fill="url(#brassBlade)"
                        stroke="#fef3c7"
                        strokeWidth="1.2"
                      />
                      {/* Milled Key Blade Path */}
                      <path
                        d={keyBladePath}
                        fill="url(#brassBlade)"
                        stroke="#fef3c7"
                        strokeWidth="1.4"
                      />
                      {/* Spine Reference Line */}
                      <line
                        x1={svgShoulderX + 8}
                        y1={svgBladeBottomY - 14}
                        x2={svgShoulderX + svgBladeLen - 22}
                        y2={svgBladeBottomY - 14}
                        stroke="#78350f"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Pin Chambers, Springs, Driver Pins & Key Pins */}
                    {pinPhysics.map((pin, idx) => {
                      const centerIn = spec.firstPinFromShoulderIn + idx * spec.pinSpacingIn;
                      const cx = svgShoulderX + centerIn * svgPxPerInX;
                      const chamberW = 24;

                      // Bottom of key pin sits on notch root when inserted, else drops slightly
                      const restingTopY = svgBladeBottomY - pin.targetRootIn * svgPxPerInY;
                      const currentRootY =
                        keyInsertionPct >= 98
                          ? svgBladeBottomY - pin.actualRootIn * svgPxPerInY
                          : svgBladeTopY + 14;

                      // Key pin height is calibrated to targetRootIn so split hits shearLineY when key matches cylinder
                      const keyPinLengthPx = restingTopY - svgShearLineY;
                      const keyPinTopY = currentRootY - keyPinLengthPx;
                      const keyPinBottomY = currentRootY;

                      const driverHeightPx = 42;
                      const driverBottomY = keyPinTopY - 1;
                      const driverTopY = driverBottomY - driverHeightPx;

                      // Draw coil spring between housing ceiling (y=62) and driverTopY
                      const springTop = 64;
                      const springBot = Math.max(springTop + 14, driverTopY);
                      const coils = 6;
                      const stepY = (springBot - springTop) / coils;
                      let springPath = `M ${cx} ${springTop}`;
                      for (let c = 0; c < coils; c++) {
                        const yMid = springTop + (c + 0.5) * stepY;
                        const yEnd = springTop + (c + 1) * stepY;
                        const dir = c % 2 === 0 ? 7 : -7;
                        springPath += ` L ${cx + dir} ${yMid} L ${cx} ${yEnd}`;
                      }

                      const pinColor = pin.isAligned
                        ? '#10b981'
                        : keyInsertionPct < 98
                        ? '#64748b'
                        : '#f59e0b';

                      return (
                        <g key={`chamber-${pin.pinIndex}`}>
                          {/* Vertical Chamber Wall */}
                          <rect
                            x={cx - chamberW / 2}
                            y="62"
                            width={chamberW}
                            height={svgShearLineY - 62}
                            fill="#090d16"
                            stroke="#334155"
                            strokeWidth="1"
                          />
                          <rect
                            x={cx - chamberW / 2}
                            y={svgShearLineY}
                            width={chamberW}
                            height={svgBladeTopY - svgShearLineY + 10}
                            fill="#090d16"
                            stroke="#334155"
                            strokeWidth="1"
                          />

                          {/* Compression Spring */}
                          <path
                            d={springPath}
                            fill="none"
                            stroke="#94a3b8"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                          />

                          {/* Driver Pin (Upper) */}
                          <rect
                            x={cx - 8}
                            y={driverTopY}
                            width="16"
                            height={driverHeightPx}
                            rx="2"
                            fill="#cbd5e1"
                            stroke="#64748b"
                            strokeWidth="1"
                          />

                          {/* Key Pin (Lower) */}
                          <path
                            d={`M ${cx - 8} ${keyPinTopY} L ${cx + 8} ${keyPinTopY} L ${cx + 8} ${
                              keyPinBottomY - 5
                            } L ${cx} ${keyPinBottomY} L ${cx - 8} ${keyPinBottomY - 5} Z`}
                            fill={pinColor}
                            stroke="#0f172a"
                            strokeWidth="1"
                          />

                          {/* Pin Number Label */}
                          <text
                            x={cx}
                            y="374"
                            textAnchor="middle"
                            fill="#cbd5e1"
                            fontSize="11"
                            fontFamily="monospace"
                          >
                            P{pin.pinIndex}
                          </text>
                        </g>
                      );
                    })}

                    {/* Shear Line Datum (Drawn on top for visibility) */}
                    <line
                      x1="198"
                      y1={svgShearLineY}
                      x2="725"
                      y2={svgShearLineY}
                      stroke={allPinsAligned ? '#10b981' : '#38bdf8'}
                      strokeWidth="2"
                      strokeDasharray="6 4"
                    />
                    <text
                      x="732"
                      y={svgShearLineY + 4}
                      fill={allPinsAligned ? '#10b981' : '#38bdf8'}
                      fontSize="11"
                      fontWeight="600"
                    >
                      SHEAR LINE
                    </text>

                    {/* Cylinder Plug Rotation Indicator Gauge (Right Side) */}
                    <g transform="translate(768, 258)">
                      <circle cx="0" cy="0" r="34" fill="#0f172a" stroke="#475569" strokeWidth="2" />
                      <g transform={`rotate(${effectiveRotationDeg})`}>
                        <rect x="-4" y="-22" width="8" height="44" rx="2" fill="#e2e8f0" />
                        <circle cx="0" cy="-14" r="2.5" fill="#0f172a" />
                      </g>
                      <text
                        x="0"
                        y="50"
                        textAnchor="middle"
                        fill={allPinsAligned ? '#10b981' : '#94a3b8'}
                        fontSize="11"
                        fontFamily="monospace"
                      >
                        {effectiveRotationDeg}° {allPinsAligned ? 'TURN' : 'LOCK'}
                      </text>
                    </g>
                  </svg>
                </div>

                {/* Motion & Cylinder Test Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <label htmlFor="insert-slider" className="text-slate-300 font-medium">
                        Key Insertion
                      </label>
                      <span className="font-mono tabular-nums text-sky-400">{keyInsertionPct}%</span>
                    </div>
                    <input
                      id="insert-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={keyInsertionPct}
                      onChange={(e) => setKeyInsertionPct(Number(e.target.value))}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <label htmlFor="turn-slider" className="text-slate-300 font-medium">
                        Test Cylinder Rotation
                      </label>
                      <span className="font-mono tabular-nums text-sky-400">
                        {effectiveRotationDeg}° / {attemptedTurnDeg}°
                      </span>
                    </div>
                    <input
                      id="turn-slider"
                      type="range"
                      min={0}
                      max={90}
                      value={attemptedTurnDeg}
                      onChange={(e) => setAttemptedTurnDeg(Number(e.target.value))}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <label htmlFor="wear-slider" className="text-slate-300 font-medium">
                        Blade Wear Offset
                      </label>
                      <span className="font-mono tabular-nums text-amber-400">
                        -{bladeWearIn.toFixed(3)}"
                      </span>
                    </div>
                    <input
                      id="wear-slider"
                      type="range"
                      min={0}
                      max={0.015}
                      step={0.001}
                      value={bladeWearIn}
                      onChange={(e) => setBladeWearIn(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Per-Pin Mechanical Diagnostics Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-x-auto">
                <h2 className="text-sm font-semibold text-white mb-3">
                  Pin Chamber Shear-Line Telemetry
                </h2>
                <table className="w-full text-left text-xs font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3">Pin</th>
                      <th className="py-2 pr-3">Key Notch</th>
                      <th className="py-2 pr-3">Target Cut</th>
                      <th className="py-2 pr-3">Actual Root</th>
                      <th className="py-2 pr-3">Shear Delta</th>
                      <th className="py-2">Mechanical State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pinPhysics.map((p) => (
                      <tr key={p.pinIndex} className="border-b border-slate-800/60 last:border-0">
                        <td className="py-2.5 pr-3 text-slate-200 font-semibold">P{p.pinIndex}</td>
                        <td className="py-2.5 pr-3 text-white">#{p.keyCut}</td>
                        <td className="py-2.5 pr-3 text-sky-400">#{p.targetCut}</td>
                        <td className="py-2.5 pr-3 text-slate-300">
                          {p.actualRootIn.toFixed(3)}" ({inToMm(p.actualRootIn).toFixed(2)} mm)
                        </td>
                        <td
                          className={`py-2.5 pr-3 ${
                            p.isAligned ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {p.deltaIn >= 0 ? '+' : ''}
                          {p.deltaIn.toFixed(3)}"
                        </td>
                        <td className="py-2.5">
                          {p.status === 'ALIGNED' && (
                            <span className="text-emerald-400 font-sans font-medium inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Nominal Shear
                            </span>
                          )}
                          {p.status === 'UNDER_LIFTED' && (
                            <span className="text-amber-400 font-sans font-medium inline-flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Driver Pin Drops
                            </span>
                          )}
                          {p.status === 'OVER_LIFTED' && (
                            <span className="text-amber-400 font-sans font-medium inline-flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Key Pin Over-Lifted
                            </span>
                          )}
                          {p.status === 'WITHDRAWN' && (
                            <span className="text-slate-400 font-sans">Key Withdrawn</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Control Deck (5 cols): Key Notches & Cylinder Pin Editors */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-white">
                    Physical Key Notch Depths
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setKeyNotches([...cylinderCuts]);
                        setBladeWearIn(0);
                        setKeyInsertionPct(100);
                        setActiveFaultLabel('Matched Key to Cylinder');
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Match Cylinder
                    </button>
                    <button
                      onClick={handleRandomizePair}
                      className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>Randomize</span>
                    </button>
                  </div>
                </div>

                {/* Per-Pin Notch Sliders */}
                <div className="space-y-3.5">
                  {keyNotches.map((cutVal, idx) => {
                    const rootIn = getRootIn(spec, cutVal);
                    return (
                      <div key={`key-notch-${idx}`} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor={`notch-slider-${idx}`} className="font-medium text-slate-200">
                            Notch Position {idx + 1}
                          </label>
                          <span className="font-mono tabular-nums text-slate-300">
                            Depth #{cutVal} · {rootIn.toFixed(3)}" / {inToMm(rootIn).toFixed(2)} mm
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            id={`notch-slider-${idx}`}
                            type="range"
                            min={spec.minCut}
                            max={spec.maxCut}
                            step={1}
                            value={cutVal}
                            onChange={(e) => handleUpdateKeyNotch(idx, Number(e.target.value))}
                            className="flex-1 accent-sky-500 cursor-pointer"
                          />
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleUpdateKeyNotch(idx, cutVal - 1)}
                              disabled={cutVal <= spec.minCut}
                              className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-mono"
                              aria-label={`Decrease notch ${idx + 1}`}
                            >
                              -
                            </button>
                            <button
                              onClick={() => handleUpdateKeyNotch(idx, cutVal + 1)}
                              disabled={cutVal >= spec.maxCut}
                              className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-mono"
                              aria-label={`Increase notch ${idx + 1}`}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* MACS Structural Validation Box */}
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">
                      MACS Validation (Max Adjacent Step: {spec.macs})
                    </span>
                    {macsViolations.length === 0 ? (
                      <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Valid Ramp Geometry
                      </span>
                    ) : (
                      <span className="text-amber-400 font-medium inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {macsViolations.length} Steep Ramp Warning
                      </span>
                    )}
                  </div>
                  {macsViolations.length > 0 && (
                    <p className="text-xs text-amber-300/90">
                      {macsViolations.map((v) => `${v.pair} (step ${v.delta})`).join(', ')} exceeds
                      the {spec.macs}-step adjacent cut slope limit and risks shoulder/pin binding.
                    </p>
                  )}
                </div>
              </div>

              {/* Independent Target Cylinder Pinning */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Target Cylinder Pin Stack</h2>
                  <span className="text-xs text-slate-400">Adjust to test mismatch locks</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {cylinderCuts.map((cVal, idx) => (
                    <div key={`cyl-pin-${idx}`} className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-center space-y-1.5">
                      <div className="text-[11px] text-slate-400 font-mono">Pin {idx + 1}</div>
                      <div className="text-base font-mono font-bold text-sky-400 tabular-nums">
                        #{cVal}
                      </div>
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleUpdateCylinderPin(idx, cVal - 1)}
                          disabled={cVal <= spec.minCut}
                          className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs"
                        >
                          -
                        </button>
                        <button
                          onClick={() => handleUpdateCylinderPin(idx, cVal + 1)}
                          disabled={cVal >= spec.maxCut}
                          className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: OPTICAL KEY NOTCH IDENTIFIER */}
        {activeTab === 'optical' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Optical Caliper Viewport (100% Local Browser Processing)
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">{samplePresetName}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Load Local Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <button
                      onClick={() => {
                        setUploadedImage(null);
                        setSamplePresetName('Sample Reference A (Standard Profile)');
                      }}
                      className="px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Reference A
                    </button>
                    <button
                      onClick={() => {
                        setUploadedImage(null);
                        setSamplePresetName('Sample Reference B (Deep-Shallow Mix)');
                      }}
                      className="px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Reference B
                    </button>
                    <button
                      onClick={runOpticalNotchScan}
                      className="px-3.5 py-2 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <ScanLine className="w-3.5 h-3.5" />
                      <span>Re-Scan Notches</span>
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    width={840}
                    height={360}
                    className="w-full h-auto block"
                  />
                </div>

                {/* Caliper Calibration Sliders */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">Shoulder Stop X</span>
                      <span className="font-mono tabular-nums text-sky-400">{shoulderPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={45}
                      value={shoulderPct}
                      onChange={(e) => setShoulderPct(Number(e.target.value))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">Tip Stop X</span>
                      <span className="font-mono tabular-nums text-sky-400">{tipPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={55}
                      max={95}
                      value={tipPct}
                      onChange={(e) => setTipPct(Number(e.target.value))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">Blade Spine Top Y</span>
                      <span className="font-mono tabular-nums text-sky-400">{spineTopPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={48}
                      value={spineTopPct}
                      onChange={(e) => setSpineTopPct(Number(e.target.value))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">Bottom Edge Y</span>
                      <span className="font-mono tabular-nums text-sky-400">{bladeBottomPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={52}
                      max={88}
                      value={bladeBottomPct}
                      onChange={(e) => setBladeBottomPct(Number(e.target.value))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">Rotation Alignment</span>
                      <span className="font-mono tabular-nums text-sky-400">{tiltDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={-12}
                      max={12}
                      step={0.5}
                      value={tiltDeg}
                      onChange={(e) => setTiltDeg(Number(e.target.value))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">Edge Contrast Threshold</span>
                      <span className="font-mono tabular-nums text-sky-400">{lumaThreshold}</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={200}
                      value={lumaThreshold}
                      onChange={(e) => setLumaThreshold(Number(e.target.value))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Identified Notch Measurements */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Identified Notch Readout</h2>
                  <span className="font-mono text-sm font-bold text-emerald-400 tabular-nums">
                    {detectedPins.map((p) => p.nearestCut).join('-') || '—'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {detectedPins.map((pin) => (
                    <div
                      key={`opt-pin-${pin.pinIndex}`}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-white">
                          Station {pin.pinIndex} · Notch #{pin.nearestCut}
                        </div>
                        <div className="text-slate-400 font-mono tabular-nums mt-0.5">
                          Measured {pin.estimatedRootIn.toFixed(3)}" ({inToMm(pin.estimatedRootIn).toFixed(2)} mm)
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-sky-400">Std {pin.exactCutRootIn.toFixed(3)}"</div>
                        <div
                          className={
                            Math.abs(pin.deviationIn) <= spec.toleranceIn
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }
                        >
                          {pin.deviationIn >= 0 ? '+' : ''}
                          {pin.deviationIn.toFixed(3)}"
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    onClick={applyScannedNotchesToSimulator}
                    disabled={detectedPins.length === 0}
                    className="w-full py-2.5 px-4 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-lg transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Load Identified Notches into Cutaway Simulator</span>
                  </button>
                  <button
                    onClick={() => {
                      setShoulderPct(24);
                      setTipPct(84);
                      setSpineTopPct(34);
                      setBladeBottomPct(66);
                      setTiltDeg(0);
                      setLumaThreshold(58);
                    }}
                    className="w-full py-2 px-4 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Caliper Guides</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TOLERANCE & FAILURE LAB */}
        {activeTab === 'failures' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                id: 'nominal',
                title: 'Nominal Factory Alignment',
                metric: 'Delta <= ±0.004" (±0.10 mm)',
                summary:
                  'Every physical key notch positions its key pin flush with the cylinder plug shear line, permitting smooth 90° rotation.',
                action: 'Load Nominal Scenario',
              },
              {
                id: 'undercut',
                title: 'Over-Cut Notch Fault',
                metric: 'Notch +2 Steps Deeper',
                summary:
                  'When a notch is cut too deep, the key pin sits below the shear line and the upper driver pin drops into the plug chamber, jamming rotation.',
                action: 'Simulate Over-Cut Jam',
              },
              {
                id: 'overcut',
                title: 'Under-Cut (Shallow) Notch Fault',
                metric: 'Notch -2 Steps Shallower',
                summary:
                  'When a notch is too shallow, the key pin extends upward past the shear line into the upper bible housing, blocking the plug.',
                action: 'Simulate Shallow Jam',
              },
              {
                id: 'macs',
                title: 'MACS Adjacent Slope Violation',
                metric: `Adjacent Delta > ${spec.macs} Steps`,
                summary:
                  'Extreme depth jumps between neighboring notches violate Maximum Adjacent Cut Specification, causing steep ramp walls to interfere with adjacent pins.',
                action: 'Inspect MACS Conflict',
              },
              {
                id: 'wear',
                title: 'Brass Blade Spine Wear',
                metric: '-0.012" (-0.30 mm) Cumulative Wear',
                summary:
                  'Long-term mechanical friction wears down notch lands across the blade, gradually dropping all pin stacks below shear tolerance.',
                action: 'Simulate Brass Wear',
              },
            ].map((item) => (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="text-xs font-mono text-sky-400 tabular-nums">{item.metric}</div>
                  <h3 className="text-base font-semibold text-white">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>
                </div>
                <button
                  onClick={() =>
                    applyFaultPreset(
                      item.id as 'nominal' | 'undercut' | 'overcut' | 'macs' | 'wear'
                    )
                  }
                  className="w-full py-2.5 px-4 text-xs font-semibold bg-slate-800 hover:bg-sky-400 hover:text-slate-950 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>{item.action}</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: STANDARD SPECS REFERENCE */}
        {activeTab === 'reference' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-x-auto">
              <div className="flex items-center gap-2 mb-4">
                <Ruler className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-semibold text-white">
                  Mechanical Keyway & Bitting Geometry Matrix
                </h2>
              </div>
              <table className="w-full text-left text-xs font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-4 font-sans">Standard</th>
                    <th className="py-2.5 pr-4">Pins</th>
                    <th className="py-2.5 pr-4">Cut Codes</th>
                    <th className="py-2.5 pr-4">Step (in / mm)</th>
                    <th className="py-2.5 pr-4">1st Pin Offset</th>
                    <th className="py-2.5 pr-4">Pin Pitch</th>
                    <th className="py-2.5 pr-4">MACS</th>
                    <th className="py-2.5">Tolerance</th>
                  </tr>
                </thead>
                <tbody>
                  {KEY_SYSTEMS.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => handleSystemChange(s.id)}
                      className={`border-b border-slate-800/60 cursor-pointer transition-colors hover:bg-slate-800/40 ${
                        s.id === spec.id ? 'bg-sky-500/10 text-white' : 'text-slate-300'
                      }`}
                    >
                      <td className="py-3 pr-4 font-sans font-medium">{s.name}</td>
                      <td className="py-3 pr-4">{s.pins}</td>
                      <td className="py-3 pr-4">
                        {s.minCut}–{s.maxCut}
                      </td>
                      <td className="py-3 pr-4">
                        {s.stepIncrementIn.toFixed(3)}" / {inToMm(s.stepIncrementIn).toFixed(2)}mm
                      </td>
                      <td className="py-3 pr-4">{s.firstPinFromShoulderIn.toFixed(3)}"</td>
                      <td className="py-3 pr-4">{s.pinSpacingIn.toFixed(3)}"</td>
                      <td className="py-3 pr-4">{s.macs}</td>
                      <td className="py-3">±{s.toleranceIn.toFixed(4)}"</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-x-auto">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-semibold text-white">
                  Active Standard Root Depth Chart ({spec.shortName})
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {Array.from(
                  { length: spec.maxCut - spec.minCut + 1 },
                  (_, i) => spec.minCut + i
                ).map((cutCode) => {
                  const rIn = getRootIn(spec, cutCode);
                  return (
                    <div
                      key={`depth-chart-${cutCode}`}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono tabular-nums"
                    >
                      <div className="text-xs text-slate-400">Notch Depth #{cutCode}</div>
                      <div className="text-sm font-semibold text-white mt-1">
                        {rIn.toFixed(3)}"
                      </div>
                      <div className="text-xs text-sky-400">
                        {inToMm(rIn).toFixed(2)} mm
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Quiet Ownership Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-4 px-6 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-4">
        <div>TrueArtAvatar Mechanical Key Notch Simulator · Educational Bitting & Shear Physics</div>
        <div className="font-mono tabular-nums text-slate-400">
          {PROJECT_OWNERSHIP_CODE} · {PROJECT_OWNER_EMAIL}
        </div>
      </footer>
    </div>
  );
};

export default PhysicalKeyNotchSimulator;
