
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatMode, ImageAspectRatio, ChatMessage, ChatRole, DesignerAsset, DesignerTheme, MotionPrompt, Avatar, ToolSettings, ToolType } from '../types';
import { geminiService } from '../services/geminiService';
import { PRESET_THEMES, PRESET_ASSETS, PRESET_MOTIONS, PRESET_AVATARS } from '../data';
import Canvas, { CanvasHandle } from './Canvas';
import Sketchpad from './Sketchpad';
import StoryboardArtist from './StoryboardArtist';
import ManjulCaricature from './ManjulCartoonistCaricature';
import SatishCaricature from './SatishAcharyaCaricature';
import ShivamCaricature from './ShivamMauryaCaricature';
import AutoDrawStudio from './AutoDrawStudio';
import AIPresenterStudio from './AIPresenterStudio';
import MagicPhotoStudio from './MagicPhotoStudio';
import MagicVideoStudio from './MagicVideoStudio';
import FaceSwapStudio from './FaceSwapStudio';
import PhotographyStudio from './PhotographyStudio';
import ImagineExplainer from './ImagineExplainer';
import DirectorsSuite from './DirectorsSuite';
import PenUpStudio from './PenUpStudio';
import TypographyStudio from './TypographyStudio';
import ElevenLabsStudio from './ElevenLabsStudio';
import FilmUtilsStudio from './FilmUtilsStudio';
import PhilosophyFolkloreStudio from './PhilosophyFolkloreStudio';
import MakeupStyleStudio from './MakeupStyleStudio';
import SoundDesignStudio from './SoundDesignStudio';
import CalligraphyStudio from './CalligraphyStudio';
import VFXStudio from './VFXStudio';
import BGMStudio from './BGMStudio';
import DubbingStudio from './DubbingStudio';
import VoiceoverStudio from './VoiceoverStudio';
import ScriptWriter from './ScriptWriter';
import ProductionDesigner from './ProductionDesigner';

interface TrueArtAvatarProps {
  onGenerate: (payload: any) => void;
  isSending: boolean;
  addMessage: (msg: ChatMessage) => void;
}

enum TrueArtAvatarTab {
  AI_TOOLS = 'ai_tools',
  LIBRARY = 'library',
  THEMES = 'themes',
  COLLECTION = 'my_collection',
  AI_MOTION = 'ai_motion',
  AI_AVATAR = 'ai_avatar',
  CANVAS = 'canvas',
  ARTISTIC_STUDIO = 'artistic_studio',
  AI_PRESENTER = 'ai_presenter',
  MAGIC_PHOTO = 'magic_photo',
  MAGIC_VIDEO = 'magic_video',
  FACE_SWAP = 'face_swap',
  PHOTOGRAPHY = 'photography',
  IMAGINE_EXPLAINER = 'imagine_explainer',
  DIRECTORS_SUITE = 'directors_suite',
  PENUP = 'penup',
  TYPOGRAPHY = 'typography',
  ELEVENLABS = 'elevenlabs',
  FILM_UTILS = 'film_utils',
  PHILOSOPHY_FOLKLORE = 'philosophy_folklore',
  MAKEUP_STYLE = 'makeup_style',
  SOUND_DESIGN = 'sound_design',
  CALLIGRAPHY = 'calligraphy',
  VFX_STUDIO = 'vfx_studio',
  BGM_STUDIO = 'bgm_studio',
  DUBBING_STUDIO = 'dubbing_studio',
  VOICEOVER_STUDIO = 'voiceover_studio',
  SCRIPT_WRITER = 'script_writer',
  STORYBOARD_ARTIST = 'storyboard_artist',
  PRODUCTION_DESIGNER = 'production_designer',
}

