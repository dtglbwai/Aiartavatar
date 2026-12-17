import React, { useState, useRef } from 'react';
import {
  Camera,
  Sparkles,
  Wand2,
  Download,
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2,
  Upload,
  Sliders,
  Layers,
  ScanEye,
  Trash2,
  Copy,
  Check,
  UserCheck,
  Package,
  ArrowLeft,
  Grid,
  SplitSquareHorizontal,
  Aperture,
  Eye,
  GitCompare,
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { ImageAspectRatio } from '../types';
import { OpticalCameraSimulator, SimulatedCapturePayload } from './OpticalCameraSimulator';
import { CameraOpticsState } from './depth_of_field/types';
import { PRESET_SETUPS, calculateDOF } from './depth_of_field/opticsCalculations';
import { DOFControls } from './depth_of_field/DOFControls';
import { DOFMetricsPanel } from './depth_of_field/DOFMetricsPanel';
import { DOFVisualScene } from './depth_of_field/DOFVisualScene';
import { DOFComparator } from './depth_of_field/DOFComparator';

import presetExecHeadshotImg from '../src/assets/images/preset_exec_headshot_1796704955001.jpg';
import presetEditorialMinimalImg from '../src/assets/images/preset_editorial_minimal_1796704954190.jpg';
import presetNeonCyberImg from '../src/assets/images/preset_neon_cyber_1796704955268.jpg';
import presetCinematicFilmImg from '../src/assets/images/preset_cinematic_film_1796704954955.jpg';
import presetCoastalLifestyleImg from '../src/assets/images/preset_coastal_lifestyle_1796704956379.jpg';
import presetProductTravertineImg from '../src/assets/images/preset_product_travertine_1796704955956.jpg';

interface TrueArtPortraitPhotoStudioProps {
  onBack?: () => void;
  onNavigate?: (mode: any) => void;
}

type StudioWorkflowTab = 'portrait' | 'simulator' | 'optics' | 'product' | 'retouch' | 'batch';

interface StylePreset {
  id: string;
  name: string;
  category: 'corporate' | 'editorial' | 'cinematic' | 'product';
  description: string;
  label: string;
  prompt: string;
  previewUrl: string;
}

const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'exec_headshot',
    name: 'Executive Corporate Headshot',
    category: 'corporate',
    description: 'Crisp studio lighting, modern architectural glass bokeh, tailored business attire.',
    label: 'Executive',
    prompt:
      'Ultra-sharp corporate executive portrait headshot, natural softbox lighting, modern glass architectural office background with creamy bokeh, high-end editorial photography, natural skin texture, 85mm f/1.4',
    previewUrl: presetExecHeadshotImg,
  },
  {
    id: 'editorial_minimal',
    name: 'Editorial Studio Minimalist',
    category: 'editorial',
    description: 'Neutral seamless backdrop, sculptural key light, timeless magazine aesthetic.',
    label: 'Editorial',
    prompt:
      'Minimalist high-fashion studio portrait on warm slate seamless backdrop, sculpted three-point key lighting, authentic facial detail, magazine editorial composition, 50mm prime lens',
    previewUrl: presetEditorialMinimalImg,
  },
  {
    id: 'neon_cyber',
    name: 'Neon Night Street Portrait',
    category: 'cinematic',
    description: 'Dual-tone cyan & warm amber rim illumination with night cityscape bokeh.',
    label: 'Night',
    prompt:
      'Atmospheric futuristic portrait with dual cyan and warm amber rim light, sleek modern outerwear, rain-slicked metropolis bokeh at night, shallow depth of field',
    previewUrl: presetNeonCyberImg,
  },
  {
    id: 'cinematic_film',
    name: 'Cinematic Chiaroscuro Portrait',
    category: 'cinematic',
    description: 'Rich 35mm cinema grading, dramatic shadow contrast, expressive framing.',
    label: 'Cinema',
    prompt:
      'Cinematic film still portrait, dramatic chiaroscuro window lighting, subtle film grain, moody color grading, authentic human emotion, 35mm motion picture photography',
    previewUrl: presetCinematicFilmImg,
  },
  {
    id: 'coastal_lifestyle',
    name: 'Golden Hour Lifestyle Portrait',
    category: 'editorial',
    description: 'Warm sunlit outdoor terrace with natural coastal atmosphere and candid depth.',
    label: 'Lifestyle',
    prompt:
      'Sunlit golden hour lifestyle portrait on a bright Mediterranean stone terrace, warm natural lens glow, relaxed tailored linen styling, crisp editorial clarity',
    previewUrl: presetCoastalLifestyleImg,
  },
  {
    id: 'product_travertine',
    name: 'Travertine Podium Product Stage',
    category: 'product',
    description: 'Clean stone plinth, morning window shadow play, luxury commercial staging.',
    label: 'Commerce',
    prompt:
      'Commercial studio product photograph staged on a carved natural travertine stone pedestal, soft morning directional window shadows, minimalist neutral plaster backdrop, 105mm macro lens',
    previewUrl: presetProductTravertineImg,
  },
];

