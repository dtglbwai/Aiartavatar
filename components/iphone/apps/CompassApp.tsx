import React, { useState } from 'react';
import { Compass as CompassIcon, Navigation, MapPin } from 'lucide-react';

export const CompassApp: React.FC = () => {
  const [heading, setHeading] = useState(32);
  const [levelMode, setLevelMode] = useState(false);

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 justify-between select-none overflow-hidden text-center">
      {/* Top Segmented Mode */}
      <div className="flex justify-center pb-2">
        <div className="flex bg-[#1c1c1e] border border-white/10 rounded-full p-1 text-xs font-bold">
          <button
            onClick={() => setLevelMode(false)}
            className={`px-4 py-1 rounded-full transition ${!levelMode ? 'bg-white text-black' : 'text-slate-400'}`}
          >
            Compass
          </button>
          <button
            onClick={() => setLevelMode(true)}
            className={`px-4 py-1 rounded-full transition ${levelMode ? 'bg-white text-black' : 'text-slate-400'}`}
          >
            Level
          </button>
        </div>
      </div>

      {!levelMode ? (
        // COMPASS DIAL VIEW
        <div className="my-auto space-y-6 flex flex-col items-center">
          <div className="text-center">
            <div className="text-6xl font-light font-sans text-white">
              {heading}° <span className="text-2xl font-bold text-rose-500">NNE</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">True North • Cupertino, CA</p>
          </div>

          {/* Dial Simulation */}
          <div className="relative w-56 h-56 rounded-full border-2 border-white/20 flex items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.05)]">
            <div
              style={{ transform: `rotate(${heading}deg)` }}
              className="w-full h-full relative transition-transform duration-200 flex items-center justify-center"
            >
              {/* North Marker Needle */}
              <div className="absolute top-2 w-1.5 h-6 bg-rose-500 rounded-full" />
              <div className="absolute bottom-2 w-1.5 h-6 bg-white/40 rounded-full" />
              <div className="text-xs font-black text-rose-500 absolute top-9">N</div>
              <div className="text-xs font-bold text-slate-400 absolute bottom-9">S</div>
              <div className="text-xs font-bold text-slate-400 absolute right-9">E</div>
              <div className="text-xs font-bold text-slate-400 absolute left-9">W</div>
            </div>

            <div className="w-3 h-3 bg-white rounded-full z-10" />
          </div>

          {/* GPS Coordinates & Elevation */}
          <div className="text-xs text-slate-300 font-mono space-y-0.5">
            <div>37° 19' 55" N • 122° 0' 52" W</div>
            <div className="text-amber-400 font-bold">Elevation: 68 m • Accuracy ±3m</div>
          </div>
        </div>
      ) : (
        // SURFACE LEVEL BUBBLE VIEW
        <div className="my-auto space-y-6 flex flex-col items-center">
          <div className="text-7xl font-extralight text-emerald-400">0°</div>
          <div className="w-56 h-56 rounded-full border-2 border-emerald-500/40 bg-emerald-950/20 flex items-center justify-center relative">
            <div className="w-20 h-20 rounded-full bg-emerald-500/30 border border-emerald-400 flex items-center justify-center shadow-lg">
              <div className="w-3 h-3 bg-emerald-400 rounded-full" />
            </div>
          </div>
          <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Perfect Level</p>
        </div>
      )}

      <div className="text-[10px] text-slate-500 pb-2">Integrated Dual-Axis Gyro & Magnetometer</div>
    </div>
  );
};
