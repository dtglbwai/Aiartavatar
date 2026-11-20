import React, { useState } from 'react';
import {
  Sparkles,
  Layers,
  Check,
  Plus,
  Sliders,
  DollarSign,
  Maximize2,
  Package,
  Wrench,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import {
  CabinetryCategory,
  CabinetMaterial,
  CountertopMaterial,
  HardwareBrand,
  BOMItem,
} from '../types';

interface CabinetryMillworkStudioProps {
  onAddToBOM: (item: BOMItem) => void;
  onOpen3D: (cabinetData: any) => void;
}

export const CabinetryMillworkStudio: React.FC<CabinetryMillworkStudioProps> = ({ onAddToBOM, onOpen3D }) => {
  const [category, setCategory] = useState<CabinetryCategory>('kitchen_island');
  const [carcaseMaterial, setCarcaseMaterial] = useState<CabinetMaterial>('birch_plywood_pet');
  const [countertop, setCountertop] = useState<CountertopMaterial>('calacatta_gold_quartz');
  const [hardware, setHardware] = useState<HardwareBrand>('blum_tandembox');
  const [widthMm, setWidthMm] = useState<number>(3600);
  const [heightMm, setHeightMm] = useState<number>(920);
  const [depthMm, setDepthMm] = useState<number>(1100);
  const [hasServoDriveMotorized, setHasServoDriveMotorized] = useState<boolean>(true);
  const [hasIntegratedLEDChannels, setHasIntegratedLEDChannels] = useState<boolean>(true);
  const [hasWaterfallEdge, setHasWaterfallEdge] = useState<boolean>(true);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const categories: { id: CabinetryCategory; title: string; subtitle: string; icon: string; defaultDim: { w: number; h: number; d: number } }[] = [
    {
      id: 'kitchen_island',
      title: 'Chef Kitchen Island & Waterfall',
      subtitle: 'Handleless Gola profile with deep cookware drawers & breakfast bar',
      icon: '🍳',
      defaultDim: { w: 3600, h: 920, d: 1100 },
    },
    {
      id: 'floor_to_ceiling_pantry',
      title: 'Floor-to-Ceiling Appliance Tower',
      subtitle: 'Salice Exedra pocket doors concealing oven suites & pull-out larders',
      icon: '🏢',
      defaultDim: { w: 2400, h: 2750, d: 650 },
    },
    {
      id: 'walk_in_wardrobe',
      title: 'Master Walk-In Wardrobe Suite',
      subtitle: 'Aluminum frame glass doors, velvet watch trays & motorized garment rails',
      icon: '👔',
      defaultDim: { w: 4200, h: 2600, d: 600 },
    },
    {
      id: 'floating_vanity',
      title: 'Floating Spa Double Vanity',
      subtitle: 'Integrated undermount quartz basins & ambient LED toe-kick lighting',
      icon: '🛁',
      defaultDim: { w: 1800, h: 580, d: 550 },
    },
    {
      id: 'fluted_display',
      title: 'Fluted Glass Display & Bar Cabinet',
      subtitle: 'Tempered reeded glass fronts with warm 3000K vertical edge illumination',
      icon: '🍷',
      defaultDim: { w: 2000, h: 2400, d: 450 },
    },
    {
      id: 'mudroom_entryway',
      title: 'Mudroom Lockers & Bench Seating',
      subtitle: 'Solid oak bench, shoe drawers, and concealed coat cubbies',
      icon: '👞',
      defaultDim: { w: 2800, h: 2400, d: 500 },
    },
  ];

  const materials: { id: CabinetMaterial; name: string; tag: string; description: string; baseRate: number; color: string }[] = [
    {
      id: 'birch_plywood_pet',
      name: 'CARB P2 Birch Plywood + PET Matte',
      tag: 'Zero VOC & Moisture Resistant',
      description: 'Formaldehyde-free multi-ply Russian birch with anti-fingerprint thermal healing PET surface.',
      baseRate: 480,
      color: '#2B2B2B',
    },
    {
      id: 'natural_walnut_veneer',
      name: 'Natural Smoked Walnut Wood Veneer',
      tag: 'Bookmatched Grain',
      description: 'Quarter-cut European walnut veneer bonded to E0 moisture-resistant MDF core with matte polyurethane.',
      baseRate: 620,
      color: '#4A2E18',
    },
    {
      id: 'white_oak_fluted',
      name: 'White Oak Fluted 3D Reeded Panels',
      tag: 'Architectural Texture',
      description: 'Solid white oak precision CNC fluted profiles with natural ultra-matte clear seal.',
      baseRate: 680,
      color: '#C4A482',
    },
    {
      id: 'black_aluminum_reeded',
      name: 'Black Aluminum Frame + Reeded Glass',
      tag: 'Slim Minimalist Profile',
      description: '20mm black anodized aerospace aluminum door frames with tempered ribbed glass inserts.',
      baseRate: 740,
      color: '#1C1C1E',
    },
    {
      id: 'acrylic_ultra_gloss',
      name: 'German Senosan Ultra-Gloss Acrylic',
      tag: 'Mirror Reflection',
      description: 'Glass-effect mirror gloss acrylic face with laser zero-joint edgebanding.',
      baseRate: 510,
      color: '#E5E7EB',
    },
  ];

  const countertops: { id: CountertopMaterial; name: string; tag: string; thickness: string; desc: string }[] = [
    { id: 'calacatta_gold_quartz', name: 'Calacatta Gold Engineered Quartz', tag: 'Stain & Heat Proof', thickness: '20mm / 40mm Mitered', desc: 'Dramatic gold and grey veining on pristine white background' },
    { id: 'nero_marquina_porcelain', name: 'Nero Marquina Sintered Stone', tag: 'Zero Porosity', thickness: '12mm / 20mm', desc: 'Deep black with striking white lightning veins, UV & scratch proof' },
    { id: 'statuary_white_sintered', name: 'Statuary White Bookmatch Slab', tag: 'Continuous Vein Flow', thickness: '20mm', desc: 'Seamless continuous vein pattern running across waterfall drops' },
    { id: 'brushed_stainless_steel', name: 'Brushed Marine Stainless Steel', tag: 'Commercial Chef Grade', thickness: '3mm Solid Plate', desc: 'Integrated welded seamless sinks with satin directional grain' },
    { id: 'solid_walnut_butcherblock', name: 'End-Grain Solid Walnut Butcherblock', tag: 'Organic Warmth', thickness: '50mm', desc: 'Hand-finished food-safe organic oil treatment' },
  ];

  const hardwareOptions: { id: HardwareBrand; name: string; desc: string; warranty: string }[] = [
    { id: 'blum_tandembox', name: 'Blum Legrabox / Tandembox (Austria)', desc: 'Full-extension concealed undermount runners with soft-close motion control', warranty: 'Lifetime Warranty' },
    { id: 'hettich_sensys', name: 'Hettich Sensys + AvanTech YOU (Germany)', desc: 'Integrated silent damping with slim 13mm drawer side profiles', warranty: 'Lifetime Warranty' },
    { id: 'grass_tiomos', name: 'Grass Tiomos Concealed Hinges (Austria)', desc: '3-tier adjustable continuous damping with click-on toolless assembly', warranty: 'Lifetime Warranty' },
    { id: 'salice_futura', name: 'Salice Exedra 2 Pocket Doors (Italy)', desc: 'Patented smooth sliding and pivoting door mechanisms into side pockets', warranty: '25-Year Guarantee' },
  ];

  // Dynamic Price Calculation
  const linearMeters = widthMm / 1000;
  const baseRate = materials.find(m => m.id === carcaseMaterial)?.baseRate || 500;
  const countertopAddon = (category === 'kitchen_island' || category === 'floating_vanity')
    ? (hasWaterfallEdge ? 650 : 350)
    : 0;
  const servoCost = hasServoDriveMotorized ? 420 : 0;
  const ledCost = hasIntegratedLEDChannels ? 280 : 0;

  const factoryPriceUSD = Math.round(linearMeters * baseRate + countertopAddon + servoCost + ledCost);
  const retailPriceUSD = Math.round(factoryPriceUSD * 2.6);
  const totalWeightKg = Math.round(linearMeters * 85 + (hasWaterfallEdge ? 90 : 0));
  const totalVolumeCBM = Number(((widthMm * heightMm * depthMm) / 1000000000).toFixed(2));

  const handleSelectCategory = (cat: typeof categories[0]) => {
    setCategory(cat.id);
    setWidthMm(cat.defaultDim.w);
    setHeightMm(cat.defaultDim.h);
    setDepthMm(cat.defaultDim.d);
  };

  const handleAddCabinetry = () => {
    const activeCat = categories.find(c => c.id === category);
    const activeMat = materials.find(m => m.id === carcaseMaterial);

    const newItem: BOMItem = {
      id: `bom-cab-${Date.now()}`,
      itemCode: `LUMI-CAB-${Math.floor(1000 + Math.random() * 9000)}`,
      category: 'Cabinetry',
      name: `${activeCat?.title || 'Custom Cabinetry'} (${widthMm}mm × ${heightMm}mm)`,
      description: `${widthMm}W × ${heightMm}H × ${depthMm}D mm, ${activeMat?.name}, Hardware: ${hardware.replace(/_/g, ' ')}`,
      dimensions: { width: widthMm, height: heightMm, depth: depthMm },
      material: `${activeMat?.name} (CARB P2 & EPA TSCA Title VI Certified)`,
      finish: activeMat?.name || 'Matte PET',
      hardware: `${hardwareOptions.find(h => h.id === hardware)?.name}`,
      quantity: 1,
      unitFactoryPriceUSD: factoryPriceUSD,
      traditionalRetailPriceUSD: retailPriceUSD,
      weightKg: totalWeightKg,
      volumeCBM: totalVolumeCBM,
      hsCode: '9403.40.00 (Wooden Furniture - Kitchen/Storage)',
      leadTimeDays: 28,
      customNotes: `${hasWaterfallEdge ? 'Mitered Waterfall Edge Countertop Included; ' : ''}${hasServoDriveMotorized ? 'Blum Servo-Drive Motorized Push-to-Open; ' : ''}${hasIntegratedLEDChannels ? 'Pre-milled 45° LED Strips (3000K); ' : ''}`,
    };

    onAddToBOM(newItem);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Package className="w-3.5 h-3.5" />
            Whole-Home Architectural Millwork
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Custom Cabinetry & Millwork Studio
          </h2>
          <p className="text-neutral-400 text-sm mt-1 max-w-2xl">
            Configure full-height appliance towers, chef kitchen islands with waterfall countertops, luxury dressing rooms, and fluted glass bars with Blum/Hettich Austrian precision mechanics.
          </p>
        </div>

        <button
          onClick={() => onOpen3D({ category, carcaseMaterial, countertop, widthMm, heightMm, depthMm })}
          className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white text-xs font-semibold transition-all flex items-center gap-2 self-start md:self-auto"
        >
          <Maximize2 className="w-4 h-4 text-purple-400" />
          3D Millwork Cross-Section
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Configuration Inputs (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Category Selection */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-purple-400" />
              1. Select Millwork Unit / Space
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {categories.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <div
                    key={cat.id}
                    onClick={() => handleSelectCategory(cat)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? 'bg-purple-500/10 border-purple-500 ring-1 ring-purple-500/30'
                        : 'bg-neutral-800/40 border-neutral-800 hover:bg-neutral-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{cat.icon}</span>
                      <h4 className={`text-xs font-bold ${isSelected ? 'text-purple-300' : 'text-white'}`}>
                        {cat.title}
                      </h4>
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-relaxed">{cat.subtitle}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Carcase & Door Panel Materials */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              2. Carcase Core & Door Panel Materials
            </label>

            <div className="space-y-2.5">
              {materials.map((mat) => {
                const isSelected = carcaseMaterial === mat.id;
                return (
                  <div
                    key={mat.id}
                    onClick={() => setCarcaseMaterial(mat.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-purple-500/15 border-purple-500 text-purple-200'
                        : 'bg-neutral-800/40 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-md border border-white/20 shrink-0" style={{ backgroundColor: mat.color }} />
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-2">
                          {mat.name}
                          <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 text-purple-300 font-mono border border-neutral-700">
                            {mat.tag}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-0.5">{mat.description}</p>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-purple-400 shrink-0" />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Dimensions & Countertops */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-purple-400" />
              3. Dimensional Geometry & Stone Slabs
            </label>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <span className="text-[11px] text-neutral-400">Width (mm)</span>
                <input
                  type="number"
                  step={50}
                  value={widthMm}
                  onChange={(e) => setWidthMm(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-white text-xs font-mono focus:border-purple-500 focus:outline-none"
                />
              </div>
              <div>
                <span className="text-[11px] text-neutral-400">Height (mm)</span>
                <input
                  type="number"
                  step={50}
                  value={heightMm}
                  onChange={(e) => setHeightMm(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-white text-xs font-mono focus:border-purple-500 focus:outline-none"
                />
              </div>
              <div>
                <span className="text-[11px] text-neutral-400">Depth (mm)</span>
                <input
                  type="number"
                  step={50}
                  value={depthMm}
                  onChange={(e) => setDepthMm(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-white text-xs font-mono focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Countertop Selection */}
            {(category === 'kitchen_island' || category === 'floating_vanity') && (
              <div className="space-y-2 pt-2 border-t border-neutral-800">
                <span className="text-xs text-neutral-400">Countertop Stone Selection</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {countertops.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCountertop(c.id)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                        countertop === c.id
                          ? 'bg-purple-500/20 border-purple-500 text-purple-200'
                          : 'bg-neutral-800/60 border-neutral-800 text-neutral-300 hover:text-white'
                      }`}
                    >
                      <div className="font-semibold text-white truncate">{c.name}</div>
                      <div className="text-[10px] text-neutral-400 mt-0.5">{c.tag} • {c.thickness}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Hardware Mechanics & Live Quotation (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Hardware & Automation Specs */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
              <Wrench className="w-4 h-4 text-purple-400" />
              Internal Hardware & Smart Mechanics
            </h3>

            <div className="space-y-2">
              {hardwareOptions.map((h) => (
                <div
                  key={h.id}
                  onClick={() => setHardware(h.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    hardware === h.id
                      ? 'bg-purple-500/10 border-purple-500 text-purple-300'
                      : 'bg-neutral-800/40 border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{h.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 text-emerald-400 font-mono">
                      {h.warranty}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-1">{h.desc}</p>
                </div>
              ))}
            </div>

            {/* Smart Addons Checklist */}
            <div className="space-y-2 pt-2 border-t border-neutral-800">
              <label className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/80 flex items-center justify-between cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-white">Blum Servo-Drive Motorized Push-to-Open</div>
                  <div className="text-[10px] text-neutral-400">Touch drawer or kick toe to electronically open</div>
                </div>
                <input
                  type="checkbox"
                  checked={hasServoDriveMotorized}
                  onChange={(e) => setHasServoDriveMotorized(e.target.checked)}
                  className="w-4 h-4 accent-purple-500 rounded cursor-pointer"
                />
              </label>

              <label className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/80 flex items-center justify-between cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-white">Integrated 45° LED Strip Channels (3000K)</div>
                  <div className="text-[10px] text-neutral-400">Pre-routed diffuser aluminum profile with micro-switch</div>
                </div>
                <input
                  type="checkbox"
                  checked={hasIntegratedLEDChannels}
                  onChange={(e) => setHasIntegratedLEDChannels(e.target.checked)}
                  className="w-4 h-4 accent-purple-500 rounded cursor-pointer"
                />
              </label>

              <label className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/80 flex items-center justify-between cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-white">Mitered Waterfall Edge Countertop Drop</div>
                  <div className="text-[10px] text-neutral-400">Seamless 45° bookmatched end panels dropping to floor</div>
                </div>
                <input
                  type="checkbox"
                  checked={hasWaterfallEdge}
                  onChange={(e) => setHasWaterfallEdge(e.target.checked)}
                  className="w-4 h-4 accent-purple-500 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div>
                <span className="text-[11px] font-mono text-neutral-400">HS CODE 9403.40.00</span>
                <div className="text-xs font-bold text-white">Direct Wooden Millwork</div>
              </div>
              <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                Factory Sourced
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-neutral-400">
                <span>Linear Span & Volume:</span>
                <span className="text-white font-mono">{linearMeters.toFixed(1)}m ({totalVolumeCBM} CBM)</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Estimated Packaged Weight:</span>
                <span className="text-white font-mono">{totalWeightKg} kg</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Production Lead Time:</span>
                <span className="text-white font-mono">25–28 Working Days</span>
              </div>
            </div>

            {/* Cost Comparison */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="text-xs text-neutral-400">Direct Factory Cost</div>
                  <div className="text-3xl font-extrabold text-amber-400 font-mono tracking-tight">
                    ${factoryPriceUSD.toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-neutral-500">Retail Showroom Markup</div>
                  <div className="text-base text-neutral-400 line-through font-mono">
                    ${retailPriceUSD.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" />
                Estimated Direct Savings: ${(retailPriceUSD - factoryPriceUSD).toLocaleString()} (61% Off)
              </div>
            </div>

            {/* Submit to BOM */}
            <button
              onClick={handleAddCabinetry}
              className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg ${
                isAdded
                  ? 'bg-emerald-500 text-black shadow-emerald-500/20'
                  : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-amber-500/20'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Bill of Materials!
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add Millwork to Project BOM
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
