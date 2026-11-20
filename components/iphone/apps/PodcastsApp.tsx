import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  Radio,
  Bookmark
} from 'lucide-react';

export const PodcastsApp: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.25 | 1.5 | 2>(1);

  const shows = [
    {
      title: 'The Talk Show with John Gruber',
      episode: 'Episode 412: Titanium & Apple Intelligence',
      host: 'John Gruber & Craig Federighi',
      cover: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&auto=format&fit=crop&q=80',
      duration: '1h 48m'
    },
    {
      title: 'Waveform: The MKBHD Podcast',
      episode: 'iPhone 16 Pro Deep Dive & Camera Control',
      host: 'Marques Brownlee & Andrew Manganelli',
      cover: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80',
      duration: '58m'
    },
    {
      title: 'Accidental Tech Podcast',
      episode: '602: A18 Pro 3nm Transistor Density',
      host: 'Marco Arment, Casey Liss, John Siracusa',
      cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
      duration: '2h 15m'
    }
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#1c1c1e] text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <h2 className="text-xl font-black text-purple-400">Apple Podcasts</h2>
        <button
          onClick={() => {
            const speeds: Array<1 | 1.25 | 1.5 | 2> = [1, 1.25, 1.5, 2];
            const next = speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length];
            setPlaybackSpeed(next);
          }}
          className="px-2 py-0.5 rounded-md bg-white/10 text-white font-mono text-xs font-bold"
        >
          {playbackSpeed}x Speed
        </button>
      </div>

      {/* Up Next Featured Show */}
      <div className="my-2 p-4 bg-gradient-to-b from-purple-950/60 to-slate-900 rounded-3xl border border-white/15 space-y-3">
        <div className="flex gap-3">
          <img
            src={shows[0].cover}
            alt="Podcast Cover"
            className="w-20 h-20 rounded-2xl object-cover shadow-lg border border-white/20"
          />
          <div className="flex-1 min-w-0">
            <span className="text-[9px] font-bold text-purple-400 uppercase tracking-wider">LATEST EPISODE</span>
            <h3 className="text-xs font-black text-white truncate">{shows[0].title}</h3>
            <p className="text-[11px] text-slate-300 line-clamp-2 mt-0.5">{shows[0].episode}</p>
          </div>
        </div>

        {/* Player Controls */}
        <div className="flex items-center justify-between pt-1">
          <button className="text-slate-400 hover:text-white"><RotateCcw className="w-5 h-5" /></button>
          <button
            onClick={() => setIsPlaying(p => !p)}
            className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-lg active:scale-95 transition"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
          </button>
          <button className="text-slate-400 hover:text-white"><RotateCw className="w-5 h-5" /></button>
        </div>
      </div>

      {/* Recommended Shows List */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-400">YOU MIGHT LIKE</div>
        <div className="space-y-2">
          {shows.slice(1).map(s => (
            <div key={s.title} className="p-2.5 bg-black/40 rounded-2xl border border-white/5 flex items-center gap-3">
              <img src={s.cover} alt={s.title} className="w-12 h-12 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-white truncate">{s.title}</div>
                <div className="text-[10px] text-slate-400 truncate">{s.episode}</div>
              </div>
              <button className="p-2 rounded-full bg-white/10 text-white">
                <Play className="w-3.5 h-3.5 fill-white" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
