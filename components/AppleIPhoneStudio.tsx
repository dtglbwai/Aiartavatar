import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { geminiService } from '../services/geminiService';
import {
  Smartphone,
  Phone,
  MessageSquare,
  Camera,
  Image as ImageIcon,
  Compass,
  Clock,
  Calculator,
  CloudSun,
  Settings,
  Music,
  FileText,
  Heart,
  Mic,
  CreditCard,
  Folder,
  Zap,
  Globe,
  Sliders,
  Bell,
  Search,
  Wifi,
  Battery,
  Bluetooth,
  Moon,
  Sun,
  Lock,
  Volume2,
  Flashlight,
  Video,
  Layers,
  ChevronRight,
  ChevronLeft,
  X,
  Plus,
  Trash2,
  Check,
  Share2,
  Sparkles,
  RefreshCw,
  Info,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  Radio,
  MapPin,
  Flame,
  Activity,
  Award,
  ListTodo,
  TrendingUp,
  Headphones,
  Languages,
  Ruler,
  ShoppingBag
} from 'lucide-react';

import {
  IPhoneTitaniumFinish,
  IPhoneAppId,
  IPhoneSystemSurface,
  IPhoneContact,
  IPhoneTrack,
  IPhoneNote,
  IPhoneReminder,
  IPhoneStock,
  IPhoneNotification,
  IPhoneShortcut
} from './iphone/types';

import {
  INITIAL_CONTACTS,
  INITIAL_TRACKS,
  INITIAL_NOTES,
  INITIAL_REMINDERS,
  INITIAL_STOCKS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SHORTCUTS,
  INITIAL_PHOTOS,
  TITANIUM_FINISH_STYLES,
  WALLPAPERS
} from './iphone/data';

// Modular Apps Imports
import { PhoneApp } from './iphone/apps/PhoneApp';
import { MessagesApp } from './iphone/apps/MessagesApp';
import { CameraApp } from './iphone/apps/CameraApp';
import { PhotosApp } from './iphone/apps/PhotosApp';
import { SafariApp } from './iphone/apps/SafariApp';
import { MusicApp } from './iphone/apps/MusicApp';
import { NotesApp } from './iphone/apps/NotesApp';
import { RemindersApp } from './iphone/apps/RemindersApp';
import { ClockApp } from './iphone/apps/ClockApp';
import { CalculatorApp } from './iphone/apps/CalculatorApp';
import { WeatherApp } from './iphone/apps/WeatherApp';
import { MapsApp } from './iphone/apps/MapsApp';
import { StocksApp } from './iphone/apps/StocksApp';
import { HealthApp } from './iphone/apps/HealthApp';
import { VoiceMemosApp } from './iphone/apps/VoiceMemosApp';
import { WalletApp } from './iphone/apps/WalletApp';
import { FilesApp } from './iphone/apps/FilesApp';
import { PodcastsApp } from './iphone/apps/PodcastsApp';
import { TranslateApp } from './iphone/apps/TranslateApp';
import { CompassApp } from './iphone/apps/CompassApp';
import { MeasureApp } from './iphone/apps/MeasureApp';
import { AppStoreApp } from './iphone/apps/AppStoreApp';
import { FindMyApp } from './iphone/apps/FindMyApp';
import { ShortcutsApp } from './iphone/apps/ShortcutsApp';
import { ContactsApp } from './iphone/apps/ContactsApp';
import { TipsApp } from './iphone/apps/TipsApp';
import { SettingsApp } from './iphone/apps/SettingsApp';

// System Overlays
import { DynamicIsland } from './iphone/DynamicIsland';
import { ControlCenter } from './iphone/ControlCenter';
import { LockScreen } from './iphone/LockScreen';
import { AppSwitcher } from './iphone/AppSwitcher';
import { SpotlightSearch } from './iphone/SpotlightSearch';

export interface AppleIPhoneStudioProps {
  onBack?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToCommandLine?: () => void;
}

