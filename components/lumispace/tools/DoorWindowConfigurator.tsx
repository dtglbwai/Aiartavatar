import React, { useState } from 'react';
import {
  DoorClosed,
  Layers,
  ShieldCheck,
  Zap,
  Check,
  Plus,
  Compass,
  FileCheck,
  Info,
  Sliders,
  DollarSign,
  Maximize2,
  Wind,
  Volume2,
} from 'lucide-react';
import {
  DoorSystemType,
  WindowSystemType,
  ProfileMaterial,
  ProfileFinish,
  GlassSpecification,
  BOMItem,
} from '../types';

interface DoorWindowConfiguratorProps {
  onAddToBOM: (item: BOMItem) => void;
  onOpen3D: (systemData: any) => void;
}

export const DoorWindowConfigurator: React.FC<DoorWindowConfiguratorProps> = ({ onAddToBOM, onOpen3D }) => {
  const [activeTab, setActiveTab] = useState<'doors' | 'windows'>('doors');
  const [doorType, setDoorType] = useState<DoorSystemType>('hydraulic_sliding');
  const [windowType, setWindowType] = useState<WindowSystemType>('tilt_turn_casement');
  const [panelCount, setPanelCount] = useState<number>(4);
  const [widthMm, setWidthMm] = useState<number>(4800);
  const [heightMm, setHeightMm] = useState<number>(2800);
  const [profileMaterial, setProfileMaterial] = useState<ProfileMaterial>('aluminum_6063_t6');
  const [profileFinish, setProfileFinish] = useState<ProfileFinish>('matte_black_anodized');
  const [glassSpec, setGlassSpec] = useState<GlassSpecification>('dual_low_e');
  const [isHurricaneRated, setIsHurricaneRated] = useState<boolean>(true);
  const [isSoundproofSTC42, setIsSoundproofSTC42] = useState<boolean>(true);
  const [isMotorizedSmartTrack, setIsMotorizedSmartTrack] = useState<boolean>(false);
  const [isAdded, setIsAdded] = useState(false);

  // Door Types Catalog
  const doorSystems: { id: DoorSystemType; name: string; tag: string; description: string; basePricePerSqm: number; icon: string }[] = [
    {
      id: 'hydraulic_sliding',
      name: 'Hydraulic Soft-Close Sliding Door',
      tag: 'Ultra-Slim 21mm Sightline',
      description: 'Concealed hydraulic damping pistons prevent slam, recessed floor track with drain slope.',
      basePricePerSqm: 250,
      icon: '🚪',
    },
    {
      id: 'lift_slide',
      name: 'Lift & Slide Heavy Duty System',
      tag: '300kg/leaf Capacity',
      description: 'German hardware lever lifts door off dual EPDM gaskets for frictionless glide & airtight seal.',
      basePricePerSqm: 280,
      icon: '🏗️',
    },
    {
      id: 'bifold_accordion',
      name: 'Panoramic Bi-Fold Accordion Wall',
      tag: 'Zero-Step ADA Flush Sill',
      description: '3 to 8 leaf continuous hinge folding leaves that tuck neatly against wall for 95% clear opening.',
      basePricePerSqm: 270,
      icon: '🪗',
    },
    {
      id: 'french_casement',
      name: 'Modern French Patio Casement',
      tag: 'Traditional Elegance',
      description: 'Double swing-out doors with multi-point perimeter locking and custom internal muntin bars.',
      basePricePerSqm: 220,
      icon: '🏛️',
    },
    {
      id: 'sensor_automatic',
      name: 'Motorized Sensor Sliding Door',
      tag: 'Smart Automation',
      description: 'Brushless DC motor with radar motion detection, infrared anti-pinch, and mobile app control.',
      basePricePerSqm: 380,
      icon: '⚡',
    },
    {
      id: 'hurricane_impact',
      name: 'Hurricane Impact Structural Door',
      tag: 'Miami-Dade NOA Rated',
      description: 'Heavy structural aluminum reinforcement (2.5mm wall) with SentryGlas Plus laminated glass.',
      basePricePerSqm: 340,
      icon: '🌪️',
    },
    {
      id: 'panic_emergency',
      name: 'Commercial Exit / Panic Hardware Door',
      tag: 'Life Safety Code',
      description: 'UL-listed push crash bar with electric strike release and panic exit certification.',
      basePricePerSqm: 290,
      icon: '🚨',
    },
  ];

  // Window Types Catalog
  const windowSystems: { id: WindowSystemType; name: string; tag: string; description: string; basePricePerSqm: number; icon: string }[] = [
    {
      id: 'tilt_turn_casement',
      name: 'German Tilt & Turn System',
      tag: 'Dual-Axis Micro-Ventilation',
      description: 'Tilts inwards at top for safe draft-free ventilation, swings open 180° for effortless cleaning.',
      basePricePerSqm: 210,
      icon: '🪟',
    },
    {
      id: 'panoramic_fixed',
      name: 'Architectural Fixed Picture Glass',
      tag: 'Unobstructed Vista',
      description: 'Frameless glass edge design maximizing solar daylight transmission with ultra-low U-factor.',
      basePricePerSqm: 160,
      icon: '🖼️',
    },
    {
      id: 'smart_pdlc_glass',
      name: 'Switchable PDLC Smart Glass Window',
      tag: 'Instant Electrochromic Privacy',
      description: 'Electrically switchable liquid crystal interlayer switches from transparent to frosted in <15ms.',
      basePricePerSqm: 360,
      icon: '💡',
    },
    {
      id: 'awning_hopper',
      name: 'Awning & Hopper Weather Window',
      tag: 'Rain-Proof Ventilation',
      description: 'Top-hinged sash opens outward allowing fresh airflow during rainstorms without water ingress.',
      basePricePerSqm: 190,
      icon: '🌧️',
    },
    {
      id: 'sash_hung',
      name: 'Double-Hung Vertical Slider',
      tag: 'Counterbalance Springs',
      description: 'Smooth vertical gliding sashes with spiral balance torsion springs and tilt-in latch for cleaning.',
      basePricePerSqm: 200,
      icon: '↕️',
    },
    {
      id: 'geometric_arched',
      name: 'Custom Curved & Arched Geometric',
      tag: 'Precision CNC Extrusion',
      description: 'CNC roll-bent aluminum frame custom fabricated to architectural arch radius templates.',
      basePricePerSqm: 310,
      icon: '📐',
    },
  ];

  const finishes: { id: ProfileFinish; name: string; color: string; desc: string }[] = [
    { id: 'matte_black_anodized', name: 'Matte Black Anodized', color: '#1C1C1E', desc: '25-micron electro-deposition marine grade' },
    { id: 'champagne_bronze', name: 'Champagne Bronze', color: '#8C6D46', desc: 'Luxury architectural metallic coating' },
    { id: 'brushed_gunmetal', name: 'Brushed Gunmetal', color: '#3A3D40', desc: 'PVD brushed titanium texture' },
    { id: 'walnut_woodgrain', name: 'Walnut Woodgrain Sublimation', color: '#4A2E18', desc: 'Italian heat-transfer 3D wood grain' },
    { id: 'pure_white_ral9016', name: 'Pure White (RAL 9016)', color: '#F4F4F4', desc: 'AkzoNobel architectural fluorocarbon powder' },
    { id: 'sand_gold', name: 'Sand Gold Anodized', color: '#C8A86B', desc: 'Subtle warm champagne satin finish' },
  ];

  const glasses: { id: GlassSpecification; name: string; uFactor: string; desc: string }[] = [
    { id: 'dual_low_e', name: 'Dual Pane Low-E + Argon (6+16Ar+6)', uFactor: 'U-0.24', desc: 'Standard energy efficiency with tempered safety glass' },
    { id: 'triple_pane_argon', name: 'Triple Pane Low-E + Argon (6+12Ar+6+12Ar+6)', uFactor: 'U-0.16', desc: 'Severe climate insulation & zero condensation' },
    { id: 'hurricane_laminated', name: 'Hurricane Impact SentryGlas (6+1.52SGP+6)', uFactor: 'U-0.22', desc: 'Missile impact resistant & anti-burglary certified' },
    { id: 'smart_pdlc_switchable', name: 'PDLC Smart Switchable Privacy Glass', uFactor: 'U-0.26', desc: 'Instant electric privacy control via wall switch or app' },
    { id: 'fluted_reeded', name: 'Fluted Reeded Architectural Texture', uFactor: 'U-0.28', desc: 'Decorative vertical ribbing diffusing direct glare' },
  ];

  // Dynamic Price Calculation
  const areaSqm = (widthMm * heightMm) / 1000000;
  const currentBaseRate = activeTab === 'doors'
    ? (doorSystems.find(d => d.id === doorType)?.basePricePerSqm || 250)
    : (windowSystems.find(w => w.id === windowType)?.basePricePerSqm || 200);

  let materialMultiplier = profileMaterial === 'aluminum_6063_t6' ? 1.0 : profileMaterial === 'heavy_upvc' ? 0.85 : 1.35;
  let glassMultiplier = glassSpec === 'triple_pane_argon' ? 1.25 : glassSpec === 'hurricane_laminated' ? 1.4 : glassSpec === 'smart_pdlc_switchable' ? 1.9 : 1.0;
  let addonCost = (isHurricaneRated ? 350 : 0) + (isSoundproofSTC42 ? 220 : 0) + (isMotorizedSmartTrack ? 750 : 0);

  const factoryPriceUSD = Math.round(areaSqm * currentBaseRate * materialMultiplier * glassMultiplier + addonCost);
  const retailPriceUSD = Math.round(factoryPriceUSD * 2.45);
  const totalWeightKg = Math.round(areaSqm * 38 + panelCount * 12);
  const totalVolumeCBM = Number(((widthMm * heightMm * 200) / 1000000000).toFixed(2));

  const handleAddConfiguredSystem = () => {
    const isDoor = activeTab === 'doors';
    const systemName = isDoor
      ? doorSystems.find(d => d.id === doorType)?.name || 'Custom Door'
      : windowSystems.find(w => w.id === windowType)?.name || 'Custom Window';

    const newItem: BOMItem = {
      id: `bom-sys-${Date.now()}`,
      itemCode: `LUMI-${isDoor ? 'DR' : 'WN'}-${Math.floor(1000 + Math.random() * 9000)}`,
      category: isDoor ? 'Doors' : 'Windows',
      name: `${systemName} (${panelCount} Panels)`,
      description: `${widthMm}mm × ${heightMm}mm, ${profileMaterial.replace(/_/g, ' ')}, ${profileFinish.replace(/_/g, ' ')}, ${glassSpec.replace(/_/g, ' ')}`,
      dimensions: { width: widthMm, height: heightMm, depth: 150 },
      material: `${profileMaterial === 'aluminum_6063_t6' ? '6063-T6 Aerospace Aluminum (Thermal Break 34mm PA66)' : profileMaterial}`,
      finish: finishes.find(f => f.id === profileFinish)?.name || profileFinish,
      glass: glasses.find(g => g.id === glassSpec)?.name || glassSpec,
      hardware: isDoor ? 'German Siegenia / Hoppe Multi-point Lock' : 'German ROTO NT Concealed Hinges',
      quantity: 1,
      unitFactoryPriceUSD: factoryPriceUSD,
      traditionalRetailPriceUSD: retailPriceUSD,
      weightKg: totalWeightKg,
      volumeCBM: totalVolumeCBM,
      hsCode: '7610.10.00 (Aluminum Doors & Windows)',
      leadTimeDays: 21,
      customNotes: `${isHurricaneRated ? 'Miami-Dade Hurricane Impact Certified; ' : ''}${isSoundproofSTC42 ? 'STC 42+ Acoustic Glazed; ' : ''}${isMotorizedSmartTrack ? 'Motorized Smart Automation Integrated; ' : ''}`,
    };

    onAddToBOM(newItem);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <DoorClosed className="w-3.5 h-3.5" />
            Architectural Fenestration Engineering
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            High-Performance Doors & Windows Customizer
          </h2>
          <p className="text-neutral-400 text-sm mt-1 max-w-2xl">
            Engineer hydraulic sliding systems, bi-fold folding walls, smart electrochromic glass, and German tilt-and-turn windows. Calibrated with real-time aerospace-grade aluminum extrusion costing.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center bg-neutral-950 p-1.5 rounded-xl border border-neutral-800 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('doors')}
            className={`px-5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'doors'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <DoorClosed className="w-4 h-4" />
            Door Systems ({doorSystems.length})
          </button>
          <button
            onClick={() => setActiveTab('windows')}
            className={`px-5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'windows'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4" />
            Window Systems ({windowSystems.length})
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: System Selector & Parametric Inputs (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. System Selection */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-cyan-400" />
              1. Choose System Architecture
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(activeTab === 'doors' ? doorSystems : windowSystems).map((sys) => {
                const isSelected = activeTab === 'doors' ? doorType === sys.id : windowType === sys.id;
                return (
                  <div
                    key={sys.id}
                    onClick={() => {
                      if (activeTab === 'doors') setDoorType(sys.id as DoorSystemType);
                      else setWindowType(sys.id as WindowSystemType);
                    }}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'bg-cyan-500/10 border-cyan-500 ring-1 ring-cyan-500/30'
                        : 'bg-neutral-800/40 border-neutral-800 hover:bg-neutral-800/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-base">{sys.icon}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-800 text-cyan-300 font-mono border border-neutral-700">
                          {sys.tag}
                        </span>
                      </div>
                      <h4 className={`text-sm font-bold mt-2 ${isSelected ? 'text-cyan-300' : 'text-white'}`}>
                        {sys.name}
                      </h4>
                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{sys.description}</p>
                    </div>
                    <div className="text-[11px] text-neutral-500 font-mono pt-2 border-t border-neutral-800/80">
                      Base Rate: <span className="text-neutral-300 font-semibold">${sys.basePricePerSqm}/m²</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Geometric Dimensions & Panels */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-cyan-400" />
              2. Dimensions & Panel Topology
            </label>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <span className="text-xs text-neutral-400">Total Width (mm)</span>
                <input
                  type="number"
                  step={50}
                  value={widthMm}
                  onChange={(e) => setWidthMm(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-white text-sm font-mono focus:border-cyan-500 focus:outline-none"
                />
                <span className="text-[10px] text-neutral-500 mt-0.5 block">≈ {(widthMm / 304.8).toFixed(1)} feet</span>
              </div>
              <div>
                <span className="text-xs text-neutral-400">Total Height (mm)</span>
                <input
                  type="number"
                  step={50}
                  value={heightMm}
                  onChange={(e) => setHeightMm(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-white text-sm font-mono focus:border-cyan-500 focus:outline-none"
                />
                <span className="text-[10px] text-neutral-500 mt-0.5 block">≈ {(heightMm / 304.8).toFixed(1)} feet</span>
              </div>
              <div>
                <span className="text-xs text-neutral-400">Number of Leaves / Panels</span>
                <select
                  value={panelCount}
                  onChange={(e) => setPanelCount(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-white text-sm focus:border-cyan-500 focus:outline-none"
                >
                  <option value={1}>1 Panel (Monorail)</option>
                  <option value={2}>2 Panels (Biparting / Dual)</option>
                  <option value={3}>3 Panels (Triple Track)</option>
                  <option value={4}>4 Panels (2×2 Center Split)</option>
                  <option value={5}>5 Panels (Multi-Fold)</option>
                  <option value={6}>6 Panels (Panoramic Wall)</option>
                  <option value={8}>8 Panels (Grand Estate)</option>
                </select>
                <span className="text-[10px] text-neutral-500 mt-0.5 block">
                  Leaf Width: ≈ {Math.round(widthMm / panelCount)}mm
                </span>
              </div>
            </div>
          </div>

          {/* 3. Aluminum Extrusion Finishes & Glass Specs */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              3. Profile Finishes & Glazing Specification
            </label>

            {/* Profile Finish Color Chips */}
            <div className="space-y-2">
              <span className="text-xs text-neutral-400">Frame Finish & Surface Coating</span>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                {finishes.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setProfileFinish(f.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center gap-2.5 ${
                      profileFinish === f.id
                        ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300'
                        : 'bg-neutral-800/60 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                    }`}
                  >
                    <div className="w-4 h-4 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: f.color }} />
                    <span className="truncate font-medium">{f.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Glass Selection */}
            <div className="space-y-2 pt-2">
              <span className="text-xs text-neutral-400">Architectural Glazing Spec</span>
              <div className="space-y-2">
                {glasses.map((g) => (
                  <div
                    key={g.id}
                    onClick={() => setGlassSpec(g.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      glassSpec === g.id
                        ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300'
                        : 'bg-neutral-800/40 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        {g.name}
                        <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 text-emerald-400 font-mono">
                          {g.uFactor}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5">{g.desc}</p>
                    </div>
                    {glassSpec === g.id && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Specs, Real-time BOM Calculation, & Add to Order (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Engineering Performance Badges */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Building Code & Performance Addons
            </h3>

            <div className="space-y-2.5">
              <label className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/80 flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Wind className="w-4 h-4 text-sky-400" />
                  <div>
                    <div className="text-xs font-bold text-white">Miami-Dade Hurricane Impact (NOA)</div>
                    <div className="text-[11px] text-neutral-400">Large missile test (9lb 2x4 @ 50fps) + 70 PSF pressure</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isHurricaneRated}
                  onChange={(e) => setIsHurricaneRated(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
                />
              </label>

              <label className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/80 flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Volume2 className="w-4 h-4 text-purple-400" />
                  <div>
                    <div className="text-xs font-bold text-white">Acoustic Glazing STC 42+ Soundproof</div>
                    <div className="text-[11px] text-neutral-400">Acoustic PVB interlayer blocks highway & airport noise</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isSoundproofSTC42}
                  onChange={(e) => setIsSoundproofSTC42(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
                />
              </label>

              <label className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/80 flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <div>
                    <div className="text-xs font-bold text-white">Motorized Smart Concealed Track Drive</div>
                    <div className="text-[11px] text-neutral-400">Whisper-quiet electric drive with TrueArtAvatar HomeLink & radar</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isMotorizedSmartTrack}
                  onChange={(e) => setIsMotorizedSmartTrack(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Pricing & Production Summary Card */}
          <div className="bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800 rounded-2xl p-6 space-y-5 shadow-2xl relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl" />

            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <span className="text-[11px] font-mono text-neutral-400">HS TARIFF CODE</span>
                <div className="text-xs font-bold text-white">7610.10.00 (Doors & Windows)</div>
              </div>
              <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
                Direct-from-Factory
              </span>
            </div>

            {/* Spec Breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-neutral-400">
                <span>Total Opening Area:</span>
                <span className="text-white font-mono">{areaSqm.toFixed(2)} m² ({(areaSqm * 10.764).toFixed(1)} sq ft)</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Total Weight & Volume:</span>
                <span className="text-white font-mono">{totalWeightKg} kg / {totalVolumeCBM} CBM</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Factory Production Lead Time:</span>
                <span className="text-white font-mono">18–21 Working Days</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Hardware Specification:</span>
                <span className="text-cyan-300 font-medium">German Multi-point + Heavy Rollers</span>
              </div>
            </div>

            {/* Cost Comparison Box */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="text-xs text-neutral-400">TrueArtAvatar Arch3D Factory Cost</div>
                  <div className="text-3xl font-extrabold text-amber-400 font-mono tracking-tight">
                    ${factoryPriceUSD.toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-neutral-500">US/EU Retail Quote</div>
                  <div className="text-base text-neutral-400 line-through font-mono">
                    ${retailPriceUSD.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="text-xs text-emerald-400 font-semibold flex items-center gap-1 pt-1">
                <DollarSign className="w-3.5 h-3.5" />
                Direct Client Savings: ${(retailPriceUSD - factoryPriceUSD).toLocaleString()} ({( (1 - factoryPriceUSD/retailPriceUSD) * 100).toFixed(0)}% Off Retail)
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleAddConfiguredSystem}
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
                    Add Configuration to Project BOM
                  </>
                )}
              </button>

              <button
                onClick={() => onOpen3D({ activeTab, doorType, windowType, widthMm, heightMm, profileFinish, glassSpec })}
                className="w-full py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2"
              >
                <Maximize2 className="w-4 h-4 text-cyan-400" />
                Inspect in Interactive 3D Orbit View
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
