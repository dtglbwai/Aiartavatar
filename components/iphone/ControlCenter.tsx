import React from 'react';
import {
  Wifi,
  Bluetooth,
  Radio,
  Sun,
  Volume2,
  Flashlight,
  Calculator,
  Camera,
  Moon,
  Play,
  Pause,
  SkipForward,
  X,
  Sparkles,
  Sliders
} from 'lucide-react';
import { IPhoneTrack } from './types';

interface ControlCenterProps {
  onClose: () => void;
  airplaneMode: boolean;
  setAirplaneMode: React.Dispatch<React.SetStateAction<boolean>>;
  cellularEnabled: boolean;
  setCellularEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  wifiEnabled: boolean;
  setWifiEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  bluetoothEnabled: boolean;
  setBluetoothEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  screenBrightness: number;
  setScreenBrightness: React.Dispatch<React.SetStateAction<number>>;
  volumeLevel: number;
  setVolumeLevel: React.Dispatch<React.SetStateAction<number>>;
  flashlightOn: boolean;
  setFlashlightOn: React.Dispatch<React.SetStateAction<boolean>>;
  darkMode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
  currentTrack: IPhoneTrack;
  isPlayingMusic: boolean;
  onTogglePlayMusic: () => void;
  onNextTrack: () => void;
  onLaunchApp: (appId: any) => void;
}

export const ControlCenter: React.FC<ControlCenterProps> = ({
  onClose,
  airplaneMode,
  setAirplaneMode,
  cellularEnabled,
  setCellularEnabled,
  wifiEnabled,
  setWifiEnabled,
  bluetoothEnabled,
  setBluetoothEnabled,
  screenBrightness,
  setScreenBrightness,
  volumeLevel,
  setVolumeLevel,
  flashlightOn,
  setFlashlightOn,
  darkMode,
  setDarkMode,
  currentTrack,
  isPlayingMusic,
  onTogglePlayMusic,
  onNextTrack,
  onLaunchApp
}) => {
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-3xl p-5 z-50 flex flex-col justify-between overflow-y-auto custom-scrollbar select-none animate-in fade-in zoom-in-95 duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between text-xs text-slate-300 font-bold pb-2">
        <span className="text-white">Control Center • TrueArtOS 18</span>
        <button onClick={onClose} className="p-1 rounded-full bg-white/20 hover:bg-white/30 text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Modular Pods Grid */}
      <div className="grid grid-cols-2 gap-3 my-auto">
        {/* Connectivity Pod (2x2) */}
        <div className="bg-[#1c1c1e]/90 p-3 rounded-3xl border border-white/10 grid grid-cols-2 gap-2 shadow-xl">
          <button
            onClick={() => setAirplaneMode(a => !a)}
            className={`p-2.5 rounded-2xl flex items-center justify-center transition ${
              airplaneMode ? 'bg-orange-500 text-white' : 'bg-white/10 text-slate-300'
            }`}
          >
            <Radio className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCellularEnabled(c => !c)}
            className={`p-2.5 rounded-2xl flex items-center justify-center transition ${
              cellularEnabled ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-300'
            }`}
          >
            <span className="text-[10px] font-black">5G</span>
          </button>
          <button
            onClick={() => setWifiEnabled(w => !w)}
            className={`p-2.5 rounded-2xl flex items-center justify-center transition ${
              wifiEnabled ? 'bg-blue-500 text-white' : 'bg-white/10 text-slate-300'
            }`}
          >
            <Wifi className="w-4 h-4" />
          </button>
          <button
            onClick={() => setBluetoothEnabled(b => !b)}
            className={`p-2.5 rounded-2xl flex items-center justify-center transition ${
              bluetoothEnabled ? 'bg-blue-500 text-white' : 'bg-white/10 text-slate-300'
            }`}
          >
            <Bluetooth className="w-4 h-4" />
          </button>
        </div>

        {/* Media Playback Pod */}
        <div className="bg-[#1c1c1e]/90 p-3.5 rounded-3xl border border-white/10 flex flex-col justify-between shadow-xl">
          <div>
            <div className="text-[10px] font-black text-rose-400 truncate">{currentTrack.title}</div>
            <div className="text-[9px] text-slate-400 truncate">{currentTrack.artist}</div>
          </div>
          <div className="flex items-center justify-between pt-2">
            <button onClick={onTogglePlayMusic} className="p-1.5 text-white bg-white/10 rounded-full">
              {isPlayingMusic ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
            </button>
            <button onClick={onNextTrack} className="p-1.5 text-white bg-white/10 rounded-full">
              <SkipForward className="w-4 h-4 fill-white" />
            </button>
          </div>
        </div>

        {/* Brightness Slider */}
        <div className="bg-[#1c1c1e]/90 p-3 rounded-3xl border border-white/10 flex flex-col items-center justify-between h-36 shadow-xl">
          <Sun className="w-4 h-4 text-amber-300" />
          <div className="w-full flex-1 my-2 flex items-center justify-center">
            <input
              type="range"
              min="10"
              max="100"
              value={screenBrightness}
              onChange={e => setScreenBrightness(parseInt(e.target.value))}
              className="w-20 -rotate-90 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
            />
          </div>
          <span className="text-[10px] font-bold text-slate-300">{screenBrightness}%</span>
        </div>

        {/* Volume Slider */}
        <div className="bg-[#1c1c1e]/90 p-3 rounded-3xl border border-white/10 flex flex-col items-center justify-between h-36 shadow-xl">
          <Volume2 className="w-4 h-4 text-white" />
          <div className="w-full flex-1 my-2 flex items-center justify-center">
            <input
              type="range"
              min="0"
              max="100"
              value={volumeLevel}
              onChange={e => setVolumeLevel(parseInt(e.target.value))}
              className="w-20 -rotate-90 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
            />
          </div>
          <span className="text-[10px] font-bold text-slate-300">{volumeLevel}%</span>
        </div>
      </div>

      {/* Quick Action Buttons Row */}
      <div className="grid grid-cols-4 gap-2 pt-2">
        <button
          onClick={() => setFlashlightOn(f => !f)}
          className={`p-3 rounded-2xl flex items-center justify-center transition shadow-lg ${
            flashlightOn ? 'bg-white text-black' : 'bg-[#1c1c1e] text-white'
          }`}
        >
          <Flashlight className="w-4 h-4" />
        </button>
        <button
          onClick={() => onLaunchApp('calculator')}
          className="p-3 rounded-2xl bg-[#1c1c1e] text-white flex items-center justify-center shadow-lg hover:bg-white/20"
        >
          <Calculator className="w-4 h-4" />
        </button>
        <button
          onClick={() => onLaunchApp('camera')}
          className="p-3 rounded-2xl bg-[#1c1c1e] text-white flex items-center justify-center shadow-lg hover:bg-white/20"
        >
          <Camera className="w-4 h-4" />
        </button>
        <button
          onClick={() => setDarkMode(d => !d)}
          className={`p-3 rounded-2xl flex items-center justify-center transition shadow-lg ${
            darkMode ? 'bg-indigo-600 text-white' : 'bg-[#1c1c1e] text-white'
          }`}
        >
          <Moon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
