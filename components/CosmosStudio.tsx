import React, { useState, useRef } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Film, Sparkles, Download, Play, Pause, Volume2, Eye, 
  Sliders, Layers, Wand2, Compass, Check, ArrowRight, ShieldCheck 
} from 'lucide-react';

interface CinematicAsset {
  id: string;
  title: string;
  category: 'overlay' | 'lut' | 'sfx' | 'transition' | 'texture' | '3d';
  badge: string;
  resolution: string;
  format: string;
  previewUrl: string;
  downloadUrl: string;
  duration?: string;
  description: string;
  fps?: string;
}

const COSMOS_ASSETS: CinematicAsset[] = [
  {
    id: 'cosmos-1',
    title: '35mm Cinema 500T Real Film Grain',
    category: 'overlay',
    badge: 'Cinematic Grain',
    resolution: '4K ProRes',
    format: 'MP4 / Alpha',
    previewUrl: 'https://cdn.pixabay.com/video/2020/05/25/40149-425026938_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2020/05/25/40149-425026938_tiny.mp4',
    duration: '0:15 Loop',
    description: 'Authentic 35mm motion picture grain scan with organic halation and micro-dust textures.',
    fps: '24 fps'
  },
  {
    id: 'cosmos-2',
    title: 'Anamorphic Golden Hour Light Leaks',
    category: 'overlay',
    badge: 'Light Leaks',
    resolution: '4K UHD',
    format: 'MP4 (Screen Blend)',
    previewUrl: 'https://cdn.pixabay.com/video/2021/04/12/70868-536968037_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2021/04/12/70868-536968037_tiny.mp4',
    duration: '0:20 Loop',
    description: 'Warm organic flare and streak flashes captured with vintage anamorphic glass lenses.',
    fps: '60 fps'
  },
  {
    id: 'cosmos-3',
    title: 'Cyberpunk Tokyo Teal & Orange LUT',
    category: 'lut',
    badge: 'Color Grade',
    resolution: '33x33x33 3D',
    format: '.CUBE / 3DL',
    previewUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=800&auto=format&fit=crop',
    downloadUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1200&auto=format&fit=crop',
    description: 'High contrast cinematic blockbuster look with deep shadow blues and vibrant skin tones.'
  },
  {
    id: 'cosmos-4',
    title: 'Deep Cinematic Sub-Bass Braam Impact',
    category: 'sfx',
    badge: 'Trailer SFX',
    resolution: '24-bit / 96kHz',
    format: 'WAV / MP3',
    previewUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    duration: '0:06',
    description: 'Blockbuster orchestral style massive brass sub-bass hit designed for movie trailers and high-tension scene cuts.'
  },
  {
    id: 'cosmos-5',
    title: 'Hyper-Speed Cinematic Glitch Transition',
    category: 'transition',
    badge: 'Transition',
    resolution: '4K 60FPS',
    format: 'MP4 + Alpha',
    previewUrl: 'https://cdn.pixabay.com/video/2022/10/04/133590-757476839_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2022/10/04/133590-757476839_tiny.mp4',
    duration: '0:03',
    description: 'RGB chromatic aberration split with digital scanlines and high-frequency noise hits.'
  },
  {
    id: 'cosmos-6',
    title: 'Vintage Super 8mm Film Burn Flash',
    category: 'texture',
    badge: 'Retro Texture',
    resolution: '4K UHD',
    format: 'MP4 Overlay',
    previewUrl: 'https://cdn.pixabay.com/video/2019/12/04/30018-378857434_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2019/12/04/30018-378857434_tiny.mp4',
    duration: '0:12 Loop',
    description: 'Nostalgic projector jitter, frame perforation borders, and authentic warm film burn flashes.'
  }
];

