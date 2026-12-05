import React, { useState } from 'react';
import {
  Sparkles,
  Download,
  Check,
  Search,
  Star,
  Layers,
  Zap,
  Flame
} from 'lucide-react';

export const AppStoreApp: React.FC = () => {
  const [downloadingApp, setDownloadingApp] = useState<string | null>(null);
  const [installedApps, setInstalledApps] = useState<string[]>(['TrueArt CineCam']);

  const appsList = [
    {
      id: 'fcc',
      name: 'TrueArt CineCam',
      subtitle: 'Pro video capture & Live Multicam',
      category: 'Photo & Video',
      rating: '4.9 ★',
      icon: '📹',
      banner: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'logic',
      name: 'TrueArt AudioMix Remote',
      subtitle: 'Mix & master multi-track sessions',
      category: 'Music',
      rating: '4.8 ★',
      icon: '🎛️',
      banner: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'swift',
      name: 'TrueArt Code Studio',
      subtitle: 'Build native TrueArtOS apps',
      category: 'Developer Tools',
      rating: '4.9 ★',
      icon: '🦅',
      banner: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80'
    }
  ];

  const handleInstall = (name: string) => {
    setDownloadingApp(name);
    setTimeout(() => {
      setInstalledApps(prev => [...prev, name]);
      setDownloadingApp(null);
    }, 1500);
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <h2 className="text-xl font-black text-white">TrueArt Store</h2>
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-xs">
          TA
        </div>
      </div>

      {/* Today Editorial Story Card */}
      <div className="my-2 relative rounded-3xl overflow-hidden border border-white/20 shadow-2xl h-48 group">
        <img
          src={appsList[0].banner}
          alt="App Store Feature"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-4 flex flex-col justify-end">
          <span className="text-[9px] uppercase font-black text-blue-400 tracking-widest">APP OF THE DAY</span>
          <h3 className="text-base font-black text-white">{appsList[0].name}</h3>
          <p className="text-[11px] text-slate-300 line-clamp-1">{appsList[0].subtitle}</p>
        </div>
      </div>

      {/* Top Charts Section */}
      <div className="space-y-3 my-2">
        <div className="flex justify-between items-center text-xs font-black text-slate-400">
          <span>POPULAR APPS</span>
          <span className="text-blue-400">See All</span>
        </div>

        <div className="space-y-2">
          {appsList.map(app => {
            const isInstalled = installedApps.includes(app.name);
            const isPending = downloadingApp === app.name;

            return (
              <div key={app.id} className="p-3 bg-[#1c1c1e] rounded-2xl border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-2xl border border-white/10">
                    {app.icon}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">{app.name}</div>
                    <div className="text-[10px] text-slate-400">{app.category} • {app.rating}</div>
                  </div>
                </div>

                <button
                  onClick={() => !isInstalled && !isPending && handleInstall(app.name)}
                  className={`px-4 py-1 rounded-full text-xs font-bold transition ${
                    isInstalled
                      ? 'bg-white/10 text-slate-300'
                      : isPending
                      ? 'bg-blue-600/30 text-blue-400 border border-blue-500 animate-pulse'
                      : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
                >
                  {isInstalled ? 'OPEN' : isPending ? 'INSTALLING...' : 'GET'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
