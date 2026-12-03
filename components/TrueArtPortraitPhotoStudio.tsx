import React, { useState, useRef } from 'react';
import {
  Camera,
  Sparkles,
  Wand2,
  Download,
  RefreshCw,
  ShieldCheck,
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
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { ImageAspectRatio } from '../types';
import { PROJECT_OWNERSHIP_CODE, PROJECT_OWNER_EMAIL } from '../constants';

interface TrueArtPortraitPhotoStudioProps {
  onBack?: () => void;
  onNavigate?: (mode: any) => void;
}

type StudioWorkflowTab = 'portrait' | 'product' | 'retouch' | 'batch';

interface StylePreset {
  id: string;
  name: string;
  category: 'corporate' | 'editorial' | 'cinematic' | 'fantasy' | 'product';
  description: string;
  badge: string;
  prompt: string;
  previewUrl: string;
}

const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'exec_headshot',
    name: 'Executive Corporate Headshot',
    category: 'corporate',
    description: 'Crisp studio lighting, modern architectural glass bokeh, tailored business attire.',
    badge: 'Executive',
    prompt:
      'Ultra-sharp corporate executive portrait headshot, natural softbox lighting, modern glass architectural office background with creamy bokeh, high-end editorial photography, natural skin texture, 85mm f/1.4',
    previewUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'editorial_minimal',
    name: 'Editorial Studio Minimalist',
    category: 'editorial',
    description: 'Neutral seamless backdrop, sculptural key light, timeless magazine aesthetic.',
    badge: 'Editorial',
    prompt:
      'Minimalist high-fashion studio portrait on warm slate seamless backdrop, sculpted three-point key lighting, authentic facial detail, magazine editorial composition, 50mm prime lens',
    previewUrl:
      'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'neon_cyber',
    name: 'Neon Futurist Portrait',
    category: 'cinematic',
    description: 'Dual-tone cyan & magenta rim illumination with night cityscape bokeh.',
    badge: 'Futuristic',
    prompt:
      'Atmospheric futuristic portrait with dual cyan and magenta neon rim light, sleek modern outerwear, rain-slicked metropolis bokeh at night, anamorphic depth of field',
    previewUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'cinematic_film',
    name: 'Cinematic Chiaroscuro Portrait',
    category: 'cinematic',
    description: 'Rich 35mm cinema grading, dramatic shadow contrast, expressive framing.',
    badge: 'Cinema',
    prompt:
      'Cinematic film still portrait, dramatic chiaroscuro window lighting, subtle film grain, moody color grading, authentic human emotion, 35mm motion picture photography',
    previewUrl:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'coastal_lifestyle',
    name: 'Golden Hour Lifestyle Portrait',
    category: 'editorial',
    description: 'Warm sunlit outdoor terrace with natural coastal atmosphere and candid depth.',
    badge: 'Lifestyle',
    prompt:
      'Sunlit golden hour lifestyle portrait on a bright Mediterranean stone terrace, warm natural lens glow, relaxed tailored linen styling, crisp editorial clarity',
    previewUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'product_travertine',
    name: 'Travertine Podium Product Stage',
    category: 'product',
    description: 'Clean stone plinth, morning window shadow play, luxury commercial staging.',
    badge: 'Commerce',
    prompt:
      'Commercial studio product photograph staged on a carved natural travertine stone pedestal, soft morning directional window shadows, minimalist neutral plaster backdrop, 105mm macro lens',
    previewUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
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
];

interface GeneratedAsset {
  id: string;
  imageUrl: string;
  presetName: string;
  aspectRatio: ImageAspectRatio;
  promptUsed: string;
  lighting: string;
  lens: string;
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
  const [productStage, setProductStage] = useState<string>(PRODUCT_STAGES[0]);
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>(ImageAspectRatio.ONE_TO_ONE);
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

