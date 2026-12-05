import React, { useState } from 'react';
import {
  Navigation,
  Search,
  Compass,
  Layers,
  MapPin,
  Car,
  Footprints,
  Train,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export const MapsApp: React.FC = () => {
  const [searchDest, setSearchDest] = useState('TrueArtAvatar Campus, Studio Hub');
  const [navMode, setNavMode] = useState<'drive' | 'walk' | 'transit'>('drive');
  const [isNavigating, setIsNavigating] = useState(false);

  return (
    <div className="flex-1 flex flex-col bg-[#1c1c1e] text-white overflow-hidden justify-between relative select-none">
      {/* Search Header */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-col gap-2">
        <div className="bg-black/75 backdrop-blur-xl border border-white/15 rounded-2xl p-2.5 flex items-center gap-2 shadow-2xl">
          <Search className="w-4 h-4 text-blue-400" />
          <input
            type="text"
            value={searchDest}
            onChange={e => setSearchDest(e.target.value)}
            className="flex-1 bg-transparent text-xs text-white focus:outline-none"
          />
          <button
            onClick={() => setIsNavigating(n => !n)}
            className="px-3 py-1 bg-emerald-500 rounded-xl text-white font-bold text-xs flex items-center gap-1 shadow-md hover:bg-emerald-400 transition"
          >
            <Navigation className="w-3.5 h-3.5 fill-white" />
            {isNavigating ? 'End' : 'Go'}
          </button>
        </div>
      </div>

      {/* Simulated Vector Map Canvas */}
      <div className="flex-1 bg-[#151c24] relative flex items-center justify-center overflow-hidden">
        {/* Map Grid Roads Pattern */}
        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]" />
        
        {/* Studio Campus Circular Ring Blueprint */}
        <div className="w-56 h-56 rounded-full border-4 border-slate-700/60 bg-emerald-950/20 relative flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.15)]">
          <div className="w-36 h-36 rounded-full border-2 border-emerald-500/40 bg-slate-900/60 flex flex-col items-center justify-center text-center p-2">
            <span className="text-[10px] font-black text-emerald-400">TrueArt Campus</span>
            <span className="text-[8px] text-slate-400">1 TrueArtAvatar Way</span>
          </div>
        </div>

        {/* GPS Blue Location Puck with Heading Cone */}
        <div className="absolute top-1/3 left-1/3 flex flex-col items-center animate-pulse">
          <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center shadow-lg">
            <Navigation className="w-3 h-3 text-white fill-white -rotate-45" />
          </div>
          <span className="text-[9px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded-md mt-1">My MobLab</span>
        </div>

        {/* Floating Layer Controls */}
        <div className="absolute right-4 top-20 flex flex-col gap-2 z-10">
          <button className="p-2.5 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-white shadow-lg">
            <Compass className="w-4 h-4 text-rose-500" />
          </button>
          <button className="p-2.5 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-white shadow-lg">
            <Layers className="w-4 h-4 text-blue-400" />
          </button>
        </div>
      </div>

      {/* Turn-by-turn Navigation Banner / Trip Overview */}
      <div className="p-4 bg-[#1c1c1e]/95 backdrop-blur-xl border-t border-white/10 z-20 space-y-3">
        {isNavigating ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black text-sm">
                <Navigation className="w-5 h-5 fill-white" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">In 400 ft, turn right onto Tantau Ave</div>
                <div className="text-[10px] text-emerald-400 font-mono">ETA 9:55 AM • 14 min (8.2 mi)</div>
              </div>
            </div>
            <button
              onClick={() => setIsNavigating(false)}
              className="px-3 py-1.5 bg-rose-600/30 text-rose-400 border border-rose-500/40 rounded-xl text-xs font-bold"
            >
              End
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between pb-2">
              <span className="text-xs font-black text-white">Route to TrueArt Campus</span>
              <div className="flex bg-slate-900 border border-white/10 rounded-xl p-0.5 text-xs font-bold">
                <button
                  onClick={() => setNavMode('drive')}
                  className={`p-1.5 rounded-lg ${navMode === 'drive' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                >
                  <Car className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setNavMode('transit')}
                  className={`p-1.5 rounded-lg ${navMode === 'transit' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                >
                  <Train className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setNavMode('walk')}
                  className={`p-1.5 rounded-lg ${navMode === 'walk' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                >
                  <Footprints className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="text-[11px] text-slate-300">Fastest route via I-280 S • Low traffic on Wolfe Rd</div>
          </div>
        )}
      </div>
    </div>
  );
};
