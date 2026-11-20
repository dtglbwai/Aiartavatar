import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Camera, Sparkles, Move, RefreshCw, Image as ImageIcon, 
  Layers, Film, Sliders, CheckCircle, Wand2 
} from 'lucide-react';

const CAMERA_MANEUVERS = [
  { id: 'orbit_360', name: '🔄 360° Panoramic Orbit', desc: 'Smooth orbital rotation around central focal subject' },
  { id: 'dolly_vertigo', name: '📐 Hitchcock Vertigo Zoom', desc: 'Dolly in while zooming out for intense cinematic tension' },
  { id: 'crane_up', name: '🏗️ High Crane Rise', desc: 'Ascends vertically into expansive aerial overview' },
  { id: 'push_in', name: '🎯 Fast Push-In Focus', desc: 'Accelerates directly toward subject face or hero element' },
  { id: 'fps_fpv', name: '🚀 FPV Drone Flythrough', desc: 'Ultra-dynamic high-speed flight between obstacles' }
];

const LumaStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [cameraMove, setCameraMove] = useState(CAMERA_MANEUVERS[0].id);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1' | '21:9'>('16:9');
  const [loopVideo, setLoopVideo] = useState(false);
  const [creativity, setCreativity] = useState<number>(0.75); // 0.1 to 1.0
  const [startImageUrl, setStartImageUrl] = useState('');
  const [endImageUrl, setEndImageUrl] = useState('');
  const [mode, setMode] = useState<'text2video' | 'keyframes'>('text2video');

  return (
    <StudioBase mode={ChatMode.LUMA_STUDIO} title="Luma Dream Machine – Next-Gen Camera Orbit & Keyframe Diffusion">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-cyan-950 border border-teal-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-teal-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-teal-500/20 border border-teal-500/40 rounded-full">Dream Machine 1.5</span>
                <span>Camera Paths & Keyframing</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Camera className="text-teal-400 w-6 h-6" /> Luma Labs AI Video Studio
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">
                Synthesize photorealistic video sequences with first-frame & last-frame anchors, 360° orbital camera control, and realistic liquid/cloth physics.
              </p>
            </div>

            <div className="flex bg-gray-900 border border-gray-800 p-1 rounded-xl">
              {[
                { id: 'text2video', label: 'Prompt to Video', icon: Wand2 },
                { id: 'keyframes', label: 'Start & End Keyframes', icon: ImageIcon }
              ].map(m => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    mode === m.id ? 'bg-teal-600 text-white shadow' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <m.icon size={13} /> {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Studio Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Prompting & Keyframes */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Wand2 size={14} className="text-teal-400" /> Scene Description & Physics Prompt
                  </h3>
                  <span className="text-[10px] text-teal-400 bg-teal-400/10 px-2 py-0.5 rounded border border-teal-400/20">
                    Dream Machine 1.5
                  </span>
                </div>

                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="Describe your scene: 'A futuristic glass supercar accelerating across a wet neon highway at night, realistic water splashes, camera orbits 360 around the chassis'..."
                  className="w-full h-32 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-teal-500 resize-none custom-scrollbar placeholder-gray-500"
                />

                {/* Keyframe inputs if in keyframe mode */}
                {mode === 'keyframes' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-800 text-xs">
                    <div>
                      <label className="text-[11px] text-gray-400 block mb-1">Start Frame Image URL</label>
                      <input
                        type="text"
                        value={startImageUrl}
                        onChange={e => setStartImageUrl(e.target.value)}
                        placeholder="https://... (Start image anchor)"
                        className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white text-xs focus:outline-none focus:border-teal-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 block mb-1">End Frame Image URL</label>
                      <input
                        type="text"
                        value={endImageUrl}
                        onChange={e => setEndImageUrl(e.target.value)}
                        placeholder="https://... (Interpolated end anchor)"
                        className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white text-xs focus:outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Render Settings */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Aspect Ratio</label>
                  <select
                    value={aspectRatio}
                    onChange={e => setAspectRatio(e.target.value as any)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-teal-500"
                  >
                    <option value="16:9">16:9 (Landscape)</option>
                    <option value="9:16">9:16 (Shorts / Reels)</option>
                    <option value="1:1">1:1 (Square)</option>
                    <option value="21:9">21:9 (Cinemascope)</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                    <span>Prompt Adherence: {(creativity * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="1.0"
                    step="0.05"
                    value={creativity}
                    onChange={e => setCreativity(parseFloat(e.target.value))}
                    className="w-full accent-teal-500"
                  />
                </div>

                <div className="flex items-center justify-between bg-gray-800/80 p-2 rounded-xl border border-gray-700">
                  <span className="text-gray-300 text-xs">Seamless Loop</span>
                  <button
                    onClick={() => setLoopVideo(!loopVideo)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      loopVideo ? 'bg-teal-500 text-black' : 'bg-gray-700 text-gray-400'
                    }`}
                  >
                    {loopVideo ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: 3D Camera Maneuvers Selector */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Move size={14} className="text-teal-400" /> Cinematic Camera Maneuver
                </h3>

                <div className="space-y-2">
                  {CAMERA_MANEUVERS.map(maneuver => {
                    const isSelected = cameraMove === maneuver.id;
                    return (
                      <div
                        key={maneuver.id}
                        onClick={() => setCameraMove(maneuver.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition ${
                          isSelected 
                            ? 'bg-teal-500/10 border-teal-500 shadow-md ring-1 ring-teal-500' 
                            : 'bg-gray-800/80 hover:bg-gray-800 border-gray-700'
                        }`}
                      >
                        <div className="text-xs font-bold text-white">{maneuver.name}</div>
                        <p className="text-[11px] text-gray-400 mt-0.5">{maneuver.desc}</p>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => handleGenerate(JSON.stringify({
                    prompt,
                    cameraMove,
                    aspectRatio,
                    loopVideo,
                    creativity,
                    mode,
                    startImageUrl: mode === 'keyframes' ? startImageUrl : undefined,
                    endImageUrl: mode === 'keyframes' ? endImageUrl : undefined
                  }))}
                  disabled={loading || !prompt.trim()}
                  className="w-full py-3 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 transition disabled:opacity-50"
                >
                  <Camera size={16} /> {loading ? 'Synthesizing Dream Machine Shot...' : 'Generate Luma Dream Video'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudioBase>
  );
};

export default LumaStudio;