  const [assets, setAssets] = useState<GeneratedAsset[]>([
    {
      id: 'seed-1',
      imageUrl: STYLE_PRESETS[0].previewUrl,
      presetName: STYLE_PRESETS[0].name,
      aspectRatio: ImageAspectRatio.ONE_TO_ONE,
      promptUsed: STYLE_PRESETS[0].prompt,
      lighting: LIGHTING_OPTIONS[0],
      lens: LENS_OPTIONS[0],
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

  const buildComposedPrompt = (variationIndex: number = 0): string => {
    const basePrompt = customPrompt.trim() || selectedPreset.prompt;
    if (activeTab === 'product') {
      return `Commercial E-Commerce Product Studio Photography: ${basePrompt}. Staged on: ${productStage}. Lighting: ${lightingMode}. Lens: ${lensMode}. Detail Fidelity: ${detailStrength}%. Crisp commercial surface textures, zero text or watermarks. Variation #${variationIndex + 1}.`;
    }
    if (activeTab === 'retouch') {
      return `Professional Photo Retouch & Studio Remix: ${basePrompt}. Lighting: ${lightingMode}. Lens: ${lensMode}. Enhancement Strength: ${detailStrength}%. Preserve subject identity cleanly.`;
    }
    const identityDirective =
      referenceImage && identityLock
        ? 'Strictly preserve exact facial identity, bone structure, eye color, and natural likeness of the uploaded reference person. '
        : '';
    const wardrobeDirective =
      wardrobe !== 'Keep Subject Outfit' ? `Wardrobe: ${wardrobe}. ` : '';
    return `${identityDirective}${basePrompt}. ${wardrobeDirective}Lighting: ${lightingMode}. Optical Lens: ${lensMode}. Detail clarity: ${detailStrength}%. Photorealistic studio render, variation #${variationIndex + 1}.`;
  };

  const handleGenerate = async (countOverride?: number) => {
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
        const composed = buildComposedPrompt(i);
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
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          hasReference: Boolean(referenceImage),
        });
      }

      setAssets((prev) => [...newAssets, ...prev]);
      setActiveAssetIndex(0);
      setStatusMessage(`Generated ${newAssets.length} high-definition studio asset(s).`);
    } catch (err: any) {
      console.error('Portrait Studio generation error:', err);
      setStatusMessage('Studio generation encountered an error. Please retry.');
    } finally {
      setIsGenerating(false);
    }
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
      {/* Top Studio Header */}
      <header className="bg-[#0b1021]/90 backdrop-blur-xl border-b border-white/10 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30 shadow-2xl">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition"
              title="Back to Studio Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Camera className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                TrueArtAvatar AI Portrait & Product Photo Studio
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-mono bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 rounded-full">
                TrueArt Photo Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Identity-Locked AI Headshots, Commercial Product Staging & Neural Retouching
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              ID: <strong className="text-white">{PROJECT_OWNERSHIP_CODE}</strong>
            </span>
          </div>
          <button
            onClick={() => handleGenerate()}
            disabled={isGenerating}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {isGenerating
                ? 'Rendering Studio Photo...'
                : activeTab === 'batch'
                ? `Generate ${batchCount}x Pack`
                : 'Generate Studio Photo'}
            </span>
          </button>
        </div>
      </header>

