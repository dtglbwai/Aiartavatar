import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageAspectRatio, ChatRole, ChatMessage } from '../types';
import { geminiService } from '../services/geminiService';
import { blobToBase64 } from '../utils/fileUtils';
import {
  Sparkles,
  Upload,
  Download,
  Copy,
  RefreshCw,
  Image as ImageIcon,
  Check,
  Zap,
  Sliders,
  User,
  Wand2,
  Share2,
  Trash2,
  Eye,
  Camera,
  History,
  Palette,
  Layers,
  ArrowRight,
  Smile,
  ShieldAlert,
  ChevronRight,
  Maximize2
} from 'lucide-react';

export enum CaricatureStyle {
  RITESH_GUPTA = 'Ritesh Gupta',
  SHIVAM_MAURYA = 'Shivam Maurya Art',
  SATISH_ACHARYA = 'Satish Acharya',
  MANJUL = 'Manjul',
  SCHNELLZEICHNER = 'Schnellzeichner',
  FUNNY_CARICATURE = 'Funny Caricature',
  SAURABH_ASH = 'Saurabh Ash',
  CARICATURE_PARTY = 'Caricature Party',
  LIVE_CARICATURE = 'Live Caricature Art',
  PIXAR_3D = '3D Animation Style',
  VINTAGE_MAD = 'Vintage MAD Magazine',
  ANIME_CHIBI = 'Anime Chibi Style',
}

export enum ExaggerationLevel {
  SUBTLE = 'Subtle (25%)',
  MODERATE = 'Moderate (50%)',
  HIGH = 'High Classic (75%)',
  EXTREME = 'Extreme Roast (100%)',
}

export enum CaricatureTheme {
  NONE = 'Classic Portrait',
  TECH_VISIONARY = 'Tech Visionary & AI Hacker',
  POLITICAL_PRESS = 'Political Press Conference',
  SUPERHERO = 'Superhero Flying with Cape',
  SPORTS_CHAMPION = 'Cricket / Sports Star in Action',
  ROYAL_THRONE = 'King / Queen on Throne',
  STREET_CAFE = 'Montmartre Street Cafe',
  ASTRONAUT = 'Astronaut in Outer Space',
  ROCK_STAR = '80s Rock Star with Electric Guitar',
  MAD_SCIENTIST = 'Mad Scientist in Neon Lab',
}

interface SampleFace {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
}

const SAMPLE_FACES: SampleFace[] = [
  {
    id: 'tech_exec',
    name: 'Alex Vance',
    role: 'Tech Founder',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
  },
  {
    id: 'artist',
    name: 'Maya Lin',
    role: 'Creative Designer',
    imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
  },
  {
    id: 'sports',
    name: 'Marcus Bell',
    role: 'Team Captain',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
  },
  {
    id: 'scientist',
    name: 'Dr. Sarah Chen',
    role: 'AI Researcher',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&auto=format&fit=crop&q=80',
  },
];

interface GeneratedCaricatureItem {
  id: string;
  imageUrl: string;
  prompt: string;
  style: CaricatureStyle;
  exaggeration: ExaggerationLevel;
  theme: CaricatureTheme;
  timestamp: number;
  originalImage?: string;
}

export interface CaricatureStudioProps {
  onGenerate?: (payload: { prompt: string; imageBase64?: string; aspectRatio?: ImageAspectRatio }) => void;
  isSending?: boolean;
  generatedImage?: string;
  onNavigate?: (mode: any) => void;
}

