import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  Share2,
  Heart,
  ListMusic,
  Radio,
  Sparkles,
  Search
} from 'lucide-react';
import { IPhoneTrack } from '../types';

interface MusicAppProps {
  playlist: IPhoneTrack[];
  currentTrackIndex: number;
  isPlayingMusic: boolean;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
}

export const MusicApp: React.FC<MusicAppProps> = ({
  playlist,
  currentTrackIndex,
  isPlayingMusic,
  onTogglePlay,
  onNextTrack,
  onPrevTrack
}) => {
  const [showLyrics, setShowLyrics] = useState(false);
  const [trackProgress, setTrackProgress] = useState(38);
  const [isLiked, setIsLiked] = useState(true);

  const track = playlist[currentTrackIndex] || playlist[0];

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-rose-950 via-slate-950 to-black p-5 justify-between select-none overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between text-xs text-white/70">
        <span className="font-bold uppercase tracking-wider text-[10px] text-rose-300">
          TrueArt Music • Spatial Audio
        </span>
        <button
          onClick={() => setShowLyrics(l => !l)}
          className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
            showLyrics ? 'bg-white text-black border-white' : 'bg-white/10 text-white border-white/20'
          }`}
        >
          Lyrics
        </button>
      </div>

      {/* Main Cover Artwork / Lyrics Switcher */}
      {!showLyrics ? (
        <div className="flex flex-col items-center my-auto space-y-4">
          <div className="relative group">
            <img
              src={track.cover}
              alt="Album Artwork"
              className="w-60 h-60 rounded-3xl object-cover shadow-[0_25px_60px_rgba(244,63,94,0.35)] border border-white/15 transition duration-500 group-hover:scale-102"
            />
            <div className="absolute top-3 left-3 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-md text-[9px] font-bold text-white border border-white/10">
              Dolby Atmos
            </div>
          </div>

          <div className="text-center w-full px-4">
            <div className="flex items-center justify-between">
              <div className="text-left">
                <h3 className="text-lg font-black text-white truncate max-w-[200px]">{track.title}</h3>
                <p className="text-xs text-rose-400 font-bold mt-0.5">{track.artist}</p>
                <p className="text-[10px] text-slate-400">{track.album}</p>
              </div>
              <button
                onClick={() => setIsLiked(l => !l)}
                className={`p-2 rounded-full transition ${isLiked ? 'text-rose-500 fill-rose-500' : 'text-slate-400'}`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="my-auto space-y-3 p-4 bg-black/50 backdrop-blur-xl rounded-3xl border border-white/10 max-h-72 overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Time-Synced Lyrics
            </span>
            <span className="text-[10px] text-slate-400">TrueArt Music Sing</span>
          </div>
          {track.lyrics.map((line, idx) => (
            <p
              key={idx}
              className={`text-sm font-bold transition-all duration-300 ${
                idx === 1 ? 'text-white text-base scale-102 font-black' : 'text-white/35 hover:text-white/70 cursor-pointer'
              }`}
            >
              {line}
            </p>
          ))}
        </div>
      )}

      {/* Scrubber & Controls */}
      <div className="space-y-4">
        {/* Track Progress Bar */}
        <div className="space-y-1">
          <input
            type="range"
            min="0"
            max="100"
            value={trackProgress}
            onChange={e => setTrackProgress(parseInt(e.target.value))}
            className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-rose-500"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>1:42</span>
            <span>{track.duration}</span>
          </div>
        </div>

        {/* Media Playback Action Buttons */}
        <div className="flex items-center justify-between px-6">
          <button onClick={onPrevTrack} className="text-white/80 hover:text-white active:scale-95 transition">
            <SkipBack className="w-7 h-7 fill-current" />
          </button>
          <button
            onClick={onTogglePlay}
            className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center shadow-xl active:scale-90 transition hover:scale-105"
          >
            {isPlayingMusic ? <Pause className="w-7 h-7 fill-black" /> : <Play className="w-7 h-7 fill-black" />}
          </button>
          <button onClick={onNextTrack} className="text-white/80 hover:text-white active:scale-95 transition">
            <SkipForward className="w-7 h-7 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
};
