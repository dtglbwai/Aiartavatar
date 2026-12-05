import React, { useState, useRef, useEffect } from 'react';
import { ChatMode } from '../types';

interface CreatorTrioStudioProps {
  onBack?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToAestheticFonts?: () => void;
  onNavigateToCampaignAuto?: () => void;
  onNavigateToCommandLine?: () => void;
}

export type ActiveTrioTab =
  | 'overview'
  | 'ideogram_engine'
  | 'krea_canvas'
  | 'napkin_diagrams'
  | 'viral_reel_builder';

export interface IdeogramPreset {
  id: string;
  name: string;
  textSnippet: string;
  style: string;
  category: '3D Chrome' | 'Neon Sign' | 'Vintage Badge' | 'Gold Luxury' | 'Street Graffiti' | 'Holographic' | 'Y2K Cyber';
  gradient: string;
  textColor: string;
  bgDesc: string;
  prompt: string;
  aspectRatio: string;
  fontSize: number;
  kerning: number;
  glowIntensity: number;
}

export interface ParsedDiagramNode {
  id: string;
  number: number;
  title: string;
  desc: string;
  icon: string;
  badge: string;
  tagColor: string;
}

const SAMPLE_IDEOGRAM_PRESETS: IdeogramPreset[] = [
  {
    id: 'ideo-1',
    name: '3D Chrome Liquid Typography',
    textSnippet: 'FUTURE TECH',
    style: 'Hyper-reflective chrome lettering, liquid mercury edges, iridescent purple rim lighting, 8k render',
    category: '3D Chrome',
    gradient: 'from-purple-950 via-indigo-950 to-black',
    textColor: 'text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-200 to-indigo-400',
    bgDesc: 'Glossy dark obsidian floor with purple reflections',
    prompt: 'A bold 3D typographic render of the text "FUTURE TECH" in liquid chrome with lavender reflections and volumetric rim lighting',
    aspectRatio: '1:1',
    fontSize: 52,
    kerning: 3,
    glowIntensity: 75,
  },
  {
    id: 'ideo-2',
    name: 'Cyberpunk Tokyo Neon Sign',
    textSnippet: 'NEO TOKYO 2026',
    style: 'Glowing neon gas tubes, misty rain reflections on asphalt, cyan and hot pink glow',
    category: 'Neon Sign',
    gradient: 'from-[#050014] via-[#150228] to-[#01091a]',
    textColor: 'text-cyan-300 drop-shadow-[0_0_20px_#06b6d4]',
    bgDesc: 'Night alley with misty rain and neon billboard glow',
    prompt: 'A photorealistic neon sign hanging on a rainy alley brick wall glowing with the words "NEO TOKYO 2026" in vibrant cyan and magenta',
    aspectRatio: '16:9',
    fontSize: 44,
    kerning: 4,
    glowIntensity: 90,
  },
  {
    id: 'ideo-3',
    name: 'Vintage Letterpress Artisan Badge',
    textSnippet: 'ORIGINAL CRAFT',
    style: 'Deep embossed textured paper, gold foil stamping, artisanal serif typography, warm grain',
    category: 'Vintage Badge',
    gradient: 'from-[#1a140f] via-[#2a1d13] to-[#0d0a07]',
    textColor: 'text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]',
    bgDesc: 'Textured handmade kraft paper with stamped wax seal',
    prompt: 'Vintage artisanal logo badge embossed on heavy cotton paper with gold foil typography reading "ORIGINAL CRAFT"',
    aspectRatio: '1:1',
    fontSize: 46,
    kerning: 2,
    glowIntensity: 40,
  },
  {
    id: 'ideo-4',
    name: 'Holographic Glassmorphism',
    textSnippet: 'INTELLIGENCE',
    style: 'Frosted acrylic glass, rainbow chromatic aberration, translucent layers, modern sans-serif',
    category: 'Holographic',
    gradient: 'from-[#0d1424] via-[#1a233a] to-[#080c16]',
    textColor: 'text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-teal-200 to-indigo-200',
    bgDesc: 'Floating glass panes with prism refractions',
    prompt: 'Floating frosted glass typography with the word "INTELLIGENCE" refracts iridescent prism light in ultra-clean minimalist studio',
    aspectRatio: '9:16',
    fontSize: 40,
    kerning: 5,
    glowIntensity: 65,
  },
];

const DEFAULT_DIAGRAM_TEXT = `3 AI Tools Every Content Creator Should Know in 2026:

1. TrueArtAvatar TypeGen: Creates pixel-perfect typography, 3D text art, logos, and VidChannel thumbnails without garbled letters.
2. TrueArtAvatar SketchLatent: Real-time generative sketch-to-image canvas and 4K ultra-sharp texture upscaler.
3. TrueArtAvatar DiaGen: Instantly turns articles, notes, and raw text into shareable vector infographics and mindmaps.`;