export const CaricatureStudio: React.FC<CaricatureStudioProps> = ({
  onGenerate,
  isSending = false,
  generatedImage: externalGeneratedImage,
  onNavigate,
}) => {
  const [selectedStyle, setSelectedStyle] = useState<CaricatureStyle>(CaricatureStyle.RITESH_GUPTA);
  const [exaggeration, setExaggeration] = useState<ExaggerationLevel>(ExaggerationLevel.HIGH);
  const [selectedTheme, setSelectedTheme] = useState<CaricatureTheme>(CaricatureTheme.NONE);
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>(ImageAspectRatio.ONE_TO_ONE);
  const [customPrompt, setCustomPrompt] = useState('');
  const [speechBubbleText, setSpeechBubbleText] = useState('');
  const [accessories, setAccessories] = useState<{
    glasses: boolean;
    smile: boolean;
    pencil: boolean;
    crown: boolean;
    cape: boolean;
    headphones: boolean;
  }>({
    glasses: false,
    smile: false,
    pencil: false,
    crown: false,
    cape: false,
    headphones: false,
  });

  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [localGeneratedImage, setLocalGeneratedImage] = useState<string | null>(null);
  const [localIsGenerating, setLocalIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [history, setHistory] = useState<GeneratedCaricatureItem[]>([]);
  const [activeTab, setActiveTab] = useState<'create' | 'gallery' | 'presets'>('create');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync external generated image if provided
  useEffect(() => {
    if (externalGeneratedImage) {
      setLocalGeneratedImage(externalGeneratedImage);
      // Add to history
      const newItem: GeneratedCaricatureItem = {
        id: Date.now().toString(),
        imageUrl: externalGeneratedImage,
        prompt: buildPrompt(),
        style: selectedStyle,
        exaggeration,
        theme: selectedTheme,
        timestamp: Date.now(),
        originalImage: uploadedImage || undefined,
      };
      setHistory(prev => [newItem, ...prev.filter(h => h.imageUrl !== externalGeneratedImage).slice(0, 19)]);
    }
  }, [externalGeneratedImage]);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('caricature_studio_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (err) {
      console.warn('Failed to load caricature history:', err);
    }
  }, []);

  // Save history to localStorage
  const saveHistory = (items: GeneratedCaricatureItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem('caricature_studio_history', JSON.stringify(items));
    } catch (err) {
      console.warn('Failed to save caricature history:', err);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const base64 = await blobToBase64(file);
        setUploadedImage(base64);
        setErrorMessage(null);
      } catch (e) {
        setErrorMessage('Failed to read image file. Please try another image.');
      }
    }
    event.target.value = '';
  };

  const handleSelectSample = (sample: SampleFace) => {
    setUploadedImage(sample.imageUrl);
    setCustomPrompt(`Subject: ${sample.name}, ${sample.role}`);
    setErrorMessage(null);
  };

  const toggleAccessory = (key: keyof typeof accessories) => {
    setAccessories(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Build the complete high-fidelity prompt
  const buildPrompt = (): string => {
    const actionDesc = customPrompt.trim() || 'standing in a signature confident pose';
    
    // Style specifics
    let styleDescription = '';
    switch (selectedStyle) {
      case CaricatureStyle.RITESH_GUPTA:
        styleDescription = 'Ritesh Gupta digital cartoon style: super vibrant, warm inviting palette, expressive cartoon character modeling, clean energetic line work, modern colorful vector aesthetic';
        break;
      case CaricatureStyle.SHIVAM_MAURYA:
        styleDescription = 'Shivam Maurya Art: fine-art digital painting caricature, rich textured brush strokes, dramatic cinematic rim lighting, expressive emotional eyes, artistic palette knife depth';
        break;
      case CaricatureStyle.SATISH_ACHARYA:
        styleDescription = 'Satish Acharya style: iconic political cartoon caricature, heavy bold black ink contours, sharp satirical punchline, high contrast editorial newspaper crosshatching';
        break;
      case CaricatureStyle.MANJUL:
        styleDescription = 'Manjul style: witty editorial cartoon caricature, sharp satirical caricature detailing, distinct Indian newspaper editorial cartoon aesthetic, bold ink pen rendering';
        break;
      case CaricatureStyle.SCHNELLZEICHNER:
        styleDescription = 'Schnellzeichner style: rapid street artist live sketch, expressive black charcoal and marker lines on textured paper, spontaneous gestural flair, dynamic quick-draw aesthetic';
        break;
      case CaricatureStyle.FUNNY_CARICATURE:
        styleDescription = 'Classic Funny Caricature / Bobblehead style: oversized expressive head on a tiny comical body, exaggerated facial features with maximum comedic charm, bright saturated colors';
        break;
      case CaricatureStyle.SAURABH_ASH:
        styleDescription = 'Saurabh Ash style: ultra-clean digital character design, smooth vector shading, bold contemporary outlines, vibrant pop-culture illustration flair';
        break;
      case CaricatureStyle.CARICATURE_PARTY:
        styleDescription = 'Party Event Caricature: celebratory marker drawing, fun event caricature on white background, lighthearted caricature favor aesthetic';
        break;
      case CaricatureStyle.LIVE_CARICATURE:
        styleDescription = 'Live Caricature Art: energetic performance drawing, immediate bold brush pen strokes, sharp likeness with artistic spontaneity';
        break;
      case CaricatureStyle.PIXAR_3D:
        styleDescription = '3D Pixar/Disney animated character style: stylized proportions, large expressive eyes, soft subsurface skin scattering, cinematic volumetric studio lighting, 3D CGI masterpiece';
        break;
      case CaricatureStyle.VINTAGE_MAD:
        styleDescription = 'Vintage MAD Magazine & comic strip style: 1970s retro satirical illustration, stippling, halftone ink screen dots, vintage newsprint textures, outrageous caricature roasting';
        break;
      case CaricatureStyle.ANIME_CHIBI:
        styleDescription = 'Anime Chibi Super-Deformed style: cute exaggerated oversized head, sparkling anime eyes, dynamic manga emotion sweatdrops and speed lines, colorful Japanese anime aesthetic';
        break;
    }

    // Exaggeration modifiers
    let exaggerationDesc = '';
    switch (exaggeration) {
      case ExaggerationLevel.SUBTLE:
        exaggerationDesc = 'Subtle caricature: gentle cartoon stylization, preserving exact likeness with charming playful proportions.';
        break;
      case ExaggerationLevel.MODERATE:
        exaggerationDesc = 'Moderate caricature: noticeable head-to-body proportion exaggeration, enhanced facial expressions, fun caricature charm.';
        break;
      case ExaggerationLevel.HIGH:
        exaggerationDesc = 'High classic caricature: distinctively oversized head, prominent facial features highlighted, dynamic comedy caricature distortion.';
        break;
      case ExaggerationLevel.EXTREME:
        exaggerationDesc = 'Extreme satire caricature: maximum hilarious distortion, hyper-exaggerated facial landmarks, wild comedy proportions, outrageous roast caricature.';
        break;
    }

    // Theme & Scene
    let themeDesc = '';
    if (selectedTheme !== CaricatureTheme.NONE) {
      themeDesc = `Theme/Setting: ${selectedTheme}.`;
    }

    // Accessories list
    const activeAcc: string[] = [];
    if (accessories.glasses) activeAcc.push('wearing oversized quirky spectacles');
    if (accessories.smile) activeAcc.push('flashing a huge joyful toothy cartoon grin');
    if (accessories.pencil) activeAcc.push('holding a giant comical artist pencil');
    if (accessories.crown) activeAcc.push('wearing a shiny golden royal crown');
    if (accessories.cape) activeAcc.push('wearing a fluttering superhero cape');
    if (accessories.headphones) activeAcc.push('wearing large colorful DJ/tech headphones');
    
    const accText = activeAcc.length > 0 ? `Accessories: ${activeAcc.join(', ')}.` : '';
    const speechText = speechBubbleText.trim() ? `Include a comic speech bubble saying: "${speechBubbleText.trim()}".` : '';

    if (uploadedImage) {
      return `Create a masterpiece caricature artwork based on the person in the provided photo.
Style: ${styleDescription}.
Exaggeration: ${exaggerationDesc}
${themeDesc}
Scene & Action: ${actionDesc}.
${accText}
${speechText}
Maintain strong recognizable facial likeness of the subject while executing brilliant comedic stylization. High resolution, professional graphic art quality.`;
    } else {
      return `Create a masterpiece caricature illustration.
Subject & Action: ${actionDesc}.
Style: ${styleDescription}.
Exaggeration: ${exaggerationDesc}
${themeDesc}
${accText}
${speechText}
Vibrant colors, rich artistic execution, highly expressive character design. Professional award-winning caricature art.`;
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    const fullPrompt = buildPrompt();

    // If parent handler is provided, call it
    if (onGenerate) {
      onGenerate({
        prompt: fullPrompt,
        imageBase64: uploadedImage || undefined,
        aspectRatio,
      });
      return;
    }

    // Otherwise, standalone direct generation mode
    setLocalIsGenerating(true);
    try {
      let resultImg = '';
      if (uploadedImage) {
        // Edit flow with image
        resultImg = await geminiService.editImage(fullPrompt, uploadedImage);
      } else {
        // Generate flow
        resultImg = await geminiService.generateImage(fullPrompt, aspectRatio);
      }

      setLocalGeneratedImage(resultImg);

      // Save to history
      const newItem: GeneratedCaricatureItem = {
        id: Date.now().toString(),
        imageUrl: resultImg,
        prompt: fullPrompt,
        style: selectedStyle,
        exaggeration,
        theme: selectedTheme,
        timestamp: Date.now(),
        originalImage: uploadedImage || undefined,
      };
      saveHistory([newItem, ...history.filter(h => h.imageUrl !== resultImg).slice(0, 19)]);
    } catch (err: any) {
      console.error('Caricature generation error:', err);
      setErrorMessage(err.message || 'Failed to generate caricature. Please verify your connection or try a different prompt.');
    } finally {
      setLocalIsGenerating(false);
    }
  };

  const activeIsGenerating = isSending || localIsGenerating;
  const currentOutputImage = localGeneratedImage || externalGeneratedImage;

  const handleCopy = async () => {
    if (!currentOutputImage) return;
    try {
      await navigator.clipboard.writeText(currentOutputImage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.warn('Copy failed:', e);
    }
  };

  const getStyleBadge = (style: CaricatureStyle) => {
    switch (style) {
      case CaricatureStyle.RITESH_GUPTA:
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case CaricatureStyle.SHIVAM_MAURYA:
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case CaricatureStyle.SATISH_ACHARYA:
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case CaricatureStyle.MANJUL:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case CaricatureStyle.SCHNELLZEICHNER:
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case CaricatureStyle.FUNNY_CARICATURE:
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case CaricatureStyle.PIXAR_3D:
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      default:
        return 'bg-gray-700/50 text-gray-300 border-gray-600/30';
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 min-h-screen overflow-y-auto custom-scrollbar">
      {/* Header Banner */}
      <header className="w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4 sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-rose-900/20">
            <Smile className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">AI Caricature Studio Pro</h1>
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest bg-gradient-to-r from-amber-500 to-rose-500 text-white rounded-full">
                SOTA Artist Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Transform portraits & prompts into signature artist caricatures with neural exaggeration controls
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'create'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            Studio Creator
          </button>
          <button
            onClick={() => setActiveTab('presets')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'presets'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Sample Faces
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'gallery'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Gallery ({history.length})
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Error Alert */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 bg-rose-950/80 border border-rose-600/50 rounded-2xl flex items-center justify-between text-rose-200 text-sm shadow-xl"
            >
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="text-xs bg-rose-800/60 hover:bg-rose-700 px-3 py-1 rounded-lg transition-colors"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === 'presets' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Instant Sample Portraits</h2>
                <p className="text-xs text-slate-400">Click any face to load into the caricature studio instantly</p>
              </div>
              <button
                onClick={() => setActiveTab('create')}
                className="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1"
              >
                Go to Creator <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SAMPLE_FACES.map(sample => (
                <div
                  key={sample.id}
                  onClick={() => {
                    handleSelectSample(sample);
                    setActiveTab('create');
                  }}
                  className="group bg-slate-900 border border-slate-800 hover:border-blue-500 rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.02] shadow-lg flex flex-col"
                >
                  <div className="aspect-square rounded-xl overflow-hidden mb-3 relative">
                    <img src={sample.imageUrl} alt={sample.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                      <span className="text-xs font-bold text-white">{sample.name}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">{sample.role}</span>
                    <span className="text-blue-400 font-bold group-hover:translate-x-1 transition-transform">Use Face →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Caricature Creation Gallery</h2>
                <p className="text-xs text-slate-400">Your previously rendered caricatures stored in browser memory</p>
              </div>
              {history.length > 0 && (
                <button
                  onClick={() => saveHistory([])}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear History
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-3xl p-12 text-center text-slate-500 space-y-3">
                <Smile className="w-12 h-12 mx-auto text-slate-600" />
                <p className="text-base font-semibold text-slate-300">No caricatures generated yet</p>
                <p className="text-xs max-w-sm mx-auto">Create your first caricature using the Studio Creator tab!</p>
                <button
                  onClick={() => setActiveTab('create')}
                  className="mt-4 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all"
                >
                  Start Creating Now
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {history.map(item => (
                  <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col group">
                    <div className="aspect-square relative overflow-hidden bg-slate-950">
                      <img src={item.imageUrl} alt="Caricature" className="w-full h-full object-contain" />
                      <div className="absolute top-2 right-2 flex gap-1">
                        <a
                          href={item.imageUrl}
                          download={`caricature-${item.id}.png`}
                          className="p-2 bg-slate-900/80 hover:bg-emerald-600 text-white rounded-lg backdrop-blur-sm transition-colors"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                    <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStyleBadge(item.style)}`}>
                            {item.style}
                          </span>
                          <span className="text-[10px] text-slate-500">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-xs text-slate-300 line-clamp-2 font-medium">{item.prompt}</p>
                      </div>
                      <button
                        onClick={() => {
                          setLocalGeneratedImage(item.imageUrl);
                          setSelectedStyle(item.style);
                          setActiveTab('create');
                        }}
                        className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors mt-2"
                      >
                        Load in Canvas
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'create' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Control Panel: Form & Settings (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Reference Photo Box */}
              <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Camera className="w-4 h-4 text-blue-400" />
                    1. Reference Photo (Photo-to-Caricature)
                  </label>
                  {uploadedImage && (
                    <button
                      type="button"
                      onClick={() => setUploadedImage(null)}
                      className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>

                <input type="file" ref={fileInputRef} accept="image/*" onChange={handleFileChange} className="hidden" />

                {uploadedImage ? (
                  <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center p-3">
                    <img src={uploadedImage} alt="Uploaded face" className="max-h-56 rounded-xl object-contain shadow-md" />
                    <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                      <Check className="w-3 h-3" /> Photo Loaded for Caricature Transfer
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-700 hover:border-blue-500/70 bg-slate-950/50 hover:bg-slate-900/60 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-200">Upload portrait photo or face image</p>
                      <p className="text-xs text-slate-500 mt-0.5">PNG, JPG, WebP supported • Optional for text-only caricature</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('presets');
                        }}
                        className="text-[11px] font-bold text-amber-400 hover:text-amber-300 underline"
                      >
                        Or pick a sample face →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Style Selection Palette */}
              <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-purple-400" />
                  2. Select Signature Caricature Artist Style
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {Object.values(CaricatureStyle).map(style => {
                    const isSelected = selectedStyle === style;
                    return (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setSelectedStyle(style)}
                        className={`p-3 rounded-2xl text-left border transition-all flex flex-col justify-between gap-1.5 ${
                          isSelected
                            ? 'border-blue-500 bg-blue-600/15 shadow-lg shadow-blue-900/20 ring-1 ring-blue-500'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-xs text-white">{style}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                        </div>
                        <span className="text-[10px] text-slate-400 leading-tight line-clamp-2">
                          {style === CaricatureStyle.RITESH_GUPTA && 'Vibrant, colorful friendly cartoon'}
                          {style === CaricatureStyle.SHIVAM_MAURYA && 'Expressive painterly digital art'}
                          {style === CaricatureStyle.SATISH_ACHARYA && 'Bold satirical political cartoon'}
                          {style === CaricatureStyle.MANJUL && 'Sharp editorial newspaper ink style'}
                          {style === CaricatureStyle.SCHNELLZEICHNER && 'Rapid street marker & charcoal sketch'}
                          {style === CaricatureStyle.FUNNY_CARICATURE && 'Big head, comedic exaggerated features'}
                          {style === CaricatureStyle.SAURABH_ASH && 'Polished sleek digital character art'}
                          {style === CaricatureStyle.CARICATURE_PARTY && 'Festive live party marker drawing'}
                          {style === CaricatureStyle.LIVE_CARICATURE && 'Spontaneous high-energy live strokes'}
                          {style === CaricatureStyle.PIXAR_3D && 'Soft 3D animated CGI character'}
                          {style === CaricatureStyle.VINTAGE_MAD && '70s retro satirical halftone comic'}
                          {style === CaricatureStyle.ANIME_CHIBI && 'Cute kawaii Japanese chibi caricature'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Exaggeration & Theme Fine-Tuning */}
              <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  3. Exaggeration Level & Scene Theme
                </label>

                {/* Exaggeration Level */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Exaggeration Depth:</span>
                    <span className="font-bold text-amber-400">{exaggeration}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.values(ExaggerationLevel).map(lvl => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setExaggeration(lvl)}
                        className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all text-center ${
                          exaggeration === lvl
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {lvl.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Role / Scene Theme */}
                <div className="space-y-2">
                  <label className="text-xs text-slate-400">Background & Profession Theme:</label>
                  <select
                    value={selectedTheme}
                    onChange={e => setSelectedTheme(e.target.value as CaricatureTheme)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    {Object.values(CaricatureTheme).map(th => (
                      <option key={th} value={th}>
                        {th}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Accessory Toggles */}
                <div className="space-y-2">
                  <label className="text-xs text-slate-400">Fun Accessories & Expressions:</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: 'glasses', label: '👓 Big Glasses' },
                      { key: 'smile', label: '😁 Big Grin' },
                      { key: 'pencil', label: '✏️ Giant Pencil' },
                      { key: 'crown', label: '👑 Golden Crown' },
                      { key: 'cape', label: '🦸 Cape' },
                      { key: 'headphones', label: '🎧 DJ Headphones' },
                    ].map(acc => {
                      const isActive = accessories[acc.key as keyof typeof accessories];
                      return (
                        <button
                          key={acc.key}
                          type="button"
                          onClick={() => toggleAccessory(acc.key as keyof typeof accessories)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                            isActive
                              ? 'bg-purple-600/30 border-purple-500 text-purple-200'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          {acc.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Speech Bubble Option */}
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Comic Speech Bubble (Optional):</label>
                  <input
                    type="text"
                    value={speechBubbleText}
                    onChange={e => setSpeechBubbleText(e.target.value)}
                    placeholder="e.g., 'To the moon!' or 'Let’s code the future!'"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Custom Prompt & Aspect Ratio */}
              <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-cyan-400" />
                  4. Scene Description & Canvas Ratio
                </label>

                <textarea
                  value={customPrompt}
                  onChange={e => setCustomPrompt(e.target.value)}
                  placeholder="Describe the action, pose, or subject (e.g., 'playing electric guitar on a neon stage', 'eating pizza while coding')..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />

                {/* Aspect Ratio Selector */}
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { ratio: ImageAspectRatio.ONE_TO_ONE, label: '1:1 Square (PFP)' },
                    { ratio: ImageAspectRatio.NINE_TO_SIXTEEN, label: '9:16 Story' },
                    { ratio: ImageAspectRatio.FOUR_TO_THREE, label: '4:3 Classic' },
                    { ratio: ImageAspectRatio.SIXTEEN_TO_NINE, label: '16:9 Banner' },
                  ].map(item => (
                    <button
                      key={item.ratio}
                      type="button"
                      onClick={() => setAspectRatio(item.ratio)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all text-center ${
                        aspectRatio === item.ratio
                          ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                          : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Generate Button */}
                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  disabled={activeIsGenerating}
                  className="w-full py-4 bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 hover:from-amber-400 hover:via-rose-400 hover:to-indigo-500 text-white rounded-2xl font-black text-sm tracking-wide shadow-xl shadow-rose-900/30 transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
                >
                  {activeIsGenerating ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      <span>Generating Neural Caricature...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                      <span>Generate {selectedStyle} Caricature</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Display Area: Result Canvas (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between min-h-[560px] sticky top-24">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Caricature Output Canvas</h3>
                  </div>

                  {uploadedImage && currentOutputImage && (
                    <button
                      onClick={() => setShowOriginal(!showOriginal)}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-[11px] font-bold rounded-lg text-slate-300 transition-colors flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      {showOriginal ? 'View Caricature' : 'Compare Original'}
                    </button>
                  )}
                </div>

                {/* Display Canvas View */}
                <div className="flex-1 flex flex-col items-center justify-center my-4 relative">
                  {activeIsGenerating ? (
                    <div className="flex flex-col items-center gap-4 text-center p-8">
                      <div className="relative">
                        <div className="w-20 h-20 rounded-full border-4 border-rose-500/20 border-t-rose-500 animate-spin" />
                        <Smile className="w-8 h-8 text-rose-400 absolute inset-0 m-auto animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-white animate-pulse">Rendering Caricature Masterpiece...</p>
                        <p className="text-xs text-slate-400">
                          Applying {selectedStyle} line weights & {exaggeration.split(' ')[0]} exaggeration
                        </p>
                      </div>
                    </div>
                  ) : currentOutputImage ? (
                    <div className="w-full flex flex-col items-center gap-4">
                      <div className="w-full aspect-square max-h-[460px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center relative group">
                        <img
                          src={showOriginal && uploadedImage ? uploadedImage : currentOutputImage}
                          alt="Caricature Result"
                          className="w-full h-full object-contain"
                        />
                        {showOriginal && uploadedImage && (
                          <div className="absolute top-3 left-3 bg-black/80 px-3 py-1 rounded-full text-[10px] font-bold text-amber-400 border border-amber-500/30">
                            Original Reference Photo
                          </div>
                        )}
                      </div>

                      {/* Action Bar */}
                      <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <a
                          href={currentOutputImage}
                          download={`caricature-${selectedStyle.replace(/\s+/g, '-').toLowerCase()}.png`}
                          className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg flex items-center justify-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download HD
                        </a>

                        <button
                          onClick={handleCopy}
                          className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center justify-center gap-1.5"
                        >
                          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>

                        <button
                          onClick={() => handleGenerate()}
                          className="col-span-2 sm:col-span-1 py-2.5 px-3 bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/50 text-blue-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Re-roll
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-slate-500 p-8 space-y-3">
                      <div className="w-16 h-16 rounded-3xl bg-slate-950 border border-slate-800 flex items-center justify-center mx-auto text-slate-600">
                        <Smile className="w-8 h-8" />
                      </div>
                      <p className="text-sm font-bold text-slate-300">Ready to Render</p>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        Upload a photo or enter a prompt, select your preferred artist style, and hit generate!
                      </p>
                    </div>
                  )}
                </div>

                {/* Prompt Preview Footer */}
                <div className="pt-3 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Active Artist:</span>
                    <span className="font-bold text-blue-400">{selectedStyle}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                    <span>Exaggeration:</span>
                    <span className="font-bold text-amber-400">{exaggeration}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CaricatureStudio;
