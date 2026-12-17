import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Upload,
  Download,
  Copy,
  Check,
  Eye,
  EyeOff,
  Sliders,
  Layers,
  Code2,
  SplitSquareHorizontal,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Loader2,
  ArrowLeft,
  Grid3X3,
  FileCode2,
  Image as ImageIcon,
  AlertCircle,
  Terminal,
  Trash2,
  Minimize2,
} from 'lucide-react';
import {
  CanvasPaddingMode,
  DOMAIN_PRESETS,
  PreprocessedRasterResult,
  SAMPLE_ASSETS,
  SampleAssetId,
  SvgLayerInfo,
  SvgPreprocessingOptions,
  VectorDomainMode,
  VectorizerConfig,
  computeSvgStats,
  convertSvgToReactTsx,
  extractSvgLayers,
  generateSampleRasterDataUrl,
  optimizeSvgMarkup,
  preprocessRasterForSvg,
  rasterizeSvgToPngDownload,
  recolorSvgLayer,
  sanitizeAndEnsureSvg,
  toggleSvgLayerVisibility,
  traceRasterToSvgDeterministic,
} from '../utils/vectorSvgEngine';

interface UnlimitedSvgStudioProps {
  onBack?: () => void;
}

type ViewportTab = 'split' | 'vector' | 'preprocessed' | 'code' | 'pipeline';
type BackdropMode = 'checker' | 'white' | 'slate';

interface BatchQueueItem {
  id: string;
  name: string;
  sourceUrl: string;
  status: 'queued' | 'processing' | 'done' | 'error';
  svgCode?: string;
  byteSize?: number;
  error?: string;
}

