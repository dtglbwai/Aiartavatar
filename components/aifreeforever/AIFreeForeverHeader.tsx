import React from 'react';
import { 
  Sparkles, 
  Search, 
  Bot, 
  Image as ImageIcon, 
  PenTool, 
  Share2, 
  GraduationCap, 
  ShoppingBag, 
  Volume2, 
  Wand2, 
  ShieldCheck, 
  Zap, 
  LockOpen, 
  Layers,
  CheckCircle2,
  X
} from 'lucide-react';
import { AIFreeCategory } from './types';

interface AIFreeForeverHeaderProps {
  activeCategory: AIFreeCategory;
  onSelectCategory: (cat: AIFreeCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeToolTitle?: string;
  onResetTool?: () => void;
}

const CATEGORIES: Array<{
  id: AIFreeCategory;
  label: string;
  icon: React.ReactNode;
  count: number;
}> = [
  { id: 'all', label: 'All AI Tools', icon: <Layers className="w-4 h-4" />, count: 52 },
  { id: 'image', label: 'AI Image Generator', icon: <ImageIcon className="w-4 h-4" />, count: 8 },
  { id: 'chat', label: 'Multi-Model Chat', icon: <Bot className="w-4 h-4" />, count: 6 },
  { id: 'writing', label: 'Writing & Humanizer', icon: <PenTool className="w-4 h-4" />, count: 12 },
  { id: 'social', label: 'Social & Video Scripts', icon: <Share2 className="w-4 h-4" />, count: 7 },
  { id: 'student', label: 'Student & Academic', icon: <GraduationCap className="w-4 h-4" />, count: 5 },
  { id: 'ecommerce', label: 'E-Commerce & SEO', icon: <ShoppingBag className="w-4 h-4" />, count: 6 },
  { id: 'audio', label: 'Audio & Speech TTS', icon: <Volume2 className="w-4 h-4" />, count: 4 },
  { id: 'photo_editor', label: 'Photo & Sticker Lab', icon: <Wand2 className="w-4 h-4" />, count: 5 },
];

export const AIFreeForeverHeader: React.FC<AIFreeForeverHeaderProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  activeToolTitle,
  onResetTool,
}) => {
  return (
    <header className="bg-gradient-to-b from-gray-950 via-gray-900 to-black border-b border-gray-800 text-white">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-center text-white flex items-center justify-center gap-3 shadow-inner">
        <span className="flex items-center gap-1">
          <LockOpen className="w-3.5 h-3.5" /> 100% Free Forever
        </span>
        <span className="opacity-60">•</span>
        <span>No Sign-Up or Login Required</span>
        <span className="opacity-60">•</span>
        <span>Unlimited High-Speed Generations</span>
        <span className="opacity-60">•</span>
        <span className="hidden md:inline">No Watermarks & Full Commercial Rights</span>
      </div>

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* Logo & Headline */}
          <div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 flex items-center justify-center shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-400/30">
                <Sparkles className="w-6 h-6 text-gray-950 font-bold" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black tracking-tight bg-gradient-to-r from-white via-gray-100 to-emerald-300 bg-clip-text text-transparent">
                    TrueArtAvatar FreeHub
                  </h1>
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full">
                    Free AI Engine
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  Over 1,000+ Unlimited AI Tools Powered by TrueArtAvatar OmniCore, CodePro, FlashCore, LogicR1 & Flux Studio
                </p>
              </div>
            </div>

            {/* Live Model Indicators */}
            <div className="flex flex-wrap items-center gap-1.5 mt-3 text-[11px] text-gray-300">
              <span className="text-gray-500 font-medium mr-1 flex items-center gap-1">
                <Zap className="w-3 h-3 text-emerald-400" /> Active Engines:
              </span>
              {[
                'TrueArtAvatar OmniCore',
                'TrueArtAvatar CodePro',
                'TrueArtAvatar FlashCore',
                'TrueArtAvatar LogicR1',
                'TrueArtAvatar CandidCore',
                'TrueArtAvatar Flux Studio',
                'TrueArtAvatar NanoArt',
              ].map((model) => (
                <span
                  key={model}
                  className="px-2 py-0.5 bg-gray-900 border border-gray-800 rounded-md text-gray-300 flex items-center gap-1 hover:border-emerald-500/50 transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {model}
                </span>
              ))}
            </div>
          </div>

          {/* Search Bar & Quick Reset */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-[280px] lg:min-w-[340px]">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search 50+ free tools (e.g. Image, Humanizer, TTS, Chat)..."
                className="w-full pl-10 pr-9 py-2.5 bg-gray-900/90 border border-gray-800 focus:border-emerald-500 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {activeToolTitle && onResetTool && (
              <button
                onClick={onResetTool}
                className="px-3 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold rounded-xl border border-gray-700 flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <span>All Tools Directory</span>
              </button>
            )}
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-5 pb-1 no-scrollbar border-t border-gray-800/60 mt-5">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/25 ring-1 ring-emerald-300'
                    : 'bg-gray-900/80 hover:bg-gray-800 text-gray-300 hover:text-white border border-gray-800 hover:border-gray-700'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive
                      ? 'bg-black/20 text-black'
                      : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