const PRODUCT_STAGES = [
  'Carved Travertine Stone Pedestal with Soft Morning Shadows',
  'Matte Obsidian Studio Plinth with Dramatic Rim Lighting',
  'Shallow Clear Water Ripple Surface with Sunlit Caustics',
  'Minimalist Warm Sand & Botanical Leaf Shadow Scene',
  'Brushed Architectural Aluminum Shelf with Cool Studio Key',
];

const WARDROBE_OPTIONS = [
  'Keep Subject Outfit',
  'Tailored Charcoal Executive Suit',
  'Minimalist Black Turtleneck',
  'Smart Casual Linen Blazer',
  'Modern Technical Outerwear',
  'Editorial Neutral Trench Coat',
];

const LIGHTING_OPTIONS = [
  'Studio Softbox Key & Fill',
  'Golden Hour Natural Sunlight',
  'Dual-Tone Neon Rim Light',
  'Dramatic Chiaroscuro Window',
  'Crisp Ring Beauty Illumination',
];

const LENS_OPTIONS = [
  '85mm f/1.4 Portrait Prime',
  '50mm f/1.8 Natural Standard',
  '35mm f/2.0 Environmental Frame',
  '105mm f/2.8 Commercial Macro',
  '24mm f/2.8 Wide Architectural',
  '135mm f/2.0 Compressed Telephoto',
];

interface GeneratedAsset {
  id: string;
  imageUrl: string;
  presetName: string;
  aspectRatio: ImageAspectRatio;
  promptUsed: string;
  lighting: string;
  lens: string;
  exifSummary?: string;
  timestamp: string;
  hasReference: boolean;
}

