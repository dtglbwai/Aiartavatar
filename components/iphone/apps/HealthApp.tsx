import React, { useState } from 'react';
import {
  Heart,
  Flame,
  Activity,
  Moon,
  Footprints,
  Sparkles,
  TrendingUp,
  Award
} from 'lucide-react';

export const HealthApp: React.FC = () => {
  const [pulseRate, setPulseRate] = useState(72);

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      {/* 3-Activity Rings Summary */}
      <div className="p-4 bg-[#1c1c1e] rounded-3xl border border-white/10 space-y-4">
        <div className="flex items-center justify-between pb-1 border-b border-white/10">
          <h2 className="text-sm font-black text-white">Summary</h2>
          <span className="text-[10px] text-slate-400">TrueArt Watch Synced</span>
        </div>

        <div className="flex items-center gap-4">
          {/* Circular Rings Simulation */}
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            {/* Outer Move Ring (Red) */}
            <div className="absolute inset-0 rounded-full border-8 border-rose-500/20" />
            <div className="absolute inset-0 rounded-full border-8 border-rose-500 border-t-transparent border-l-transparent -rotate-45" />

            {/* Middle Exercise Ring (Green) */}
            <div className="absolute inset-2.5 rounded-full border-8 border-emerald-500/20" />
            <div className="absolute inset-2.5 rounded-full border-8 border-emerald-500 border-b-transparent border-r-transparent rotate-12" />

            {/* Inner Stand Ring (Blue) */}
            <div className="absolute inset-5 rounded-full border-8 border-sky-500/20" />
            <div className="absolute inset-5 rounded-full border-8 border-sky-500 border-l-transparent rotate-90" />

            <Flame className="w-5 h-5 text-rose-400" />
          </div>

          {/* Metrics Legends */}
          <div className="space-y-2 flex-1 text-xs">
            <div>
              <div className="text-[10px] text-slate-400 font-bold">MOVE</div>
              <div className="font-black text-rose-400 text-sm">620 / 600 <span className="text-[10px] text-white">CAL</span></div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold">EXERCISE</div>
              <div className="font-black text-emerald-400 text-sm">42 / 30 <span className="text-[10px] text-white">MIN</span></div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold">STAND</div>
              <div className="font-black text-sky-400 text-sm">11 / 12 <span className="text-[10px] text-white">HRS</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Vitals & Metrics 2x2 Grid */}
      <div className="grid grid-cols-2 gap-2.5 my-3">
        {/* Heart Rate */}
        <div className="p-3.5 bg-[#1c1c1e] rounded-2xl border border-white/10 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-rose-400 font-bold uppercase">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500 animate-pulse" /> HEART RATE
          </div>
          <div className="text-2xl font-black text-white">{pulseRate} <span className="text-xs font-normal text-slate-400">BPM</span></div>
          <div className="text-[9px] text-slate-400">Resting rate: 58 BPM</div>
        </div>

        {/* Steps */}
        <div className="p-3.5 bg-[#1c1c1e] rounded-2xl border border-white/10 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-orange-400 font-bold uppercase">
            <Footprints className="w-4 h-4 text-orange-400" /> STEPS
          </div>
          <div className="text-2xl font-black text-white">9,420</div>
          <div className="text-[9px] text-emerald-400 font-bold">+18% vs last week</div>
        </div>

        {/* Sleep */}
        <div className="p-3.5 bg-[#1c1c1e] rounded-2xl border border-white/10 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-indigo-400 font-bold uppercase">
            <Moon className="w-4 h-4 text-indigo-400" /> SLEEP
          </div>
          <div className="text-2xl font-black text-white">7h 45m</div>
          <div className="text-[9px] text-indigo-300">Deep sleep: 1h 50m</div>
        </div>

        {/* Cardio Fitness */}
        <div className="p-3.5 bg-[#1c1c1e] rounded-2xl border border-white/10 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-teal-400 font-bold uppercase">
            <Award className="w-4 h-4 text-teal-400" /> VO2 MAX
          </div>
          <div className="text-2xl font-black text-teal-300">48.2</div>
          <div className="text-[9px] text-slate-400">High for age group</div>
        </div>
      </div>
    </div>
  );
};
