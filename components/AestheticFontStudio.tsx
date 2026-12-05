import React, { useState } from 'react';
import { ChatMode } from '../types';

interface AestheticFontStudioProps {
  onBack?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToCampaignAuto?: () => void;
}

export interface FontSpec {
  id: string;
  name: string;
  family: string;
  category: 'Display' | 'Serif' | 'Sans-Serif' | 'Monospace' | 'Handwriting' | 'Gothic/Futuristic';
  vibe: string;
  tags: string[];
  samplePhrase: string;
  weights: number[];
  googleFontImport: string;
  recommendedPairing: string;
  cssStyle: string;
}

export interface ThemeTemplate {
  id: string;
  name: string;
  category: 'Cyberpunk' | 'Luxury Editorial' | 'Neo-Brutalist' | 'Vaporwave Retro' | 'Gothic & Fantasy' | 'Modern SaaS' | 'Lo-Fi Indie';
  headlineFont: string;
  bodyFont: string;
  accentFont: string;
  bgGradient: string;
  cardBg: string;
  textColor: string;
  accentColor: string;
  glowEffect: string;
  borderStyle: string;
  previewTitle: string;
  previewSubtitle: string;
  previewBody: string;
  tags: string[];
}

const AESTHETIC_FONTS: FontSpec[] = [
  {
    id: 'syne',
    name: 'Syne',
    family: "'Syne', sans-serif",
    category: 'Display',
    vibe: 'Hyper-Modern, Brutalist, Avant-Garde',
    tags: ['Brutalist', 'Trend 2026', 'Editorial', 'Bold'],
    samplePhrase: 'AVANT-GARDE TYPOGRAPHY ARCHIVE',
    weights: [400, 600, 700, 800],
    googleFontImport: "family=Syne:wght@400..800",
    recommendedPairing: 'Space Grotesk / Inter',
    cssStyle: "font-family: 'Syne', sans-serif;",
  },
  {
    id: 'space-grotesk',
    name: 'Space Grotesk',
    family: "'Space Grotesk', sans-serif",
    category: 'Sans-Serif',
    vibe: 'Tech-Forward, Geometric, Swiss Precision',
    tags: ['Web3', 'AI Tech', 'Minimal', 'Geometric'],
    samplePhrase: 'Autonomous Neural Intelligence Engine',
    weights: [300, 400, 500, 600, 700],
    googleFontImport: "family=Space+Grotesk:wght@300..700",
    recommendedPairing: 'Syne / Space Mono',
    cssStyle: "font-family: 'Space Grotesk', sans-serif;",
  },
  {
    id: 'playfair',
    name: 'Playfair Display',
    family: "'Playfair Display', serif",
    category: 'Serif',
    vibe: 'High Fashion, Luxury Editorial, Vogue Aesthetic',
    tags: ['Luxury', 'Vogue', 'Haute Couture', 'Elegance'],
    samplePhrase: 'Haute Couture & Botanical Elixir',
    weights: [400, 600, 700, 900],
    googleFontImport: "family=Playfair+Display:ital,wght@0,400..900;1,400..900",
    recommendedPairing: 'Plus Jakarta Sans / Montserrat',
    cssStyle: "font-family: 'Playfair Display', serif;",
  },
  {
    id: 'bodoni',
    name: 'Bodoni Moda',
    family: "'Bodoni Moda', serif",
    category: 'Serif',
    vibe: 'Italian Classical Luxury, High Contrast Serifs',
    tags: ['Magazine', 'Opulence', 'Parisian', 'Serif'],
    samplePhrase: 'MILANO DESIGN WEEK // EXCLUSIVE',
    weights: [400, 600, 700, 900],
    googleFontImport: "family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900",
    recommendedPairing: 'Inter / Outfit',
    cssStyle: "font-family: 'Bodoni Moda', serif;",
  },
  {
    id: 'cinzel-dec',
    name: 'Cinzel Decorative',
    family: "'Cinzel Decorative', serif",
    category: 'Gothic/Futuristic',
    vibe: 'Ethereal Fantasy, Mythological, Royal Monumental',
    tags: ['Fantasy', 'Eldritch', 'Cinematic Title', 'Gothic'],
    samplePhrase: 'CHRONICLES OF ANCIENT RUNES',
    weights: [400, 700, 900],
    googleFontImport: "family=Cinzel+Decorative:wght@400;700;900",
    recommendedPairing: 'Cormorant Garamond / Inter',
    cssStyle: "font-family: 'Cinzel Decorative', serif;",
  },
  {
    id: 'orbitron',
    name: 'Orbitron',
    family: "'Orbitron', sans-serif",
    category: 'Gothic/Futuristic',
    vibe: 'Cyberpunk 2077, HUD Sci-Fi, Mecha Kinetic',
    tags: ['Cyberpunk', 'Sci-Fi', 'HUD', 'Neon'],
    samplePhrase: 'NEO-TOKYO CYBERNETIC PROTOCOL 9',
    weights: [400, 600, 800, 900],
    googleFontImport: "family=Orbitron:wght@400..900",
    recommendedPairing: 'JetBrains Mono / Space Grotesk',
    cssStyle: "font-family: 'Orbitron', sans-serif;",
  },
  {
    id: 'righteous',
    name: 'Righteous',
    family: "'Righteous', cursive",
    category: 'Display',
    vibe: 'Retro Synthwave, 80s Neon Arcade, Groovy Pop',
    tags: ['Vaporwave', 'Synthwave', '80s Retro', 'Arcade'],
    samplePhrase: 'SYNTHWAVE SUNSET HIGHWAY 1984',
    weights: [400],
    googleFontImport: "family=Righteous",
    recommendedPairing: 'Plus Jakarta Sans / Montserrat',
    cssStyle: "font-family: 'Righteous', cursive;",
  },
  {
    id: 'cormorant',
    name: 'Cormorant Garamond',
    family: "'Cormorant Garamond', serif",
    category: 'Serif',
    vibe: 'Poetic, Dark Academia, Renaissance Literary',
    tags: ['Dark Academia', 'Poetry', 'Literary', 'Delicate'],
    samplePhrase: 'Whispers among the midnight library archives',
    weights: [300, 400, 600, 700],
    googleFontImport: "family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700",
    recommendedPairing: 'Inter / Space Mono',
    cssStyle: "font-family: 'Cormorant Garamond', serif;",
  },
  {
    id: 'bebas',
    name: 'Bebas Neue',
    family: "'Bebas Neue', sans-serif",
    category: 'Display',
    vibe: 'Bold Athletic, Film Posters, Impact Kinetic',
    tags: ['Impact', 'Poster', 'Athletic', 'Streetwear'],
    samplePhrase: 'RAW UNFILTERED UNDERGROUND CULTURE',
    weights: [400],
    googleFontImport: "family=Bebas+Neue",
    recommendedPairing: 'Montserrat / Inter',
    cssStyle: "font-family: 'Bebas Neue', sans-serif;",
  },
  {
    id: 'abril',
    name: 'Abril Fatface',
    family: "'Abril Fatface', cursive",
    category: 'Display',
    vibe: 'Vintage Advertising, Headline Glamour, Bold Curves',
    tags: ['Vintage Glam', 'Chunky Serif', 'Headline', 'Editorial'],
    samplePhrase: 'Velvet Midnight Cocktail Lounge',
    weights: [400],
    googleFontImport: "family=Abril+Fatface",
    recommendedPairing: 'Plus Jakarta Sans',
    cssStyle: "font-family: 'Abril Fatface', cursive;",
  },
  {
    id: 'jakarta',
    name: 'Plus Jakarta Sans',
    family: "'Plus Jakarta Sans', sans-serif",
    category: 'Sans-Serif',
    vibe: 'Clean Silicon Valley Product UI, Fresh & Crisp',
    tags: ['SaaS Clean', 'Modern UI', 'Minimalist Glass', 'Geometric'],
    samplePhrase: 'Next-Generation Design Engineering',
    weights: [300, 400, 600, 700, 800],
    googleFontImport: "family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800",
    recommendedPairing: 'Playfair Display / Syne',
    cssStyle: "font-family: 'Plus Jakarta Sans', sans-serif;",
  },
  {
    id: 'jetbrains',
    name: 'JetBrains Mono',
    family: "'JetBrains Mono', monospace",
    category: 'Monospace',
    vibe: 'Developer Cyber Aesthetic, Terminal Code, Sharp Loci',
    tags: ['Terminal', 'Code Aesthetics', 'Cyber Monospace'],
    samplePhrase: 'const future = await renderNextGenTypography();',
    weights: [400, 600, 700],
    googleFontImport: "family=JetBrains+Mono:ital,wght@0,100..800;1,100..800",
    recommendedPairing: 'Syne / Orbitron',
    cssStyle: "font-family: 'JetBrains Mono', monospace;",
  },
  {
    id: 'caveat',
    name: 'Caveat',
    family: "'Caveat', cursive",
    category: 'Handwriting',
    vibe: 'Lo-Fi Journal, Organic Handwritten, Playful Sketch',
    tags: ['Indie Lo-Fi', 'Journal', 'Organic', 'Handmade'],
    samplePhrase: 'Notes from a midnight rooftop conversation ✨',
    weights: [400, 600, 700],
    googleFontImport: "family=Caveat:wght@400..700",
    recommendedPairing: 'Space Grotesk / Inter',
    cssStyle: "font-family: 'Caveat', cursive;",
  },
  {
    id: 'uncial',
    name: 'Uncial Antiqua',
    family: "'Uncial Antiqua', cursive",
    category: 'Gothic/Futuristic',
    vibe: 'Celtic Medieval, Spellbook Grimoire, Arcane Lore',
    tags: ['Medieval', 'Arcane', 'Celtic', 'Mystical'],
    samplePhrase: 'The Book of Ancient Illuminations',
    weights: [400],
    googleFontImport: "family=Uncial+Antiqua",
    recommendedPairing: 'Cormorant Garamond',
    cssStyle: "font-family: 'Uncial Antiqua', cursive;",
  },
];

