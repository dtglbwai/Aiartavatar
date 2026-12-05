import React, { useState } from 'react';
import {
  Sparkles,
  Lightbulb,
  Camera,
  Sliders,
  ChevronRight,
  ShieldCheck,
  Zap
} from 'lucide-react';

export const TipsApp: React.FC = () => {
  const [activeTipIndex, setActiveTipIndex] = useState(0);

  const tips = [
    {
      title: 'Mastering Camera Control',
      summary: 'Lightly press the capacitive sapphire crystal button to lock focus and exposure, or slide to adjust zoom and photographic styles.',
      category: 'Pro Photography',
      icon: Camera,
      color: 'from-amber-500 to-orange-600'
    },
    {
      title: 'TrueArtAvatar Intelligence Writing Tools',
      summary: 'Highlight any text to proofread, rewrite in different tones (Friendly, Professional, Concise), or summarize tables instantly.',
      category: 'Intelligence',
      icon: Sparkles,
      color: 'from-indigo-600 to-purple-600'
    },
    {
      title: 'Action Button Customization',
      summary: 'Remap the Action Button to launch Shortcuts, open Voice Memos, trigger Visual Intelligence, or activate Flashlight.',
      category: 'Hardware Control',
      icon: Sliders,
      color: 'from-blue-600 to-cyan-600'
    },
    {
      title: 'Private Cloud Compute',
      summary: 'Complex requests scale dynamically to TrueArt silicon cloud servers with custom TrueArt privacy guarantees and cryptographically verifiable security.',
      category: 'Privacy',
      icon: ShieldCheck,
      color: 'from-emerald-600 to-teal-600'
    }
  ];

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <h2 className="text-xl font-black text-amber-400">Tips & Guides</h2>
        <span className="text-[10px] text-slate-400 font-bold">TrueArtOS 18 User Guide</span>
      </div>

      {/* Featured Guide Card */}
      <div className="my-2 p-5 rounded-3xl bg-gradient-to-br from-stone-900 to-slate-950 border border-white/15 space-y-3 shadow-2xl">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400">
          <Lightbulb className="w-4 h-4" /> FEATURED DISCOVERY
        </div>
        <h3 className="text-base font-black text-white">{tips[activeTipIndex].title}</h3>
        <p className="text-xs text-slate-300 leading-relaxed">{tips[activeTipIndex].summary}</p>
        <span className="text-[10px] text-amber-300 font-bold block">{tips[activeTipIndex].category}</span>
      </div>

      {/* Tip Library */}
      <div className="space-y-2 my-2">
        <div className="text-xs font-bold text-slate-400">COLLECTIONS</div>
        <div className="space-y-1.5">
          {tips.map((t, idx) => {
            const Icon = t.icon;
            return (
              <div
                key={t.title}
                onClick={() => setActiveTipIndex(idx)}
                className={`p-3 rounded-2xl flex items-center justify-between cursor-pointer border transition ${
                  activeTipIndex === idx ? 'bg-slate-900 border-amber-400/40' : 'bg-[#1c1c1e] border-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl bg-gradient-to-tr ${t.color} text-white`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">{t.title}</div>
                    <div className="text-[10px] text-slate-400">{t.category}</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
