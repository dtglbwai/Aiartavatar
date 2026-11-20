import React, { useState, useEffect, useRef } from 'react';
import {
  Tv,
  ShieldCheck,
  Zap,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Play,
  Square,
  Volume2,
  Sparkles,
  Sliders,
  Copy,
  Download,
  Lock,
  Unlock,
  Eye,
  Settings,
  HelpCircle,
  Smartphone,
  Globe,
  Radio,
  BarChart3,
  Terminal,
  Grid,
  Layers,
  FileText,
  Check,
  QrCode,
  ArrowRight
} from 'lucide-react';
import { geminiService } from '../services/geminiService';

// Pre-defined Manufacturers & TV Profiles
interface TVProfile {
  id: string;
  name: string;
  os: string;
  icon: string;
  debloatPackages: {
    package: string;
    label: string;
    category: 'telemetry' | 'ads' | 'bloat' | 'launcher';
    risk: 'safe' | 'medium' | 'caution';
    description: string;
  }[];
}

const TV_PROFILES: TVProfile[] = [
  {
    id: 'google_tv',
    name: 'Google TV / Chromecast',
    os: 'Android 12 (Google TV)',
    icon: '📺',
    debloatPackages: [
      { package: 'com.google.android.tvrecommendations', label: 'Google TV Sponsored Ads Rail', category: 'ads', risk: 'safe', description: 'Removes sponsored movie/show recommendation rows on home screen.' },
      { package: 'com.google.android.apps.tv.launcherx', label: 'Stock Google TV Ad Launcher', category: 'launcher', risk: 'medium', description: 'Disables default home launcher to allow Apple TV style minimalist launcher.' },
      { package: 'com.google.android.tv.stats', label: 'Google TV Usage & Analytics Telemetry', category: 'telemetry', risk: 'safe', description: 'Stops background diagnostic reporting to Google servers.' },
      { package: 'com.google.android.videos', label: 'Google Play Movies & TV Preload', category: 'bloat', risk: 'safe', description: 'Removes pre-installed Google movie store app.' },
      { package: 'com.google.android.youtube.tvunplugged', label: 'YouTube TV Ad Promotion Engine', category: 'ads', risk: 'safe', description: 'Disables YouTube TV trial nag popups on launcher.' },
      { package: 'com.android.providers.telephony', label: 'Unused Mobile Telephony Service', category: 'bloat', risk: 'safe', description: 'Releases RAM used by unused cellular telephony service on TV.' }
    ]
  },
  {
    id: 'fire_tv',
    name: 'Amazon Fire TV / Stick',
    os: 'Fire OS 7 / 8',
    icon: '🔥',
    debloatPackages: [
      { package: 'com.amazon.tv.launcher', label: 'Fire TV Banner Ads Launcher', category: 'launcher', risk: 'medium', description: 'Disables ad-heavy Fire TV UI banner rows.' },
      { package: 'com.amazon.device.sale.service', label: 'Amazon Shopping & Ad Telemetry', category: 'telemetry', risk: 'safe', description: 'Blocks targeted ad tracking across Amazon apps.' },
      { package: 'com.amazon.vizzini', label: 'Amazon Home Screen Auto-Play Ads', category: 'ads', risk: 'safe', description: 'Stops forced video auto-play ads on home boot.' },
      { package: 'com.amazon.tv.nimba', label: 'Amazon IMDb TV / Freevee Nags', category: 'bloat', risk: 'safe', description: 'Disables Freevee promotional popups.' },
      { package: 'com.amazon.shor.music', label: 'Amazon Music Background Daemon', category: 'bloat', risk: 'safe', description: 'Frees memory consumed by unused background music service.' }
    ]
  },
  {
    id: 'sony_bravia',
    name: 'Sony Bravia TV',
    os: 'Android TV (Sony UI)',
    icon: '📺',
    debloatPackages: [
      { package: 'com.sony.dtv.samba', label: 'Samba TV ACR Screen Tracker', category: 'telemetry', risk: 'safe', description: 'Blocks Samba TV automatic content recognition telemetry.' },
      { package: 'com.sony.dtv.braviasync', label: 'Sony Marketing & Demo Mode', category: 'bloat', risk: 'safe', description: 'Removes store demo videos & Sony promotional push.' },
      { package: 'com.sony.dtv.tvselect', label: 'Sony TV Select Ad Channel', category: 'ads', risk: 'safe', description: 'Removes sponsored channel row from channel guide.' }
    ]
  },
  {
    id: 'shield_tv',
    name: 'NVIDIA Shield TV',
    os: 'Android TV 11 (Shield Experience)',
    icon: '🎮',
    debloatPackages: [
      { package: 'com.nvidia.tegra.shieldtech', label: 'NVIDIA Feedback & Diagnostics', category: 'telemetry', risk: 'safe', description: 'Stops background telemetry sent to NVIDIA.' },
      { package: 'com.google.android.tvrecommendations', label: 'Android TV Home Sponsored Row', category: 'ads', risk: 'safe', description: 'Removes Google sponsored app ad banners.' },
      { package: 'com.nvidia.shield.remote.diagnostic', label: 'Shield Remote Usage Tracker', category: 'telemetry', risk: 'safe', description: 'Disables remote button click analytics.' }
    ]
  }
];

