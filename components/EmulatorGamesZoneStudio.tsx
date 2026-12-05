import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Gamepad2,
  Play,
  Pause,
  Download,
  Upload,
  Save,
  RotateCcw,
  Sliders,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Radio,
  Layers,
  Sparkles,
  Zap,
  CheckCircle2,
  Search,
  Monitor,
  Flame,
  ShieldAlert,
  HelpCircle,
  FastForward,
  Rewind,
  Camera,
  FolderOpen,
  Cpu,
  Tv,
  Star,
  Plus,
  Trash2
} from 'lucide-react';

interface RetroConsole {
  id: string;
  name: string;
  shortCode: string;
  year: string;
  icon: string;
  color: string;
  gamesCount: number;
  core: string;
  description: string;
}

const CONSOLES: RetroConsole[] = [
  { id: 'gba', name: 'TrueArtAvatar Pocket32', shortCode: 'TAP32', year: '2001', icon: '🎮', color: 'from-purple-600 to-indigo-600', gamesCount: 1480, core: 'TrueArtAvatar RetroCore32 v0.10.3', description: '32-bit ARM7TDMI handheld powerhouse with 240x160 resolution and stereo sound.' },
  { id: 'snes', name: 'TrueArtAvatar Super16', shortCode: 'TAS16', year: '1990', icon: '🕹️', color: 'from-red-600 to-amber-600', gamesCount: 1750, core: 'TrueArtAvatar SuperCore16 v1.62.3', description: '16-bit legend with Mode 7 pseudo-3D scaling, SPC700 audio, and iconic d-pad controls.' },
  { id: 'n64', name: 'TrueArtAvatar Ultra64', shortCode: 'TAU64', year: '1996', icon: '🎲', color: 'from-emerald-600 to-teal-600', gamesCount: 388, core: 'TrueArtAvatar UltraCore64 2.5', description: '64-bit revolutionary 3D console with analog joystick precision and Z-buffering.' },
  { id: 'genesis', name: 'TrueArtAvatar Mega16', shortCode: 'TAM16', year: '1988', icon: '⚡', color: 'from-blue-600 to-cyan-600', gamesCount: 900, core: 'TrueArtAvatar MegaCore16 v1.7.4', description: '68000 16-bit Blast Processing with YM2612 FM synthesis.' },
  { id: 'ps1', name: 'TrueArtAvatar Disc32', shortCode: 'TAD32', year: '1994', icon: '📀', color: 'from-rose-600 to-pink-600', gamesCount: 1200, core: 'TrueArtAvatar Disc32 HW Core', description: '32-bit CD-ROM pioneer featuring 3D geometry engine and full-motion CD audio.' },
  { id: 'nes', name: 'TrueArtAvatar Retro8', shortCode: 'TAR8', year: '1983', icon: '📺', color: 'from-yellow-600 to-orange-600', gamesCount: 710, core: 'TrueArtAvatar RetroCore8 UE', description: '8-bit 2A03 icon that defined classic home arcade platforming.' },
  { id: 'gbc', name: 'TrueArtAvatar Pocket8C', shortCode: 'TAP8C', year: '1998', icon: '📱', color: 'from-teal-600 to-emerald-600', gamesCount: 580, core: 'TrueArtAvatar PocketCore8 v0.5.0', description: '8-bit color handheld with 56 simultaneous colors from a palette of 32,768.' },
  { id: 'nds', name: 'TrueArtAvatar DualScreen', shortCode: 'TADS', year: '2004', icon: '📖', color: 'from-indigo-600 to-blue-600', gamesCount: 1950, core: 'TrueArtAvatar DualCore v0.9.5', description: 'Dual-screen touch gaming with ARM946E-S processor and microphone input.' }
];

interface RetroGame {
  id: string;
  title: string;
  consoleId: string;
  coverImage: string;
  releaseYear: string;
  genre: string;
  rating: string;
  summary: string;
  defaultCheats: string[];
}

