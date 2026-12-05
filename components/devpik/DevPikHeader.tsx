import React from 'react';
import { 
  Terminal, 
  ShieldCheck, 
  Search, 
  Sparkles, 
  Wrench, 
  FileText, 
  Palette, 
  Database, 
  Wifi, 
  BookOpen,
  X,
  Layers
} from 'lucide-react';
import { DevPikCategory } from './types';

interface DevPikHeaderProps {
  activeCategory: DevPikCategory;
  onSelectCategory: (cat: DevPikCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalToolsCount: number;
  onBack?: () => void;
}

export const DevPikHeader: React.FC<DevPikHeaderProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  totalToolsCount,
  onBack,
}) => {
  const categories: { id: DevPikCategory; label: string; icon: React.ReactNode; countLabel?: string }[] = [
    { id: 'all', label: 'All Tools', icon: <Layers className="w-4 h-4" />, countLabel: `${totalToolsCount}` },
    { id: 'ai', label: 'AI Lab & Detector', icon: <Sparkles className="w-4 h-4" />, countLabel: '3' },
    { id: 'core', label: 'Core Dev Tools', icon: <Wrench className="w-4 h-4" />, countLabel: '13' },
    { id: 'text', label: 'Text & Strings', icon: <FileText className="w-4 h-4" />, countLabel: '6' },
    { id: 'css', label: 'CSS & Design', icon: <Palette className="w-4 h-4" />, countLabel: '5' },
    { id: 'data', label: 'Data & Formats', icon: <Database className="w-4 h-4" />, countLabel: '4' },
    { id: 'network', label: 'Network & System', icon: <Wifi className="w-4 h-4" />, countLabel: '3' },
    { id: 'docs', label: 'Tech & Architecture', icon: <BookOpen className="w-4 h-4" />, countLabel: 'Guides' },
  ];

  return (
    <header className="w-full bg-[#0d1117] border-b border-[#30363d] sticky top-0 z-30 shadow-xl">
      {/* Top Banner: TrueArtAvatar DevKit Brand & Privacy Guarantee */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1.5 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-gray-300 hover:text-white border border-[#30363d] transition text-xs font-mono flex items-center gap-1.5"
              title="Return to Dashboard"
            >
              <span>←</span>
              <span className="hidden sm:inline">Hub</span>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-400 p-[1px] shadow-lg shadow-emerald-900/30">
              <div className="w-full h-full bg-[#0d1117] rounded-[11px] flex items-center justify-center">
                <Terminal className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-tight font-mono">
                  TrueArtAvatar <span className="text-emerald-400">DevSuite</span>
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  55+ Developer Tools
                </span>
              </div>
              <p className="text-xs text-gray-400 hidden md:block">
                Browser-Based Developer Utilities & AI Engineering Suite
              </p>
            </div>
          </div>
        </div>

        {/* Privacy Badge & Search Input */}
        <div className="flex items-center gap-3 flex-1 justify-end max-w-md">
          {/* Privacy Guarantee Pill */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 text-[11px] font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>100% Client-Side Privacy</span>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search 55+ tools (JSON, JWT, UUID, Regex)..."
              className="w-full bg-[#161b22] border border-[#30363d] focus:border-emerald-500 rounded-lg pl-9 pr-8 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-800 border-t border-[#21262d]">
        <div className="flex items-center gap-1 py-1.5 min-w-max">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-[#161b22]'
                }`}
              >
                <span className={isActive ? 'text-emerald-400' : 'text-gray-400'}>{cat.icon}</span>
                <span>{cat.label}</span>
                {cat.countLabel && (
                  <span
                    className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-[#21262d] text-gray-400'
                    }`}
                  >
                    {cat.countLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