const TrueArtAvatar: React.FC<TrueArtAvatarProps> = ({ onGenerate, isSending, addMessage }) => {
  const [activeTab, setActiveTab] = useState<TrueArtAvatarTab>(TrueArtAvatarTab.AI_TOOLS);
  const [searchQuery, setSearchQuery] = useState('');
  const [prompt, setPrompt] = useState('');
  const [textEffect, setTextEffect] = useState('');
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>(ImageAspectRatio.ONE_TO_ONE);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [myCollection, setMyCollection] = useState<DesignerAsset[]>([]);
  const [myMotions, setMyMotions] = useState<MotionPrompt[]>([]);
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar | null>(null);
  const [avatarScript, setAvatarScript] = useState('');
  const [generatedAvatars, setGeneratedAvatars] = useState<string[]>([]);
  const [artisticMode, setArtisticMode] = useState<'manjul' | 'satish' | 'shivam' | 'autodraw' | 'sketchpad' | 'storyboard'>('manjul');
  
  // Canvas State
  const canvasRef = useRef<CanvasHandle>(null);
  const [canvasSettings, setCanvasSettings] = useState<ToolSettings>({
      color: '#000000',
      brushSize: 5,
      tool: ToolType.BRUSH,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load from "database" (localStorage)
  useEffect(() => {
    const stored = localStorage.getItem('freepik_collection');
    if (stored) {
        try {
            setMyCollection(JSON.parse(stored));
        } catch (e) {
            console.error(e);
        }
    }
    const storedMotions = localStorage.getItem('freepik_motions');
    if (storedMotions) {
        try {
            setMyMotions(JSON.parse(storedMotions));
        } catch (e) {
            console.error(e);
        }
    }
  }, []);

  const saveToCollection = (asset: DesignerAsset) => {
    const updated = [asset, ...myCollection];
    setMyCollection(updated);
    localStorage.setItem('freepik_collection', JSON.stringify(updated));
  };

  const handleGenerateMotion = async (motionPrompt: string) => {
    if (!motionPrompt) return;
    setIsGenerating(true);
    try {
        const result = await geminiService.generateVideo(motionPrompt, '16:9', '720p');
        const newMotion: MotionPrompt = {
            id: Date.now().toString(),
            prompt: motionPrompt,
            aspectRatio: '16:9',
            resolution: '720p',
            videoUrl: result.videoUrl,
            status: 'completed'
        };
        setMyMotions(prev => [newMotion, ...prev]);
        localStorage.setItem('freepik_motions', JSON.stringify([newMotion, ...myMotions]));
    } catch (err) {
        console.error(err);
    } finally {
        setIsGenerating(false);
    }
  };

  const handleAssetSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    setIsGenerating(true);
    try {
        // Simulate Freepik asset discovery by generating 3 relevant high-quality variants
        const variants = [
            `High quality stock photo of ${searchQuery}, cinematic lighting, commercial 8k`,
            `Clean minimalist flat vector illustration of ${searchQuery}, vibrant colors`,
            `3D render of ${searchQuery}, isometric, soft shadows, studio lighting`
        ];
        
        const results = await Promise.all(variants.map(v => geminiService.generateImage(v, ImageAspectRatio.FOUR_TO_THREE)));
        setGeneratedImages(results);
    } catch (err) {
        console.error(err);
    } finally {
        setIsGenerating(false);
    }
  };

  const handleGenerateAI = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    try {
        const result = await geminiService.generateImage(prompt, aspectRatio);
        setGeneratedImages(prev => [result, ...prev]);
        addMessage({
            id: Date.now().toString(),
            role: ChatRole.MODEL,
            text: `Generated image for: "${prompt}"`,
            images: [result]
        });
    } catch (err) {
        console.error(err);
    } finally {
        setIsGenerating(false);
    }
  };

  const handleGenerateTextEffect = async () => {
    if (!textEffect) return;
    setIsGenerating(true);
    try {
        const p = `High quality 3D typography of the word "${textEffect}", creative artistic style, high definition textures, photorealistic lighting, clean background.`;
        const result = await geminiService.generateImage(p, ImageAspectRatio.SIXTEEN_TO_NINE);
        setGeneratedImages(prev => [result, ...prev]);
        addMessage({
            id: Date.now().toString(),
            role: ChatRole.MODEL,
            text: `Generated Text Effect for: "${textEffect}"`,
            images: [result]
        });
    } catch (err) {
        console.error(err);
    } finally {
        setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
            setUploadedImage(ev.target?.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const handleApplyTool = async (tool: 'upscale' | 'bg_remove') => {
    if (!uploadedImage) return;
    setIsGenerating(true);
    try {
        let result = "";
        if (tool === 'upscale') {
            const prompt = "Enhance the quality of this image, sharpen details, improve texture, 4k photorealistic upscale.";
            result = await geminiService.generateImageFromSources(prompt, [uploadedImage]);
        } else {
             const prompt = "Isolate the main subject of this image on a pure solid white background. Professional product cutout.";
             result = await geminiService.generateImageFromSources(prompt, [uploadedImage]);
        }
        setGeneratedImages(prev => [result, ...prev]);
        setUploadedImage(result);
    } catch (err) {
        console.error(err);
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-950 text-gray-100 overflow-hidden">
      {/* Top Navigation */}
      <div className="w-full bg-gray-900 border-b border-gray-800 p-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 tracking-tighter">
                TRUEARTAVATAR HUB
            </h2>
            <nav className="flex gap-4">
                {(Object.values(TrueArtAvatarTab) as TrueArtAvatarTab[]).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                            activeTab === tab 
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30' 
                            : 'text-gray-400 hover:text-white hover:bg-gray-800'
                        }`}
                    >
                        {tab === TrueArtAvatarTab.PENUP ? 'PENLAB' : tab === TrueArtAvatarTab.ELEVENLABS ? 'VOXCLONE' : tab.replace('_', ' ').toUpperCase()}
                    </button>
                ))}
            </nav>
        </div>
        
        <div className="flex items-center gap-3">
             <div className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest animate-pulse">
                Premium AI Connected
             </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        {/* Left Control Panel */}
        <div className="w-full md:w-80 bg-gray-900 border-r border-gray-800 p-6 overflow-y-auto custom-scrollbar flex flex-col gap-6">
            
            {activeTab === TrueArtAvatarTab.LIBRARY && (
                <div className="flex flex-col gap-4">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Library Search</label>
                    <form onSubmit={handleAssetSearch} className="flex flex-col gap-3">
                        <input 
                            type="text" 
                            placeholder="Search library..." 
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all shadow-lg text-sm">
                            Search Presets
                        </button>
                    </form>
                    <div className="mt-4 p-4 bg-gray-800/20 rounded-xl border border-gray-700">
                        <h4 className="text-xs font-bold text-gray-500 mb-2">QUICK CATEGORIES</h4>
                        <div className="grid grid-cols-2 gap-2">
                            {['Vectors', 'Photos', 'Icons', 'Crafts'].map(cat => (
                                <button key={cat} onClick={() => setSearchQuery(cat)} className="p-2 bg-gray-800/50 hover:bg-gray-800 rounded-lg text-[10px] text-gray-400 border border-gray-700/50">
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === TrueArtAvatarTab.AI_AVATAR && (
                <div className="flex flex-col gap-4">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Select Avatar</label>
                    <div className="grid grid-cols-2 gap-2">
                        {PRESET_AVATARS.map(avatar => (
                            <button 
                                key={avatar.id} 
                                onClick={() => setSelectedAvatar(avatar)}
                                className={`p-2 rounded-lg border text-left ${selectedAvatar?.id === avatar.id ? 'bg-blue-900/50 border-blue-500' : 'bg-gray-800 border-gray-700'}`}
                            >
                                <img src={avatar.imageUrl} className="w-full aspect-square rounded-lg mb-2 object-cover" alt={avatar.name} />
                                <div className="text-[10px] font-bold truncate">{avatar.name}</div>
                            </button>
                        ))}
                    </div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-4">Script</label>
                    <textarea 
                        value={avatarScript}
                        onChange={e => setAvatarScript(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none h-32 resize-none"
                        placeholder="Enter script for avatar..."
                    />
                    <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition-all shadow-lg text-sm">
                        Generate Avatar Video
                    </button>
                </div>
            )}

            {activeTab === TrueArtAvatarTab.THEMES && (
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Designer Themes</label>
                        <div className="flex flex-col gap-3">
                            {PRESET_THEMES.map(theme => (
                                <button 
                                    key={theme.id}
                                    className="group p-4 bg-gray-800 border border-gray-700 rounded-2xl text-left hover:border-blue-500 transition-all flex items-center gap-4"
                                >
                                    <div className="w-12 h-12 rounded-xl overflow-hidden shadow-lg ring-2 ring-gray-700 group-hover:ring-blue-500 transition-all">
                                        <img src={theme.previewImage} className="w-full h-full object-cover" alt={theme.name} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-bold text-gray-200 truncate">{theme.name}</h4>
                                        <div className="flex gap-1 mt-1">
                                            {theme.colors.map((c, i) => <div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: c }} />)}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="p-4 rounded-xl bg-gray-800/50 border border-gray-700">
                        <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-2">Vibe Check</h4>
                        <p className="text-[10px] text-gray-400">Themes update the global typography and color palette of your generated assets.</p>
                    </div>
                </div>
            )}

            {activeTab === TrueArtAvatarTab.COLLECTION && (
                <div className="flex flex-col gap-4">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">My Saved Designs</label>
                    <div className="p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50 text-center flex flex-col items-center gap-2">
                        <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center text-blue-500 shadow-xl border border-gray-700">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>
                        </div>
                        <div>
                            <h4 className="text-2xl font-black text-gray-200">{myCollection.length}</h4>
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Assets in Database</p>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
                            These assets are stored locally in your browser's persistent storage.
                        </p>
                    </div>
                </div>
            )}

            {activeTab === TrueArtAvatarTab.AI_TOOLS && (
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Image Generator</label>
                        <textarea 
                            placeholder="A futuristic city with flying cars..." 
                            value={prompt}
                            onChange={e => setPrompt(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none h-32 resize-none"
                        />
                        <div className="grid grid-cols-3 gap-2">
                             {(Object.values(ImageAspectRatio) as ImageAspectRatio[]).map(ratio => (
                                <button 
                                    key={ratio}
                                    onClick={() => setAspectRatio(ratio)}
                                    className={`py-2 text-[10px] font-bold rounded-lg border transition-all ${
                                        aspectRatio === ratio 
                                        ? 'bg-blue-600/20 border-blue-500 text-blue-400' 
                                        : 'bg-gray-800 border-gray-700 text-gray-500 hover:border-gray-600'
                                    }`}
                                >
                                    {ratio}
                                </button>
                             ))}
                        </div>
                        <button 
                            onClick={handleGenerateAI}
                            disabled={isGenerating || !prompt}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 rounded-xl font-bold transition-all shadow-lg text-sm disabled:opacity-50"
                        >
                            Generate Magic
                        </button>
                    </div>

                    <div className="h-px bg-gray-800 w-full" />

                    <div className="flex flex-col gap-4">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">AI Text Effects</label>
                        <input 
                            type="text" 
                            placeholder="Enter text (e.g., 'GLOW')" 
                            value={textEffect}
                            onChange={e => setTextEffect(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <button 
                            onClick={handleGenerateTextEffect}
                            disabled={isGenerating || !textEffect}
                            className="w-full py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl font-bold transition-all shadow-lg text-sm disabled:opacity-50"
                        >
                            Create Text Effect
                        </button>
                    </div>

                    <div className="flex flex-col gap-4">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">AI Motion Prompt</label>
                        <textarea
                            placeholder="Describe the motion (e.g., A robot dancing in the rain)..."
                            value={prompt}
                            onChange={e => setPrompt(e.target.value)}
                            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none h-32 resize-none"
                        />
                        <button
                            onClick={() => handleGenerateMotion(prompt)}
                            disabled={isGenerating || !prompt}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 rounded-xl font-bold transition-all shadow-lg text-sm disabled:opacity-50"
                        >
                            Generate Motion
                        </button>
                    </div>

                    <div className="h-px bg-gray-800 w-full" />

                    <div className="flex flex-col gap-4">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Image Editor</label>
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full aspect-video bg-gray-800 border-2 border-dashed border-gray-700 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-blue-500/50 transition-colors group overflow-hidden relative"
                        >
                            {uploadedImage ? (
                                <img src={uploadedImage} className="w-full h-full object-cover" />
                            ) : (
                                <>
                                    <svg className="w-8 h-8 text-gray-600 group-hover:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1M16 8l-4-4m0 0l-4 4m4-4v12" /></svg>
                                    <span className="text-xs text-gray-500">Upload to Edit</span>
                                </>
                            )}
                            <input type="file" hidden ref={fileInputRef} onChange={handleFileUpload} accept="image/*" />
                        </div>
                        {uploadedImage && (
                            <div className="grid grid-cols-2 gap-3">
                                <button onClick={() => handleApplyTool('upscale')} className="py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-xs font-bold transition-colors">
                                    Upscale
                                </button>
                                <button onClick={() => handleApplyTool('bg_remove')} className="py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-xs font-bold transition-colors">
                                    Remove BG
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            {activeTab === TrueArtAvatarTab.ARTISTIC_STUDIO && (
                <div className="flex flex-col gap-4">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Select Artistic Tool</label>
                    <div className="grid grid-cols-2 gap-2">
                        {['manjul', 'satish', 'shivam', 'autodraw', 'sketchpad', 'storyboard'].map(mode => (
                            <button 
                                key={mode}
                                onClick={() => setArtisticMode(mode as any)}
                                className={`p-4 rounded-xl border capitalize ${artisticMode === mode ? 'bg-blue-900/50 border-blue-500' : 'bg-gray-800 border-gray-700'}`}
                            >
                                {mode}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>


        {/* Right Gallery / Playground Area */}
        <div className="flex-1 bg-gray-950 p-8 overflow-y-auto custom-scrollbar relative">
            {isGenerating && (
                <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-6">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-10 h-10 border-4 border-emerald-500/20 border-b-emerald-500 rounded-full animate-spin-slow"></div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center">
                        <p className="text-xl font-bold text-gray-100 animate-pulse">TrueArtAvatar AI is thinking...</p>
                        <p className="text-sm text-gray-500">Creating high-fidelity creative assets</p>
                    </div>
                </div>
            )}

            <div className="max-w-6xl mx-auto">
                {activeTab === TrueArtAvatarTab.LIBRARY && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">PRESET ASSETS</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {PRESET_ASSETS.filter(a => 
                                a.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                a.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
                                a.type.toLowerCase().includes(searchQuery.toLowerCase())
                            ).map(asset => (
                                <div key={asset.id} className="group relative bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-blue-500/50 transition-all flex flex-col">
                                    <div className="aspect-square relative overflow-hidden">
                                        <img src={asset.thumbnailUrl} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt={asset.name} />
                                        <button 
                                            onClick={() => saveToCollection(asset)}
                                            className="absolute top-2 right-2 p-2 bg-gray-950/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:text-blue-400"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
                                        </button>
                                    </div>
                                    <div className="p-3">
                                        <h4 className="text-[10px] font-bold text-gray-200 uppercase truncate">{asset.name}</h4>
                                        <p className="text-[9px] text-gray-500 mt-0.5">{asset.type.replace('_', ' ').toUpperCase()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === TrueArtAvatarTab.COLLECTION && (
                   <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">MY SAVED DESIGNS</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        {myCollection.length === 0 ? (
                            <div className="p-12 text-center bg-gray-900/50 rounded-3xl border border-dashed border-gray-800">
                                <p className="text-gray-500">Your database is empty. Save assets from the library to see them here.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {myCollection.map(asset => (
                                    <div key={asset.id} className="group relative bg-gray-900 rounded-xl overflow-hidden border border-gray-800 flex flex-col">
                                        <div className="aspect-square relative overflow-hidden">
                                            <img src={asset.thumbnailUrl} className="w-full h-full object-cover" alt={asset.name} />
                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                                                <button className="px-3 py-1.5 bg-blue-600 rounded-md text-[10px] font-bold">USE ASSET</button>
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <h4 className="text-[10px] font-bold text-gray-200 uppercase truncate">{asset.name}</h4>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                   </div>
                )}

                {activeTab === TrueArtAvatarTab.AI_MOTION && (
                   <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">AI MOTION GALLERY</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        {myMotions.length === 0 ? (
                            <div className="p-12 text-center bg-gray-900/50 rounded-3xl border border-dashed border-gray-800">
                                <p className="text-gray-500">No motions generated yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {myMotions.map(motion => (
                                    <div key={motion.id} className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 p-4">
                                        <video src={motion.videoUrl} controls className="w-full rounded-lg" />
                                        <p className="text-xs text-gray-400 mt-2">{motion.prompt}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                   </div>
                )}

                {activeTab === TrueArtAvatarTab.AI_AVATAR && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">AI AVATAR GALLERY</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="p-12 text-center bg-gray-900/50 rounded-3xl border border-dashed border-gray-800">
                            <p className="text-gray-500">Generated avatar videos will appear here.</p>
                        </div>
                    </div>
                )}

                {activeTab === TrueArtAvatarTab.CANVAS && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">CANVAS EDITOR</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="flex flex-col gap-4">
                            <div className="flex gap-4 p-4 bg-gray-900 rounded-xl">
                                <input type="color" value={canvasSettings.color} onChange={e => setCanvasSettings({...canvasSettings, color: e.target.value})} className="w-10 h-10 rounded cursor-pointer" />
                                <input type="range" min="1" max="20" value={canvasSettings.brushSize} onChange={e => setCanvasSettings({...canvasSettings, brushSize: parseInt(e.target.value)})} className="w-32" />
                            </div>
                            <div className="w-full h-[600px] bg-white rounded-3xl border border-gray-200 shadow-inner flex items-center justify-center overflow-hidden">
                                <Canvas ref={canvasRef} settings={canvasSettings} width={800} height={600} />
                            </div>
                        </div>
                    </div>
                )}
                
                {activeTab === TrueArtAvatarTab.ARTISTIC_STUDIO && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter capitalize">{artisticMode} Studio</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            {artisticMode === 'manjul' && <ManjulCaricature onGenerate={(prompt, imageBase64) => onGenerate({ task: 'caricature', data: { mode: 'manjul', prompt, imageBase64 } })} />}
                            {artisticMode === 'satish' && <SatishCaricature onGenerate={(prompt, imageBase64) => onGenerate({ task: 'caricature', data: { mode: 'satish', prompt, imageBase64 } })} />}
                            {artisticMode === 'shivam' && <ShivamCaricature onGenerate={(prompt, imageBase64) => onGenerate({ task: 'caricature', data: { mode: 'shivam', prompt, imageBase64 } })} />}
                            {artisticMode === 'autodraw' && <AutoDrawStudio onGenerate={(prompt) => onGenerate({ task: 'autodraw', data: { prompt } })} />}
                            {artisticMode === 'sketchpad' && <Sketchpad onGenerate={(prompt) => onGenerate({ task: 'sketchpad', data: { prompt } })} />}
                            {artisticMode === 'storyboard' && <StoryboardArtist onGenerate={(prompt) => onGenerate({ task: 'storyboard', data: { prompt } })} />}
                        </div>
                    </div>
                )}

                {activeTab === TrueArtAvatarTab.AI_PRESENTER && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">AI PRESENTER STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <AIPresenterStudio />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.MAGIC_PHOTO && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">MAGIC PHOTO STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <MagicPhotoStudio />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.MAGIC_VIDEO && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">MAGIC VIDEO STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <MagicVideoStudio />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.FACE_SWAP && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">FACE SWAP STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <FaceSwapStudio />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.PENUP && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">TRUEARTAVATAR PENLAB STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <PenUpStudio onGenerate={(payload) => onGenerate(payload)} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.PHOTOGRAPHY && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">PHOTOGRAPHY STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <PhotographyStudio />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.DIRECTORS_SUITE && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">DIRECTOR'S SUITE</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <DirectorsSuite onGenerate={(payload) => onGenerate(payload)} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.TYPOGRAPHY && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">TYPOGRAPHY STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <TypographyStudio onGenerate={(payload) => onGenerate({ task: 'typography', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.ELEVENLABS && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">TRUEARTAVATAR VOXCLONE STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <ElevenLabsStudio onGenerate={(payload) => onGenerate({ task: 'elevenlabs', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.FILM_UTILS && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">FILM UTILITIES</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <FilmUtilsStudio onGenerate={(payload) => onGenerate({ task: 'film_utils', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.PHILOSOPHY_FOLKLORE && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">NARRATIVE STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <PhilosophyFolkloreStudio onGenerate={(payload) => onGenerate({ task: 'philosophy_folklore', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.MAKEUP_STYLE && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">MAKEUP STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <MakeupStyleStudio onGenerate={(payload) => onGenerate({ task: 'makeup_style', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.SOUND_DESIGN && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">SOUND DESIGN STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <SoundDesignStudio onGenerate={(payload) => onGenerate({ task: 'sound_design', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.CALLIGRAPHY && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">CALLIGRAPHY STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <CalligraphyStudio onGenerate={(payload) => onGenerate({ task: 'calligraphy', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.VFX_STUDIO && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">VFX & PIPELINE STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <VFXStudio onGenerate={(payload) => onGenerate({ task: 'vfx_studio', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.BGM_STUDIO && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">BGM CREATION STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <BGMStudio onGenerate={(payload) => onGenerate({ task: 'bgm_studio', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.DUBBING_STUDIO && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">AI DUBBING STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <DubbingStudio onGenerate={(payload) => onGenerate({ task: 'dubbing_studio', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.VOICEOVER_STUDIO && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">VOICEOVER & TTS STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <VoiceoverStudio onGenerate={(payload) => onGenerate({ task: 'voiceover_studio', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.SCRIPT_WRITER && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">SCRIPTWRITING STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <ScriptWriter onGenerate={(payload) => onGenerate({ task: 'script', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.STORYBOARD_ARTIST && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">STORYBOARD STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <StoryboardArtist onGenerate={(payload) => onGenerate({ task: 'storyboard', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.PRODUCTION_DESIGNER && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">PRODUCTION DESIGN STUDIO</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <ProductionDesigner onGenerate={(payload) => onGenerate({ task: 'design_props', data: payload })} />
                        </div>
                    </div>
                )}
                {activeTab === TrueArtAvatarTab.IMAGINE_EXPLAINER && (
                    <div className="mb-12">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-black italic tracking-tighter">IMAGINE EXPLAINER</h3>
                            <div className="h-px flex-1 bg-gray-800 mx-6 opacity-30" />
                        </div>
                        <div className="bg-gray-900 rounded-3xl border border-gray-800 p-8">
                            <ImagineExplainer onGenerate={(prompt) => onGenerate({ task: 'imagine', data: { prompt } })} />
                        </div>
                    </div>
                )}

                {(generatedImages.length > 0 || isGenerating) && (
                        <AnimatePresence mode="popLayout">
                            {generatedImages.map((img, idx) => (
                                <motion.div 
                                    key={idx}
                                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ duration: 0.4, delay: idx * 0.1 }}
                                    className="group relative bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 shadow-2xl"
                                >
                                    <div className="aspect-[4/3] relative overflow-hidden">
                                        <img src={img} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Generated" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                                            <div className="flex gap-2">
                                                <button className="flex-1 py-2 bg-white text-black rounded-lg text-xs font-bold hover:bg-gray-200 transition-colors">
                                                    Download
                                                </button>
                                                <button className="p-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors">
                                                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6.001l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.368a3 3 0 105.367 2.684 3 3 0 00-5.367 2.684z" /></svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500" />
                                            <span className="text-[10px] font-bold text-gray-400">AI ARTIST</span>
                                        </div>
                                        <span className="text-[10px] bg-gray-800 text-gray-500 px-2 py-1 rounded font-mono">PN-2026</span>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default TrueArtAvatar;
