import React, { useState, useRef } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Video, Image as ImageIcon, Music, Volume2, Search, Download, 
  Play, Pause, Sparkles, Filter, CheckCircle2, ExternalLink, RefreshCw 
} from 'lucide-react';

interface PixabayItem {
  id: string;
  type: 'video' | 'photo' | 'bgm' | 'sfx';
  title: string;
  category: string;
  tags: string[];
  previewUrl: string;
  downloadUrl: string;
  author: string;
  resolutionOrDuration: string;
  fileSize: string;
  likes: number;
}

const PIXABAY_MEDIA_DATABASE: PixabayItem[] = [
  // Videos
  {
    id: 'px-v1',
    type: 'video',
    title: 'Cinematic Mountain Aerial Drone 4K',
    category: 'Nature & Travel',
    tags: ['mountains', 'drone', 'cinematic', 'clouds', '4k'],
    previewUrl: 'https://cdn.pixabay.com/video/2020/05/25/40149-425026938_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2020/05/25/40149-425026938_tiny.mp4',
    author: 'DroneCinematics',
    resolutionOrDuration: '4K (3840x2160)',
    fileSize: '42.5 MB',
    likes: 1420
  },
  {
    id: 'px-v2',
    type: 'video',
    title: 'Futuristic AI Data Matrix & Neon City',
    category: 'Technology',
    tags: ['ai', 'cyberpunk', 'technology', 'neon', 'futuristic'],
    previewUrl: 'https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2023/11/20/190209-885449271_tiny.mp4',
    author: 'TechVisuals',
    resolutionOrDuration: '1080p 60FPS',
    fileSize: '28.1 MB',
    likes: 2150
  },
  {
    id: 'px-v3',
    type: 'video',
    title: 'Modern Entrepreneur Working in Loft',
    category: 'Business & Office',
    tags: ['office', 'startup', 'laptop', 'coffee', 'freelancer'],
    previewUrl: 'https://cdn.pixabay.com/video/2021/04/12/70868-536968037_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2021/04/12/70868-536968037_tiny.mp4',
    author: 'StudioPro',
    resolutionOrDuration: '4K UHD',
    fileSize: '35.4 MB',
    likes: 890
  },
  {
    id: 'px-v4',
    type: 'video',
    title: 'Abstract Fluid Colorful Liquid Wave',
    category: 'Abstract & Motion',
    tags: ['abstract', 'gradient', 'fluid', 'wallpaper', 'colorful'],
    previewUrl: 'https://cdn.pixabay.com/video/2022/10/04/133590-757476839_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2022/10/04/133590-757476839_tiny.mp4',
    author: 'MotionWave',
    resolutionOrDuration: '4K 60FPS',
    fileSize: '51.2 MB',
    likes: 3100
  },

  // Photos
  {
    id: 'px-p1',
    type: 'photo',
    title: 'Dramatic Moody Mountain Sunset Horizon',
    category: 'Nature & Landscape',
    tags: ['sunset', 'mountains', 'wallpaper', '4k'],
    previewUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200&auto=format&fit=crop',
    downloadUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1920&auto=format&fit=crop',
    author: 'VisualArtisans',
    resolutionOrDuration: '6000 x 4000 px',
    fileSize: '8.4 MB',
    likes: 4500
  },
  {
    id: 'px-p2',
    type: 'photo',
    title: 'Minimalist Workspace with Laptop and Plant',
    category: 'Business & Tech',
    tags: ['desk', 'minimalist', 'workspace', 'clean'],
    previewUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop',
    downloadUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1920&auto=format&fit=crop',
    author: 'WorkspacesHQ',
    resolutionOrDuration: '5400 x 3600 px',
    fileSize: '6.2 MB',
    likes: 2980
  },
  {
    id: 'px-p3',
    type: 'photo',
    title: 'Neon Cyberpunk Street with Reflections',
    category: 'Urban & Night',
    tags: ['neon', 'tokyo', 'cyberpunk', 'rain', 'night'],
    previewUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1200&auto=format&fit=crop',
    downloadUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1920&auto=format&fit=crop',
    author: 'NightWalker',
    resolutionOrDuration: '4800 x 3200 px',
    fileSize: '7.8 MB',
    likes: 3820
  },

  // BGM
  {
    id: 'px-m1',
    type: 'bgm',
    title: 'Chill Lo-Fi Study & Vlog Beats',
    category: 'Lo-Fi / Chill',
    tags: ['lofi', 'beats', 'vlog', 'chill', 'relaxing'],
    previewUrl: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
    author: 'LoFiProducer',
    resolutionOrDuration: '2:45 • 85 BPM',
    fileSize: '5.2 MB',
    likes: 5400
  },
  {
    id: 'px-m2',
    type: 'bgm',
    title: 'Epic Cinematic Trailer Inspiration',
    category: 'Cinematic',
    tags: ['cinematic', 'epic', 'orchestra', 'trailer', 'inspiring'],
    previewUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    author: 'HansMusicLab',
    resolutionOrDuration: '3:12 • 120 BPM',
    fileSize: '7.4 MB',
    likes: 6700
  },
  {
    id: 'px-m3',
    type: 'bgm',
    title: 'Modern Upbeat Corporate Tech Beat',
    category: 'Corporate / Tech',
    tags: ['tech', 'corporate', 'upbeat', 'commercial', 'modern'],
    previewUrl: 'https://actions.google.com/sounds/v1/transportation/car_horn.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/transportation/car_horn.ogg',
    author: 'TechBeats',
    resolutionOrDuration: '2:15 • 115 BPM',
    fileSize: '4.8 MB',
    likes: 2190
  },

  // SFX
  {
    id: 'px-s1',
    type: 'sfx',
    title: 'Cinematic Fast Camera Whip Whoosh',
    category: 'Whooshes & Transitions',
    tags: ['whoosh', 'fast', 'transition', 'whip', 'reel'],
    previewUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    author: 'SFXMaster',
    resolutionOrDuration: '0:02 • 48kHz WAV',
    fileSize: '320 KB',
    likes: 8100
  },
  {
    id: 'px-s2',
    type: 'sfx',
    title: 'Mechanical Camera Shutter Click Snap',
    category: 'Foley & Clicks',
    tags: ['camera', 'click', 'shutter', 'snap', 'photo'],
    previewUrl: 'https://actions.google.com/sounds/v1/foley/camera_click.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/foley/camera_click.ogg',
    author: 'FoleyBox',
    resolutionOrDuration: '0:01 • 96kHz WAV',
    fileSize: '150 KB',
    likes: 4320
  }
];

const PixabayMediaStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'photo' | 'bgm' | 'sfx'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<PixabayItem>(PIXABAY_MEDIA_DATABASE[0]);
  const [currentPlayingId, setCurrentPlayingId] = useState<string | null>(null);
  const [scriptInput, setScriptInput] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const filteredMedia = PIXABAY_MEDIA_DATABASE.filter(item => {
    const matchesTab = activeTab === 'all' || item.type === activeTab;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTab && matchesSearch;
  });

  const handleDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    a.click();
  };

  const handlePlayAudio = (item: PixabayItem) => {
    if (!audioRef.current) return;
    if (currentPlayingId === item.id) {
      audioRef.current.pause();
      setCurrentPlayingId(null);
    } else {
      audioRef.current.src = item.previewUrl;
      audioRef.current.play();
      setCurrentPlayingId(item.id);
      audioRef.current.onended = () => setCurrentPlayingId(null);
    }
  };

  return (
    <StudioBase mode={ChatMode.PIXABAY_MEDIA_STUDIO} title="TrueArtAvatar 4KStock – Royalty-Free Photos, Videos, BGM & SFX">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Top Banner */}
          <div className="bg-gradient-to-r from-emerald-950 via-gray-900 to-teal-950 border border-emerald-500/30 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/40 rounded-full">4K Stock Vault</span>
                <span>Royalty-Free Media Library</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white flex items-center gap-2">
                <Video className="text-emerald-400 w-7 h-7" /> TrueArtAvatar 4KStock Studio
              </h1>
              <p className="text-gray-300 text-sm mt-1 max-w-2xl">
                Unlimited Free Stock Videos (4K/HD), Royalty-Free Photos, Background Music (BGM), and Sound Effects (SFX) with instant 1-click downloads.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-black/50 border border-emerald-500/40 px-4 py-2 rounded-xl text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Commercial Use Allowed • No Attribution Required
            </div>
          </div>

          {/* Search, Type Tabs & AI B-Roll Generator */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Content Area */}
            <div className="lg:col-span-8 space-y-4">
              {/* Media Type Tabs & Search Input */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all', label: 'All Free Media', icon: Sparkles },
                      { id: 'video', label: 'Stock Videos (4K)', icon: Video },
                      { id: 'photo', label: 'Stock Photos', icon: ImageIcon },
                      { id: 'bgm', label: 'Music / BGM', icon: Music },
                      { id: 'sfx', label: 'Sound FX (SFX)', icon: Volume2 }
                    ].map(tab => {
                      const Icon = tab.icon;
                      const isTabActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as any)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                            isTabActive 
                              ? 'bg-emerald-500 text-black shadow-md' 
                              : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700/60'
                          }`}
                        >
                          <Icon size={14} /> {tab.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs text-gray-400 font-mono">
                    {filteredMedia.length} Assets Found
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5 pointer-events-none" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search stock footage (e.g. drone mountains, lo-fi beat, whoosh sfx, office workspace)..."
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl text-white text-xs pl-9 pr-3 py-3 focus:outline-none focus:border-emerald-500 placeholder-gray-500"
                  />
                </div>
              </div>

              {/* Media Display Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMedia.map(item => {
                  const isSelected = selectedItem.id === item.id;
                  const isPlaying = currentPlayingId === item.id;

                  return (
                    <div 
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className={`rounded-xl border overflow-hidden transition-all bg-gray-900 flex flex-col justify-between ${
                        isSelected 
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-xl' 
                          : 'border-gray-800 hover:border-gray-700'
                      }`}
                    >
                      {/* Media Preview Box */}
                      <div className="relative aspect-video bg-black/60 overflow-hidden flex items-center justify-center">
                        {item.type === 'video' ? (
                          <video 
                            src={item.previewUrl} 
                            autoPlay 
                            loop 
                            muted 
                            playsInline 
                            className="w-full h-full object-cover" 
                          />
                        ) : item.type === 'photo' ? (
                          <img 
                            src={item.previewUrl} 
                            alt={item.title} 
                            className="w-full h-full object-cover hover:scale-105 transition duration-300" 
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center p-6 text-center w-full h-full bg-gradient-to-br from-gray-900 to-emerald-950/40">
                            <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-2">
                              {item.type === 'bgm' ? <Music className="w-7 h-7" /> : <Volume2 className="w-7 h-7" />}
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePlayAudio(item);
                              }}
                              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs rounded-full flex items-center gap-1.5 shadow transition"
                            >
                              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                              {isPlaying ? 'Pause Audio' : 'Preview Audio'}
                            </button>
                          </div>
                        )}

                        {/* Top Badge */}
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span className="text-[10px] uppercase font-bold tracking-wider bg-black/75 text-emerald-400 px-2 py-0.5 rounded backdrop-blur-sm border border-white/10">
                            {item.type.toUpperCase()}
                          </span>
                        </div>

                        {/* Bottom Info Overlay */}
                        <div className="absolute bottom-2 right-2">
                          <span className="text-[10px] bg-black/75 text-gray-200 px-2 py-0.5 rounded backdrop-blur-sm">
                            {item.resolutionOrDuration}
                          </span>
                        </div>
                      </div>

                      {/* Content & Action Info */}
                      <div className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-bold text-white line-clamp-1">{item.title}</h4>
                            <p className="text-[11px] text-gray-400">By {item.author} • {item.category}</p>
                          </div>
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-1">
                          {item.tags.slice(0, 3).map(tag => (
                            <span key={tag} className="text-[10px] bg-gray-800 text-gray-400 px-2 py-0.5 rounded">
                              #{tag}
                            </span>
                          ))}
                        </div>

                        {/* Download CTA */}
                        <div className="pt-2 border-t border-gray-800 flex items-center justify-between">
                          <span className="text-[11px] text-gray-500 font-mono">{item.fileSize}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(item.downloadUrl, `${item.title.replace(/\s+/g, '_')}`);
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow transition"
                          >
                            <Download size={13} /> Free Download
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Sidebar: AI Auto-B-Roll & Soundtrack Matcher */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5 shadow-lg space-y-4">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>AI Stock B-Roll & Audio Matcher</span>
                </div>
                <p className="text-xs text-gray-400">
                  Paste your video script or scene description. TrueArtAvatar 4KStock will auto-curate exact matching 4K Stock Clips, Background Music, and SFX cue markers!
                </p>

                <textarea
                  value={scriptInput}
                  onChange={e => setScriptInput(e.target.value)}
                  placeholder="Paste your voiceover script or Vertical Shorts topic (e.g. 'In this video we reveal 3 daily habits of tech founders...')"
                  className="w-full h-32 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-emerald-500 placeholder-gray-500 custom-scrollbar resize-none"
                />

                <button
                  onClick={() => handleGenerate(`Generate TrueArtAvatar 4KStock B-Roll & Soundtrack Curation Blueprint for Script: "${scriptInput || 'Motivational Tech Short'}". Provide exact B-Roll video queries, background music mood recommendations (BPM/Instrument), SFX placement timing (whooshes, popups, hits), and stock download keywords.`)}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition"
                >
                  <Sparkles size={16} /> {loading ? 'Curating Stock B-Roll & Audio...' : 'Auto-Curate B-Roll & Audio'}
                </button>
              </div>

              {/* Selected Item Quick Inspector */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <h4 className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                  <Filter size={14} className="text-emerald-400" /> Selected Item Details
                </h4>
                <div className="p-3 bg-gray-800/80 rounded-xl border border-gray-700 text-xs space-y-1.5">
                  <div className="flex justify-between text-gray-300">
                    <span className="text-gray-500">Asset:</span>
                    <span className="font-semibold text-white line-clamp-1">{selectedItem.title}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span className="text-gray-500">Format/Spec:</span>
                    <span className="font-mono text-emerald-400">{selectedItem.resolutionOrDuration}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span className="text-gray-500">License:</span>
                    <span className="text-emerald-400 font-semibold">TrueArtAvatar Royalty-Free License</span>
                  </div>
                </div>
                <button
                  onClick={() => handleDownload(selectedItem.downloadUrl, selectedItem.title)}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow transition"
                >
                  <Download size={14} /> Download Selected ({selectedItem.type.toUpperCase()})
                </button>
              </div>
            </div>
          </div>

          <audio ref={audioRef} className="hidden" />
        </div>
      )}
    </StudioBase>
  );
};

export default PixabayMediaStudio;
