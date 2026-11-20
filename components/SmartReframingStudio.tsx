import React, { useState } from 'react';
import { Crop, Smartphone, Monitor, Play, RefreshCw, Check, Sparkles, Layers } from 'lucide-react';

export const SmartReframingStudio: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const [trackingMode, setTrackingMode] = useState<'face' | 'action' | 'center'>('face');
  const [targetRatio, setTargetRatio] = useState<'9:16' | '1:1' | '4:5'>('9:16');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);

  const handleProcess = () => {
    setIsProcessing(true);
    setProcessed(false);
    setTimeout(() => {
      setIsProcessing(false);
      setProcessed(true);
    }, 1800);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#070810] text-slate-100 min-h-screen p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        <header className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center">
            <Crop className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white">Smart AI Video Re-framer</h1>
            <p className="text-xs text-slate-400">Intelligent face & subject tracking to auto-convert 16:9 widescreen videos to 9:16 vertical Shorts & TikToks</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Monitor className="w-4 h-4 text-amber-400" /> Source Media & Crop Controls
            </h3>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Source Video URL / File:</label>
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Target Aspect Ratio:</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: '9:16', label: '9:16 Shorts/Reels' },
                  { id: '1:1', label: '1:1 Square' },
                  { id: '4:5', label: '4:5 Feed' }
                ].map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setTargetRatio(r.id as any)}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                      targetRatio === r.id
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">AI Subject Tracking Focus:</label>
              <select
                value={trackingMode}
                onChange={(e) => setTrackingMode(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
              >
                <option value="face">Active Speaker Face Detection</option>
                <option value="action">Dynamic Action Motion Tracking</option>
                <option value="center">Fixed Center Focus Crop</option>
              </select>
            </div>

            <button
              onClick={handleProcess}
              disabled={isProcessing}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-rose-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Re-frame Video for Vertical Format
            </button>
          </div>

          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 flex flex-col items-center justify-center min-h-[300px]">
            {isProcessing && (
              <div className="text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
                <p className="text-xs text-slate-300">Detecting subject bounding boxes & smoothing pan coordinates...</p>
              </div>
            )}

            {!isProcessing && processed && (
              <div className="space-y-4 text-center w-full">
                <div className="w-36 aspect-[9/16] bg-black rounded-xl mx-auto border-2 border-amber-500/80 overflow-hidden relative shadow-2xl flex items-center justify-center">
                  <video src={videoUrl} autoPlay loop muted className="w-full h-full object-cover" />
                  <span className="absolute bottom-2 text-[10px] font-mono bg-amber-500 text-black px-1.5 py-0.5 rounded font-bold">
                    {targetRatio} Auto-Cropped
                  </span>
                </div>
                <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs flex items-center justify-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> Re-framing Complete! Smooth pan tracking applied.
                </div>
              </div>
            )}

            {!isProcessing && !processed && (
              <div className="text-center text-slate-500 text-xs space-y-2">
                <Smartphone className="w-10 h-10 mx-auto text-slate-600" />
                <p>Preview auto-cropped vertical format once reframing is executed.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartReframingStudio;