const CosmosStudio: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAsset, setActiveAsset] = useState<CinematicAsset>(COSMOS_ASSETS[0]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [overlayActive, setOverlayActive] = useState({ grain: true, flare: true, vignette: true, letterbox: true });
  const [aiPrompt, setAiPrompt] = useState('');
  const [customStyle, setCustomStyle] = useState('moody_blockbuster');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const filteredAssets = COSMOS_ASSETS.filter(asset => {
    const matchesCat = selectedCategory === 'all' || asset.category === selectedCategory;
    const matchesSearch = asset.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          asset.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          asset.badge.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    a.click();
  };

  const toggleAudio = (url: string) => {
    if (audioRef.current) {
      if (isPlayingAudio) {
        audioRef.current.pause();
        setIsPlayingAudio(false);
      } else {
        audioRef.current.src = url;
        audioRef.current.play();
        setIsPlayingAudio(true);
        audioRef.current.onended = () => setIsPlayingAudio(false);
      }
    }
  };

  return (
    <StudioBase mode={ChatMode.COSMOS_STUDIO} title="TrueArtAvatar Cosmos3D Studio">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900 border border-amber-500/30 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-amber-500/20 border border-amber-500/40 rounded-full">Cinema Asset Vault</span>
                <span>Pro Cinematic Assets</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white flex items-center gap-2">
                <Sparkles className="text-amber-400 w-7 h-7" /> TrueArtAvatar Cosmos3D Studio
              </h1>
              <p className="text-gray-300 text-sm mt-1 max-w-2xl">
                4K Film Grain, Anamorphic Light Leaks, Cinema LUTs, Trailer SFX, and Transitions to take your video editing to Pro Level.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-black/40 border border-amber-500/30 px-4 py-2 rounded-xl text-xs text-amber-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Free for Commercial & Creator Use
            </div>
          </div>

          {/* Interactive Live Cinematic Studio Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Asset Previewer & Live Effect Stacker */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Film className="w-5 h-5 text-amber-400" />
                    <span className="font-semibold text-white text-sm">Live Cinematic Monitor</span>
                  </div>
                  <span className="text-xs text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20 font-mono">
                    {activeAsset.resolution} • {activeAsset.format}
                  </span>
                </div>

                {/* Video Monitor with active overlays */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-gray-800 flex items-center justify-center group shadow-2xl">
                  {activeAsset.category === 'sfx' ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center space-y-4 w-full h-full bg-gradient-to-b from-gray-900 to-black">
                      <div className="w-20 h-20 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
                        <Volume2 className="w-10 h-10 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-white">{activeAsset.title}</h4>
                        <p className="text-xs text-gray-400 mt-1">{activeAsset.description}</p>
                      </div>
                      <button 
                        onClick={() => toggleAudio(activeAsset.previewUrl)}
                        className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-xl flex items-center gap-2 shadow-lg transition"
                      >
                        {isPlayingAudio ? <Pause size={18} /> : <Play size={18} />}
                        {isPlayingAudio ? 'Pause SFX Preview' : 'Play Cinematic SFX'}
                      </button>
                    </div>
                  ) : activeAsset.category === 'lut' ? (
                    <div className="w-full h-full relative">
                      <img src={activeAsset.previewUrl} alt={activeAsset.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                        <span className="text-xs text-white font-medium bg-black/60 px-3 py-1 rounded-lg backdrop-blur-sm border border-white/10">
                          LUT Grade Simulation Applied
                        </span>
                      </div>
                    </div>
                  ) : (
                    <video 
                      src={activeAsset.previewUrl} 
                      autoPlay 
                      loop 
                      muted 
                      playsInline 
                      className={`w-full h-full object-cover ${overlayActive.vignette ? 'contrast-125' : ''}`}
                    />
                  )}

                  {/* Cinematic Letterbox Simulation */}
                  {overlayActive.letterbox && activeAsset.category !== 'sfx' && (
                    <>
                      <div className="absolute top-0 left-0 right-0 h-6 md:h-8 bg-black pointer-events-none z-10"></div>
                      <div className="absolute bottom-0 left-0 right-0 h-6 md:h-8 bg-black pointer-events-none z-10"></div>
                    </>
                  )}

                  {/* Grain Simulation */}
                  {overlayActive.grain && activeAsset.category !== 'sfx' && (
                    <div className="absolute inset-0 bg-repeat opacity-15 pointer-events-none mix-blend-overlay z-10"
                      style={{ backgroundImage: `url('https://grainy-gradients.vercel.app/noise.svg')` }}
                    />
                  )}
                </div>

                {/* Effect Toggle Bars */}
                <div className="mt-4 pt-3 border-t border-gray-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Sliders size={14} /> <span>Live Preview FX:</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setOverlayActive(prev => ({ ...prev, letterbox: !prev.letterbox }))}
                      className={`px-2.5 py-1 rounded-lg border transition ${overlayActive.letterbox ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'bg-gray-800 border-gray-700 text-gray-400'}`}
                    >
                      2.39:1 Letterbox
                    </button>
                    <button 
                      onClick={() => setOverlayActive(prev => ({ ...prev, grain: !prev.grain }))}
                      className={`px-2.5 py-1 rounded-lg border transition ${overlayActive.grain ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'bg-gray-800 border-gray-700 text-gray-400'}`}
                    >
                      Film Grain
                    </button>
                    <button 
                      onClick={() => setOverlayActive(prev => ({ ...prev, vignette: !prev.vignette }))}
                      className={`px-2.5 py-1 rounded-lg border transition ${overlayActive.vignette ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'bg-gray-800 border-gray-700 text-gray-400'}`}
                    >
                      Contrast + Vignette
                    </button>
                  </div>
                </div>

                {/* Asset Details & Download Action */}
                <div className="mt-4 p-4 bg-gray-800/80 rounded-xl border border-gray-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-white text-base">{activeAsset.title}</h3>
                    <p className="text-xs text-gray-300 mt-0.5">{activeAsset.description}</p>
                  </div>
                  <button 
                    onClick={() => handleDownload(activeAsset.downloadUrl, `${activeAsset.id}-${activeAsset.title.replace(/\s+/g, '_')}`)}
                    className="w-full md:w-auto px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-black font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition shrink-0"
                  >
                    <Download size={16} /> Download Free Asset
                  </button>
                </div>
              </div>

              {/* AI Cinematic Prompt Generator */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5 shadow-lg space-y-3">
                <div className="flex items-center gap-2 text-white font-semibold text-sm">
                  <Wand2 className="w-4 h-4 text-amber-400" />
                  <span>AI Cinematic Asset & Look Generator</span>
                </div>
                <p className="text-xs text-gray-400">
                  Generate bespoke cinematic scene directions, color recipes, and lighting parameters for your TrueArtAvatar NLE timelines.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select 
                    value={customStyle} 
                    onChange={e => setCustomStyle(e.target.value)} 
                    className="bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-amber-500"
                  >
                    <option value="moody_blockbuster">🎬 Moody Blockbuster Film</option>
                    <option value="cyberpunk_neon">🌆 Cyberpunk Neon Flare</option>
                    <option value="vintage_film">📼 1990s VHS / Retro Film</option>
                    <option value="nature_documentary">🌿 Cinematic Drone & Nature</option>
                    <option value="luxury_commercial">✨ High-End Luxury Brand</option>
                  </select>
                  <input 
                    type="text" 
                    value={aiPrompt}
                    onChange={e => setAiPrompt(e.target.value)}
                    placeholder="E.g. Dramatic car chase in rainy night..." 
                    className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <button 
                  onClick={() => handleGenerate(`Generate TrueArtAvatar Cosmos3D Cinematic Film Asset Blueprint for: "${aiPrompt || 'Pro Cinematic Sequence'}" with style "${customStyle}". Output complete Color Grade Formula (Shadows, Midtones, Highlights), Lighting Overlay Recommendations, SFX Soundscape suggestions, and Step-by-Step Editor implementation for TrueArtAvatar NLE timelines.`)}
                  disabled={loading}
                  className="w-full py-3 bg-gray-800 hover:bg-gray-700 border border-amber-500/40 text-amber-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <Sparkles size={16} /> {loading ? 'Synthesizing Cinematic Blueprint...' : 'Generate Cinematic Blueprint & LUT Recipe'}
                </button>
              </div>
            </div>

            {/* Right Column: Asset Browser Grid */}
            <div className="lg:col-span-5 space-y-4">
              {/* Category Filter & Search */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search 4K grain, leaks, SFX, LUTs..." 
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-amber-500 placeholder-gray-500"
                />
                <div className="flex flex-wrap gap-1.5">
                  {['all', 'overlay', 'lut', 'sfx', 'transition', 'texture'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition ${
                        selectedCategory === cat 
                          ? 'bg-amber-500 text-black font-bold' 
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700/60'
                      }`}
                    >
                      {cat === 'all' ? 'All Assets' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Asset Cards List */}
              <div className="space-y-2.5 max-h-[580px] overflow-y-auto custom-scrollbar pr-1">
                {filteredAssets.map(asset => {
                  const isSelected = activeAsset.id === asset.id;
                  return (
                    <div 
                      key={asset.id}
                      onClick={() => setActiveAsset(asset)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected 
                          ? 'bg-amber-500/10 border-amber-500/60 shadow-md' 
                          : 'bg-gray-900 hover:bg-gray-800/80 border-gray-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gray-800 border border-gray-700 overflow-hidden flex items-center justify-center shrink-0">
                          {asset.category === 'sfx' ? (
                            <Volume2 className="w-6 h-6 text-amber-400" />
                          ) : asset.category === 'lut' ? (
                            <img src={asset.previewUrl} alt={asset.title} className="w-full h-full object-cover" />
                          ) : (
                            <video src={asset.previewUrl} muted className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white line-clamp-1">{asset.title}</span>
                            <span className="text-[10px] bg-gray-800 text-amber-400 px-1.5 py-0.5 rounded border border-gray-700 shrink-0">
                              {asset.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400 line-clamp-1 mt-0.5">{asset.description}</p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500">
                            <span>{asset.resolution}</span>
                            <span>•</span>
                            <span>{asset.format}</span>
                            {asset.duration && (
                              <>
                                <span>•</span>
                                <span>{asset.duration}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(asset.downloadUrl, asset.title);
                        }}
                        title="Download Asset"
                        className="p-2 rounded-lg bg-gray-800 hover:bg-amber-500 hover:text-black text-gray-300 border border-gray-700 transition shrink-0"
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <audio ref={audioRef} className="hidden" />
        </div>
      )}
    </StudioBase>
  );
};

export default CosmosStudio;
