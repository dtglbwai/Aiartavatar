import React, { useState } from 'react';
import {
  Wifi,
  Bluetooth,
  Radio,
  Moon,
  Battery,
  Sliders,
  Sparkles,
  Smartphone,
  Shield,
  Palette,
  Volume2,
  ChevronRight,
  User,
  Info
} from 'lucide-react';
import { IPhoneTitaniumFinish } from '../types';
import { WALLPAPERS } from '../data';

interface SettingsAppProps {
  wifiEnabled: boolean;
  setWifiEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  bluetoothEnabled: boolean;
  setBluetoothEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  cellularEnabled: boolean;
  setCellularEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  airplaneMode: boolean;
  setAirplaneMode: React.Dispatch<React.SetStateAction<boolean>>;
  darkMode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
  batteryPercentage: number;
  lowPowerMode: boolean;
  setLowPowerMode: React.Dispatch<React.SetStateAction<boolean>>;
  actionButtonAssignment: string;
  setActionButtonAssignment: React.Dispatch<React.SetStateAction<string>>;
  selectedWallpaper: string;
  setSelectedWallpaper: React.Dispatch<React.SetStateAction<string>>;
  titaniumFinish: IPhoneTitaniumFinish;
  setTitaniumFinish: React.Dispatch<React.SetStateAction<IPhoneTitaniumFinish>>;
}

