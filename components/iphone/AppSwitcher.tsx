import React from 'react';
import { X, Smartphone, Trash2 } from 'lucide-react';
import { IPhoneAppId } from './types';

interface AppSwitcherProps {
  openApps: IPhoneAppId[];
  onSelectApp: (appId: IPhoneAppId) => void;
  onCloseApp: (appId: IPhoneAppId) => void;
  onDismiss: () => void;
}

export const AppSwitcher: React.FC<AppSwitcherProps> = ({
  openApps,
  onSelectApp,
  onCloseApp,
  onDismiss
}) => {
  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-2xl p-6 z-50 flex flex-col justify-between select-none animate-in fade-in zoom-in-95 duration-200">
      <div className="text-center text-xs font-bold text-white/80 pt-2">
        Swipe up to kill process • Tap card to switch
      </div>

      {/* Multitasking Horizontal Cards Carousel */}
      <div className="flex gap-4 overflow-x-auto py-8 custom-scrollbar my-auto">
        {openApps.map(appId => (
          <div
            key={appId}
            onClick={() => onSelectApp(appId)}
            className="w-48 h-76 rounded-3xl bg-slate-900 border-2 border-white/20 p-4 shrink-0 flex flex-col justify-between cursor-pointer hover:scale-105 transition shadow-2xl relative group"
          >
            <div className="flex items-center justify-between">
              <span className="font-black text-xs capitalize text-white">{appId}</span>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono">
                Suspended
              </span>
            </div>

            <div className="text-center space-y-1">
              <Smartphone className="w-8 h-8 text-slate-500 mx-auto" />
              <div className="text-[10px] text-slate-400">Live Snapshot in RAM</div>
            </div>

            <button
              onClick={e => {
                e.stopPropagation();
                onCloseApp(appId);
              }}
              className="self-center px-3 py-1.5 rounded-full bg-rose-600/30 text-rose-300 border border-rose-500/40 text-[10px] font-bold hover:bg-rose-600 hover:text-white transition flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>Kill App</span>
            </button>
          </div>
        ))}
      </div>

      <div className="text-center pb-2">
        <button
          onClick={onDismiss}
          className="px-5 py-2 bg-white/20 hover:bg-white/30 rounded-full text-xs font-bold text-white transition"
        >
          Dismiss App Switcher
        </button>
      </div>
    </div>
  );
};