const RETRO_GAMES: RetroGame[] = [
  {
    id: 'pokemon-emerald',
    title: 'Emerald Quest DX',
    consoleId: 'gba',
    coverImage: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=800&auto=format&fit=crop&q=80',
    releaseYear: '2004',
    genre: 'RPG / Adventure',
    rating: '9.8 / 10',
    summary: 'Embark on an emerald frontier journey with double battles and arena challenges in vivid 32-bit color.',
    defaultCheats: ['01FF16D2 - Infinite Master Orbs', '82005274 0001 - Infinite Level Boosts', '01033CD1 - Max Credits 999,999']
  },
  {
    id: 'super-mario-world',
    title: 'Super Jumper World',
    consoleId: 'snes',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
    releaseYear: '1990',
    genre: 'Platformer',
    rating: '9.9 / 10',
    summary: 'Explore Dinosaur Ridge, hidden exits, cape flight stages, and Star Road secret levels.',
    defaultCheats: ['7E0DBE 99 - 99 Lives', '7E0019 02 - Always Cape Mode', '7E0F31 09 - Infinite Star Power']
  },
  {
    id: 'zelda-ocarina',
    title: 'Chronicle of Time 64',
    consoleId: 'n64',
    coverImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
    releaseYear: '1998',
    genre: 'Action-Adventure 3D',
    rating: '10 / 10',
    summary: 'Travel through time, master ancient melodies, and conquer 3D temples with precision swordplay.',
    defaultCheats: ['8011A604 0140 - Infinite Health', '8011A606 01F4 - Max Magic Meter', '8011A608 0063 - Infinite Gems Wallet']
  },
  {
    id: 'sonic-2',
    title: 'Turbo Dash 2',
    consoleId: 'genesis',
    coverImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
    releaseYear: '1992',
    genre: 'Speed Platformer',
    rating: '9.6 / 10',
    summary: 'Blast through Chemical Plant loops with spin dashes and super emerald transformations.',
    defaultCheats: ['FFFF08:0009 - Infinite Lives', 'FFFF20:03E7 - 999 Rings', 'FFFE2F:0001 - Super Hyper Mode']
  },
  {
    id: 'castlevania-sotn',
    title: 'Midnight Keep: Symphony',
    consoleId: 'ps1',
    coverImage: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&auto=format&fit=crop&q=80',
    releaseYear: '1997',
    genre: 'Metroidvania / Gothic Action',
    rating: '9.9 / 10',
    summary: 'Explore the inverted citadel with shape-shifting, relic hunting, and orchestral soundtrack.',
    defaultCheats: ['80097BA0 03E7 - Max HP 999', '80097BA4 03E7 - Max MP 999', '80097C20 0001 - Radiant Blade Unlocked']
  },
  {
    id: 'super-mario-bros-3',
    title: 'Super Hopper Bros. 3',
    consoleId: 'nes',
    coverImage: 'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?w=800&auto=format&fit=crop&q=80',
    releaseYear: '1988',
    genre: 'Platformer',
    rating: '9.8 / 10',
    summary: 'Classic 8-bit platforming with flying suits, world map navigation, and airship boss battles.',
    defaultCheats: ['0736:63 - 99 Lives', '00ED:05 - Always Glide Suit', '05F3:01 - Permanent Star Invincibility']
  },
  {
    id: 'metroid-fusion',
    title: 'Orbital Suit Fusion',
    consoleId: 'gba',
    coverImage: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80',
    releaseYear: '2002',
    genre: 'Sci-Fi Action / Metroidvania',
    rating: '9.7 / 10',
    summary: 'Survive the anomaly outbreak aboard the orbital research station in an agile cybernetic suit.',
    defaultCheats: ['02000000 05DC - Infinite Energy', '02000002 03E7 - 999 Missiles']
  },
  {
    id: 'chrono-trigger',
    title: 'Aether Trigger',
    consoleId: 'snes',
    coverImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    releaseYear: '1995',
    genre: 'JRPG Masterpiece',
    rating: '10 / 10',
    summary: 'Time travel across prehistory, the Middle Ages, and the distant future to save the timeline.',
    defaultCheats: ['7E28E2 7F - 9999 HP Party Lead', '7E28E4 63 - 99 MP Party Lead', '7E2C50 FF - Max Gold 9,999,999']
  }
];

