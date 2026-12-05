import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Film, Camera, Sliders, Sparkles, Image as ImageIcon, 
  Layers, Move, ShieldCheck, Wand2, RefreshCw 
} from 'lucide-react';

const KLING_ENGINES = [
  { id: 'kling_1_5_pro', name: 'TrueArtAvatar PhysVid Pro', badge: 'High Quality', desc: 'Superior complex motion dynamics, fine physical accuracy, and cinema lighting' },
  { id: 'kling_1_5_std', name: 'TrueArtAvatar PhysVid Standard', badge: 'Fast Generation', desc: 'Rapid generation for rapid ideation and preview animations' }
];

const KlingAiStudio: React.FC = () => {
  const [engine, setEngine] = useState(KLING_ENGINES[0].id);
  const [mode, setMode] = useState<'text2video' | 'image2video'>('text2video');
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('blurry, deformed, unrealistic physics, flickering, distorted anatomy');
  
  // Image Anchors
  const [imageUrl, setImageUrl] = useState('');
  const [tailImageUrl, setTailImageUrl] = useState('');
  
  // Motion & Camera
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [duration, setDuration] = useState<'5s' | '10s'>('5s');
  const [cameraMode, setCameraMode] = useState<'simple' | 'custom'>('simple');
  const [cameraMovement, setCameraMovement] = useState('horizontal_pan');
  const [panSpeed, setPanSpeed] = useState<number>(3);
  const [creativity, setCreativity] = useState<number>(0.8);

  return (
    <StudioBase mode={ChatMode.KLING_STUDIO} title="TrueArtAvatar PhysVid – Motion Physics & Image-to-Video">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border border-purple-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-purple-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/40 rounded-full">PhysVid Diffusion</span>
                <span>Complex Physical Simulation</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Film className="text-purple-400 w-6 h-6" /> TrueArtAvatar PhysVid Studio
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">
                Generate high-definition 1080p video clips with complex physics, fluid cloth/liquid dynamics, and multi-brush motion anchors.
              </p>
            </div>

            <div className="flex bg-gray-900 border border-gray-800 p-1 rounded-xl">
              {[
                { id: 'text2video', label: 'Text-to-Video', icon: Wand2 },
                { id: 'image2video', label: 'Image-to-Video', icon: ImageIcon }
              ].map(m => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    mode === m.id ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <m.icon size={13} /> {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Engine Bar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {KLING_ENGINES.map(eng => {
              const isSelected = engine === eng.id;
              return (
                <div
                  key={eng.id}
                  onClick={() => setEngine(eng.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition ${
                    isSelected ? 'bg-purple-500/10 border-purple-500 shadow-md ring-1 ring-purple-500' : 'bg-gray-900 border-gray-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{eng.name}</span>
                    <span className="text-[10px] bg-gray-800 text-purple-300 px-2 py-0.5 rounded">{eng.badge}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">{eng.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Studio Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Prompt & Image Anchors */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Wand2 size={14} className="text-purple-400" /> Prompt & Motion Directives
                  </h3>
                  <span className="text-[10px] text-gray-400 font-mono">1080p Ultra-HD</span>
                </div>

                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="Describe your scene: 'Slow motion pouring of sparkling golden liquid into a crystal glass, liquid droplets bouncing, dramatic soft studio rim lighting'..."
                  className="w-full h-32 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-purple-500 resize-none custom-scrollbar placeholder-gray-500"
                />

                {mode === 'image2video' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-800 text-xs">
                    <div>
                      <label className="text-[11px] text-gray-400 block mb-1">Source Starting Image URL</label>
                      <input
                        type="text"
                        value={imageUrl}
                        onChange={e => setImageUrl(e.target.value)}
                        placeholder="https://... (Start Frame)"
                        className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 block mb-1">Tail Ending Image URL (Optional)</label>
                      <input
                        type="text"
                        value={tailImageUrl}
                        onChange={e => setTailImageUrl(e.target.value)}
                        placeholder="https://... (End Frame)"
                        className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white text-xs"
                      />
                    </div>
                  </div>
                )}

                {/* Negative Prompt */}
                <div className="space-y-1">
                  <label className="text-[11px] text-gray-400 block">Negative Prompt:</label>
                  <input
                    type="text"
                    value={negativePrompt}
                    onChange={e => setNegativePrompt(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-2.5 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Render Settings */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Aspect Ratio</label>
                  <select
                    value={aspectRatio}
                    onChange={e => setAspectRatio(e.target.value as any)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="16:9">16:9 (Landscape)</option>
                    <option value="9:16">9:16 (Shorts / Reels)</option>
                    <option value="1:1">1:1 (Square)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Duration</label>
                  <select
                    value={duration}
                    onChange={e => setDuration(e.target.value as any)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="5s">5 Seconds</option>
                    <option value="10s">10 Seconds (Pro)</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                    <span>Adherence: {(creativity * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.3"
                    max="1.0"
                    step="0.05"
                    value={creativity}
                    onChange={e => setCreativity(parseFloat(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Camera & Motion Controls */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Move size={14} className="text-purple-400" /> PhysVid 3D Camera Controls
                </h3>

                <div className="space-y-2">
                  {[
                    { id: 'horizontal_pan', name: 'Horizontal Tracking Pan', desc: 'Smooth horizontal truck along action line' },
                    { id: 'vertical_tilt', name: 'Vertical Crane / Tilt', desc: 'Tilts vertically from ground to sky' },
                    { id: 'zoom_in', name: 'Dolly Push Zoom In', desc: 'Cinematic zoom focusing on central subject' },
                    { id: 'orbital_sweep', name: 'Orbital Dynamic Sweep', desc: 'Curved camera flight around keyframe subject' }
                  ].map(cam => (
                    <div
                      key={cam.id}
                      onClick={() => setCameraMovement(cam.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition ${
                        cameraMovement === cam.id ? 'bg-purple-500/10 border-purple-500 ring-1 ring-purple-500' : 'bg-gray-800/80 border-gray-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{cam.name}</div>
                      <p className="text-[10px] text-gray-400 mt-0.5">{cam.desc}</p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleGenerate(JSON.stringify({
                    engine,
                    mode,
                    prompt,
                    negativePrompt,
                    aspectRatio,
                    duration,
                    cameraMovement,
                    creativity,
                    imageUrl: mode === 'image2video' ? imageUrl : undefined,
                    tailImageUrl: mode === 'image2video' ? tailImageUrl : undefined
                  }))}
                  disabled={loading || !prompt.trim()}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition disabled:opacity-50"
                >
                  <Film size={16} /> {loading ? 'Synthesizing PhysVid Shot...' : 'Generate TrueArtAvatar PhysVid Video'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudioBase>
  );
};

export default KlingAiStudio;
