import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Gamepad2,
  Tv2,
  Zap,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  Settings,
  Activity,
  Wifi,
  HardDrive,
  Cpu,
  Monitor,
  RefreshCw,
  Clock,
  ShieldAlert,
  Share2,
  Video,
  Download,
  Flame,
  Sparkles,
  Layers,
  Sliders,
  CheckCircle2,
  Globe,
  UserCheck,
  Search,
  ChevronRight,
  Radio,
  Lock,
  Volume2,
  VolumeX,
  Camera,
  RotateCcw,
  SlidersHorizontal,
  Crosshair,
  Server,
  Cast,
  Info
} from 'lucide-react';

interface GameItem {
  id: string;
  title: string;
  coverImage: string;
  bannerImage: string;
  publisher: string;
  genre: string;
  size: string;
  rating: string;
  isInstantPlay: boolean;
  rayTracing: boolean;
  fpsTarget: string;
  summary: string;
}

const NUAGE_CATALOG: GameItem[] = [
  {
    id: 'cyberpunk-2077',
    title: 'Cyberpunk 2077: Phantom Liberty',
    coverImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&auto=format&fit=crop&q=80',
    publisher: 'TrueArtAvatar GameWorks',
    genre: 'Open-World Action RPG',
    size: '70 GB (Pre-installed)',
    rating: '9.8 / 10',
    isInstantPlay: true,
    rayTracing: true,
    fpsTarget: '4K @ 120 FPS',
    summary: 'Explore Night City and Dogtown in full Path Tracing Overdrive mode. Streamed live via TrueArtAvatar CloudLinux Rig hardware with zero download delay.'
  },
  {
    id: 'witcher-3',
    title: 'Wild Hunt Chronicles (Next-Gen)',
    coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?w=1200&auto=format&fit=crop&q=80',
    publisher: 'TrueArtAvatar GameWorks',
    genre: 'Action RPG / Fantasy',
    size: '55 GB (Pre-installed)',
    rating: '9.9 / 10',
    isInstantPlay: true,
    rayTracing: true,
    fpsTarget: '1440p @ 120 FPS',
    summary: 'Epic fantasy journey enhanced with RT global illumination and instant TrueArtAvatar CloudSync save sync.'
  },
  {
    id: 'elden-ring',
    title: 'Shadow of the Citadel',
    coverImage: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&auto=format&fit=crop&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=1200&auto=format&fit=crop&q=80',
    publisher: 'TrueArtAvatar RealmForge',
    genre: 'Souls-like / Action RPG',
    size: '60 GB (Pre-installed)',
    rating: '9.9 / 10',
    isInstantPlay: true,
    rayTracing: false,
    fpsTarget: '1080p @ 60 FPS',
    summary: 'Conquer the Realm of Shadow with minimal input latency over ultra-low jitter cloud video streams.'
  },
  {
    id: 'black-myth-wukong',
    title: 'Mythic Journey: Wukong',
    coverImage: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
    publisher: 'TrueArtAvatar MythLab',
    genre: 'Action RPG / Mythological',
    size: '130 GB (Pre-installed)',
    rating: '9.7 / 10',
    isInstantPlay: true,
    rayTracing: true,
    fpsTarget: '4K @ 90 FPS',
    summary: 'Experience classic mythology powered by TrueArtAvatar 3D Engine 5 with full geometry streamed seamlessly.'
  },
  {
    id: 'gta-v',
    title: 'Metro Heist V: Enhanced',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
    publisher: 'TrueArtAvatar MetroStudios',
    genre: 'Action / Crime / Multiplayer',
    size: '105 GB (Pre-installed)',
    rating: '9.7 / 10',
    isInstantPlay: true,
    rayTracing: true,
    fpsTarget: '4K @ 120 FPS',
    summary: 'High-octane heist adventures with direct controller keymapping and zero local storage impact.'
  }
];

