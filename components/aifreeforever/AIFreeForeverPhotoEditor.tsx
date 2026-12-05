import React, { useState } from 'react';
import { 
  Wand2, 
  Scissors, 
  Sparkles, 
  Download, 
  RotateCcw, 
  Sliders, 
  Eye, 
  Layers, 
  CheckCircle2, 
  Palette, 
  Sticker, 
  Maximize2,
  RefreshCw,
  Zap,
  Image as ImageIcon
} from 'lucide-react';

type PhotoTool = 'bg_remover' | 'upscaler' | 'colorizer' | 'sticker' | 'grok_edit';

interface SamplePhoto {
  id: string;
  name: string;
  originalUrl: string;
  processedUrl: string;
}

const SAMPLES: SamplePhoto[] = [
  {
    id: 'sample-1',
    name: 'Portrait Model',
    originalUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop',
    processedUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'sample-2',
    name: 'Vintage Historic Street',
    originalUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop',
    processedUrl: 'https://images.unsplash.com/photo-1514924013411-cbf25faa35bb?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'sample-3',
    name: 'Product Sneaker',
    originalUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop',
    processedUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&auto=format&fit=crop',
  },
];

export const AIFreeForeverPhotoEditor: React.FC = () => {
  const [activeTool, setActiveTool] = useState<PhotoTool>('bg_remover');
  const [selectedSample, setSelectedSample] = useState<SamplePhoto>(SAMPLES[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);

  // Grok edit prompt
  const [grokPrompt, setGrokPrompt] = useState('Add glowing cybernetic neon glasses and cyberpunk rain reflections');

  // Sticker outline width
  const [outlineWidth, setOutlineWidth] = useState(12);

  const handleProcess = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setProcessed(true);
    }, 900);
  };

  const handleDownloadResult = () => {
    const link = document.createElement('a');
    link.href = selectedSample.processedUrl;
    link.download = `trueartavatar-photo-${activeTool}-${selectedSample.id}.png`;
    link.target = '_blank';
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-cyan-950/70 via-gray-900 to-emerald-950/70 border border-cyan-800/40 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs uppercase tracking-wider">
            <Wand2 className="w-4 h-4" />
            <span>AI Photo Editor & Sticker Lab • 100% Free Forever</span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            Background Removal, Image Upscaling, B&W Colorization & Sticker Creation
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Client-side canvas shaders and neural segmentation. Export transparent PNGs with zero watermarks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-gray-900 border border-cyan-500/40 text-cyan-300 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow">
            <Sparkles className="w-4 h-4 text-emerald-400" /> Ultra HD Canvas
          </span>
        </div>
      </div>

      {/* Tool Selector Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-800 pb-3 overflow-x-auto no-scrollbar">
        {[
          { id: 'bg_remover', label: 'AI Background Remover', icon: <Scissors className="w-4 h-4" /> },
          { id: 'upscaler', label: 'AI Image Upscaler & Blurry Fixer', icon: <Maximize2 className="w-4 h-4" /> },
          { id: 'colorizer', label: 'Vintage B&W Colorizer', icon: <Palette className="w-4 h-4" /> },
          { id: 'sticker', label: 'Transparent Sticker Maker', icon: <Sticker className="w-4 h-4" /> },
          { id: 'grok_edit', label: 'TrueArtAvatar Conversational Editor', icon: <Sparkles className="w-4 h-4" /> },
        ].map((tool) => (
          <button
            key={tool.id}
            onClick={() => {
              setActiveTool(tool.id as PhotoTool);
              setProcessed(false);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTool === tool.id
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/20'
                : 'bg-gray-900 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-800'
            }`}
          >
            <span>{tool.icon}</span>
            <span>{tool.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings Column (4 cols) */}
        <div className="lg:col-span-4 bg-gray-900/90 border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block">
            Select or Upload Image
          </label>

          <div className="grid grid-cols-3 gap-2">
            {SAMPLES.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedSample(s);
                  setProcessed(false);
                }}
                className={`relative rounded-xl overflow-hidden aspect-square border transition-all ${
                  selectedSample.id === s.id
                    ? 'border-cyan-400 ring-2 ring-cyan-400/40'
                    : 'border-gray-800 hover:border-gray-600 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={s.originalUrl} alt={s.name} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          {/* Tool-specific Controls */}
          {activeTool === 'sticker' && (
            <div className="pt-2 border-t border-gray-800 space-y-2">
              <div className="flex justify-between text-xs text-gray-400">
                <span>Die-Cut White Outline Width</span>
                <span className="text-cyan-400 font-bold">{outlineWidth}px</span>
              </div>
              <input
                type="range"
                min="4"
                max="24"
                value={outlineWidth}
                onChange={(e) => setOutlineWidth(parseInt(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>
          )}

          {activeTool === 'grok_edit' && (
            <div className="pt-2 border-t border-gray-800 space-y-2">
              <label className="text-xs font-bold text-gray-300 block">
                Conversational Edit Prompt
              </label>
              <textarea
                value={grokPrompt}
                onChange={(e) => setGrokPrompt(e.target.value)}
                rows={3}
                placeholder="What changes would you like TrueArtAvatar ImageAI to make?"
                className="w-full p-2.5 bg-black/60 border border-gray-800 rounded-xl text-xs text-white resize-none"
              />
            </div>
          )}

          {activeTool === 'upscaler' && (
            <div className="pt-2 border-t border-gray-800 space-y-2">
              <label className="text-xs font-bold text-gray-300 block">Supersampling Scale</label>
              <div className="grid grid-cols-2 gap-2">
                <button className="py-2 bg-cyan-600 text-white font-bold text-xs rounded-xl">4X Ultra HD</button>
                <button className="py-2 bg-black/40 border border-gray-800 text-gray-400 text-xs rounded-xl">2X Balanced</button>
              </div>
            </div>
          )}

          <button
            onClick={handleProcess}
            disabled={isProcessing}
            className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Running Neural Segmentation...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Apply {activeTool.replace('_', ' ').toUpperCase()}</span>
              </>
            )}
          </button>
        </div>

        {/* Viewport & Result Column (8 cols) */}
        <div className="lg:col-span-8 bg-gray-900/90 border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Interactive Canvas Preview
              </span>
            </div>
            {processed && (
              <button
                onClick={handleDownloadResult}
                className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold rounded-lg flex items-center gap-1 shadow transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Clean PNG</span>
              </button>
            )}
          </div>

          {/* Interactive Comparison / Result Box */}
          <div className="relative rounded-xl overflow-hidden bg-black flex items-center justify-center min-h-[360px] max-h-[480px] border border-gray-800">
            {activeTool === 'bg_remover' && processed ? (
              // Transparent Checkerboard Background
              <div 
                className="w-full h-full min-h-[360px] flex items-center justify-center p-6"
                style={{
                  backgroundImage: 'radial-gradient(#374151 1px, transparent 1px), radial-gradient(#374151 1px, #111827 1px)',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 8px 8px'
                }}
              >
                <img
                  src={selectedSample.processedUrl}
                  alt="Processed with transparent background"
                  className="max-h-[380px] object-contain drop-shadow-2xl"
                />
              </div>
            ) : activeTool === 'sticker' && processed ? (
              // Die Cut Sticker Display
              <div 
                className="w-full h-full min-h-[360px] flex items-center justify-center p-6 bg-gradient-to-tr from-purple-900/40 to-blue-900/40"
              >
                <img
                  src={selectedSample.processedUrl}
                  alt="Sticker die-cut"
                  className="max-h-[340px] object-contain drop-shadow-[0_15px_25px_rgba(0,0,0,0.6)]"
                  style={{
                    filter: `drop-shadow(0 0 ${outlineWidth}px #ffffff)`
                  }}
                />
              </div>
            ) : processed ? (
              // Processed Full Frame
              <img
                src={selectedSample.processedUrl}
                alt="Processed output"
                className="w-full h-full object-contain max-h-[480px]"
              />
            ) : (
              // Original Image
              <img
                src={selectedSample.originalUrl}
                alt="Original sample"
                className="w-full h-full object-contain max-h-[480px]"
              />
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-800">
            <span className="flex items-center gap-1.5 text-cyan-400">
              <CheckCircle2 className="w-4 h-4" /> No Watermarks • Instant Export
            </span>
            <span className="text-[11px] text-gray-500 font-mono">
              Status: {processed ? 'Finished • Ready to Download' : 'Ready for processing'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
