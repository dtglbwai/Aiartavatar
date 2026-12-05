import React, { useState } from 'react';
import {
  Globe,
  Lock,
  RotateCcw,
  Share2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  BookOpen,
  Tabs,
  Layers,
  X
} from 'lucide-react';

export const SafariApp: React.FC = () => {
  const [urlInput, setUrlInput] = useState('trueartavatar.studio/moblab-16-pro');
  const [currentUrl, setCurrentUrl] = useState('trueartavatar.studio/moblab-16-pro');
  const [readerMode, setReaderMode] = useState(false);
  const [showTabSwitcher, setShowTabSwitcher] = useState(false);
  const [tabs, setTabs] = useState([
    { id: '1', title: 'MobLab 16 Pro - TrueArtAvatar', url: 'trueartavatar.studio/moblab-16-pro', preview: 'https://images.unsplash.com/photo-1510519138171-c7027649725f?w=600&auto=format&fit=crop&q=80' },
    { id: '2', title: 'TrueArtDev25 Platforms State of the Union', url: 'developer.trueartavatar.studio', preview: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80' }
  ]);

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    let target = urlInput.trim();
    if (!target.includes('.')) {
      target = `trueartavatar.studio/search?q=${encodeURIComponent(target)}`;
    }
    setCurrentUrl(target);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#1c1c1e] text-white overflow-hidden justify-between">
      {/* Top Address Bar with HTTPS Lock */}
      <div className="p-3 bg-black/80 backdrop-blur-md border-b border-white/10 flex items-center gap-2">
        <button
          onClick={() => setReaderMode(r => !r)}
          className={`p-1.5 rounded-lg border text-xs font-serif font-bold transition ${
            readerMode ? 'bg-white text-black border-white' : 'bg-white/10 text-white border-white/20'
          }`}
        >
          aA
        </button>

        <form onSubmit={handleNavigate} className="flex-1 flex items-center gap-1.5 bg-slate-900 border border-white/15 rounded-full px-3 py-1.5 text-xs">
          <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
          <input
            type="text"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            className="bg-transparent flex-1 text-white text-xs focus:outline-none truncate"
          />
          <button type="submit" className="text-slate-400 hover:text-white">
            <RotateCcw className="w-3 h-3" />
          </button>
        </form>
      </div>

      {/* Tab Switcher Overlay */}
      {showTabSwitcher ? (
        <div className="flex-1 p-4 bg-black/90 backdrop-blur-xl overflow-y-auto custom-scrollbar flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 text-xs font-bold">
            <button
              onClick={() => {
                const newTab = { id: String(Date.now()), title: 'New Tab', url: 'trueartavatar.studio', preview: 'https://images.unsplash.com/photo-1510519138171-c7027649725f?w=600' };
                setTabs([...tabs, newTab]);
                setCurrentUrl(newTab.url);
                setUrlInput(newTab.url);
                setShowTabSwitcher(false);
              }}
              className="flex items-center gap-1 text-blue-400"
            >
              <Plus className="w-4 h-4" /> New Tab
            </button>
            <span className="text-white">{tabs.length} Tabs</span>
            <button onClick={() => setShowTabSwitcher(false)} className="text-blue-400 font-bold">
              Done
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 my-auto py-4">
            {tabs.map(tab => (
              <div
                key={tab.id}
                onClick={() => {
                  setCurrentUrl(tab.url);
                  setUrlInput(tab.url);
                  setShowTabSwitcher(false);
                }}
                className="rounded-2xl bg-slate-900 border border-white/20 overflow-hidden cursor-pointer hover:scale-102 transition shadow-xl relative"
              >
                <div className="h-32 bg-slate-800 relative">
                  <img src={tab.preview} alt={tab.title} className="w-full h-full object-cover" />
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      setTabs(tabs.filter(t => t.id !== tab.id));
                    }}
                    className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <div className="p-2 text-[10px] font-bold truncate text-white">{tab.title}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        // WEB PAGE VIEW CONTAINER
        <div className="flex-1 bg-black overflow-y-auto custom-scrollbar p-5">
          {readerMode ? (
            <div className="space-y-4 max-w-lg mx-auto font-serif text-slate-200">
              <h1 className="text-2xl font-bold text-white font-sans">MobLab 16 Pro: Designed for TrueArtAvatar Intelligence</h1>
              <div className="text-xs text-slate-400">Published by TrueArtAvatar Newsroom • 4 min read</div>
              <p className="text-sm leading-relaxed">
                Featuring the groundbreaking T18 Pro chip with 38-core Neural Engine and desktop-class ray tracing,
                MobLab 16 Pro introduces Camera Control, 4K 120 fps TrueHDR recording, and unmatched battery endurance.
              </p>
              <div className="p-4 bg-slate-900 rounded-2xl border border-white/10 text-xs font-sans space-y-2">
                <span className="font-bold text-amber-400">Key Engineering Highlights:</span>
                <ul className="list-disc pl-4 space-y-1 text-slate-300">
                  <li>Grade 5 Titanium with micro-blasted satin texture</li>
                  <li>48MP Fusion Camera with second-generation quad-pixel sensor</li>
                  <li>ProMotion 120Hz Super Retina XDR display with Always-On</li>
                  <li>Qi2 and MagDock up to 25W wireless charging</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* TrueArtAvatar Product Header Banner */}
              <div className="rounded-3xl bg-gradient-to-b from-stone-900 via-neutral-900 to-black p-6 border border-white/10 text-center space-y-3 shadow-2xl">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                  MobLab 16 Pro
                </span>
                <h1 className="text-2xl font-black tracking-tight text-white">
                  Hello, TrueArtAvatar Intelligence.
                </h1>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  Built for private, personal AI that understands you. Powered by the T18 Pro chip.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button className="px-4 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs">
                    Buy Now
                  </button>
                  <button className="px-4 py-1.5 rounded-full bg-white/10 text-white font-bold text-xs border border-white/20">
                    Learn More
                  </button>
                </div>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-[#2c2c2e] rounded-2xl border border-white/10 space-y-1">
                  <div className="text-xl font-black text-amber-400">T18 Pro</div>
                  <div className="text-[10px] text-slate-300">3nm 2nd-gen architecture with 6-core GPU</div>
                </div>
                <div className="p-4 bg-[#2c2c2e] rounded-2xl border border-white/10 space-y-1">
                  <div className="text-xl font-black text-emerald-400">4K 120fps</div>
                  <div className="text-[10px] text-slate-300">Cinema-grade Dolby Vision capture</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Safari Bottom Navigation Bar */}
      <div className="p-3 bg-black/90 backdrop-blur-md border-t border-white/10 flex items-center justify-between text-blue-400">
        <button className="p-1 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
        <button className="p-1 hover:text-white"><ChevronRight className="w-5 h-5" /></button>
        <button className="p-1 hover:text-white"><Share2 className="w-5 h-5" /></button>
        <button className="p-1 hover:text-white"><Bookmark className="w-5 h-5" /></button>
        <button onClick={() => setShowTabSwitcher(s => !s)} className="p-1 hover:text-white flex items-center">
          <div className="w-5 h-5 border-2 border-current rounded-md flex items-center justify-center text-[9px] font-bold">
            {tabs.length}
          </div>
        </button>
      </div>
    </div>
  );
};