const THEME_TEMPLATES: ThemeTemplate[] = [
  {
    id: 'cyber-neon',
    name: 'Neo-Tokyo Cyberpunk HUD',
    category: 'Cyberpunk',
    headlineFont: "'Orbitron', sans-serif",
    bodyFont: "'JetBrains Mono', monospace",
    accentFont: "'Syne', sans-serif",
    bgGradient: 'from-black via-[#070b19] to-[#12071f]',
    cardBg: 'bg-black/80 border-cyan-500/40 backdrop-blur-md',
    textColor: 'text-cyan-300',
    accentColor: '#06b6d4',
    glowEffect: 'shadow-[0_0_25px_rgba(6,182,212,0.35)]',
    borderStyle: 'border-2 border-cyan-500/60 rounded-2xl',
    previewTitle: 'NEURAL CORE // V.2026',
    previewSubtitle: 'AUTONOMOUS SUB-SYSTEM SYNCHRONIZED',
    previewBody: 'Executing multi-layer quantum matrix processing across distributed visual rendering clusters.',
    tags: ['Cyberpunk', 'HUD', 'Neon Cyan', 'Sci-Fi'],
  },
  {
    id: 'luxury-vogue',
    name: 'Vogue Haute Luxury Editorial',
    category: 'Luxury Editorial',
    headlineFont: "'Playfair Display', serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    accentFont: "'Bodoni Moda', serif",
    bgGradient: 'from-[#0d0d0f] via-[#17141b] to-[#0a080c]',
    cardBg: 'bg-[#151218]/90 border-amber-500/30 backdrop-blur-lg',
    textColor: 'text-amber-200',
    accentColor: '#f59e0b',
    glowEffect: 'shadow-[0_0_30px_rgba(245,158,11,0.2)]',
    borderStyle: 'border border-amber-400/40 rounded-3xl',
    previewTitle: 'L’Élixir de Nuit',
    previewSubtitle: 'COLLECTION AUTOMNE-HIVER 2026',
    previewBody: 'Crafted with timeless artisanal devotion, intertwining rare botanical essences with golden modern silhouettes.',
    tags: ['Luxury', 'Vogue', 'Gold & Noir', 'Serif Elegance'],
  },
  {
    id: 'neo-brutalist',
    name: 'Swiss Neo-Brutalist Manifesto',
    category: 'Neo-Brutalist',
    headlineFont: "'Syne', sans-serif",
    bodyFont: "'Space Grotesk', sans-serif",
    accentFont: "'Space Mono', monospace",
    bgGradient: 'from-[#0f1117] via-[#181a24] to-[#090a0f]',
    cardBg: 'bg-[#ffed00] text-black border-4 border-black',
    textColor: 'text-black font-black',
    accentColor: '#ffed00',
    glowEffect: 'shadow-[8px_8px_0px_#000000]',
    borderStyle: 'border-4 border-black rounded-none shadow-[8px_8px_0px_#000000]',
    previewTitle: 'RADICAL SIMPLICITY',
    previewSubtitle: 'FORM FOLLOWS PURE VELOCITY',
    previewBody: 'Deconstructing visual ornamentation to celebrate raw high-contrast typography and uncompromising structure.',
    tags: ['Brutalist', 'High-Contrast', 'Yellow & Black', 'Avant-Garde'],
  },
  {
    id: 'synthwave-80s',
    name: 'Outrun Synthwave Sunset',
    category: 'Vaporwave Retro',
    headlineFont: "'Righteous', cursive",
    bodyFont: "'Montserrat', sans-serif",
    accentFont: "'Outfit', sans-serif",
    bgGradient: 'from-[#1a002c] via-[#2f0847] to-[#050014]',
    cardBg: 'bg-purple-950/70 border-pink-500/50 backdrop-blur-xl',
    textColor: 'text-pink-300',
    accentColor: '#ec4899',
    glowEffect: 'shadow-[0_0_35px_rgba(236,72,153,0.4)]',
    borderStyle: 'border-2 border-pink-500/70 rounded-3xl',
    previewTitle: 'NEON HORIZON 1984',
    previewSubtitle: 'CRUISING THE CHROME BOULEVARD',
    previewBody: 'Pulsing synthesizer arpeggios reflecting against magenta palm trees as the digital sun melts beyond the horizon.',
    tags: ['Synthwave', 'Vaporwave', 'Pink Neon', 'Retro 80s'],
  },
  {
    id: 'gothic-grimoire',
    name: 'Eldritch Royal Grimoire',
    category: 'Gothic & Fantasy',
    headlineFont: "'Cinzel Decorative', serif",
    bodyFont: "'Cormorant Garamond', serif",
    accentFont: "'Uncial Antiqua', cursive",
    bgGradient: 'from-[#050608] via-[#0e1017] to-[#030405]',
    cardBg: 'bg-[#0a0c12]/95 border-purple-500/30 backdrop-blur-md',
    textColor: 'text-purple-300',
    accentColor: '#a855f7',
    glowEffect: 'shadow-[0_0_25px_rgba(168,85,247,0.25)]',
    borderStyle: 'border border-purple-500/40 rounded-2xl',
    previewTitle: 'THE CROWN OF AVALON',
    previewSubtitle: 'ANCIENT MYSTERIES OF THE CELESTIAL ORDER',
    previewBody: 'In the shadow of forgotten stone towers, ancient glyphs ignite under the moonlight, whispering lost prophecies.',
    tags: ['Gothic', 'Cinematic', 'Fantasy', 'Mythic Purple'],
  },
  {
    id: 'saas-minimal',
    name: 'Next-Gen SaaS Enterprise',
    category: 'Modern SaaS',
    headlineFont: "'Plus Jakarta Sans', sans-serif",
    bodyFont: "'Inter', sans-serif",
    accentFont: "'JetBrains Mono', monospace",
    bgGradient: 'from-[#0b0f19] via-[#111827] to-[#080b12]',
    cardBg: 'bg-gray-900/80 border-indigo-500/30 backdrop-blur-lg',
    textColor: 'text-indigo-200',
    accentColor: '#6366f1',
    glowEffect: 'shadow-[0_0_25px_rgba(99,102,241,0.25)]',
    borderStyle: 'border border-indigo-500/40 rounded-2xl',
    previewTitle: 'Orchestrate Intelligence at Scale',
    previewSubtitle: 'THE MODERN PLATFORM FOR HIGH-VELOCITY TEAMS',
    previewBody: 'Automate workflows, deploy resilient infrastructure, and deliver breathtaking interactive user experiences in record time.',
    tags: ['SaaS', 'Clean Tech', 'Indigo Minimal', 'Product UI'],
  },
  {
    id: 'indie-journal',
    name: 'Lo-Fi Midnight Coffee Journal',
    category: 'Lo-Fi Indie',
    headlineFont: "'Caveat', cursive",
    bodyFont: "'Space Grotesk', sans-serif",
    accentFont: "'DM Serif Display', serif",
    bgGradient: 'from-[#14100c] via-[#211a14] to-[#0c0906]',
    cardBg: 'bg-[#1e1712]/90 border-amber-700/40 backdrop-blur-md',
    textColor: 'text-amber-100',
    accentColor: '#d97706',
    glowEffect: 'shadow-[0_0_20px_rgba(217,119,6,0.2)]',
    borderStyle: 'border border-amber-600/30 rounded-3xl',
    previewTitle: 'Rainy Tuesday Thoughts ☕',
    previewSubtitle: 'A collection of fleeting moments & acoustic melodies',
    previewBody: 'Listening to tape hiss while the city sleeps outside. Scribbled ideas that might just turn into something beautiful tomorrow.',
    tags: ['Lo-Fi', 'Handwritten', 'Warm Amber', 'Organic Indie'],
  },
];

