import React, { useState, useRef } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Video, Music, Volume2, Download, Play, Pause, 
  Search, Sparkles, Layers, ShieldCheck, ExternalLink, Filter 
} from 'lucide-react';

interface MixkitItem {
  id: string;
  type: 'video' | 'music' | 'sfx' | 'template';
  title: string;
  category: string;
  durationOrRes: string;
  previewUrl: string;
  downloadUrl: string;
  tags: string[];
}

const MIXKIT_ITEMS: MixkitItem[] = [
  {
    id: 'mk-v1',
    type: 'video',
    title: 'Sweeping Alpine Glacier Aerial 4K',
    category: 'Nature & Landscape',
    durationOrRes: '4K ProRes • 0:18',
    previewUrl: 'https://cdn.pixabay.com/video/2020/05/25/40149-425026938_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2020/05/25/40149-425026938_tiny.mp4',
    tags: ['glacier', 'mountains', 'drone', '4k', 'aerial']
  },
  {
    id: 'mk-v2',
    type: 'video',
    title: 'Cyberpunk Neon Hologram Tunnel',
    category: 'Technology & Motion',
    durationOrRes: '1080p 60FPS • 0:12',
    previewUrl: 'https://cdn.pixabay.com/video/2022/10/04/133590-757476839_tiny.mp4',
    downloadUrl: 'https://cdn.pixabay.com/video/2022/10/04/133590-757476839_tiny.mp4',
    tags: ['tunnel', 'neon', 'cyberpunk', 'loop', 'vfx']
  },
  {
    id: 'mk-m1',
    type: 'music',
    title: 'Deep Focus Chill Lo-Fi Study',
    category: 'Lo-Fi & Ambient',
    durationOrRes: '2:34 • 80 BPM',
    previewUrl: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
    tags: ['chill', 'lofi', 'beats', 'study', 'relax']
  },
  {
    id: 'mk-m2',
    type: 'music',
    title: 'Cinematic Orchestral Trailer Impact',
    category: 'Epic Trailer',
    durationOrRes: '3:05 • 128 BPM',
    previewUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    tags: ['cinematic', 'trailer', 'orchestra', 'epic', 'action']
  },
  {
    id: 'mk-s1',
    type: 'sfx',
    title: 'Cinematic Fast Air Whoosh Transition',
    category: 'Whooshes',
    durationOrRes: '0:02 • 24-bit WAV',
    previewUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg',
    tags: ['whoosh', 'transition', 'whip', 'fast']
  },
  {
    id: 'mk-s2',
    type: 'sfx',
    title: 'Mechanical Camera Shutter Click',
    category: 'Foley & UI',
    durationOrRes: '0:01 • 96kHz WAV',
    previewUrl: 'https://actions.google.com/sounds/v1/foley/camera_click.ogg',
    downloadUrl: 'https://actions.google.com/sounds/v1/foley/camera_click.ogg',
    tags: ['camera', 'click', 'shutter', 'snap']
  }
];

const MixkitStudio: React.FC = () => {
  const [activeType, setActiveType] = useState<'all' | 'video' | 'music' | 'sfx'>('all');
  const [search, setSearch] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const filteredItems = MIXKIT_ITEMS.filter(item => {
    const matchesType = activeType === 'all' || item.type === activeType;
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
                          item.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const handleDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    a.click();
  };

  const toggleAudio = (item: MixkitItem) => {
    if (!audioRef.current) return;
    if (playingId === item.id) {
      audioRef.current.pause();
      setPlayingId(null);
    } else {
      audioRef.current.src = item.previewUrl;
      audioRef.current.play();
      setPlayingId(item.id);
      audioRef.current.onended = () => setPlayingId(null);
    }
  };

  return (
    <StudioBase mode={ChatMode.MIXKIT_STUDIO} title="Mixkit Assets – Free Video Clips, Stock Music & Sound Effects">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-emerald-950 border border-teal-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-teal-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-teal-500/20 border border-teal-500/40 rounded-full">Royalty-Free Vault</span>
                <span>Commercial Video Assets</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Video className="text-teal-400 w-6 h-6" /> Mixkit Creative Asset Studio
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">
                High-quality 4K stock video footage, royalty-free audio tracks, SFX packs, and Premiere Pro video templates.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-black/40 border border-teal-500/30 px-3 py-1.5 rounded-xl text-xs text-teal-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Free For Commercial Projects
            </div>
          </div>

          {/* Filter Bar & Search */}
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All Free Assets', icon: Sparkles },
                  { id: 'video', label: 'Stock Footage', icon: Video },
                  { id: 'music', label: 'Music Tracks', icon: Music },
                  { id: 'sfx', label: 'Sound Effects', icon: Volume2 }
                ].map(t => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveType(t.id as any)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        activeType === t.id ? 'bg-teal-500 text-black font-bold' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      <Icon size={13} /> {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search assets (e.g. drone, lofi, whoosh)..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl text-white text-xs pl-9 pr-3 py-2 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>
          </div>

          {/* Asset Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map(item => {
              const isPlaying = playingId === item.id;
              return (
                <div key={item.id} className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-lg flex flex-col justify-between">
                  {/* Media Top */}
                  <div className="relative aspect-video bg-black/80 flex items-center justify-center overflow-hidden">
                    {item.type === 'video' ? (
                      <video src={item.previewUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-6 text-center w-full h-full bg-gradient-to-br from-gray-900 to-teal-950/40">
                        <div className="w-12 h-12 rounded-full bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400 mb-2">
                          {item.type === 'music' ? <Music size={20} /> : <Volume2 size={20} />}
                        </div>
                        <button
                          onClick={() => toggleAudio(item)}
                          className="px-4 py-1.5 bg-teal-500 hover:bg-teal-400 text-black font-bold text-xs rounded-full flex items-center gap-1.5 shadow transition"
                        >
                          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                          {isPlaying ? 'Pause' : 'Preview'}
                        </button>
                      </div>
                    )}
                    <span className="absolute top-2 left-2 text-[9px] uppercase font-bold bg-black/75 text-teal-300 px-2 py-0.5 rounded backdrop-blur-sm border border-white/10">
                      {item.type}
                    </span>
                    <span className="absolute bottom-2 right-2 text-[10px] bg-black/75 text-gray-300 px-2 py-0.5 rounded backdrop-blur-sm">
                      {item.durationOrRes}
                    </span>
                  </div>

                  {/* Media Info */}
                  <div className="p-4 space-y-2">
                    <div>
                      <h4 className="text-xs font-bold text-white line-clamp-1">{item.title}</h4>
                      <p className="text-[11px] text-gray-400">{item.category}</p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {item.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[9px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-gray-800 flex justify-end">
                      <button
                        onClick={() => handleDownload(item.downloadUrl, item.title)}
                        className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 transition"
                      >
                        <Download size={13} /> Free Download
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <audio ref={audioRef} className="hidden" />
        </div>
      )}
    </StudioBase>
  );
};

export default MixkitStudio;