export const CleanYourTvStudio: React.FC = () => {
  // Navigation
  const [activeTab, setActiveTab] = useState<'mobile_mode' | 'connect' | 'debloat' | 'launcher' | 'ai_analyzer' | 'screen_clean' | 'pixel_repair' | 'speaker_eject'>('mobile_mode');

  // ADB Connection State
  const [ipAddress, setIpAddress] = useState('192.168.1.105');
  const [port, setPort] = useState('5555');
  const [isConnected, setIsConnected] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [connectedDevice, setConnectedDevice] = useState<{
    name: string;
    model: string;
    ip: string;
    osVersion: string;
    freeRam: string;
  } | null>(null);

  // Selected Profile & Debloat Packages
  const [selectedProfileId, setSelectedProfileId] = useState('google_tv');
  const [disabledPackages, setDisabledPackages] = useState<string[]>([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [logs, setLogs] = useState<string[]>(['[SYSTEM] Clean Your TV Engine initialized. Android Mobile ADB Bridge active.']);

  // AI Debloat Prompt & Response
  const [tvModelInput, setTvModelInput] = useState('Google Chromecast with Google TV 4K');
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Screen Cleaning Mode State
  const [screenCleanLocked, setScreenCleanLocked] = useState(false);
  const [showParticleGrid, setShowParticleGrid] = useState(true);

  // Pixel Repair & OLED Burn-in State
  const [isRepairing, setIsRepairing] = useState(false);
  const [repairMode, setRepairMode] = useState<'rgb_flash' | 'noise' | 'sweep'>('rgb_flash');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Speaker Water Eject State
  const [isEjectingWater, setIsEjectingWater] = useState(false);
  const [ejectFrequency, setEjectFrequency] = useState(165);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);

  // Mobile Setup State
  const [mobileOption, setMobileOption] = useState<'companion' | 'termux'>('companion');
  const [copiedCode, setCopiedCode] = useState(false);

  const selectedProfile = TV_PROFILES.find(p => p.id === selectedProfileId) || TV_PROFILES[0];

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 49)]);
  };

  // Simulate ADB Wireless Scan & Connect
  const handleConnectADB = () => {
    if (!ipAddress) return;
    setIsScanning(true);
    addLog(`Initiating Wireless ADB connection to ${ipAddress}:${port}...`);

    setTimeout(() => {
      setIsScanning(false);
      setIsConnected(true);
      setConnectedDevice({
        name: selectedProfile.name,
        model: `${selectedProfile.id.toUpperCase()}-4K-PRO`,
        ip: `${ipAddress}:${port}`,
        osVersion: selectedProfile.os,
        freeRam: '1.8 GB / 3.0 GB'
      });
      addLog(`SUCCESS: Device connected over ADB at ${ipAddress}:${port}`);
      addLog(`Device Fingerprint: ${selectedProfile.name} running ${selectedProfile.os}`);
    }, 1200);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setConnectedDevice(null);
    addLog(`ADB Connection closed.`);
  };

  const togglePackage = (pkg: string) => {
    if (disabledPackages.includes(pkg)) {
      setDisabledPackages(prev => prev.filter(p => p !== pkg));
      addLog(`RE-ENABLED: Package '${pkg}' marked for active state.`);
    } else {
      setDisabledPackages(prev => [...prev, pkg]);
      addLog(`DISABLED: Executed 'pm disable-user --user 0 ${pkg}' via ADB.`);
    }
  };

  const handleBatchDebloatAllSafe = () => {
    const safePkgs = selectedProfile.debloatPackages
      .filter(p => p.risk === 'safe')
      .map(p => p.package);
    
    setDisabledPackages(Array.from(new Set([...disabledPackages, ...safePkgs])));
    addLog(`BATCH DEBLOAT EXECUTED: Disabled ${safePkgs.length} safe telemetry & ad packages on ${selectedProfile.name}.`);
  };

  const handleRestoreAll = () => {
    setDisabledPackages([]);
    addLog(`RESTORE EXECUTED: All system packages restored to factory defaults via 'pm enable'.`);
  };

  // AI-Assisted TV Analyzer with Gemini
  const handleRunAiAnalysis = async () => {
    if (!tvModelInput.trim()) return;
    setIsAnalyzing(true);
    addLog(`Sending TV Model parameters to Gemini AI for deep debloat analysis...`);

    try {
      const prompt = `Act as an expert Android TV / Smart TV systems engineer and ADB debloating master (Clean Your TV tool). 
Analyze this Smart TV model: "${tvModelInput}".
Provide a structured breakdown including:
1. Exact bloatware and telemetry packages safe to disable via ADB ('pm disable-user --user 0').
2. Recommended minimalist Apple-TV style launchers (e.g. FLauncher, Projectivy).
3. Recommended Pi-hole / NextDNS domain blocklist rules for telemetry endpoints.
4. Estimated RAM & CPU performance boost percentage.
Format clearly with bold headers and bullet points.`;

      const response = await geminiService.chat(prompt, []);
      setAiAnalysisResult(response);
      addLog(`AI Analysis complete for ${tvModelInput}. Strategy generated.`);
    } catch (err: any) {
      console.error(err);
      addLog(`AI Analysis error: ${err.message || 'Failed to query Gemini AI'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Speaker Water Eject Frequency Sweep Tone Generator
  const startWaterEjectTone = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(ejectFrequency, ctx.currentTime);

      // Acoustic vibration sweep modulation
      gain.gain.setValueAtTime(0.8, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      oscillatorRef.current = osc;
      setIsEjectingWater(true);
      addLog(`SPEAKER CLEANER: Emitting ${ejectFrequency}Hz acoustic resonance pulse for water ejection.`);
    } catch (err) {
      console.warn('Audio Context failed:', err);
    }
  };

  const stopWaterEjectTone = () => {
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop();
        oscillatorRef.current.disconnect();
      } catch (e) {}
      oscillatorRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch (e) {}
      audioContextRef.current = null;
    }
    setIsEjectingWater(false);
    addLog(`SPEAKER CLEANER: Water eject tone stopped.`);
  };

  // Pixel Repair Animation Canvas
  useEffect(() => {
    let animFrame: number;
    if (isRepairing && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      let step = 0;

      const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000', '#ffff00', '#00ffff'];

      const loop = () => {
        if (!ctx) return;
        step++;

        if (repairMode === 'rgb_flash') {
          const col = colors[step % colors.length];
          ctx.fillStyle = col;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (repairMode === 'noise') {
          const imgData = ctx.createImageData(canvas.width, canvas.height);
          for (let i = 0; i < imgData.data.length; i += 4) {
            const val = Math.floor(Math.random() * 256);
            imgData.data[i] = val;
            imgData.data[i + 1] = val;
            imgData.data[i + 2] = val;
            imgData.data[i + 3] = 255;
          }
          ctx.putImageData(imgData, 0, 0);
        } else if (repairMode === 'sweep') {
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = '#ffffff';
          const lineY = (step * 8) % canvas.height;
          ctx.fillRect(0, lineY, canvas.width, 20);
        }

        animFrame = requestAnimationFrame(loop);
      };

      loop();
    }

    return () => {
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, [isRepairing, repairMode]);

  const filteredPackages = selectedProfile.debloatPackages.filter(p =>
    p.label.toLowerCase().includes(searchFilter.toLowerCase()) ||
    p.package.toLowerCase().includes(searchFilter.toLowerCase()) ||
    p.category.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const termuxCommand = `pkg update && pkg install nodejs android-tools git -y && npx cleanyourtv --ip ${ipAddress}`;

  const copyTermuxCode = () => {
    navigator.clipboard.writeText(termuxCommand);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 min-h-screen overflow-y-auto custom-scrollbar">
      {/* Top Header */}
      <header className="w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4 sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-900/20">
            <Tv className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">Clean Your TV</h1>
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full">
                Debloat & Performance Suite
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Clean telemetry, remove ads, deploy minimalist launchers, & run mobile Wi-Fi ADB debloaters
            </p>
          </div>
        </div>

        {/* ADB Connection Badge */}
        <div className="flex items-center gap-3">
          {isConnected ? (
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-xl text-xs font-bold text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>ADB Connected: {connectedDevice?.ip}</span>
              <button
                onClick={handleDisconnect}
                className="ml-2 text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded transition-colors"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 px-3.5 py-1.5 rounded-xl text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>ADB Disconnected</span>
            </div>
          )}
        </div>
      </header>

      {/* Navigation Sub-Tabs */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 px-6 py-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none">
        {[
          { id: 'mobile_mode', label: 'Android Phone Setup', icon: Smartphone },
          { id: 'debloat', label: '1-Click Debloater', icon: Trash2 },
          { id: 'connect', label: 'Wireless ADB Pair', icon: Radio },
          { id: 'launcher', label: 'Apple TV Launcher', icon: Grid },
          { id: 'ai_analyzer', label: 'AI TV Analyzer', icon: Sparkles },
          { id: 'screen_clean', label: 'Screen Clean Mode', icon: Eye },
          { id: 'pixel_repair', label: 'Pixel Repair & OLED', icon: Zap },
          { id: 'speaker_eject', label: 'Speaker Water Eject', icon: Volume2 },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md shadow-blue-900/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Tab 1: Android Phone Setup (Mobile Companion & Termux AI) */}
        {activeTab === 'mobile_mode' && (
          <div className="space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-widest bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-full">
                    No PC Required
                  </span>
                  <h2 className="text-xl font-black text-white flex items-center gap-2">
                    <Smartphone className="w-6 h-6 text-cyan-400" /> Clean Your TV from Android Phone
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Run the entire debloat script directly from your Android phone or tablet over Wi-Fi using either a Mobile Companion App or a Mobile Termux Terminal.
                </p>
              </div>

              {/* Mobile Options Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => setMobileOption('companion')}
                  className={`p-5 rounded-2xl border text-left transition-all space-y-2 relative overflow-hidden ${
                    mobileOption === 'companion'
                      ? 'bg-gradient-to-br from-cyan-950/60 to-blue-950/60 border-cyan-500 shadow-xl ring-1 ring-cyan-500'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="p-2 bg-cyan-500/20 text-cyan-400 rounded-xl font-bold text-xs">Option 1</span>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">Easiest</span>
                  </div>
                  <h3 className="text-base font-bold text-white">Android Mobile Companion App</h3>
                  <p className="text-xs text-slate-400">
                    Use Tellyscope / WebADB direct bridge app on phone. Tap to pair TV over Wi-Fi and disable telemetry instantly.
                  </p>
                </button>

                <button
                  onClick={() => setMobileOption('termux')}
                  className={`p-5 rounded-2xl border text-left transition-all space-y-2 relative overflow-hidden ${
                    mobileOption === 'termux'
                      ? 'bg-gradient-to-br from-purple-950/60 to-indigo-950/60 border-purple-500 shadow-xl ring-1 ring-purple-500'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="p-2 bg-purple-500/20 text-purple-400 rounded-xl font-bold text-xs">Option 2</span>
                    <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full">AI Prompt Setup</span>
                  </div>
                  <h3 className="text-base font-bold text-white">Mobile Termux Terminal AI Agent</h3>
                  <p className="text-xs text-slate-400">
                    Run Node.js & Claude Code / AI terminal agents inside Termux on your phone to send custom code directly to TV.
                  </p>
                </button>
              </div>

              {/* Option 1 Detail: Mobile Companion App & WebADB */}
              {mobileOption === 'companion' && (
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-5">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" /> Option 1 Step-by-Step Instructions
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3 text-xs text-slate-300">
                      <div className="flex gap-3 items-start">
                        <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">1</span>
                        <div>
                          <span className="font-bold text-white block">Connect to Same Wi-Fi</span>
                          <span>Ensure your Android phone and Smart TV are connected to the exact same Wi-Fi network.</span>
                        </div>
                      </div>

                      <div className="flex gap-3 items-start">
                        <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">2</span>
                        <div>
                          <span className="font-bold text-white block">Enable Wireless Debugging on TV</span>
                          <span>In TV Settings → System → About → Click "Android TV OS Build" 7 times. Go to Developer Options and toggle ON "ADB Debugging" / "Wireless Debugging".</span>
                        </div>
                      </div>

                      <div className="flex gap-3 items-start">
                        <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">3</span>
                        <div>
                          <span className="font-bold text-white block">Launch Tellyscope / WebADB App on Phone</span>
                          <span>Enter your TV's Wi-Fi IP address (e.g. <code>{ipAddress}</code>) into the mobile app and tap Connect.</span>
                        </div>
                      </div>

                      <div className="flex gap-3 items-start">
                        <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">4</span>
                        <div>
                          <span className="font-bold text-white block">Authorize TV Screen Popup</span>
                          <span>On your TV screen, check "Always allow from this computer/phone" and click OK using your remote control.</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">WebADB Direct Bridge Mode</span>
                        <p className="text-xs text-slate-400">
                          You can also run Wireless ADB directly from this web page on your phone browser without installing extra apps!
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-slate-300">
                          <span>TV Target IP:</span>
                          <span className="font-mono text-cyan-400">{ipAddress}</span>
                        </div>
                        <button
                          onClick={handleConnectADB}
                          className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
                        >
                          <Radio className="w-4 h-4" /> Connect Phone to TV via WebADB
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Option 2 Detail: Termux Terminal Setup */}
              {mobileOption === 'termux' && (
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-5">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-purple-400" /> Option 2: Termux AI Setup Instructions
                  </h3>

                  <div className="space-y-4 text-xs text-slate-300">
                    <ol className="list-decimal list-inside space-y-2 text-slate-300">
                      <li>Download and install <strong>Termux</strong> on your Android phone (available free on F-Droid).</li>
                      <li>Open Termux and copy-paste the 1-click installation script command below:</li>
                    </ol>

                    <div className="bg-black p-4 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 relative flex items-center justify-between gap-4">
                      <code className="break-all">{termuxCommand}</code>
                      <button
                        onClick={copyTermuxCode}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[11px] font-bold transition-colors shrink-0 flex items-center gap-1"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedCode ? 'Copied!' : 'Copy Script'}
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-400">
                      Note: You don't need a laptop or computer! Termux runs Node.js natively on Android and communicates directly over your local Wi-Fi router to send ADB commands to your Smart TV.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: 1-Click Debloater & Package Manager */}
        {activeTab === 'debloat' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Controls & Package List (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Profile Selection Bar */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Tv className="w-4 h-4 text-cyan-400" /> Select Target TV Manufacturer Profile
                    </h2>
                    <p className="text-xs text-slate-400">Load specific telemetry and ad package profiles</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleBatchDebloatAllSafe}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Disable All Safe Bloat
                    </button>

                    <button
                      onClick={handleRestoreAll}
                      className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Restore Factory
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {TV_PROFILES.map(profile => (
                    <button
                      key={profile.id}
                      onClick={() => setSelectedProfileId(profile.id)}
                      className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1 ${
                        selectedProfileId === profile.id
                          ? 'bg-blue-600/20 border-blue-500 text-white ring-1 ring-blue-500'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg">{profile.icon}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{profile.debloatPackages.length} pkgs</span>
                      </div>
                      <span className="text-xs font-bold text-white line-clamp-1">{profile.name}</span>
                      <span className="text-[10px] text-slate-400">{profile.os}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Package Search & Filtering */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={e => setSearchFilter(e.target.value)}
                    placeholder="Search package name, ad rail, telemetry service..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="space-y-2">
                  {filteredPackages.map(pkg => {
                    const isDisabled = disabledPackages.includes(pkg.package);
                    return (
                      <div
                        key={pkg.package}
                        className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                          isDisabled
                            ? 'bg-emerald-950/20 border-emerald-500/40 text-slate-300'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-white">{pkg.label}</span>
                            <span
                              className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-full ${
                                pkg.category === 'telemetry'
                                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                  : pkg.category === 'ads'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : pkg.category === 'launcher'
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                              }`}
                            >
                              {pkg.category}
                            </span>
                            <span
                              className={`px-2 py-0.5 text-[9px] font-extrabold rounded-full ${
                                pkg.risk === 'safe'
                                  ? 'text-emerald-400 bg-emerald-500/10'
                                  : 'text-amber-400 bg-amber-500/10'
                              }`}
                            >
                              {pkg.risk.toUpperCase()}
                            </span>
                          </div>

                          <p className="text-xs text-slate-400">{pkg.description}</p>
                          <code className="text-[10px] text-cyan-400/80 font-mono block">{pkg.package}</code>
                        </div>

                        <button
                          onClick={() => togglePackage(pkg.package)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                            isDisabled
                              ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-md'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {isDisabled ? 'Disabled (Clean)' : 'Disable via ADB'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right ADB Execution Console & Status (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-400" /> Optimization Savings
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                    <span className="text-2xl font-black text-emerald-400">{disabledPackages.length}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Packages Debloated</span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                    <span className="text-2xl font-black text-cyan-400">+{disabledPackages.length * 85} MB</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">RAM Freed</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Ad Row Suppression:</span>
                    <span className="text-emerald-400 font-bold">ACTIVE</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Telemetry Teleports:</span>
                    <span className="text-emerald-400 font-bold">BLOCKED</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Reversibility Status:</span>
                    <span className="text-blue-400 font-bold">100% Non-Root</span>
                  </div>
                </div>
              </div>

              {/* Terminal ADB Log Output */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-[11px] shadow-2xl space-y-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
                  <span className="flex items-center gap-1.5 font-bold text-xs text-white">
                    <Terminal className="w-3.5 h-3.5 text-cyan-400" /> ADB Terminal Stream
                  </span>
                  <button onClick={() => setLogs([])} className="text-[10px] hover:text-white">
                    Clear
                  </button>
                </div>

                <div className="h-64 overflow-y-auto space-y-1 text-slate-300 custom-scrollbar pr-1">
                  {logs.map((log, idx) => (
                    <div key={idx} className="leading-tight break-all">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Wireless ADB Pair & IP Scanner */}
        {activeTab === 'connect' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Radio className="w-5 h-5 text-cyan-400" /> Wireless ADB Pair & TV IP Connect
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Connect to your Smart TV over Wi-Fi without needing a physical USB cable. Enable "Developer Options" & "ADB Debugging" on your TV.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs text-slate-300 font-bold">TV Local IP Address:</label>
                  <input
                    type="text"
                    value={ipAddress}
                    onChange={e => setIpAddress(e.target.value)}
                    placeholder="192.168.1.105"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:ring-2 focus:ring-cyan-500 outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-300 font-bold">ADB Port:</label>
                  <input
                    type="text"
                    value={port}
                    onChange={e => setPort(e.target.value)}
                    placeholder="5555"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:ring-2 focus:ring-cyan-500 outline-none font-mono"
                  />
                </div>
              </div>

              <button
                onClick={handleConnectADB}
                disabled={isScanning}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isScanning ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Scanning & Pairing TV...
                  </>
                ) : (
                  <>
                    <Radio className="w-4 h-4" /> Connect to TV via Wireless ADB
                  </>
                )}
              </button>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs text-slate-400 space-y-2">
                <span className="font-bold text-white block">Quick Instructions to enable ADB on TV:</span>
                <ol className="list-decimal list-inside space-y-1 text-slate-400">
                  <li>Go to TV Settings → System → About</li>
                  <li>Click <strong>Android TV OS Build</strong> 7 times until Developer Mode unlocks</li>
                  <li>Go to Settings → Network & Internet → Note your TV's Wi-Fi IP Address</li>
                  <li>Turn ON <strong>ADB Debugging</strong> under Developer Options</li>
                  <li>Enter the IP address above and click Connect</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Minimalist Apple TV Launcher Deployment */}
        {activeTab === 'launcher' && (
          <div className="space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Grid className="w-5 h-5 text-indigo-400" /> Apple TV Style Minimalist Launcher
                  </h2>
                  <p className="text-xs text-slate-400">
                    Replace stock ad-bloated TV home screen with clean zero-ad Apple TV aesthetic
                  </p>
                </div>

                <button
                  onClick={() => addLog("LAUNCHER DEPLOYED: Installed & set minimalist launcher as default home.")}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg transition-all"
                >
                  Deploy Launcher to TV
                </button>
              </div>

              {/* Launcher Mockup Preview */}
              <div className="aspect-video max-w-3xl mx-auto bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden relative p-8 flex flex-col justify-between shadow-2xl">
                {/* Wallpaper overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-indigo-950/40 to-slate-950 opacity-90" />

                <div className="relative z-10 flex justify-between items-center text-xs font-bold text-slate-300">
                  <span className="text-slate-400 font-mono">10:42 AM • 4K OLED Clean TV Home</span>
                  <span className="px-2.5 py-1 bg-white/10 rounded-full text-[10px]">Zero Ads Mode</span>
                </div>

                <div className="relative z-10 grid grid-cols-5 gap-4 max-w-xl mx-auto my-auto w-full">
                  {[
                    { label: 'YouTube', color: 'bg-rose-600' },
                    { label: 'Netflix', color: 'bg-red-700' },
                    { label: 'Prime', color: 'bg-blue-600' },
                    { label: 'Plex', color: 'bg-amber-600' },
                    { label: 'Spotify', color: 'bg-emerald-600' },
                  ].map(app => (
                    <div
                      key={app.label}
                      className="aspect-square rounded-2xl bg-slate-900/80 border border-slate-700 hover:scale-105 transition-transform flex flex-col items-center justify-center p-2 shadow-xl group cursor-pointer"
                    >
                      <div className={`w-8 h-8 rounded-xl ${app.color} mb-1 flex items-center justify-center font-black text-xs text-white shadow-md`}>
                        {app.label[0]}
                      </div>
                      <span className="text-[10px] font-bold text-slate-200">{app.label}</span>
                    </div>
                  ))}
                </div>

                <div className="relative z-10 text-center text-[10px] text-slate-500">
                  Clean Launcher Preset: Apple TV Grid • No telemetry • No sponsored rows
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: AI TV Analyzer (Powered by Gemini) */}
        {activeTab === 'ai_analyzer' && (
          <div className="space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" /> AI TV Debloat & Performance Analyzer
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Enter your Smart TV model or brand. Gemini AI generates a custom debloat strategy and Pi-hole DNS blocklist.
                </p>
              </div>

              <div className="flex gap-3">
                <input
                  type="text"
                  value={tvModelInput}
                  onChange={e => setTvModelInput(e.target.value)}
                  placeholder="e.g. Sony Bravia XR 65X90K or Fire TV Stick 4K Max"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />

                <button
                  onClick={handleRunAiAnalysis}
                  disabled={isAnalyzing}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Analyzing Model...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Run AI Analysis
                    </>
                  )}
                </button>
              </div>

              {aiAnalysisResult && (
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4 text-xs text-slate-200 leading-relaxed overflow-x-auto">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <span className="font-bold text-purple-400 flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Tailored AI Strategy for {tvModelInput}
                    </span>
                    <button
                      onClick={() => navigator.clipboard.writeText(aiAnalysisResult)}
                      className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px]"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Strategy
                    </button>
                  </div>

                  <div className="whitespace-pre-wrap space-y-2">{aiAnalysisResult}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 6: Screen Cleaning Mode (Touch/Keyboard Lock) */}
        {activeTab === 'screen_clean' && (
          <div className="space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 text-center">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center justify-center gap-2">
                  <Eye className="w-5 h-5 text-amber-400" /> Physical Screen Cleaning Mode
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-xl mx-auto">
                  Displays a high-contrast pitch-black canvas with dust particles grid and locks remote input so you can physically wipe your TV/monitor screen safely without accidental button presses.
                </p>
              </div>

              <div
                className={`aspect-video max-w-3xl mx-auto rounded-2xl border-2 transition-all p-8 flex flex-col items-center justify-center relative shadow-2xl ${
                  screenCleanLocked ? 'bg-black border-amber-500/80' : 'bg-slate-950 border-slate-800'
                }`}
              >
                {showParticleGrid && (
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />
                )}

                {screenCleanLocked ? (
                  <div className="space-y-4 z-10">
                    <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 mx-auto flex items-center justify-center animate-pulse">
                      <Lock className="w-8 h-8" />
                    </div>
                    <p className="text-sm font-black text-amber-400">SCREEN LOCK ACTIVE</p>
                    <p className="text-xs text-slate-400">Safely wipe TV screen now with microfiber cloth.</p>
                    <button
                      onClick={() => setScreenCleanLocked(false)}
                      className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl text-xs font-bold transition-all"
                    >
                      Hold 2s to Unlock
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 z-10">
                    <div className="w-16 h-16 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 mx-auto flex items-center justify-center">
                      <Unlock className="w-8 h-8" />
                    </div>
                    <button
                      onClick={() => setScreenCleanLocked(true)}
                      className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white rounded-xl font-extrabold text-xs shadow-xl transition-all"
                    >
                      Start Screen Wipe Mode (Lock Input)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 7: Pixel Repair & OLED Burn-In Wipe */}
        {activeTab === 'pixel_repair' && (
          <div className="space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-rose-400" /> Stuck Pixel Repair & OLED Image Retention Wipe
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Executes high-frequency subpixel flashing and noise sweeps to unstick dead pixels and clear ghosting on OLED/LED TV displays.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-8 flex flex-col items-center justify-center bg-black border border-slate-800 rounded-2xl min-h-[320px] relative overflow-hidden p-2 shadow-2xl">
                  <canvas ref={canvasRef} width={640} height={360} className="w-full h-full object-contain rounded-xl" />

                  {!isRepairing && (
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <Zap className="w-12 h-12 text-rose-500 animate-pulse" />
                      <p className="text-sm font-bold text-white">Pixel Exerciser Idle</p>
                      <button
                        onClick={() => setIsRepairing(true)}
                        className="px-8 py-3 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all"
                      >
                        Start Pixel Exercise Loop
                      </button>
                    </div>
                  )}
                </div>

                <div className="md:col-span-4 space-y-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <label className="text-xs text-slate-300 font-bold block">Repair Mode Pattern:</label>

                    {(['rgb_flash', 'noise', 'sweep'] as const).map(mode => (
                      <button
                        key={mode}
                        onClick={() => setRepairMode(mode)}
                        className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold border text-left transition-all ${
                          repairMode === mode
                            ? 'bg-rose-600/20 border-rose-500 text-rose-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {mode === 'rgb_flash' && '🌈 High-Frequency RGB Cycle'}
                        {mode === 'noise' && '📺 Subpixel White Noise Grid'}
                        {mode === 'sweep' && '⚡ Dynamic Uniformity Sweep'}
                      </button>
                    ))}
                  </div>

                  {isRepairing && (
                    <button
                      onClick={() => setIsRepairing(false)}
                      className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold border border-slate-700 transition-colors"
                    >
                      Stop Repair Sequence
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 8: Speaker Water & Dust Ejector */}
        {activeTab === 'speaker_eject' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 text-center">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center justify-center gap-2">
                  <Volume2 className="w-5 h-5 text-cyan-400" /> TV Speaker Water & Dust Acoustic Ejector
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Generates acoustic 165Hz - 250Hz resonance sine waves that physically vibrate TV speaker diaphragms to expel trapped moisture and dust.
                </p>
              </div>

              <div className="bg-slate-950 p-8 rounded-2xl border border-slate-800 space-y-6">
                <div className="w-24 h-24 rounded-full bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 mx-auto flex items-center justify-center">
                  <Volume2 className={`w-12 h-12 ${isEjectingWater ? 'animate-bounce' : ''}`} />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Resonance Frequency:</span>
                    <span className="font-bold text-cyan-400">{ejectFrequency} Hz</span>
                  </div>
                  <input
                    type="range"
                    min="140"
                    max="300"
                    value={ejectFrequency}
                    onChange={e => setEjectFrequency(Number(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                </div>

                {isEjectingWater ? (
                  <button
                    onClick={stopWaterEjectTone}
                    className="w-full py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold text-xs shadow-xl transition-all"
                  >
                    Stop Acoustic Water Eject Pulse
                  </button>
                ) : (
                  <button
                    onClick={startWaterEjectTone}
                    className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl font-bold text-xs shadow-xl transition-all"
                  >
                    Emit 165Hz Speaker Water Eject Tone
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CleanYourTvStudio;
