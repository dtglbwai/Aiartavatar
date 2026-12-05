import React, { useState } from 'react';
import {
  Sparkles,
  DoorClosed,
  Package,
  Eye,
  DollarSign,
  HardHat,
  Bot,
  ArrowLeft,
  Layers,
  CheckCircle2,
  Share2,
  Download,
  Plus,
} from 'lucide-react';
import { BOMItem } from './lumispace/types';
import { INITIAL_BOM_ITEMS } from './lumispace/data';
import { AIDesignStudio } from './lumispace/tools/AIDesignStudio';
import { DoorWindowConfigurator } from './lumispace/tools/DoorWindowConfigurator';
import { CabinetryMillworkStudio } from './lumispace/tools/CabinetryMillworkStudio';
import { Interactive3DSpaceViewer } from './lumispace/tools/Interactive3DSpaceViewer';
import { FactoryPricingLogistics } from './lumispace/tools/FactoryPricingLogistics';
import { ContractorProjectPortal } from './lumispace/tools/ContractorProjectPortal';
import { AIArchitectCopilot } from './lumispace/tools/AIArchitectCopilot';

interface LumiSpaceStudioProps {
  onBack?: () => void;
  onNavigateToStudio?: (mode: any) => void;
}

export const LumiSpaceStudio: React.FC<LumiSpaceStudioProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<
    'ai_design' | 'doors_windows' | 'cabinetry' | 'viewer_3d' | 'pricing_logistics' | 'contractor_portal' | 'ai_copilot'
  >('ai_design');

  const [bomItems, setBomItems] = useState<BOMItem[]>(INITIAL_BOM_ITEMS);
  const [selected3DConfig, setSelected3DConfig] = useState<any>(null);

  // Shared BOM Handlers
  const handleAddToBOM = (newItem: BOMItem) => {
    setBomItems((prev) => [newItem, ...prev]);
  };

  const handleRemoveBOMItem = (id: string) => {
    setBomItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleUpdateQuantity = (id: string, qty: number) => {
    setBomItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
  };

  const handleAddNewCustomItem = () => {
    const customItem: BOMItem = {
      id: `bom-custom-${Date.now()}`,
      itemCode: `LUMI-CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      category: 'Doors',
      name: 'Custom Fabricated Architectural Element',
      description: 'Engineered per architectural shop drawing specifications',
      dimensions: { width: 3000, height: 2600, depth: 150 },
      material: 'Aluminum 6063-T6 / Tempered Glass',
      finish: 'Matte Black Anodized',
      hardware: 'German Siegenia Multipoint',
      quantity: 1,
      unitFactoryPriceUSD: 2450,
      traditionalRetailPriceUSD: 5800,
      weightKg: 190,
      volumeCBM: 0.95,
      hsCode: '7610.10.00',
      leadTimeDays: 21,
    };
    handleAddToBOM(customItem);
  };

  const handleOpen3D = (config: any) => {
    setSelected3DConfig(config);
    setActiveTab('viewer_3d');
  };

  const totalFactoryBOM = bomItems.reduce((acc, i) => acc + i.unitFactoryPriceUSD * i.quantity, 0);

  const tabs = [
    { id: 'ai_design', label: 'AI Space Generator', icon: <Sparkles className="w-4 h-4" />, badge: 'Free Tool' },
    { id: 'doors_windows', label: 'Doors & Windows', icon: <DoorClosed className="w-4 h-4" /> },
    { id: 'cabinetry', label: 'Whole-Home Cabinetry', icon: <Package className="w-4 h-4" /> },
    { id: 'viewer_3d', label: '3D Interactive Viewer', icon: <Eye className="w-4 h-4 text-cyan-400" /> },
    { id: 'pricing_logistics', label: 'Factory Pricing & DDP Freight', icon: <DollarSign className="w-4 h-4 text-emerald-400" />, badge: `${bomItems.length}` },
    { id: 'contractor_portal', label: 'Contractor & CAD Portal', icon: <HardHat className="w-4 h-4" /> },
    { id: 'ai_copilot', label: 'AI Architect Assistant', icon: <Bot className="w-4 h-4 text-amber-400" /> },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-neutral-950 text-neutral-100 overflow-y-auto custom-scrollbar">
      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 z-30 bg-neutral-900/90 backdrop-blur-md border-b border-neutral-800 px-4 md:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all"
              title="Return to Studio Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center font-black text-black text-sm shadow-lg shadow-amber-500/20">
              TA
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-white tracking-tight">TrueArtAvatar SpatialStudio</h1>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
                  Full Sourcing Suite
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 hidden sm:block">
                AI Interior Customizer & Direct-to-Manufacturer Supply Chain
              </p>
            </div>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-3">
          {/* Real-Time BOM Badge */}
          <button
            onClick={() => setActiveTab('pricing_logistics')}
            className="px-3.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-xs font-mono transition-all flex items-center gap-2"
          >
            <span className="text-neutral-400">Project BOM:</span>
            <span className="text-amber-400 font-bold">${totalFactoryBOM.toLocaleString()}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </button>
        </div>
      </header>

      {/* Studio Sub-Nav Tabs */}
      <div className="bg-neutral-900 border-b border-neutral-800 px-4 md:px-8 py-2 overflow-x-auto custom-scrollbar flex items-center gap-1.5">
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                isSelected
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/10'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? 'bg-black/20 text-black font-bold' : 'bg-neutral-800 text-amber-400 border border-neutral-700'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto space-y-6">
        {activeTab === 'ai_design' && (
          <AIDesignStudio onAddToBOM={handleAddToBOM} onOpen3D={handleOpen3D} />
        )}

        {activeTab === 'doors_windows' && (
          <DoorWindowConfigurator onAddToBOM={handleAddToBOM} onOpen3D={handleOpen3D} />
        )}

        {activeTab === 'cabinetry' && (
          <CabinetryMillworkStudio onAddToBOM={handleAddToBOM} onOpen3D={handleOpen3D} />
        )}

        {activeTab === 'viewer_3d' && (
          <Interactive3DSpaceViewer initialConfig={selected3DConfig} />
        )}

        {activeTab === 'pricing_logistics' && (
          <FactoryPricingLogistics
            bomItems={bomItems}
            onRemoveItem={handleRemoveBOMItem}
            onUpdateQuantity={handleUpdateQuantity}
            onAddNewCustomItem={handleAddNewCustomItem}
          />
        )}

        {activeTab === 'contractor_portal' && (
          <ContractorProjectPortal />
        )}

        {activeTab === 'ai_copilot' && (
          <AIArchitectCopilot />
        )}
      </main>
    </div>
  );
};
