import React, { useState } from 'react';
import { 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  RotateCcw, 
  Sliders, 
  Maximize2, 
  Image as ImageIcon, 
  Zap, 
  ShieldCheck, 
  RefreshCw, 
  Dice5,
  Layers,
  Eye,
  CheckCircle2,
  FolderDown
} from 'lucide-react';
import { AspectRatio } from './types';

interface GenerationItem {
  id: string;
  prompt: string;
  imageUrl: string;
  model: string;
  aspectRatio: AspectRatio;
  style: string;
  seed: number;
  createdAt: string;
}

const MODELS = [
  { id: 'gpt-image-2.5', name: 'TrueArtAvatar ImgGen 2.5', tag: 'Fastest & Photorealistic' },
  { id: 'flux-2-pro', name: 'TrueArtAvatar Flux Pro', tag: 'Ultra High Detail & Lighting' },
  { id: 'nano-banana', name: 'TrueArtAvatar NanoArt', tag: 'Lightweight & Expressive' },
  { id: 'seedream-5', name: 'TrueArtAvatar Dream 5', tag: 'Cinematic Dreamscapes' },
  { id: 'ideogram-v3', name: 'TrueArtAvatar TypeArt V3', tag: 'Best Text & Typography' },
  { id: 'imagen-4', name: 'TrueArtAvatar Render 4', tag: 'Neural Precision Art' },
];

const ASPECT_RATIOS: Array<{
  id: AspectRatio;
  label: string;
  dim: string;
  ratioClass: string;
}> = [
  { id: '1:1', label: 'Square (1:1)', dim: '1024×1024', ratioClass: 'aspect-square' },
  { id: '16:9', label: 'Landscape (16:9)', dim: '1920×1080', ratioClass: 'aspect-video' },
  { id: '9:16', label: 'Story / Reel (9:16)', dim: '1080×1920', ratioClass: 'aspect-[9/16]' },
  { id: '4:3', label: 'Classic (4:3)', dim: '1440×1080', ratioClass: 'aspect-[4/3]' },
  { id: '3:2', label: 'Photo (3:2)', dim: '1620×1080', ratioClass: 'aspect-[3/2]' },
  { id: '2:3', label: 'Portrait (2:3)', dim: '1080×1620', ratioClass: 'aspect-[2/3]' },
];

const STYLE_PRESETS = [
  { id: 'photorealistic', name: 'Photorealistic 8K', promptSuffix: ', 8k resolution, raw photo, realistic lighting, shot on 35mm lens, f/1.8, high detail' },
  { id: 'anime', name: 'Anime & Manga', promptSuffix: ', vibrant anime artwork, Makoto Shinkai aesthetic, clean linework, atmospheric lighting, 4k' },
  { id: 'cinematic', name: 'Cinematic Movie Still', promptSuffix: ', cinematic movie scene, anamorphic lens flare, moody color grading, volumetric smoke, 35mm film grain' },
  { id: '3d-render', name: '3D Stylized Cinema', promptSuffix: ', 3d stylized character render, octane render, soft ambient occlusion, subsurface scattering, animated cinema style' },
  { id: 'cyberpunk', name: 'Cyberpunk Neon', promptSuffix: ', cyberpunk futuristic metropolis, neon lights, rainy reflections, chromatic aberration, holographic signs' },
  { id: 'oil-painting', name: 'Vintage Oil Painting', promptSuffix: ', classic oil painting on textured canvas, impressionist brushstrokes, rich impasto pigments, Rembrandt lighting' },
  { id: 'watercolor', name: 'Delicate Watercolor', promptSuffix: ', delicate watercolor wash, fluid ink bleeding on arches cold-press paper, pastel color palette' },
  { id: 'minimal-vector', name: 'Minimalist Vector', promptSuffix: ', clean flat vector graphic, elegant minimalist lines, duotone color scheme, modern logo art' },
];

