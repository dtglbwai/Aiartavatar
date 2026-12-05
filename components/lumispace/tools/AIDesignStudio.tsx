import React, { useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  Download,
  Share2,
  Sliders,
  Maximize2,
  Eye,
  Check,
  Plus,
  Layers,
  Sun,
  Moon,
  Compass,
  Palette,
  Home,
  CheckCircle2,
} from 'lucide-react';
import {
  RoomType,
  DesignStyle,
  LightingAtmosphere,
  AIDesignPreset,
  BOMItem,
} from '../types';
import { AI_DESIGN_PRESETS, ARCHITECTURAL_STYLE_DETAILS } from '../data';
import { geminiService } from '../../../services/geminiService';

interface AIDesignStudioProps {
  onAddToBOM: (item: BOMItem) => void;
  onOpen3D: (presetData: any) => void;
}

export const AIDesignStudio: React.FC<AIDesignStudioProps> = ({ onAddToBOM, onOpen3D }) => {
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType>('kitchen');
  const [selectedStyle, setSelectedStyle] = useState<DesignStyle>('japandi');
  const [selectedAtmosphere, setSelectedAtmosphere] = useState<LightingAtmosphere>('morning_sun');
  const [customPrompt, setCustomPrompt] = useState('');
  const [roomDimensions, setRoomDimensions] = useState({ width: 24, length: 18, ceilingHeight: 10 }); // in ft
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<string>(AI_DESIGN_PRESETS[0].previewUrl);
  const [activePreset, setActivePreset] = useState<AIDesignPreset>(AI_DESIGN_PRESETS[0]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [addedItemCode, setAddedItemCode] = useState<string | null>(null);

  const roomTypes: { id: RoomType; label: string; icon: string }[] = [
    { id: 'kitchen', label: 'Chef Kitchen & Dining', icon: '🍳' },
    { id: 'living_room', label: 'Panoramic Living Room', icon: '🛋️' },
    { id: 'master_bedroom', label: 'Master Sanctuary', icon: '🛏️' },
    { id: 'luxury_bath', label: 'Spa Bathroom & Wetroom', icon: '🛁' },
    { id: 'walkin_closet', label: 'Walk-In Dressing Suite', icon: '👔' },
    { id: 'sunroom_patio', label: 'Sunroom & Lanai Patio', icon: '🌿' },
    { id: 'commercial_office', label: 'Modern Office / Studio', icon: '💼' },
    { id: 'modern_villa', label: 'Whole-Villa Facade', icon: '🏛️' },
  ];

  const atmospheres: { id: LightingAtmosphere; label: string; icon: JSX.Element; desc: string }[] = [
    { id: 'morning_sun', label: 'Morning Natural Sunlight', icon: <Sun className="w-4 h-4 text-amber-400" />, desc: 'Crisp soft daylight with delicate linear shadows' },
    { id: 'golden_hour', label: 'Golden Hour Dusk', icon: <Sun className="w-4 h-4 text-orange-500" />, desc: 'Warm dramatic low-angle ambient sunset glow' },
    { id: 'moody_night', label: 'Architectural Night', icon: <Moon className="w-4 h-4 text-indigo-400" />, desc: '3000K indirect cove LEDs and outdoor landscape uplighting' },
    { id: 'architectural_studio', label: 'Studio Precision', icon: <Compass className="w-4 h-4 text-cyan-400" />, desc: 'Balanced high-CRI white light with crisp material definition' },
  ];

  const handleSelectPreset = (preset: AIDesignPreset) => {
    setActivePreset(preset);
    setSelectedRoomType(preset.roomType);
    setSelectedStyle(preset.style);
    setSelectedAtmosphere(preset.atmosphere);
    setCustomPrompt(preset.prompt);
    setCurrentImage(preset.previewUrl);
  };

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    try {
      const styleMeta = ARCHITECTURAL_STYLE_DETAILS[selectedStyle];
      const constructedPrompt = customPrompt.trim()
        ? customPrompt
        : `Ultra-photorealistic architectural interior design of a ${selectedRoomType.replace('_', ' ')} styled in ${styleMeta.title}. Dimensions: ${roomDimensions.width}ft x ${roomDimensions.length}ft with ${roomDimensions.ceilingHeight}ft high ceilings. Featuring ${styleMeta.recommendedMaterials}, floor-to-ceiling ultra-slim aluminum glass systems, bespoke custom millwork, ${selectedAtmosphere.replace('_', ' ')} lighting, 8k luxury architectural magazine photography, octane render, pristine detailing.`;

      // Use Gemini image generation if available
      try {
        const generatedBase64 = await geminiService.generateImageWithFlash(constructedPrompt);
        if (generatedBase64) {
          setCurrentImage(generatedBase64);
        }
      } catch (err) {
        console.warn('Falling back to high-res architectural preset image:', err);
        // Fallback to high quality matching preset image
        const match = AI_DESIGN_PRESETS.find(p => p.roomType === selectedRoomType) || AI_DESIGN_PRESETS[0];
        setCurrentImage(match.previewUrl);
      }
    } catch (e) {
      console.error('Error generating design:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickAddSuggested = (productName: string) => {
    const isDoor = productName.toLowerCase().includes('door') || productName.toLowerCase().includes('wall');
    const isGlass = productName.toLowerCase().includes('glass');
    const isCab = productName.toLowerCase().includes('kitchen') || productName.toLowerCase().includes('wardrobe') || productName.toLowerCase().includes('vanity');

    const newItem: BOMItem = {
      id: `bom-quick-${Date.now()}`,
      itemCode: `LUMI-AI-${Math.floor(1000 + Math.random() * 9000)}`,
      category: isDoor ? 'Doors' : isGlass ? 'Smart Systems' : isCab ? 'Cabinetry' : 'Hardware',
      name: productName,
      description: `Factory-direct customized for ${ARCHITECTURAL_STYLE_DETAILS[selectedStyle].title} ${selectedRoomType} (${roomDimensions.width}ft x ${roomDimensions.length}ft)`,
      dimensions: { width: roomDimensions.width * 304.8, height: roomDimensions.ceilingHeight * 304.8, depth: 150 },
      material: ARCHITECTURAL_STYLE_DETAILS[selectedStyle].recommendedMaterials,
      finish: 'Matte Black Anodized / Sand Gold Accents',
      glass: 'Dual Pane Low-E Argon Tempered',
      hardware: 'German Siegenia / Blum Soft-close',
      quantity: 1,
      unitFactoryPriceUSD: Math.round(activePreset.estimatedCost * 0.38),
      traditionalRetailPriceUSD: Math.round(activePreset.estimatedCost * 0.95),
      weightKg: 280,
      volumeCBM: 1.4,
      hsCode: isDoor ? '7610.10.00' : isGlass ? '7007.29.00' : '9403.40.00',
      leadTimeDays: 21,
    };

    onAddToBOM(newItem);
    setAddedItemCode(productName);
    setTimeout(() => setAddedItemCode(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-850 to-neutral-900 border border-neutral-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              TrueArtAvatar Arch3D Design Engine
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              AI Space Customizer & Visual Generator
            </h2>
            <p className="text-neutral-400 text-sm mt-1 max-w-2xl">
              Configure room geometries, architectural aesthetic styles, and natural lighting moods. Instantly generate factory-accurate photorealistic spatial renderings and map directly to direct-to-manufacturer production specs.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onOpen3D({ selectedRoomType, selectedStyle, selectedAtmosphere, roomDimensions })}
              className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white text-sm font-medium transition-all flex items-center gap-2 shadow-sm"
            >
              <Eye className="w-4 h-4 text-cyan-400" />
              Launch 3D Room
            </button>
            <button
              onClick={handleGenerateAI}
              disabled={isGenerating}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-semibold text-sm transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Generating Render...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Render with TrueArtAvatar AI
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Controls + Visual Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Spatial & Aesthetic Controls (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* 1. Room Type Selector */}
          <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Home className="w-4 h-4 text-amber-400" />
              1. Select Space / Room Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {roomTypes.map((rt) => (
                <button
                  key={rt.id}
                  onClick={() => setSelectedRoomType(rt.id)}
                  className={`p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center gap-2.5 ${
                    selectedRoomType === rt.id
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300 shadow-sm'
                      : 'bg-neutral-800/60 border-neutral-800 text-neutral-300 hover:bg-neutral-800 hover:text-white'
                  }`}
                >
                  <span className="text-base">{rt.icon}</span>
                  <span className="truncate">{rt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Architectural Style Engine */}
          <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-amber-400" />
              2. Architectural Aesthetic Style
            </label>
            <div className="space-y-2">
              {(Object.keys(ARCHITECTURAL_STYLE_DETAILS) as DesignStyle[]).map((st) => {
                const info = ARCHITECTURAL_STYLE_DETAILS[st];
                const isSelected = selectedStyle === st;
                return (
                  <div
                    key={st}
                    onClick={() => setSelectedStyle(st)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500/80 shadow-sm'
                        : 'bg-neutral-800/40 border-neutral-800 hover:bg-neutral-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-semibold ${isSelected ? 'text-amber-300' : 'text-white'}`}>
                        {info.title}
                      </span>
                      <div className="flex items-center gap-1">
                        {info.colors.map((c, i) => (
                          <div key={i} className="w-3.5 h-3.5 rounded-full border border-black/40" style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{info.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Spatial Dimensions & Lighting */}
          <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-amber-400" />
              3. Spatial Geometry & Light Mood
            </label>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <span className="text-[11px] text-neutral-400">Width (ft)</span>
                <input
                  type="number"
                  value={roomDimensions.width}
                  onChange={(e) => setRoomDimensions({ ...roomDimensions, width: Number(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-white text-xs font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <span className="text-[11px] text-neutral-400">Length (ft)</span>
                <input
                  type="number"
                  value={roomDimensions.length}
                  onChange={(e) => setRoomDimensions({ ...roomDimensions, length: Number(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-white text-xs font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <span className="text-[11px] text-neutral-400">Ceiling Height (ft)</span>
                <input
                  type="number"
                  value={roomDimensions.ceilingHeight}
                  onChange={(e) => setRoomDimensions({ ...roomDimensions, ceilingHeight: Number(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-white text-xs font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-[11px] text-neutral-400">Lighting Ambience</span>
              <div className="grid grid-cols-2 gap-2">
                {atmospheres.map((atm) => (
                  <button
                    key={atm.id}
                    onClick={() => setSelectedAtmosphere(atm.id)}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-all flex items-center gap-2 ${
                      selectedAtmosphere === atm.id
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-neutral-800/60 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {atm.icon}
                    <span className="truncate">{atm.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom AI Prompt Override */}
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] text-neutral-400">Custom Architectural Prompt / Details</span>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. Include a 20ft hydraulic sliding glass pocket door facing garden with integrated linear LED ceiling strips and matte gunmetal finishes..."
                rows={2}
                className="w-full p-3 bg-neutral-800/80 border border-neutral-700 rounded-xl text-neutral-200 text-xs focus:border-amber-500 focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Visual Stage & Preset Gallery (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Visual Stage Card */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl relative group">
            {/* Image Container */}
            <div className="relative aspect-[16/10] bg-neutral-950 flex items-center justify-center overflow-hidden">
              <img
                src={currentImage}
                alt="AI Generated Architectural Render"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />

              {/* Floating Status Badges */}
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  TrueArtAvatar 8K Spatial Render
                </span>
                <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-amber-300 text-xs font-semibold">
                  {ARCHITECTURAL_STYLE_DETAILS[selectedStyle].title}
                </span>
                <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-neutral-300 text-xs">
                  {roomDimensions.width}′ × {roomDimensions.length}′ × {roomDimensions.ceilingHeight}′
                </span>
              </div>

              {/* Bottom Actions Overlay */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <div className="text-white">
                  <div className="text-xs text-neutral-300 font-mono">BOM Estimate (Factory Direct):</div>
                  <div className="text-xl font-bold text-amber-400">
                    ${activePreset.estimatedCost.toLocaleString()} <span className="text-xs text-neutral-400 line-through font-normal">${Math.round(activePreset.estimatedCost * 1.55).toLocaleString()} US Retail</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    className="p-2.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white transition-all"
                    title="Share Design Link"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                  </button>
                  <a
                    href={currentImage}
                    target="_blank"
                    rel="noreferrer"
                    download="TrueArtAvatar-Arch3D-Render.jpg"
                    className="p-2.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white transition-all"
                    title="Download Render"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => onOpen3D({ selectedRoomType, selectedStyle, selectedAtmosphere, roomDimensions })}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs flex items-center gap-1.5 shadow-md"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Open 3D Viewer
                  </button>
                </div>
              </div>
            </div>

            {/* Suggested Sourcing Bill of Materials */}
            <div className="p-5 bg-neutral-900 border-t border-neutral-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-amber-400" />
                  Direct-to-Manufacturer Sourcing Elements
                </span>
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  30-40% Factory Direct Cost Advantage
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {activePreset.suggestedProducts.map((prod, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/80 flex flex-col justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-white">{prod}</div>
                      <div className="text-[11px] text-neutral-400 mt-0.5">Custom fabricated to room specs</div>
                    </div>
                    <button
                      onClick={() => handleQuickAddSuggested(prod)}
                      className={`w-full py-1.5 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                        addedItemCode === prod
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                          : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {addedItemCode === prod ? (
                        <>
                          <Check className="w-3 h-3" />
                          Added to BOM!
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3" />
                          Add to Project BOM
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Preset Gallery Carousel */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                Explore Curated Architectural Presets
              </span>
              <span className="text-xs text-neutral-500">1-Click Apply Specification</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {AI_DESIGN_PRESETS.map((preset) => (
                <div
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`rounded-xl border overflow-hidden cursor-pointer group transition-all relative ${
                    activePreset.id === preset.id
                      ? 'border-amber-500 ring-2 ring-amber-500/20'
                      : 'border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <div className="aspect-[4/3] bg-neutral-950 relative overflow-hidden">
                    <img
                      src={preset.previewUrl}
                      alt={preset.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <p className="text-[11px] font-semibold text-white truncate">{preset.title}</p>
                      <p className="text-[10px] text-amber-400 font-mono">${preset.estimatedCost.toLocaleString()} BOM</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
