import React, { useState } from 'react';
import {
  DollarSign,
  Truck,
  FileSpreadsheet,
  Download,
  Trash2,
  Plus,
  ShieldCheck,
  Globe,
  Ship,
  CheckCircle2,
  Package,
  TrendingDown,
  FileText,
  Printer,
} from 'lucide-react';
import { BOMItem, ContainerShippingRate } from '../types';
import { SHIPPING_CONTAINER_RATES } from '../data';

interface FactoryPricingLogisticsProps {
  bomItems: BOMItem[];
  onRemoveItem: (id: string) => void;
  onUpdateQuantity: (id: string, qty: number) => void;
  onAddNewCustomItem: () => void;
}

export const FactoryPricingLogistics: React.FC<FactoryPricingLogisticsProps> = ({
  bomItems,
  onRemoveItem,
  onUpdateQuantity,
  onAddNewCustomItem,
}) => {
  const [selectedDestination, setSelectedDestination] = useState<'US' | 'EU' | 'UK' | 'AU' | 'CA'>('US');
  const [selectedContainerType, setSelectedContainerType] = useState<'40ft_hq' | '20ft_fcl' | 'lcl'>('40ft_hq');
  const [includeCraneOffload, setIncludeCraneOffload] = useState<boolean>(true);
  const [includeCustomsBrokerage, setIncludeCustomsBrokerage] = useState<boolean>(true);
  const [showPrintQuoteModal, setShowPrintQuoteModal] = useState<boolean>(false);

  // Total BOM Calculations
  const totalFactoryCostUSD = bomItems.reduce((sum, item) => sum + item.unitFactoryPriceUSD * item.quantity, 0);
  const totalRetailCostUSD = bomItems.reduce((sum, item) => sum + item.traditionalRetailPriceUSD * item.quantity, 0);
  const totalWeightKg = bomItems.reduce((sum, item) => sum + item.weightKg * item.quantity, 0);
  const totalVolumeCBM = Number(bomItems.reduce((sum, item) => sum + item.volumeCBM * item.quantity, 0).toFixed(2));
  const maxLeadTimeDays = bomItems.length > 0 ? Math.max(...bomItems.map(i => i.leadTimeDays)) : 21;

  // Logistics Rates
  const activeShippingRate: ContainerShippingRate =
    SHIPPING_CONTAINER_RATES.find(r => r.type === selectedContainerType) || SHIPPING_CONTAINER_RATES[0];

  const destinationTariffMultipliers: Record<string, { dutyRate: number; name: string }> = {
    US: { dutyRate: 0.038, name: 'United States (CBP Tariff Harmonized Schedule)' },
    EU: { dutyRate: 0.040, name: 'European Union (TARIC Custom Code)' },
    UK: { dutyRate: 0.040, name: 'United Kingdom (UK Global Tariff)' },
    AU: { dutyRate: 0.050, name: 'Australia (ABF Customs Border Force)' },
    CA: { dutyRate: 0.045, name: 'Canada (CBSA Customs Tariff)' },
  };

  const currentDutyRate = destinationTariffMultipliers[selectedDestination].dutyRate;
  const estimatedCustomsDutyUSD = Math.round(totalFactoryCostUSD * currentDutyRate);
  const oceanFreightUSD = activeShippingRate.oceanFreightUSD;
  const portHandlingUSD = activeShippingRate.portHandlingUSD;
  const localTruckingUSD = activeShippingRate.localTruckingUSD;
  const craneOffloadUSD = includeCraneOffload ? activeShippingRate.craneOffloadUSD : 0;
  const customsBrokerageUSD = includeCustomsBrokerage ? 350 : 0;

  const totalDDPLogisticsUSD = oceanFreightUSD + portHandlingUSD + localTruckingUSD + craneOffloadUSD + estimatedCustomsDutyUSD + customsBrokerageUSD;
  const grandTotalDDPUSD = totalFactoryCostUSD + totalDDPLogisticsUSD;
  const totalClientSavingsUSD = totalRetailCostUSD - grandTotalDDPUSD;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <DollarSign className="w-3.5 h-3.5" />
            Direct-to-Manufacturer Sourcing & Freight Engine
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Factory Pricing, Tariff & DDP Shipping Calculator
          </h2>
          <p className="text-neutral-400 text-sm mt-1 max-w-2xl">
            100% transparent factory manufacturing cost breakdown. Eliminates distributor, showroom, and broker markups with door-to-jobsite container logistics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPrintQuoteModal(true)}
            className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white text-xs font-semibold transition-all flex items-center gap-2"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            Export Formal Quotation PDF
          </button>
          <button
            onClick={onAddNewCustomItem}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-all flex items-center gap-2 shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add Custom BOM Line Item
          </button>
        </div>
      </div>

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
          <span className="text-xs text-neutral-400 font-medium">Factory Direct Production</span>
          <div className="text-2xl font-extrabold text-amber-400 font-mono tracking-tight">
            ${totalFactoryCostUSD.toLocaleString()}
          </div>
          <span className="text-[11px] text-neutral-500 block">Ex-Works (EXW) Factory Price</span>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
          <span className="text-xs text-neutral-400 font-medium">DDP Ocean Freight & Customs</span>
          <div className="text-2xl font-extrabold text-cyan-400 font-mono tracking-tight">
            ${totalDDPLogisticsUSD.toLocaleString()}
          </div>
          <span className="text-[11px] text-cyan-500/80 block">Port-to-Jobsite Delivered</span>
        </div>

        <div className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-1">
          <span className="text-xs text-neutral-400 font-medium">Delivered Jobsite Total (DDP)</span>
          <div className="text-2xl font-extrabold text-white font-mono tracking-tight">
            ${grandTotalDDPUSD.toLocaleString()}
          </div>
          <span className="text-[11px] text-neutral-500 line-through block">Retail: ${totalRetailCostUSD.toLocaleString()}</span>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-neutral-900 border border-emerald-500/40 space-y-1">
          <span className="text-xs text-emerald-300 font-bold flex items-center gap-1">
            <TrendingDown className="w-4 h-4 text-emerald-400" />
            Net Direct Client Savings
          </span>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono tracking-tight">
            ${totalClientSavingsUSD > 0 ? totalClientSavingsUSD.toLocaleString() : 0}
          </div>
          <span className="text-[11px] text-emerald-400/80 font-medium block">
            {totalRetailCostUSD > 0 ? ((totalClientSavingsUSD / totalRetailCostUSD) * 100).toFixed(0) : 0}% Below Retail Markup
          </span>
        </div>
      </div>

      {/* Main Grid: BOM Table + Shipping Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Bill of Materials Table (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-5 border-b border-neutral-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-amber-400" />
                Active Project Bill of Materials ({bomItems.length} items)
              </h3>
              <span className="text-xs text-neutral-400 font-mono">
                Total Volume: <strong className="text-white">{totalVolumeCBM} CBM</strong> • Weight: <strong className="text-white">{totalWeightKg} kg</strong>
              </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-950/80 text-neutral-400 font-mono text-[11px] border-b border-neutral-800">
                  <tr>
                    <th className="py-3 px-4">Item Code & Name</th>
                    <th className="py-3 px-3">Dimensions</th>
                    <th className="py-3 px-3">HS Code</th>
                    <th className="py-3 px-3 text-center">Qty</th>
                    <th className="py-3 px-3 text-right">Factory Unit</th>
                    <th className="py-3 px-3 text-right">Total (USD)</th>
                    <th className="py-3 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
                  {bomItems.map((item) => (
                    <tr key={item.id} className="hover:bg-neutral-800/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">{item.name}</div>
                        <div className="text-[10px] text-neutral-500 font-mono">{item.itemCode} • {item.material}</div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-neutral-400">
                        {item.dimensions.width}×{item.dimensions.height}{item.dimensions.depth ? `×${item.dimensions.depth}` : ''}mm
                      </td>
                      <td className="py-3 px-3 font-mono text-[10px] text-cyan-400">
                        {item.hsCode.split(' ')[0]}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="inline-flex items-center border border-neutral-700 rounded-lg bg-neutral-800 px-1">
                          <button
                            onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="px-1.5 py-0.5 text-neutral-400 hover:text-white"
                          >
                            -
                          </button>
                          <span className="px-2 font-mono font-bold text-white">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                            className="px-1.5 py-0.5 text-neutral-400 hover:text-white"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-amber-400 font-semibold">
                        ${item.unitFactoryPriceUSD.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-white font-bold">
                        ${(item.unitFactoryPriceUSD * item.quantity).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-neutral-800 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Logistics & Container Settings (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Container & Port Settings */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
              <Ship className="w-4 h-4 text-cyan-400" />
              Ocean Container Freight & Port
            </h3>

            {/* Destination Country */}
            <div className="space-y-1.5">
              <span className="text-xs text-neutral-400">Destination Port Country</span>
              <select
                value={selectedDestination}
                onChange={(e) => setSelectedDestination(e.target.value as any)}
                className="w-full p-2.5 bg-neutral-800 border border-neutral-700 rounded-xl text-white text-xs font-semibold focus:border-cyan-500 focus:outline-none"
              >
                <option value="US">🇺🇸 United States (Los Angeles / Long Beach / Oakland / NY)</option>
                <option value="EU">🇪🇺 European Union (Rotterdam / Hamburg / Valencia)</option>
                <option value="UK">🇬🇧 United Kingdom (Felixstowe / Southampton)</option>
                <option value="AU">🇦🇺 Australia (Sydney / Melbourne / Brisbane)</option>
                <option value="CA">🇨🇦 Canada (Vancouver / Montreal)</option>
              </select>
            </div>

            {/* Container Type */}
            <div className="space-y-1.5">
              <span className="text-xs text-neutral-400">Container Size / Packing Mode</span>
              <div className="space-y-2">
                {SHIPPING_CONTAINER_RATES.map((rate) => (
                  <div
                    key={rate.type}
                    onClick={() => setSelectedContainerType(rate.type)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedContainerType === rate.type
                        ? 'bg-cyan-500/15 border-cyan-500 text-cyan-200'
                        : 'bg-neutral-800/40 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-bold text-white">
                      <span>{rate.name}</span>
                      <span className="font-mono text-cyan-400">${rate.oceanFreightUSD}</span>
                    </div>
                    <div className="text-[10px] text-neutral-500 font-mono mt-0.5">
                      Max {rate.capacityCBM} CBM • {rate.estimatedTransitDays} Days Ocean Transit
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Logistics Addon Toggles */}
            <div className="space-y-2 pt-2 border-t border-neutral-800 text-xs">
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-neutral-800/60 border border-neutral-700/80 cursor-pointer">
                <span className="text-neutral-300">Jobsite Crane Offload Service</span>
                <input
                  type="checkbox"
                  checked={includeCraneOffload}
                  onChange={(e) => setIncludeCraneOffload(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-neutral-800/60 border border-neutral-700/80 cursor-pointer">
                <span className="text-neutral-300">Customs Brokerage Clearance</span>
                <input
                  type="checkbox"
                  checked={includeCustomsBrokerage}
                  onChange={(e) => setIncludeCustomsBrokerage(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500"
                />
              </label>
            </div>
          </div>

          {/* DDP Logistics Breakdown */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3 text-xs">
            <h4 className="font-bold text-white uppercase tracking-wider pb-2 border-b border-neutral-800">
              DDP Logistics Line Items
            </h4>
            <div className="space-y-1.5 text-neutral-400">
              <div className="flex justify-between">
                <span>Ocean Freight (FCL):</span>
                <span className="text-white font-mono">${oceanFreightUSD.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Customs Duty ({(currentDutyRate * 100).toFixed(1)}%):</span>
                <span className="text-white font-mono">${estimatedCustomsDutyUSD.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Port Drayage & Terminal Handling:</span>
                <span className="text-white font-mono">${portHandlingUSD.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Local Flatbed Site Trucking:</span>
                <span className="text-white font-mono">${localTruckingUSD.toLocaleString()}</span>
              </div>
              {includeCraneOffload && (
                <div className="flex justify-between">
                  <span>Hydraulic Boom Crane Offload:</span>
                  <span className="text-white font-mono">${craneOffloadUSD.toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Formal Quotation Modal / Preview */}
      {showPrintQuoteModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center font-black text-black text-base">
                  TA
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">TrueArtAvatar SpatialStudio Direct Manufacturer Quotation</h3>
                  <p className="text-xs text-neutral-400 font-mono">PROPOSAL NO: TA-SPATIAL-2026-{(Math.random() * 10000).toFixed(0)}</p>
                </div>
              </div>
              <button
                onClick={() => setShowPrintQuoteModal(false)}
                className="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold"
              >
                Close
              </button>
            </div>

            {/* Scope Table */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Manufactured Item Schedule</h4>
              <div className="space-y-2">
                {bomItems.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex justify-between text-xs">
                    <div>
                      <div className="font-bold text-white">{item.name} (×{item.quantity})</div>
                      <div className="text-neutral-500 text-[11px]">{item.description}</div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-amber-400 font-bold">${(item.unitFactoryPriceUSD * item.quantity).toLocaleString()}</div>
                      <div className="text-neutral-500 text-[10px]">{item.leadTimeDays} days lead</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing Summary */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2 text-xs">
              <div className="flex justify-between text-neutral-400">
                <span>Subtotal Factory Direct Manufacturing:</span>
                <span className="text-white font-mono">${totalFactoryCostUSD.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>DDP Shipping, Duties & Site Delivery ({selectedDestination}):</span>
                <span className="text-white font-mono">${totalDDPLogisticsUSD.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-neutral-800">
                <span>Total Delivered Jobsite Cost:</span>
                <span className="text-amber-400 font-mono">${grandTotalDDPUSD.toLocaleString()} USD</span>
              </div>
            </div>

            {/* Guarantee Terms */}
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs space-y-1 text-emerald-300">
              <div className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                TrueArtAvatar SpatialStudio Sourcing SLA & Warranty Guarantee
              </div>
              <p className="text-[11px] text-emerald-400/80">
                Guaranteed 3-day factory price lock. 10-Year structural warranty on aluminum profiles and Austrian hardware. Pre-shipment 100% video inspection protocol.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