export const NuageCloudGamingStudio: React.FC = () => {
  const [selectedGame, setSelectedGame] = useState<GameItem>(NUAGE_CATALOG[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [streamQuality, setStreamQuality] = useState<'1080p' | '1440p' | '4K'>('4K');
  const [fpsSetting, setFpsSetting] = useState<'60' | '90' | '120' | '144'>('120');
  const [streamCodec, setStreamCodec] = useState<'AV1' | 'HEVC' | 'H.264'>('AV1');
  const [bitrateTarget, setBitrateTarget] = useState<number>(55);
  const [rayTracing, setRayTracing] = useState(true);
  const [dlssMode, setDlssMode] = useState<'Quality' | 'Balanced' | 'Performance' | 'Ultra Performance'>('Quality');
  
  // Real-time Cloud Telemetry Stats
  const [ping, setPing] = useState(11);
  const [bitrate, setBitrate] = useState(54.8);
  const [fps, setFps] = useState(120);
  const [packetLoss, setPacketLoss] = useState(0.0);
  const [serverNode, setServerNode] = useState('US-East (Virginia CloudRig)');
  const [decoderLatency, setDecoderLatency] = useState(2.3);
  const [renderLatency, setRenderLatency] = useState(4.1);

  // Controller / Audio / Session timer
  const [controllerConnected, setControllerConnected] = useState(false);
  const [controllerName, setControllerName] = useState('TrueArtAvatar ProPad Wireless Controller');
  const [virtualTouchOverlay, setVirtualTouchOverlay] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [sessionMinutesLeft, setSessionMinutesLeft] = useState(355);
  const [activeTab, setActiveTab] = useState<'stream' | 'catalog' | 'telemetry' | 'steam_sync' | 'settings'>('stream');

  // CloudSync Account Link state
  const [steamLinked, setSteamLinked] = useState(true);
  const [steamUser, setSteamUser] = useState('CyberSamurai_2077');
  const [saveSlotNotes, setSaveSlotNotes] = useState<string>('Dogtown - Black Sapphire Infiltration (Level 54)');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Cyberpunk 2077 In-Game Interactive State
  const [playerSpeed, setPlayerSpeed] = useState(95);
  const [playerHealth, setPlayerHealth] = useState(100);
  const [ramBuffer, setRamBuffer] = useState(8);
  const [sandevistanActive, setSandevistanActive] = useState(false);
  const [sandevistanCharge, setSandevistanCharge] = useState(100);
  const [streetCred, setStreetCred] = useState(50);
  const [eddies, setEddies] = useState(145890);
  const [ncpdWanted, setNcpdWanted] = useState(1);
  const [radioStation, setRadioStation] = useState('98.7 Body Heat Radio');
  const [activeQuickhack, setActiveQuickhack] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Keyboard navigation & controls state
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const carState = useRef({
    x: 0,
    speed: 95,
    obstacles: [] as { x: number; y: number; type: 'car' | 'drone' | 'delamain'; id: number }[]
  });

  // Gamepad Detection API
  useEffect(() => {
    const handleGamepadConnected = (e: GamepadEvent) => {
      setControllerConnected(true);
      setControllerName(e.gamepad.id || 'Connected Gamepad');
    };
    const handleGamepadDisconnected = () => {
      setControllerConnected(false);
    };

    window.addEventListener('gamepadconnected', handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);

    return () => {
      window.removeEventListener('gamepadconnected', handleGamepadConnected);
      window.removeEventListener('gamepaddisconnected', handleGamepadDisconnected);
    };
  }, []);

  // Web Audio Synthwave Synthesizer for Night City Radio
  const playCyberBeep = useCallback((freq: number, type: OscillatorType = 'sawtooth', duration: number = 0.1) => {
    if (isMuted) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // AudioContext fallback
    }
  }, [isMuted]);

  // Keyboard Event Handlers for Car & Cyberware
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;

      // Spacebar activates Sandevistan Slow-Mo
      if (e.code === 'Space' && isPlaying) {
        e.preventDefault();
        triggerSandevistan();
      }
      // Q or E for Quickhack
      if (e.key.toLowerCase() === 'q' && isPlaying) {
        executeQuickhack('Short Circuit');
      }
      if (e.key.toLowerCase() === 'e' && isPlaying) {
        executeQuickhack('Cyberware Malfunction');
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPlaying, sandevistanCharge, ramBuffer]);

  // Sandevistan Trigger
  const triggerSandevistan = () => {
    if (sandevistanCharge >= 30 && !sandevistanActive) {
      setSandevistanActive(true);
      playCyberBeep(880, 'sine', 0.4);
      setTimeout(() => {
        playCyberBeep(440, 'triangle', 0.5);
      }, 100);

      const drainTimer = setInterval(() => {
        setSandevistanCharge(prev => {
          if (prev <= 10) {
            clearInterval(drainTimer);
            setSandevistanActive(false);
            return 0;
          }
          return prev - 15;
        });
      }, 200);
    }
  };

  // Re-charge Sandevistan slowly
  useEffect(() => {
    if (!sandevistanActive && sandevistanCharge < 100) {
      const chargeTimer = setInterval(() => {
        setSandevistanCharge(prev => Math.min(100, prev + 5));
      }, 500);
      return () => clearInterval(chargeTimer);
    }
  }, [sandevistanActive, sandevistanCharge]);

  // Execute Quickhack
  const executeQuickhack = (hackName: string) => {
    if (ramBuffer >= 3) {
      setRamBuffer(prev => prev - 3);
      setActiveQuickhack(hackName);
      playCyberBeep(1200, 'square', 0.15);
      setTimeout(() => {
        setActiveQuickhack(null);
      }, 2000);

      // RAM recovery
      setTimeout(() => {
        setRamBuffer(prev => Math.min(8, prev + 1));
      }, 3000);
    }
  };

  // Canvas Game & Video Stream Loop
  useEffect(() => {
    let animFrame: number;
    let step = 0;

    if (isPlaying && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const car = carState.current;
      car.x = canvas.width / 2;

      // Populate initial highway traffic
      if (car.obstacles.length === 0) {
        for (let i = 0; i < 5; i++) {
          car.obstacles.push({
            x: canvas.width * (0.3 + Math.random() * 0.4),
            y: 200 + i * 110,
            type: i % 2 === 0 ? 'car' : 'delamain',
            id: Date.now() + i
          });
        }
      }

      const loop = () => {
        if (!ctx) return;
        step++;

        // Speed modifications based on input & Sandevistan
        const speedMultiplier = sandevistanActive ? 0.35 : 1.0;
        if (keysPressed.current['w'] || keysPressed.current['arrowup']) {
          car.speed = Math.min(185, car.speed + 1.2);
        } else if (keysPressed.current['s'] || keysPressed.current['arrowdown']) {
          car.speed = Math.max(35, car.speed - 2.0);
        } else {
          car.speed = Math.max(90, Math.min(130, car.speed + (105 - car.speed) * 0.02));
        }

        // Steer Left / Right
        if (keysPressed.current['a'] || keysPressed.current['arrowleft']) {
          car.x = Math.max(canvas.width * 0.22, car.x - 7 * speedMultiplier);
        }
        if (keysPressed.current['d'] || keysPressed.current['arrowright']) {
          car.x = Math.min(canvas.width * 0.78, car.x + 7 * speedMultiplier);
        }

        setPlayerSpeed(Math.round(car.speed));

        // 1. Clear Viewport with Night City Sky
        ctx.fillStyle = '#060711';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const horizon = canvas.height * 0.42;

        // 2. Draw Night City Neon Skyline & Megabuildings
        const skylineGlow = ctx.createLinearGradient(0, 0, 0, horizon);
        skylineGlow.addColorStop(0, '#04050d');
        skylineGlow.addColorStop(0.7, '#1b0826');
        skylineGlow.addColorStop(1, '#ff005522');
        ctx.fillStyle = skylineGlow;
        ctx.fillRect(0, 0, canvas.width, horizon);

        // Holographic Moon / Arasaka Orbital Station
        ctx.beginPath();
        ctx.arc(canvas.width * 0.75, horizon * 0.4, 48, 0, Math.PI * 2);
        ctx.fillStyle = '#00f0ff22';
        ctx.fill();
        ctx.strokeStyle = '#00f0ff88';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Megabuildings Silhouettes with Neon Windows
        const buildings = [
          { x: 40, w: 90, h: 180, color: '#ff0055' },
          { x: 150, w: 120, h: 240, color: '#00f0ff' },
          { x: 300, w: 140, h: 190, color: '#ffe600' },
          { x: 500, w: 110, h: 260, color: '#ff0055' },
          { x: 680, w: 130, h: 210, color: '#00f0ff' },
          { x: 880, w: 160, h: 270, color: '#9d00ff' },
          { x: 1080, w: 130, h: 170, color: '#ffe600' }
        ];

        buildings.forEach((b) => {
          ctx.fillStyle = '#0b0d1a';
          ctx.fillRect(b.x, horizon - b.h, b.w, b.h);

          // Neon Edge Accent
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(b.x, horizon - b.h, b.w, b.h);

          // Hologram Billboard Text
          if (b.w > 120) {
            ctx.font = 'bold 13px monospace';
            ctx.fillStyle = b.color;
            ctx.fillText(b.color === '#00f0ff' ? 'ARASAKA' : 'KANG TAO', b.x + 10, horizon - b.h + 24);
          }
        });

        // 3. Perspective Highway (Night City Express Way)
        ctx.fillStyle = '#0a0b12';
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.42, horizon);
        ctx.lineTo(canvas.width * 0.58, horizon);
        ctx.lineTo(canvas.width * 0.95, canvas.height);
        ctx.lineTo(canvas.width * 0.05, canvas.height);
        ctx.closePath();
        ctx.fill();

        // Highway Neon Side Railings
        ctx.strokeStyle = sandevistanActive ? '#00f0ff' : '#ff0055';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.42, horizon);
        ctx.lineTo(canvas.width * 0.05, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.58, horizon);
        ctx.lineTo(canvas.width * 0.95, canvas.height);
        ctx.stroke();

        // Highway Center Neon Stripes (Moving with player speed)
        const stripeOffset = (step * (car.speed * 0.1) * speedMultiplier) % 50;
        ctx.strokeStyle = '#ffe600';
        ctx.lineWidth = 3;
        for (let y = horizon; y < canvas.height; y += 45) {
          const moveY = y + stripeOffset;
          if (moveY < canvas.height) {
            const progress = (moveY - horizon) / (canvas.height - horizon);
            const stripeWidth = 6 + progress * 24;
            const stripeX = canvas.width * 0.5;
            ctx.beginPath();
            ctx.moveTo(stripeX, moveY);
            ctx.lineTo(stripeX, moveY + stripeWidth);
            ctx.stroke();
          }
        }

        // 4. Update and Draw Highway Obstacles (Traffic & Delamain Cabs)
        car.obstacles.forEach((obs) => {
          obs.y += (car.speed * 0.06 - 3.5) * speedMultiplier;
          if (obs.y > canvas.height + 40) {
            obs.y = horizon + 10;
            obs.x = canvas.width * (0.3 + Math.random() * 0.4);
          }

          const scale = Math.max(0.3, (obs.y - horizon) / (canvas.height - horizon));
          const w = 70 * scale;
          const h = 40 * scale;

          // Collision Detection with Player
          if (Math.abs(obs.x - car.x) < 45 && Math.abs(obs.y - (canvas.height - 110)) < 30) {
            setPlayerHealth(prev => Math.max(20, prev - 0.2));
            playCyberBeep(220, 'sawtooth', 0.08);
          }

          // Draw Enemy/Traffic Vehicle
          ctx.fillStyle = obs.type === 'delamain' ? '#00f0ff' : '#ffaa00';
          ctx.fillRect(obs.x - w / 2, obs.y - h / 2, w, h);
          ctx.fillStyle = '#ff0033';
          ctx.fillRect(obs.x - w / 2 + 4, obs.y + h / 2 - 6, 8 * scale, 4 * scale);
          ctx.fillRect(obs.x + w / 2 - 12, obs.y + h / 2 - 6, 8 * scale, 4 * scale);
        });

        // 5. Draw Player's Quadra Turbo-R V-Tech Cyberpunk Car
        const playerY = canvas.height - 110;
        const carW = 90;
        const carH = 50;

        // Sandevistan Chromatic Aberration Aura
        if (sandevistanActive) {
          ctx.fillStyle = 'rgba(0, 240, 255, 0.3)';
          ctx.fillRect(car.x - carW / 2 - 8, playerY - carH / 2 - 3, carW + 16, carH + 6);
          ctx.fillStyle = 'rgba(255, 0, 85, 0.3)';
          ctx.fillRect(car.x - carW / 2 + 8, playerY - carH / 2 + 3, carW + 16, carH + 6);
        }

        // Car Body (Matte Black with Neon Cyber Accents)
        ctx.fillStyle = '#0f111a';
        ctx.fillRect(car.x - carW / 2, playerY - carH / 2, carW, carH);

        // Windshield
        ctx.fillStyle = '#00f0ff88';
        ctx.fillRect(car.x - carW * 0.35, playerY - carH * 0.3, carW * 0.7, carH * 0.3);

        // Rear Neon Quadra Lightbar
        ctx.fillStyle = '#ff0055';
        ctx.shadowColor = '#ff0055';
        ctx.shadowBlur = 15;
        ctx.fillRect(car.x - carW * 0.45, playerY + carH * 0.35, carW * 0.9, 6);
        ctx.shadowBlur = 0;

        // Exhaust Fire Flame when Boosted
        if (keysPressed.current['w'] || keysPressed.current['arrowup']) {
          ctx.fillStyle = '#ffe600';
          ctx.beginPath();
          ctx.moveTo(car.x - 15, playerY + carH * 0.45);
          ctx.lineTo(car.x, playerY + carH * 0.45 + 20 + Math.random() * 10);
          ctx.lineTo(car.x + 15, playerY + carH * 0.45);
          ctx.fill();
        }

        // 6. Draw Cyberpunk HUD Overlay on Stream
        ctx.font = 'bold 20px "Courier New", monospace';
        ctx.fillStyle = '#ffe600';
        ctx.fillText(`QUADRA TURBO-R V-TECH • ${Math.round(car.speed)} MPH`, 35, 45);

        ctx.font = '12px "Courier New", monospace';
        ctx.fillStyle = '#00f0ff';
        ctx.fillText(`RADIO: ${radioStation} | STREET CRED: ${streetCred} | E$ ${eddies.toLocaleString()}`, 35, 70);

        // Sandevistan Status Indicator
        if (sandevistanActive) {
          ctx.fillStyle = '#00f0ff';
          ctx.font = 'bold 18px "Courier New", monospace';
          ctx.fillText(`⚡ SANDEVISTAN WARP DILATION ACTIVE ⚡`, 35, 100);
        }

        // Quickhack Banner
        if (activeQuickhack) {
          ctx.fillStyle = '#00ff88';
          ctx.font = 'bold 16px "Courier New", monospace';
          ctx.fillText(`QUICKHACK UPLOADED: [ ${activeQuickhack.toUpperCase()} ]`, 35, 125);
        }

        // 7. Cloud Stream Watermark / Live Telemetry
        ctx.font = '11px monospace';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillText(`TrueArtAvatar CloudRig • CloudLinux GPU 24GB • ${streamCodec} ${streamQuality} @ ${fpsSetting} FPS`, canvas.width - 520, 40);

        // Micro telemetry updates
        if (step % 25 === 0) {
          setPing(Math.floor(10 + Math.random() * 4));
          setBitrate(Number((bitrateTarget + (Math.random() * 2 - 1)).toFixed(1)));
          setDecoderLatency(Number((2.1 + Math.random() * 0.4).toFixed(1)));
          setRenderLatency(Number((3.8 + Math.random() * 0.5).toFixed(1)));
        }

        animFrame = requestAnimationFrame(loop);
      };

      loop();
    }

    return () => {
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, [isPlaying, sandevistanActive, radioStation, bitrateTarget, streamCodec, streamQuality, fpsSetting]);

  // Fullscreen toggle handler
  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  // Snapshot Capture tool
  const handleTakeSnapshot = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `trueartavatar-cloudrig-${Date.now()}.png`;
    a.click();
  };

  return (
    <div ref={containerRef} className="flex-1 flex flex-col bg-[#070811] text-slate-100 min-h-screen overflow-y-auto custom-scrollbar font-sans">
      {/* Top CloudRig Header */}
      <header className="w-full bg-[#0c0d1c]/95 backdrop-blur-md border-b border-slate-800/80 px-6 py-3.5 sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-yellow-400 to-rose-500 flex items-center justify-center shadow-lg shadow-cyan-900/30">
            <Gamepad2 className="w-6 h-6 text-black" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">TrueArtAvatar CloudRig</h1>
              <span className="text-xs text-slate-500 font-mono">/play/neon-city-2077</span>
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-full flex items-center gap-1">
                <Zap className="w-3 h-3 text-cyan-400" /> WebRTC CloudRig
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Low-Latency Browser Cloud Gaming • Ray Tracing Overdrive • TrueArtAvatar CloudSync Saves
            </p>
          </div>
        </div>

        {/* Live Cloud Node Telemetry Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 px-4 py-1.5 rounded-xl text-xs font-mono">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold" title="Round Trip Time">
              <Wifi className="w-3.5 h-3.5" />
              <span>{ping} ms</span>
            </div>
            <div className="text-slate-600">|</div>
            <div className="text-cyan-400 font-bold" title="Stream Refresh Rate">
              <span>{fps} FPS</span>
            </div>
            <div className="text-slate-600">|</div>
            <div className="text-amber-400 font-bold" title="Video Stream Bitrate">
              <span>{bitrate} Mbps</span>
            </div>
            <div className="text-slate-600">|</div>
            <div className="text-purple-400 font-bold" title="Hardware Video Codec">
              <span>{streamCodec}</span>
            </div>
          </div>

          {steamLinked ? (
            <div className="flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 px-3 py-1.5 rounded-xl text-xs font-bold text-blue-300">
              <UserCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>CloudSync: {steamUser}</span>
            </div>
          ) : (
            <button
              onClick={() => setSteamLinked(true)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md"
            >
              Link CloudSync Account
            </button>
          )}
        </div>
      </header>

      {/* Navigation Bar */}
      <div className="bg-[#0a0b16] border-b border-slate-800/80 px-6 py-2 flex items-center gap-2 overflow-x-auto scrollbar-none">
        {[
          { id: 'stream', label: 'Play Station (Live Stream)', icon: Gamepad2 },
          { id: 'catalog', label: 'AAA Game Library', icon: Layers },
          { id: 'telemetry', label: 'Cloud Rig Telemetry', icon: Activity },
          { id: 'steam_sync', label: 'CloudSync Saves', icon: HardDrive },
          { id: 'settings', label: 'Stream & Video Codec', icon: Sliders },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-900/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Nuage Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Tab 1: Interactive Cloud Gaming Canvas & HUD */}
        {activeTab === 'stream' && (
          <div className="space-y-6">
            {/* Stream Viewport Window */}
            <div className="bg-[#0b0c19] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative flex flex-col">
              {/* Top Stream Control Overlay */}
              <div className="bg-slate-900/90 border-b border-slate-800 px-5 py-3 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-bold text-white line-clamp-1">{selectedGame.title}</span>
                  <span className="px-2 py-0.5 bg-yellow-400/10 text-yellow-400 border border-yellow-400/30 text-[10px] font-extrabold rounded-md uppercase">
                    RT Overdrive • SuperScale 3.7
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-400">
                  <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Session: {sessionMinutesLeft}m remaining</span>
                  </div>

                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-1.5 hover:text-white transition-colors"
                    title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-slate-300" />}
                  </button>

                  <button
                    onClick={handleTakeSnapshot}
                    className="p-1.5 hover:text-white transition-colors"
                    title="Capture Stream Screenshot"
                  >
                    <Camera className="w-4 h-4 text-slate-300" />
                  </button>

                  <button
                    onClick={() => setVirtualTouchOverlay(!virtualTouchOverlay)}
                    className={`px-2.5 py-1 rounded-lg font-bold text-[11px] border transition-colors ${
                      virtualTouchOverlay ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Touch Overlay
                  </button>

                  <button
                    onClick={handleToggleFullscreen}
                    className="p-1.5 hover:text-white transition-colors"
                    title="Toggle Fullscreen"
                  >
                    {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Game Viewport Canvas / Splash Screen */}
              <div className="aspect-video w-full bg-black relative flex items-center justify-center overflow-hidden select-none">
                {isPlaying ? (
                  <div className="w-full h-full relative">
                    <canvas ref={canvasRef} width={1280} height={720} className="w-full h-full object-cover" />

                    {/* Cyberware On-Screen HUD Bars */}
                    <div className="absolute top-4 left-6 pointer-events-none flex flex-col gap-2 z-20">
                      {/* Health Bar */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-rose-400 font-bold w-12">HP</span>
                        <div className="w-48 h-3 bg-slate-900/80 border border-rose-500/50 rounded-sm overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-300" style={{ width: `${playerHealth}%` }} />
                        </div>
                        <span className="text-[10px] font-mono text-rose-300">{Math.round(playerHealth)}%</span>
                      </div>

                      {/* Cyberware RAM Buffer */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-cyan-400 font-bold w-12">RAM</span>
                        <div className="flex gap-1">
                          {Array.from({ length: 8 }).map((_, i) => (
                            <div
                              key={i}
                              className={`w-5 h-3 rounded-sm border ${
                                i < ramBuffer ? 'bg-cyan-400 border-cyan-300 shadow-sm shadow-cyan-400' : 'bg-slate-950 border-slate-800'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] font-mono text-cyan-300">{ramBuffer}/8</span>
                      </div>

                      {/* Sandevistan Meter */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-amber-400 font-bold w-12">SANDY</span>
                        <div className="w-48 h-3 bg-slate-900/80 border border-amber-500/50 rounded-sm overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-100" style={{ width: `${sandevistanCharge}%` }} />
                        </div>
                        <span className="text-[10px] font-mono text-amber-300">{sandevistanCharge}%</span>
                      </div>
                    </div>

                    {/* Quickhack Trigger Buttons on Screen */}
                    <div className="absolute top-4 right-6 flex items-center gap-2 z-20">
                      <button
                        onClick={() => executeQuickhack('Short Circuit')}
                        disabled={ramBuffer < 3}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                          ramBuffer >= 3
                            ? 'bg-cyan-600/30 hover:bg-cyan-600/50 border-cyan-400 text-cyan-200'
                            : 'bg-slate-900/60 border-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        [Q] Short Circuit (-3 RAM)
                      </button>
                      <button
                        onClick={() => executeQuickhack('Cyberware Malfunction')}
                        disabled={ramBuffer < 3}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                          ramBuffer >= 3
                            ? 'bg-rose-600/30 hover:bg-rose-600/50 border-rose-400 text-rose-200'
                            : 'bg-slate-900/60 border-slate-800 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        [E] Malfunction (-3 RAM)
                      </button>
                    </div>

                    {/* Virtual Touch Controller Overlay (Mobile/Tablet) */}
                    {virtualTouchOverlay && (
                      <div className="absolute inset-0 pointer-events-none p-6 flex justify-between items-end z-30">
                        {/* D-Pad */}
                        <div className="w-36 h-36 rounded-full bg-black/40 backdrop-blur-md border border-white/20 relative flex items-center justify-center pointer-events-auto shadow-2xl">
                          <button
                            onMouseDown={() => { keysPressed.current['w'] = true; }}
                            onMouseUp={() => { keysPressed.current['w'] = false; }}
                            className="absolute top-2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                          >
                            ▲
                          </button>
                          <button
                            onMouseDown={() => { keysPressed.current['a'] = true; }}
                            onMouseUp={() => { keysPressed.current['a'] = false; }}
                            className="absolute left-2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                          >
                            ◀
                          </button>
                          <button
                            onMouseDown={() => { keysPressed.current['d'] = true; }}
                            onMouseUp={() => { keysPressed.current['d'] = false; }}
                            className="absolute right-2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                          >
                            ▶
                          </button>
                          <button
                            onMouseDown={() => { keysPressed.current['s'] = true; }}
                            onMouseUp={() => { keysPressed.current['s'] = false; }}
                            className="absolute bottom-2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                          >
                            ▼
                          </button>
                        </div>

                        {/* Action Buttons & Sandy */}
                        <div className="flex flex-col items-center gap-3 pointer-events-auto">
                          <button
                            onClick={triggerSandevistan}
                            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-black text-xs rounded-xl shadow-lg shadow-amber-900/50"
                          >
                            ⚡ SANDEVISTAN
                          </button>

                          <div className="w-36 h-36 relative">
                            <button
                              onClick={() => executeQuickhack('Overheat')}
                              className="absolute top-0 left-12 w-10 h-10 rounded-full bg-emerald-500/80 text-white font-bold flex items-center justify-center shadow-lg"
                            >
                              Y
                            </button>
                            <button
                              onClick={() => executeQuickhack('Short Circuit')}
                              className="absolute top-12 left-0 w-10 h-10 rounded-full bg-blue-500/80 text-white font-bold flex items-center justify-center shadow-lg"
                            >
                              X
                            </button>
                            <button
                              onMouseDown={() => { keysPressed.current['s'] = true; }}
                              onMouseUp={() => { keysPressed.current['s'] = false; }}
                              className="absolute top-12 right-0 w-10 h-10 rounded-full bg-rose-500/80 text-white font-bold flex items-center justify-center shadow-lg"
                            >
                              B
                            </button>
                            <button
                              onMouseDown={() => { keysPressed.current['w'] = true; }}
                              onMouseUp={() => { keysPressed.current['w'] = false; }}
                              className="absolute bottom-0 left-12 w-10 h-10 rounded-full bg-yellow-500/80 text-black font-bold flex items-center justify-center shadow-lg"
                            >
                              A
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-t from-black via-slate-950/90 to-black">
                    <img
                      src={selectedGame.bannerImage}
                      alt={selectedGame.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-25 blur-sm"
                    />

                    <div className="relative z-10 max-w-xl space-y-4">
                      <span className="px-3 py-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-black uppercase tracking-wider rounded-full">
                        Instant Play Cloud Rig
                      </span>
                      <h2 className="text-3xl font-black text-white tracking-tight">{selectedGame.title}</h2>
                      <p className="text-xs text-slate-300 leading-relaxed">{selectedGame.summary}</p>

                      <div className="pt-2 flex flex-wrap justify-center gap-3">
                        <button
                          onClick={() => {
                            setIsPlaying(true);
                            playCyberBeep(660, 'sine', 0.2);
                          }}
                          className="px-8 py-4 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white rounded-2xl font-black text-sm tracking-wide shadow-2xl shadow-cyan-900/40 transition-all flex items-center gap-2 scale-105"
                        >
                          <Play className="w-5 h-5 fill-white" /> Launch Instant Play Session
                        </button>
                      </div>

                      <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-center gap-4">
                        <span>⌨️ Controls: W/A/S/D to drive & steer</span>
                        <span>⚡ Spacebar for Sandevistan</span>
                        <span>[Q]/[E] for Quickhacks</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Real-time Stream Metrics Toolbar */}
              <div className="bg-slate-950 p-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-6 gap-3 text-center text-xs">
                <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Resolution & Refresh</span>
                  <span className="font-bold text-cyan-400">{streamQuality} @ {fps} FPS</span>
                </div>
                <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Stream Bitrate</span>
                  <span className="font-bold text-amber-400">{bitrate} Mbps</span>
                </div>
                <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Round-Trip Latency</span>
                  <span className="font-bold text-emerald-400">{ping} ms</span>
                </div>
                <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Decode / Render</span>
                  <span className="font-bold text-indigo-400">{decoderLatency}ms / {renderLatency}ms</span>
                </div>
                <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Cloud Rig GPU</span>
                  <span className="font-bold text-purple-400 line-clamp-1">CloudRig GPU 24GB</span>
                </div>
                <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-slate-400 block">CloudSync Save</span>
                  <span className="font-bold text-emerald-400 flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Synced
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: AAA Game Catalog & Instant Play Switcher */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-400" /> Pre-installed AAA Instant Play Catalog
                </h2>
                <p className="text-xs text-slate-400">Play games from your TrueArtAvatar CloudSync library without downloading gigabytes of files</p>
              </div>

              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                Zero Install Time
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {NUAGE_CATALOG.map(game => (
                <div
                  key={game.id}
                  onClick={() => {
                    setSelectedGame(game);
                    setActiveTab('stream');
                  }}
                  className={`group bg-[#0d0e1c] border rounded-2xl overflow-hidden cursor-pointer transition-all hover:scale-[1.02] shadow-xl flex flex-col justify-between ${
                    selectedGame.id === game.id ? 'border-cyan-500 ring-1 ring-cyan-500' : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="aspect-[16/9] relative overflow-hidden bg-slate-950">
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-cyan-300 border border-cyan-500/30">
                      {game.fpsTarget}
                    </div>
                    {game.rayTracing && (
                      <div className="absolute top-2 right-2 bg-amber-500/80 px-2 py-0.5 rounded text-[10px] font-black text-black">
                        RT OVERDRIVE
                      </div>
                    )}
                  </div>

                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{game.publisher}</span>
                      <h3 className="text-sm font-bold text-white line-clamp-1">{game.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2 mt-1">{game.summary}</p>
                    </div>

                    <button className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl font-bold text-xs shadow-md transition-all mt-3">
                      Launch Cloud Session →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Detailed Telemetry & Cloud Rigs */}
        {activeTab === 'telemetry' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-[#0d0e1c] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyan-400" /> TrueArtAvatar CloudLinux Rig Telemetry & Diagnostics
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Live WebRTC stream statistics, encoder latency, packet jitter buffers, and GPU utilization
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <span className="text-xs text-slate-400 font-bold uppercase flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-cyan-400" /> Cloud Hardware Rig
                  </span>
                  <div className="space-y-1 text-xs">
                    <p className="text-white font-bold">GPU: TrueArtAvatar CloudGPU 24GB</p>
                    <p className="text-slate-400">CPU: TrueArtAvatar vCPU Cluster (16 Cores)</p>
                    <p className="text-slate-400">RAM: 64 GB DDR5 ECC</p>
                    <p className="text-emerald-400 font-mono">CloudLinux Runtime 9.20 Active</p>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <span className="text-xs text-slate-400 font-bold uppercase flex items-center gap-1.5">
                    <Wifi className="w-4 h-4 text-emerald-400" /> Network Stream
                  </span>
                  <div className="space-y-1 text-xs">
                    <p className="text-white font-bold">RTT: {ping} ms</p>
                    <p className="text-slate-400">Jitter: 0.8 ms</p>
                    <p className="text-slate-400">Packet Loss: 0.0% (FEC Protected)</p>
                    <p className="text-cyan-400 font-mono">Data Channel: OK</p>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <span className="text-xs text-slate-400 font-bold uppercase flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400" /> Video Pipeline
                  </span>
                  <div className="space-y-1 text-xs">
                    <p className="text-white font-bold">Codec: {streamCodec} (CloudRig Hardware)</p>
                    <p className="text-slate-400">Decode Latency: {decoderLatency} ms</p>
                    <p className="text-slate-400">Render Latency: {renderLatency} ms</p>
                    <p className="text-amber-400 font-mono">Total Input Lag: 17.4 ms</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: CloudSync Cloud Saves & Save State Sync */}
        {activeTab === 'steam_sync' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-[#0d0e1c] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <HardDrive className="w-5 h-5 text-blue-400" /> TrueArtAvatar CloudSync State Synchronization
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  TrueArtAvatar CloudRig syncs directly with CloudSync storage so your character levels, story progress, and achievements carry over across sessions.
                </p>
              </div>

              {statusMessage && (
                <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-between">
                  <span>{statusMessage}</span>
                  <button onClick={() => setStatusMessage(null)} className="text-emerald-200 hover:text-white ml-4">Dismiss</button>
                </div>
              )}

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center font-bold text-blue-400">
                      CS
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">CloudSync Account Status</span>
                      <span className="text-[10px] text-slate-400">User: {steamUser}</span>
                    </div>
                  </div>

                  <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full text-xs font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Synced & Active
                  </span>
                </div>

                <div className="space-y-3 text-xs text-slate-300">
                  <div className="flex justify-between items-center py-2 border-b border-slate-800/50">
                    <div>
                      <span className="font-bold text-white block">Neon City 2077: Phantom Liberty</span>
                      <span className="text-slate-400 text-[11px]">{saveSlotNotes}</span>
                    </div>
                    <button
                      onClick={() => setStatusMessage('Save state exported to local .sav backup file.')}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white rounded-lg flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Save (.sav)
                    </button>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-slate-800/50">
                    <div>
                      <span className="font-bold text-white block">Wild Hunt Chronicles</span>
                      <span className="text-slate-400 text-[11px]">Novigrad - Expansion Complete (Level 48)</span>
                    </div>
                    <span className="text-emerald-400 font-mono text-[11px]">Cloud Synced</span>
                  </div>

                  <div className="flex justify-between items-center py-2">
                    <div>
                      <span className="font-bold text-white block">Shadow of the Citadel</span>
                      <span className="text-slate-400 text-[11px]">Citadel Guardian Defeated (Level 185)</span>
                    </div>
                    <span className="text-emerald-400 font-mono text-[11px]">Cloud Synced</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Stream Quality & CloudRig Hardware Settings */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-[#0d0e1c] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-400" /> TrueArtAvatar CloudRig Stream & Hardware Preferences
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Customize resolution targets, ray tracing presets, and SuperScale frame generation mode
                </p>
              </div>

              <div className="space-y-4">
                {/* Resolution */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <label className="text-xs font-bold text-slate-300 block">Stream Resolution Target:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['1080p', '1440p', '4K'] as const).map(res => (
                      <button
                        key={res}
                        onClick={() => setStreamQuality(res)}
                        className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                          streamQuality === res
                            ? 'bg-cyan-600/20 border-cyan-500 text-cyan-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        {res}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Video Codec */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <label className="text-xs font-bold text-slate-300 block">Video Streaming Codec:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['AV1', 'HEVC', 'H.264'] as const).map(codec => (
                      <button
                        key={codec}
                        onClick={() => setStreamCodec(codec)}
                        className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                          streamCodec === codec
                            ? 'bg-cyan-600/20 border-cyan-500 text-cyan-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        {codec}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Target Bitrate */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">Max Stream Bitrate:</span>
                    <span className="font-mono text-amber-400 font-bold">{bitrateTarget} Mbps</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="100"
                    step="5"
                    value={bitrateTarget}
                    onChange={(e) => setBitrateTarget(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>

                {/* Refresh Rate */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <label className="text-xs font-bold text-slate-300 block">Target Refresh Rate:</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['60', '90', '120', '144'] as const).map(rate => (
                      <button
                        key={rate}
                        onClick={() => setFpsSetting(rate)}
                        className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                          fpsSetting === rate
                            ? 'bg-cyan-600/20 border-cyan-500 text-cyan-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        {rate} FPS
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ray Tracing */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-white block">Ray Tracing Overdrive Mode</span>
                    <span className="text-[11px] text-slate-400">Full path tracing & RT reflections on cloud hardware</span>
                  </div>
                  <button
                    onClick={() => setRayTracing(!rayTracing)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      rayTracing ? 'bg-amber-500 text-black font-black' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {rayTracing ? 'ON (RT Overdrive)' : 'OFF'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default NuageCloudGamingStudio;
