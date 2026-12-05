import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Film, Camera, Sliders, Sparkles, RefreshCw, Wand2, 
  Layers, Move, ArrowUpRight, Maximize2, ShieldCheck, Play 
} from 'lucide-react';

const RUNWAY_MODELS = [
  { id: 'gen3_alpha', name: 'TrueArtAvatar MotionFX Alpha', badge: 'Flagship 4K', desc: 'Industry-leading cinematic motion, ultra-realistic physics, and photorealism' },
  { id: 'gen2', name: 'TrueArtAvatar MotionFX Core', badge: 'High Speed', desc: 'Standard AI video diffusion with fine temporal consistency' },
  { id: 'act_one', name: 'MotionFX Performance', badge: 'Facial Capture', desc: 'Transfers human facial performance and expression to 3D characters' }
];

const CINEMATIC_STYLES = [
  { id: '35mm_film', name: '35mm Panavision Film', promptSuffix: 'shot on 35mm Panavision, Kodak Portra 400 tone, authentic film grain, anamorphic flare, 24fps' },
  { id: 'drone_aerial', name: '4K FPV Drone Cinematic', promptSuffix: 'sweeping cinematic aerial drone shot, smooth motion blur, golden hour lighting, 8k resolution' },
  { id: 'cyberpunk_neon', name: 'Cyberpunk Neon Blade Runner', promptSuffix: 'cyberpunk aesthetic, volumetric fog, neon reflections on wet asphalt, atmospheric lighting' },
  { id: 'hyperrealism', name: 'Hyper-Realistic Commercial', promptSuffix: 'shot on ARRI Alexa Mini, clean studio lighting, pristine product commercial quality' },
  { id: 'anime_makoto', name: 'Makoto Shinkai Anime', promptSuffix: 'Makoto Shinkai anime style, vibrant skies, emotional lighting, hand-drawn anime animation' }
];