export const EmulatorGamesZoneStudio: React.FC = () => {
  const [selectedConsole, setSelectedConsole] = useState<RetroConsole>(CONSOLES[0]);
  const [selectedGame, setSelectedGame] = useState<RetroGame>(RETRO_GAMES[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [activeSaveSlot, setActiveSaveSlot] = useState(1);
  const [saveStates, setSaveStates] = useState<Record<number, { title: string; time: string; thumb?: string } | null>>({
    1: { title: 'Slot 1: Hoenn Gym 3', time: '10:45 AM' },
    2: null,
    3: null,
    4: null,
    5: null
  });
  const [shaderFilter, setShaderFilter] = useState<'crt' | 'pixel' | 'trinitron' | 'gameboy'>('crt');
  const [aspectRatio, setAspectRatio] = useState<'4:3' | '16:9' | 'pixel-perfect'>('4:3');
  const [cheatCode, setCheatCode] = useState('');
  const [activeCheats, setActiveCheats] = useState<string[]>(RETRO_GAMES[0].defaultCheats);
  const [touchControls, setTouchControls] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [controllerConnected, setControllerConnected] = useState(false);
  const [uploadedRomName, setUploadedRomName] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // In-Game Playable State (Retro Platformer Physics Engine)
  const [playerScore, setPlayerScore] = useState(12400);
  const [playerCoins, setPlayerCoins] = useState(42);
  const [playerLives, setPlayerLives] = useState(3);
  const [timeRemaining, setTimeRemaining] = useState(380);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Controls Tracking
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const gameState = useRef({
    x: 80,
    y: 300,
    vx: 0,
    vy: 0,
    grounded: true,
    facing: 'right' as 'left' | 'right',
    coins: [
      { x: 220, y: 220, collected: false },
      { x: 260, y: 220, collected: false },
      { x: 300, y: 220, collected: false },
      { x: 420, y: 160, collected: false },
      { x: 460, y: 160, collected: false },
      { x: 500, y: 160, collected: false }
    ],
    blocks: [
      { x: 200, y: 260, w: 120, h: 20, type: 'brick' },
      { x: 400, y: 200, w: 140, h: 20, type: 'question' },
      { x: 620, y: 240, w: 100, h: 20, type: 'brick' }
    ],
    enemies: [
      { x: 340, y: 320, vx: -1.2, alive: true },
      { x: 550, y: 320, vx: 1.0, alive: true }
    ]
  });

  // Gamepad Detection
  useEffect(() => {
    const checkGamepad = () => {
      const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
      let found = false;
      for (let i = 0; i < gamepads.length; i++) {
        if (gamepads[i]) {
          found = true;
          break;
        }
      }
      setControllerConnected(found);
    };

    window.addEventListener('gamepadconnected', checkGamepad);
    window.addEventListener('gamepaddisconnected', checkGamepad);
    const interval = setInterval(checkGamepad, 2000);

    return () => {
      window.removeEventListener('gamepadconnected', checkGamepad);
      window.removeEventListener('gamepaddisconnected', checkGamepad);
      clearInterval(interval);
    };
  }, []);

  // Web Audio 8-Bit Chiptune Sound Synthesizer
  const playRetroSound = useCallback((type: 'coin' | 'jump' | 'stomp' | 'fanfare') => {
    if (isMuted) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'coin') {
        // High pitch double chime (B5 -> E6)
        osc.type = 'square';
        osc.frequency.setValueAtTime(987.77, now);
        osc.frequency.setValueAtTime(1318.51, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === 'jump') {
        // Upward pitch sweep
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(450, now + 0.15);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
      } else if (type === 'stomp') {
        // Low crunch
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.14);
      } else if (type === 'fanfare') {
        // Quick 3-note victory
        osc.type = 'square';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        osc.frequency.setValueAtTime(783.99, now + 0.2);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch {
      // Audio fallback
    }
  }, [isMuted]);

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;

      // Jump (Space or Arrow Up or Z)
      if ((e.code === 'Space' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'z') && isPlaying) {
        e.preventDefault();
        const p = gameState.current;
        if (p.grounded) {
          p.vy = -10.5;
          p.grounded = false;
          playRetroSound('jump');
        }
      }

      // Quick Save (F1) / Quick Load (F3)
      if (e.key === 'F1') {
        e.preventDefault();
        handleSaveState();
      }
      if (e.key === 'F3') {
        e.preventDefault();
        handleLoadState();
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
  }, [isPlaying, playRetroSound]);

  // Canvas Retro Game Emulator Physics Loop
  useEffect(() => {
    let animFrame: number;
    let step = 0;

    if (isPlaying && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const p = gameState.current;
      const groundY = 340;

      const loop = () => {
        if (!ctx) return;
        step++;

        // Apply speed multiplier
        const loopsToRun = speedMultiplier;

        for (let l = 0; l < loopsToRun; l++) {
          // Horizontal player movement
          if (keysPressed.current['arrowleft'] || keysPressed.current['a']) {
            p.vx = Math.max(-4.2, p.vx - 0.7);
            p.facing = 'left';
          } else if (keysPressed.current['arrowright'] || keysPressed.current['d']) {
            p.vx = Math.min(4.2, p.vx + 0.7);
            p.facing = 'right';
          } else {
            p.vx *= 0.8;
          }

          p.x += p.vx;
          p.y += p.vy;

          // Gravity
          p.vy += 0.48;

          // Ground collision
          if (p.y >= groundY) {
            p.y = groundY;
            p.vy = 0;
            p.grounded = true;
          }

          // Wall bounds
          if (p.x < 20) p.x = 20;
          if (p.x > canvas.width - 40) p.x = canvas.width - 40;

          // Platform block collisions
          p.blocks.forEach(b => {
            if (p.x + 20 > b.x && p.x < b.x + b.w) {
              // Landing on top of block
              if (p.y >= b.y - 28 && p.y <= b.y - 10 && p.vy > 0) {
                p.y = b.y - 28;
                p.vy = 0;
                p.grounded = true;
              }
              // Hitting head on bottom of block
              if (p.y <= b.y + b.h + 10 && p.y >= b.y + b.h && p.vy < 0) {
                p.vy = 1;
                playRetroSound('stomp');
              }
            }
          });

          // Coin Collection
          p.coins.forEach(c => {
            if (!c.collected && Math.hypot(p.x - c.x, p.y - c.y) < 24) {
              c.collected = true;
              setPlayerCoins(prev => prev + 1);
              setPlayerScore(prev => prev + 200);
              playRetroSound('coin');
            }
          });

          // Enemy Movement & Collision
          p.enemies.forEach(en => {
            if (en.alive) {
              en.x += en.vx;
              if (en.x < 150 || en.x > 600) en.vx *= -1;

              // Check stomp vs damage
              if (Math.abs(p.x - en.x) < 22 && Math.abs(p.y - en.y) < 22) {
                if (p.vy > 0 && p.y < en.y) {
                  // Stomp enemy!
                  en.alive = false;
                  p.vy = -6;
                  setPlayerScore(prev => prev + 500);
                  playRetroSound('stomp');
                }
              }
            }
          });
        }

        // Render Canvas Frame
        ctx.imageSmoothingEnabled = false;

        // Background Color based on console style
        if (shaderFilter === 'gameboy') {
          ctx.fillStyle = '#8bac0f';
        } else {
          ctx.fillStyle = '#5c94fc'; // Classic 8-bit / 16-bit Sky Blue
        }
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Retro Clouds & Hills in Background
        if (shaderFilter !== 'gameboy') {
          // Clouds
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(140, 80, 24, 0, Math.PI * 2);
          ctx.arc(170, 75, 30, 0, Math.PI * 2);
          ctx.arc(200, 80, 24, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(460, 100, 20, 0, Math.PI * 2);
          ctx.arc(485, 95, 26, 0, Math.PI * 2);
          ctx.arc(510, 100, 20, 0, Math.PI * 2);
          ctx.fill();

          // Green Hills
          ctx.fillStyle = '#00a800';
          ctx.beginPath();
          ctx.arc(100, groundY + 28, 90, Math.PI, 0);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(540, groundY + 28, 120, Math.PI, 0);
          ctx.fill();
        }

        // Draw Ground Blocks
        ctx.fillStyle = shaderFilter === 'gameboy' ? '#306230' : '#c84c0c';
        ctx.fillRect(0, groundY + 28, canvas.width, canvas.height - (groundY + 28));

        // Ground Top Border Line
        ctx.fillStyle = shaderFilter === 'gameboy' ? '#0f380f' : '#00a800';
        ctx.fillRect(0, groundY + 28, canvas.width, 6);

        // Draw Brick and Question Blocks
        p.blocks.forEach(b => {
          ctx.fillStyle = shaderFilter === 'gameboy' ? '#306230' : (b.type === 'question' ? '#fc9838' : '#b84418');
          ctx.fillRect(b.x, b.y, b.w, b.h);
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 2;
          ctx.strokeRect(b.x, b.y, b.w, b.h);

          if (b.type === 'question') {
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 14px monospace';
            ctx.fillText('?', b.x + b.w / 2 - 4, b.y + 15);
          }
        });

        // Draw Coins
        p.coins.forEach(c => {
          if (!c.collected) {
            ctx.fillStyle = shaderFilter === 'gameboy' ? '#0f380f' : '#fcd848';
            ctx.beginPath();
            ctx.ellipse(c.x, c.y, 8, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#a87800';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        });

        // Draw Enemies (Goombas)
        p.enemies.forEach(en => {
          if (en.alive) {
            ctx.fillStyle = shaderFilter === 'gameboy' ? '#0f380f' : '#a84000';
            ctx.beginPath();
            ctx.arc(en.x, en.y + 14, 12, Math.PI, 0);
            ctx.lineTo(en.x + 12, en.y + 26);
            ctx.lineTo(en.x - 12, en.y + 26);
            ctx.closePath();
            ctx.fill();

            // Eyes
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(en.x - 6, en.y + 10, 4, 6);
            ctx.fillRect(en.x + 2, en.y + 10, 4, 6);
          }
        });

        // Draw Player Sprite (8-bit / 16-bit Retro Hero)
        const heroColor = shaderFilter === 'gameboy' ? '#0f380f' : '#d82800';
        const overallsColor = shaderFilter === 'gameboy' ? '#306230' : '#0028a8';

        // Cap / Head
        ctx.fillStyle = heroColor;
        ctx.fillRect(p.x - 8, p.y, 16, 10);
        ctx.fillRect(p.x - 4, p.y - 6, 16, 6);

        // Face
        ctx.fillStyle = '#fcb898';
        ctx.fillRect(p.x - 4, p.y + 4, 12, 8);

        // Overalls Body
        ctx.fillStyle = overallsColor;
        ctx.fillRect(p.x - 8, p.y + 12, 16, 12);

        // Shoes
        ctx.fillStyle = '#6c3c00';
        ctx.fillRect(p.x - 10, p.y + 24, 8, 4);
        ctx.fillRect(p.x + 2, p.y + 24, 8, 4);

        // CRT Scanline Shader Overlay
        if (shaderFilter === 'crt') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          for (let y = 0; y < canvas.height; y += 4) {
            ctx.fillRect(0, y, canvas.width, 1.5);
          }
        } else if (shaderFilter === 'trinitron') {
          // Curved Phosphor Glow
          ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
          for (let y = 0; y < canvas.height; y += 3) {
            ctx.fillRect(0, y, canvas.width, 1);
          }
          const vignette = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 180, canvas.width / 2, canvas.height / 2, 400);
          vignette.addColorStop(0, 'rgba(0,0,0,0)');
          vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
          ctx.fillStyle = vignette;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        // Top Retro HUD Overlay
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.fillStyle = shaderFilter === 'gameboy' ? '#0f380f' : '#ffffff';
        ctx.fillText(`HERO`, 40, 25);
        ctx.fillText(`${playerScore.toString().padStart(6, '0')}`, 40, 42);

        ctx.fillText(`COINS`, 220, 25);
        ctx.fillText(`x${playerCoins.toString().padStart(2, '0')}`, 220, 42);

        ctx.fillText(`WORLD`, 380, 25);
        ctx.fillText(`1-1`, 380, 42);

        ctx.fillText(`TIME`, 520, 25);
        ctx.fillText(`${timeRemaining}`, 520, 42);

        animFrame = requestAnimationFrame(loop);
      };

      loop();
    }

    return () => {
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, [isPlaying, shaderFilter, speedMultiplier, playerScore, playerCoins, timeRemaining, playRetroSound]);

  // Save State Handler
  const handleSaveState = () => {
    const timeStr = new Date().toLocaleTimeString();
    setSaveStates(prev => ({
      ...prev,
      [activeSaveSlot]: {
        title: `Slot ${activeSaveSlot}: ${selectedGame.title}`,
        time: timeStr
      }
    }));
    playRetroSound('fanfare');
    setStatusMessage(`Saved Slot ${activeSaveSlot}: ${selectedGame.title} at ${timeStr}.`);
  };

  // Load State Handler
  const handleLoadState = () => {
    const slot = saveStates[activeSaveSlot];
    if (slot) {
      playRetroSound('fanfare');
      setStatusMessage(`Loaded Save State [${slot.title}] saved at ${slot.time}.`);
    } else {
      setStatusMessage(`Slot ${activeSaveSlot} is empty. Save a state first.`);
    }
  };

  // Export Save State to disk
  const handleExportStateFile = () => {
    const data = JSON.stringify({
      game: selectedGame.id,
      console: selectedConsole.id,
      score: playerScore,
      coins: playerCoins,
      slot: activeSaveSlot,
      timestamp: Date.now()
    });
    const blob = new Blob([data], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedGame.id}-slot${activeSaveSlot}.state`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Add Cheat Handler
  const handleAddCheat = () => {
    if (cheatCode.trim()) {
      setActiveCheats(prev => [...prev, cheatCode.trim()]);
      setCheatCode('');
      playRetroSound('fanfare');
    }
  };

  // Handle Custom ROM Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedRomName(file.name);
      setIsPlaying(true);
      playRetroSound('fanfare');
    }
  };

  // Filtered games
  const filteredGames = RETRO_GAMES.filter(g => {
    const matchesConsole = g.consoleId === selectedConsole.id;
    const matchesSearch = g.title.toLowerCase().includes(searchQuery.toLowerCase()) || g.genre.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = selectedGenre === 'All' || g.genre.includes(selectedGenre);
    return matchesConsole && matchesSearch && matchesGenre;
  });

  return (
    <div ref={containerRef} className="flex-1 flex flex-col bg-[#070810] text-slate-100 min-h-screen overflow-y-auto custom-scrollbar font-sans">
      {/* Top Header Bar */}
      <header className="w-full bg-[#0d0e1d]/95 backdrop-blur-md border-b border-slate-800/80 px-6 py-3.5 sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 via-amber-500 to-purple-600 flex items-center justify-center shadow-lg shadow-rose-900/30">
            <Gamepad2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">TrueArtAvatar RetroEmu</h1>
              <span className="text-xs text-slate-500 font-mono">/consoles</span>
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full">
                Universal Retro WebStation
              </span>
            </div>
            <p className="text-xs text-slate-400">
              In-Browser Console Emulation (TAP32, TAS16, TAU64, TAM16, TAD32, TAR8) • WebAssembly Cores • Zero Download Required
            </p>
          </div>
        </div>

        {/* Status Indicators & ROM Loader */}
        <div className="flex items-center gap-3">
          <label className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>Load Custom ROM</span>
            <input type="file" accept=".gba,.sfc,.smc,.nes,.z64,.bin,.zip" className="hidden" onChange={handleFileUpload} />
          </label>

          <div className="bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-xl text-xs font-mono text-emerald-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{selectedConsole.core}</span>
          </div>

          {controllerConnected && (
            <div className="bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 rounded-xl text-xs font-mono text-cyan-300 flex items-center gap-1.5">
              <Gamepad2 className="w-3.5 h-3.5 text-cyan-400" /> Gamepad Ready
            </div>
          )}
        </div>
      </header>

      {/* Console Selector Bar */}
      <div className="bg-[#0a0b16] border-b border-slate-800/80 px-6 py-3 flex items-center gap-3 overflow-x-auto scrollbar-none">
        {CONSOLES.map(consoleItem => {
          const isSelected = selectedConsole.id === consoleItem.id;
          return (
            <button
              key={consoleItem.id}
              onClick={() => {
                setSelectedConsole(consoleItem);
                const matchingGame = RETRO_GAMES.find(g => g.consoleId === consoleItem.id);
                if (matchingGame) setSelectedGame(matchingGame);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 whitespace-nowrap border ${
                isSelected
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 border-purple-400 text-white shadow-lg shadow-purple-900/30 scale-105'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              <span className="text-base">{consoleItem.icon}</span>
              <span>{consoleItem.name}</span>
              <span className="text-[10px] bg-black/40 px-1.5 py-0.5 rounded font-mono opacity-80">
                {consoleItem.gamesCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {statusMessage && (
          <div className="px-4 py-2.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-200 text-xs font-bold flex items-center justify-between">
            <span>{statusMessage}</span>
            <button onClick={() => setStatusMessage(null)} className="text-purple-100 hover:text-white ml-4">Dismiss</button>
          </div>
        )}
        {/* Game Viewport & Emulator HUD */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Viewport Window (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-[#0d0e1f] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
              {/* Emulator Top Bar */}
              <div className="bg-slate-900 border-b border-slate-800 px-5 py-3 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-bold text-white line-clamp-1">
                    {uploadedRomName || selectedGame.title}
                  </span>
                  <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 font-mono rounded">
                    {selectedConsole.shortCode}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-400">
                  {/* Speed Multiplier */}
                  <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
                    <button
                      onClick={() => setSpeedMultiplier(1)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${speedMultiplier === 1 ? 'bg-purple-600 text-white' : 'text-slate-400'}`}
                    >
                      1x
                    </button>
                    <button
                      onClick={() => setSpeedMultiplier(2)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${speedMultiplier === 2 ? 'bg-purple-600 text-white' : 'text-slate-400'}`}
                    >
                      2x
                    </button>
                    <button
                      onClick={() => setSpeedMultiplier(4)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${speedMultiplier === 4 ? 'bg-purple-600 text-white' : 'text-slate-400'}`}
                    >
                      4x
                    </button>
                  </div>

                  <button onClick={() => setIsMuted(!isMuted)} className="hover:text-white transition-colors" title="Toggle Sound">
                    {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-slate-300" />}
                  </button>

                  <button
                    onClick={() => setTouchControls(!touchControls)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                      touchControls ? 'bg-purple-600/20 border-purple-500 text-purple-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Virtual Gamepad
                  </button>
                </div>
              </div>

              {/* Viewport Screen */}
              <div className="aspect-[4/3] w-full bg-black relative flex items-center justify-center overflow-hidden select-none">
                {isPlaying ? (
                  <div className="w-full h-full relative">
                    <canvas ref={canvasRef} width={640} height={480} className="w-full h-full object-contain image-rendering-pixelated" />

                    {/* Virtual Touch D-Pad Overlay for Mobile */}
                    {touchControls && (
                      <div className="absolute inset-0 pointer-events-none p-6 flex justify-between items-end z-20">
                        {/* D-Pad */}
                        <div className="w-36 h-36 rounded-full bg-black/50 backdrop-blur-md border border-white/20 relative flex items-center justify-center pointer-events-auto">
                          <button
                            onMouseDown={() => {
                              const p = gameState.current;
                              if (p.grounded) {
                                p.vy = -10.5;
                                p.grounded = false;
                                playRetroSound('jump');
                              }
                            }}
                            className="absolute top-2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                          >
                            ▲
                          </button>
                          <button
                            onMouseDown={() => { keysPressed.current['arrowleft'] = true; }}
                            onMouseUp={() => { keysPressed.current['arrowleft'] = false; }}
                            className="absolute left-2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                          >
                            ◀
                          </button>
                          <button
                            onMouseDown={() => { keysPressed.current['arrowright'] = true; }}
                            onMouseUp={() => { keysPressed.current['arrowright'] = false; }}
                            className="absolute right-2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                          >
                            ▶
                          </button>
                          <button
                            className="absolute bottom-2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center font-bold text-white text-xs"
                          >
                            ▼
                          </button>
                        </div>

                        {/* A / B Action Buttons */}
                        <div className="flex gap-4 pointer-events-auto">
                          <button
                            onMouseDown={() => {
                              keysPressed.current['arrowleft'] = false;
                              keysPressed.current['arrowright'] = false;
                              playRetroSound('stomp');
                            }}
                            className="w-14 h-14 rounded-full bg-rose-600/90 text-white font-bold flex items-center justify-center shadow-xl border border-rose-400 text-sm active:scale-95"
                          >
                            B
                          </button>
                          <button
                            onMouseDown={() => {
                              const p = gameState.current;
                              if (p.grounded) {
                                p.vy = -10.5;
                                p.grounded = false;
                                playRetroSound('jump');
                              }
                            }}
                            className="w-14 h-14 rounded-full bg-amber-500/90 text-black font-black flex items-center justify-center shadow-xl border border-amber-300 text-sm active:scale-95"
                          >
                            A (Jump)
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-t from-black via-slate-950 to-black">
                    <img
                      src={selectedGame.coverImage}
                      alt={selectedGame.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-25 blur-sm"
                    />

                    <div className="relative z-10 max-w-md space-y-4">
                      <span className="px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-black uppercase tracking-wider rounded-full">
                        In-Browser {selectedConsole.name} Core
                      </span>
                      <h2 className="text-2xl font-black text-white">{selectedGame.title}</h2>
                      <p className="text-xs text-slate-300">{selectedGame.summary}</p>

                      <button
                        onClick={() => {
                          setIsPlaying(true);
                          playRetroSound('fanfare');
                        }}
                        className="px-8 py-3.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white rounded-2xl font-black text-xs shadow-2xl shadow-purple-900/40 transition-all flex items-center justify-center gap-2 mx-auto scale-105"
                      >
                        <Play className="w-4 h-4 fill-white" /> Launch Game Core
                      </button>

                      <div className="text-[11px] text-slate-400 flex items-center justify-center gap-3 pt-2">
                        <span>⌨️ Controls: Arrow Keys to move</span>
                        <span>Space / Z to jump</span>
                        <span>F1 Save / F3 Load</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Quick Controls Bar */}
              <div className="bg-slate-950 p-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveState}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md transition-all"
                  >
                    <Save className="w-3.5 h-3.5" /> Save State
                  </button>

                  <button
                    onClick={handleLoadState}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl font-bold flex items-center gap-1.5 transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Load State
                  </button>

                  <button
                    onClick={handleExportStateFile}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl font-bold flex items-center gap-1.5 text-[11px]"
                    title="Export State File (.state)"
                  >
                    <Download className="w-3.5 h-3.5" /> Export .state
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Save Slot:</span>
                  {[1, 2, 3, 4, 5].map(slot => (
                    <button
                      key={slot}
                      onClick={() => setActiveSaveSlot(slot)}
                      className={`px-3 py-1 rounded-lg font-bold border transition-all ${
                        activeSaveSlot === slot
                          ? 'bg-purple-600/30 border-purple-500 text-purple-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Controls: Shaders & Cheat Code Manager (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Shaders & Visual Filters */}
            <div className="bg-[#0d0e1f] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Monitor className="w-4 h-4 text-purple-400" /> Display Shader Filter
              </h3>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'crt', label: 'CRT Scanlines' },
                  { id: 'trinitron', label: 'Arcade Curved CRT' },
                  { id: 'gameboy', label: 'Handheld LCD' },
                  { id: 'pixel', label: 'Raw Pixels' }
                ].map(sh => (
                  <button
                    key={sh.id}
                    onClick={() => setShaderFilter(sh.id as any)}
                    className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all ${
                      shaderFilter === sh.id
                        ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {sh.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cheat Code Injector */}
            <div className="bg-[#0d0e1f] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> TrueArtAvatar RetroEmu Cheat Engine
              </h3>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={cheatCode}
                  onChange={e => setCheatCode(e.target.value)}
                  placeholder="Enter Hex / RAW cheat code..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-amber-500 outline-none font-mono"
                />
                <button
                  onClick={handleAddCheat}
                  className="px-3 py-2 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-xl text-xs transition-all shrink-0"
                >
                  Inject
                </button>
              </div>

              <div className="space-y-1.5 text-xs max-h-48 overflow-y-auto custom-scrollbar">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Active Cheats:</span>
                {activeCheats.map((c, idx) => (
                  <div key={idx} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-emerald-400 font-mono text-[11px] flex justify-between items-center">
                    <span className="truncate">{c}</span>
                    <button
                      onClick={() => setActiveCheats(prev => prev.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 ml-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* System Core Specs */}
            <div className="bg-[#0d0e1f] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" /> Hardware Architecture
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">{selectedConsole.description}</p>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] space-y-1 font-mono text-slate-300">
                <div className="flex justify-between">
                  <span>Release Year:</span>
                  <span className="text-amber-400">{selectedConsole.year}</span>
                </div>
                <div className="flex justify-between">
                  <span>Web Core:</span>
                  <span className="text-emerald-400">{selectedConsole.core}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Console ROM Library Grid */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-rose-400" /> Popular {selectedConsole.name} Retro Titles
              </h2>
              <p className="text-xs text-slate-400">Click any title to load into the browser emulator core</p>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search retro games..."
                className="bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredGames.map(game => (
              <div
                key={game.id}
                onClick={() => {
                  setSelectedGame(game);
                  setActiveCheats(game.defaultCheats);
                  setIsPlaying(true);
                  playRetroSound('fanfare');
                }}
                className={`p-4 rounded-2xl border bg-[#0d0e1f] hover:border-purple-500 cursor-pointer transition-all flex flex-col justify-between group ${
                  selectedGame.id === game.id ? 'border-purple-500 ring-1 ring-purple-500' : 'border-slate-800'
                }`}
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-black mb-3 relative">
                  <img src={game.coverImage} alt={game.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <div className="absolute top-2 left-2 bg-black/80 px-2 py-0.5 rounded text-[10px] font-bold text-amber-400 border border-amber-500/30">
                    {game.releaseYear}
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-white line-clamp-1">{game.title}</h3>
                  <p className="text-[10px] text-slate-400">{game.genre}</p>
                </div>

                <button className="w-full py-2 bg-slate-900 group-hover:bg-purple-600 text-slate-300 group-hover:text-white rounded-xl text-xs font-bold transition-all mt-3">
                  Play Game →
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default EmulatorGamesZoneStudio;