export const CreatorTrioStudio: React.FC<CreatorTrioStudioProps> = ({
  onBack,
  onNavigateToRemotion,
  onNavigateToAestheticFonts,
  onNavigateToCampaignAuto,
  onNavigateToCommandLine,
}) => {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<ActiveTrioTab>('overview');

  // ==========================================
  // 1. IDEOGRAM ENGINE STATE
  // ==========================================
  const [ideoText, setIdeoText] = useState('CREATOR TOOLS');
  const [ideoPrompt, setIdeoPrompt] = useState('Bold 3D typography logo in reflective gold chrome with purple neon glow');
  const [ideoStyle, setIdeoStyle] = useState<'3D Chrome' | 'Neon Sign' | 'Vintage Badge' | 'Gold Luxury' | 'Street Graffiti' | 'Holographic' | 'Y2K Cyber'>('3D Chrome');
  const [ideoAspectRatio, setIdeoAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:5'>('1:1');
  const [ideoFontSize, setIdeoFontSize] = useState(48);
  const [ideoKerning, setIdeoKerning] = useState(2);
  const [ideoGlow, setIdeoGlow] = useState(70);
  const [isIdeoGenerating, setIsIdeoGenerating] = useState(false);
  const [ideoGenerations, setIdeoGenerations] = useState<IdeogramPreset[]>(SAMPLE_IDEOGRAM_PRESETS);
  const [selectedIdeoPreset, setSelectedIdeoPreset] = useState<IdeogramPreset>(SAMPLE_IDEOGRAM_PRESETS[0]);
  const ideogramCanvasPreviewRef = useRef<HTMLDivElement | null>(null);

  // ==========================================
  // 2. KREA AI REAL-TIME CANVAS STATE
  // ==========================================
  const sketchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const latentCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#a855f7');
  const [brushSize, setBrushSize] = useState(14);
  const [toolMode, setToolMode] = useState<'brush' | 'eraser' | 'circle' | 'rect' | 'fill'>('brush');
  const [kreaPrompt, setKreaPrompt] = useState('A cybernetic neon owl perched on a futuristic skyscraper, 4k concept art, cinematic lighting');
  const [aiStrength, setAiStrength] = useState(75);
  const [renderSeed, setRenderSeed] = useState(42069);
  const [kreaMode, setKreaMode] = useState<'realtime_canvas' | 'upscaler_enhancer'>('realtime_canvas');
  const [upscaleFactor, setUpscaleFactor] = useState<'2x' | '4x' | '8x Ultra'>('4x');
  const [enhanceSplit, setEnhanceSplit] = useState(50);
  const [isLiveRendering, setIsLiveRendering] = useState(false);
  const [strokeCount, setStrokeCount] = useState(2);

  // Initialize and redraw Latent Live Canvas whenever sketch changes
  const updateLatentCanvas = () => {
    const sCanvas = sketchCanvasRef.current;
    const lCanvas = latentCanvasRef.current;
    if (!sCanvas || !lCanvas) return;
    const lCtx = lCanvas.getContext('2d');
    if (!lCtx) return;

    // Simulate real-time diffusion synthesis based on sketch + prompt + strength
    setIsLiveRendering(true);

    // Render high-detail synthetic AI background
    const grad = lCtx.createRadialGradient(
      lCanvas.width / 2,
      lCanvas.height / 2,
      20,
      lCanvas.width / 2,
      lCanvas.height / 2,
      lCanvas.width * 0.7
    );
    grad.addColorStop(0, '#1e1035');
    grad.addColorStop(0.5, '#0c081e');
    grad.addColorStop(1, '#020208');
    lCtx.fillStyle = grad;
    lCtx.fillRect(0, 0, lCanvas.width, lCanvas.height);

    // Draw grid lines
    lCtx.strokeStyle = 'rgba(6, 182, 212, 0.12)';
    lCtx.lineWidth = 1;
    for (let x = 0; x < lCanvas.width; x += 30) {
      lCtx.beginPath();
      lCtx.moveTo(x, 0);
      lCtx.lineTo(x, lCanvas.height);
      lCtx.stroke();
    }
    for (let y = 0; y < lCanvas.height; y += 30) {
      lCtx.beginPath();
      lCtx.moveTo(0, y);
      lCtx.lineTo(lCanvas.width, y);
      lCtx.stroke();
    }

    // Blend user sketch with neural blur & chromatic glow
    lCtx.save();
    lCtx.globalAlpha = aiStrength / 100;
    lCtx.filter = 'blur(4px) brightness(1.4) contrast(1.2)';
    lCtx.drawImage(sCanvas, 0, 0, lCanvas.width, lCanvas.height);
    lCtx.restore();

    // Sharp overlay
    lCtx.save();
    lCtx.globalAlpha = 0.85;
    lCtx.drawImage(sCanvas, 0, 0, lCanvas.width, lCanvas.height);
    lCtx.restore();

    // Neural particle sprinkles
    lCtx.fillStyle = '#06b6d4';
    for (let i = 0; i < 24; i++) {
      const px = (Math.sin(renderSeed + i * 4.3) * 0.5 + 0.5) * lCanvas.width;
      const py = (Math.cos(renderSeed + i * 2.7) * 0.5 + 0.5) * lCanvas.height;
      const rad = 2 + (i % 3);
      lCtx.beginPath();
      lCtx.arc(px, py, rad, 0, Math.PI * 2);
      lCtx.fill();
    }

    // Watermark tag
    lCtx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    lCtx.font = '10px monospace';
    lCtx.fillText(`TRUEARTAVATAR SKETCHLATENT • SEED #${renderSeed} • ${aiStrength}% INFLUENCE`, 12, lCanvas.height - 12);

    setTimeout(() => setIsLiveRendering(false), 50);
  };

  // Initialize Canvas
  useEffect(() => {
    if (activeTab === 'krea_canvas' && sketchCanvasRef.current) {
      const canvas = sketchCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0a0d18';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Draw initial sample shape
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(160, 160, 65, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(100, 240);
        ctx.lineTo(380, 240);
        ctx.stroke();

        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.arc(310, 150, 40, 0, Math.PI * 2);
        ctx.fill();

        updateLatentCanvas();
      }
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'krea_canvas') {
      updateLatentCanvas();
    }
  }, [aiStrength, renderSeed, kreaPrompt]);

  // Drawing Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = sketchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (toolMode === 'brush') {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    } else if (toolMode === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.strokeStyle = '#0a0d18';
      ctx.lineWidth = brushSize * 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    } else if (toolMode === 'circle') {
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = brushSize;
      ctx.beginPath();
      ctx.arc(x, y, 40, 0, Math.PI * 2);
      ctx.stroke();
    } else if (toolMode === 'rect') {
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = brushSize;
      ctx.strokeRect(x - 30, y - 30, 60, 60);
    } else if (toolMode === 'fill') {
      ctx.fillStyle = brushColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    setIsDrawing(true);
    setStrokeCount((prev) => prev + 1);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if (toolMode !== 'brush' && toolMode !== 'eraser') return;
    const canvas = sketchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      updateLatentCanvas();
    }
  };

  const clearCanvas = () => {
    const canvas = sketchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0a0d18';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    updateLatentCanvas();
  };

  // Download Canvas as PNG
  const downloadSketchImage = () => {
    const lCanvas = latentCanvasRef.current;
    if (!lCanvas) return;
    const url = lCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `trueartavatar-sketchlatent-${Date.now()}.png`;
    a.click();
  };

  // ==========================================
  // 3. DIAGEN TEXT-TO-DIAGRAM GENERATOR STATE & PARSER
  // ==========================================
  const [napkinInputText, setNapkinInputText] = useState(DEFAULT_DIAGRAM_TEXT);
  const [diagramType, setDiagramType] = useState<'3_pillars' | 'process_flow' | 'flywheel' | 'comparison' | 'mindmap'>('3_pillars');
  const [diagramTheme, setDiagramTheme] = useState<'obsidian_cyber' | 'clean_minimal' | 'sunset_coral' | 'emerald_tech' | 'neon_matrix'>('obsidian_cyber');
  const [diagramTitle, setDiagramTitle] = useState('3 AI Tools Every Creator Should Know');
  const [parsedNodes, setParsedNodes] = useState<ParsedDiagramNode[]>([
    {
      id: 'node-1',
      number: 1,
      title: 'TrueArtAvatar TypeGen',
      desc: 'Creates pixel-perfect typography, 3D text art, logos, and VidChannel thumbnails without garbled letters.',
      icon: '🔤',
      badge: 'FLAWLESS TEXT',
      tagColor: 'amber',
    },
    {
      id: 'node-2',
      number: 2,
      title: 'TrueArtAvatar SketchLatent',
      desc: 'Real-time generative sketch-to-image canvas and 4K ultra-sharp texture upscaler.',
      icon: '⚡',
      badge: '0ms LATENT CANVAS',
      tagColor: 'cyan',
    },
    {
      id: 'node-3',
      number: 3,
      title: 'TrueArtAvatar DiaGen',
      desc: 'Instantly turns articles, notes, and raw text into shareable vector infographics and mindmaps.',
      icon: '📊',
      badge: 'TEXT ➔ VISUALS',
      tagColor: 'emerald',
    },
  ]);

  // Real-time Text Parser for Napkin
  const handleParseDiagramText = (rawText: string) => {
    setNapkinInputText(rawText);
    const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;

    // Determine title if top line has header syntax or colon
    let firstLine = lines[0].replace(/^#+\s*/, '').replace(/:$/, '');
    if (firstLine.length < 60) {
      setDiagramTitle(firstLine);
    }

    const items: ParsedDiagramNode[] = [];
    const iconList = ['🔤', '⚡', '📊', '🚀', '💎', '🎯', '🔥', '⚙️', '💡', '🏆'];
    const colorList = ['amber', 'cyan', 'emerald', 'purple', 'pink', 'indigo', 'rose'];

    let itemIndex = 1;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      // Check if numbered or bulleted
      const match = line.match(/^(\d+[\.\)]|\*|\-)\s*(.+)/);
      if (match) {
        const content = match[2];
        const colonSplit = content.split(/:\s*(.+)/);
        let nodeTitle = `Step ${itemIndex}`;
        let nodeDesc = content;
        if (colonSplit.length > 1) {
          nodeTitle = colonSplit[0].trim();
          nodeDesc = colonSplit[1].trim();
        } else {
          // split first few words
          const words = content.split(' ');
          if (words.length > 3) {
            nodeTitle = words.slice(0, 3).join(' ');
            nodeDesc = words.slice(3).join(' ');
          }
        }

        items.push({
          id: `node-${itemIndex}`,
          number: itemIndex,
          title: nodeTitle,
          desc: nodeDesc,
          icon: iconList[(itemIndex - 1) % iconList.length],
          badge: `STAGE #${itemIndex}`,
          tagColor: colorList[(itemIndex - 1) % colorList.length],
        });
        itemIndex++;
      }
    }

    if (items.length >= 2) {
      setParsedNodes(items);
    }
  };

  // Generate SVG Code string for download
  const generateDiagramSvg = () => {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" width="1000" height="600">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#070a14" />
      <stop offset="50%" stop-color="#0e1526" />
      <stop offset="100%" stop-color="#04060a" />
    </linearGradient>
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#151b2e" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#0a0d18" stop-opacity="0.9" />
    </linearGradient>
  </defs>
  <rect width="1000" height="600" rx="24" fill="url(#bgGrad)" stroke="#38bdf8" stroke-width="2"/>
  <text x="500" y="70" text-anchor="middle" fill="#38bdf8" font-size="14" font-family="monospace" font-weight="bold" letter-spacing="4">TRUEARTAVATAR DIAGEN VECTOR INFOGRAPHIC</text>
  <text x="500" y="110" text-anchor="middle" fill="#ffffff" font-size="26" font-family="sans-serif" font-weight="900">${diagramTitle}</text>
  ${parsedNodes
    .slice(0, 4)
    .map((node, i) => {
      const colWidth = 270;
      const x = 60 + i * (colWidth + 25);
      return `
    <g transform="translate(${x}, 160)">
      <rect width="${colWidth}" height="320" rx="16" fill="url(#cardGrad)" stroke="#6366f1" stroke-width="1.5"/>
      <circle cx="45" cy="50" r="24" fill="#38bdf8" fill-opacity="0.2"/>
      <text x="45" y="58" text-anchor="middle" font-size="22">${node.icon}</text>
      <text x="85" y="45" fill="#a855f7" font-size="11" font-family="monospace" font-weight="bold">TOOL #${node.number}</text>
      <text x="85" y="65" fill="#ffffff" font-size="16" font-family="sans-serif" font-weight="bold">${node.title}</text>
      <foreignObject x="25" y="95" width="220" height="200">
        <p xmlns="http://www.w3.org/1999/xhtml" style="color:#cbd5e1;font-size:12px;font-family:sans-serif;line-height:1.5;">${node.desc}</p>
      </foreignObject>
    </g>`;
    })
    .join('')}
  <text x="500" y="550" text-anchor="middle" fill="#94a3b8" font-size="12" font-family="monospace">Generated via TrueArtAvatar DiaGen Visualizer • TrioKit Suite</text>
</svg>`;
  };

  const downloadSvgFile = () => {
    const svgData = generateDiagramSvg();
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trueartavatar-diagen-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ==========================================
  // 4. VIRAL REEL / SHORTS BUILDER STATE
  // ==========================================
  const [isPlayingReel, setIsPlayingReel] = useState(false);
  const [reelCurrentTime, setReelCurrentTime] = useState(0);
  const [captionStyle, setCaptionStyle] = useState<'hormozi' | 'cyber_neon' | 'high_contrast'>('hormozi');
  const [reelVolume, setReelVolume] = useState(80);
  const reelIntervalRef = useRef<any>(null);

  const REEL_SCENES = [
    {
      id: 's1',
      startSec: 0,
      endSec: 5,
      hook: '🚨 3 AI TOOLS YOU MUST KNOW! 🤯',
      spokenText: 'Stop wasting 5 hours on content creation! Here are 3 insane AI tools that feel like pure cheat codes.',
      toolName: 'THE CREATOR STACK',
      toolIcon: '⚡',
      bgGradient: 'from-rose-950 via-purple-950 to-black',
      badge: 'TOP TREND 2026',
    },
    {
      id: 's2',
      startSec: 5,
      endSec: 13,
      hook: '1. TRUEARTAVATAR TYPEGEN 🔤 (PERFECT TEXT)',
      spokenText: 'Number one is TrueArtAvatar TypeGen. Unlike older image tools that mess up letters, this creates pixel-perfect typography, 3D text logos, and VidChannel thumbnails instantly.',
      toolName: 'TYPEGEN ENGINE',
      toolIcon: '🔤',
      bgGradient: 'from-amber-950 via-purple-950 to-black',
      badge: 'TEXT IN IMAGE',
    },
    {
      id: 's3',
      startSec: 13,
      endSec: 21,
      hook: '2. SKETCHLATENT ⚡ (REAL-TIME SKETCH)',
      spokenText: 'Number two is TrueArtAvatar SketchLatent. It turns rough doodles into 4K photorealistic art in real-time, plus enhances blurry footage into ultra-HD.',
      toolName: 'SKETCHLATENT REALTIME',
      toolIcon: '🎨',
      bgGradient: 'from-cyan-950 via-indigo-950 to-black',
      badge: 'REALTIME 4K CANVAS',
    },
    {
      id: 's4',
      startSec: 21,
      endSec: 27,
      hook: '3. DIAGEN AI 📈 (TEXT ➔ DIAGRAMS)',
      spokenText: 'And number three is TrueArtAvatar DiaGen. Just paste any paragraph or article, and it turns it into high-converting visual diagrams, flowcharts, and carousels.',
      toolName: 'DIAGEN INFOGRAPHICS',
      toolIcon: '📊',
      bgGradient: 'from-emerald-950 via-slate-900 to-black',
      badge: 'TEXT TO VISUALS',
    },
    {
      id: 's5',
      startSec: 27,
      endSec: 30,
      hook: '🔖 SAVE & SHARE THIS REEL! 🚀',
      spokenText: 'Bookmark this video for your next project, and share this with a creator friend who needs to level up!',
      toolName: 'TRUEARTAVATAR LABS',
      toolIcon: '🚀',
      bgGradient: 'from-pink-950 via-purple-950 to-black',
      badge: 'VIRAL ENGAGEMENT',
    },
  ];

  const currentReelScene =
    REEL_SCENES.find((s) => reelCurrentTime >= s.startSec && reelCurrentTime < s.endSec) || REEL_SCENES[0];

  useEffect(() => {
    if (isPlayingReel) {
      reelIntervalRef.current = setInterval(() => {
        setReelCurrentTime((prev) => {
          if (prev >= 30) {
            return 0;
          }
          return Number((prev + 0.5).toFixed(1));
        });
      }, 500);
    } else {
      if (reelIntervalRef.current) clearInterval(reelIntervalRef.current);
    }
    return () => {
      if (reelIntervalRef.current) clearInterval(reelIntervalRef.current);
    };
  }, [isPlayingReel]);

  // Copy Feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const handleCopy = (content: string, key: string) => {
    navigator.clipboard.writeText(content);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Run Ideogram Generation Simulation
  const handleGenerateIdeogram = async () => {
    setIsIdeoGenerating(true);
    await new Promise((r) => setTimeout(r, 900));
    const newPreset: IdeogramPreset = {
      id: 'custom-' + Date.now(),
      name: `${ideoStyle}: ${ideoText}`,
      textSnippet: ideoText.toUpperCase(),
      style: ideoPrompt,
      category: ideoStyle,
      gradient:
        ideoStyle === '3D Chrome'
          ? 'from-purple-950 via-indigo-950 to-black'
          : ideoStyle === 'Neon Sign'
          ? 'from-[#050014] via-[#150228] to-[#01091a]'
          : ideoStyle === 'Gold Luxury'
          ? 'from-[#1c160c] via-[#2d2212] to-[#0d0a07]'
          : ideoStyle === 'Y2K Cyber'
          ? 'from-[#1a052e] via-[#091b3a] to-[#02050f]'
          : 'from-[#0d1424] via-[#1a233a] to-[#080c16]',
      textColor:
        ideoStyle === '3D Chrome'
          ? 'text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-200 to-indigo-400 drop-shadow-[0_10px_20px_rgba(99,102,241,0.5)]'
          : ideoStyle === 'Neon Sign'
          ? 'text-cyan-300 drop-shadow-[0_0_20px_#06b6d4]'
          : ideoStyle === 'Gold Luxury'
          ? 'text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]'
          : 'text-pink-300 drop-shadow-[0_0_15px_#ec4899]',
      bgDesc: 'Custom AI Generated Canvas',
      prompt: ideoPrompt,
      aspectRatio: ideoAspectRatio,
      fontSize: ideoFontSize,
      kerning: ideoKerning,
      glowIntensity: ideoGlow,
    };
    setIdeoGenerations([newPreset, ...ideoGenerations]);
    setSelectedIdeoPreset(newPreset);
    setIsIdeoGenerating(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#05070d] text-gray-100 overflow-hidden font-sans selection:bg-purple-500 selection:text-white">
      {/* ============================================================ */}
      {/* TOP HEADER */}
      {/* ============================================================ */}
      <header className="border-b border-gray-800/80 bg-[#080b14] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Studio Hub"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 via-purple-600 to-cyan-500 text-white shadow-lg shadow-purple-500/25">
              <span className="font-mono text-base font-black">⚡3x</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-purple-400">
                  TRUEARTAVATAR TRIOKIT SUITE
                </span>
                <span className="px-2 py-0.2 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold">
                  TYPEGEN • SKETCHLATENT • DIAGEN
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Text-in-Image Typography, Real-Time Latent Canvas & AI Infographic Generator</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Action Links */}
        <div className="flex items-center gap-2.5">
          {onNavigateToCommandLine && (
            <button
              onClick={onNavigateToCommandLine}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>💻</span> TrueArtAvatar TermCLI
            </button>
          )}
          {onNavigateToAestheticFonts && (
            <button
              onClick={onNavigateToAestheticFonts}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-purple-500/60 text-xs font-semibold text-gray-300 hover:text-purple-300 transition flex items-center gap-1.5"
            >
              <span>🔤</span> TrueArtAvatar TypeStyle
            </button>
          )}
          {onNavigateToRemotion && (
            <button
              onClick={onNavigateToRemotion}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-500/60 text-xs font-semibold text-gray-300 hover:text-indigo-300 transition flex items-center gap-1.5"
            >
              <span>🎬</span> TrueArtAvatar CodeVid
            </button>
          )}
          {onNavigateToCampaignAuto && (
            <button
              onClick={onNavigateToCampaignAuto}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-rose-500/60 text-xs font-semibold text-gray-300 hover:text-rose-300 transition flex items-center gap-1.5"
            >
              <span>⚡</span> TrueArtAvatar AutoCampaign
            </button>
          )}
        </div>
      </header>

      {/* ============================================================ */}
      {/* NAVIGATION TABS */}
      {/* ============================================================ */}
      <nav className="bg-[#080a13] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'overview', label: '🚀 TrioKit Overview & Hub', badge: 'Stack' },
            { id: 'ideogram_engine', label: '🔤 TrueArtAvatar TypeGen (Text & 3D Typography)', badge: 'Flawless Text' },
            { id: 'krea_canvas', label: '🎨 TrueArtAvatar SketchLatent (Real-Time Canvas)', badge: '0ms Latency' },
            { id: 'napkin_diagrams', label: '📊 TrueArtAvatar DiaGen (Text ➔ Infographics)', badge: 'Vector SVG' },
            { id: 'viral_reel_builder', label: '🎬 9:16 Viral Reel Storyboard (Studio Kit)', badge: 'Ready to Render' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 text-white shadow-md shadow-purple-500/25'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-extrabold uppercase">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-gray-400 hidden lg:block">
          All-in-One: <span className="text-emerald-400">TypeGen v2 + SketchLatent + DiaGen Engine</span>
        </div>
      </nav>

      {/* ============================================================ */}
      {/* MAIN WORKSPACE BODY */}
      {/* ============================================================ */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 0: OVERVIEW & CREATOR STACK HUB */}
        {/* ============================================================ */}
        {activeTab === 'overview' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Hero Banner */}
            <div className="rounded-3xl bg-gradient-to-r from-purple-950 via-indigo-950 to-black border border-purple-500/30 p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 font-mono text-xs font-bold border border-purple-500/30">
                  <span>🚨 3 STUDIO ENGINES EVERY CONTENT CREATOR SHOULD KNOW</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                  The Essential Creator Trio: <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-400 to-cyan-400">TrueArtAvatar TypeGen, SketchLatent & DiaGen</span>
                </h1>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Supercharge your entire production pipeline. Generate pixel-perfect 3D typographic logos, draw in real-time with zero-latency generative synthesis, and transform raw text notes into high-converting visual infographics.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => setActiveTab('viral_reel_builder')}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-xs shadow-lg shadow-purple-600/30 hover:scale-105 transition"
                  >
                    🎬 Launch 9:16 Viral Reel Storyboard
                  </button>
                  <button
                    onClick={() => setActiveTab('ideogram_engine')}
                    className="px-4 py-2.5 rounded-xl bg-gray-900 border border-gray-700 text-gray-200 hover:text-white font-bold text-xs transition"
                  >
                    🔤 Open TypeGen Engine
                  </button>
                  <button
                    onClick={() => setActiveTab('krea_canvas')}
                    className="px-4 py-2.5 rounded-xl bg-gray-900 border border-gray-700 text-gray-200 hover:text-white font-bold text-xs transition"
                  >
                    🎨 Open SketchLatent Canvas
                  </button>
                </div>
              </div>
            </div>

            {/* 3 Pillar Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: TypeGen */}
              <div
                onClick={() => setActiveTab('ideogram_engine')}
                className="p-6 rounded-3xl bg-[#0b0e1a] border border-amber-500/30 hover:border-amber-500/60 transition cursor-pointer flex flex-col justify-between group shadow-xl"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-300 flex items-center justify-center text-2xl">
                      🔤
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                      PIXEL-PERFECT TEXT
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition">
                    1. TrueArtAvatar TypeGen Engine
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Solves the #1 problem with generative images: garbled text. Generates flawless 3D typography, apparel graphic prints, VidChannel thumbnails, and neon signs with exact spelling.
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-gray-800 flex items-center justify-between text-xs text-amber-400 font-bold">
                  <span>Open Text-in-Image Studio</span>
                  <span>→</span>
                </div>
              </div>

              {/* Card 2: SketchLatent */}
              <div
                onClick={() => setActiveTab('krea_canvas')}
                className="p-6 rounded-3xl bg-[#0b0e1a] border border-cyan-500/30 hover:border-cyan-500/60 transition cursor-pointer flex flex-col justify-between group shadow-xl"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 flex items-center justify-center text-2xl">
                      ⚡
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">
                      REALTIME LATENT CANVAS
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition">
                    2. TrueArtAvatar SketchLatent Studio
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Interactive brush & shape canvas that translates your rough sketches into photorealistic 4K concept art with zero latency, plus a neural image enhancer and 4K upscaler.
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-gray-800 flex items-center justify-between text-xs text-cyan-400 font-bold">
                  <span>Launch Real-Time Canvas</span>
                  <span>→</span>
                </div>
              </div>

              {/* Card 3: DiaGen */}
              <div
                onClick={() => setActiveTab('napkin_diagrams')}
                className="p-6 rounded-3xl bg-[#0b0e1a] border border-emerald-500/30 hover:border-emerald-500/60 transition cursor-pointer flex flex-col justify-between group shadow-xl"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-center text-2xl">
                      📊
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                      TEXT ➔ INFOGRAPHICS
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition">
                    3. TrueArtAvatar DiaGen Visualizer
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Paste raw bullet points, blog posts, or workflow steps and watch them instantly transform into shareable vector flowcharts, 3-pillar diagrams, and high-retention social carousels.
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-gray-800 flex items-center justify-between text-xs text-emerald-400 font-bold">
                  <span>Generate AI Diagrams</span>
                  <span>→</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 1: TYPEGEN ENGINE (TEXT-IN-IMAGE TYPOGRAPHY) */}
        {/* ============================================================ */}
        {activeTab === 'ideogram_engine' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Config Panel */}
              <div className="lg:col-span-5 bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 space-y-4 shadow-xl">
                <div>
                  <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                    🔤 TrueArtAvatar TypeGen v2 Typography Engine
                  </span>
                  <h2 className="text-lg font-black text-white mt-0.5">
                    Text-in-Image & 3D Typographic Generator
                  </h2>
                </div>

                {/* Text to Render */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Exact Text to Render (Spelled Perfectly)
                  </label>
                  <input
                    type="text"
                    value={ideoText}
                    onChange={(e) => setIdeoText(e.target.value)}
                    placeholder="e.g. CREATOR HACKS, TRUEARTAVATAR, FUTURE"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white placeholder-gray-600 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Typography Style Preset */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Typography & Material Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: '3D Chrome', label: 'Liquid Chrome', icon: '✨' },
                      { id: 'Neon Sign', label: 'Cyberpunk Neon', icon: '⚡' },
                      { id: 'Gold Luxury', label: 'Gold Foil Serif', icon: '👑' },
                      { id: 'Holographic', label: 'Glassmorphism', icon: '💎' },
                      { id: 'Y2K Cyber', label: 'Y2K Matrix Glow', icon: '👾' },
                      { id: 'Vintage Badge', label: 'Letterpress Stamp', icon: '📜' },
                    ].map((style) => (
                      <button
                        key={style.id}
                        onClick={() => {
                          setIdeoStyle(style.id as any);
                          if (style.id === '3D Chrome') {
                            setIdeoPrompt(`A bold 3D typographic render of the text "${ideoText}" in liquid chrome with lavender reflections`);
                          } else if (style.id === 'Neon Sign') {
                            setIdeoPrompt(`Glowing neon sign displaying the text "${ideoText}" on a dark rainy alley wall`);
                          } else if (style.id === 'Gold Luxury') {
                            setIdeoPrompt(`Artisanal gold foil luxury typography embossed with the words "${ideoText}"`);
                          } else if (style.id === 'Y2K Cyber') {
                            setIdeoPrompt(`Y2K futuristic holographic typographic lettering reading "${ideoText}" with iridescent flare`);
                          } else {
                            setIdeoPrompt(`Frosted glass holographic typography displaying "${ideoText}" in clean studio lighting`);
                          }
                        }}
                        className={`p-2.5 rounded-xl border text-left text-xs font-bold transition flex items-center gap-2 ${
                          ideoStyle === style.id
                            ? 'bg-amber-950/40 border-amber-500 text-white'
                            : 'bg-gray-950 border-gray-850 text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        <span>{style.icon}</span>
                        <span>{style.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Typography Sliders (Font Size, Kerning, Glow) */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                      <span>Font Size:</span>
                      <span className="text-amber-300 font-bold">{ideoFontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min="24"
                      max="72"
                      value={ideoFontSize}
                      onChange={(e) => setIdeoFontSize(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                      <span>Kerning Space:</span>
                      <span className="text-amber-300 font-bold">{ideoKerning}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="12"
                      value={ideoKerning}
                      onChange={(e) => setIdeoKerning(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>
                </div>

                {/* Full Prompt Modifier */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Expanded Scene Prompt
                  </label>
                  <textarea
                    rows={2}
                    value={ideoPrompt}
                    onChange={(e) => setIdeoPrompt(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                {/* Aspect Ratio */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Aspect Ratio:</span>
                  <div className="flex items-center gap-1.5">
                    {['1:1', '16:9', '9:16', '4:5'].map((ar) => (
                      <button
                        key={ar}
                        onClick={() => setIdeoAspectRatio(ar as any)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition ${
                          ideoAspectRatio === ar ? 'bg-amber-500 text-black' : 'bg-gray-950 text-gray-400 border border-gray-800'
                        }`}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  onClick={handleGenerateIdeogram}
                  disabled={isIdeoGenerating || !ideoText.trim()}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-purple-600 text-white font-bold text-sm shadow-xl shadow-amber-500/20 hover:scale-[1.02] transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isIdeoGenerating ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Synthesizing Flawless Typography...</span>
                    </>
                  ) : (
                    <>
                      <span>🔤 Generate Text-in-Image Asset</span>
                    </>
                  )}
                </button>
              </div>

              {/* Right Output Showcase Canvas */}
              <div className="lg:col-span-7 bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 space-y-4 shadow-xl flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 text-xs font-bold font-mono">
                      {selectedIdeoPreset.category.toUpperCase()} PREVIEW
                    </span>
                    <span className="text-xs text-gray-400 font-mono">Ratio: {ideoAspectRatio}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(selectedIdeoPreset.prompt, 'copy-ideo-prompt')}
                      className="px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-300 hover:text-white transition"
                    >
                      {copiedKey === 'copy-ideo-prompt' ? '✓ Copied' : '📋 Copy Prompt'}
                    </button>
                  </div>
                </div>

                {/* Main Graphic Canvas Box */}
                <div
                  ref={ideogramCanvasPreviewRef}
                  className={`w-full aspect-video sm:aspect-square max-h-[380px] rounded-2xl p-8 relative overflow-hidden bg-gradient-to-br ${selectedIdeoPreset.gradient} border border-white/10 flex flex-col justify-center items-center shadow-2xl text-center`}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff10_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

                  <h1
                    style={{
                      fontSize: `${ideoFontSize}px`,
                      letterSpacing: `${ideoKerning}px`,
                    }}
                    className={`font-black uppercase tracking-wider drop-shadow-2xl select-none transition-all ${selectedIdeoPreset.textColor}`}
                  >
                    {ideoText || selectedIdeoPreset.textSnippet}
                  </h1>

                  <div className="mt-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-gray-300">
                    Typography: {selectedIdeoPreset.style}
                  </div>
                </div>

                {/* Preset Gallery Carousel */}
                <div className="space-y-2">
                  <div className="text-[10px] font-mono font-bold text-gray-400 uppercase">Recent Typographic Renders</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {ideoGenerations.map((gen) => (
                      <div
                        key={gen.id}
                        onClick={() => {
                          setSelectedIdeoPreset(gen);
                          setIdeoText(gen.textSnippet);
                        }}
                        className={`p-2 rounded-xl bg-gray-950 border cursor-pointer transition text-left space-y-1 ${
                          selectedIdeoPreset.id === gen.id ? 'border-amber-500 bg-amber-950/20' : 'border-gray-850 hover:border-gray-700'
                        }`}
                      >
                        <div className={`h-12 rounded-lg bg-gradient-to-br ${gen.gradient} flex items-center justify-center p-1`}>
                          <span className="text-[10px] font-black truncate text-white">{gen.textSnippet}</span>
                        </div>
                        <div className="text-[10px] font-bold text-gray-300 truncate">{gen.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: SKETCHLATENT REAL-TIME CANVAS & 4K ENHANCER */}
        {/* ============================================================ */}
        {activeTab === 'krea_canvas' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header Mode Selector */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-wider">
                  ⚡ TrueArtAvatar SketchLatent Canvas
                </span>
                <h2 className="text-lg font-black text-white">Real-Time Sketch-to-Image & Neural Enhancer</h2>
              </div>

              <div className="flex items-center gap-2 bg-gray-950 p-1 rounded-xl border border-gray-800">
                <button
                  onClick={() => setKreaMode('realtime_canvas')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    kreaMode === 'realtime_canvas' ? 'bg-cyan-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🖌️ Real-Time Sketch Canvas
                </button>
                <button
                  onClick={() => setKreaMode('upscaler_enhancer')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    kreaMode === 'upscaler_enhancer' ? 'bg-cyan-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🔍 4K AI Enhancer & Upscaler
                </button>
              </div>
            </div>

            {/* Sub-Mode 1: Real-time Canvas */}
            {kreaMode === 'realtime_canvas' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Interactive HTML5 Drawing Canvas */}
                <div className="lg:col-span-6 bg-[#0b0e1a] rounded-3xl border border-gray-800 p-5 space-y-4 shadow-xl flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span>✏️ Your Sketch Canvas (Input)</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={clearCanvas}
                        className="px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-800 text-[10px] font-mono text-gray-400 hover:text-red-400 hover:border-red-500/50 transition"
                      >
                        Clear Canvas
                      </button>
                    </div>
                  </div>

                  {/* Tool Selection Bar */}
                  <div className="flex items-center gap-1.5 bg-gray-950 p-1.5 rounded-xl border border-gray-850">
                    {[
                      { id: 'brush', label: 'Brush', icon: '🖌️' },
                      { id: 'eraser', label: 'Eraser', icon: '🧹' },
                      { id: 'circle', label: 'Circle', icon: '⭕' },
                      { id: 'rect', label: 'Rect', icon: '🔲' },
                      { id: 'fill', label: 'Fill Canvas', icon: '🪣' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setToolMode(t.id as any)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                          toolMode === t.id ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <span>{t.icon}</span>
                        <span className="hidden sm:inline">{t.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* HTML5 Canvas Element */}
                  <div className="w-full flex justify-center">
                    <canvas
                      ref={sketchCanvasRef}
                      width={480}
                      height={320}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      className="rounded-2xl border-2 border-dashed border-gray-700 bg-[#0a0d18] cursor-crosshair max-w-full touch-none shadow-inner"
                    />
                  </div>

                  {/* Brush Color & Size Tools */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-1.5">
                      {['#a855f7', '#06b6d4', '#ec4899', '#f59e0b', '#10b981', '#ffffff'].map((col) => (
                        <button
                          key={col}
                          onClick={() => setBrushColor(col)}
                          style={{ backgroundColor: col }}
                          className={`w-6 h-6 rounded-full transition transform ${
                            brushColor === col ? 'scale-125 ring-2 ring-white' : 'opacity-80 hover:opacity-100'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-gray-400">Brush Size:</span>
                      <input
                        type="range"
                        min="2"
                        max="36"
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="w-24 accent-cyan-500"
                      />
                      <span className="text-[10px] font-mono text-cyan-400">{brushSize}px</span>
                    </div>
                  </div>
                </div>

                {/* Right: Real-time Latent Render Output */}
                <div className="lg:col-span-6 bg-[#0b0e1a] rounded-3xl border border-gray-800 p-5 space-y-4 shadow-xl flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                      <span className="text-xs font-bold text-white">Live Generative Latent Output (0ms)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={downloadSketchImage}
                        className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[10px] font-mono font-bold hover:bg-cyan-500/30 transition"
                      >
                        💾 Save PNG
                      </button>
                    </div>
                  </div>

                  {/* Latent Render Canvas */}
                  <div className="w-full flex justify-center relative">
                    <canvas
                      ref={latentCanvasRef}
                      width={480}
                      height={320}
                      className="rounded-2xl border border-cyan-500/40 bg-black max-w-full shadow-2xl"
                    />
                    {isLiveRendering && (
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-cyan-600 text-white font-mono text-[9px] font-bold animate-pulse">
                        DIFFUSING...
                      </div>
                    )}
                  </div>

                  {/* Prompt & Strength Slider */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={kreaPrompt}
                        onChange={(e) => setKreaPrompt(e.target.value)}
                        placeholder="Describe desired generative transformation..."
                        className="flex-1 bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                      <button
                        onClick={() => setRenderSeed(Math.floor(Math.random() * 999999))}
                        className="px-3 py-2 rounded-xl bg-gray-900 border border-gray-800 text-xs font-mono text-cyan-400 hover:border-cyan-500"
                        title="Randomize Noise Seed"
                      >
                        🎲 Seed
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-gray-400 text-[11px]">AI Influence:</span>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={aiStrength}
                        onChange={(e) => setAiStrength(Number(e.target.value))}
                        className="w-48 accent-cyan-500"
                      />
                      <span className="font-mono text-cyan-400 font-bold text-xs">{aiStrength}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Sub-Mode 2: 4K Enhancer / Upscaler */}
            {kreaMode === 'upscaler_enhancer' && (
              <div className="bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 space-y-6 shadow-xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-white">Neural Texture Enhancer & 4K Rescaler</h3>
                    <p className="text-xs text-gray-400">
                      Reconstructs lost micro-details, sharpens faces, denoises low-light footage, and upscales to 8K.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-gray-400">Upscale Target:</span>
                    {['2x', '4x', '8x Ultra'].map((factor) => (
                      <button
                        key={factor}
                        onClick={() => setUpscaleFactor(factor as any)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                          upscaleFactor === factor ? 'bg-cyan-600 text-white' : 'bg-gray-950 text-gray-400 border border-gray-800'
                        }`}
                      >
                        {factor}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Before / After Interactive Split Slider */}
                <div className="relative aspect-video w-full max-h-[380px] rounded-2xl bg-black overflow-hidden border border-gray-800 shadow-2xl select-none">
                  {/* Left (Before: Low Res) */}
                  <div
                    className="absolute inset-0 bg-gradient-to-tr from-gray-900 to-gray-800 flex items-center justify-center p-8 text-center"
                    style={{ clipPath: `polygon(0 0, ${enhanceSplit}% 0, ${enhanceSplit}% 100%, 0 100%)` }}
                  >
                    <div className="filter blur-sm space-y-2 opacity-60">
                      <div className="text-4xl">📸</div>
                      <div className="text-lg font-bold text-gray-400">Low-Resolution Input (720p Compressed)</div>
                      <div className="text-xs font-mono text-gray-500">Pixelated Edges • Artifacts Present</div>
                    </div>
                  </div>

                  {/* Right (After: 4K Neural Enhanced) */}
                  <div
                    className="absolute inset-0 bg-gradient-to-tr from-cyan-950 via-purple-950 to-black flex items-center justify-center p-8 text-center border-l-2 border-cyan-400"
                    style={{ clipPath: `polygon(${enhanceSplit}% 0, 100% 0, 100% 100%, ${enhanceSplit}% 100%)` }}
                  >
                    <div className="space-y-2">
                      <div className="text-5xl drop-shadow-[0_0_20px_#06b6d4]">💎✨</div>
                      <div className="text-xl font-black text-cyan-300">4K Ultra-Sharp Enhanced Output</div>
                      <div className="text-xs font-mono text-cyan-400">Hyper-Detailed Textures • 3840x2160 • Clean Denoising</div>
                    </div>
                  </div>

                  {/* Split Handle Bar */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-cyan-400 cursor-ew-resize shadow-[0_0_15px_#06b6d4]"
                    style={{ left: `${enhanceSplit}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-cyan-400 text-black flex items-center justify-center text-xs font-black shadow-lg">
                      ↔
                    </div>
                  </div>
                </div>

                {/* Slider Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-gray-400">← Before (720p)</span>
                    <span className="text-cyan-400 font-bold">Split Point: {enhanceSplit}%</span>
                    <span className="text-cyan-400">After (4K AI) →</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={enhanceSplit}
                    onChange={(e) => setEnhanceSplit(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: DIAGEN (TEXT ➔ DIAGRAMS & INFOGRAPHICS) */}
        {/* ============================================================ */}
        {activeTab === 'napkin_diagrams' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Text Input & Configuration */}
              <div className="lg:col-span-5 bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 space-y-4 shadow-xl">
                <div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                    📊 TrueArtAvatar DiaGen Text-to-Diagram Engine
                  </span>
                  <h2 className="text-lg font-black text-white mt-0.5">
                    Transform Raw Text Into Vector Infographics
                  </h2>
                </div>

                {/* Textarea */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Paste Raw Text, Notes, or Framework Steps
                  </label>
                  <textarea
                    rows={6}
                    value={napkinInputText}
                    onChange={(e) => handleParseDiagramText(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 font-mono leading-relaxed"
                  />
                </div>

                {/* Diagram Layout Type */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Diagram Layout Format
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: '3_pillars', label: 'Pillar Bento Grid', icon: '🏛️' },
                      { id: 'process_flow', label: 'Step Process Flow', icon: '➔' },
                      { id: 'flywheel', label: 'Circular Flywheel', icon: '🔄' },
                      { id: 'comparison', label: 'Comparison Matrix', icon: '⚖️' },
                    ].map((fmt) => (
                      <button
                        key={fmt.id}
                        onClick={() => setDiagramType(fmt.id as any)}
                        className={`p-2.5 rounded-xl border text-left text-xs font-bold transition flex items-center gap-2 ${
                          diagramType === fmt.id
                            ? 'bg-emerald-950/40 border-emerald-500 text-white'
                            : 'bg-gray-950 border-gray-850 text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        <span>{fmt.icon}</span>
                        <span>{fmt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Palette */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Palette Theme:</span>
                  <select
                    value={diagramTheme}
                    onChange={(e) => setDiagramTheme(e.target.value as any)}
                    className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1 text-xs text-white"
                  >
                    <option value="obsidian_cyber">Obsidian Cyber (Dark)</option>
                    <option value="clean_minimal">Clean Minimal (Slate)</option>
                    <option value="sunset_coral">Sunset Coral (Pink/Amber)</option>
                    <option value="emerald_tech">Emerald Tech (Green/Mint)</option>
                    <option value="neon_matrix">Neon Matrix (Cyberpunk)</option>
                  </select>
                </div>

                {/* Export Options */}
                <div className="pt-2 flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(generateDiagramSvg(), 'copy-svg')}
                    className="flex-1 py-2.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-emerald-500 text-xs font-bold text-gray-300 hover:text-white transition flex items-center justify-center gap-1.5"
                  >
                    <span>{copiedKey === 'copy-svg' ? '✓ Copied SVG!' : '📋 Copy SVG Code'}</span>
                  </button>
                  <button
                    onClick={downloadSvgFile}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/30 flex items-center gap-1.5"
                  >
                    <span>💾</span> Download SVG
                  </button>
                </div>
              </div>

              {/* Right: Rendered Vector Diagram Visualizer */}
              <div className="lg:col-span-7 bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 space-y-4 shadow-xl flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-bold font-mono">
                      VECTOR INFOGRAPHIC OUTPUT ({parsedNodes.length} NODES)
                    </span>
                    <span className="text-xs text-gray-400 font-mono">Theme: {diagramTheme}</span>
                  </div>

                  <span className="text-xs text-emerald-400 font-bold">100% Responsive SVG</span>
                </div>

                {/* Diagram Canvas Box */}
                <div
                  className={`w-full min-h-[380px] rounded-2xl p-6 relative overflow-hidden bg-gradient-to-br ${
                    diagramTheme === 'obsidian_cyber'
                      ? 'from-[#080c14] via-[#0d1526] to-[#04060a]'
                      : diagramTheme === 'sunset_coral'
                      ? 'from-[#1c0d16] via-[#2a1320] to-[#0d070a]'
                      : diagramTheme === 'neon_matrix'
                      ? 'from-[#050014] via-[#100224] to-[#01091a]'
                      : 'from-[#061410] via-[#0a1f18] to-[#030a08]'
                  } border border-emerald-500/30 flex flex-col justify-between shadow-2xl`}
                >
                  <div className="relative z-10 text-center space-y-1 mb-4">
                    <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest">
                      TRUEARTAVATAR DIAGEN BLUEPRINT
                    </span>
                    <h3 className="text-xl font-black text-white">{diagramTitle}</h3>
                  </div>

                  {/* Rendered Nodes Grid */}
                  <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 my-auto">
                    {parsedNodes.map((node) => (
                      <div
                        key={node.id}
                        className="p-3.5 rounded-xl bg-black/60 border border-white/10 backdrop-blur-md space-y-2 hover:border-emerald-400/50 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{node.icon}</span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/10 text-emerald-300">
                            #{node.number}
                          </span>
                        </div>
                        <div className="text-xs font-black text-white">{node.title}</div>
                        <p className="text-[11px] text-gray-300 leading-snug">{node.desc}</p>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Footer Tagline */}
                  <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10 text-[10px] font-mono text-gray-400">
                    <span>Generated with TrueArtAvatar DiaGen Vector Engine</span>
                    <span>#Visuals #Diagrams #Viral</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: 9:16 VIRAL REEL / SHORTS STORYBOARD BUILDER */}
        {/* ============================================================ */}
        {activeTab === 'viral_reel_builder' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: 9:16 Simulated Video Player */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div className="w-[320px] aspect-[9/16] rounded-3xl bg-black border-4 border-gray-800 shadow-2xl relative overflow-hidden flex flex-col justify-between p-4 select-none">
                  {/* Scene Animated Background */}
                  <div className={`absolute inset-0 bg-gradient-to-tr ${currentReelScene.bgGradient} opacity-90`} />
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

                  {/* Top HUD */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white font-mono text-[9px] font-black uppercase tracking-wider animate-pulse">
                      VIRAL REEL (9:16)
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-black/60 text-[10px] font-mono text-gray-300">
                      {reelCurrentTime}s / 30.0s
                    </span>
                  </div>

                  {/* Center Pop-In Hook & Icon */}
                  <div className="relative z-10 text-center space-y-3 my-auto">
                    <div className="w-16 h-16 rounded-2xl bg-black/70 border-2 border-white/20 text-3xl flex items-center justify-center mx-auto shadow-2xl animate-bounce">
                      {currentReelScene.toolIcon}
                    </div>

                    <div className="px-3 py-1 rounded-lg bg-black/80 border border-white/10 text-[10px] font-mono font-bold text-amber-300">
                      {currentReelScene.badge}
                    </div>

                    {/* Kinetic Alex Hormozi Captions */}
                    <div
                      className={`px-3 py-2 rounded-xl text-center font-black tracking-tight leading-tight ${
                        captionStyle === 'hormozi'
                          ? 'bg-yellow-400 text-black text-sm uppercase shadow-[0_4px_0_#000000]'
                          : captionStyle === 'cyber_neon'
                          ? 'bg-black/80 text-cyan-300 text-xs border border-cyan-500/50 drop-shadow-[0_0_10px_#06b6d4]'
                          : 'bg-white text-black text-xs font-bold'
                      }`}
                    >
                      {currentReelScene.hook}
                    </div>
                  </div>

                  {/* Bottom Video Controls & Waveform */}
                  <div className="relative z-10 bg-black/80 backdrop-blur-md rounded-2xl p-2.5 border border-white/10 space-y-2">
                    <div className="w-full h-1 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-500 rounded-full"
                        style={{ width: `${(reelCurrentTime / 30) * 100}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setIsPlayingReel(!isPlayingReel)}
                        className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition"
                      >
                        {isPlayingReel ? '⏸ Pause' : '▶ Play Preview'}
                      </button>

                      <button
                        onClick={() => setReelCurrentTime(0)}
                        className="text-[10px] font-mono text-gray-400 hover:text-white"
                      >
                        ↺ Reset
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Timeline & Scene Editor */}
              <div className="lg:col-span-7 bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 space-y-4 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-wider">
                        🎬 30s Short-Form Video Script
                      </span>
                      <h3 className="text-base font-bold text-white">Scene-by-Scene Timeline Matrix</h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-gray-400">Caption Style:</span>
                      <select
                        value={captionStyle}
                        onChange={(e) => setCaptionStyle(e.target.value as any)}
                        className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1 text-xs text-white"
                      >
                        <option value="hormozi">⚡ Kinetic Yellow Glow</option>
                        <option value="cyber_neon">💎 Cyber Neon Cyan</option>
                        <option value="high_contrast">⚪ Minimalist High-Contrast</option>
                      </select>
                    </div>
                  </div>

                  {/* Scenes List */}
                  <div className="space-y-2 mt-4">
                    {REEL_SCENES.map((scene) => {
                      const isActive = reelCurrentTime >= scene.startSec && reelCurrentTime < scene.endSec;
                      return (
                        <div
                          key={scene.id}
                          onClick={() => setReelCurrentTime(scene.startSec)}
                          className={`p-3 rounded-2xl border cursor-pointer transition space-y-1 ${
                            isActive
                              ? 'border-purple-500 bg-purple-950/20 shadow-lg shadow-purple-500/20'
                              : 'border-gray-850 bg-gray-950 hover:border-gray-700'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span>{scene.toolIcon}</span>
                              <span className="font-bold text-white">{scene.hook}</span>
                            </div>
                            <span className="text-[10px] font-mono font-bold text-purple-400">
                              {scene.startSec}s - {scene.endSec}s
                            </span>
                          </div>
                          <p className="text-xs text-gray-300 italic pl-6">{scene.spokenText}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Export Actions */}
                <div className="pt-4 border-t border-gray-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-gray-400 font-mono">
                    Target Formats: <span className="text-white">VidChannel Shorts, SocialFeed Reels, Vertical Clip</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {onNavigateToRemotion && (
                      <button
                        onClick={onNavigateToRemotion}
                        className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition flex items-center gap-1.5"
                      >
                        <span>🎬</span> Render in TrueArtAvatar CodeVid CLI
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CreatorTrioStudio;