      {/* Workflow Mode Tabs */}
      <div className="bg-[#090d1b] border-b border-white/10 px-6 py-2.5 flex items-center gap-2 overflow-x-auto">
        {(
          [
            { id: 'portrait', label: 'AI Portrait & Headshots', icon: UserCheck },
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
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition ${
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

      {/* Main Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-[1600px] mx-auto w-full">
        {/* Left Controls Column (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Reference Subject / Product Upload Card */}
          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-4 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold text-slate-200">
                  {activeTab === 'product'
                    ? 'Source Product Cutout / Photo'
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
              <div className="flex items-center gap-4 bg-slate-950/70 p-3 rounded-xl border border-white/10">
                <img
                  src={referenceImage}
                  alt="Uploaded Reference"
                  className="w-16 h-16 rounded-xl object-cover border border-indigo-500/40 shrink-0"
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
                className="w-full py-5 border border-dashed border-white/20 hover:border-indigo-400/60 rounded-xl bg-slate-950/50 hover:bg-slate-950/90 flex flex-col items-center justify-center gap-1.5 transition text-slate-400 hover:text-slate-200"
              >
                <Upload className="w-5 h-5 text-indigo-400" />
                <span className="text-xs font-semibold">
                  Upload {activeTab === 'product' ? 'Product Image' : 'Selfie or Portrait'}
                </span>
                <span className="text-[11px] text-slate-500">
                  Optional: enables Identity Lock, Background Remix & Before/After Compare
                </span>
              </button>
            )}
          </div>

          {/* Preset / Stage Selector */}
          {activeTab === 'product' ? (
            <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-4 space-y-3 shadow-xl">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span>Commercial Podium & Environment Stage</span>
              </div>
              <div className="space-y-2">
                {PRODUCT_STAGES.map((stage) => (
                  <button
                    key={stage}
                    onClick={() => setProductStage(stage)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition flex items-center justify-between ${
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
              <div className="flex items-center gap-1.5 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10 overflow-x-auto">
                {(['all', 'corporate', 'editorial', 'cinematic', 'product'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition whitespace-nowrap ${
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

              {/* Presets Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[260px] overflow-y-auto pr-1">
                {filteredPresets.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => {
                      setSelectedPreset(preset);
                      setCustomPrompt(preset.prompt);
                    }}
                    className={`group rounded-2xl border cursor-pointer transition-all p-3 flex flex-col justify-between gap-2 ${
                      selectedPreset.id === preset.id
                        ? 'bg-indigo-950/40 border-indigo-500 shadow-lg ring-1 ring-indigo-500/50'
                        : 'bg-slate-900/60 border-white/10 hover:border-white/30 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-indigo-300">
                        {preset.badge}
                      </span>
                      {selectedPreset.id === preset.id && (
                        <CheckCircle2 className="w-4 h-4 text-indigo-400" />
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
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prompt & Optical Parameters */}
          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-4 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Creative Direction & Prompt</span>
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
              className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans resize-none"
            />

            {/* Aspect Ratio & Batch Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-medium text-slate-400 mb-1 block">
                  Aspect Ratio
                </label>
                <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-xl border border-white/10">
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
                      className={`py-1 rounded-lg font-mono text-[10px] transition ${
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
                <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-white/10">
                  {([1, 2, 4] as const).map((cnt) => (
                    <button
                      key={cnt}
                      onClick={() => setBatchCount(cnt)}
                      className={`py-1 rounded-lg font-mono text-[11px] transition ${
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
                    className="w-full bg-slate-950 border border-white/10 rounded-xl py-1.5 px-2.5 text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500"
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
                  className="w-full bg-slate-950 border border-white/10 rounded-xl py-1.5 px-2.5 text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {LIGHTING_OPTIONS.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 mb-1 block">
                  Camera & Lens
                </label>
                <select
                  value={lensMode}
                  onChange={(e) => setLensMode(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl py-1.5 px-2.5 text-[11px] text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {LENS_OPTIONS.map((lens) => (
                    <option key={lens}>{lens}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clarity & Texture Slider */}
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Micro-Detail & Texture Precision</span>
                <span className="font-mono text-indigo-400">{detailStrength}%</span>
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
              <div className="text-[11px] text-indigo-300 bg-indigo-950/40 border border-indigo-500/30 rounded-xl px-3 py-2">
                {statusMessage}
              </div>
            )}
          </div>
        </div>

        {/* Right Preview & Gallery Column (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Canvas Viewport */}
          <div className="relative bg-slate-900/90 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col items-center justify-center p-6 min-h-[500px]">
            {/* Top Viewport Toolbar */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="font-bold text-white">{activeAsset?.presetName}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
                  {activeAsset?.aspectRatio}
                </span>
                <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                  {activeAsset?.lens}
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
                <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/50 flex items-center justify-center animate-pulse">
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
                  className={`relative rounded-2xl overflow-hidden border border-white/20 shadow-2xl w-full max-w-lg ${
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
                  <img
                    src={activeAsset?.imageUrl}
                    alt={activeAsset?.presetName || 'Studio Output'}
                    className="w-full h-full object-cover"
                  />

                  {showCompare && referenceImage && (
                    <div
                      className="absolute inset-0 overflow-hidden border-r-2 border-white shadow-xl"
                      style={{ width: `${comparePosition}%` }}
                    >
                      <img
                        src={referenceImage}
                        alt="Original Reference"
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
          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Studio Session Captures ({assets.length})</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Select frame to inspect, compare, or download
              </span>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {assets.map((asset, idx) => (
                <button
                  key={asset.id}
                  onClick={() => setActiveAssetIndex(idx)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeAssetIndex === idx
                      ? 'border-indigo-500 scale-105 shadow-lg shadow-indigo-500/20'
                      : 'border-white/10 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={asset.imageUrl}
                    alt={asset.presetName}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/75 text-[9px] font-mono text-slate-200">
                    {asset.aspectRatio}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Ownership */}
      <footer className="py-4 border-t border-white/10 text-center text-xs text-slate-500 bg-[#060913] shrink-0">
        <p>
          TrueArtAvatar AI Portrait & Product Photo Studio • Proprietary Architecture • Ownership
          ID: <span className="font-mono text-slate-300">{PROJECT_OWNERSHIP_CODE}</span> (
          <a href={`mailto:${PROJECT_OWNER_EMAIL}`} className="text-indigo-400 hover:underline">
            {PROJECT_OWNER_EMAIL}
          </a>
          )
        </p>
      </footer>
    </div>
  );
};

export default TrueArtPortraitPhotoStudio;
