import React, { useState } from 'react';
import {
  CreditCard,
  Plus,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Lock,
  ChevronRight,
  Plane,
  Key
} from 'lucide-react';

export const WalletApp: React.FC = () => {
  const [activeCard, setActiveCard] = useState<'applecard' | 'transit' | 'boardingpass'>('applecard');
  const [faceIdReady, setFaceIdReady] = useState(false);

  const handleHoldNearReader = () => {
    setFaceIdReady(true);
    setTimeout(() => setFaceIdReady(false), 2500);
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2">
        <h2 className="text-xl font-black text-white">TrueArt Wallet</h2>
        <button className="p-1.5 rounded-full bg-white/10 text-white">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Titanium Apple Card 3D Sheen Card */}
      <div className="my-auto space-y-4">
        <div
          onClick={() => setActiveCard('applecard')}
          className="relative h-44 rounded-3xl p-5 bg-gradient-to-tr from-stone-200 via-neutral-100 to-amber-100 text-black shadow-2xl border border-white/40 cursor-pointer overflow-hidden transform hover:-translate-y-1 transition duration-300"
        >
          {/* Card Chip & Sheen */}
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-sm font-black tracking-widest text-slate-800">TA Card</span>
            </div>
            <div className="text-[10px] font-mono text-slate-600 font-bold">Titanium</div>
          </div>

          <div className="absolute bottom-4 left-5 right-5 flex justify-between items-end">
            <div>
              <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Cardholder</div>
              <div className="text-xs font-black tracking-wide text-slate-900">AARAV MEHTA</div>
            </div>
            <div className="text-[10px] font-mono font-bold text-slate-700">•••• 8419</div>
          </div>
        </div>

        {/* Boarding Pass Stack */}
        <div
          onClick={() => setActiveCard('boardingpass')}
          className="h-28 rounded-2xl p-4 bg-gradient-to-r from-blue-900 to-indigo-900 text-white border border-white/15 cursor-pointer shadow-lg flex justify-between items-center"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
              <Plane className="w-4 h-4" /> SFO ➔ JFK
            </div>
            <div className="text-[11px] text-slate-300">United Airlines • Flight UA 348</div>
            <div className="text-[10px] text-slate-400">Gate 82 • Seat 2A • Priority 1</div>
          </div>
          <div className="text-right">
            <div className="text-sm font-black text-white">08:15 AM</div>
            <span className="text-[9px] bg-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-full font-bold">On Time</span>
          </div>
        </div>

        {/* Digital Car Key / Home Key */}
        <div
          onClick={() => setActiveCard('transit')}
          className="h-24 rounded-2xl p-4 bg-gradient-to-r from-emerald-950 to-slate-900 text-white border border-white/15 cursor-pointer shadow-lg flex justify-between items-center"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">TrueArt Campus Digital Key</div>
              <div className="text-[10px] text-slate-400">Ultra-Wideband Express Mode</div>
            </div>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold">Active</span>
        </div>
      </div>

      {/* Double-Click Side Button Face ID Trigger */}
      <div className="text-center pt-2">
        {faceIdReady ? (
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-400 animate-bounce">
            <CheckCircle2 className="w-4 h-4" />
            <span>Face ID Verified • Ready to Pay</span>
          </div>
        ) : (
          <button
            onClick={handleHoldNearReader}
            className="px-4 py-2 bg-[#1c1c1e] hover:bg-[#2c2c2e] border border-white/20 rounded-full text-xs font-bold text-white flex items-center justify-center gap-2 mx-auto shadow-lg"
          >
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Double-Click Side Button for TrueArt Pay</span>
          </button>
        )}
      </div>
    </div>
  );
};
