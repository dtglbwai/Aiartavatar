import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  Plus,
  Zap,
  CheckCircle2,
  Sliders,
  Layers
} from 'lucide-react';
import { IPhoneShortcut } from '../types';
import { INITIAL_SHORTCUTS } from '../data';

export const ShortcutsApp: React.FC = () => {
  const [shortcuts, setShortcuts] = useState<IPhoneShortcut[]>(INITIAL_SHORTCUTS);
  const [runningShortcut, setRunningShortcut] = useState<string | null>(null);

  const handleRunShortcut = (name: string) => {
    setRunningShortcut(name);
    setTimeout(() => setRunningShortcut(null), 1800);
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <h2 className="text-xl font-black text-pink-400">Shortcuts & Automation</h2>
        <button className="p-1.5 rounded-full bg-white/10 text-white hover:bg-white/20">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Shortcuts 2x2 Grid Tiles */}
      <div className="grid grid-cols-2 gap-3 my-2">
        {shortcuts.map(sc => {
          const isRunning = runningShortcut === sc.name;

          return (
            <button
              key={sc.id}
              onClick={() => handleRunShortcut(sc.name)}
              className={`p-4 rounded-3xl bg-gradient-to-br ${sc.color} flex flex-col justify-between text-left h-36 shadow-xl border border-white/20 active:scale-95 transition hover:brightness-110 relative overflow-hidden`}
            >
              <div className="flex justify-between items-start">
                <div className="p-2 rounded-xl bg-black/25 backdrop-blur-md">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                {isRunning ? (
                  <CheckCircle2 className="w-5 h-5 text-white animate-bounce" />
                ) : (
                  <Play className="w-4 h-4 text-white/80 fill-white" />
                )}
              </div>

              <div>
                <h4 className="text-xs font-black text-white leading-tight">{sc.name}</h4>
                <p className="text-[9px] text-white/80 line-clamp-2 mt-1">{sc.description}</p>
                <span className="text-[8px] font-mono text-white/60 mt-1 block">{sc.actionCount} actions</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* TrueArt Assist Suggestions */}
      <div className="p-3 bg-[#1c1c1e] rounded-2xl border border-white/10 space-y-1">
        <div className="flex items-center gap-1.5 text-[10px] text-pink-400 font-bold uppercase">
          <Sparkles className="w-3.5 h-3.5" /> TrueArt Assist Automation
        </div>
        <p className="text-[11px] text-slate-300">
          Shortcuts run directly on T18 Pro neural hardware with zero latency.
        </p>
      </div>
    </div>
  );
};