export const TrueArtPortraitPhotoStudio: React.FC<TrueArtPortraitPhotoStudioProps> = ({
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<StudioWorkflowTab>('portrait');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPreset, setSelectedPreset] = useState<StylePreset>(STYLE_PRESETS[0]);
  const [customPrompt, setCustomPrompt] = useState<string>(STYLE_PRESETS[0].prompt);
  const [wardrobe, setWardrobe] = useState<string>(WARDROBE_OPTIONS[1]);
  const [lightingMode, setLightingMode] = useState<string>(LIGHTING_OPTIONS[0]);
  const [lensMode, setLensMode] = useState<string>(LENS_OPTIONS[0]);
  const [syncedExifSpec, setSyncedExifSpec] = useState<string>('');
  const [productStage, setProductStage] = useState<string>(PRODUCT_STAGES[0]);
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>(ImageAspectRatio.THREE_TO_FOUR);
  const [identityLock, setIdentityLock] = useState<boolean>(true);
  const [detailStrength, setDetailStrength] = useState<number>(90);
  const [batchCount, setBatchCount] = useState<1 | 2 | 4>(1);

  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState<boolean>(false);
  const [isInspectingImage, setIsInspectingImage] = useState<boolean>(false);
  const [showCompare, setShowCompare] = useState<boolean>(false);
  const [comparePosition, setComparePosition] = useState<number>(50);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});

  // DOF Optical Ray State (integrated DOF Physics & Dual Comparator)
  const [opticsMode, setOpticsMode] = useState<'ray' | 'comparator'>('ray');
  const [optics, setOptics] = useState<CameraOpticsState>({
    sensorId: 'full_frame',
    focalLengthMm: 50,
    apertureFStop: 1.8,
    subjectDistanceM: 2.0,
    unit: 'metric',
    apertureBlades: 9,
    backgroundDistanceM: 10.0,
  });
  const dofCalculations = calculateDOF(optics);

  const [assets, setAssets] = useState<GeneratedAsset[]>([
    {
      id: 'seed-1',
      imageUrl: STYLE_PRESETS[0].previewUrl,
      presetName: STYLE_PRESETS[0].name,
      aspectRatio: ImageAspectRatio.THREE_TO_FOUR,
      promptUsed: STYLE_PRESETS[0].prompt,
      lighting: LIGHTING_OPTIONS[0],
      lens: LENS_OPTIONS[0],
      exifSummary: '85mm · f/1.4 · 1/250s · ISO 100 · 5500K',
      timestamp: 'Studio Sample',
      hasReference: false,
    },
    {
      id: 'seed-2',
      imageUrl: STYLE_PRESETS[3].previewUrl,
      presetName: STYLE_PRESETS[3].name,
      aspectRatio: ImageAspectRatio.THREE_TO_FOUR,
      promptUsed: STYLE_PRESETS[3].prompt,
      lighting: LIGHTING_OPTIONS[3],
      lens: LENS_OPTIONS[1],
      exifSummary: '35mm · f/2.0 · 1/125s · ISO 400 · 4800K',
      timestamp: 'Studio Sample',
      hasReference: false,
    },
    {
      id: 'seed-3',
      imageUrl: STYLE_PRESETS[5].previewUrl,
      presetName: STYLE_PRESETS[5].name,
      aspectRatio: ImageAspectRatio.ONE_TO_ONE,
      promptUsed: STYLE_PRESETS[5].prompt,
      lighting: LIGHTING_OPTIONS[0],
      lens: LENS_OPTIONS[3],
      exifSummary: '105mm · f/2.8 · 1/160s · ISO 100 · 5400K',
      timestamp: 'Studio Sample',
      hasReference: false,
    },
  ]);
  const [activeAssetIndex, setActiveAssetIndex] = useState<number>(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeAsset = assets[activeAssetIndex] || assets[0];

  const filteredPresets =
    selectedCategory === 'all'
      ? STYLE_PRESETS
      : STYLE_PRESETS.filter((p) => p.category === selectedCategory);

  const handleUploadReference = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferenceImage(reader.result);
        setStatusMessage('Reference photo loaded into Studio Memory.');
      }
    };
    reader.readAsDataURL(file);
  };

  const buildComposedPrompt = (variationIndex: number = 0, promptOverride?: string, exifOverride?: string): string => {
    const basePrompt = (promptOverride ?? customPrompt).trim() || selectedPreset.prompt;
    const opticalSpec = exifOverride || syncedExifSpec;
    const exifClause = opticalSpec ? ` Camera Exposure & Optics: ${opticalSpec}.` : '';
    if (activeTab === 'product') {
      return `Commercial E-Commerce Product Studio Photography: ${basePrompt}. Staged on: ${productStage}. Lighting: ${lightingMode}. Lens: ${lensMode}.${exifClause} Detail Fidelity: ${detailStrength}%. Crisp commercial surface textures, zero text or watermarks. Variation #${variationIndex + 1}.`;
    }
    if (activeTab === 'retouch') {
      return `Professional Photo Retouch & Studio Remix: ${basePrompt}. Lighting: ${lightingMode}. Lens: ${lensMode}.${exifClause} Enhancement Strength: ${detailStrength}%. Preserve subject identity cleanly.`;
    }
    const identityDirective =
      referenceImage && identityLock
        ? 'Strictly preserve exact facial identity, bone structure, eye color, and natural likeness of the uploaded reference person. '
        : '';
    const wardrobeDirective =
      wardrobe !== 'Keep Subject Outfit' ? `Wardrobe: ${wardrobe}. ` : '';
    return `${identityDirective}${basePrompt}. ${wardrobeDirective}Lighting: ${lightingMode}. Optical Lens: ${lensMode}.${exifClause} Detail clarity: ${detailStrength}%. Photorealistic studio render, variation #${variationIndex + 1}.`;
  };

  const handleGenerate = async (countOverride?: number, promptOverride?: string, exifOverride?: string) => {
    const count = countOverride ?? (activeTab === 'batch' ? batchCount : 1);
    setIsGenerating(true);
    setStatusMessage(
      count > 1
        ? `Synthesizing ${count}-shot studio photoshoot via TrueArtAvatar Neural Engine...`
        : 'Synthesizing studio photograph via TrueArtAvatar Neural Engine...'
    );

    try {
      const newAssets: GeneratedAsset[] = [];
      for (let i = 0; i < count; i++) {
        const composed = buildComposedPrompt(i, promptOverride, exifOverride);
        let generatedUrl = '';
        if (activeTab === 'product' && referenceImage) {
          generatedUrl = await geminiService.remixBackground(referenceImage, productStage);
        } else if (activeTab === 'retouch' && referenceImage) {
          generatedUrl = await geminiService.editImage(composed, referenceImage);
        } else {
          generatedUrl = await geminiService.generateImage(
            composed,
            aspectRatio,
            referenceImage && identityLock ? referenceImage : undefined
          );
        }

        newAssets.push({
          id: `${Date.now()}-${i}`,
          imageUrl: generatedUrl,
          presetName:
            activeTab === 'product'
              ? 'Product Studio Render'
              : activeTab === 'retouch'
              ? 'Retouched Studio Frame'
              : selectedPreset.name,
          aspectRatio,
          promptUsed: composed,
          lighting: lightingMode,
          lens: lensMode,
          exifSummary: exifOverride || syncedExifSpec || undefined,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          hasReference: Boolean(referenceImage),
        });
      }

      setAssets((prev) => [...newAssets, ...prev]);
      setActiveAssetIndex(0);
      setStatusMessage(`Generated ${newAssets.length} high-definition studio frame(s).`);
    } catch (err: any) {
      console.error('Portrait Studio generation error:', err);
      setStatusMessage('Studio generation encountered an error. Please retry.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCamSimCapture = (payload: SimulatedCapturePayload) => {
    const asset: GeneratedAsset = {
      id: `camsim-${Date.now()}`,
      imageUrl: payload.dataUrl,
      presetName: payload.presetName,
      aspectRatio: ImageAspectRatio.FOUR_TO_THREE,
      promptUsed: payload.promptSummary,
      lighting: payload.lightingSummary,
      lens: `${payload.settings.focalLengthMm}mm f/${payload.metrics.effectiveAperture}`,
      exifSummary: payload.lensSummary,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      hasReference: false,
    };
    setAssets((prev) => [asset, ...prev]);
    setActiveAssetIndex(0);
    setSyncedExifSpec(payload.lensSummary);
  };

  const handleSyncRigToAIStudio = (
    payload: Omit<SimulatedCapturePayload, 'dataUrl'>,
    triggerGenerate?: boolean
  ) => {
    const matchedLens = `${payload.settings.focalLengthMm}mm f/${payload.metrics.effectiveAperture} Simulated Optical Lens`;
    setLensMode(matchedLens);
    setSyncedExifSpec(payload.lensSummary);
    setCustomPrompt(payload.promptSummary);
    setOptics((prev) => ({
      ...prev,
      focalLengthMm: payload.settings.focalLengthMm,
      apertureFStop: payload.metrics.effectiveAperture,
      subjectDistanceM: payload.settings.focusDistanceM,
      apertureBlades: payload.settings.apertureBlades,
    }));
    setStatusMessage(`Camera simulator optics synced: ${payload.lensSummary}`);
    setActiveTab('portrait');
    if (triggerGenerate) {
      void handleGenerate(1, payload.promptSummary, payload.lensSummary);
    }
  };

  const handleApplyDofPreset = (presetId: string) => {
    const preset = PRESET_SETUPS.find((p) => p.id === presetId);
    if (!preset) return;
    setOptics((prev) => ({
      ...prev,
      sensorId: preset.sensorId,
      focalLengthMm: preset.focalLengthMm,
      apertureFStop: preset.apertureFStop,
      subjectDistanceM: preset.subjectDistanceM,
    }));
  };

  const handleEnhancePrompt = async () => {
    const seedPrompt = customPrompt.trim() || selectedPreset.prompt;
    setIsEnhancingPrompt(true);
    try {
      const enhanced = await geminiService.enhanceImagePrompt(
        `${seedPrompt} (Style: ${selectedPreset.name}, Lighting: ${lightingMode}, Lens: ${lensMode})`
      );
      if (enhanced) {
        setCustomPrompt(enhanced);
        setStatusMessage('Prompt enhanced with studio photography parameters.');
      }
    } catch (err) {
      console.error('Prompt enhancement error:', err);
    } finally {
      setIsEnhancingPrompt(false);
    }
  };

  const handleReverseEngineerPrompt = async () => {
    if (!referenceImage) return;
    setIsInspectingImage(true);
    try {
      const description = await geminiService.describeImageForPrompt(referenceImage);
      if (description) {
        setCustomPrompt(description);
        setStatusMessage('Extracted lighting, lens, and composition prompt from uploaded photo.');
      }
    } catch (err) {
      console.error('Reverse prompt error:', err);
    } finally {
      setIsInspectingImage(false);
    }
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(activeAsset?.promptUsed || customPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Studio Header — Clean 3-Zone Bar */}
      <header className="bg-[#0b1021]/90 backdrop-blur-xl border-b border-white/10 px-6 py-3.5 flex items-center justify-between gap-8 sticky top-0 z-30 shadow-2xl">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition shrink-0"
              title="Back to Studio Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-cyan-600 to-indigo-500 flex items-center justify-center shrink-0">
            <Camera className="w-4.5 h-4.5 text-white" />
          </div>
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            TrueArtAvatar PhotoPro
          </h1>
        </div>

        <nav className="hidden xl:flex items-center gap-5 text-xs font-medium text-slate-400">
          {(
            [
              { id: 'portrait', label: 'AI Portraits' },
              { id: 'simulator', label: 'Camera Simulator' },
              { id: 'optics', label: 'Ray Optics' },
              { id: 'product', label: 'Product Stage' },
              { id: 'retouch', label: 'Retouch' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === item.id
                  ? 'text-white border-cyan-400'
                  : 'text-slate-400 border-transparent hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => handleGenerate()}
            disabled={isGenerating}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center gap-2 transition disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {isGenerating
                ? 'Rendering Photo...'
                : activeTab === 'batch'
                ? `Generate ${batchCount}x Pack`
                : 'Generate Studio Photo'}
            </span>
          </button>
        </div>
      </header>

      {/* Workflow Workspace Selector Toolbar */}
      <div className="bg-[#090d1b] border-b border-white/10 px-6 py-2.5 flex items-center gap-2 overflow-x-auto">
        {(
          [
            { id: 'portrait', label: 'AI Portrait & Headshots', icon: UserCheck },
            { id: 'simulator', label: 'Camera Simulator & Exposure Lab', icon: Aperture },
            { id: 'optics', label: 'DOF Ray Cone & Lens Comparator', icon: Eye },
            { id: 'product', label: 'Commercial Product Stage', icon: Package },
            { id: 'retouch', label: 'Photo Retouch & Remix', icon: Sliders },
            { id: 'batch', label: 'Batch Shoot & Compare', icon: Grid },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mode 1: Interactive Optical Camera Simulator */}
      {activeTab === 'simulator' && (
        <div className="flex-1 flex flex-col">
          <OpticalCameraSimulator
            onCaptureFrame={handleCamSimCapture}
            onSyncRigToAIStudio={handleSyncRigToAIStudio}
          />
          {/* Shared Studio Filmstrip Gallery visible right below simulator captures */}
          <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 pb-6">
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Studio Session Captures ({assets.length})</span>
                </span>
                {activeAsset && (
                  <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-slate-400">
                    <span className="text-white">{activeAsset.presetName}</span>
                    {activeAsset.exifSummary && <span>{activeAsset.exifSummary}</span>}
                    <a
                      href={activeAsset.imageUrl}
                      download={`trueart-camsim-${activeAsset.id}.png`}
                      className="text-cyan-400 hover:text-cyan-300 font-sans font-semibold flex items-center gap-1"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download Capture</span>
                    </a>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {assets.map((asset, idx) => (
                  <button
                    key={asset.id}
                    onClick={() => setActiveAssetIndex(idx)}
                    className={`relative w-24 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                      activeAssetIndex === idx
                        ? 'border-cyan-400 scale-105 shadow-lg shadow-cyan-500/20'
                        : 'border-white/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={asset.imageUrl}
                      alt={asset.presetName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: DOF Ray Cone & Dual Setup Lens Comparator */}
      {activeTab === 'optics' && (
        <div className="max-w-[1600px] w-full mx-auto p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-base font-bold text-white">
                Optical Ray Cone, Circle of Confusion &amp; Lens Comparator
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Inspect hyperfocal focus planes, near/far sharp depth boundaries, and side-by-side sensor setups
              </p>
            </div>
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-white/10">
              <button
                type="button"
                onClick={() => setOpticsMode('ray')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition ${
                  opticsMode === 'ray' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Ray Cone Simulator</span>
              </button>
              <button
                type="button"
                onClick={() => setOpticsMode('comparator')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition ${
                  opticsMode === 'comparator'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5" />
                <span>Dual Setup Comparator</span>
              </button>
            </div>
          </div>

          {opticsMode === 'ray' ? (
            <div className="space-y-6">
              <DOFMetricsPanel calculations={dofCalculations} unit={optics.unit} />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5">
                  <DOFControls
                    optics={optics}
                    onChange={setOptics}
                    onApplyPreset={handleApplyDofPreset}
                  />
                </div>
                <div className="lg:col-span-7">
                  <DOFVisualScene
                    optics={optics}
                    calculations={dofCalculations}
                    onSubjectDistanceChange={(newDistM) =>
                      setOptics((prev) => ({ ...prev, subjectDistanceM: newDistM }))
                    }
                  />
                </div>
              </div>
            </div>
          ) : (
            <DOFComparator currentOptics={optics} />
          )}
        </div>
      )}

      {/* Modes 3–6: AI Portrait, Product Stage, Retouch & Batch Workspace */}
      {activeTab !== 'simulator' && activeTab !== 'optics' && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-[1600px] mx-auto w-full">
          {/* Left Controls Column (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {syncedExifSpec && (
              <div className="bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="text-cyan-300 font-semibold block">
                    Synced Camera Simulator Optics Active
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-slate-300 truncate block">
                    {syncedExifSpec}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSyncedExifSpec('')}
                  className="text-[11px] text-slate-400 hover:text-white shrink-0"
                >
                  Clear
                </button>
              </div>
            )}

            {/* Reference Subject / Product Upload Card */}
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold text-slate-200">
                    {activeTab === 'product'
                      ? 'Source Product Cutout or Photo'
                      : 'Subject Reference Photo (Identity Lock)'}
                  </span>
                </div>
                {referenceImage && (
                  <button
                    onClick={() => {
                      setReferenceImage(null);
                      setShowCompare(false);
                    }}
                    className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadReference}
                className="hidden"
              />

              {referenceImage ? (
                <div className="flex items-center gap-4 bg-slate-950/70 p-3 rounded-lg border border-white/10">
                  <img
                    src={referenceImage}
                    alt="Uploaded Reference"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover border border-indigo-500/40 shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400">
                        Reference Loaded
                      </span>
                      {activeTab !== 'product' && (
                        <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={identityLock}
                            onChange={(e) => setIdentityLock(e.target.checked)}
                            className="accent-indigo-500 rounded"
                          />
                          <span>Lock Identity</span>
                        </label>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] text-slate-200 transition"
                      >
                        Replace Photo
                      </button>
                      <button
                        onClick={handleReverseEngineerPrompt}
                        disabled={isInspectingImage}
                        className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-[11px] text-indigo-300 flex items-center gap-1 transition"
                      >
                        <ScanEye className="w-3 h-3" />
                        <span>{isInspectingImage ? 'Scanning...' : 'Extract Prompt'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-5 border border-dashed border-white/20 hover:border-indigo-400/60 rounded-lg bg-slate-950/50 hover:bg-slate-950/90 flex flex-col items-center justify-center gap-1.5 transition text-slate-400 hover:text-slate-200"
                >
                  <Upload className="w-5 h-5 text-indigo-400" />
                  <span className="text-xs font-semibold">
                    Upload {activeTab === 'product' ? 'Product Image' : 'Selfie or Portrait'}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Optional: enables Identity Lock, Background Remix &amp; Before/After Compare
                  </span>
                </button>
              )}
            </div>

            {/* Preset / Stage Selector */}
            {activeTab === 'product' ? (
              <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3 shadow-xl">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  <span>Commercial Podium &amp; Environment Stage</span>
                </div>
                <div className="space-y-2">
                  {PRODUCT_STAGES.map((stage) => (
                    <button
                      key={stage}
                      onClick={() => setProductStage(stage)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs transition flex items-center justify-between ${
                        productStage === stage
                          ? 'bg-indigo-950/50 border-indigo-500 text-white font-semibold'
                          : 'bg-slate-950/50 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
                      }`}
                    >
                      <span>{stage}</span>
                      {productStage === stage && (
                        <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Category Filter */}
                <div className="flex items-center gap-1.5 bg-slate-900/80 p-1.5 rounded-xl border border-white/10 overflow-x-auto">
                  {(['all', 'corporate', 'editorial', 'cinematic', 'product'] as const).map(
                    (cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition whitespace-nowrap shrink-0 ${
                          selectedCategory === cat
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>

                {/* Presets Grid — Clean unboxed metadata discipline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[260px] overflow-y-auto pr-1">
                  {filteredPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(preset);
                        setCustomPrompt(preset.prompt);
                      }}
                      className={`text-left group rounded-xl border cursor-pointer transition-all p-3 flex flex-col justify-between gap-2 ${
                        selectedPreset.id === preset.id
                          ? 'bg-indigo-950/40 border-indigo-500 shadow-lg ring-1 ring-indigo-500/50'
                          : 'bg-slate-900/60 border-white/10 hover:border-white/30 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="text-[11px] font-medium text-indigo-300">
                          {preset.label}
                        </span>
                        {selectedPreset.id === preset.id && (
                          <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                          {preset.name}
                        </h3>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                          {preset.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Prompt & Optical Parameters */}
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 flex flex-col gap-4 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Creative Direction &amp; Prompt</span>
                </label>
                <button
                  onClick={handleEnhancePrompt}
                  disabled={isEnhancingPrompt}
                  className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-[11px] font-medium text-indigo-300 flex items-center gap-1 transition"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{isEnhancingPrompt ? 'Enhancing...' : 'AI Enhance Prompt'}</span>
                </button>
              </div>

              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Describe scene, attire, pose, backdrop, or retouch instructions..."
                rows={3}
                className="w-full bg-slate-950/80 border border-white/10 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans resize-none"
              />

              {/* Aspect Ratio & Batch Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-slate-400 mb-1 block">
                    Aspect Ratio
                  </label>
                  <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-lg border border-white/10">
                    {[
                      ImageAspectRatio.ONE_TO_ONE,
                      ImageAspectRatio.THREE_TO_FOUR,
                      ImageAspectRatio.FOUR_TO_THREE,
                      ImageAspectRatio.NINE_TO_SIXTEEN,
                      ImageAspectRatio.SIXTEEN_TO_NINE,
                    ].map((ratio) => (
                      <button
                        key={ratio}
                        onClick={() => setAspectRatio(ratio)}
                        className={`py-1 rounded font-mono text-[10px] transition ${
                          aspectRatio === ratio
                            ? 'bg-indigo-600 text-white font-bold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-400 mb-1 block">
                    Shot Pack Count
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg border border-white/10">
                    {([1, 2, 4] as const).map((cnt) => (
                      <button
                        key={cnt}
                        onClick={() => setBatchCount(cnt)}
                        className={`py-1 rounded font-mono text-[11px] transition ${
                          batchCount === cnt
                            ? 'bg-indigo-600 text-white font-bold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {cnt}x Shot{cnt > 1 ? 's' : ''}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Wardrobe, Lighting & Lens Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activeTab !== 'product' && (
                  <div>
                    <label className="text-[11px] font-medium text-slate-400 mb-1 block">
                      Wardrobe Styling
                    </label>
                    <select
                      value={wardrobe}
                      onChange={(e) => setWardrobe(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg py-1.5 px-2.5 text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500"
                    >
                      {WARDROBE_OPTIONS.map((w) => (
                        <option key={w}>{w}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-medium text-slate-400 mb-1 block">
                    Lighting Rig
                  </label>
                  <select
                    value={lightingMode}
                    onChange={(e) => setLightingMode(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg py-1.5 px-2.5 text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {LIGHTING_OPTIONS.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-400 mb-1 block">
                    Camera &amp; Lens
                  </label>
                  <select
                    value={lensMode}
                    onChange={(e) => setLensMode(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg py-1.5 px-2.5 text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {!LENS_OPTIONS.includes(lensMode) && (
                      <option value={lensMode}>{lensMode}</option>
                    )}
                    {LENS_OPTIONS.map((lens) => (
                      <option key={lens}>{lens}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Clarity & Texture Slider */}
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Micro-Detail &amp; Texture Precision</span>
                  <span className="font-mono tabular-nums text-indigo-400">{detailStrength}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={detailStrength}
                  onChange={(e) => setDetailStrength(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-slate-950 rounded-lg h-2 cursor-pointer"
                />
              </div>

              {statusMessage && (
                <div className="text-[11px] text-indigo-300 bg-indigo-950/40 border border-indigo-500/30 rounded-lg px-3 py-2">
                  {statusMessage}
                </div>
              )}
            </div>
          </div>

          {/* Right Preview & Gallery Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Canvas Viewport */}
            <div className="relative bg-slate-900/90 border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col items-center justify-center p-6 min-h-[500px]">
              {/* Top Viewport Toolbar */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span className="font-bold text-white">{activeAsset?.presetName}</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono tabular-nums text-slate-400">
                    {activeAsset?.aspectRatio}
                  </span>
                  <span aria-hidden="true" className="text-slate-600 hidden sm:inline">·</span>
                  <span className="font-mono text-slate-400 hidden sm:inline">
                    {activeAsset?.exifSummary || activeAsset?.lens}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {referenceImage && (
                    <button
                      onClick={() => setShowCompare((prev) => !prev)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition ${
                        showCompare
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <SplitSquareHorizontal className="w-3.5 h-3.5" />
                      <span>Before / After</span>
                    </button>
                  )}
                  <button
                    onClick={handleCopyPrompt}
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 flex items-center gap-1.5 transition"
                  >
                    {copiedPrompt ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedPrompt ? 'Copied' : 'Copy Prompt'}</span>
                  </button>
                  <a
                    href={activeAsset?.imageUrl}
                    download={`trueart-studio-${activeAsset?.id}.png`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 transition shadow"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export HD</span>
                  </a>
                </div>
              </div>

              {isGenerating ? (
                <div className="flex flex-col items-center justify-center space-y-4 py-24">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/50 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-indigo-400 animate-spin" />
                  </div>
                  <div className="text-center space-y-1">
                    <h3 className="text-sm font-bold text-white">
                      Synthesizing TrueArtAvatar Studio Frame...
                    </h3>
                    <p className="text-xs text-slate-400">
                      Applying optical lens depth, lighting rig, and studio color calibration
                    </p>
                  </div>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center justify-center gap-4">
                  <div
                    className={`relative rounded-xl overflow-hidden border border-white/20 shadow-2xl w-full max-w-lg ${
                      activeAsset?.aspectRatio === ImageAspectRatio.NINE_TO_SIXTEEN
                        ? 'aspect-[9/16] max-h-[520px]'
                        : activeAsset?.aspectRatio === ImageAspectRatio.SIXTEEN_TO_NINE
                        ? 'aspect-[16/9]'
                        : activeAsset?.aspectRatio === ImageAspectRatio.THREE_TO_FOUR
                        ? 'aspect-[3/4] max-h-[520px]'
                        : activeAsset?.aspectRatio === ImageAspectRatio.FOUR_TO_THREE
                        ? 'aspect-[4/3]'
                        : 'aspect-square'
                    }`}
                  >
                    {activeAsset && !failedImageIds[activeAsset.id] ? (
                      <img
                        src={activeAsset.imageUrl}
                        alt={activeAsset.presetName || 'Studio Output'}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImageIds((prev) => ({ ...prev, [activeAsset.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col items-center justify-center p-6 text-center gap-2">
                        <Camera className="w-10 h-10 text-indigo-400" />
                        <span className="text-sm font-semibold text-white">
                          {activeAsset?.presetName}
                        </span>
                        <span className="text-xs text-slate-400">{activeAsset?.lens}</span>
                      </div>
                    )}

                    {showCompare && referenceImage && (
                      <div
                        className="absolute inset-0 overflow-hidden border-r-2 border-white shadow-xl"
                        style={{ width: `${comparePosition}%` }}
                      >
                        <img
                          src={referenceImage}
                          alt="Original Reference"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover max-w-none"
                          style={{ width: '100%' }}
                        />
                        <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/70 text-[10px] font-mono text-white">
                          Original
                        </span>
                      </div>
                    )}
                  </div>

                  {showCompare && referenceImage && (
                    <div className="w-full max-w-lg flex items-center gap-3 text-[11px] text-slate-400">
                      <span>Before</span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={comparePosition}
                        onChange={(e) => setComparePosition(Number(e.target.value))}
                        className="flex-1 accent-indigo-500 h-1.5 cursor-pointer"
                      />
                      <span>After</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Session Filmstrip Gallery */}
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Studio Session Captures ({assets.length})</span>
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Select frame to inspect, compare, or download
                </span>
              </div>

              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {assets.map((asset, idx) => (
                  <button
                    key={asset.id}
                    onClick={() => setActiveAssetIndex(idx)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                      activeAssetIndex === idx
                        ? 'border-indigo-500 scale-105 shadow-lg shadow-indigo-500/20'
                        : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {!failedImageIds[asset.id] ? (
                      <img
                        src={asset.imageUrl}
                        alt={asset.presetName}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImageIds((prev) => ({ ...prev, [asset.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                        <Camera className="w-5 h-5 text-slate-400" />
                      </div>
                    )}
                    <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/75 text-[9px] font-mono text-slate-200">
                      {asset.aspectRatio}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrueArtPortraitPhotoStudio;
