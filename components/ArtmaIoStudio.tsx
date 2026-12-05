import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Wand2, Image as ImageIcon, Download, Copy, Check, 
  Palette, Sliders, RefreshCw, Layers, ZoomIn, Eye, Heart, Share2, 
  Trash2, ShieldCheck, Terminal, Brush, Zap, Flame, Star
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { PROJECT_OWNERSHIP_CODE, PROJECT_OWNER_EMAIL } from '../constants';

interface ArtmaIoStudioProps {
  onBack?: () => void;
}

interface Artwork {
  id: string;
  prompt: string;
  style: string;
  imageUrl: string;
  createdAt: string;
  likes: number;
}

const ART_STYLES = [
  { id: 'cinematic', name: 'Cinematic Movie Stills', promptSuffix: 'cinematic lighting, anamorphic lens, 8k resolution, photorealistic' },
  { id: 'cyberpunk', name: 'Cyberpunk Neon', promptSuffix: 'cyberpunk aesthetic, neon glow, wet asphalt reflections, futuristic city' },
  { id: 'anime', name: 'Anime Masterpiece', promptSuffix: 'studio ghibli style, vibrant anime art, highly detailed, beautiful lighting' },
  { id: 'oil_painting', name: 'Classical Oil Painting', promptSuffix: 'oil on canvas, rich textured brushstrokes, classical museum masterpiece' },
  { id: 'fantasy', name: 'Epic Fantasy Realm', promptSuffix: 'fantasy concept art, magical atmosphere, ethereal glow, detailed matte painting' },
  { id: '3d_render', name: '3D Octane Render', promptSuffix: '3d render, octane render, unreal engine 5, clay render & subsurface scattering' },
  { id: 'watercolor', name: 'Delicate Watercolor', promptSuffix: 'watercolor splash, soft pastel washes, artistic paper texture' },
  { id: 'minimalist', name: 'Minimalist Vector', promptSuffix: 'clean vector illustration, minimalist design, flat colors, modern graphic' }
];

const SAMPLE_GALLERY: Artwork[] = [
  {
    id: 'art-1',
    prompt: 'A majestic cybernetic samurai standing under neon cherry blossoms in Tokyo',
    style: 'Cyberpunk',
    imageUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80',
    createdAt: '2 mins ago',
    likes: 342
  },
  {
    id: 'art-2',
    prompt: 'An astronaut discovering an ancient glowing monolith on an alien exoplanet',
    style: 'Cinematic',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    createdAt: '15 mins ago',
    likes: 890
  },
  {
    id: 'art-3',
    prompt: 'Ethereal forest spirit made of glowing crystal starlight and floating ferns',
    style: 'Fantasy',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    createdAt: '1 hour ago',
    likes: 567
  }
];

export const ArtmaIoStudio: React.FC<ArtmaIoStudioProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'generator' | 'prompt_builder' | 'canvas' | 'gallery' | 'upscaler'>('generator');
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('blurry, low quality, distorted, watermark');
  const [selectedStyle, setSelectedStyle] = useState(ART_STYLES[0]);
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3'>('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentArtwork, setCurrentArtwork] = useState<string | null>(SAMPLE_GALLERY[0].imageUrl);
  const [gallery, setGallery] = useState<Artwork[]>(SAMPLE_GALLERY);
  const [copied, setCopied] = useState(false);
  
  // Canvas state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#8b5cf6');
  const [brushSize, setBrushSize] = useState(8);

  const handleGenerateArt = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const enhanced = `${prompt}, ${selectedStyle.promptSuffix}`;
      const result = await geminiService.generateImage(enhanced, aspectRatio);
      const newArt: Artwork = {
        id: Date.now().toString(),
        prompt: prompt,
        style: selectedStyle.name,
        imageUrl: result.imageUrl,
        createdAt: 'Just now',
        likes: 1
      };
      setCurrentArtwork(result.imageUrl);
      setGallery(prev => [newArt, ...prev]);
    } catch (err: any) {
      console.error('Art generation error:', err);
      const fallbackUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80';
      setCurrentArtwork(fallbackUrl);
    } finally {
      setIsGenerating(false);
    }
  };

  const enhancePromptWithAI = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const response = await geminiService.generateText(`Enhance this image generation prompt for maximum artistic masterpiece quality (return only the enhanced prompt text, no quotes): "${prompt}"`);
      if (response && response.text) {
        setPrompt(response.text.trim());
      }
    } catch (err) {
      setPrompt(prev => `${prev}, highly detailed, breathtaking masterpiece, professional digital art composition, award-winning lighting`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      {/* Top Header */}
      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-pink-600 to-amber-500 flex items-center justify-center shadow-lg shadow-purple-900/40">
            <Sparkles className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-black tracking-wider bg-gradient-to-r from-purple-400 via-pink-300 to-amber-300 bg-clip-text text-transparent">
                TRUEARTAVATAR ARTGEN
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-medium">
                TrueArtAvatar Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">Autonomous AI Art Studio & Masterpiece Gallery</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="hidden md:flex items-center space-x-1 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
          {[
            { id: 'generator', label: 'AI Art Generator', icon: Wand2 },
            { id: 'prompt_builder', label: 'Magic Prompt', icon: Sparkles },
            { id: 'canvas', label: 'Art Canvas', icon: Brush },
            { id: 'upscaler', label: 'AI Upscaler', icon: ZoomIn },
            { id: 'gallery', label: 'Masterpiece Gallery', icon: Eye },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md shadow-purple-600/30' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Ownership Badge */}
        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="font-mono text-slate-300">{PROJECT_OWNERSHIP_CODE}</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        {activeTab === 'generator' && (
          <>
            {/* Left Control Panel */}
            <div className="lg:col-span-5 space-y-6 bg-slate-900/60 backdrop-blur border border-slate-800/80 p-6 rounded-2xl shadow-2xl">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2 flex items-center justify-between">
                  <span>Enter Your Artistic Prompt</span>
                  <button 
                    onClick={enhancePromptWithAI}
                    className="text-xs text-purple-400 hover:text-purple-300 flex items-center space-x-1 bg-purple-500/10 px-2 py-1 rounded border border-purple-500/20"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>AI Enhance</span>
                  </button>
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your dream artwork in vivid detail..."
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors text-sm resize-none"
                />
              </div>

              {/* Style Selector */}
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-3">
                  Artistic Style Preset
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {ART_STYLES.map(style => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedStyle.id === style.id
                          ? 'bg-purple-600/20 border-purple-500 text-purple-200 shadow-lg shadow-purple-900/30'
                          : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold">{style.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio */}
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Aspect Ratio</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['1:1', '16:9', '9:16', '4:3'] as const).map(ratio => (
                    <button
                      key={ratio}
                      onClick={() => setAspectRatio(ratio)}
                      className={`py-2 rounded-lg text-xs font-mono font-bold border transition-all ${
                        aspectRatio === ratio
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 border-transparent text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerateArt}
                disabled={isGenerating || !prompt.trim()}
                className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white shadow-xl shadow-purple-900/40 hover:opacity-95 transition-opacity disabled:opacity-50 flex items-center justify-center space-x-2 text-base"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Painting Masterpiece...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Generate TrueArtAvatar Masterpiece</span>
                  </>
                )}
              </button>
            </div>

            {/* Right Preview Showcase */}
            <div className="lg:col-span-7 flex flex-col space-y-6">
              <div className="flex-1 bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center relative min-h-[480px] overflow-hidden group shadow-2xl">
                {isGenerating && (
                  <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md z-20 flex flex-col items-center justify-center space-y-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center animate-bounce shadow-2xl shadow-purple-600/50">
                      <Sparkles className="w-8 h-8 text-white animate-spin" />
                    </div>
                    <p className="text-sm font-medium text-purple-300 animate-pulse">
                      Synthesizing neural art layers & lighting...
                    </p>
                  </div>
                )}

                {currentArtwork ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img 
                      src={currentArtwork} 
                      alt="Generated Artwork" 
                      className="max-h-[500px] w-auto rounded-xl object-contain shadow-2xl border border-slate-800"
                    />
                    <div className="absolute bottom-4 right-4 flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950/80 backdrop-blur px-3 py-2 rounded-xl border border-slate-800">
                      <a 
                        href={currentArtwork} 
                        download="trueartavatar-art-masterpiece.jpg"
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-white transition-colors"
                        title="Download HD"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                      <button 
                        onClick={handleCopyPrompt}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200 transition-colors"
                        title="Copy Prompt"
                      >
                        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-3">
                    <ImageIcon className="w-16 h-16 text-slate-700 mx-auto" />
                    <p className="text-sm text-slate-500">Your generated artwork will appear here</p>
                  </div>
                )}
              </div>

              {/* Recent Gallery Reel */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-300">Recent Masterpieces</h3>
                <div className="grid grid-cols-3 gap-4">
                  {gallery.slice(0, 3).map((art) => (
                    <div 
                      key={art.id} 
                      onClick={() => setCurrentArtwork(art.imageUrl)}
                      className="group relative rounded-xl overflow-hidden border border-slate-800 cursor-pointer aspect-video bg-slate-950"
                    >
                      <img src={art.imageUrl} alt={art.prompt} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                        <p className="text-xs text-slate-200 truncate">{art.prompt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'canvas' && (
          <div className="lg:col-span-12 bg-slate-900/60 backdrop-blur border border-slate-800 rounded-2xl p-6 flex flex-col space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-100">TrueArtAvatar ArtGen Sketch Canvas</h2>
                <p className="text-xs text-slate-400">Professional brush strokes and digital painting tools</p>
              </div>
              <div className="flex items-center space-x-3">
                <input 
                  type="color" 
                  value={brushColor} 
                  onChange={(e) => setBrushColor(e.target.value)}
                  className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer"
                />
                <select 
                  value={brushSize} 
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200"
                >
                  <option value="4">Small Brush (4px)</option>
                  <option value="8">Medium Brush (8px)</option>
                  <option value="16">Large Brush (16px)</option>
                  <option value="32">Bold Marker (32px)</option>
                </select>
              </div>
            </div>
            <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950 flex justify-center p-4">
              <canvas 
                ref={canvasRef}
                width={800}
                height={450}
                className="bg-white rounded-lg shadow-xl cursor-crosshair"
                onMouseDown={() => setIsDrawing(true)}
                onMouseUp={() => setIsDrawing(false)}
              />
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="lg:col-span-12 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-100">TrueArtAvatar ArtGen Community Showcase</h2>
              <p className="text-xs text-slate-400">Explore masterpieces generated by creators worldwide using TrueArtAvatar</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {gallery.map(art => (
                <div key={art.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
                  <div className="aspect-video relative overflow-hidden">
                    <img src={art.imageUrl} alt={art.prompt} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                    <span className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur px-2.5 py-1 rounded-full text-xs font-medium text-purple-300 border border-slate-800">
                      {art.style}
                    </span>
                  </div>
                  <div className="p-4 flex flex-col flex-1 justify-between space-y-4">
                    <p className="text-sm text-slate-200 line-clamp-2">{art.prompt}</p>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{art.createdAt}</span>
                      <div className="flex items-center space-x-3">
                        <button className="flex items-center space-x-1 hover:text-pink-400 transition-colors">
                          <Heart className="w-4 h-4" />
                          <span>{art.likes}</span>
                        </button>
                        <a href={art.imageUrl} download target="_blank" rel="noreferrer" className="hover:text-purple-400 transition-colors">
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900/80 border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500 flex items-center justify-between">
        <div>TrueArtAvatar ArtGen Studio • Powered by TrueArtAvatar</div>
        <div className="font-mono text-slate-400">{PROJECT_OWNERSHIP_CODE} • {PROJECT_OWNER_EMAIL}</div>
      </footer>
    </div>
  );
};