const SAMPLE_PANGRAMS = [
  'Sphinx of black quartz, judge my vow.',
  'The quick brown fox jumps over the lazy dog.',
  'Pack my box with five dozen liquor jugs.',
  'CHROMA // 2026 CYBERNETIC TYPOGRAPHY ENGINE',
  'Crafting digital experiences with soul & precision.',
  'Never settle for default system typography.',
];

export const AestheticFontStudio: React.FC<AestheticFontStudioProps> = ({
  onBack,
  onNavigateToRemotion,
  onNavigateToCampaignAuto,
}) => {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<'font_catalog' | 'theme_templates' | 'pairings_lab' | 'kinetic_fx' | 'css_exporter'>('theme_templates');

  // Custom Preview Text
  const [customText, setCustomText] = useState('CYBERNETIC TYPOGRAPHY 2026');
  const [fontSize, setFontSize] = useState<number>(44);
  const [letterSpacing, setLetterSpacing] = useState<number>(2);
  const [lineHeight, setLineHeight] = useState<number>(1.2);
  const [fontWeight, setFontWeight] = useState<number>(700);
  const [isUppercase, setIsUppercase] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [selectedFont, setSelectedFont] = useState<FontSpec>(AESTHETIC_FONTS[0]);

  // Theme Template Selection
  const [selectedTheme, setSelectedTheme] = useState<ThemeTemplate>(THEME_TEMPLATES[0]);
  const [themeFilter, setThemeFilter] = useState<string>('all');

  // Kinetic FX Preset
  const [kineticPreset, setKineticPreset] = useState<'wave' | 'glitch' | 'glow_pulse' | 'hormozi_pop' | 'typewriter'>('glow_pulse');

  // Copy Feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopyCode = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const filteredThemes = themeFilter === 'all'
    ? THEME_TEMPLATES
    : THEME_TEMPLATES.filter((t) => t.category === themeFilter);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#06080f] text-gray-100 overflow-hidden font-sans selection:bg-purple-500 selection:text-white">
      {/* ============================================================ */}
      {/* TOP HEADER / SUITE STATUS BAR */}
      {/* ============================================================ */}
      <header className="border-b border-gray-800/80 bg-[#090c18] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xl z-20">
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
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 via-pink-600 to-cyan-500 text-white shadow-lg shadow-purple-500/25">
              <span className="font-mono text-lg font-black leading-none">Aa</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-purple-400">
                  AESTHETIC FONT & THEME ENGINE
                </span>
                <span className="px-2 py-0.2 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[10px] font-bold">
                  STUDIO WEB FONTS
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Curated Typography Themes, Kinetic FX & Production CSS Templates</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Action Links */}
        <div className="flex items-center gap-2.5">
          {onNavigateToRemotion && (
            <button
              onClick={onNavigateToRemotion}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-500/60 text-xs font-semibold text-gray-300 hover:text-indigo-300 transition flex items-center gap-1.5"
            >
              <span>🎬</span> TrueArtAvatar CodeVid Overlays
            </button>
          )}
          {onNavigateToCampaignAuto && (
            <button
              onClick={onNavigateToCampaignAuto}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-rose-500/60 text-xs font-semibold text-gray-300 hover:text-rose-300 transition flex items-center gap-1.5"
            >
              <span>⚡</span> Ad Creative Headlines
            </button>
          )}
        </div>
      </header>

      {/* ============================================================ */}
      {/* NAVIGATION TABS */}
      {/* ============================================================ */}
      <nav className="bg-[#090b16] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'theme_templates', label: '🎨 Aesthetic Theme Templates (7 Pre-Built)', badge: 'Popular' },
            { id: 'font_catalog', label: `🔤 Interactive Font Library (${AESTHETIC_FONTS.length})` },
            { id: 'pairings_lab', label: '🤝 Font Pairing & UI Mockup Lab' },
            { id: 'kinetic_fx', label: '✨ Kinetic & Animated Typography FX' },
            { id: 'css_exporter', label: '📦 1-Click Tailwind & CSS Export' },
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

        <div className="text-[11px] font-mono text-gray-400 hidden sm:block">
          TrueArtAvatar TypeEngine: <span className="text-purple-400">100% Free for Commercial Use</span>
        </div>
      </nav>

      {/* ============================================================ */}
      {/* MAIN WORKSPACE BODY */}
      {/* ============================================================ */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: AESTHETIC THEME TEMPLATES */}
        {/* ============================================================ */}
        {activeTab === 'theme_templates' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header & Theme Category Filter */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>Curated Aesthetic Typography Themes</span>
                  <span className="text-xs font-mono font-normal text-purple-400">
                    (Production-Grade Color Palettes + Font Pairings)
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  Ready-to-use aesthetic themes designed for video overlays, landing pages, posters, and luxury brand identities.
                </p>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {['all', 'Cyberpunk', 'Luxury Editorial', 'Neo-Brutalist', 'Vaporwave Retro', 'Gothic & Fantasy', 'Modern SaaS', 'Lo-Fi Indie'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setThemeFilter(cat)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      themeFilter === cat
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
                    }`}
                  >
                    {cat === 'all' ? 'All Themes' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Featured Active Theme Showcase Canvas */}
            <div className="bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 shadow-2xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 font-mono text-xs font-bold border border-purple-500/30">
                    CURRENT THEME PREVIEW: {selectedTheme.name.toUpperCase()}
                  </span>
                  <span className="text-xs text-gray-400 font-mono hidden md:inline">
                    Headline: <span className="text-white">{selectedTheme.headlineFont}</span> • Body: <span className="text-white">{selectedTheme.bodyFont}</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyCode(
                      `/* ${selectedTheme.name} Typography Theme */\n` +
                      `@import url('https://fonts.googleapis.com/css2?family=${selectedTheme.headlineFont.replace(/'/g, '').replace(/, sans-serif|, serif|, monospace|, cursive/g, '').replace(/ /g, '+')}&display=swap');\n\n` +
                      `.theme-container {\n  background: linear-gradient(to bottom right, var(--bg));\n  font-family: ${selectedTheme.bodyFont};\n  color: ${selectedTheme.accentColor};\n}\n` +
                      `.theme-headline {\n  font-family: ${selectedTheme.headlineFont};\n  color: ${selectedTheme.accentColor};\n}`,
                      'featured-theme-css'
                    )}
                    className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-purple-500 text-xs font-bold text-gray-300 hover:text-white transition flex items-center gap-1.5"
                  >
                    <span>{copiedKey === 'featured-theme-css' ? '✅ Copied CSS!' : '📋 Copy Theme CSS'}</span>
                  </button>
                </div>
              </div>

              {/* High-Fidelity Theme Canvas Poster */}
              <div
                className={`w-full min-h-[380px] rounded-3xl p-8 sm:p-12 relative overflow-hidden bg-gradient-to-br ${selectedTheme.bgGradient} flex flex-col justify-between shadow-2xl border border-white/10`}
              >
                {/* Background ambient radial glow */}
                <div
                  className="absolute -right-20 -top-20 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
                  style={{ backgroundColor: selectedTheme.accentColor }}
                />
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

                {/* Top Badge Strip */}
                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-widest uppercase border border-white/20 bg-black/40 backdrop-blur-md"
                    style={{ color: selectedTheme.accentColor }}
                  >
                    {selectedTheme.category} // THEME TEMPLATE
                  </span>

                  <div className="flex items-center gap-2">
                    {selectedTheme.tags.map((t, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-mono text-gray-300">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Center Content / Typography Hierarchy Showcase */}
                <div className="relative z-10 my-8 space-y-4 max-w-3xl">
                  <div
                    className="text-xs font-mono uppercase tracking-widest opacity-80"
                    style={{ fontFamily: selectedTheme.accentFont, color: selectedTheme.accentColor }}
                  >
                    {selectedTheme.previewSubtitle}
                  </div>

                  <h1
                    className="text-4xl sm:text-6xl font-black leading-tight tracking-tight drop-shadow-lg"
                    style={{
                      fontFamily: selectedTheme.headlineFont,
                      color: selectedTheme.category === 'Neo-Brutalist' ? '#000000' : selectedTheme.accentColor,
                    }}
                  >
                    {selectedTheme.previewTitle}
                  </h1>

                  <p
                    className="text-sm sm:text-base leading-relaxed max-w-2xl opacity-90"
                    style={{
                      fontFamily: selectedTheme.bodyFont,
                      color: selectedTheme.category === 'Neo-Brutalist' ? '#111827' : '#e2e8f0',
                    }}
                  >
                    {selectedTheme.previewBody}
                  </p>
                </div>

                {/* Bottom Interactive UI Component within the theme */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                  <div className="flex items-center gap-3">
                    <button
                      className={`px-5 py-2.5 rounded-xl font-bold text-xs transition transform hover:scale-105 shadow-xl ${
                        selectedTheme.category === 'Neo-Brutalist'
                          ? 'bg-black text-white border-2 border-black'
                          : 'bg-white text-black'
                      }`}
                      style={{
                        fontFamily: selectedTheme.headlineFont,
                        boxShadow: `0 0 20px ${selectedTheme.accentColor}40`,
                      }}
                    >
                      EXPLORE TEMPLATE
                    </button>
                    <button
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition border border-white/20"
                      style={{ fontFamily: selectedTheme.bodyFont }}
                    >
                      Documentation & Tokens
                    </button>
                  </div>

                  <div className="text-[11px] font-mono text-gray-400">
                    Pairing: <span style={{ color: selectedTheme.accentColor }}>{selectedTheme.headlineFont}</span> + <span>{selectedTheme.bodyFont}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Grid of All Available Theme Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredThemes.map((theme) => {
                const isSelected = selectedTheme.id === theme.id;
                return (
                  <div
                    key={theme.id}
                    onClick={() => setSelectedTheme(theme)}
                    className={`rounded-2xl border p-5 cursor-pointer transition flex flex-col justify-between relative overflow-hidden group ${
                      isSelected
                        ? 'border-purple-500 bg-[#121626] shadow-xl shadow-purple-500/20'
                        : 'border-gray-800 bg-[#0b0e18] hover:border-gray-700'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span
                          className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase"
                          style={{
                            backgroundColor: `${theme.accentColor}20`,
                            color: theme.accentColor,
                            border: `1px solid ${theme.accentColor}40`,
                          }}
                        >
                          {theme.category}
                        </span>

                        <span className="text-[10px] font-mono text-gray-500">
                          {theme.headlineFont.split(',')[0].replace(/'/g, '')}
                        </span>
                      </div>

                      {/* Mini Preview Box */}
                      <div
                        className={`h-28 rounded-xl p-3 flex flex-col justify-center bg-gradient-to-br ${theme.bgGradient} border border-white/10`}
                      >
                        <div
                          className="text-lg font-black line-clamp-1"
                          style={{
                            fontFamily: theme.headlineFont,
                            color: theme.category === 'Neo-Brutalist' ? '#000000' : theme.accentColor,
                          }}
                        >
                          {theme.previewTitle}
                        </div>
                        <div
                          className="text-[11px] line-clamp-2 mt-1 opacity-80"
                          style={{
                            fontFamily: theme.bodyFont,
                            color: theme.category === 'Neo-Brutalist' ? '#1f2937' : '#cbd5e1',
                          }}
                        >
                          {theme.previewBody}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition">
                          {theme.name}
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {theme.tags.map((t, idx) => (
                            <span key={idx} className="text-[9px] font-mono text-gray-500">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-gray-800/80 flex items-center justify-between text-xs">
                      <span className="text-gray-400 text-[11px]">
                        {isSelected ? '⭐ Active Theme' : 'Click to preview'}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyCode(
                            `font-family: ${theme.headlineFont};\ncolor: ${theme.accentColor};`,
                            `copy-${theme.id}`
                          );
                        }}
                        className="text-[10px] font-mono font-bold text-purple-400 hover:text-purple-300"
                      >
                        {copiedKey === `copy-${theme.id}` ? '✓ Copied' : 'Copy Font CSS'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: INTERACTIVE FONT LIBRARY & VARIABLE TYPE TESTING */}
        {/* ============================================================ */}
        {activeTab === 'font_catalog' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Live Testing Control Console */}
            <div className="bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 shadow-2xl space-y-4">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <span>🎛️ Live Variable Typography Controls</span>
                  </h3>
                  <p className="text-xs text-gray-400">
                    Type your custom copy below to test real-time rendering across all curated aesthetic font families.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono text-gray-500 mr-1">Quick Pangrams:</span>
                  {SAMPLE_PANGRAMS.slice(0, 3).map((pangram, i) => (
                    <button
                      key={i}
                      onClick={() => setCustomText(pangram)}
                      className="px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-800 hover:border-gray-700 text-[10px] text-gray-300 hover:text-white transition"
                    >
                      Pangram #{i + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Textarea Input */}
              <div>
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Enter custom headline, brand name, or slogan..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-2xl px-4 py-3 text-base font-bold text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 shadow-inner"
                />
              </div>

              {/* Interactive Variable Sliders */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4 pt-2">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-1">
                    <span>Font Size</span>
                    <span className="text-purple-400 font-bold">{fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="18"
                    max="96"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-1">
                    <span>Letter Spacing</span>
                    <span className="text-purple-400 font-bold">{letterSpacing}px</span>
                  </div>
                  <input
                    type="range"
                    min="-2"
                    max="16"
                    value={letterSpacing}
                    onChange={(e) => setLetterSpacing(Number(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-1">
                    <span>Line Height</span>
                    <span className="text-purple-400 font-bold">{lineHeight}</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="2.0"
                    step="0.1"
                    value={lineHeight}
                    onChange={(e) => setLineHeight(Number(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-1">
                    <span>Font Weight</span>
                    <span className="text-purple-400 font-bold">{fontWeight}</span>
                  </div>
                  <select
                    value={fontWeight}
                    onChange={(e) => setFontWeight(Number(e.target.value))}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1 text-xs text-white"
                  >
                    <option value={300}>300 Light</option>
                    <option value={400}>400 Regular</option>
                    <option value={600}>600 SemiBold</option>
                    <option value={700}>700 Bold</option>
                    <option value={900}>900 Black</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-3">
                  <button
                    onClick={() => setIsUppercase(!isUppercase)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition border ${
                      isUppercase ? 'bg-purple-600 border-purple-500 text-white' : 'bg-gray-950 border-gray-800 text-gray-400'
                    }`}
                  >
                    AA ALL CAPS
                  </button>
                  <button
                    onClick={() => setIsItalic(!isItalic)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold italic transition border ${
                      isItalic ? 'bg-purple-600 border-purple-500 text-white' : 'bg-gray-950 border-gray-800 text-gray-400'
                    }`}
                  >
                    Italic
                  </button>
                </div>

                <div className="flex items-center pt-3">
                  <button
                    onClick={() => {
                      setFontSize(44);
                      setLetterSpacing(2);
                      setLineHeight(1.2);
                      setFontWeight(700);
                      setIsUppercase(false);
                      setIsItalic(false);
                    }}
                    className="w-full py-1.5 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 text-xs font-mono text-gray-400 hover:text-white transition"
                  >
                    ↺ Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Font Cards Grid */}
            <div className="space-y-4">
              {AESTHETIC_FONTS.map((font) => (
                <div
                  key={font.id}
                  className="bg-[#0b0e18] rounded-2xl border border-gray-800 p-6 hover:border-gray-700 transition space-y-3 group"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-850 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-base font-bold text-white">{font.name}</span>
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20 text-[10px] font-mono">
                        {font.category}
                      </span>
                      <span className="text-xs text-gray-400 hidden sm:inline">
                        ✨ {font.vibe}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-gray-400">
                        Pair with: <span className="text-gray-200">{font.recommendedPairing}</span>
                      </span>
                      <button
                        onClick={() => handleCopyCode(font.cssStyle, `css-${font.id}`)}
                        className="px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-800 hover:border-purple-500 text-xs font-mono text-gray-300 hover:text-white transition"
                      >
                        {copiedKey === `css-${font.id}` ? '✓ Copied!' : 'Copy CSS'}
                      </button>
                    </div>
                  </div>

                  {/* Live Rendered Canvas */}
                  <div className="py-2 overflow-x-auto">
                    <div
                      style={{
                        fontFamily: font.family,
                        fontSize: `${fontSize}px`,
                        letterSpacing: `${letterSpacing}px`,
                        lineHeight: lineHeight,
                        fontWeight: fontWeight,
                        textTransform: isUppercase ? 'uppercase' : 'none',
                        fontStyle: isItalic ? 'italic' : 'normal',
                      }}
                      className="text-gray-100 transition-all duration-150 break-words"
                    >
                      {customText || font.samplePhrase}
                    </div>
                  </div>

                  {/* Tags & Weights footer */}
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 pt-1">
                    <div className="flex items-center gap-1.5">
                      {font.tags.map((t, idx) => (
                        <span key={idx} className="bg-gray-950 px-2 py-0.5 rounded border border-gray-850">
                          #{t}
                        </span>
                      ))}
                    </div>
                    <span>Weights: {font.weights.join(', ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: FONT PAIRING & UI MOCKUP LAB */}
        {/* ============================================================ */}
        {activeTab === 'pairings_lab' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white">Font Pairing & Component Showcase</h2>
              <p className="text-xs text-gray-400">
                Test how high-contrast aesthetic font pairings look in real UI components (Video Thumbnails, Landing Page Cards, Hero Headers, and App Overlays).
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Component Mockup 1: Short-Form Video Overlay Card */}
              <div className="bg-[#0b0e18] rounded-3xl border border-gray-800 p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-2">
                    <span>🎬 Video Overlay & Title Card</span>
                  </span>
                  <span className="font-mono text-purple-400 text-[10px]">Syne 800 + Space Grotesk</span>
                </div>

                <div className="aspect-video w-full rounded-2xl bg-gradient-to-tr from-purple-950 via-slate-900 to-black border border-purple-500/30 p-6 flex flex-col justify-between relative overflow-hidden shadow-2xl">
                  <div className="absolute inset-0 bg-[radial-gradient(#a855f720_1px,transparent_1px)] [background-size:16px_16px]" />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-red-600 text-white font-mono text-[10px] font-black uppercase">
                      4K EPISODE #04
                    </span>
                    <span className="font-mono text-xs text-purple-300">03:45 / 24:00</span>
                  </div>

                  <div className="relative z-10 space-y-2 my-auto">
                    <h2
                      className="text-3xl sm:text-4xl font-black text-white leading-tight uppercase drop-shadow-xl"
                      style={{ fontFamily: "'Syne', sans-serif" }}
                    >
                      THE FUTURE OF INTERACTION DESIGN
                    </h2>
                    <p
                      className="text-xs sm:text-sm text-gray-300 max-w-md font-medium"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      Exploring generative interfaces, spatial computing paradigms, and zero-latency creative tools.
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center gap-3">
                    <button
                      className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs shadow-lg shadow-purple-600/40"
                      style={{ fontFamily: "'Syne', sans-serif" }}
                    >
                      WATCH FULL EPISODE ▶
                    </button>
                    <span className="text-[10px] font-mono text-gray-400" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                      STREAM: 4K 60FPS HDR
                    </span>
                  </div>
                </div>
              </div>

              {/* Component Mockup 2: Luxury Brand Product Card */}
              <div className="bg-[#0b0e18] rounded-3xl border border-gray-800 p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-2">
                    <span>🍷 Luxury Brand Product Card</span>
                  </span>
                  <span className="font-mono text-amber-400 text-[10px]">Playfair Display + Plus Jakarta</span>
                </div>

                <div className="aspect-video w-full rounded-2xl bg-gradient-to-br from-[#1c151b] via-[#100d14] to-[#08070a] border border-amber-500/30 p-6 flex flex-col justify-between relative overflow-hidden shadow-2xl">
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300">
                      MAISON DE LUXE // 1894
                    </span>
                    <span className="text-xs text-amber-400 font-bold">$420.00 USD</span>
                  </div>

                  <div className="relative z-10 space-y-1.5 my-auto">
                    <div
                      className="text-2xl sm:text-3xl font-bold text-amber-100"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      Aura Botanica No. 7
                    </div>
                    <p
                      className="text-xs text-gray-300 max-w-sm leading-relaxed"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      Extracted from midnight iris blossoms and smoked ambergris. An intoxicating fragrance crafted for the nocturnal soul.
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between">
                    <button
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold text-xs shadow-lg"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      Add to Collection
                    </button>
                    <span className="text-[10px] font-mono text-amber-200/60">Limited Edition / 500 Bottles</span>
                  </div>
                </div>
              </div>

              {/* Component Mockup 3: Cyberpunk HUD Terminal Card */}
              <div className="bg-[#0b0e18] rounded-3xl border border-gray-800 p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-2">
                    <span>⚡ Cyberpunk HUD Command Center</span>
                  </span>
                  <span className="font-mono text-cyan-400 text-[10px]">Orbitron + JetBrains Mono</span>
                </div>

                <div className="aspect-video w-full rounded-2xl bg-black border-2 border-cyan-500/50 p-6 flex flex-col justify-between relative overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.2)]">
                  <div className="absolute inset-0 bg-[radial-gradient(#06b6d415_1px,transparent_1px)] [background-size:12px_12px]" />
                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className="text-xs font-black text-cyan-400 tracking-wider uppercase"
                      style={{ fontFamily: "'Orbitron', sans-serif" }}
                    >
                      [ PROTOCOL // ALPHA-9 ]
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400">ONLINE // 99.99%</span>
                  </div>

                  <div className="relative z-10 space-y-1 my-auto">
                    <div
                      className="text-2xl font-black text-cyan-300 uppercase tracking-widest"
                      style={{ fontFamily: "'Orbitron', sans-serif" }}
                    >
                      NEURAL CORE OVERCLOCK
                    </div>
                    <div
                      className="text-xs text-gray-300 font-mono"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      &gt; sys.boost_pipeline(mode="quantum_rendering")<br />
                      &gt; cluster_latency: 0.84ms | status: nominal
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between pt-2 border-t border-cyan-500/30">
                    <span className="text-[10px] font-mono text-cyan-500">NODE: AP-SOUTHEAST-1</span>
                    <span className="text-[10px] font-mono text-white">MEMORY: 64.0 TB/s</span>
                  </div>
                </div>
              </div>

              {/* Component Mockup 4: Synthwave Retro Cassette Card */}
              <div className="bg-[#0b0e18] rounded-3xl border border-gray-800 p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-2">
                    <span>🌸 Synthwave Sunset Audio Card</span>
                  </span>
                  <span className="font-mono text-pink-400 text-[10px]">Righteous + Montserrat</span>
                </div>

                <div className="aspect-video w-full rounded-2xl bg-gradient-to-br from-purple-900 via-pink-950 to-black border border-pink-500/40 p-6 flex flex-col justify-between relative overflow-hidden shadow-2xl">
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-xs font-bold text-pink-300 uppercase font-mono">
                      SIDE A // RETRO REWIND
                    </span>
                    <span className="text-xs text-yellow-300 font-mono">BPM: 118</span>
                  </div>

                  <div className="relative z-10 space-y-1 my-auto">
                    <div
                      className="text-3xl font-normal text-pink-400 tracking-wider"
                      style={{ fontFamily: "'Righteous', cursive" }}
                    >
                      MIDNIGHT PACIFIC HIGHWAY
                    </div>
                    <div
                      className="text-xs text-pink-200/80 font-medium"
                      style={{ fontFamily: "'Montserrat', sans-serif" }}
                    >
                      Track 03 • The Midnight Synthesizer Club (1984 Remaster)
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center gap-3">
                    <div className="w-full bg-pink-950 h-2 rounded-full overflow-hidden border border-pink-500/30">
                      <div className="bg-pink-500 h-full w-2/3" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: KINETIC & ANIMATED TYPOGRAPHY FX */}
        {/* ============================================================ */}
        {activeTab === 'kinetic_fx' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 md:p-8 shadow-2xl space-y-6">
              <div>
                <span className="px-2.5 py-1 rounded-lg bg-pink-500/20 text-pink-300 font-mono text-xs font-bold border border-pink-500/30">
                  ✨ Real-Time CSS Kinetic Animations
                </span>
                <h2 className="text-2xl font-black text-white mt-2">
                  Kinetic Typography & Social Video Subtitle Presets
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  High-retention animated text presets optimized for vertical short-form reels, social channels, and TrueArtAvatar CodeVid CLI renderers.
                </p>
              </div>

              {/* Kinetic Preset Switcher */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { id: 'glow_pulse', label: '⚡ Neon Glow Pulse' },
                  { id: 'hormozi_pop', label: '🔥 Kinetic Yellow Pop-In' },
                  { id: 'wave', label: '🌊 Gradient Wave' },
                  { id: 'glitch', label: '👾 Cyber Glitch' },
                  { id: 'typewriter', label: '⌨️ Terminal Typewriter' },
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setKineticPreset(p.id as any)}
                    className={`p-3 rounded-xl text-xs font-bold transition text-center ${
                      kineticPreset === p.id
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30 border border-purple-400'
                        : 'bg-gray-950 border border-gray-800 text-gray-400 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Animated Text Showcase Box */}
              <div className="min-h-[260px] rounded-2xl bg-black border-2 border-purple-500/40 p-8 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-[radial-gradient(#a855f715_1px,transparent_1px)] [background-size:20px_20px]" />

                {kineticPreset === 'glow_pulse' && (
                  <div
                    className="text-4xl sm:text-6xl font-black text-center text-cyan-400 uppercase tracking-widest animate-pulse"
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      textShadow: '0 0 20px #06b6d4, 0 0 40px #06b6d4, 0 0 80px #0891b2',
                    }}
                  >
                    NEON KINETIC OVERDRIVE
                  </div>
                )}

                {kineticPreset === 'hormozi_pop' && (
                  <div className="space-y-3 text-center">
                    <span
                      className="inline-block px-4 py-2 rounded-2xl bg-yellow-400 text-black text-3xl sm:text-5xl font-black uppercase tracking-tight shadow-2xl transform hover:scale-105 transition"
                      style={{ fontFamily: "'Syne', sans-serif" }}
                    >
                      10X RETENTION HOOK
                    </span>
                    <div
                      className="text-sm font-bold text-gray-300 font-mono"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      "The subtitle that stops the scroll in under 0.5s."
                    </div>
                  </div>
                )}

                {kineticPreset === 'wave' && (
                  <div
                    className="text-4xl sm:text-6xl font-black text-center bg-gradient-to-r from-purple-400 via-pink-500 to-amber-400 bg-clip-text text-transparent uppercase tracking-wider"
                    style={{ fontFamily: "'Syne', sans-serif" }}
                  >
                    FLUID GRADIENT TYPOGRAPHY
                  </div>
                )}

                {kineticPreset === 'glitch' && (
                  <div
                    className="text-4xl sm:text-6xl font-black text-center text-rose-500 uppercase tracking-widest"
                    style={{
                      fontFamily: "'Orbitron', sans-serif",
                      textShadow: '2px 2px 0px #06b6d4, -2px -2px 0px #ec4899',
                    }}
                  >
                    SYSTEM_ERROR: ANOMALY
                  </div>
                )}

                {kineticPreset === 'typewriter' && (
                  <div
                    className="text-xl sm:text-3xl font-bold text-emerald-400 font-mono text-center border-r-4 border-emerald-400 pr-2 animate-pulse"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    &gt; Initializing aesthetic font engine... [SUCCESS]
                  </div>
                )}
              </div>

              {/* Code Snippet for CodeVid & React */}
              <div className="bg-gray-950 rounded-2xl border border-gray-800 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-gray-400">
                    React / TrueArtAvatar CodeVid Overlay Code
                  </span>
                  <button
                    onClick={() => handleCopyCode(
                      `<div className="text-5xl font-black text-cyan-400 uppercase animate-pulse" style={{ fontFamily: "'Orbitron', sans-serif", textShadow: "0 0 20px #06b6d4" }}>\n  KINETIC TITLE\n</div>`,
                      'kinetic-code'
                    )}
                    className="text-xs font-bold text-purple-400 hover:text-purple-300 font-mono"
                  >
                    {copiedKey === 'kinetic-code' ? '✓ Copied JSX!' : 'Copy JSX'}
                  </button>
                </div>
                <pre className="text-[11px] font-mono text-gray-300 bg-black/60 p-3 rounded-xl overflow-x-auto border border-gray-850">
                  <code>{`<div className="text-5xl font-black text-cyan-400 uppercase animate-pulse" style={{ fontFamily: "'Orbitron', sans-serif", textShadow: "0 0 20px #06b6d4" }}>
  KINETIC TITLE
</div>`}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: 1-CLICK TAILWIND & CSS EXPORT CENTER */}
        {/* ============================================================ */}
        {activeTab === 'css_exporter' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-[#0b0e1a] rounded-3xl border border-gray-800 p-6 md:p-8 shadow-2xl space-y-6">
              <div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold border border-emerald-500/30">
                  📦 Universal Design Tokens
                </span>
                <h2 className="text-2xl font-black text-white mt-2">
                  1-Click Typography CSS & Tailwind Token Exporter
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Copy ready-to-paste Web Font imports, Tailwind CSS config extensions, and global typography stylesheet rules.
                </p>
              </div>

              {/* Box 1: HTML Head Font Preload Link */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                    1. HTML &lt;head&gt; Font Preload Link
                  </label>
                  <button
                    onClick={() => handleCopyCode(
                      `<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Bebas+Neue&family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900&family=Caveat:wght@400..700&family=Cinzel+Decorative:wght@400;700;900&family=Cinzel:wght@400..900&family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&family=DM+Serif+Display:ital@0;1&family=Inter:wght@100..900&family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&family=Montserrat:ital,wght@0,100..900;1,100..900&family=Orbitron:wght@400..900&family=Outfit:wght@100..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&family=Righteous&family=Space+Grotesk:wght@300..700&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&family=Syne:wght@400..800&family=Uncial+Antiqua&display=swap" rel="stylesheet">`,
                      'html-head'
                    )}
                    className="text-xs font-bold text-purple-400 hover:text-purple-300 font-mono"
                  >
                    {copiedKey === 'html-head' ? '✓ Copied Link!' : 'Copy HTML Link'}
                  </button>
                </div>
                <pre className="text-xs font-mono text-purple-300 bg-black/60 p-3 rounded-xl overflow-x-auto border border-gray-850">
                  <code>{`<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@400..800&family=Space+Grotesk:wght@300..700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Orbitron:wght@400..900&display=swap" rel="stylesheet">`}</code>
                </pre>
              </div>

              {/* Box 2: Tailwind CSS Config Theme Extend */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                    2. Tailwind Config (tailwind.config.js) Font Families
                  </label>
                  <button
                    onClick={() => handleCopyCode(
                      `module.exports = {\n  theme: {\n    extend: {\n      fontFamily: {\n        syne: ['Syne', 'sans-serif'],\n        space: ['"Space Grotesk"', 'sans-serif'],\n        playfair: ['"Playfair Display"', 'serif'],\n        bodoni: ['"Bodoni Moda"', 'serif'],\n        cinzel: ['"Cinzel Decorative"', 'serif'],\n        orbitron: ['Orbitron', 'sans-serif'],\n        righteous: ['Righteous', 'cursive'],\n        jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],\n        jetbrains: ['"JetBrains Mono"', 'monospace'],\n        caveat: ['Caveat', 'cursive'],\n      },\n    },\n  },\n};`,
                      'tailwind-config'
                    )}
                    className="text-xs font-bold text-purple-400 hover:text-purple-300 font-mono"
                  >
                    {copiedKey === 'tailwind-config' ? '✓ Copied Config!' : 'Copy Tailwind Config'}
                  </button>
                </div>
                <pre className="text-xs font-mono text-cyan-300 bg-black/60 p-3 rounded-xl overflow-x-auto border border-gray-850">
                  <code>{`module.exports = {
  theme: {
    extend: {
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        space: ['"Space Grotesk"', 'sans-serif'],
        playfair: ['"Playfair Display"', 'serif'],
        orbitron: ['Orbitron', 'sans-serif'],
        jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],
        jetbrains: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
};`}</code>
                </pre>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AestheticFontStudio;