const RunwayStudio: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState(RUNWAY_MODELS[0].id);
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('blurry, distorted, low quality, warped hands, artifacts, flickering');
  const [selectedStyle, setSelectedStyle] = useState(CINEMATIC_STYLES[0].id);
  
  // Camera Motion Controls
  const [pan, setPan] = useState<number>(0); // -10 (Left) to +10 (Right)
  const [tilt, setTilt] = useState<number>(0); // -10 (Down) to +10 (Up)
  const [zoom, setZoom] = useState<number>(2); // -10 (Zoom out) to +10 (Zoom in)
  const [roll, setRoll] = useState<number>(0); // -10 to +10
  const [motionIntensity, setMotionIntensity] = useState<number>(5); // 1 to 10
  
  // Video Specs
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1' | '21:9'>('16:9');
  const [duration, setDuration] = useState<'5s' | '10s'>('5s');
  const [fps, setFps] = useState<'24fps' | '30fps' | '60fps'>('24fps');
  const [seed, setSeed] = useState<string>('');
  const [watermark, setWatermark] = useState(false);

  const handleRandomSeed = () => {
    setSeed(Math.floor(Math.random() * 999999999).toString());
  };

  const getCombinedPrompt = () => {
    const styleObj = CINEMATIC_STYLES.find(s => s.id === selectedStyle);
    const styleString = styleObj ? `, ${styleObj.promptSuffix}` : '';
    return `${prompt}${styleString}`;
  };

  return (
    <StudioBase mode={ChatMode.RUNWAY_STUDIO} title="TrueArtAvatar MotionFX – Gen-3 Alpha Cinematic Video Engine">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-red-950 via-slate-900 to-rose-950 border border-red-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-red-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-red-500/20 border border-red-500/40 rounded-full">Hollywood Grade</span>
                <span>MotionFX Camera & Brush Control</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Film className="text-red-500 w-6 h-6" /> TrueArtAvatar MotionFX Studio
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">
                Transform text, images, and camera direction vectors into high-fidelity cinematic video shots with fine motion brush controls.
              </p>
            </div>

            <div className="flex bg-gray-900 border border-gray-800 p-1 rounded-xl">
              {RUNWAY_MODELS.map(m => (
                <button
                  key={m.id}
                  onClick={() => setSelectedModel(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    selectedModel === m.id ? 'bg-red-600 text-white shadow' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {m.name.split(' ').slice(1).join(' ') || m.name}
                </button>
              ))}
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Prompting & Style presets */}
            <div className="lg:col-span-7 space-y-4">
              {/* Prompt Box */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Wand2 size={14} className="text-red-400" /> Cinematic Prompt & Scene Direction
                  </h3>
                  <span className="text-[10px] text-red-400 bg-red-400/10 px-2 py-0.5 rounded border border-red-400/20">
                    MotionFX Enhanced
                  </span>
                </div>

                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="Describe your scene: 'Close up of a cyberpunk samurai walking in rainy Tokyo, neon reflections on wet glass, cinematic lighting, shallow depth of field'..."
                  className="w-full h-32 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-red-500 placeholder-gray-500 resize-none custom-scrollbar"
                />

                {/* Style Preset Selector */}
                <div className="space-y-1.5">
                  <label className="text-[11px] text-gray-400 block">Cinematic Aesthetics Preset:</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CINEMATIC_STYLES.map(style => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedStyle(style.id)}
                        className={`p-2 rounded-xl text-left border transition text-xs ${
                          selectedStyle === style.id 
                            ? 'bg-red-500/10 border-red-500 text-red-300 font-semibold' 
                            : 'bg-gray-800/80 border-gray-700 text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        {style.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Negative Prompt */}
                <div className="space-y-1">
                  <label className="text-[11px] text-gray-400 block">Negative Prompt (Elements to avoid):</label>
                  <input
                    type="text"
                    value={negativePrompt}
                    onChange={e => setNegativePrompt(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              {/* Render Settings */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Aspect Ratio</label>
                  <select
                    value={aspectRatio}
                    onChange={e => setAspectRatio(e.target.value as any)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="16:9">16:9 (Landscape HD)</option>
                    <option value="9:16">9:16 (Shorts / Reels)</option>
                    <option value="1:1">1:1 (Square)</option>
                    <option value="21:9">21:9 (Cinemascope)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Duration</label>
                  <select
                    value={duration}
                    onChange={e => setDuration(e.target.value as any)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="5s">5 Seconds</option>
                    <option value="10s">10 Seconds Extended</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Frame Rate</label>
                  <select
                    value={fps}
                    onChange={e => setFps(e.target.value as any)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="24fps">24 fps (Cinema Film)</option>
                    <option value="30fps">30 fps (Broadcast)</option>
                    <option value="60fps">60 fps (Fluid)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-gray-400 block mb-1">Seed</label>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      placeholder="Random"
                      value={seed}
                      onChange={e => setSeed(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white text-xs"
                    />
                    <button onClick={handleRandomSeed} className="p-2 bg-gray-800 border border-gray-700 rounded-xl hover:bg-gray-700 text-gray-300">
                      <RefreshCw size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Camera Motion Director & Vector Sliders */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Camera size={14} className="text-red-400" /> Camera Motion Director (3D Vectors)
                  </h3>
                  <span className="text-[10px] text-gray-400">XYZ Space</span>
                </div>

                {/* Motion Vector Sliders */}
                <div className="space-y-3 bg-gray-800/60 p-3 rounded-xl border border-gray-700/80">
                  {/* Pan */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-300 mb-1">
                      <span>Pan (Horizontal): {pan > 0 ? `Right (+${pan})` : pan < 0 ? `Left (${pan})` : 'Static (0)'}</span>
                    </div>
                    <input
                      type="range"
                      min="-10"
                      max="10"
                      value={pan}
                      onChange={e => setPan(parseInt(e.target.value))}
                      className="w-full accent-red-500"
                    />
                  </div>

                  {/* Tilt */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-300 mb-1">
                      <span>Tilt (Vertical): {tilt > 0 ? `Up (+${tilt})` : tilt < 0 ? `Down (${tilt})` : 'Level (0)'}</span>
                    </div>
                    <input
                      type="range"
                      min="-10"
                      max="10"
                      value={tilt}
                      onChange={e => setTilt(parseInt(e.target.value))}
                      className="w-full accent-red-500"
                    />
                  </div>

                  {/* Zoom */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-300 mb-1">
                      <span>Zoom / Push: {zoom > 0 ? `Zoom In (+${zoom})` : zoom < 0 ? `Zoom Out (${zoom})` : 'Fixed (0)'}</span>
                    </div>
                    <input
                      type="range"
                      min="-10"
                      max="10"
                      value={zoom}
                      onChange={e => setZoom(parseInt(e.target.value))}
                      className="w-full accent-red-500"
                    />
                  </div>

                  {/* Roll */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-300 mb-1">
                      <span>Roll / Rotation: {roll > 0 ? `CW (+${roll})` : roll < 0 ? `CCW (${roll})` : '0°'}</span>
                    </div>
                    <input
                      type="range"
                      min="-10"
                      max="10"
                      value={roll}
                      onChange={e => setRoll(parseInt(e.target.value))}
                      className="w-full accent-red-500"
                    />
                  </div>

                  {/* Motion Intensity */}
                  <div className="pt-2 border-t border-gray-700 flex justify-between items-center text-xs">
                    <span className="text-gray-300">Overall Motion Dynamic:</span>
                    <span className="font-bold text-red-400 font-mono">{motionIntensity}/10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={motionIntensity}
                    onChange={e => setMotionIntensity(parseInt(e.target.value))}
                    className="w-full accent-red-500"
                  />
                </div>

                {/* Generate Button */}
                <button
                  onClick={() => handleGenerate(JSON.stringify({
                    model: selectedModel,
                    prompt: getCombinedPrompt(),
                    negativePrompt,
                    cameraVectors: { pan, tilt, zoom, roll, motionIntensity },
                    aspectRatio,
                    duration,
                    fps,
                    seed
                  }))}
                  disabled={loading || !prompt.trim()}
                  className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 transition disabled:opacity-50"
                >
                  <Film size={16} /> {loading ? 'Rendering TrueArtAvatar MotionFX Video...' : 'Generate TrueArtAvatar MotionFX Video'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudioBase>
  );
};

export default RunwayStudio;