export const AppleIPhoneStudio: React.FC<AppleIPhoneStudioProps> = ({
  onBack,
  onNavigateToYouTube,
  onNavigateToCommandLine
}) => {
  // Device & Display Configuration
  const [titaniumFinish, setTitaniumFinish] = useState<IPhoneTitaniumFinish>('natural');
  const [viewportMode, setViewportMode] = useState<'device_frame' | 'expanded_display' | 'dev_telemetry'>('device_frame');
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [isAlwaysOnDisplay, setIsAlwaysOnDisplay] = useState<boolean>(false);
  const [batteryLevel, setBatteryLevel] = useState<number>(94);
  const [isCharging, setIsCharging] = useState<boolean>(false);
  const [wifiEnabled, setWifiEnabled] = useState<boolean>(true);
  const [bluetoothEnabled, setBluetoothEnabled] = useState<boolean>(true);
  const [cellularEnabled, setCellularEnabled] = useState<boolean>(true);
  const [airplaneMode, setAirplaneMode] = useState<boolean>(false);
  const [flashlightOn, setFlashlightOn] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [lowPowerMode, setLowPowerMode] = useState<boolean>(false);
  const [screenBrightness, setScreenBrightness] = useState<number>(85);
  const [volumeLevel, setVolumeLevel] = useState<number>(75);
  const [showVolumeHUD, setShowVolumeHUD] = useState<boolean>(false);
  const volumeTimeoutRef = useRef<any>(null);

  // Active Surface & App Management
  const [activeApp, setActiveApp] = useState<IPhoneAppId>('home');
  const [activeSurface, setActiveSurface] = useState<IPhoneSystemSurface>('app');
  const [openAppsHistory, setOpenAppsHistory] = useState<IPhoneAppId[]>([
    'weather',
    'music',
    'camera',
    'messages',
    'health',
    'stocks'
  ]);
  const [actionButtonAssignment, setActionButtonAssignment] = useState<string>('siri');

  // Dynamic Island State
  const [dynamicIslandExpanded, setDynamicIslandExpanded] = useState<boolean>(false);
  const [dynamicIslandActivity, setDynamicIslandActivity] = useState<'none' | 'music' | 'timer' | 'call' | 'airdrop' | 'recording'>('music');
  const [dynamicIslandAlert, setDynamicIslandAlert] = useState<string | null>(null);

  // Time & Clock Tick
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Wallpaper & Theme
  const [selectedWallpaper, setSelectedWallpaper] = useState<string>('titanium_waves');

  // Core Data States
  const [contacts, setContacts] = useState<IPhoneContact[]>(INITIAL_CONTACTS);
  const [tracks, setTracks] = useState<IPhoneTrack[]>(INITIAL_TRACKS);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(true);
  const [photos, setPhotos] = useState<string[]>(INITIAL_PHOTOS);
  const [notes, setNotes] = useState<IPhoneNote[]>(INITIAL_NOTES);
  const [reminders, setReminders] = useState<IPhoneReminder[]>(INITIAL_REMINDERS);
  const [stocks, setStocks] = useState<IPhoneStock[]>(INITIAL_STOCKS);
  const [notifications, setNotifications] = useState<IPhoneNotification[]>(INITIAL_NOTIFICATIONS);

  // Active Phone Call State
  const [activeCall, setActiveCall] = useState<{ name: string; number: string; duration: number } | null>(null);
  useEffect(() => {
    let callTimer: any = null;
    if (activeCall) {
      callTimer = setInterval(() => {
        setActiveCall(prev => (prev ? { ...prev, duration: prev.duration + 1 } : null));
      }, 1000);
    }
    return () => clearInterval(callTimer);
  }, [activeCall]);

  // Messages Draft Target
  const [selectedMessageContact, setSelectedMessageContact] = useState<string>('Rohan Kapoor');

  // Siri / Apple Intelligence State
  const [siriActive, setSiriActive] = useState<boolean>(false);
  const [siriPrompt, setSiriPrompt] = useState<string>('');
  const [siriResponse, setSiriResponse] = useState<string>('');
  const [siriLoading, setSiriLoading] = useState<boolean>(false);

  // Volume HUD helper
  const triggerVolumeHUD = (newVol: number) => {
    setVolumeLevel(newVol);
    setShowVolumeHUD(true);
    if (volumeTimeoutRef.current) clearTimeout(volumeTimeoutRef.current);
    volumeTimeoutRef.current = setTimeout(() => setShowVolumeHUD(false), 1800);
  };

  // Hardware Button Handlers
  const handleVolumeUp = () => triggerVolumeHUD(Math.min(100, volumeLevel + 10));
  const handleVolumeDown = () => triggerVolumeHUD(Math.max(0, volumeLevel - 10));

  const handleActionButtonClick = () => {
    if (actionButtonAssignment === 'flashlight') {
      setFlashlightOn(prev => !prev);
      setDynamicIslandAlert(flashlightOn ? '🔦 Flashlight Off' : '🔦 Flashlight On');
    } else if (actionButtonAssignment === 'camera') {
      handleLaunchApp('camera');
    } else if (actionButtonAssignment === 'siri') {
      setSiriActive(true);
    } else if (actionButtonAssignment === 'voicememos') {
      handleLaunchApp('voicememos');
    } else if (actionButtonAssignment === 'translate') {
      handleLaunchApp('translate');
    } else if (actionButtonAssignment === 'shortcuts') {
      handleLaunchApp('shortcuts');
    }
  };

  const handlePowerButtonClick = () => {
    if (isLocked) {
      setIsLocked(false);
      setIsAlwaysOnDisplay(false);
    } else {
      setIsLocked(true);
      setActiveSurface('lockscreen');
    }
  };

  const handleLaunchApp = (appId: IPhoneAppId) => {
    setActiveApp(appId);
    setActiveSurface('app');
    if (!openAppsHistory.includes(appId)) {
      setOpenAppsHistory(prev => [appId, ...prev.slice(0, 8)]);
    }
  };

  const handleHomeBarSwipe = () => {
    if (activeSurface === 'app' && activeApp !== 'home') {
      setActiveApp('home');
    } else if (activeSurface === 'controlcenter' || activeSurface === 'appswitcher' || activeSurface === 'spotlight') {
      setActiveSurface('app');
    }
  };

  // Siri Trigger
  const handleTriggerSiri = async (queryText?: string) => {
    const q = queryText || siriPrompt;
    if (!q.trim()) return;
    setSiriLoading(true);
    setSiriResponse('');
    try {
      const response = await geminiService.chat(`You are the concise voice assistant inside TrueArt MobLab 16 Pro (active app: ${activeApp}). Respond in 1-2 helpful sentences to: ${q}`);
      setSiriResponse(response);
    } catch (err) {
      setSiriResponse("I'm ready with on-device TrueArtAvatar Intelligence models on your TrueArt MobLab 16 Pro.");
    } finally {
      setSiriLoading(false);
    }
  };

  // Phone Call Handlers
  const handleStartCall = (name: string, phone: string) => {
    setActiveCall({ name, number: phone, duration: 0 });
    setDynamicIslandActivity('call');
  };

  const handleEndCall = () => {
    setActiveCall(null);
    setDynamicIslandActivity('music');
  };

  const handleOpenMessagesWith = (name: string) => {
    setSelectedMessageContact(name);
    handleLaunchApp('messages');
  };

  const currentFinishStyle = TITANIUM_FINISH_STYLES[titaniumFinish];
  const currentWallpaper = WALLPAPERS.find(w => w.id === selectedWallpaper)?.bgClass || WALLPAPERS[0].bgClass;

  // 4x6 App Grid definitions for the Home Screen
  const homeScreenApps = [
    { id: 'phone', name: 'Phone', icon: Phone, color: 'from-green-500 to-emerald-600', badge: null },
    { id: 'messages', name: 'Messages', icon: MessageSquare, color: 'from-emerald-500 to-teal-600', badge: '2' },
    { id: 'camera', name: 'Camera', icon: Camera, color: 'from-slate-700 to-slate-900', badge: null },
    { id: 'photos', name: 'Photos', icon: ImageIcon, color: 'from-yellow-400 via-rose-500 to-purple-600', badge: null },
    { id: 'safari', name: 'TrueArt Browser', icon: Globe, color: 'from-blue-400 to-blue-600', badge: null },
    { id: 'music', name: 'Music', icon: Music, color: 'from-rose-500 via-pink-600 to-red-600', badge: null },
    { id: 'notes', name: 'Notes', icon: FileText, color: 'from-amber-400 to-amber-600', badge: null },
    { id: 'reminders', name: 'Reminders', icon: ListTodo, color: 'from-blue-500 to-indigo-600', badge: '3' },
    { id: 'clock', name: 'Clock', icon: Clock, color: 'from-slate-800 to-black', badge: null },
    { id: 'calculator', name: 'Calculator', icon: Calculator, color: 'from-amber-500 to-orange-600', badge: null },
    { id: 'weather', name: 'Weather', icon: CloudSun, color: 'from-sky-400 to-blue-700', badge: null },
    { id: 'maps', name: 'Maps', icon: MapPin, color: 'from-emerald-400 to-blue-600', badge: null },
    { id: 'stocks', name: 'Stocks', icon: TrendingUp, color: 'from-slate-900 to-black', badge: null },
    { id: 'health', name: 'Health', icon: Heart, color: 'from-rose-500 to-red-600', badge: null },
    { id: 'voicememos', name: 'Voice Memos', icon: Mic, color: 'from-slate-900 to-rose-950', badge: null },
    { id: 'wallet', name: 'Wallet', icon: CreditCard, color: 'from-slate-900 via-slate-800 to-black', badge: null },
    { id: 'files', name: 'Files', icon: Folder, color: 'from-sky-400 to-blue-600', badge: null },
    { id: 'podcasts', name: 'Podcasts', icon: Headphones, color: 'from-purple-600 to-indigo-800', badge: null },
    { id: 'translate', name: 'Translate', icon: Languages, color: 'from-blue-600 to-cyan-700', badge: null },
    { id: 'compass', name: 'Compass', icon: Compass, color: 'from-slate-950 to-black', badge: null },
    { id: 'measure', name: 'Measure', icon: Ruler, color: 'from-amber-600 to-yellow-500', badge: null },
    { id: 'appstore', name: 'App Store', icon: ShoppingBag, color: 'from-blue-500 to-sky-600', badge: null },
    { id: 'findmy', name: 'Find My', icon: Radio, color: 'from-emerald-600 to-teal-800', badge: null },
    { id: 'shortcuts', name: 'Shortcuts', icon: Zap, color: 'from-pink-500 to-violet-600', badge: null },
    { id: 'contacts', name: 'Contacts', icon: Phone, color: 'from-slate-600 to-slate-800', badge: null },
    { id: 'tips', name: 'Tips', icon: Sparkles, color: 'from-amber-500 to-orange-600', badge: null },
    { id: 'settings', name: 'Settings', icon: Settings, color: 'from-slate-500 to-slate-700', badge: '1' }
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#08090d] text-slate-100 min-h-screen overflow-y-auto custom-scrollbar">
      {/* Studio Header Bar */}
      <header className="sticky top-0 z-40 bg-[#0d0f17]/95 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-200 via-stone-400 to-amber-200 p-[1.5px] shadow-lg shadow-black/40">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-amber-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
                TrueArtAvatar MobLab Virtual Ecosystem Studio
              </h1>
              <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-500/30 rounded-full">
                MobLab 16 Pro Max • TrueArtOS 18
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Grade 5 Titanium Chassis • Dynamic Island • TrueArtAvatar Intelligence • Camera Control • Complete App Ecosystem
            </p>
          </div>
        </div>

        {/* Studio Top Control Switches */}
        <div className="flex items-center gap-2.5">
          {/* Titanium Finish Picker */}
          <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 p-1 rounded-2xl">
            {(['natural', 'desert', 'white', 'black'] as IPhoneTitaniumFinish[]).map(finish => (
              <button
                key={finish}
                onClick={() => setTitaniumFinish(finish)}
                className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all ${
                  titaniumFinish === finish ? 'ring-2 ring-amber-400 scale-105 shadow-md' : 'opacity-60 hover:opacity-100'
                } ${
                  finish === 'natural' ? 'bg-[#9a978f]' : finish === 'desert' ? 'bg-[#b89f8b]' : finish === 'white' ? 'bg-[#e2e2e2]' : 'bg-[#2e2e30]'
                }`}
                title={finish.toUpperCase()}
              />
            ))}
          </div>

          {/* Viewport Modes */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-2xl p-1 text-xs font-bold">
            <button
              onClick={() => setViewportMode('device_frame')}
              className={`px-3 py-1.5 rounded-xl transition ${
                viewportMode === 'device_frame' ? 'bg-amber-400 text-black shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Chassis View
            </button>
            <button
              onClick={() => setViewportMode('dev_telemetry')}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                viewportMode === 'dev_telemetry' ? 'bg-amber-400 text-black shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Telemetry</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 relative">
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 w-full max-w-7xl">
          
          {/* HARDWARE DEVICE CHASSIS (Grade 5 Titanium & Ceramic Shield) */}
          <div className="relative group select-none">
            
            {/* Outer Grade 5 Titanium Ring */}
            <div className={`relative w-[380px] sm:w-[420px] h-[820px] rounded-[58px] p-4 bg-gradient-to-b ${currentFinishStyle.outerRing} ${currentFinishStyle.bezelGradient} shadow-2xl transition-all duration-500`}>
              
              {/* Left Hardware Buttons: Action Button + Volume Rockers */}
              <div className="absolute -left-2.5 top-28 flex flex-col gap-3 z-30">
                {/* Action Button */}
                <button
                  onClick={handleActionButtonClick}
                  className="w-2.5 h-10 bg-amber-500 hover:bg-amber-400 active:scale-95 rounded-l-md transition shadow-md"
                  title="Action Button"
                />
                {/* Volume Up */}
                <button
                  onClick={handleVolumeUp}
                  className="w-2.5 h-14 bg-stone-500 hover:bg-stone-400 active:scale-95 rounded-l-md transition shadow-md"
                  title="Volume Up"
                />
                {/* Volume Down */}
                <button
                  onClick={handleVolumeDown}
                  className="w-2.5 h-14 bg-stone-500 hover:bg-stone-400 active:scale-95 rounded-l-md transition shadow-md"
                  title="Volume Down"
                />
              </div>

              {/* Right Hardware Buttons: Side Power Button + Camera Control */}
              <div className="absolute -right-2.5 top-36 flex flex-col gap-24 z-30">
                {/* Power / Lock Button */}
                <button
                  onClick={handlePowerButtonClick}
                  className="w-2.5 h-20 bg-stone-500 hover:bg-stone-400 active:scale-95 rounded-r-md transition shadow-md"
                  title="Side Power Button"
                />
                {/* Camera Control Capacitive Sensor */}
                <button
                  onClick={() => handleLaunchApp('camera')}
                  className="w-2.5 h-16 bg-stone-600 hover:bg-amber-400 active:scale-95 rounded-r-md transition shadow-md border-y border-stone-400"
                  title="Camera Control Sensor"
                />
              </div>

              {/* Super Retina XDR Display Surface (OLED 120Hz ProMotion) */}
              <div className="relative w-full h-full rounded-[46px] bg-black overflow-hidden flex flex-col border-[4px] border-black shadow-inner">
                
                {/* Volume HUD Overlay */}
                <AnimatePresence>
                  {showVolumeHUD && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="absolute left-3 top-36 z-50 bg-slate-900/90 backdrop-blur-xl border border-white/20 rounded-2xl p-1.5 flex flex-col items-center gap-2 shadow-2xl"
                    >
                      <Volume2 className="w-4 h-4 text-white" />
                      <div className="w-1.5 h-20 bg-white/20 rounded-full overflow-hidden flex flex-col justify-end">
                        <div className="w-full bg-white rounded-full transition-all duration-150" style={{ height: `${volumeLevel}%` }} />
                      </div>
                      <span className="text-[9px] font-bold text-white">{volumeLevel}%</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Status Bar & Dynamic Island Notch */}
                <div className="relative z-40 w-full px-6 pt-3 pb-1 flex items-center justify-between text-white text-xs font-semibold">
                  <div className="w-14 text-left font-bold tracking-tight">
                    {currentTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: false })}
                  </div>

                  {/* Dynamic Island Component */}
                  <DynamicIsland
                    activity={dynamicIslandActivity}
                    isExpanded={dynamicIslandExpanded}
                    onToggleExpand={() => setDynamicIslandExpanded(p => !p)}
                    currentTrack={tracks[currentTrackIndex]}
                    isPlayingMusic={isPlayingMusic}
                    onTogglePlayMusic={() => setIsPlayingMusic(p => !p)}
                    activeCall={activeCall}
                    onEndCall={handleEndCall}
                    siriGlow={siriActive}
                  />

                  {/* Right Status Icons */}
                  <div className="w-14 flex items-center justify-end gap-1.5">
                    {wifiEnabled ? <Wifi className="w-3.5 h-3.5 text-white" /> : <span className="text-[10px] font-bold text-slate-400">5G</span>}
                    <div className="flex items-center gap-0.5">
                      <span className="text-[10px] font-bold">{batteryLevel}%</span>
                      <div className="relative w-5 h-2.5 border border-white/80 rounded-[4px] p-0.5 flex items-center">
                        <div
                          className={`h-full rounded-sm transition-all ${
                            isCharging ? 'bg-emerald-400' : batteryLevel < 20 ? 'bg-rose-500' : 'bg-white'
                          }`}
                          style={{ width: `${batteryLevel}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SCREEN CONTENT AREA */}
                <div className={`flex-1 relative overflow-hidden flex flex-col ${currentWallpaper}`}>
                  
                  {/* 1. LOCK SCREEN */}
                  {activeSurface === 'lockscreen' && (
                    <LockScreen
                      onUnlock={() => {
                        setIsLocked(false);
                        setActiveSurface('app');
                      }}
                      onLaunchCamera={() => handleLaunchApp('camera')}
                      flashlightOn={flashlightOn}
                      onToggleFlashlight={() => setFlashlightOn(f => !f)}
                      notifications={notifications}
                      isAlwaysOnDisplay={isAlwaysOnDisplay}
                    />
                  )}

                  {/* 2. HOME SCREEN */}
                  {activeSurface === 'app' && activeApp === 'home' && (
                    <div className="flex-1 p-4 flex flex-col justify-between overflow-y-auto custom-scrollbar">
                      
                      {/* Top Smart Stack Widget */}
                      <div
                        onClick={() => handleLaunchApp('weather')}
                        className="bg-black/40 backdrop-blur-xl border border-white/15 rounded-3xl p-4 shadow-xl flex items-center justify-between cursor-pointer hover:bg-black/50 transition"
                      >
                        <div className="space-y-0.5">
                          <div className="text-[10px] uppercase tracking-wider font-bold text-amber-300 flex items-center gap-1">
                            <CloudSun className="w-3.5 h-3.5" /> TrueArt Hub • Sunny
                          </div>
                          <div className="text-3xl font-black text-white">74°</div>
                          <div className="text-[9px] text-white/70">H: 78° L: 56° • AQI 24 (Good)</div>
                        </div>

                        <div className="space-y-0.5 text-right">
                          <div className="text-[10px] font-bold text-rose-400 flex items-center justify-end gap-1">
                            <Activity className="w-3.5 h-3.5" /> Activity
                          </div>
                          <div className="flex items-center gap-1 justify-end text-xs font-bold text-white">
                            <span className="text-rose-400">650</span>
                            <span className="text-emerald-400">45m</span>
                            <span className="text-blue-400">12h</span>
                          </div>
                          <div className="text-[9px] text-slate-300">All rings closed 🔥</div>
                        </div>
                      </div>

                      {/* Apps Grid (4 x 7) */}
                      <div className="grid grid-cols-4 gap-3.5 py-2">
                        {homeScreenApps.map(app => {
                          const IconComp = app.icon;
                          return (
                            <button
                              key={app.id}
                              onClick={() => handleLaunchApp(app.id as IPhoneAppId)}
                              className="flex flex-col items-center gap-1 group active:scale-90 transition transform"
                            >
                              <div className={`relative w-13 h-13 rounded-2xl bg-gradient-to-tr ${app.color} p-0.5 shadow-lg shadow-black/40 flex items-center justify-center text-white border border-white/20`}>
                                <IconComp className="w-6 h-6" />
                                {app.badge && (
                                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-4.5 px-1 bg-red-600 text-white font-bold text-[9px] rounded-full flex items-center justify-center border-2 border-black shadow-md">
                                    {app.badge}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-semibold text-white/90 truncate max-w-[58px]">
                                {app.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Spotlight Search Pill */}
                      <div className="flex justify-center my-1">
                        <button
                          onClick={() => setActiveSurface('spotlight')}
                          className="px-3 py-1 bg-black/40 backdrop-blur-md rounded-full border border-white/15 text-white/80 text-[11px] font-bold flex items-center gap-1.5 hover:bg-black/60 transition"
                        >
                          <Search className="w-3 h-3" />
                          <span>Search</span>
                        </button>
                      </div>

                      {/* Bottom Fixed Dock */}
                      <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-2.5 grid grid-cols-4 gap-3 shadow-2xl">
                        {[
                          { id: 'phone', icon: Phone, bg: 'from-green-500 to-emerald-600' },
                          { id: 'safari', icon: Globe, bg: 'from-blue-400 to-blue-600' },
                          { id: 'messages', icon: MessageSquare, bg: 'from-emerald-500 to-teal-600' },
                          { id: 'music', icon: Music, bg: 'from-rose-500 to-pink-600' }
                        ].map(dockApp => {
                          const DockIcon = dockApp.icon;
                          return (
                            <button
                              key={dockApp.id}
                              onClick={() => handleLaunchApp(dockApp.id as IPhoneAppId)}
                              className="flex items-center justify-center active:scale-90 transition"
                            >
                              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${dockApp.bg} flex items-center justify-center text-white shadow-lg border border-white/20 p-2.5`}>
                                <DockIcon className="w-5 h-5" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 3. MODULAR APPS ROUTER */}
                  {activeSurface === 'app' && activeApp !== 'home' && (
                    <div className="flex-1 flex flex-col bg-black text-white overflow-hidden">
                      {activeApp === 'phone' && (
                        <PhoneApp
                          contacts={contacts}
                          onStartCall={handleStartCall}
                          activeCall={activeCall}
                          onEndCall={handleEndCall}
                        />
                      )}
                      {activeApp === 'messages' && (
                        <MessagesApp initialContact={selectedMessageContact} />
                      )}
                      {activeApp === 'camera' && (
                        <CameraApp
                          photos={photos}
                          onCapturePhoto={url => setPhotos(p => [url, ...p])}
                          onOpenPhotos={() => handleLaunchApp('photos')}
                        />
                      )}
                      {activeApp === 'photos' && (
                        <PhotosApp photos={photos} />
                      )}
                      {activeApp === 'safari' && (
                        <SafariApp />
                      )}
                      {activeApp === 'music' && (
                        <MusicApp
                          tracks={tracks}
                          currentTrackIndex={currentTrackIndex}
                          setCurrentTrackIndex={setCurrentTrackIndex}
                          isPlaying={isPlayingMusic}
                          setIsPlaying={setIsPlayingMusic}
                        />
                      )}
                      {activeApp === 'notes' && (
                        <NotesApp notes={notes} setNotes={setNotes} />
                      )}
                      {activeApp === 'reminders' && (
                        <RemindersApp reminders={reminders} setReminders={setReminders} />
                      )}
                      {activeApp === 'clock' && (
                        <ClockApp />
                      )}
                      {activeApp === 'calculator' && (
                        <CalculatorApp />
                      )}
                      {activeApp === 'weather' && (
                        <WeatherApp />
                      )}
                      {activeApp === 'maps' && (
                        <MapsApp />
                      )}
                      {activeApp === 'stocks' && (
                        <StocksApp stocks={stocks} />
                      )}
                      {activeApp === 'health' && (
                        <HealthApp />
                      )}
                      {activeApp === 'voicememos' && (
                        <VoiceMemosApp />
                      )}
                      {activeApp === 'wallet' && (
                        <WalletApp />
                      )}
                      {activeApp === 'files' && (
                        <FilesApp />
                      )}
                      {activeApp === 'podcasts' && (
                        <PodcastsApp />
                      )}
                      {activeApp === 'translate' && (
                        <TranslateApp />
                      )}
                      {activeApp === 'compass' && (
                        <CompassApp />
                      )}
                      {activeApp === 'measure' && (
                        <MeasureApp />
                      )}
                      {activeApp === 'appstore' && (
                        <AppStoreApp />
                      )}
                      {activeApp === 'findmy' && (
                        <FindMyApp />
                      )}
                      {activeApp === 'shortcuts' && (
                        <ShortcutsApp />
                      )}
                      {activeApp === 'contacts' && (
                        <ContactsApp
                          contacts={contacts}
                          onStartCall={handleStartCall}
                          onOpenMessagesWith={handleOpenMessagesWith}
                        />
                      )}
                      {activeApp === 'tips' && (
                        <TipsApp />
                      )}
                      {activeApp === 'settings' && (
                        <SettingsApp
                          wifiEnabled={wifiEnabled}
                          setWifiEnabled={setWifiEnabled}
                          bluetoothEnabled={bluetoothEnabled}
                          setBluetoothEnabled={setBluetoothEnabled}
                          cellularEnabled={cellularEnabled}
                          setCellularEnabled={setCellularEnabled}
                          airplaneMode={airplaneMode}
                          setAirplaneMode={setAirplaneMode}
                          darkMode={darkMode}
                          setDarkMode={setDarkMode}
                          batteryPercentage={batteryLevel}
                          lowPowerMode={lowPowerMode}
                          setLowPowerMode={setLowPowerMode}
                          actionButtonAssignment={actionButtonAssignment}
                          setActionButtonAssignment={setActionButtonAssignment}
                          selectedWallpaper={selectedWallpaper}
                          setSelectedWallpaper={setSelectedWallpaper}
                          titaniumFinish={titaniumFinish}
                          setTitaniumFinish={setTitaniumFinish}
                        />
                      )}
                    </div>
                  )}

                  {/* 4. CONTROL CENTER MODAL OVERLAY */}
                  {activeSurface === 'controlcenter' && (
                    <ControlCenter
                      onClose={() => setActiveSurface('app')}
                      airplaneMode={airplaneMode}
                      setAirplaneMode={setAirplaneMode}
                      cellularEnabled={cellularEnabled}
                      setCellularEnabled={setCellularEnabled}
                      wifiEnabled={wifiEnabled}
                      setWifiEnabled={setWifiEnabled}
                      bluetoothEnabled={bluetoothEnabled}
                      setBluetoothEnabled={setBluetoothEnabled}
                      screenBrightness={screenBrightness}
                      setScreenBrightness={setScreenBrightness}
                      volumeLevel={volumeLevel}
                      setVolumeLevel={setVolumeLevel}
                      flashlightOn={flashlightOn}
                      setFlashlightOn={setFlashlightOn}
                      darkMode={darkMode}
                      setDarkMode={setDarkMode}
                      currentTrack={tracks[currentTrackIndex]}
                      isPlayingMusic={isPlayingMusic}
                      onTogglePlayMusic={() => setIsPlayingMusic(p => !p)}
                      onNextTrack={() => setCurrentTrackIndex(p => (p + 1) % tracks.length)}
                      onLaunchApp={handleLaunchApp}
                    />
                  )}

                  {/* 5. APP SWITCHER / MULTITASKING */}
                  {activeSurface === 'appswitcher' && (
                    <AppSwitcher
                      openApps={openAppsHistory}
                      onSelectApp={appId => {
                        setActiveApp(appId);
                        setActiveSurface('app');
                      }}
                      onCloseApp={appId => setOpenAppsHistory(openAppsHistory.filter(a => a !== appId))}
                      onDismiss={() => setActiveSurface('app')}
                    />
                  )}

                  {/* 6. SPOTLIGHT SEARCH OVERLAY */}
                  {activeSurface === 'spotlight' && (
                    <SpotlightSearch
                      onClose={() => setActiveSurface('app')}
                      onLaunchApp={handleLaunchApp}
                      contacts={contacts}
                    />
                  )}

                  {/* 7. APPLE INTELLIGENCE & SIRI DIALOG */}
                  <AnimatePresence>
                    {siriActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className="absolute bottom-6 inset-x-4 bg-slate-900/95 backdrop-blur-2xl border border-purple-500/50 rounded-3xl p-4 shadow-[0_0_50px_rgba(168,85,247,0.4)] z-50 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-pink-400 animate-spin [animation-duration:6s]" />
                            <span className="text-xs font-black text-white">TrueArtAvatar Intelligence • Assist</span>
                          </div>
                          <button onClick={() => setSiriActive(false)} className="p-1 rounded-full bg-white/10 text-white">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {siriResponse && (
                          <div className="p-3 bg-black/60 rounded-2xl border border-white/10 text-xs text-slate-200 leading-relaxed max-h-36 overflow-y-auto custom-scrollbar">
                            {siriResponse}
                          </div>
                        )}

                        {siriLoading && (
                          <div className="text-xs text-purple-300 font-bold flex items-center gap-2 py-2">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-purple-400" />
                            <span>Processing with on-device neural model...</span>
                          </div>
                        )}

                        <div className="flex items-center gap-2 bg-black/50 border border-white/15 rounded-full px-3 py-1.5">
                          <input
                            type="text"
                            placeholder="Ask TrueArt Assist anything..."
                            value={siriPrompt}
                            onChange={e => setSiriPrompt(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleTriggerSiri()}
                            className="flex-1 bg-transparent text-xs text-white focus:outline-none"
                          />
                          <button
                            onClick={() => handleTriggerSiri()}
                            className="p-1.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-xs"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* BOTTOM HOME GESTURE BAR */}
                <div
                  onClick={handleHomeBarSwipe}
                  className="w-full py-2 flex items-center justify-center cursor-pointer bg-black/30 hover:bg-black/60 transition group z-40"
                >
                  <div className="w-36 h-1 bg-white/70 rounded-full group-hover:w-40 group-hover:bg-white transition-all" />
                </div>
              </div>
            </div>
          </div>

          {/* DUAL TELEMETRY & DEVELOPER STATE INSPECTION PANEL */}
          {viewportMode === 'dev_telemetry' && (
            <div className="w-full lg:w-96 bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-blue-400" />
                  <h3 className="font-black text-white uppercase tracking-wider">TrueArtOS 18 Runtime Telemetry</h3>
                </div>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold rounded-md">
                  T18 Pro
                </span>
              </div>

              {/* Hardware Diagnostics */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Hardware Controls</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px]">Battery SoC</span>
                    <div className="font-bold text-emerald-400 text-sm mt-0.5">{batteryLevel}% ({isCharging ? 'Charging' : 'Discharging'})</div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px]">Neural Engine</span>
                    <div className="font-bold text-purple-400 text-sm mt-0.5">38 TOPS • 16-Core</div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px]">Display Refresh</span>
                    <div className="font-bold text-blue-400 text-sm mt-0.5">120 Hz ProMotion</div>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-[10px]">Thermal State</span>
                    <div className="font-bold text-green-400 text-sm mt-0.5">Nominal (31°C)</div>
                  </div>
                </div>
              </div>

              {/* Action Button Mapping Selector */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-300">Action Button Function:</label>
                <select
                  value={actionButtonAssignment}
                  onChange={e => setActionButtonAssignment(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="siri">✨ TrueArt Assist & Intelligence</option>
                  <option value="flashlight">🔦 Flashlight</option>
                  <option value="camera">📸 Instant Camera</option>
                  <option value="voicememos">🎙️ Voice Memo Record</option>
                  <option value="translate">🌐 Instant Translate</option>
                  <option value="shortcuts">⚡ Run Shortcut</option>
                </select>
              </div>

              {/* Quick Jump App Selector */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-300">Direct App Launch:</label>
                <div className="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                  {homeScreenApps.map(app => (
                    <button
                      key={app.id}
                      onClick={() => handleLaunchApp(app.id as IPhoneAppId)}
                      className={`px-2 py-1.5 rounded-lg font-bold text-[10px] capitalize transition truncate ${
                        activeApp === app.id ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      {app.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* System Surfaces Shortcuts */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-300">System Surfaces:</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => setActiveSurface('controlcenter')}
                    className="p-2 bg-slate-950 hover:bg-slate-800 rounded-xl text-center font-bold text-[10px] text-white"
                  >
                    Control Center
                  </button>
                  <button
                    onClick={() => setActiveSurface('appswitcher')}
                    className="p-2 bg-slate-950 hover:bg-slate-800 rounded-xl text-center font-bold text-[10px] text-white"
                  >
                    App Switcher
                  </button>
                  <button
                    onClick={() => setActiveSurface('spotlight')}
                    className="p-2 bg-slate-950 hover:bg-slate-800 rounded-xl text-center font-bold text-[10px] text-white"
                  >
                    Spotlight
                  </button>
                </div>
              </div>

              <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-2xl text-[11px] text-blue-300 flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0 text-blue-400" />
                <span>All 27 standard TrueArtAvatar MobLab apps, Dynamic Island activities, and gestures are fully interactive.</span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AppleIPhoneStudio;