export const SettingsApp: React.FC<SettingsAppProps> = ({
  wifiEnabled,
  setWifiEnabled,
  bluetoothEnabled,
  setBluetoothEnabled,
  cellularEnabled,
  setCellularEnabled,
  airplaneMode,
  setAirplaneMode,
  darkMode,
  setDarkMode,
  batteryPercentage,
  lowPowerMode,
  setLowPowerMode,
  actionButtonAssignment,
  setActionButtonAssignment,
  selectedWallpaper,
  setSelectedWallpaper,
  titaniumFinish,
  setTitaniumFinish
}) => {
  const [activeSubMenu, setActiveSubMenu] = useState<string | null>(null);

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      <div className="space-y-4">
        {/* Title */}
        <h2 className="text-xl font-black text-white">Settings</h2>

        {/* TrueArt ID Profile Card */}
        <div className="p-3 bg-[#1c1c1e] rounded-2xl flex items-center justify-between border border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-sm">
              AM
            </div>
            <div>
              <div className="font-black text-xs text-white">Aarav Mehta</div>
              <div className="text-[10px] text-slate-400">TrueArt Account, CloudSync+, Media & Purchases</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </div>

        {/* TrueArtAvatar Intelligence & Assist Banner */}
        <div className="p-3.5 bg-gradient-to-r from-purple-950/60 to-indigo-950/60 rounded-2xl border border-purple-500/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-600 text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">TrueArtAvatar Intelligence & Assist</div>
              <div className="text-[10px] text-purple-300">Active • On-Device & Private Cloud</div>
            </div>
          </div>
          <span className="text-[10px] bg-purple-500/30 text-purple-200 px-2 py-0.5 rounded-full font-bold">TrueArtOS 18</span>
        </div>

        {/* Connectivity Group */}
        <div className="bg-[#1c1c1e] rounded-2xl divide-y divide-white/10 border border-white/5 overflow-hidden">
          {/* Airplane Mode */}
          <div className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-orange-500 text-white"><Radio className="w-4 h-4" /></div>
              <span className="text-xs font-semibold text-white">Airplane Mode</span>
            </div>
            <button
              onClick={() => setAirplaneMode(a => !a)}
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition ${airplaneMode ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'}`}
            >
              <div className="w-5 h-5 bg-white rounded-full shadow-md" />
            </button>
          </div>

          {/* Wi-Fi */}
          <div className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-blue-500 text-white"><Wifi className="w-4 h-4" /></div>
              <span className="text-xs font-semibold text-white">Wi-Fi</span>
            </div>
            <button
              onClick={() => setWifiEnabled(w => !w)}
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition ${wifiEnabled ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'}`}
            >
              <div className="w-5 h-5 bg-white rounded-full shadow-md" />
            </button>
          </div>

          {/* Bluetooth */}
          <div className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-blue-500 text-white"><Bluetooth className="w-4 h-4" /></div>
              <span className="text-xs font-semibold text-white">Bluetooth</span>
            </div>
            <button
              onClick={() => setBluetoothEnabled(b => !b)}
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition ${bluetoothEnabled ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'}`}
            >
              <div className="w-5 h-5 bg-white rounded-full shadow-md" />
            </button>
          </div>

          {/* Cellular 5G */}
          <div className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-emerald-500 text-white"><span className="text-[10px] font-black">5G</span></div>
              <span className="text-xs font-semibold text-white">Cellular Data</span>
            </div>
            <button
              onClick={() => setCellularEnabled(c => !c)}
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition ${cellularEnabled ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'}`}
            >
              <div className="w-5 h-5 bg-white rounded-full shadow-md" />
            </button>
          </div>
        </div>

        {/* Action Button & Hardware Settings */}
        <div className="bg-[#1c1c1e] rounded-2xl divide-y divide-white/10 border border-white/5 overflow-hidden">
          {/* Action Button Mapping */}
          <div className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-indigo-600 text-white"><Sliders className="w-4 h-4" /></div>
              <div>
                <div className="text-xs font-semibold text-white">Action Button</div>
                <div className="text-[10px] text-slate-400 capitalize">Currently: {actionButtonAssignment}</div>
              </div>
            </div>
            <select
              value={actionButtonAssignment}
              onChange={e => setActionButtonAssignment(e.target.value)}
              className="bg-slate-900 border border-white/20 rounded-xl px-2 py-1 text-xs text-amber-300 font-bold focus:outline-none"
            >
              <option value="siri">TrueArtAvatar Intelligence (Assist)</option>
              <option value="camera">Camera</option>
              <option value="flashlight">Flashlight</option>
              <option value="voicememos">Voice Memos</option>
              <option value="translate">Translate</option>
              <option value="shortcuts">Run Shortcut</option>
            </select>
          </div>

          {/* Titanium Finish Selection */}
          <div className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-stone-700 text-white"><Palette className="w-4 h-4" /></div>
              <span className="text-xs font-semibold text-white">Chassis Finish</span>
            </div>
            <div className="flex gap-1.5">
              {(['natural', 'desert', 'white', 'black'] as const).map(finish => (
                <button
                  key={finish}
                  onClick={() => setTitaniumFinish(finish)}
                  className={`w-6 h-6 rounded-full border-2 transition ${
                    titaniumFinish === finish ? 'border-amber-400 scale-110' : 'border-transparent opacity-60 hover:opacity-100'
                  } ${
                    finish === 'natural' ? 'bg-[#9a958e]' : finish === 'desert' ? 'bg-[#c6a882]' : finish === 'white' ? 'bg-[#f2f1ed]' : 'bg-[#282829]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Battery & Health */}
          <div className="p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-emerald-500 text-white"><Battery className="w-4 h-4" /></div>
              <div>
                <div className="text-xs font-semibold text-white">Battery Health: 100%</div>
                <div className="text-[10px] text-slate-400">Level: {batteryPercentage}% • 28 Cycles</div>
              </div>
            </div>
            <button
              onClick={() => setLowPowerMode(l => !l)}
              className={`text-xs px-2.5 py-1 rounded-full font-bold transition ${
                lowPowerMode ? 'bg-amber-400 text-black' : 'bg-white/10 text-slate-300'
              }`}
            >
              {lowPowerMode ? 'Low Power ON' : 'Standard'}
            </button>
          </div>
        </div>

        {/* Wallpaper Picker Section */}
        <div className="bg-[#1c1c1e] p-3 rounded-2xl border border-white/5 space-y-2">
          <div className="text-xs font-bold text-slate-300">Wallpaper Collections</div>
          <div className="grid grid-cols-4 gap-2">
            {WALLPAPERS.map(wp => (
              <button
                key={wp.id}
                onClick={() => setSelectedWallpaper(wp.id)}
                className={`h-16 rounded-xl border-2 transition overflow-hidden ${wp.bgClass} ${
                  selectedWallpaper === wp.id ? 'border-amber-400 scale-105' : 'border-white/10 opacity-70 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
