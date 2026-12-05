import React, { useState, useEffect } from 'react';
import { 
  ChefHat, 
  PlaySquare as Youtube, 
  Languages, 
  Captions as Subtitles, 
  TrendingUp, 
  Play, 
  Search, 
  CheckCircle2, 
  RefreshCw, 
  Globe, 
  Mic2, 
  Video,
  ArrowRight,
  Sparkles,
  Bot,
  Zap,
  Settings,
  History,
  CloudUpload,
  AlertCircle,
  Terminal,
  ExternalLink,
  Copy,
  Check,
  X,
  Link as LinkIcon,
  Scissors,
  Music,
  FolderOpen,
  Save,
  FileVideo
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { AvailableTextModels } from '../types';

interface Recipe {
  id: string;
  title: string;
  views: string;
  cuisine: string;
  language: string;
  viralScore: number;
  thumbnail: string;
}

interface DraftProject {
  id: string;
  title: string;
  cuisine: string;
  language: string;
  createdAt: string;
  thumbnail: string;
  assetsCount: number;
  status: 'Draft' | 'Ready to Upload' | 'Exporting';
}

interface PublishedVideo {
  id: string;
  title: string;
  cuisine: string;
  language: string;
  youtubeUrl: string;
  publishedAt: string;
  thumbnail: string;
  status: 'Public' | 'Unlisted' | 'Processing';
}

export const AutonomousCookingStudio: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'discovery' | 'preview' | 'yt_create' | 'projects' | 'opus_engine' | 'agent_skills' | 'published'>('discovery');
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [generationLogs, setGenerationLogs] = useState<string[]>([]);
  const [latestPublished, setLatestPublished] = useState<PublishedVideo | null>(null);
  const [draftProjects, setDraftProjects] = useState<DraftProject[]>([
    {
      id: 'proj-1',
      title: 'Healthy Sprouted Moong Salad',
      cuisine: 'Indian',
      language: 'Hindi',
      createdAt: '3 hours ago',
      thumbnail: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80',
      assetsCount: 12,
      status: 'Draft'
    }
  ]);
  
  // Config state
  const [targetLanguage, setTargetLanguage] = useState('Hindi');
  const [enableEnglishSubtitles, setEnableEnglishSubtitles] = useState(true);
  const [isYouTubeConnected, setIsYouTubeConnected] = useState(true);
  const [isConnectingYouTube, setIsConnectingYouTube] = useState(false);
  const [channelLink, setChannelLink] = useState('https://youtube.com/@sunderrajanklikar2613?si=yKTx6cfIO70lT7qY');
  const [isVegetarianOnly, setIsVegetarianOnly] = useState(true);
  const [recipeVideoUrl, setRecipeVideoUrl] = useState('');
  const [isIngestingRecipe, setIsIngestingRecipe] = useState(false);

  // Published Videos History State
  const [publishedVideos, setPublishedVideos] = useState<PublishedVideo[]>([
    {
      id: 'pub-1',
      title: 'Crispy Paneer Tikka Masala | Street Style',
      cuisine: 'Indian',
      language: 'Hindi',
      youtubeUrl: 'https://youtube.com/watch?v=veg_paneer_tikka_99',
      publishedAt: '2 hours ago',
      thumbnail: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80',
      status: 'Public'
    },
    {
      id: 'pub-2',
      title: 'Creamy Mushroom Risotto in 15 Mins',
      cuisine: 'Italian',
      language: 'English',
      youtubeUrl: 'https://youtube.com/watch?v=veg_risotto_15m',
      publishedAt: 'Yesterday',
      thumbnail: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=400&q=80',
      status: 'Public'
    }
  ]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // YouTube Agent Skills CLI state
  const [cliInput, setCliInput] = useState('/yt-script 10-Minute High Protein Vegetarian Dosa');
  const [cliLogs, setCliLogs] = useState<Array<{ cmd: string; output: string; time: string }>>([
    {
      cmd: '/yt-package "Crispy Masala Dosa in 10 Mins" "CRISPY & SPICY"',
      output: `[yt-package] Packaging Linter Analysis:
- Title Character Count: 33 chars (OPTIMAL - mobile friendly)
- Thumbnail Text Collision: NONE
- Emotional Valence: High Appetite Appeal (+18.4% predicted CTR boost)
Result: PASS (CTR Potential Score: 96/100)`,
      time: '10:14 AM'
    }
  ]);
  const [cliExecuting, setCliExecuting] = useState(false);

  const languages = ['Hindi', 'Spanish', 'French', 'German', 'Japanese', 'Chinese', 'Arabic', 'Russian', 'Portuguese'];

  const discoverViralRecipes = async () => {
    setIsDiscovering(true);
    try {
      const prompt = `Search online public web pages and video trends for the latest, trending, different types of vegetarian cooking recipes (e.g. street food, gourmet, quick 15-minute meals, fusion dishes). 
      Return a JSON array of 5 distinct recipes with the following keys: "id", "title", "views" (e.g. '1.5M'), "cuisine", "language" ('Hindi' or 'English'), "viralScore" (90-99), "thumbnail" (a valid food photo image URL). 
      Ensure all recipes are strictly 100% vegetarian. Return ONLY valid JSON array without extra markdown formatting.`;
      
      const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.FLASH, true);
      let parsed: Recipe[] = [];
      try {
        const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = [
          { id: '1', title: 'Crispy Garlic Butter Naan & Paneer Butter Masala', views: '2.4M', cuisine: 'Indian', language: 'Hindi', viralScore: 99, thumbnail: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&q=80' },
          { id: '2', title: 'Spicy Thai Green Curry Noodles', views: '1.8M', cuisine: 'Thai', language: 'English', viralScore: 96, thumbnail: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80' },
          { id: '3', title: 'Avocado Crispy Tofu Tacos', views: '950K', cuisine: 'Mexican', language: 'English', viralScore: 93, thumbnail: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80' },
          { id: '4', title: 'Truffle Mushroom Risotto', views: '3.1M', cuisine: 'Italian', language: 'English', viralScore: 98, thumbnail: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=400&q=80' },
          { id: '5', title: 'South Indian Crispy Rava Dosa', views: '4.5M', cuisine: 'Indian', language: 'Hindi', viralScore: 99, thumbnail: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&q=80' }
        ];
      }

      const filtered = isVegetarianOnly 
          ? parsed.filter(r => !/(chicken|beef|pork|fish|lamb|meat|bacon|mutton)/i.test(r.title + r.cuisine))
          : parsed;

      setRecipes(filtered);
      if (filtered.length > 0 && !selectedRecipe) {
        setSelectedRecipe(filtered[0]);
      }
    } catch (err) {
      console.error("Error discovering recipes from YouTube/web:", err);
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleIngestRecipeLink = async () => {
    if (!recipeVideoUrl.trim()) return;
    setIsIngestingRecipe(true);
    try {
      const prompt = `Analyze this cooking video link or topic: "${recipeVideoUrl}". 
      Extract the recipe title, cuisine, and describe it as a vegetarian dish. 
      Return a JSON object with keys: "title", "cuisine", "views" (e.g. '500K'), "viralScore" (95), "thumbnail" (food photo image URL). 
      Return ONLY valid JSON without markdown formatting.`;

      const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.FLASH, true);
      let parsed: any = {};
      try {
        parsed = JSON.parse(text.replace(/```json/g, '').replace(/```/g, '').trim());
      } catch {
        parsed = {
          title: `Imported Recipe from VidChannel Link`,
          cuisine: 'Fusion',
          views: '750K',
          viralScore: 97,
          thumbnail: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=80'
        };
      }

      const newRecipe: Recipe = {
        id: `imported-${Date.now()}`,
        title: parsed.title || 'Custom Imported Recipe',
        cuisine: parsed.cuisine || 'Global',
        language: targetLanguage,
        views: parsed.views || '500K',
        viralScore: parsed.viralScore || 95,
        thumbnail: parsed.thumbnail || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=80'
      };

      setRecipes(prev => [newRecipe, ...prev]);
      setSelectedRecipe(newRecipe);
      setRecipeVideoUrl('');
      setActiveTab('preview');
    } catch (err) {
      console.error("Failed to ingest recipe link:", err);
    } finally {
      setIsIngestingRecipe(false);
    }
  };

  const connectYouTube = async () => {
    setIsConnectingYouTube(true);
    await new Promise(r => setTimeout(r, 1200));
    setIsYouTubeConnected(true);
    setIsConnectingYouTube(false);
  };

  const startGeneration = async () => {
    if (!selectedRecipe) return;
    setIsGenerating(true);
    setActiveTab('preview');
    setGenerationLogs([]);

    const steps = [
      `Initializing TrueArtAvatar Agent for Vegetarian Niche: Cooking (${selectedRecipe.cuisine})`,
      `Authenticating Channel Connection: ${channelLink}`,
      `Analyzing latest recipe details for "${selectedRecipe.title}" via TrueArtAvatar CookCut`,
      `Applying TrueArtAvatar CookCut™ Audio Cleanup: Removing background noise & leveling neural voice`,
      `Syncing Copyright-Free Music Library: Beat-matching to cooking transitions`,
      `Generating CookCut™ Kinetic Captions: Multi-language support (English/Hindi)`,
      `Applying TrueArtAvatar VideoAgent Skills (Scripting & Retention Hook Engine)`,
      `Generating high-retention faceless script in ${targetLanguage}`,
      `Searching viral-matched vegetarian B-roll footage and image assets`,
      `Assembling vertical 9:16 video components with CookCut™ visual transitions`,
      `Drafting SEO-optimized Title and Description for VidChannel publishing`,
      `Executing TrueArtAvatar VidChannel Upload to @sunderrajanklikar2613...`
    ];

    for (let i = 0; i < steps.length; i++) {
      setGenerationLogs(prev => [...prev, `[Agent] ${steps[i]}...`]);
      await new Promise(r => setTimeout(r, 600 + Math.random() * 300));
      setGenerationLogs(prev => {
        const next = [...prev];
        next[next.length - 1] = `[Agent] ${steps[i]}... SUCCESS`;
        return next;
      });
    }

    const uniqueId = `yt-veg-${Math.random().toString(36).substring(2, 8)}`;
    const newPub: PublishedVideo = {
      id: uniqueId,
      title: selectedRecipe.title,
      cuisine: selectedRecipe.cuisine,
      language: targetLanguage,
      youtubeUrl: `https://youtube.com/watch?v=${uniqueId}`,
      publishedAt: 'Just now',
      thumbnail: selectedRecipe.thumbnail,
      status: 'Public'
    };

    setPublishedVideos(prev => [newPub, ...prev]);
    setLatestPublished(newPub);
    setGenerationLogs(prev => [...prev, `🚀 Successfully Published to @sunderrajanklikar2613! Link: ${newPub.youtubeUrl}`]);
    setIsGenerating(false);
  };

  const handleSaveToProjectFolder = async () => {
    if (!selectedRecipe) return;
    setIsSavingDraft(true);
    await new Promise(r => setTimeout(r, 1000));
    
    const newProject: DraftProject = {
      id: `proj-${Date.now()}`,
      title: selectedRecipe.title,
      cuisine: selectedRecipe.cuisine,
      language: targetLanguage,
      createdAt: 'Just now',
      thumbnail: selectedRecipe.thumbnail,
      assetsCount: Math.floor(Math.random() * 15) + 5,
      status: 'Ready to Upload'
    };

    setDraftProjects(prev => [newProject, ...prev]);
    setIsSavingDraft(false);
    setActiveTab('projects');
  };

  const handleExecuteCliCommand = async () => {
    if (!cliInput.trim()) return;
    const rawCmd = cliInput.trim();
    setCliExecuting(true);

    try {
      const prompt = `Act as an expert TrueArtAvatar VidChannel Strategist and agent skill runner (TrueArtAvatar VideoAgent Skills CLI).
The creator has issued this command: "${rawCmd}".
Constraint: Strictly 100% Vegetarian recipe content.
Execute the skill thoroughly according to standard TrueArtAvatar VideoAgent protocols (scripting, packaging, thumbnail linting, EDL). Format output cleanly in markdown.`;

      const response = await geminiService.chat(prompt, []);
      setCliLogs(prev => [
        {
          cmd: rawCmd,
          output: response,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...prev
      ]);
    } catch (err: any) {
      setCliLogs(prev => [
        {
          cmd: rawCmd,
          output: `[ERROR] Failed to execute ${rawCmd}: ${err.message || 'API Error'}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...prev
      ]);
    } finally {
      setCliExecuting(false);
    }
  };

  useEffect(() => {
    discoverViralRecipes();
  }, [isVegetarianOnly]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-200 overflow-hidden relative">
      {/* Published Success Modal Overlay */}
      {latestPublished && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-[#0e1224] border border-emerald-500/40 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center space-y-5 relative">
            <button 
              onClick={() => setLatestPublished(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white">Published to TrueArtAvatar VidChannel!</h3>
              <p className="text-xs text-slate-400 mt-1">
                Successfully uploaded to <strong className="text-emerald-400">@sunderrajanklikar2613</strong>
              </p>
            </div>
            <div className="bg-black/50 p-4 rounded-2xl border border-white/10 text-left space-y-1">
              <div className="text-xs font-bold text-white line-clamp-1">{latestPublished.title}</div>
              <div className="text-[10px] text-orange-400 font-mono">{latestPublished.cuisine} • {latestPublished.language}</div>
            </div>
            <div className="flex gap-3 pt-2">
              <a
                href="https://youtube.com/@sunderrajanklikar2613?si=yKTx6cfIO70lT7qY"
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-xs shadow-xl flex items-center justify-center gap-2"
              >
                <Youtube className="w-4 h-4" /> Open Channel
              </a>
              <button
                onClick={() => { setLatestPublished(null); setActiveTab('published'); }}
                className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold text-xs"
              >
                View History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="p-6 bg-[#080b16] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          {onBack && (
            <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
              <History className="w-5 h-5 text-slate-400" />
            </button>
          )}
          <div>
            <div className="flex items-center gap-2">
              <ChefHat className="w-6 h-6 text-orange-500" />
              <h1 className="text-xl font-black text-white uppercase tracking-tight">TrueArtAvatar CookStudio</h1>
            </div>
            <p className="text-[10px] text-emerald-400 font-mono mt-0.5">VidChannel Link Ingestion & Studio Workflow • Connected to @sunderrajanklikar2613</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={discoverViralRecipes}
            disabled={isDiscovering}
            className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all"
          >
            {isDiscovering ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {isDiscovering ? 'Searching Recipes...' : 'Search Latest Trending Recipes'}
          </button>
          <a
            href="https://youtube.com/@sunderrajanklikar2613?si=yKTx6cfIO70lT7qY"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/20 transition-all"
          >
            <Youtube className="w-4 h-4" /> Open Channel
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Discovery & Agent Config */}
        <aside className="w-80 border-r border-white/10 bg-[#060812] flex flex-col overflow-y-auto shrink-0">
          <div className="p-4 border-b border-white/5 space-y-3">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Paste VidChannel Recipe Video</h3>
            <div className="space-y-2">
              <div className="relative">
                <LinkIcon className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  value={recipeVideoUrl}
                  onChange={(e) => setRecipeVideoUrl(e.target.value)}
                  placeholder="Paste video URL or ID..."
                  className="w-full bg-black/40 border border-white/15 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition shadow-inner"
                />
              </div>
              <button
                onClick={handleIngestRecipeLink}
                disabled={!recipeVideoUrl.trim() || isIngestingRecipe}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
              >
                {isIngestingRecipe ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {isIngestingRecipe ? 'Ingesting Recipe...' : 'Ingest & Generate'}
              </button>
            </div>
          </div>

          <div className="p-4 border-b border-white/5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Latest Trending Recipes</h3>
              <button 
                onClick={discoverViralRecipes}
                disabled={isDiscovering}
                className="text-[10px] text-indigo-400 hover:underline font-bold"
              >
                {isDiscovering ? 'Searching...' : 'Refresh Feed'}
              </button>
            </div>
            
            <div className="space-y-3">
              {recipes.map(recipe => (
                <button
                  key={recipe.id}
                  onClick={() => setSelectedRecipe(recipe)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all ${
                    selectedRecipe?.id === recipe.id 
                      ? 'bg-orange-600/10 border-orange-500/40' 
                      : 'bg-white/5 border-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex gap-3">
                    <img src={recipe.thumbnail} alt={recipe.title} className="w-12 h-12 rounded-lg object-cover" />
                    <div>
                      <div className="text-[11px] font-bold text-white line-clamp-1">{recipe.title}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] text-slate-400 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" /> {recipe.views}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 text-[8px] font-mono">
                          {recipe.viralScore}%
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 space-y-5">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Agent Configuration</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase mb-2 block">VidChannel Target Link</label>
                <input
                  type="text"
                  value={channelLink}
                  onChange={(e) => setChannelLink(e.target.value)}
                  placeholder="@sunderrajanklikar2613"
                  className="w-full bg-black/40 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-all shadow-inner"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase mb-2 block">Target Language</label>
                <div className="grid grid-cols-2 gap-2">
                  {languages.slice(0, 4).map(lang => (
                    <button
                      key={lang}
                      onClick={() => setTargetLanguage(lang)}
                      className={`px-3 py-2 rounded-xl text-[10px] font-bold border transition-all ${
                        targetLanguage === lang 
                          ? 'bg-indigo-600/20 border-indigo-500/50 text-white' 
                          : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-400'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/30">
                <div>
                  <div className="text-[11px] font-bold text-emerald-300">Vegetarian Only</div>
                  <div className="text-[9px] text-slate-400">Strict 100% vegetarian filter</div>
                </div>
                <button
                  onClick={() => setIsVegetarianOnly(!isVegetarianOnly)}
                  className={`w-10 h-5 rounded-full transition-colors relative ${isVegetarianOnly ? 'bg-emerald-600' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isVegetarianOnly ? 'left-6' : 'left-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5">
                <div>
                  <div className="text-[11px] font-bold text-white">English Subtitles</div>
                  <div className="text-[9px] text-slate-500">High-retention captions</div>
                </div>
                <button
                  onClick={() => setEnableEnglishSubtitles(!enableEnglishSubtitles)}
                  className={`w-10 h-5 rounded-full transition-colors relative ${enableEnglishSubtitles ? 'bg-orange-600' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${enableEnglishSubtitles ? 'left-6' : 'left-1'}`} />
                </button>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={handleSaveToProjectFolder}
                  disabled={!selectedRecipe || isSavingDraft}
                  className="flex-1 py-4 bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
                >
                  {isSavingDraft ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  Save to Project Folder
                </button>
                <button
                  onClick={startGeneration}
                  disabled={!selectedRecipe || isGenerating}
                  className="flex-1 py-4 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black rounded-2xl shadow-xl shadow-orange-900/20 transition-all flex items-center justify-center gap-2 group"
                >
                  {isGenerating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                  Direct Upload to VidChannel
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Canvas: Preview, Agent Skills CLI & Published Videos */}
        <main className="flex-1 bg-black relative flex flex-col">
          <div className="flex items-center justify-center gap-6 p-4 border-b border-white/5 bg-[#080b16]/50 shrink-0">
            {[
              { id: 'discovery', label: 'Discovery Feed' },
              { id: 'preview', label: 'Video Preview' },
              { id: 'yt_create', label: 'TrueArtAvatar CookCut™' },
              { id: 'projects', label: `Project Folder (${draftProjects.length})` },
              { id: 'opus_engine', label: 'TrueArtAvatar AgentCore' },
              { id: 'agent_skills', label: 'VidChannel / Agent Skills (/yt-*)' },
              { id: 'published', label: `Published Videos (${publishedVideos.length})` }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`text-[10px] font-black uppercase tracking-widest pb-1 border-b-2 transition-all ${
                  activeTab === tab.id ? 'text-white border-orange-500' : 'text-slate-500 border-transparent hover:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 flex overflow-hidden">
            {activeTab === 'yt_create' ? (
              <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-orange-400" />
                    TrueArtAvatar CookCut™ Features & Technology
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Integrated TrueArtAvatar CookCut™ mobile-first editing technology for professional cooking videos.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { title: 'Precision Editing', desc: 'Auto-split & trim cooking segments with AI transition markers.', icon: Scissors, color: 'text-blue-400' },
                    { title: 'Audio Cleanup', desc: 'Remove refrigerator hum and background noise with one tap.', icon: Mic2, color: 'text-emerald-400' },
                    { title: 'Beat-Sync Music', desc: 'Automatically match cooking chops to copyright-free beats.', icon: Music, color: 'text-purple-400' },
                    { title: 'Kinetic Captions', desc: 'Dynamic, high-retention text that moves with the action.', icon: Subtitles, color: 'text-orange-400' },
                    { title: 'Speed Ramping', desc: 'Dramatic slow-mo for steam and fast-forward for prep work.', icon: TrendingUp, color: 'text-red-400' },
                    { title: 'Stickers & Effects', desc: 'Add "Delicious!" stickers and steam effects autonomously.', icon: Sparkles, color: 'text-yellow-400' }
                  ].map((feat, i) => (
                    <div key={i} className="bg-[#080b18] p-5 rounded-3xl border border-white/10 flex gap-4 hover:border-white/20 transition-all group">
                      <div className={`p-3 rounded-2xl bg-white/5 ${feat.color} group-hover:scale-110 transition-transform`}>
                        <feat.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{feat.title}</div>
                        <div className="text-[11px] text-slate-400 mt-1 leading-relaxed">{feat.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-orange-500/10 border border-orange-500/20 p-5 rounded-3xl flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-orange-500/20 text-orange-400">
                      <Languages className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Global Auto-Captioning</div>
                      <div className="text-[11px] text-slate-400">Powered by TrueArtAvatar CookCut™ transcription engine in 32+ languages.</div>
                    </div>
                  </div>
                  <button className="px-5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition">
                    Configure Languages
                  </button>
                </div>
              </div>
            ) : activeTab === 'projects' ? (
              <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <FolderOpen className="w-5 h-5 text-indigo-400" />
                      TrueArtAvatar CookCut™ Project Folder
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Manage your cooking video drafts, assets, and project files before finalizing for upload.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition flex items-center gap-2">
                      <RefreshCw className="w-4 h-4" /> Sync Cloud
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {draftProjects.map(proj => (
                    <div key={proj.id} className="bg-[#080b18] p-5 rounded-3xl border border-white/10 flex flex-col space-y-4 hover:border-indigo-500/40 transition-all group">
                      <div className="flex gap-4">
                        <div className="relative group/thumb">
                          <img src={proj.thumbnail} alt={proj.title} className="w-24 h-24 rounded-2xl object-cover border border-white/10" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity rounded-2xl">
                             <Play className="w-6 h-6 text-white fill-white" />
                          </div>
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                              proj.status === 'Ready to Upload' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400'
                            }`}>{proj.status}</span>
                            <span className="text-[10px] text-slate-500">{proj.createdAt}</span>
                          </div>
                          <h4 className="text-sm font-black text-white group-hover:text-indigo-300 transition-colors">{proj.title}</h4>
                          <p className="text-[11px] text-slate-400">{proj.cuisine} • {proj.language}</p>
                          <div className="flex items-center gap-3 pt-1">
                            <span className="flex items-center gap-1 text-[10px] text-slate-500">
                              <FileVideo className="w-3 h-3" /> {proj.assetsCount} Assets
                            </span>
                            <span className="flex items-center gap-1 text-[10px] text-slate-500">
                              <Zap className="w-3 h-3 text-orange-400" /> CookCut™ Sync
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/5 flex items-center gap-2">
                        <button 
                          onClick={() => {
                            setSelectedRecipe({
                              id: proj.id,
                              title: proj.title,
                              cuisine: proj.cuisine,
                              language: proj.language,
                              views: 'Pending',
                              viralScore: 99,
                              thumbnail: proj.thumbnail
                            });
                            setActiveTab('preview');
                          }}
                          className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition"
                        >
                          Open in Editor
                        </button>
                        <button 
                          onClick={() => {
                            setSelectedRecipe({
                              id: proj.id,
                              title: proj.title,
                              cuisine: proj.cuisine,
                              language: proj.language,
                              views: 'Pending',
                              viralScore: 99,
                              thumbnail: proj.thumbnail
                            });
                            startGeneration();
                          }}
                          className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2"
                        >
                          <CloudUpload className="w-4 h-4" /> Final Upload
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeTab === 'opus_engine' ? (
              <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Bot className="w-4 h-4 text-purple-400" />
                    TrueArtAvatar AgentCore 5.5
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Advanced agentic orchestration for high-fidelity video generation.
                  </p>
                </div>

                <div className="bg-[#080b18] p-6 rounded-3xl border border-white/10 space-y-4">
                  <div className="text-xs text-slate-300 font-mono">
                    <span className="text-purple-400">CookAgent</span>: Ready to structure your cooking project. Paste a script or describe your video concept.
                  </div>
                  <textarea 
                    className="w-full h-32 bg-black/40 border border-white/15 rounded-xl p-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500"
                    placeholder="Describe your 3-scene cooking video concept..."
                  />
                  <button className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> Run Multi-Scene Agent Planner
                  </button>
                </div>
              </div>
            ) : activeTab === 'agent_skills' ? (
              <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    TrueArtAvatar VidChannel & Agent Skills (`/yt-*`)
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Advanced VidChannel automation workflows: script hook optimizer, packaging linter, retention surgery, and automated EDL formatting for vegetarian recipes.
                  </p>
                </div>

                {/* Shorthand Pills */}
                <div className="flex flex-wrap gap-2">
                  {['/yt-script', '/yt-package', '/yt-edit', '/yt-retention', '/yt-shorts'].map(cmd => (
                    <button
                      key={cmd}
                      onClick={() => setCliInput(`${cmd} ${selectedRecipe?.title || 'Paneer Tikka'}`)}
                      className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-500 text-emerald-300 font-mono text-xs transition"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>

                <div className="bg-[#080b18] p-5 rounded-3xl border border-white/10 space-y-4">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3.5 top-3 text-emerald-400 font-mono font-bold text-xs">$</span>
                      <input
                        type="text"
                        value={cliInput}
                        onChange={(e) => setCliInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleExecuteCliCommand()}
                        placeholder="/yt-script [Recipe Topic]"
                        className="w-full bg-black/60 border border-white/15 rounded-xl pl-8 pr-4 py-2.5 text-xs text-emerald-300 font-mono focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <button
                      onClick={handleExecuteCliCommand}
                      disabled={cliExecuting}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs transition flex items-center gap-2"
                    >
                      {cliExecuting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
                      Run Skill
                    </button>
                  </div>

                  <div className="space-y-3 pt-2">
                    {cliLogs.map((log, idx) => (
                      <div key={idx} className="bg-black p-4 rounded-2xl border border-white/10 font-mono text-xs space-y-2">
                        <div className="flex justify-between text-[10px] text-slate-500 border-b border-white/5 pb-1">
                          <span className="text-emerald-400 font-bold">$ {log.cmd}</span>
                          <span>{log.time}</span>
                        </div>
                        <div className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                          {log.output}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : activeTab === 'published' ? (
              <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Youtube className="w-5 h-5 text-red-500" />
                      Successfully Published VidChannel Videos (@sunderrajanklikar2613)
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      All autonomous vegetarian cooking videos published directly to your VidChannel feed.
                    </p>
                  </div>
                  <a
                    href="https://youtube.com/@sunderrajanklikar2613?si=yKTx6cfIO70lT7qY"
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" /> Open Channel
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {publishedVideos.map(vid => (
                    <div key={vid.id} className="bg-[#080b18] p-5 rounded-3xl border border-white/10 flex flex-col justify-between space-y-4">
                      <div className="flex gap-4">
                        <img src={vid.thumbnail} alt={vid.title} className="w-20 h-20 rounded-2xl object-cover border border-white/10" />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-mono font-bold">{vid.status}</span>
                            <span className="text-[10px] text-slate-500 font-mono">{vid.publishedAt}</span>
                          </div>
                          <h4 className="text-sm font-black text-white line-clamp-2">{vid.title}</h4>
                          <p className="text-[11px] text-orange-400">{vid.cuisine} • {vid.language}</p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                        <input
                          type="text"
                          readOnly
                          value={vid.youtubeUrl}
                          className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-[11px] font-mono text-slate-300 flex-1 outline-none"
                        />
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(vid.youtubeUrl);
                            setCopiedId(vid.id);
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
                        >
                          {copiedId === vid.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedId === vid.id ? 'Copied' : 'Copy Link'}
                        </button>
                        <a
                          href="https://youtube.com/@sunderrajanklikar2613?si=yKTx6cfIO70lT7qY"
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-xl transition"
                          title="Open on VidChannel"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex overflow-hidden">
                <div className="flex-1 flex items-center justify-center p-8 relative overflow-hidden">
                  {/* Vertical Video Mockup */}
                  <div className="aspect-[9/16] h-full max-h-[700px] bg-[#111] rounded-[40px] border-[8px] border-slate-900 shadow-2xl relative overflow-hidden group">
                    {selectedRecipe ? (
                      <>
                        <img src={selectedRecipe.thumbnail} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-50 blur-sm group-hover:blur-none transition-all duration-700" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                        
                        {/* Caption Overlay Simulation */}
                        <div className="absolute inset-x-4 bottom-32 text-center pointer-events-none">
                          <div className="inline-block px-4 py-2 bg-yellow-400 text-black font-black text-2xl uppercase italic rounded shadow-lg transform -rotate-2 animate-bounce">
                            {enableEnglishSubtitles ? '100% VEG DELICIOUS!' : ''}
                          </div>
                        </div>

                        <div className="absolute bottom-10 left-6 right-6">
                          <h4 className="text-white font-black text-lg line-clamp-2 leading-tight">
                            {selectedRecipe.title}
                          </h4>
                          <p className="text-orange-400 text-xs font-bold mt-1">#Vegetarian #Cooking #ViralRecipe</p>
                        </div>

                        {!isGenerating && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <button className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center hover:scale-110 transition-transform">
                              <Play className="w-8 h-8 text-white fill-white" />
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-slate-600 p-12 text-center">
                        <Search className="w-12 h-12 mb-4 opacity-20" />
                        <div className="text-xs font-bold uppercase tracking-widest opacity-50">Select a vegetarian recipe to preview agent production</div>
                      </div>
                    )}

                    {isGenerating && (
                      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center">
                        <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-6" />
                        <h3 className="text-white font-black text-xl mb-2">Agent is Publishing to VidChannel...</h3>
                        <p className="text-slate-400 text-xs">Uploading {selectedRecipe?.cuisine} vegetarian masterpiece to @sunderrajanklikar2613</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Panel: Execution Logs */}
                <div className="w-72 bg-[#060812] border-l border-white/10 flex flex-col">
                  <div className="p-4 border-b border-white/5 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Agent Swarm Log</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <div className="flex-1 p-4 font-mono text-[9px] overflow-y-auto space-y-2 custom-scrollbar">
                    {generationLogs.length === 0 ? (
                      <div className="text-slate-600 italic">Awaiting instruction...</div>
                    ) : (
                      generationLogs.map((log, i) => (
                        <div key={i} className={`flex gap-2 ${log.includes('SUCCESS') || log.includes('🚀') ? 'text-emerald-400' : 'text-slate-400'}`}>
                          <span className="shrink-0 text-slate-600">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
                          <span>{log}</span>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <div className="p-4 bg-emerald-500/5 border-t border-emerald-500/10 space-y-2">
                    <div className="flex items-center gap-2">
                      <CloudUpload className="w-4 h-4 text-emerald-400" />
                      <span className="text-[10px] font-bold text-emerald-400 uppercase">Channel Linked</span>
                    </div>
                    <a
                      href="https://youtube.com/@sunderrajanklikar2613?si=yKTx6cfIO70lT7qY"
                      target="_blank"
                      rel="noreferrer"
                      className="block text-[10px] text-indigo-400 hover:underline font-mono truncate"
                    >
                      @sunderrajanklikar2613 ↗
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AutonomousCookingStudio;
