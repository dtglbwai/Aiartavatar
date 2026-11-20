import React, { useState, useRef, useLayoutEffect } from 'react';
import Canvas, { CanvasHandle } from './Canvas';
import Toolbar from './Toolbar';
import { ToolSettings, ToolType, ImageAspectRatio } from '../types';

interface SketchpadProps {
  onGenerate: (payload: { prompt: string; sketchImageBase64: string; aspectRatio: ImageAspectRatio; }) => void;
  isSending: boolean;
}

const Sketchpad: React.FC<SketchpadProps> = ({ onGenerate, isSending }) => {
  const [prompt, setPrompt] = useState('');
  const [settings, setSettings] = useState<ToolSettings>({
    tool: ToolType.BRUSH,
    color: '#000000',
    brushSize: 5,
  });
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>(ImageAspectRatio.ONE_TO_ONE);
  
  const canvasRef = useRef<CanvasHandle>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      setCanvasSize({ width: container.clientWidth, height: container.clientHeight });
    });

    observer.observe(container);
    // Initial size set
    setCanvasSize({ width: container.clientWidth, height: container.clientHeight });

    return () => observer.disconnect();
  }, []);

  const handleGenerate = () => {
    if (!prompt.trim() || isSending || !canvasRef.current) return;
    const sketchImageBase64 = canvasRef.current.getDataURL();
    onGenerate({ prompt, sketchImageBase64, aspectRatio });
  };
  
  const handleClear = () => {
    canvasRef.current?.clear();
  };

  const getAspectRatioClass = () => {
    switch (aspectRatio) {
      case ImageAspectRatio.THREE_TO_FOUR: return 'aspect-[3/4]';
      case ImageAspectRatio.FOUR_TO_THREE: return 'aspect-[4/3]';
      case ImageAspectRatio.NINE_TO_SIXTEEN: return 'aspect-[9/16]';
      case ImageAspectRatio.SIXTEEN_TO_NINE: return 'aspect-[16/9]';
      case ImageAspectRatio.ONE_TO_ONE:
      default: return 'aspect-square';
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row gap-4 p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      {/* Left side - Canvas and Toolbar */}
      <div className="flex-1 flex flex-col gap-4 items-center justify-center min-w-0">
        <div ref={containerRef} className={`w-full max-w-2xl bg-white rounded-lg shadow-lg ${getAspectRatioClass()}`}>
            {canvasSize.width > 0 && (
                <Canvas ref={canvasRef} settings={settings} width={canvasSize.width} height={canvasSize.height} />
            )}
        </div>
        <Toolbar settings={settings} onSettingsChange={(newSettings) => setSettings(s => ({...s, ...newSettings}))} />
      </div>

      {/* Right side - Controls */}
      <div className="w-full md:w-80 lg:w-96 flex flex-col gap-4 bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
        <h2 className="text-xl font-bold text-white text-center">AI Sketchpad</h2>
        <p className="text-sm text-gray-400 text-center">Bring your sketches to life. Draw something simple and describe what you want to see.</p>
        
        <div className="space-y-4 flex-grow flex flex-col">
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'A majestic lion with a fiery mane, photorealistic, cinematic lighting'"
                rows={5}
                className="w-full p-3 bg-gray-700 rounded-lg resize-y text-sm flex-grow"
                disabled={isSending}
            />

            <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Aspect Ratio</label>
                <select value={aspectRatio} onChange={e => setAspectRatio(e.target.value as ImageAspectRatio)} className="w-full p-2 bg-gray-700 rounded-lg">
                    {Object.values(ImageAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
                </select>
            </div>
            
            <div className="flex gap-2">
                <button
                  onClick={handleClear}
                  disabled={isSending}
                  className="w-full p-3 bg-gray-600 rounded-lg hover:bg-gray-500 font-semibold"
                >
                    Clear
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={isSending || !prompt.trim()}
                  className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-semibold disabled:bg-gray-600 flex items-center justify-center gap-2"
                >
                     {isSending ? (
                        <>
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            Generating...
                        </>
                     ) : 'Generate'}
                </button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Sketchpad;