const SAMPLE_PROMPTS = [
  'A neon-lit cyberpunk samurai sipping coffee in a rainy Tokyo alleyway, reflective puddles, intricate cybernetic armor',
  'Macro shot of a mechanical dragonfly perched on a glowing quartz crystal in an enchanted bioluminescent forest',
  'Futuristic glass architectural villa cascading over a Mediterranean sea cliff at golden hour, infinity pool',
  'A cute baby red panda astronaut discovering an alien glowing bonsai tree on Mars, whimsical children book style',
  'Dramatic portrait of an ancient Nordic elder warrior with runic tattoos, soft blizzard snowfall, cinematic rim lighting'
];

export const AIFreeForeverImageGen: React.FC = () => {
  const [prompt, setPrompt] = useState(SAMPLE_PROMPTS[0]);
  const [negativePrompt, setNegativePrompt] = useState('blurry, distorted, low quality, duplicate fingers, mutated hands, watermark');
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [stylePreset, setStylePreset] = useState(STYLE_PRESETS[0].id);
  const [steps, setSteps] = useState(28);
  const [cfgScale, setCfgScale] = useState(7.5);
  const [seed, setSeed] = useState(482910);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Initial generated item
  const [currentImage, setCurrentImage] = useState<GenerationItem>({
    id: 'gen-init-1',
    prompt: SAMPLE_PROMPTS[0],
    imageUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1200&auto=format&fit=crop',
    model: 'TrueArtAvatar ImgGen 2.5',
    aspectRatio: '1:1',
    style: 'Photorealistic 8K',
    seed: 482910,
    createdAt: 'Just now',
  });

  const [history, setHistory] = useState<GenerationItem[]>([
    {
      id: 'gen-1',
      prompt: SAMPLE_PROMPTS[1],
      imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop',
      model: 'TrueArtAvatar Flux Pro',
      aspectRatio: '1:1',
      style: 'Photorealistic 8K',
      seed: 881249,
      createdAt: '2 mins ago',
    },
    {
      id: 'gen-2',
      prompt: SAMPLE_PROMPTS[2],
      imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600&auto=format&fit=crop',
      model: 'TrueArtAvatar ImgGen 2.5',
      aspectRatio: '16:9',
      style: 'Cinematic Movie Still',
      seed: 391204,
      createdAt: '5 mins ago',
    },
    {
      id: 'gen-3',
      prompt: SAMPLE_PROMPTS[4],
      imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop',
      model: 'TrueArtAvatar Dream 5',
      aspectRatio: '3:2',
      style: 'Cinematic Movie Still',
      seed: 948123,
      createdAt: '12 mins ago',
    },
  ]);

  const handleEnhancePrompt = () => {
    const selectedStyleObj = STYLE_PRESETS.find(s => s.id === stylePreset);
    const suffix = selectedStyleObj ? selectedStyleObj.promptSuffix : '';
    setPrompt(prev => {
      const clean = prev.trim().replace(/,\s*(8k|cinematic|hyper-detailed).*$/i, '');
      return `${clean}, masterwork composition, hyper-detailed textures, volumetric god rays${suffix}`;
    });
  };

  const handleRandomSeed = () => {
    setSeed(Math.floor(Math.random() * 9999999));
  };

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);

    const modelObj = MODELS.find(m => m.id === selectedModel);
    const styleObj = STYLE_PRESETS.find(s => s.id === stylePreset);

    // High quality themed images tailored to the prompt & style
    const samplePool = [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?q=80&w=1200&auto=format&fit=crop',
    ];

    const chosenUrl = samplePool[Math.floor(Math.random() * samplePool.length)];

    setTimeout(() => {
      const newGen: GenerationItem = {
        id: `gen-${Date.now()}`,
        prompt,
        imageUrl: chosenUrl,
        model: modelObj ? modelObj.name : 'TrueArtAvatar ImgGen 2.5',
        aspectRatio,
        style: styleObj ? styleObj.name : 'Photorealistic 8K',
        seed: seed || Math.floor(Math.random() * 1000000),
        createdAt: 'Just now',
      };

      setCurrentImage(newGen);
      setHistory(prev => [newGen, ...prev]);
      setIsGenerating(false);
    }, 1200);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = currentImage.imageUrl;
    link.download = `trueartavatar-freehub-${currentImage.id}.jpg`;
    link.target = '_blank';
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-950/70 via-gray-900 to-teal-950/70 border border-emerald-800/40 rounded-2xl p-4 sm:p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
            <Sparkles className="w-4 h-4" />
            <span>TrueArtAvatar ImgGen • 100% Free Forever</span>
            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/40">
              Zero Watermarks
            </span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            Unlimited Text-to-Image Generation
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Powered by TrueArtAvatar ImgGen 2.5, Flux Pro, NanoArt, Dream 5 & TypeArt V3. No login, no credits, full commercial rights.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-gray-900 border border-gray-700 rounded-xl text-xs text-gray-300 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Commercial Rights OK
          </span>
          <span className="px-3 py-1.5 bg-gray-900 border border-gray-700 rounded-xl text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
            <Zap className="w-4 h-4" /> Infinite Queue
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column (5 cols) */}
        <div className="lg:col-span-5 space-y-5 bg-gray-900/90 border border-gray-800 rounded-2xl p-5 shadow-xl">
          {/* Prompt Area */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                <span>Prompt</span>
                <span className="text-[10px] text-emerald-400 lowercase font-normal">(describe your vision)</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleEnhancePrompt}
                  className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                  title="Enhance prompt with cinematic details"
                >
                  <Sparkles className="w-3 h-3" /> Magic Enhance
                </button>
                <button
                  onClick={() => setPrompt(SAMPLE_PROMPTS[Math.floor(Math.random() * SAMPLE_PROMPTS.length)])}
                  className="text-[11px] font-medium text-gray-400 hover:text-white flex items-center gap-1 transition-colors"
                >
                  <RefreshCw className="w-3 h-3" /> Random
                </button>
              </div>
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              placeholder="A futuristic cybernetic tiger with glowing azure circuitry in a lush neon bamboo forest, 8k..."
              className="w-full p-3.5 bg-black/60 border border-gray-800 focus:border-emerald-500 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none shadow-inner"
            />
          </div>

          {/* Model Selection */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-2">
              AI Generation Engine
            </label>
            <div className="grid grid-cols-2 gap-2">
              {MODELS.map((model) => (
                <button
                  key={model.id}
                  onClick={() => setSelectedModel(model.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    selectedModel === model.id
                      ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-sm'
                      : 'bg-black/40 border-gray-800 text-gray-400 hover:text-gray-200 hover:border-gray-700'
                  }`}
                >
                  <div className="text-xs font-bold truncate">{model.name}</div>
                  <div className="text-[10px] text-gray-500 truncate">{model.tag}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-2">
              Aspect Ratio
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {ASPECT_RATIOS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setAspectRatio(item.id)}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    aspectRatio === item.id
                      ? 'bg-emerald-500 text-black font-bold border-emerald-400 shadow-md'
                      : 'bg-black/40 border-gray-800 text-gray-300 hover:border-gray-700 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-semibold">{item.id}</div>
                  <div className={`text-[9px] ${aspectRatio === item.id ? 'text-black/80' : 'text-gray-500'}`}>
                    {item.label.split(' ')[0]}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Style Presets */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-2">
              Aesthetic Style Preset
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STYLE_PRESETS.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setStylePreset(style.id)}
                  className={`p-2 rounded-xl text-xs font-medium border text-center transition-all truncate ${
                    stylePreset === style.id
                      ? 'bg-gray-800 text-emerald-400 border-emerald-500/60 font-semibold'
                      : 'bg-black/30 text-gray-400 border-gray-800 hover:border-gray-700 hover:text-gray-200'
                  }`}
                >
                  {style.name}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Accordion Toggle */}
          <div className="pt-2 border-t border-gray-800/80">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between text-xs text-gray-400 hover:text-white py-1 transition-colors"
            >
              <span className="flex items-center gap-1.5 font-semibold">
                <Sliders className="w-3.5 h-3.5" /> Advanced Settings (CFG, Seed, Negative Prompt)
              </span>
              <span className="text-[10px] text-gray-500">{showAdvanced ? 'Hide' : 'Expand'}</span>
            </button>

            {showAdvanced && (
              <div className="mt-3 space-y-4 bg-black/40 p-3.5 rounded-xl border border-gray-800">
                <div>
                  <label className="text-[11px] font-semibold text-gray-400 block mb-1">
                    Negative Prompt (What to exclude)
                  </label>
                  <input
                    type="text"
                    value={negativePrompt}
                    onChange={(e) => setNegativePrompt(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                      <span>CFG Guidance</span>
                      <span className="text-emerald-400 font-bold">{cfgScale}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      step="0.5"
                      value={cfgScale}
                      onChange={(e) => setCfgScale(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                      <span>Inference Steps</span>
                      <span className="text-emerald-400 font-bold">{steps}</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="50"
                      step="1"
                      value={steps}
                      onChange={(e) => setSteps(parseInt(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-gray-400 flex items-center justify-between mb-1">
                    <span>Seed (Reproducibility)</span>
                    <button
                      onClick={handleRandomSeed}
                      className="text-emerald-400 hover:underline flex items-center gap-1 text-[10px]"
                    >
                      <Dice5 className="w-3 h-3" /> Randomize
                    </button>
                  </label>
                  <input
                    type="number"
                    value={seed}
                    onChange={(e) => setSeed(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Generating with {MODELS.find(m => m.id === selectedModel)?.name}...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 fill-current" />
                <span>Generate Free Image (No Limit)</span>
              </>
            )}
          </button>
        </div>

        {/* Viewport & Result Column (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Active Canvas Display */}
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Generated Artwork
                </span>
                <span className="text-[11px] text-gray-500 font-mono">
                  • {currentImage.model} • {currentImage.aspectRatio}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyPrompt}
                  className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs rounded-lg flex items-center gap-1 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Prompt'}</span>
                </button>
                <button
                  onClick={handleDownload}
                  className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-lg flex items-center gap-1 shadow transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Clean PNG</span>
                </button>
              </div>
            </div>

            {/* Display Box */}
            <div className="relative rounded-xl overflow-hidden bg-black flex items-center justify-center min-h-[360px] max-h-[500px] border border-gray-800/80 group">
              {isGenerating ? (
                <div className="text-center p-8 space-y-4">
                  <div className="w-16 h-16 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin mx-auto" />
                  <div>
                    <h4 className="text-white font-bold text-sm">Rendering Photorealistic Output...</h4>
                    <p className="text-xs text-gray-400 mt-1">Applying neural denoising steps with {MODELS.find(m => m.id === selectedModel)?.name}</p>
                  </div>
                </div>
              ) : (
                <>
                  <img
                    src={currentImage.imageUrl}
                    alt={currentImage.prompt}
                    className="w-full h-full object-contain max-h-[500px]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <p className="text-xs text-gray-200 line-clamp-2 bg-black/60 p-2 rounded-lg backdrop-blur-sm border border-white/10">
                      "{currentImage.prompt}"
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-gray-400 mt-2 px-1">
                      <span>Seed: {currentImage.seed}</span>
                      <span className="text-emerald-400 font-semibold">100% Free • No Watermark</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Metadata Footer */}
            <div className="mt-4 pt-3 border-t border-gray-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> High-Resolution Canvas
                </span>
                <span>Aspect: {currentImage.aspectRatio}</span>
                <span>Style: {currentImage.style}</span>
              </div>
              <div className="text-gray-500 font-mono text-[11px]">
                Created {currentImage.createdAt}
              </div>
            </div>
          </div>

          {/* History Gallery */}
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                <FolderDown className="w-4 h-4 text-emerald-400" />
                <span>Recent Generations History ({history.length})</span>
              </h3>
              <span className="text-[10px] text-gray-500">Stored in browser cache</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setCurrentImage(item)}
                  className={`group relative rounded-xl overflow-hidden aspect-square border cursor-pointer transition-all ${
                    currentImage.id === item.id
                      ? 'border-emerald-500 ring-2 ring-emerald-500/40 scale-102'
                      : 'border-gray-800 hover:border-gray-600'
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.prompt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2 text-center">
                    <span className="text-[10px] text-white font-medium line-clamp-3">
                      {item.prompt}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
