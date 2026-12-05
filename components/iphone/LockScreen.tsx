import React from 'react';
import {
  Lock,
  Unlock,
  Flashlight,
  Camera,
  Sun,
  Flame,
  Battery,
  Sparkles,
  ChevronUp
} from 'lucide-react';
import { IPhoneNotification } from './types';

interface LockScreenProps {
  onUnlock: () => void;
  onLaunchCamera: () => void;
  flashlightOn: boolean;
  onToggleFlashlight: () => void;
  notifications: IPhoneNotification[];
  isAlwaysOnDisplay?: boolean;
}

export const LockScreen: React.FC<LockScreenProps> = ({
  onUnlock,
  onLaunchCamera,
  flashlightOn,
  onToggleFlashlight,
  notifications,
  isAlwaysOnDisplay
}) => {
  const currentTime = new Date();
  const timeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateString = currentTime.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <div
      onClick={onUnlock}
      className={`absolute inset-0 z-40 flex flex-col justify-between p-6 select-none cursor-pointer transition-all duration-500 ${
        isAlwaysOnDisplay
          ? 'bg-black/95 text-white/50 brightness-50'
          : 'bg-gradient-to-b from-black/40 via-transparent to-black/80 text-white'
      }`}
    >
      {/* Top Lock Icon */}
      <div className="flex justify-center pt-6">
        <Lock className="w-4 h-4 text-white/80" />
      </div>

      {/* Hero Time & Date with TrueArtOS 18 Bold Typography & Widgets */}
      <div className="text-center space-y-1 my-auto">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-200">
          {dateString}
        </div>
        <div className="text-7xl font-extrabold tracking-tighter font-sans drop-shadow-2xl text-white">
          {timeString}
        </div>

        {/* Lock Screen Interactive Widget Bar */}
        <div className="flex items-center justify-center gap-3 pt-2">
          {/* Weather Widget */}
          <div className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center gap-1.5 text-xs">
            <Sun className="w-3.5 h-3.5 text-amber-300" />
            <span>74° Sunny</span>
          </div>
          {/* Activity Move Widget */}
          <div className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center gap-1.5 text-xs">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span>620 kcal</span>
          </div>
          {/* Battery Widget */}
          <div className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center gap-1.5 text-xs">
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
            <span>98%</span>
          </div>
        </div>
      </div>

      {/* Notifications Stack */}
      {notifications.length > 0 && !isAlwaysOnDisplay && (
        <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar my-2">
          {notifications.map(n => (
            <div
              key={n.id}
              onClick={e => {
                e.stopPropagation();
                onUnlock();
              }}
              className="p-3 bg-black/60 backdrop-blur-xl rounded-2xl border border-white/15 text-xs space-y-1 shadow-xl hover:scale-102 transition"
            >
              <div className="flex items-center justify-between text-slate-400 text-[10px]">
                <span className="font-bold text-white flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${n.iconBg}`} />
                  {n.title}
                </span>
                <span>{n.time}</span>
              </div>
              <p className="text-slate-200 text-[11px] leading-tight">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Bottom Torch & Camera Quick Launcher */}
      <div className="flex items-center justify-between px-4 pb-2">
        <button
          onClick={e => {
            e.stopPropagation();
            onToggleFlashlight();
          }}
          className={`w-12 h-12 rounded-full backdrop-blur-xl flex items-center justify-center transition active:scale-90 shadow-2xl border border-white/20 ${
            flashlightOn ? 'bg-white text-black' : 'bg-black/50 text-white'
          }`}
        >
          <Flashlight className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-[10px] text-white/70 font-semibold animate-pulse">
          <ChevronUp className="w-4 h-4" />
          <span>Swipe up to open</span>
        </div>

        <button
          onClick={e => {
            e.stopPropagation();
            onLaunchCamera();
          }}
          className="w-12 h-12 rounded-full bg-black/50 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white active:scale-90 transition shadow-2xl"
        >
          <Camera className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
