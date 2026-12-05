import React, { useState } from 'react';
import {
  Languages,
  Mic,
  Volume2,
  ArrowRightLeft,
  Copy,
  Sparkles
} from 'lucide-react';

export const TranslateApp: React.FC = () => {
  const [sourceLang, setSourceLang] = useState<'English (US)' | 'Spanish' | 'Japanese' | 'French'>('English (US)');
  const [targetLang, setTargetLang] = useState<'English (US)' | 'Spanish' | 'Japanese' | 'French'>('Japanese');
  const [sourceText, setSourceText] = useState('Where is the nearest TrueArtAvatar Studio in Tokyo?');
  const [translatedText, setTranslatedText] = useState('東京で一番近いトゥルーアートスタジオはどこですか？ (Tōkyō de ichiban chikai TrueArt Sutajio wa dokodesu ka?)');

  const handleSwap = () => {
    const tempLang = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(tempLang);
    const tempText = sourceText;
    setSourceText(translatedText);
    setTranslatedText(tempText);
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 justify-between overflow-y-auto custom-scrollbar select-none">
      {/* Language Header Bar */}
      <div className="flex items-center justify-between p-2 bg-[#1c1c1e] rounded-2xl border border-white/10 text-xs font-bold">
        <span className="text-blue-400">{sourceLang}</span>
        <button onClick={handleSwap} className="p-1.5 rounded-full bg-white/10 text-white hover:bg-white/20">
          <ArrowRightLeft className="w-3.5 h-3.5" />
        </button>
        <span className="text-emerald-400">{targetLang}</span>
      </div>

      {/* Dual Language Split Cards */}
      <div className="my-auto space-y-4">
        {/* Source Text Card */}
        <div className="p-4 bg-[#1c1c1e] rounded-3xl border border-white/10 space-y-3">
          <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase">
            <span>{sourceLang}</span>
            <button className="p-1 text-slate-400 hover:text-white"><Volume2 className="w-4 h-4" /></button>
          </div>
          <textarea
            value={sourceText}
            onChange={e => setSourceText(e.target.value)}
            className="w-full bg-transparent text-sm text-white resize-none focus:outline-none font-medium leading-relaxed"
            rows={3}
          />
        </div>

        {/* Target Translation Output Card */}
        <div className="p-4 bg-gradient-to-b from-blue-950/40 to-slate-900 rounded-3xl border border-blue-500/30 space-y-3">
          <div className="flex justify-between items-center text-[10px] text-blue-400 font-bold uppercase">
            <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> {targetLang} Translation</span>
            <button className="p-1 text-blue-400 hover:text-white"><Volume2 className="w-4 h-4" /></button>
          </div>
          <div className="text-sm font-semibold text-emerald-300 leading-relaxed font-sans">
            {translatedText}
          </div>
        </div>
      </div>

      {/* Mic Input Trigger */}
      <div className="flex flex-col items-center gap-2 pb-2">
        <button className="w-16 h-16 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-xl active:scale-95 transition">
          <Mic className="w-7 h-7" />
        </button>
        <span className="text-[10px] text-slate-400 font-bold">On-Device Neural Translation</span>
      </div>
    </div>
  );
};
