import React, { useState } from 'react';
import {
  MapPin,
  Smartphone,
  Headphones,
  Laptop,
  Radio,
  Volume2,
  Navigation,
  ShieldCheck
} from 'lucide-react';

export const FindMyApp: React.FC = () => {
  const [selectedDevice, setSelectedDevice] = useState<'iphone' | 'airpods' | 'macbook' | 'airtag'>('iphone');
  const [isPlayingSound, setIsPlayingSound] = useState(false);

  const devices = [
    { id: 'iphone', name: "Aarav's MobLab 16 Pro", location: 'TrueArt Campus • With You', battery: '92%', icon: Smartphone, color: 'text-emerald-400' },
    { id: 'airpods', name: 'TrueArt Buds Pro (2nd gen)', location: 'TrueArt Hub Main Campus', battery: '85%', icon: Headphones, color: 'text-sky-400' },
    { id: 'macbook', name: 'Workstation Pro 16" T4 Max', location: 'Design Lab 4', battery: '100%', icon: Laptop, color: 'text-indigo-400' },
    { id: 'airtag', name: 'Studio Keys (TrueArtTag)', location: 'Underground Garage Bay 12', battery: 'OK', icon: Radio, color: 'text-amber-400' }
  ];

  const handlePlayPing = () => {
    setIsPlayingSound(true);
    setTimeout(() => setIsPlayingSound(false), 2500);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#151c24] text-white overflow-hidden justify-between select-none">
      {/* Radar Map Feed */}
      <div className="flex-1 relative flex items-center justify-center">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:20px_20px]" />

        {/* Pulse Beacon */}
        <div className="w-48 h-48 rounded-full border-2 border-emerald-500/30 flex items-center justify-center animate-ping duration-1000">
          <div className="w-24 h-24 rounded-full border border-emerald-400/40" />
        </div>

        <div className="absolute w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.8)]">
          <Smartphone className="w-6 h-6" />
        </div>
      </div>

      {/* Devices Drawer Panel */}
      <div className="p-4 bg-black/90 backdrop-blur-2xl border-t border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-white">Find My Network</h2>
          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Encrypted & Anonymous
          </span>
        </div>

        <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
          {devices.map(dev => {
            const Icon = dev.icon;
            return (
              <div
                key={dev.id}
                onClick={() => setSelectedDevice(dev.id as any)}
                className={`p-2.5 rounded-2xl flex items-center justify-between cursor-pointer border transition ${
                  selectedDevice === dev.id ? 'bg-slate-900 border-emerald-500/50' : 'bg-[#1c1c1e] border-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10">
                    <Icon className={`w-4 h-4 ${dev.color}`} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">{dev.name}</div>
                    <div className="text-[10px] text-slate-400">{dev.location}</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">{dev.battery}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Controls for Selected Device */}
        <div className="flex gap-2 pt-1">
          <button
            onClick={handlePlayPing}
            className={`flex-1 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
              isPlayingSound ? 'bg-emerald-500 text-black animate-pulse' : 'bg-[#2c2c2e] hover:bg-[#3a3a3c] text-white'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            {isPlayingSound ? 'Playing Sound...' : 'Play Sound'}
          </button>

          <button className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5">
            <Navigation className="w-4 h-4 fill-white" />
            Directions
          </button>
        </div>
      </div>
    </div>
  );
};
