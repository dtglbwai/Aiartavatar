import React, { useState } from 'react';
import CosmosStudio from './CosmosStudio';
import PixabayMediaStudio from './PixabayMediaStudio';
import AutoAEStudio from './AutoAEStudio';
import { 
  Flame, Sparkles, Video, Film, Zap, ArrowRight, 
  CheckCircle2, Download, Play, Music, Layers, ShieldCheck, Compass 
} from 'lucide-react';

const FreeVideoEditorHubStudio: React.FC = () => {
  const [activeSubStudio, setActiveSubStudio] = useState<'overview' | 'cosmos' | 'pixabay' | 'autoae'>('overview');

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-gray-950 text-gray-200 overflow-y-auto custom-scrollbar p-4 md:p-6 space-y-6">
      {/* Main Top Navigation Header */}
      <div className="bg-gradient-to-r from-orange-950 via-slate-900 to-amber-950 border border-orange-500/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-orange-500/10 blur-3xl pointer-events-none rounded-full" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-orange-400 font-bold uppercase tracking-widest text-xs mb-2">
              <span className="px-3 py-1 bg-orange-500/20 border border-orange-500/40 rounded-full flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" /> TrueArtAvatar PostPack Toolkit
              </span>
              <span>Pro Level Video Production</span>
            </div>

            <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight">
              TrueArtAvatar PostPack Video Suite
            </h1>

            <p className="text-gray-300 text-sm md:text-base mt-2 max-w-3xl leading-relaxed">
              अगर आपको Editing का <strong>E</strong> भी नहीं आता, तो ये 3 TrueArtAvatar Modules आपकी Editing को <strong>Pro Level</strong> बना सकते हैं! Premium Assets, 4K Stock Footage, BGM, SFX, और Trending Animations — सब कुछ 1-Click में।
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <span className="px-3 py-1.5 bg-black/60 border border-orange-500/30 rounded-xl text-xs text-orange-300 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Free & Commercial
            </span>
          </div>
        </div>

        {/* Sub-Studio Switcher Tabs */}
        <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-gray-800/80">
          <button
            onClick={() => setActiveSubStudio('overview')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center gap-2 transition shadow-md ${
              activeSubStudio === 'overview'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-black'
                : 'bg-gray-900 text-gray-300 hover:bg-gray-800 border border-gray-800'
            }`}
          >
            <Sparkles size={16} /> 🚀 Pro Workflow Hub
          </button>

          <button
            onClick={() => setActiveSubStudio('cosmos')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center gap-2 transition shadow-md ${
              activeSubStudio === 'cosmos'
                ? 'bg-amber-500 text-black'
                : 'bg-gray-900 text-gray-300 hover:bg-gray-800 border border-gray-800'
            }`}
          >
            <Film size={16} /> TrueArtAvatar Cosmos3D (Cinematic Assets)
          </button>

          <button
            onClick={() => setActiveSubStudio('pixabay')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center gap-2 transition shadow-md ${
              activeSubStudio === 'pixabay'
                ? 'bg-emerald-500 text-black'
                : 'bg-gray-900 text-gray-300 hover:bg-gray-800 border border-gray-800'
            }`}
          >
            <Video size={16} /> TrueArtAvatar 4KStock (Stock, BGM & SFX)
          </button>

          <button
            onClick={() => setActiveSubStudio('autoae')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs md:text-sm flex items-center gap-2 transition shadow-md ${
              activeSubStudio === 'autoae'
                ? 'bg-purple-500 text-black'
                : 'bg-gray-900 text-gray-300 hover:bg-gray-800 border border-gray-800'
            }`}
          >
            <Zap size={16} /> TrueArtAvatar MotionAE (Trending Animations)
          </button>
        </div>
      </div>

      {/* Main View Area */}
      {activeSubStudio === 'overview' && (
        <div className="space-y-6">
          {/* 3 Powerhouse Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Cosmos */}
            <div 
              onClick={() => setActiveSubStudio('cosmos')}
              className="bg-gradient-to-b from-gray-900 to-amber-950/30 border border-amber-500/40 rounded-3xl p-6 cursor-pointer hover:border-amber-400 hover:scale-[1.02] transition shadow-xl group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 mb-4 group-hover:bg-amber-500 group-hover:text-black transition">
                  <Film className="w-6 h-6" />
                </div>
                <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">Module #1</div>
                <h3 className="text-xl font-extrabold text-white">TrueArtAvatar Cosmos3D</h3>
                <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                  Cinematic और Premium Editing Assets डाउनलोड करें। 4K Film Grain, Anamorphic Light Leaks, LUTs, Transitions और Trailer SFX।
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-800 flex items-center justify-between text-xs font-bold text-amber-400">
                <span>Launch TrueArtAvatar Cosmos3D</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
              </div>
            </div>

            {/* Card 2: 4KStock */}
            <div 
              onClick={() => setActiveSubStudio('pixabay')}
              className="bg-gradient-to-b from-gray-900 to-emerald-950/30 border border-emerald-500/40 rounded-3xl p-6 cursor-pointer hover:border-emerald-400 hover:scale-[1.02] transition shadow-xl group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-4 group-hover:bg-emerald-500 group-hover:text-black transition">
                  <Video className="w-6 h-6" />
                </div>
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">Module #2</div>
                <h3 className="text-xl font-extrabold text-white">TrueArtAvatar 4KStock</h3>
                <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                  Stock Photos, 4K Videos, Background Music (BGM), Sound Effects (SFX) और बहुत कुछ। Unlimited Commercial Downloads!
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-800 flex items-center justify-between text-xs font-bold text-emerald-400">
                <span>Launch TrueArtAvatar 4KStock</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
              </div>
            </div>

            {/* Card 3: MotionAE */}
            <div 
              onClick={() => setActiveSubStudio('autoae')}
              className="bg-gradient-to-b from-gray-900 to-purple-950/30 border border-purple-500/40 rounded-3xl p-6 cursor-pointer hover:border-purple-400 hover:scale-[1.02] transition shadow-xl group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 mb-4 group-hover:bg-purple-500 group-hover:text-black transition">
                  <Zap className="w-6 h-6" />
                </div>
                <div className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-1">Module #3</div>
                <h3 className="text-xl font-extrabold text-white">TrueArtAvatar MotionAE</h3>
                <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                  कम समय में Trending Animations और Editing Effects बनाएं। Kinetic bold captions, neon glowing callouts, और sound waves!
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-800 flex items-center justify-between text-xs font-bold text-purple-400">
                <span>Launch TrueArtAvatar MotionAE</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
              </div>
            </div>
          </div>

          {/* 4-Step Pro Video Editing Formula */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Compass className="text-orange-400 w-5 h-5" /> 4-Step Pro Video Editing Formula (Reels & Shorts Viral Blueprint)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-gray-800/70 border border-gray-700 rounded-2xl space-y-2">
                <span className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center">1</span>
                <h4 className="font-bold text-white text-sm">Grab Stock B-Roll</h4>
                <p className="text-xs text-gray-400">Use <strong>TrueArtAvatar 4KStock</strong> for 4K video clips that visualize your script without filming.</p>
              </div>

              <div className="p-4 bg-gray-800/70 border border-gray-700 rounded-2xl space-y-2">
                <span className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 font-bold text-xs flex items-center justify-center">2</span>
                <h4 className="font-bold text-white text-sm">Cinematic Polish</h4>
                <p className="text-xs text-gray-400">Drop <strong>TrueArtAvatar Cosmos3D</strong> 35mm grain, light leak overlays, and LUTs to give a movie feel.</p>
              </div>

              <div className="p-4 bg-gray-800/70 border border-gray-700 rounded-2xl space-y-2">
                <span className="w-7 h-7 rounded-full bg-purple-500/20 text-purple-400 font-bold text-xs flex items-center justify-center">3</span>
                <h4 className="font-bold text-white text-sm">Viral Motion Graphics</h4>
                <p className="text-xs text-gray-400">Add <strong>TrueArtAvatar MotionAE</strong> kinetic captions and neon callouts for 90%+ retention.</p>
              </div>

              <div className="p-4 bg-gray-800/70 border border-gray-700 rounded-2xl space-y-2">
                <span className="w-7 h-7 rounded-full bg-orange-500/20 text-orange-400 font-bold text-xs flex items-center justify-center">4</span>
                <h4 className="font-bold text-white text-sm">Audio & Sound FX</h4>
                <p className="text-xs text-gray-400">Sync <strong>TrueArtAvatar 4KStock</strong> lo-fi beats with <strong>Cosmos3D</strong> sub-bass braams and whooshes.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubStudio === 'cosmos' && <CosmosStudio />}
      {activeSubStudio === 'pixabay' && <PixabayMediaStudio />}
      {activeSubStudio === 'autoae' && <AutoAEStudio />}
    </div>
  );
};

export default FreeVideoEditorHubStudio;
