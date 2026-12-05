import React from 'react';
import {
  Play,
  Pause,
  Phone,
  PhoneOff,
  Timer as TimerIcon,
  Mic,
  Radio,
  Sparkles,
  Volume2
} from 'lucide-react';
import { DynamicIslandActivity, IPhoneTrack } from './types';

interface DynamicIslandProps {
  activity: DynamicIslandActivity;
  isExpanded: boolean;
  onToggleExpand: () => void;
  currentTrack?: IPhoneTrack;
  isPlayingMusic?: boolean;
  onTogglePlayMusic?: () => void;
  activeCall?: { name: string; number: string; duration: number } | null;
  onEndCall?: () => void;
  siriGlow?: boolean;
}

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  activity,
  isExpanded,
  onToggleExpand,
  currentTrack,
  isPlayingMusic,
  onTogglePlayMusic,
  activeCall,
  onEndCall,
  siriGlow
}) => {
  return (
    <div
      onClick={onToggleExpand}
      className={`mx-auto bg-black text-white cursor-pointer select-none transition-all duration-300 ease-out z-50 flex items-center justify-between shadow-2xl relative border ${
        siriGlow ? 'border-indigo-400 shadow-[0_0_25px_rgba(99,102,241,0.8)]' : 'border-black/50'
      } ${
        isExpanded
          ? 'w-[92%] min-h-[90px] rounded-4xl p-3.5 mt-2.5'
          : activity === 'music' || activity === 'call' || activity === 'timer'
          ? 'w-48 h-8 rounded-full px-3 mt-2'
          : 'w-28 h-7 rounded-full px-2 mt-2'
      }`}
    >
      {/* Siri Glowing Border Animation when active */}
      {siriGlow && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 opacity-30 animate-pulse pointer-events-none" />
      )}

      {/* 1. EXPANDED VIEW */}
      {isExpanded ? (
        <div className="w-full flex flex-col justify-between space-y-2">
          {activeCall ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center font-bold text-sm">
                  {activeCall.name[0]}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">{activeCall.name}</div>
                  <div className="text-[10px] text-emerald-400 font-mono">
                    {Math.floor(activeCall.duration / 60)}:{(activeCall.duration % 60).toString().padStart(2, '0')}
                  </div>
                </div>
              </div>

              <button
                onClick={e => {
                  e.stopPropagation();
                  onEndCall?.();
                }}
                className="p-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-lg"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
            </div>
          ) : currentTrack ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={currentTrack.cover}
                    alt="Track thumbnail"
                    className="w-11 h-11 rounded-xl object-cover shadow-md"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate max-w-[150px]">{currentTrack.title}</div>
                    <div className="text-[10px] text-rose-400 truncate">{currentTrack.artist}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onTogglePlayMusic?.();
                    }}
                    className="p-2 rounded-full bg-white text-black hover:bg-slate-200"
                  >
                    {isPlayingMusic ? <Pause className="w-3.5 h-3.5 fill-black" /> : <Play className="w-3.5 h-3.5 fill-black" />}
                  </button>
                </div>
              </div>

              {/* Progress bar line */}
              <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden">
                <div className="bg-rose-500 h-full w-2/5" />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                <Sparkles className="w-4 h-4" /> TrueArtAvatar Intelligence
              </span>
              <span className="text-[10px] text-slate-400">Ready</span>
            </div>
          )}
        </div>
      ) : (
        // 2. COLLAPSED PILL VIEW
        <>
          {activeCall ? (
            <div className="flex items-center justify-between w-full text-emerald-400 text-[10px] font-bold font-mono">
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-emerald-400 fill-emerald-400 animate-pulse" />
                <span>Call</span>
              </span>
              <span>{Math.floor(activeCall.duration / 60)}:{(activeCall.duration % 60).toString().padStart(2, '0')}</span>
            </div>
          ) : activity === 'music' && currentTrack ? (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-1.5 min-w-0">
                <img src={currentTrack.cover} alt="album" className="w-4 h-4 rounded-full object-cover animate-spin-slow" />
                <span className="text-[9px] font-bold text-white truncate max-w-[80px]">{currentTrack.title}</span>
              </div>
              <div className="flex items-end gap-0.5 h-3">
                <span className="w-0.5 bg-rose-400 h-2 animate-pulse" />
                <span className="w-0.5 bg-rose-400 h-3 animate-pulse delay-75" />
                <span className="w-0.5 bg-rose-400 h-1 animate-pulse delay-150" />
              </div>
            </div>
          ) : activity === 'timer' ? (
            <div className="flex items-center justify-between w-full text-amber-400 text-[10px] font-bold font-mono">
              <TimerIcon className="w-3 h-3 text-amber-400" />
              <span>04:52</span>
            </div>
          ) : siriGlow ? (
            <div className="flex items-center justify-center w-full gap-1 text-[10px] font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-300">
              <Sparkles className="w-3 h-3 text-pink-400" /> TrueArt Assist
            </div>
          ) : (
            <div className="w-full flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-white/10" />
            </div>
          )}
        </>
      )}
    </div>
  );
};
