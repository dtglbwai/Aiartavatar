import React, { useState } from 'react';
import { Type, Sparkles, Play, RefreshCw, Check, Layers } from 'lucide-react';

export const AutoCaptionStudio: React.FC = () => {
  const [transcriptText, setTranscriptText] = useState("Stop building weak AI agents that crash on invalid JSON output. Use Zod validation and retry loops to hit 99.7% reliability.");
  const [captionPreset, setCaptionPreset] = useState<'hormozi' | 'mrbeast' | 'minimalist' | 'neon'>('hormozi');
  const [isRendering, setIsRendering] = useState(false);
  const [rendered, setRendered] = useState(false);

  const handleRenderCaptions = () => {
    setIsRendering(true);
    setRendered(false);
    setTimeout(() => {
      setIsRendering(false);
      setRendered(true);
    }, 1500);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#070810] text-slate-100 min-h-screen p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        <header className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center">
            <Type className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white">TrueArtAvatar KineticCap Studio</h1>
            <p className="text-xs text-slate-400">Burn animated word-by-word subtitles onto vertical video clips with high-retention typography</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Type className="w-4 h-4 text-emerald-400" /> Caption Text & Animation Style
            </h3>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Spoken Subtitle Transcript:</label>
              <textarea
                value={transcriptText}
                onChange={(e) => setTranscriptText(e.target.value)}
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Kinetic Typography Preset:</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'hormozi', name: 'TrueArtAvatar Bold Yellow/Red' },
                  { id: 'mrbeast', name: 'TrueArtAvatar Pop Bold' },
                  { id: 'minimalist', name: 'Minimalist Clean' },
                  { id: 'neon', name: 'Cyber Neon Glow' },
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setCaptionPreset(p.id as any)}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                      captionPreset === p.id
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleRenderCaptions}
              disabled={isRendering}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
            >
              {isRendering ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Render Word-by-Word Subtitles
            </button>
          </div>

          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 flex flex-col items-center justify-center min-h-[300px]">
            {isRendering && (
              <div className="text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                <p className="text-xs text-slate-300">Generating audio timestamp aligner & font pop-in animations...</p>
              </div>
            )}

            {!isRendering && (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-slate-950 rounded-xl border border-slate-800 text-center relative overflow-hidden">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest block mb-4">
                  Live Kinetic Caption Preview ({captionPreset === 'hormozi' ? 'Bold Yellow/Red' : captionPreset === 'mrbeast' ? 'Pop Bold' : captionPreset})
                </span>

                <div className="my-auto font-black text-xl uppercase tracking-wider space-y-1">
                  {captionPreset === 'hormozi' && (
                    <p className="text-yellow-400 font-extrabold uppercase drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)]">
                      <span className="text-white">STOP BUILDING </span>
                      <span className="bg-red-600 text-white px-2 py-0.5 rounded">WEAK AI AGENTS</span>
                    </p>
                  )}
                  {captionPreset === 'mrbeast' && (
                    <p className="text-white font-black text-2xl stroke-black drop-shadow-[0_5px_0_rgba(0,0,0,1)]">
                      HIT <span className="text-yellow-300">99.7%</span> RELIABILITY!
                    </p>
                  )}
                  {captionPreset === 'minimalist' && (
                    <p className="text-slate-200 font-medium text-base tracking-normal">
                      "Use Zod validation and retry loops."
                    </p>
                  )}
                  {captionPreset === 'neon' && (
                    <p className="text-cyan-400 font-mono text-lg shadow-cyan-500/50 drop-shadow-[0_0_12px_#06b6d4]">
                      &gt; RELIABILITY_TARGET: 99.7%
                    </p>
                  )}
                </div>

                {rendered && (
                  <div className="mt-4 p-2 bg-emerald-950/40 border border-emerald-500/40 rounded-lg text-emerald-300 text-[11px] flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Subtitle track synced & ready for download.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutoCaptionStudio;
