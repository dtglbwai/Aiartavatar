import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Upload,
  Download,
  Sliders,
  Layers,
  Cpu,
  RotateCcw,
  Sparkles,
  Loader2,
  ArrowLeft,
  FlipHorizontal2,
  Contrast,
  Eye,
  FileCode2,
  Box,
  Check,
  Copy,
  AlertCircle,
} from 'lucide-react';
import {
  EngravingSettings,
  EngravingAlgorithm,
  MaterialPresetId,
  HalftoneShape,
  SampleSubjectId,
  ProcessedEngravingResult,
  DEFAULT_ENGRAVING_SETTINGS,
  MATERIAL_PRESETS,
  ALGORITHM_CATALOG,
  generateProceduralSampleDataUrl,
  processEngravingImage,
  exportEngravingPngWithDpi,
  exportEngravingSvg,
  exportEngravingDxf,
  exportReliefStlBinary,
} from '../utils/engravingEngine';

interface EngravingImageStudioProps {
  onBack?: () => void;
}

type ViewportTab = 'engraving' | 'compare' | 'material' | 'gcode' | 'svg';
type ControlTab = 'process' | 'tone' | 'cam';

export const EngravingImageStudio: React.FC<EngravingImageStudioProps> = ({ onBack }) => {
  const [settings, setSettings] = useState<EngravingSettings>(DEFAULT_ENGRAVING_SETTINGS);
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [sourceName, setSourceName] = useState<string>('compass-medallion');
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [result, setResult] = useState<ProcessedEngravingResult | null>(null);

  const [viewportTab, setViewportTab] = useState<ViewportTab>('material');
  const [controlTab, setControlTab] = useState<ControlTab>('process');
  const [splitPct, setSplitPct] = useState<number>(50);

  // AI Plate Generator state
  const [aiPrompt, setAiPrompt] = useState<string>('Ornate mechanical pocket watch gears & phoenix crest');
  const [aiStyleMode, setAiStyleMode] = useState<'woodcut' | 'relief' | 'lineart' | 'portrait'>('woodcut');
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);

  const [busyExport, setBusyExport] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const compareOriginalCanvasRef = useRef<HTMLCanvasElement>(null);
  const compareProcessedCanvasRef = useRef<HTMLCanvasElement>(null);
  const materialCanvasRef = useRef<HTMLCanvasElement>(null);

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 2400);
  };

  // Load initial sample subject immediately so workspace has live engraving output on first paint
  useEffect(() => {
    const initialUrl = generateProceduralSampleDataUrl('compass_medallion');
    if (initialUrl) {
      setSourceUrl(initialUrl);
      setSourceName('compass-medallion');
    }
  }, []);

  // Decode sourceUrl into HTMLImageElement
  useEffect(() => {
    if (!sourceUrl) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) setSourceImg(img);
    };
    img.onerror = () => {
      if (!cancelled) setErrorMsg('Unable to decode selected image format.');
    };
    img.src = sourceUrl;
    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  // Run deterministic processing whenever source image or settings change
  useEffect(() => {
    if (!sourceImg) return;
    try {
      setErrorMsg(null);
      const res = processEngravingImage(sourceImg, settings);
      setResult(res);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Processing pipeline failed on current image.');
    }
  }, [sourceImg, settings]);

  // Paint active canvases whenever result or viewportTab updates
  const paintViewports = useCallback(() => {
    if (!result) return;
    const { processedCanvas, originalCanvas, widthPx, heightPx } = result;

    if (displayCanvasRef.current) {
      const c = displayCanvasRef.current;
      c.width = widthPx;
      c.height = heightPx;
      const ctx = c.getContext('2d');
      ctx?.drawImage(processedCanvas, 0, 0);
    }

    if (compareOriginalCanvasRef.current && compareProcessedCanvasRef.current) {
      const co = compareOriginalCanvasRef.current;
      const cp = compareProcessedCanvasRef.current;
      co.width = widthPx;
      co.height = heightPx;
      cp.width = widthPx;
      cp.height = heightPx;
      co.getContext('2d')?.drawImage(originalCanvas, 0, 0);
      cp.getContext('2d')?.drawImage(processedCanvas, 0, 0);
    }

    // Material Simulator canvas (renders inked pixels natively tinted onto chosen substrate)
    if (materialCanvasRef.current) {
      const mc = materialCanvasRef.current;
      mc.width = widthPx;
      mc.height = heightPx;
      const mCtx = mc.getContext('2d');
      if (mCtx) {
        const preset = MATERIAL_PRESETS[settings.materialPreset];
        mCtx.clearRect(0, 0, widthPx, heightPx);
        const srcImgData = processedCanvas.getContext('2d')?.getImageData(0, 0, widthPx, heightPx);
        if (srcImgData) {
          const out = mCtx.createImageData(widthPx, heightPx);
          const inkHex = preset.plateInk.replace('#', '');
          const inkR = parseInt(inkHex.slice(0, 2), 16) || 30;
          const inkG = parseInt(inkHex.slice(2, 4), 16) || 20;
          const inkB = parseInt(inkHex.slice(4, 6), 16) || 10;

          const data = srcImgData.data;
          for (let i = 0; i < data.length; i += 4) {
            const luma = data[i];
            const strength = 1 - luma / 255;
            if (settings.algorithm === 'relief_heightmap' || settings.algorithm === 'grayscale_laser') {
              // Continuous shaded relief simulation on material surface
              out.data[i] = inkR;
              out.data[i + 1] = inkG;
              out.data[i + 2] = inkB;
              out.data[i + 3] = Math.round(strength * 235);
            } else {
              out.data[i] = inkR;
              out.data[i + 1] = inkG;
              out.data[i + 2] = inkB;
              out.data[i + 3] = luma < 200 ? Math.round(strength * 245) : 0;
            }
          }
          mCtx.putImageData(out, 0, 0);
        }
      }
    }
  }, [result, settings.materialPreset, settings.algorithm, viewportTab]);

  useEffect(() => {
    paintViewports();
  }, [paintViewports]);

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/') && !file.name.toLowerCase().endsWith('.svg')) {
      setErrorMsg('Please upload a PNG, JPG, WebP, or SVG artwork file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceUrl(reader.result);
        setSourceName(file.name.replace(/\.[^.]+$/, '') || 'engraving');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSample = (sampleId: SampleSubjectId) => {
    const url = generateProceduralSampleDataUrl(sampleId);
    if (url) {
      setSourceUrl(url);
      setSourceName(sampleId.replace(/_/g, '-'));
    }
  };

  const handleGenerateAiPlate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!aiPrompt.trim() || isGeneratingAi) return;
    setIsGeneratingAi(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/engraving/generate-plate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt.trim(),
          styleMode: aiStyleMode,
          aspectRatio: '1:1',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.imageUrl) {
        throw new Error(data?.error || 'Unable to generate engraving subject.');
      }
      setSourceUrl(data.imageUrl);
      setSourceName(`ai-${aiStyleMode}-plate`);
      flashNotice('Generated custom engraving plate loaded into workspace.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'AI plate generation failed.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const applyMaterialPreset = (presetId: MaterialPresetId) => {
    const preset = MATERIAL_PRESETS[presetId];
    setSettings((prev) => ({
      ...prev,
      materialPreset: presetId,
      ...preset.patch,
    }));
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleExportPng = async () => {
    if (!result) return;
    setBusyExport('png');
    try {
      const blob = await exportEngravingPngWithDpi(result.processedCanvas, settings.dpi);
      triggerDownload(blob, `${sourceName}-${settings.algorithm}-${settings.dpi}dpi.png`);
      flashNotice(`Exported ${settings.dpi} DPI calibrated PNG.`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'PNG export failed.');
    } finally {
      setBusyExport(null);
    }
  };

  const handleExportSvg = () => {
    if (!result) return;
    setBusyExport('svg');
    try {
      const svg = exportEngravingSvg(result, settings);
      triggerDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${sourceName}-${settings.algorithm}.svg`);
      flashNotice('Exported calibrated millimeter SVG vector.');
    } finally {
      setBusyExport(null);
    }
  };

  const handleExportDxf = () => {
    if (!result) return;
    setBusyExport('dxf');
    try {
      const dxf = exportEngravingDxf(result, settings);
      triggerDownload(new Blob([dxf], { type: 'application/dxf;charset=utf-8' }), `${sourceName}-${settings.algorithm}.dxf`);
      flashNotice('Exported AutoCAD R12 DXF geometry.');
    } finally {
      setBusyExport(null);
    }
  };

  const handleExportGcode = () => {
    if (!result) return;
    setBusyExport('gcode');
    try {
      triggerDownload(
        new Blob([result.gcodePreview], { type: 'text/plain;charset=utf-8' }),
        `${sourceName}-${settings.algorithm}-${settings.laserMode}.nc`
      );
      flashNotice(`Exported GRBL/Marlin G-code (.nc).`);
    } finally {
      setBusyExport(null);
    }
  };

  const handleExportStl = () => {
    if (!result) return;
    setBusyExport('stl');
    try {
      const blob = exportReliefStlBinary(result, settings);
      triggerDownload(blob, `${sourceName}-relief-${settings.stlReliefMm}mm.stl`);
      flashNotice('Exported watertight Binary 3D STL relief mesh.');
    } finally {
      setBusyExport(null);
    }
  };

  const activePreset = MATERIAL_PRESETS[settings.materialPreset];
  const svgSnippetPreview = result ? exportEngravingSvg(result, settings).slice(0, 12000) : '';

  return (
    <div className="min-h-full bg-[#060811] text-slate-100 flex flex-col">
      {/* Top Studio Header */}
      <header className="border-b border-white/10 bg-[#0b101d] px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition shrink-0"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-white tracking-tight truncate">
              Engraving &amp; Relief Studio
            </h1>
            <p className="text-xs text-slate-400 truncate">
              Dither screens · Halftone vectors · Crosshatch &amp; guilloche · GRBL G-code · DXF · Watertight STL relief
            </p>
          </div>
        </div>

        {/* Metrics & Quick Utility Strip */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-slate-300">
          {result && (
            <>
              <span>
                {result.stats.physicalWidthMm} x {result.stats.physicalHeightMm} mm
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>{settings.dpi} DPI</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Burn {result.stats.activeCoveragePct}%</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-amber-300 font-semibold">Est. {result.stats.estimatedMinutes} min</span>
            </>
          )}
          <button
            type="button"
            onClick={() => setSettings(DEFAULT_ENGRAVING_SETTINGS)}
            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-sans font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 min-h-0">
        {/* Left/Center Dominant Anchor: Artwork Source + Interactive Plate Preview + Export Bar */}
        <div className="xl:col-span-7 flex flex-col border-b xl:border-b-0 xl:border-r border-white/10 p-5 space-y-4 min-w-0">
          {/* Source Bar: Upload + Sample Subjects + AI Subject Prompt */}
          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.svg"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Artwork</span>
                </button>

                <span className="text-[11px] text-slate-500 px-1">Samples:</span>
                {(
                  [
                    { id: 'compass_medallion', label: 'Compass' },
                    { id: 'botanical_crest', label: 'Botanical Crest' },
                    { id: 'classic_bust', label: 'Sculpt Relief' },
                    { id: 'guilloche_rosette', label: 'Rosette' },
                  ] as { id: SampleSubjectId; label: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleLoadSample(s.id)}
                    className="px-2.5 py-1.5 bg-[#060811] hover:bg-white/10 border border-white/10 rounded-lg text-xs text-slate-300 transition whitespace-nowrap shrink-0"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional AI Plate Creator */}
            <form onSubmit={handleGenerateAiPlate} className="flex flex-wrap sm:flex-nowrap gap-2 pt-1 border-t border-white/5">
              <select
                value={aiStyleMode}
                onChange={(e) => setAiStyleMode(e.target.value as any)}
                className="bg-[#060811] border border-white/10 rounded-lg px-2.5 py-2 text-xs text-slate-200 outline-none focus:border-amber-400"
              >
                <option value="woodcut">Woodcut Plate</option>
                <option value="relief">3D Relief Heightmap</option>
                <option value="lineart">Technical Line Art</option>
                <option value="portrait">Studio Etch Portrait</option>
              </select>
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe subject to generate an engraving-ready plate..."
                className="flex-1 min-w-0 bg-[#060811] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={isGeneratingAi || !aiPrompt.trim()}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs rounded-lg inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
              >
                {isGeneratingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{isGeneratingAi ? 'Generating...' : 'Generate Subject'}</span>
              </button>
            </form>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-lg text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {statusNotice && (
            <div className="p-2.5 bg-emerald-950/40 border border-emerald-500/40 rounded-lg text-xs text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{statusNotice}</span>
            </div>
          )}

          {/* Viewport Switcher & Canvas Stage */}
          <div className="flex-1 flex flex-col bg-[#0b101d] border border-white/10 rounded-xl overflow-hidden min-h-[420px]">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 bg-[#070914]">
              <div className="flex items-center gap-1 bg-[#060811] p-1 rounded-lg border border-white/10">
                {(
                  [
                    { id: 'material', label: 'Material Sim', icon: Layers },
                    { id: 'engraving', label: '1:1 Plate', icon: Eye },
                    { id: 'compare', label: 'Split Compare', icon: Contrast },
                    { id: 'gcode', label: 'G-Code', icon: Cpu },
                    { id: 'svg', label: 'SVG XML', icon: FileCode2 },
                  ] as { id: ViewportTab; label: string; icon: any }[]
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = viewportTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setViewportTab(tab.id)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {activePreset.name} · {ALGORITHM_CATALOG.find((a) => a.id === settings.algorithm)?.label}
              </span>
            </div>

            {/* Viewport Display Body */}
            <div
              className="flex-1 p-5 flex items-center justify-center relative overflow-auto"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0]);
              }}
            >
              {/* Material Substrate Simulation */}
              <div
                className={viewportTab === 'material' ? 'flex flex-col items-center justify-center w-full' : 'hidden'}
              >
                <div
                  className="p-4 rounded-xl border border-white/15 shadow-2xl max-w-full"
                  style={{
                    backgroundColor: activePreset.plateBg,
                    backgroundImage: activePreset.plateTexture,
                  }}
                >
                  <canvas
                    ref={materialCanvasRef}
                    className="max-w-full max-h-[420px] object-contain mx-auto block"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-2.5">
                  Substrate preview: {activePreset.name} ({activePreset.subtitle})
                </p>
              </div>

              {/* Raw 1:1 High-Contrast Binary / Heightmap Plate */}
              <div className={viewportTab === 'engraving' ? 'flex items-center justify-center w-full' : 'hidden'}>
                <canvas
                  ref={displayCanvasRef}
                  className="max-w-full max-h-[450px] object-contain rounded-lg border border-white/15 bg-white shadow-xl"
                />
              </div>

              {/* Split Before/After Interactive Wipe */}
              <div className={viewportTab === 'compare' ? 'w-full flex flex-col items-center gap-3' : 'hidden'}>
                <div className="relative inline-block max-w-full max-h-[420px] rounded-lg overflow-hidden border border-white/15 bg-white select-none">
                  <canvas
                    ref={compareOriginalCanvasRef}
                    className="max-w-full max-h-[400px] block"
                  />
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
                  >
                    <canvas
                      ref={compareProcessedCanvasRef}
                      className="max-w-full max-h-[400px] block"
                    />
                  </div>
                  <div
                    className="absolute inset-y-0 w-0.5 bg-amber-400 pointer-events-none"
                    style={{ left: `${splitPct}%` }}
                  />
                </div>
                <div className="w-full max-w-md flex items-center gap-3 text-xs text-slate-400">
                  <span>Source</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={splitPct}
                    onChange={(e) => setSplitPct(Number(e.target.value))}
                    className="flex-1 accent-amber-400"
                  />
                  <span>Engraved ({splitPct}%)</span>
                </div>
              </div>

              {/* Live G-Code Inspector */}
              {viewportTab === 'gcode' && (
                <div className="w-full h-full max-h-[460px] flex flex-col bg-[#05070e] border border-white/10 rounded-lg overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between text-xs">
                    <span className="font-mono text-amber-300">GRBL 1.1 / Marlin Toolpath Preview (first 250 lines)</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (result?.gcodePreview) {
                          navigator.clipboard.writeText(result.gcodePreview);
                          flashNotice('Copied full G-code program to clipboard.');
                        }
                      }}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded text-[11px] text-slate-200 inline-flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy All G-Code</span>
                    </button>
                  </div>
                  <pre className="p-3.5 text-[11px] font-mono text-emerald-300 overflow-auto flex-1 leading-relaxed">
                    {result ? result.gcodePreview.split('\n').slice(0, 250).join('\n') : ''}
                  </pre>
                </div>
              )}

              {/* Live SVG Source Inspector */}
              {viewportTab === 'svg' && (
                <div className="w-full h-full max-h-[460px] flex flex-col bg-[#05070e] border border-white/10 rounded-lg overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between text-xs">
                    <span className="font-mono text-cyan-300">
                      Calibrated Millimeter SVG ({result?.stats.vectorElementCount || 'Scanline'} vector elements)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (result) {
                          navigator.clipboard.writeText(exportEngravingSvg(result, settings));
                          flashNotice('Copied full SVG markup to clipboard.');
                        }
                      }}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded text-[11px] text-slate-200 inline-flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy Full SVG</span>
                    </button>
                  </div>
                  <pre className="p-3.5 text-[11px] font-mono text-cyan-200 overflow-auto flex-1 leading-relaxed">
                    {svgSnippetPreview}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Real 5-Format Fabrication Export Strip */}
          <div className="bg-[#0b101d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-white">Machine &amp; CAD File Exports</span>
              {result && (
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  Burn Travel: {result.stats.burnDistanceMm}mm · Rapid Travel: {result.stats.travelDistanceMm}mm
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={handleExportPng}
                disabled={!result || busyExport !== null}
                className="py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>PNG ({settings.dpi} DPI)</span>
              </button>
              <button
                type="button"
                onClick={handleExportSvg}
                disabled={!result || busyExport !== null}
                className="py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Vector SVG</span>
              </button>
              <button
                type="button"
                onClick={handleExportDxf}
                disabled={!result || busyExport !== null}
                className="py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-indigo-400" />
                <span>CAD DXF R12</span>
              </button>
              <button
                type="button"
                onClick={handleExportGcode}
                disabled={!result || busyExport !== null}
                className="py-2 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>G-Code (.nc)</span>
              </button>
              <button
                type="button"
                onClick={handleExportStl}
                disabled={!result || busyExport !== null}
                className="py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition col-span-2 sm:col-span-1"
              >
                <Box className="w-3.5 h-3.5 text-emerald-400" />
                <span>3D Relief STL</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Controls Column */}
        <div className="xl:col-span-5 flex flex-col bg-[#080b15] min-h-0">
          {/* Segmented Control Tabs */}
          <div className="px-5 pt-4 pb-3 border-b border-white/10 flex items-center gap-2 shrink-0">
            {[
              { id: 'process', label: '01. Material & Method', icon: Layers },
              { id: 'tone', label: '02. Optical & Geometry', icon: Sliders },
              { id: 'cam', label: '03. Laser & CNC CAM', icon: Cpu },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = controlTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setControlTab(tab.id as ControlTab)}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition whitespace-nowrap ${
                    active
                      ? 'bg-[#12182b] border-amber-400/50 text-amber-300'
                      : 'bg-transparent border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {controlTab === 'process' && (
              <>
                {/* Material Substrate Profiles */}
                <section className="space-y-2.5">
                  <h2 className="text-xs font-semibold text-slate-200">Target Substrate Profile</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(Object.keys(MATERIAL_PRESETS) as MaterialPresetId[]).map((pid) => {
                      const p = MATERIAL_PRESETS[pid];
                      const active = settings.materialPreset === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => applyMaterialPreset(pid)}
                          className={`text-left p-3 rounded-lg border transition flex items-start gap-2.5 ${
                            active
                              ? 'bg-[#12182b] border-amber-400/60'
                              : 'bg-[#0b101d] border-white/10 hover:border-white/20'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-sm shrink-0 mt-0.5 border border-white/20"
                            style={{ backgroundColor: p.plateBg }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">{p.name}</div>
                            <div className="text-[11px] text-slate-400 leading-snug">{p.subtitle}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Engraving Algorithm Selector */}
                <section className="space-y-2.5 pt-2 border-t border-white/10">
                  <h2 className="text-xs font-semibold text-slate-200">Engraving Screening &amp; Vector Method</h2>
                  <div className="space-y-1.5">
                    {ALGORITHM_CATALOG.map((alg) => {
                      const active = settings.algorithm === alg.id;
                      return (
                        <button
                          key={alg.id}
                          type="button"
                          onClick={() => setSettings((s) => ({ ...s, algorithm: alg.id as EngravingAlgorithm }))}
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition flex items-start justify-between gap-3 ${
                            active
                              ? 'bg-[#12182b] border-amber-400/60'
                              : 'bg-[#0b101d] border-white/10 hover:border-white/20'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-semibold text-white">{alg.label}</div>
                            <div className="text-[11px] text-slate-400">{alg.note}</div>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 shrink-0">{alg.category}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Algorithm-Specific Tuning */}
                {(settings.algorithm === 'halftone' ||
                  settings.algorithm === 'crosshatch' ||
                  settings.algorithm === 'edge_contour' ||
                  settings.algorithm === 'guilloche') && (
                  <section className="space-y-3 pt-2 border-t border-white/10">
                    <h2 className="text-xs font-semibold text-slate-200">Pattern &amp; Vector Geometry</h2>

                    {(settings.algorithm === 'halftone' || settings.algorithm === 'crosshatch') && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">Grid Pitch / Line Spacing</span>
                          <span className="font-mono text-amber-300 tabular-nums">{settings.dotSpacingPx} px</span>
                        </div>
                        <input
                          type="range"
                          min={4}
                          max={16}
                          step={1}
                          value={settings.dotSpacingPx}
                          onChange={(e) => setSettings((s) => ({ ...s, dotSpacingPx: Number(e.target.value) }))}
                          className="w-full accent-amber-400"
                        />
                      </div>
                    )}

                    {settings.algorithm === 'halftone' && (
                      <div>
                        <label className="block text-xs text-slate-400 mb-1.5">Halftone Cell Shape</label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {(['circle', 'diamond', 'square', 'hexagon'] as HalftoneShape[]).map((sh) => (
                            <button
                              key={sh}
                              type="button"
                              onClick={() => setSettings((s) => ({ ...s, halftoneShape: sh }))}
                              className={`py-1.5 rounded-md text-xs font-semibold capitalize border ${
                                settings.halftoneShape === sh
                                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                                  : 'bg-[#0b101d] border-white/10 text-slate-400'
                              }`}
                            >
                              {sh}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {settings.algorithm === 'crosshatch' && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">Primary Hatch Angle</span>
                          <span className="font-mono text-amber-300 tabular-nums">{settings.hatchAngleDeg}°</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={90}
                          step={5}
                          value={settings.hatchAngleDeg}
                          onChange={(e) => setSettings((s) => ({ ...s, hatchAngleDeg: Number(e.target.value) }))}
                          className="w-full accent-amber-400"
                        />
                      </div>
                    )}

                    {settings.algorithm === 'edge_contour' && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">Sobel Edge Sensitivity</span>
                          <span className="font-mono text-amber-300 tabular-nums">{settings.edgeSensitivity}</span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={150}
                          step={5}
                          value={settings.edgeSensitivity}
                          onChange={(e) => setSettings((s) => ({ ...s, edgeSensitivity: Number(e.target.value) }))}
                          className="w-full accent-amber-400"
                        />
                      </div>
                    )}

                    {settings.algorithm === 'guilloche' && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">Archimedes Spiral Rings</span>
                          <span className="font-mono text-amber-300 tabular-nums">{settings.guillocheRings}</span>
                        </div>
                        <input
                          type="range"
                          min={18}
                          max={75}
                          step={2}
                          value={settings.guillocheRings}
                          onChange={(e) => setSettings((s) => ({ ...s, guillocheRings: Number(e.target.value) }))}
                          className="w-full accent-amber-400"
                        />
                      </div>
                    )}
                  </section>
                )}
              </>
            )}

            {controlTab === 'tone' && (
              <div className="space-y-4">
                <section className="space-y-3">
                  <h2 className="text-xs font-semibold text-slate-200">Physical Dimensions &amp; Scale</h2>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Target Width (mm)</label>
                      <input
                        type="number"
                        min={10}
                        max={1200}
                        value={settings.physicalWidthMm}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, physicalWidthMm: Math.max(10, Number(e.target.value) || 100) }))
                        }
                        className="w-full bg-[#0b101d] border border-white/10 rounded-lg px-3 py-2 font-mono text-xs text-white outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Embedded Output DPI</label>
                      <select
                        value={settings.dpi}
                        onChange={(e) => setSettings((s) => ({ ...s, dpi: Number(e.target.value) }))}
                        className="w-full bg-[#0b101d] border border-white/10 rounded-lg px-3 py-2 font-mono text-xs text-white outline-none focus:border-amber-400"
                      >
                        <option value={150}>150 DPI (Fast Draft)</option>
                        <option value={254}>254 DPI (0.1mm Pitch)</option>
                        <option value={300}>300 DPI (Photo Etch)</option>
                        <option value={318}>318 DPI (0.08mm Fine)</option>
                        <option value={508}>508 DPI (0.05mm Ultra)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, invert: !s.invert }))}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                        settings.invert
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-[#0b101d] border-white/10 text-slate-300'
                      }`}
                    >
                      <Contrast className="w-3.5 h-3.5" />
                      <span>{settings.invert ? 'Inverted: ON' : 'Invert Tones'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, mirrorX: !s.mirrorX }))}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                        settings.mirrorX
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-[#0b101d] border-white/10 text-slate-300'
                      }`}
                    >
                      <FlipHorizontal2 className="w-3.5 h-3.5" />
                      <span>{settings.mirrorX ? 'Mirror X: ON' : 'Mirror Horizontally'}</span>
                    </button>
                  </div>
                </section>

                <section className="space-y-3 pt-3 border-t border-white/10">
                  <h2 className="text-xs font-semibold text-slate-200">Tonal Conditioning &amp; Unsharp Filter</h2>

                  {[
                    { key: 'brightness', label: 'Brightness', min: -80, max: 80, step: 2, unit: '' },
                    { key: 'contrast', label: 'Contrast', min: -80, max: 80, step: 2, unit: '' },
                    { key: 'gamma', label: 'Gamma Curve', min: 0.4, max: 2.5, step: 0.05, unit: '' },
                    { key: 'sharpen', label: 'Edge Unsharp Mask', min: 0, max: 100, step: 5, unit: '%' },
                    { key: 'threshold', label: 'Dither Bias Threshold', min: 40, max: 220, step: 2, unit: '' },
                    { key: 'blackPoint', label: 'Black Clip Floor', min: 0, max: 100, step: 2, unit: '' },
                    { key: 'whitePoint', label: 'White Clip Ceiling', min: 155, max: 255, step: 2, unit: '' },
                  ].map((ctrl) => (
                    <div key={ctrl.key}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">{ctrl.label}</span>
                        <span className="font-mono text-amber-300 tabular-nums">
                          {(settings as any)[ctrl.key]}
                          {ctrl.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={ctrl.min}
                        max={ctrl.max}
                        step={ctrl.step}
                        value={(settings as any)[ctrl.key]}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, [ctrl.key]: Number(e.target.value) }))
                        }
                        className="w-full accent-amber-400"
                      />
                    </div>
                  ))}
                </section>
              </div>
            )}

            {controlTab === 'cam' && (
              <div className="space-y-5">
                <section className="space-y-3">
                  <h2 className="text-xs font-semibold text-slate-200">GRBL / Marlin Laser Parameters</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'M4', label: 'M4 Dynamic Power' },
                      { id: 'M3', label: 'M3 Constant Power' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSettings((s) => ({ ...s, laserMode: m.id as 'M4' | 'M3' }))}
                        className={`py-2 px-3 rounded-lg border text-xs font-semibold ${
                          settings.laserMode === m.id
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                            : 'bg-[#0b101d] border-white/10 text-slate-400'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {[
                    { key: 'laserMaxPower', label: 'Max Laser Power (S-Value)', min: 50, max: 1000, step: 25, unit: '' },
                    { key: 'laserMinPower', label: 'Min Power Floor (PWM)', min: 0, max: 400, step: 10, unit: '' },
                    { key: 'feedRateMmMin', label: 'Engrave Feed Rate', min: 300, max: 6000, step: 100, unit: ' mm/min' },
                    { key: 'travelRateMmMin', label: 'Blank Rapid Travel Rate', min: 2000, max: 12000, step: 500, unit: ' mm/min' },
                    { key: 'lineIntervalMm', label: 'Raster Line Interval', min: 0.06, max: 0.3, step: 0.02, unit: ' mm' },
                  ].map((ctrl) => (
                    <div key={ctrl.key}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">{ctrl.label}</span>
                        <span className="font-mono text-amber-300 tabular-nums">
                          {(settings as any)[ctrl.key]}
                          {ctrl.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={ctrl.min}
                        max={ctrl.max}
                        step={ctrl.step}
                        value={(settings as any)[ctrl.key]}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, [ctrl.key]: Number(e.target.value) }))
                        }
                        className="w-full accent-amber-400"
                      />
                    </div>
                  ))}

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <label className="flex items-center gap-2 bg-[#0b101d] border border-white/10 rounded-lg px-3 py-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.serpentine}
                        onChange={(e) => setSettings((s) => ({ ...s, serpentine: e.target.checked }))}
                        className="accent-amber-400"
                      />
                      <span>Bidirectional Scan</span>
                    </label>
                    <label className="flex items-center gap-2 bg-[#0b101d] border border-white/10 rounded-lg px-3 py-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.skipWhitespace}
                        onChange={(e) => setSettings((s) => ({ ...s, skipWhitespace: e.target.checked }))}
                        className="accent-amber-400"
                      />
                      <span>Skip Whitespace</span>
                    </label>
                  </div>
                </section>

                <section className="space-y-3 pt-3 border-t border-white/10">
                  <h2 className="text-xs font-semibold text-slate-200">3D Relief &amp; Lithophane STL Geometry</h2>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Base Plate Thickness</span>
                      <span className="font-mono text-emerald-300 tabular-nums">{settings.stlBaseMm} mm</span>
                    </div>
                    <input
                      type="range"
                      min={0.6}
                      max={5.0}
                      step={0.2}
                      value={settings.stlBaseMm}
                      onChange={(e) => setSettings((s) => ({ ...s, stlBaseMm: Number(e.target.value) }))}
                      className="w-full accent-emerald-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Max Carved Relief Height</span>
                      <span className="font-mono text-emerald-300 tabular-nums">{settings.stlReliefMm} mm</span>
                    </div>
                    <input
                      type="range"
                      min={1.0}
                      max={10.0}
                      step={0.2}
                      value={settings.stlReliefMm}
                      onChange={(e) => setSettings((s) => ({ ...s, stlReliefMm: Number(e.target.value) }))}
                      className="w-full accent-emerald-400"
                    />
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EngravingImageStudio;
