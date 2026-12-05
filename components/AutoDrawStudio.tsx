
import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Canvas, { CanvasHandle } from './Canvas';
import Toolbar from './Toolbar';
import { ToolSettings, ToolType, ImageAspectRatio } from '../types';
import { geminiService } from '../services/geminiService';

interface AutoDrawStudioProps {
  onSuggest: (labels: string[]) => void;
  onFinalize: (image: string) => void;
  isSending: boolean;
}

const AutoDrawStudio: React.FC<AutoDrawStudioProps> = ({ onSuggest, onFinalize, isSending }) => {
  const [settings, setSettings] = useState<ToolSettings>({
    tool: ToolType.BRUSH,
    color: '#000000',
    brushSize: 5,
  });
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [refinedImage, setRefinedImage] = useState<string | null>(null);
  const [savedSketches, setSavedSketches] = useState<string[]>([]);
  
  const canvasRef = useRef<CanvasHandle>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  // Load sketches from "database" (localStorage)
  useEffect(() => {
    const stored = localStorage.getItem('autodraw_history');
    if (stored) {
        try {
            setSavedSketches(JSON.parse(stored));
        } catch (e) {
            console.error(e);
        }
    }
  }, []);

  const handleSaveToDatabase = (img: string) => {
    const updated = [img, ...savedSketches];
    setSavedSketches(updated);
    localStorage.setItem('autodraw_history', JSON.stringify(updated));
  };

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      setCanvasSize({ width: container.clientWidth, height: container.clientHeight });
    });

    observer.observe(container);
    setCanvasSize({ width: container.clientWidth, height: container.clientHeight });

    return () => observer.disconnect();
  }, []);

  const handleRecognize = async () => {
    if (!canvasRef.current || isRecognizing) return;
    setIsRecognizing(true);
    try {
        const sketch = canvasRef.current.getDataURL();
        const labels = await geminiService.recognizeSketch(sketch);
        setSuggestions(labels);
        onSuggest(labels);
    } catch (error) {
        console.error(error);
    } finally {
        setIsRecognizing(false);
    }
  };

  const handleSelectSuggestion = async (label: string) => {
    if (isSending || isRefining) return;
    setIsRefining(true);
    try {
        const prompt = `A simple, clean, professional vector icon of a ${label}. Minimalist line art, clean white background, black lines. Professional clip art style.`;
        const image = await geminiService.generateImage(prompt, ImageAspectRatio.ONE_TO_ONE);
        setRefinedImage(image);
        onFinalize(image);
    } catch (error) {
        console.error(error);
    } finally {
        setIsRefining(false);
    }
  };
  
  const handleClear = () => {
    canvasRef.current?.clear();
    setSuggestions([]);
    setRefinedImage(null);
  };

  return (
    <div className="flex-1 flex flex-col gap-4 p-4 bg-gray-900 custom-scrollbar overflow-y-auto">
      {/* Suggestions Row */}
      <div className="w-full bg-gray-800 p-3 rounded-xl border border-gray-700 min-h-[64px] flex items-center gap-3 overflow-x-auto no-scrollbar">
        <span className="text-sm font-bold text-blue-400 whitespace-nowrap">Suggestions:</span>
        {isRecognizing || isRefining ? (
            <div className="flex items-center gap-2 text-gray-400 animate-pulse">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                {isRefining ? 'Refining Design...' : 'Analyzing Sketch...'}
            </div>
        ) : suggestions.length > 0 ? (
            suggestions.map((s, idx) => (
                <button
                    key={idx}
                    onClick={() => handleSelectSuggestion(s)}
                    className="px-4 py-1 bg-blue-600/20 border border-blue-500/50 rounded-full text-sm text-blue-100 hover:bg-blue-600/40 transition-colors whitespace-nowrap flex items-center gap-2"
                >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    {s}
                </button>
            ))
        ) : (
            <span className="text-gray-500 text-sm">Draw something to see suggestions...</span>
        )}
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-6">
        {/* Drawing Area */}
        <div className="flex-1 flex flex-col gap-4 items-center justify-center min-w-0">
          <div ref={containerRef} className="w-full max-w-3xl aspect-[4/3] bg-white rounded-lg shadow-2xl relative group border-4 border-gray-700 overflow-hidden">
              {canvasSize.width > 0 && (
                  <Canvas ref={canvasRef} settings={settings} width={canvasSize.width} height={canvasSize.height} />
              )}
              
              <AnimatePresence>
                {refinedImage && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="absolute inset-0 bg-white flex items-center justify-center z-10"
                    >
                        <img src={refinedImage} alt="Refined" className="max-w-full max-h-full object-contain p-4" />
                        <div className="absolute top-4 left-4 flex gap-2">
                            <button 
                                onClick={() => setRefinedImage(null)}
                                className="p-2 bg-gray-800/80 text-white rounded-full hover:bg-gray-700 transition-colors shadow-lg"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                            </button>
                            <button 
                                onClick={() => handleSaveToDatabase(refinedImage!)}
                                className="p-2 bg-blue-600/80 text-white rounded-full hover:bg-blue-500 transition-colors shadow-lg"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                            </button>
                        </div>
                    </motion.div>
                )}
              </AnimatePresence>

              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                <button onClick={handleClear} className="p-2 bg-red-600 text-white rounded-md hover:bg-red-700 shadow-lg">
                    Clear
                </button>
              </div>
          </div>
          <Toolbar settings={settings} onSettingsChange={(newSettings) => setSettings(s => ({...s, ...newSettings}))} />
        </div>

        {/* Info & Side Panel */}
        <div className="w-full md:w-80 flex flex-col gap-4 bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-xl">
            <h2 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                TrueArtAvatar SketchDraw
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
                Experience the magic of TrueArtAvatar SketchDraw. Sketch your idea roughly, and let TrueArtAvatar Neural Vision recognize your intent. Click a suggestion to replace your sketch with a professional masterpiece.
            </p>
            
            <div className="mt-4 p-4 bg-gray-900/50 rounded-xl border border-gray-700 flex flex-col gap-3">
                <button
                    onClick={handleRecognize}
                    disabled={isRecognizing}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg font-bold text-white shadow-lg disabled:opacity-50 hover:from-blue-500 hover:to-cyan-500 transition-all flex items-center justify-center gap-2"
                >
                    {isRecognizing ? 'Analyzing...' : 'Identify Drawing'}
                </button>
                <div className="text-[10px] text-gray-500 text-center uppercase tracking-widest font-bold">
                    Powered by TrueArtAvatar Neural Vision
                </div>
            </div>

            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2 mt-4">
                {savedSketches.length > 0 && (
                   <div className="flex flex-col gap-3">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Sketch History ({savedSketches.length})</label>
                        <div className="grid grid-cols-2 gap-2">
                             {savedSketches.map((img, idx) => (
                                 <button 
                                     key={idx}
                                     onClick={() => setRefinedImage(img)}
                                     className="aspect-square bg-white rounded-lg border border-gray-700 overflow-hidden hover:border-blue-500 transition-colors"
                                 >
                                     <img src={img} className="w-full h-full object-contain p-1" alt="History" />
                                 </button>
                             ))}
                        </div>
                   </div>
                )}
            </div>

            <div className="p-4 rounded-xl bg-blue-900/20 border border-blue-500/30 mt-auto">
                <h4 className="text-xs font-bold text-blue-400 mb-2 uppercase tracking-wide">How it works:</h4>
                <ul className="text-xs text-gray-400 space-y-2">
                    <li className="flex gap-2"><span>1.</span> Draw a rough shape of any object.</li>
                    <li className="flex gap-2"><span>2.</span> Click "Identify Drawing".</li>
                    <li className="flex gap-2"><span>3.</span> Choose the most accurate suggestion.</li>
                </ul>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AutoDrawStudio;