export const UnlimitedSvgStudio: React.FC<UnlimitedSvgStudioProps> = ({ onBack }) => {
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [sourceName, setSourceName] = useState<string>('studio-loft-floorplan');
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);

  const [prepOptions, setPrepOptions] = useState<SvgPreprocessingOptions>({
    targetResolution: 2048,
    alphaToWhite: true,
    paddingMode: 'neutral_gray',
    showTokenGrid: false,
  });

  const [config, setConfig] = useState<VectorizerConfig>({
    engine: 'deterministic_local',
    domain: 'cad_technical',
    temperature: 0.1,
    paletteColors: 6,
    curveSmoothing: 0.15,
    rdpTolerance: 1.0,
    edgeStrokeThreshold: 45,
    decimalPrecision: 1,
    maxTokensBudget: 12288,
    customInstruction: '',
  });

  const [preprocessed, setPreprocessed] = useState<PreprocessedRasterResult | null>(null);
  const [rawSvgCode, setRawSvgCode] = useState<string>('');
  const [svgCode, setSvgCode] = useState<string>('');
  const [isMinified, setIsMinified] = useState<boolean>(false);

  const [viewportTab, setViewportTab] = useState<ViewportTab>('split');
  const [backdropMode, setBackdropMode] = useState<BackdropMode>('white');
  const [splitPct, setSplitPct] = useState<number>(50);
  const [zoomPct, setZoomPct] = useState<number>(100);

  const [isTracing, setIsTracing] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Batch raster-to-SVG queue
  const [batchQueue, setBatchQueue] = useState<BatchQueueItem[]>([]);
  const [isBatchRunning, setIsBatchRunning] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const batchInputRef = useRef<HTMLInputElement>(null);

  const flashNotice = useCallback((msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 2600);
  }, []);

  const copyText = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setErrorMsg('Clipboard copy blocked by browser permissions.');
    }
  }, []);

  // Load default procedural CAD floorplan sample immediately
  useEffect(() => {
    const initial = generateSampleRasterDataUrl('cad_floorplan');
    if (initial) {
      setSourceUrl(initial);
      setSourceName('studio-loft-floorplan');
    }
  }, []);

  // Decode source image URL
  useEffect(() => {
    if (!sourceUrl) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) {
        setErrorMsg(null);
        setSourceImg(img);
      }
    };
    img.onerror = () => {
      if (!cancelled) setErrorMsg('Failed to decode selected raster image.');
    };
    img.src = sourceUrl;
    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  // Run 2048px normalization & alpha-to-white preprocessing whenever image or prep options update
  useEffect(() => {
    if (!sourceImg) return;
    const prep = preprocessRasterForSvg(sourceImg, prepOptions);
    setPreprocessed(prep);
  }, [sourceImg, prepOptions]);

  // Run deterministic vectorizer automatically when deterministic mode is active and preprocessed image updates
  useEffect(() => {
    if (!preprocessed?.dataUrl || config.engine !== 'deterministic_local') return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        setIsTracing(true);
        const traced = await traceRasterToSvgDeterministic(
          preprocessed.dataUrl,
          config,
          prepOptions.targetResolution
        );
        if (!cancelled) {
          setRawSvgCode(traced);
          const optimized = optimizeSvgMarkup(traced, {
            decimals: config.decimalPrecision,
            minify: isMinified,
            stripComments: true,
          });
          setSvgCode(optimized);
        }
      } catch (err: any) {
        if (!cancelled) setErrorMsg(err?.message || 'Vectorization failed.');
      } finally {
        if (!cancelled) setIsTracing(false);
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [preprocessed?.dataUrl, config, prepOptions.targetResolution, isMinified]);

  const handleRunTrace = async () => {
    if (!preprocessed?.dataUrl) return;
    setErrorMsg(null);
    setIsTracing(true);

    try {
      if (config.engine === 'deterministic_local') {
        const traced = await traceRasterToSvgDeterministic(
          preprocessed.dataUrl,
          config,
          prepOptions.targetResolution
        );
        setRawSvgCode(traced);
        setSvgCode(
          optimizeSvgMarkup(traced, {
            decimals: config.decimalPrecision,
            minify: isMinified,
            stripComments: true,
          })
        );
        flashNotice('Deterministic vector trace rebuilt');
      } else {
        const res = await fetch('/api/svg/trace', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: preprocessed.dataUrl,
            domain: config.domain,
            temperature: config.temperature,
            targetViewBox: `0 0 ${preprocessed.width} ${preprocessed.height}`,
            decimalPrecision: config.decimalPrecision,
            customInstruction: config.customInstruction,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Multimodal neural trace failed.');
        }
        const cleaned = sanitizeAndEnsureSvg(data.svgCode);
        setRawSvgCode(cleaned);
        setSvgCode(
          optimizeSvgMarkup(cleaned, {
            decimals: config.decimalPrecision,
            minify: isMinified,
            stripComments: true,
          })
        );
        flashNotice('Multimodal SVG reconstruction completed');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to complete vector trace.');
    } finally {
      setIsTracing(false);
    }
  };

  const handleSelectSample = (sampleId: SampleAssetId) => {
    const spec = SAMPLE_ASSETS.find((s) => s.id === sampleId);
    const domainSpec = DOMAIN_PRESETS.find((d) => d.id === spec?.domain);
    const url = generateSampleRasterDataUrl(sampleId);
    if (url) {
      setSourceUrl(url);
      setSourceName(sampleId.replace(/_/g, '-'));
      if (domainSpec) {
        setConfig((prev) => ({
          ...prev,
          domain: domainSpec.id,
          temperature: domainSpec.recommendedTemp,
          paletteColors: domainSpec.paletteColors,
          rdpTolerance: domainSpec.rdpTolerance,
          curveSmoothing: domainSpec.curveSmoothing,
        }));
      }
      flashNotice(`Loaded ${spec?.title || sampleId}`);
    }
  };

  const handleDomainPresetSelect = (domainId: VectorDomainMode) => {
    const preset = DOMAIN_PRESETS.find((d) => d.id === domainId);
    if (!preset) return;
    setConfig((prev) => ({
      ...prev,
      domain: preset.id,
      temperature: preset.recommendedTemp,
      paletteColors: preset.paletteColors,
      rdpTolerance: preset.rdpTolerance,
      curveSmoothing: preset.curveSmoothing,
    }));
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceUrl(reader.result);
        setSourceName(file.name.replace(/\.[^.]+$/, ''));
        flashNotice(`Loaded ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddBatchFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setBatchQueue((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: file.name,
              sourceUrl: reader.result as string,
              status: 'queued',
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleRunBatchVectorize = async () => {
    if (batchQueue.length === 0 || isBatchRunning) return;
    setIsBatchRunning(true);

    for (const item of batchQueue) {
      if (item.status === 'done') continue;
      setBatchQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'processing', error: undefined } : q))
      );
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('Decode error'));
          img.src = item.sourceUrl;
        });
        const prep = preprocessRasterForSvg(img, prepOptions);
        const svg = await traceRasterToSvgDeterministic(
          prep.dataUrl,
          config,
          prepOptions.targetResolution
        );
        const opt = optimizeSvgMarkup(svg, {
          decimals: config.decimalPrecision,
          minify: isMinified,
          stripComments: true,
        });
        setBatchQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'done',
                  svgCode: opt,
                  byteSize: new TextEncoder().encode(opt).length,
                }
              : q
          )
        );
      } catch (err: any) {
        setBatchQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'error', error: err?.message || 'Batch trace failed' }
              : q
          )
        );
      }
    }

    setIsBatchRunning(false);
    flashNotice('Batch SVG pipeline complete');
  };

  const layers: SvgLayerInfo[] = useMemo(() => extractSvgLayers(svgCode), [svgCode]);
  const stats = useMemo(() => computeSvgStats(rawSvgCode, svgCode), [rawSvgCode, svgCode]);

  const svgPreviewDataUrl = useMemo(() => {
    if (!svgCode) return '';
    try {
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCode)}`;
    } catch {
      return '';
    }
  }, [svgCode]);

  const handleDownloadSvg = () => {
    if (!svgCode) return;
    const blob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sourceName || 'vector-artwork'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    flashNotice('Exported editable .SVG file');
  };

  const handleDownloadReactTsx = () => {
    if (!svgCode) return;
    const cleanComponent =
      (sourceName || 'VectorArtwork')
        .replace(/[^a-zA-Z0-9]+/g, ' ')
        .trim()
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join('') || 'VectorArtwork';
    const tsx = convertSvgToReactTsx(svgCode, cleanComponent);
    const blob = new Blob([tsx], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cleanComponent}.tsx`;
    a.click();
    URL.revokeObjectURL(url);
    flashNotice(`Exported ${cleanComponent}.tsx component`);
  };

  const handleDownloadHighResPng = async (dim: 1024 | 2048 | 4096) => {
    if (!svgCode) return;
    try {
      await rasterizeSvgToPngDownload(svgCode, dim, `${sourceName || 'vector'}-${dim}px.png`);
      flashNotice(`Exported ${dim}×${dim} PNG render`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'PNG export failed.');
    }
  };

  const handleToggleMinify = () => {
    const nextMin = !isMinified;
    setIsMinified(nextMin);
    if (rawSvgCode) {
      setSvgCode(
        optimizeSvgMarkup(rawSvgCode, {
          decimals: config.decimalPrecision,
          minify: nextMin,
          stripComments: true,
        })
      );
    }
  };

  const backdropStyle =
    backdropMode === 'white'
      ? 'bg-white'
      : backdropMode === 'slate'
      ? 'bg-[#111827]'
      : 'bg-[length:20px_20px] bg-[linear-gradient(45deg,#1e293b_25%,transparent_25%),linear-gradient(-45deg,#1e293b_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#1e293b_75%),linear-gradient(-45deg,transparent_75%,#1e293b_75%)] bg-[#0f172a] bg-[position:0_0,0_10px,10px_-10px,-10px_0]';

  const pythonServingSnippet = `from transformers import AutoProcessor, AutoModel\n# Preprocessed ${prepOptions.targetResolution}x${prepOptions.targetResolution} canvas (${prepOptions.paddingMode})\nprompt = "<image> SVG:"\n# Temperature: ${config.temperature.toFixed(2)} (${config.domain})\n# Max long-horizon tokens: ${config.maxTokensBudget}`;

  return (
    <div className="min-h-screen bg-[#070a14] text-slate-100 flex flex-col font-sans">
      {/* Top Studio Header Bar (3-Zone Contract) */}
      <header className="w-full bg-[#0b0f1d] border-b border-white/10 px-6 py-3.5 flex items-center justify-between gap-8 shrink-0">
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
            TrueArtAvatar VectorSVG
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-400">
          {(
            [
              { id: 'split', label: 'Split Inspector' },
              { id: 'vector', label: 'Vector Canvas' },
              { id: 'preprocessed', label: 'Encoder Prep' },
              { id: 'code', label: 'SVG Source' },
              { id: 'pipeline', label: 'Batch Queue' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setViewportTab(item.id)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                viewportTab === item.id
                  ? 'text-white border-indigo-500 font-semibold'
                  : 'border-transparent hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleRunTrace}
            disabled={isTracing || !preprocessed}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition"
          >
            {isTracing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{isTracing ? 'Tracing SVG...' : 'Trace to SVG'}</span>
          </button>
        </div>
      </header>

      {/* Main 3-Column Studio Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 max-w-[1640px] w-full mx-auto">
        {/* Left Rail: Input Prep, Domain Profile & Vectorizer Controls (3 cols) */}
        <aside className="lg:col-span-3 space-y-5">
          {/* Source Image & Sample Bench */}
          <section className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-white">Raster Input</h2>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
              >
                <Upload className="w-3 h-3 text-indigo-400" />
                <span>Upload Raster</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadImage}
                className="hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SAMPLE_ASSETS.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => handleSelectSample(sample.id)}
                  className={`p-2 rounded-lg border text-left transition ${
                    sourceName === sample.id.replace(/_/g, '-')
                      ? 'bg-indigo-600/20 border-indigo-500/60 text-white'
                      : 'bg-[#070a14] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="text-xs font-medium truncate">{sample.title}</div>
                  <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                    {sample.dimensions}
                  </div>
                </button>
              ))}
            </div>

            {preprocessed && (
              <div className="pt-2 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between font-mono tabular-nums">
                <span>
                  Src {preprocessed.sourceWidth}×{preprocessed.sourceHeight}
                </span>
                <span>{preprocessed.hadTransparency ? 'Alpha Flattened' : 'Opaque RGB'}</span>
              </div>
            )}
          </section>

          {/* 2048px Global Encoder Preprocessing */}
          <section className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-3">
            <h2 className="text-xs font-semibold text-white">Global Encoder Prep</h2>

            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-400 block">Canvas Normalization Size</label>
              <div className="grid grid-cols-3 gap-1 bg-[#070a14] p-1 rounded-lg border border-white/10">
                {([512, 1024, 2048] as const).map((res) => (
                  <button
                    key={res}
                    onClick={() => setPrepOptions((p) => ({ ...p, targetResolution: res }))}
                    className={`py-1.5 rounded-md text-xs font-mono tabular-nums transition whitespace-nowrap shrink-0 ${
                      prepOptions.targetResolution === res
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {res}px
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-400 block">Padding Fill Mode</label>
              <select
                value={prepOptions.paddingMode}
                onChange={(e) =>
                  setPrepOptions((p) => ({
                    ...p,
                    paddingMode: e.target.value as CanvasPaddingMode,
                  }))
                }
                className="w-full bg-[#070a14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="neutral_gray">Centered Gray Canvas (#808080)</option>
                <option value="pure_white">Centered White Canvas (#FFFFFF)</option>
                <option value="tight_fit">Tight Aspect Fit (Unpadded)</option>
              </select>
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                <span>Alpha-to-White Flatten</span>
                <input
                  type="checkbox"
                  checked={prepOptions.alphaToWhite}
                  onChange={(e) =>
                    setPrepOptions((p) => ({ ...p, alphaToWhite: e.target.checked }))
                  }
                  className="accent-indigo-500"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                <span>32×32 (1024-Token) Grid</span>
                <input
                  type="checkbox"
                  checked={prepOptions.showTokenGrid}
                  onChange={(e) =>
                    setPrepOptions((p) => ({ ...p, showTokenGrid: e.target.checked }))
                  }
                  className="accent-indigo-500"
                />
              </label>
            </div>
          </section>

          {/* Engine, Domain & Sampling Controls */}
          <section className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-3.5">
            <h2 className="text-xs font-semibold text-white">Trace Engine &amp; Sampling</h2>

            <div className="grid grid-cols-2 gap-1 bg-[#070a14] p-1 rounded-lg border border-white/10">
              <button
                onClick={() => setConfig((c) => ({ ...c, engine: 'deterministic_local' }))}
                className={`py-1.5 px-2 rounded-md text-xs font-medium transition whitespace-nowrap shrink-0 ${
                  config.engine === 'deterministic_local'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Local Tracer
              </button>
              <button
                onClick={() => setConfig((c) => ({ ...c, engine: 'neural_multimodal' }))}
                className={`py-1.5 px-2 rounded-md text-xs font-medium transition whitespace-nowrap shrink-0 ${
                  config.engine === 'neural_multimodal'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Neural Trace
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-400 block">SVG-Anything Domain Preset</label>
              <select
                value={config.domain}
                onChange={(e) => handleDomainPresetSelect(e.target.value as VectorDomainMode)}
                className="w-full bg-[#070a14] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                {DOMAIN_PRESETS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Temperature (Precision ↔ Creative)</span>
                <span className="font-mono tabular-nums text-indigo-300">
                  {config.temperature.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.05}
                value={config.temperature}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, temperature: parseFloat(e.target.value) }))
                }
                className="w-full accent-indigo-500"
              />
            </div>

            {config.engine === 'deterministic_local' ? (
              <>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Palette Color Layers</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {config.paletteColors}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={20}
                    step={1}
                    value={config.paletteColors}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, paletteColors: parseInt(e.target.value, 10) }))
                    }
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Cubic Bézier Smoothing</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {Math.round(config.curveSmoothing * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={config.curveSmoothing}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, curveSmoothing: parseFloat(e.target.value) }))
                    }
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">RDP Polyline Tolerance</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {config.rdpTolerance.toFixed(1)}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={5}
                    step={0.25}
                    value={config.rdpTolerance}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, rdpTolerance: parseFloat(e.target.value) }))
                    }
                    className="w-full accent-indigo-500"
                  />
                </div>

                {(config.domain === 'cad_technical' || config.domain === 'diagram_flowchart') && (
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">CAD Edge Stroke Sensitivity</span>
                      <span className="font-mono tabular-nums text-slate-200">
                        {config.edgeStrokeThreshold}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={110}
                      step={5}
                      value={config.edgeStrokeThreshold}
                      onChange={(e) =>
                        setConfig((c) => ({
                          ...c,
                          edgeStrokeThreshold: parseInt(e.target.value, 10),
                        }))
                      }
                      className="w-full accent-indigo-500"
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-1.5">
                <label className="text-[11px] text-slate-400 block">
                  Multimodal Prompt Constraint (&lt;image&gt; SVG:)
                </label>
                <textarea
                  rows={3}
                  value={config.customInstruction}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, customInstruction: e.target.value }))
                  }
                  placeholder="Optional structural hint, e.g. preserve thin blueprint callouts and group icons separately..."
                  className="w-full bg-[#070a14] border border-white/10 rounded-lg p-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-y"
                />
              </div>
            )}

            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400">Coord Decimals</span>
              <div className="flex items-center gap-1">
                {([0, 1, 2, 3] as const).map((dec) => (
                  <button
                    key={dec}
                    onClick={() => setConfig((c) => ({ ...c, decimalPrecision: dec }))}
                    className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums transition ${
                      config.decimalPrecision === dec
                        ? 'bg-indigo-600 text-white'
                        : 'bg-[#070a14] text-slate-400 hover:text-white'
                    }`}
                  >
                    .{dec}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </aside>

        {/* Center Interactive Viewport (6 cols) */}
        <main className="lg:col-span-6 flex flex-col gap-4 min-w-0">
          {/* Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#0b0f1d] border border-white/10 rounded-xl px-3.5 py-2.5">
              <div className="text-[11px] text-slate-400">Vector Primitives</div>
              <div className="text-base font-bold text-white font-mono tabular-nums mt-0.5">
                {stats.primitiveCount}
              </div>
            </div>
            <div className="bg-[#0b0f1d] border border-white/10 rounded-xl px-3.5 py-2.5">
              <div className="text-[11px] text-slate-400">Semantic Groups</div>
              <div className="text-base font-bold text-white font-mono tabular-nums mt-0.5">
                {stats.groupCount}
              </div>
            </div>
            <div className="bg-[#0b0f1d] border border-white/10 rounded-xl px-3.5 py-2.5">
              <div className="text-[11px] text-slate-400">Payload Size</div>
              <div className="text-base font-bold text-white font-mono tabular-nums mt-0.5">
                {(stats.optimizedBytes / 1024).toFixed(1)} KB
              </div>
            </div>
            <div className="bg-[#0b0f1d] border border-white/10 rounded-xl px-3.5 py-2.5">
              <div className="text-[11px] text-slate-400">Est. Context Tokens</div>
              <div className="text-base font-bold text-indigo-300 font-mono tabular-nums mt-0.5">
                {stats.estimatedTokens.toLocaleString()}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-rose-950/50 border border-rose-500/40 rounded-xl px-4 py-2.5 text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {statusNotice && (
            <div className="bg-emerald-950/50 border border-emerald-500/40 rounded-xl px-4 py-2 text-xs text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{statusNotice}</span>
            </div>
          )}

          {/* Main Viewport Card */}
          <div className="bg-[#0b0f1d] border border-white/10 rounded-xl overflow-hidden flex flex-col flex-1 min-h-[540px]">
            {/* Viewport Toolbar */}
            <div className="px-4 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#090d1a]">
              <div className="flex items-center gap-1 bg-[#070a14] p-1 rounded-lg border border-white/10 overflow-x-auto">
                {(
                  [
                    { id: 'split', label: 'Split Compare', icon: SplitSquareHorizontal },
                    { id: 'vector', label: 'Vector SVG', icon: ImageIcon },
                    { id: 'preprocessed', label: '2048² Prep', icon: Grid3X3 },
                    { id: 'code', label: 'XML Source', icon: Code2 },
                    { id: 'pipeline', label: 'Batch & Spec', icon: Terminal },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setViewportTab(t.id)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                        viewportTab === t.id
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {(viewportTab === 'split' || viewportTab === 'vector' || viewportTab === 'preprocessed') && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-[#070a14] p-1 rounded-lg border border-white/10">
                    {(
                      [
                        { id: 'white', label: 'Light' },
                        { id: 'checker', label: 'Alpha' },
                        { id: 'slate', label: 'Dark' },
                      ] as const
                    ).map((b) => (
                      <button
                        key={b.id}
                        onClick={() => setBackdropMode(b.id)}
                        className={`px-2 py-1 rounded text-[11px] transition whitespace-nowrap shrink-0 ${
                          backdropMode === b.id
                            ? 'bg-white/15 text-white font-semibold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 bg-[#070a14] px-2 py-1 rounded-lg border border-white/10">
                    <button
                      onClick={() => setZoomPct((z) => Math.max(50, z - 50))}
                      className="text-slate-400 hover:text-white p-0.5"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-mono tabular-nums text-slate-200 w-10 text-center">
                      {zoomPct}%
                    </span>
                    <button
                      onClick={() => setZoomPct((z) => Math.min(800, z + 50))}
                      className="text-slate-400 hover:text-white p-0.5"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    {zoomPct !== 100 && (
                      <button
                        onClick={() => setZoomPct(100)}
                        className="text-slate-400 hover:text-white p-0.5 ml-0.5"
                        title="Reset Zoom"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Viewport Stage */}
            <div className="flex-1 flex flex-col min-h-0">
              {viewportTab === 'split' && (
                <div className="flex-1 flex flex-col p-4 gap-3">
                  <div
                    className={`relative w-full aspect-square max-h-[520px] mx-auto rounded-lg overflow-hidden border border-white/10 ${backdropStyle}`}
                  >
                    <div
                      className="w-full h-full flex items-center justify-center overflow-auto"
                    >
                      <div
                        className="relative w-full h-full flex items-center justify-center transition-transform duration-150"
                        style={{ transform: `scale(${zoomPct / 100})` }}
                      >
                        {/* Base Layer: Vector SVG Render */}
                        {svgPreviewDataUrl && (
                          <img
                            src={svgPreviewDataUrl}
                            alt="Vector SVG Output"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain select-none"
                          />
                        )}

                        {/* Top Clipped Layer: Raster Input */}
                        {preprocessed?.dataUrl && (
                          <div
                            className="absolute inset-0 overflow-hidden pointer-events-none"
                            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                          >
                            <img
                              src={preprocessed.dataUrl}
                              alt="Preprocessed Raster Input"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain select-none"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Split Divider Line */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-indigo-500 pointer-events-none"
                      style={{ left: `${splitPct}%` }}
                    />

                    <div className="absolute top-2.5 left-2.5 px-2 py-1 rounded bg-slate-950/80 text-[11px] font-mono text-slate-200 pointer-events-none">
                      Raster Input
                    </div>
                    <div className="absolute top-2.5 right-2.5 px-2 py-1 rounded bg-slate-950/80 text-[11px] font-mono text-indigo-300 pointer-events-none">
                      Scalable Vector SVG
                    </div>
                  </div>

                  <div className="flex items-center gap-3 max-w-md w-full mx-auto">
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">Split Position</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={splitPct}
                      onChange={(e) => setSplitPct(Number(e.target.value))}
                      className="flex-1 accent-indigo-500"
                    />
                    <span className="text-[11px] font-mono tabular-nums text-slate-300 w-9 text-right">
                      {splitPct}%
                    </span>
                  </div>
                </div>
              )}

              {viewportTab === 'vector' && (
                <div className="flex-1 p-4 flex items-center justify-center">
                  <div
                    className={`relative w-full aspect-square max-h-[540px] mx-auto rounded-lg overflow-auto border border-white/10 flex items-center justify-center ${backdropStyle}`}
                  >
                    {svgPreviewDataUrl ? (
                      <img
                        src={svgPreviewDataUrl}
                        alt="Rendered Vector SVG"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain transition-transform duration-150"
                        style={{ transform: `scale(${zoomPct / 100})` }}
                      />
                    ) : (
                      <span className="text-xs text-slate-400">Run Trace to generate SVG geometry.</span>
                    )}
                  </div>
                </div>
              )}

              {viewportTab === 'preprocessed' && (
                <div className="flex-1 p-4 flex flex-col gap-3">
                  <div
                    className={`relative w-full aspect-square max-h-[500px] mx-auto rounded-lg overflow-hidden border border-white/10 flex items-center justify-center ${backdropStyle}`}
                  >
                    {preprocessed?.dataUrl && (
                      <img
                        src={preprocessed.dataUrl}
                        alt="Normalized Encoder Canvas"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain transition-transform duration-150"
                        style={{ transform: `scale(${zoomPct / 100})` }}
                      />
                    )}

                    {/* Optional 32x32 (1024-token) DeepEncoder spatial overlay */}
                    {prepOptions.showTokenGrid && (
                      <div
                        className="absolute inset-0 pointer-events-none opacity-45"
                        style={{
                          backgroundImage:
                            'linear-gradient(to right, rgba(99,102,241,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.5) 1px, transparent 1px)',
                          backgroundSize: '3.125% 3.125%',
                        }}
                      />
                    )}
                  </div>
                  <div className="text-xs text-slate-400 text-center font-mono tabular-nums">
                    Normalized Canvas: {preprocessed?.width || 2048}×{preprocessed?.height || 2048} ·
                    32×32 Global Grid (1,024 Vision Tokens) · Background {preprocessed?.canvasBgHex}
                  </div>
                </div>
              )}

              {viewportTab === 'code' && (
                <div className="flex-1 flex flex-col p-4 gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-slate-400 font-mono tabular-nums">
                      viewBox="{stats.viewBox}" · {(stats.optimizedBytes / 1024).toFixed(2)} KB
                      {stats.reductionPct > 0 ? ` (-${stats.reductionPct}%)` : ''}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleToggleMinify}
                        className={`px-2.5 py-1 rounded-md border text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                          isMinified
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        <Minimize2 className="w-3.5 h-3.5" />
                        <span>{isMinified ? 'Minified' : 'Minify XML'}</span>
                      </button>
                      <button
                        onClick={() => copyText('svg', svgCode)}
                        className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
                      >
                        {copiedKey === 'svg' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Copy SVG</span>
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={svgCode}
                    onChange={(e) => setSvgCode(e.target.value)}
                    spellCheck={false}
                    className="flex-1 min-h-[440px] w-full bg-[#060912] border border-white/10 rounded-lg p-3 font-mono text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>
              )}

              {viewportTab === 'pipeline' && (
                <div className="flex-1 p-5 space-y-5 overflow-y-auto">
                  {/* Batch Raster-to-SVG Queue */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-white">Batch Raster-to-SVG Pipeline</h3>
                        <p className="text-xs text-slate-400">
                          Queue multiple raster assets for 2048px preprocessing and layered SVG export
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => batchInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 whitespace-nowrap shrink-0"
                        >
                          Add Files
                        </button>
                        <button
                          onClick={handleRunBatchVectorize}
                          disabled={batchQueue.length === 0 || isBatchRunning}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                        >
                          {isBatchRunning ? 'Processing...' : 'Run Batch Trace'}
                        </button>
                        <input
                          ref={batchInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleAddBatchFiles}
                          className="hidden"
                        />
                      </div>
                    </div>

                    {batchQueue.length === 0 ? (
                      <div className="border border-dashed border-white/15 rounded-xl p-6 text-center text-xs text-slate-400">
                        No raster files queued. Click "Add Files" to process PNG, JPG, or WebP batches into layered SVG files.
                      </div>
                    ) : (
                      <div className="divide-y divide-white/10 border border-white/10 rounded-xl overflow-hidden bg-[#070a14]">
                        {batchQueue.map((item) => (
                          <div
                            key={item.id}
                            className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-medium text-white truncate">{item.name}</div>
                              <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                                {item.status === 'done' && item.byteSize
                                  ? `Ready · ${(item.byteSize / 1024).toFixed(1)} KB SVG`
                                  : item.status === 'error'
                                  ? item.error
                                  : `Status: ${item.status}`}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {item.svgCode && (
                                <>
                                  <button
                                    onClick={() => {
                                      setSourceUrl(item.sourceUrl);
                                      setSourceName(item.name.replace(/\.[^.]+$/, ''));
                                      setRawSvgCode(item.svgCode!);
                                      setSvgCode(item.svgCode!);
                                      setViewportTab('split');
                                    }}
                                    className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-indigo-300"
                                  >
                                    Inspect
                                  </button>
                                  <button
                                    onClick={() => {
                                      const blob = new Blob([item.svgCode!], {
                                        type: 'image/svg+xml;charset=utf-8',
                                      });
                                      const u = URL.createObjectURL(blob);
                                      const a = document.createElement('a');
                                      a.href = u;
                                      a.download = `${item.name.replace(/\.[^.]+$/, '')}.svg`;
                                      a.click();
                                      URL.revokeObjectURL(u);
                                    }}
                                    className="px-2.5 py-1 rounded bg-indigo-600 text-white"
                                  >
                                    Save .SVG
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() =>
                                  setBatchQueue((prev) => prev.filter((q) => q.id !== item.id))
                                }
                                className="text-slate-500 hover:text-rose-400 p-1"
                                title="Remove from queue"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Inference & Prompt Protocol Spec */}
                  <div className="space-y-2 pt-3 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-white">
                        Normalized Serving Configuration Spec
                      </h3>
                      <button
                        onClick={() => copyText('spec', pythonServingSnippet)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                      >
                        {copiedKey === 'spec' ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Copy Spec</span>
                      </button>
                    </div>
                    <pre className="bg-[#060912] border border-white/10 rounded-lg p-3 text-xs font-mono text-slate-300 overflow-x-auto">
                      {pythonServingSnippet}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Right Panel: Semantic Layer Inspector & Multi-Format Exports (3 cols) */}
        <aside className="lg:col-span-3 space-y-5">
          {/* Layer Tree Inspector */}
          <section className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <h2 className="text-xs font-semibold text-white">Semantic Vector Layers</h2>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-slate-400">
                {layers.length} groups
              </span>
            </div>

            {layers.length === 0 ? (
              <div className="text-xs text-slate-400 py-4 text-center">
                No &lt;g&gt; layer groups detected in current SVG markup.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
                {layers.map((layer) => (
                  <div
                    key={layer.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#070a14] border border-white/10"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="color"
                        value={
                          /^#[0-9a-fA-F]{6}$/.test(layer.primaryColor)
                            ? layer.primaryColor
                            : '#4f46e5'
                        }
                        onChange={(e) =>
                          setSvgCode((prev) => recolorSvgLayer(prev, layer.id, e.target.value))
                        }
                        title="Recolor layer fills or strokes"
                        className="w-5 h-5 rounded cursor-pointer bg-transparent border-0 p-0 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-200 truncate">
                          {layer.label}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                          {layer.elementCount} nodes · {layer.primaryColor}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        setSvgCode((prev) => toggleSvgLayerVisibility(prev, layer.id))
                      }
                      className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white shrink-0"
                      title={layer.visible ? 'Hide layer' : 'Show layer'}
                    >
                      {layer.visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-600" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Export Suite */}
          <section className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-3">
            <h2 className="text-xs font-semibold text-white">Export Vector &amp; Assets</h2>

            <div className="space-y-2">
              <button
                onClick={handleDownloadSvg}
                disabled={!svgCode}
                className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <Download className="w-4 h-4" />
                <span>Download Editable .SVG</span>
              </button>

              <button
                onClick={handleDownloadReactTsx}
                disabled={!svgCode}
                className="w-full py-2 px-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-medium flex items-center justify-center gap-2 transition"
              >
                <FileCode2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Export React .TSX Component</span>
              </button>

              <button
                onClick={() => copyText('export-svg', svgCode)}
                disabled={!svgCode}
                className="w-full py-2 px-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-medium flex items-center justify-center gap-2 transition"
              >
                {copiedKey === 'export-svg' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-indigo-400" />
                )}
                <span>{copiedKey === 'export-svg' ? 'SVG XML Copied' : 'Copy SVG XML'}</span>
              </button>
            </div>

            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="text-[11px] text-slate-400">High-Resolution Rasterize</div>
              <div className="grid grid-cols-3 gap-1.5">
                {([1024, 2048, 4096] as const).map((dim) => (
                  <button
                    key={dim}
                    onClick={() => handleDownloadHighResPng(dim)}
                    disabled={!svgCode}
                    className="py-1.5 rounded-md bg-[#070a14] hover:bg-white/10 border border-white/10 text-xs font-mono tabular-nums text-slate-200 transition"
                  >
                    {dim}px
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Active Domain Summary */}
          <section className="bg-[#0b0f1d] border border-white/10 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              <span>Active Profile Guidance</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {DOMAIN_PRESETS.find((d) => d.id === config.domain)?.summary}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default UnlimitedSvgStudio;
