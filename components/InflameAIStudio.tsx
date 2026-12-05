import React, { useState, useRef, useEffect } from 'react';
import { ChatMode } from '../types';

interface InflameAIStudioProps {
  onBack?: () => void;
  onNavigateToAIVideo?: () => void;
  onNavigateToMoneyPrinter?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToRankChief?: () => void;
  onNavigateToSketch?: () => void;
}

type InflameTab = 'ugc_engine' | 'campaign_marketplace' | 'content_approval' | 'rate_calculator' | 'growth_optimizer';

interface CampaignDeal {
  id: string;
  brand: string;
  logo: string;
  title: string;
  niche: 'Tech & SaaS' | 'Beauty & Skincare' | 'Fitness & Wellness' | 'Fashion & Apparel' | 'Food & Beverage' | 'Gaming & Apps';
  payoutPerVideo: number;
  totalBudget: number;
  platform: string;
  deliverables: string;
  spotsLeft: number;
  deadline: string;
  status: 'Open' | 'Fast Approval' | 'High Payout';
  briefSummary: string;
  requirements: string[];
}

interface UGCScriptScene {
  id: number;
  timeRange: string;
  phase: 'Hook (0-3s)' | 'Problem / Agitate (3-10s)' | 'Solution / Demo (10-22s)' | 'CTA / Offer (22-30s)';
  visualAction: string;
  spokenAudio: string;
  textOverlay: string;
  bRollCue: string;
}

const SAMPLE_CAMPAIGNS: CampaignDeal[] = [
  {
    id: 'camp-1',
    brand: 'Aura Glow Skincare',
    logo: '✨',
    title: 'Morning Routine Dewy Serum UGC Showcase',
    niche: 'Beauty & Skincare',
    payoutPerVideo: 450,
    totalBudget: 9000,
    platform: 'Short-Form 9:16 & Visual Stories',
    deliverables: '1x 25-30s Raw UGC Video + 3 Alternate 3-sec Hooks',
    spotsLeft: 4,
    deadline: 'In 3 Days',
    status: 'Fast Approval',
    briefSummary: 'Film natural morning lighting application of our Vitamin C glow serum. Focus on instant skin hydration, no heavy makeup.',
    requirements: ['Show bare skin before & after', 'Natural bathroom/vanity lighting', 'Mention "No sticky residue"', 'Clear CTA with promo code'],
  },
  {
    id: 'camp-2',
    brand: 'PulseHydrate Pro',
    logo: '⚡',
    title: 'Gym & Crossfit Electrolyte Fuel Challenge',
    niche: 'Fitness & Wellness',
    payoutPerVideo: 600,
    totalBudget: 12000,
    platform: 'Vertical Action Shorts',
    deliverables: '2x High-Energy Workout Shorts + Voiceover',
    spotsLeft: 2,
    deadline: 'In 5 Days',
    status: 'High Payout',
    briefSummary: 'Capture sweat-inducing workout session with quick shaker mix bottle transition and mid-workout hydration boost reaction.',
    requirements: ['High energy B-roll cuts', 'Sound effects on mix shake', 'Emphasize zero sugar & clean energy', 'Direct link in bio mention'],
  },
  {
    id: 'camp-3',
    brand: 'NextGen AI Workspace',
    logo: '🤖',
    title: 'Workflow Automation & Creator Time-Saver Demo',
    niche: 'Tech & SaaS',
    payoutPerVideo: 850,
    totalBudget: 17000,
    platform: 'Short Video & Executive Network',
    deliverables: '1x Problem-Agitate Screen Record + Talking Head',
    spotsLeft: 6,
    deadline: 'In 2 Days',
    status: 'High Payout',
    briefSummary: 'Start with "How I save 15 hours a week as a creator". Show frustrating manual workflow vs 1-click AI generation.',
    requirements: ['Screen capture with zoom-ins', 'Crisp mic audio (Lavalier/Studio)', 'Mention free trial no CC needed', 'Hook must hit in first 2 seconds'],
  },
  {
    id: 'camp-4',
    brand: 'Urban Thread Minimalist',
    logo: '🧥',
    title: 'Capsule Wardrobe Styling & Fit Check',
    niche: 'Fashion & Apparel',
    payoutPerVideo: 350,
    totalBudget: 7000,
    platform: 'Visual Stories & Carousels',
    deliverables: '1x Outfit Transition Reel + 3 Story Swipes',
    spotsLeft: 8,
    deadline: 'In 6 Days',
    status: 'Open',
    briefSummary: 'Create a 3-way styling video pairing our waterproof commuter jacket with casual, gym, and dinner fits.',
    requirements: ['Smooth jump-cut transitions', 'Aesthetic lo-fi or trending audio', 'Show water repellency test', 'Tag brand handle in caption'],
  },
];

const VIRAL_HOOK_TEMPLATES = [
  {
    archetype: 'Curiosity Gap 🎣',
    badge: '94% Retention',
    hook: 'The one creator marketing secret brands pray you never discover...',
    sub: 'Draws viewers in by creating an immediate knowledge void that demands resolution.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    archetype: 'Contrarian / Myth-Buster 🥊',
    badge: 'Viral Debate',
    hook: 'Stop spending hours editing videos. You are literally wasting your time.',
    sub: 'Challenges conventional wisdom and triggers instant emotional engagement and comments.',
    color: 'from-rose-500 to-red-600',
  },
  {
    archetype: 'Problem-Agitate-Solve ⚡',
    badge: 'High Conversion',
    hook: 'If your views are stuck under 500, check this one setting immediately.',
    sub: 'Targets specific creator pain points and offers an instant, actionable breakthrough.',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    archetype: 'Visual Disruption / Stop-Scroll 🤯',
    badge: 'Top Thumb-Stop',
    hook: 'Wait... did you seriously not know you could get paid instantly for this?',
    sub: 'Pairs shocking statement with rapid motion cut to halt thumb scrolling in under 1 second.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    archetype: 'Relatable Story / POV 📱',
    badge: 'Authentic UGC',
    hook: 'POV: You stopped working a 9-5 and now brands pay your rent with AI tools...',
    sub: 'Builds genuine creator-to-audience rapport and aspirational lifestyle intrigue.',
    color: 'from-emerald-500 to-teal-600',
  },
];

export const InflameAIStudio: React.FC<InflameAIStudioProps> = ({
  onBack,
  onNavigateToAIVideo,
  onNavigateToMoneyPrinter,
  onNavigateToYouTube,
  onNavigateToRankChief,
  onNavigateToSketch,
}) => {
  const [activeTab, setActiveTab] = useState<InflameTab>('ugc_engine');

  // UGC Script Generator State
  const [productName, setProductName] = useState('GlowRevive AI Face Serum');
  const [targetAudience, setTargetAudience] = useState('Gen-Z & Millennials seeking glass skin routines');
  const [selectedHookArchetype, setSelectedHookArchetype] = useState(VIRAL_HOOK_TEMPLATES[0].archetype);
  const [toneOfVoice, setToneOfVoice] = useState('Casual & Authentic (Creator Native)');
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '16:9' | '4:5'>('9:16');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [generatedScenes, setGeneratedScenes] = useState<UGCScriptScene[]>([
    {
      id: 1,
      timeRange: '0:00 - 0:03',
      phase: 'Hook (0-3s)',
      visualAction: 'Extreme close-up of dull skin, suddenly smiling as serum dropper glints in golden sunlight.',
      spokenAudio: 'I used to think glowing glass skin was a camera filter lie until I tested this exact serum for 7 days...',
      textOverlay: 'WAIT TILL THE END 😱 (No Filter)',
      bRollCue: 'Sound effect: Record scratch + whoosh transition',
    },
    {
      id: 2,
      timeRange: '0:03 - 0:11',
      phase: 'Problem / Agitate (3-10s)',
      visualAction: 'Side-by-side split screen showing old sticky moisturizers vs this ultra-lightweight liquid formulation.',
      spokenAudio: 'Most serums leave your face feeling sticky and greasy all afternoon, ruining your makeup base.',
      textOverlay: 'Standard Serums ❌ vs GlowRevive ✅',
      bRollCue: 'Macro texture zoom showing instant skin absorption',
    },
    {
      id: 3,
      timeRange: '0:11 - 0:22',
      phase: 'Solution / Demo (10-22s)',
      visualAction: 'Applying 3 drops onto cheeks, gently patting in. Instant luminous reflection without oily shine.',
      spokenAudio: 'This has 10% pure Hyaluronic Acid and Niacinamide. Look at how my skin drinks this up in literally 4 seconds.',
      textOverlay: 'Hydration Locked In 💧 4-Sec Absorption',
      bRollCue: 'Trending upbeat aesthetic lo-fi background beat',
    },
    {
      id: 4,
      timeRange: '0:22 - 0:30',
      phase: 'CTA / Offer (22-30s)',
      visualAction: 'Holding sleek bottle towards camera with a genuine smile, pointing down towards clickable promo link.',
      spokenAudio: 'They are doing a buy-1-get-1 flash sale right now. Tap the link down below before it sells out again!',
      textOverlay: '🔥 50% OFF FLASH SALE ➔ Link in Bio',
      bRollCue: 'Soft bell chime + promotional banner slide-in',
    },
  ]);

  // Video Inspection & Approval State
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignDeal>(SAMPLE_CAMPAIGNS[0]);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoTimestamp, setVideoTimestamp] = useState(12);
  const [checklist, setChecklist] = useState({
    hookCheck: true,
    brandCompliance: true,
    audioClarity: true,
    hdLighting: true,
    ctaClarity: true,
  });
  const [isApproved, setIsApproved] = useState(false);
  const [payoutSuccess, setPayoutSuccess] = useState(false);

  // Rate Card Calculator State
  const [creatorFollowers, setCreatorFollowers] = useState(45000);
  const [creatorAvgViews, setCreatorAvgViews] = useState(18500);
  const [engagementRate, setEngagementRate] = useState(5.8);
  const [contentType, setContentType] = useState<'Raw UGC' | 'Edited Short' | 'Paid Whitelist Ad' | 'Full Perpetuity'>('Edited Short');
  const [rightsDuration, setRightsDuration] = useState<'Organic (30 Days)' | 'Paid Ads (60 Days)' | 'Unlimited Perpetuity'>('Paid Ads (60 Days)');

  // Dynamic Rate Calculation
  const baseRate = Math.round((creatorAvgViews * 0.022) + (creatorFollowers * 0.004) * (engagementRate / 4));
  const typeMultiplier = contentType === 'Raw UGC' ? 0.8 : contentType === 'Edited Short' ? 1.0 : contentType === 'Paid Whitelist Ad' ? 1.45 : 2.2;
  const rightsMultiplier = rightsDuration === 'Organic (30 Days)' ? 1.0 : rightsDuration === 'Paid Ads (60 Days)' ? 1.35 : 1.9;
  const estimatedRate = Math.round(baseRate * typeMultiplier * rightsMultiplier);
  const estimatedROAS = (3.4 + (engagementRate * 0.25)).toFixed(1);

  // Handle AI Script Generation
  const handleGenerateScript = () => {
    setIsGeneratingScript(true);
    setTimeout(() => {
      setIsGeneratingScript(false);
      setGeneratedScenes([
        {
          id: 1,
          timeRange: '0:00 - 0:03',
          phase: 'Hook (0-3s)',
          visualAction: `Dynamic stop-scroll motion with ${productName}, holding product close to camera with high-energy expression.`,
          spokenAudio: `${selectedHookArchetype.split(' ')[0]} If you are in the market for ${productName}, do NOT buy it until you see this demonstration.`,
          textOverlay: `🚨 STOP SCROLLING • ${productName}`,
          bRollCue: 'Bass drop transition + fast zoom-in',
        },
        {
          id: 2,
          timeRange: '0:03 - 0:11',
          phase: 'Problem / Agitate (3-10s)',
          visualAction: `Demonstrating pain point for ${targetAudience}. Frustrated facial reaction with standard alternatives.`,
          spokenAudio: `Everyone complains about low performance and high prices with traditional options that simply don't deliver.`,
          textOverlay: 'The Common Problem ❌ vs Reality',
          bRollCue: 'Snappy split screen with red alert tint',
        },
        {
          id: 3,
          timeRange: '0:11 - 0:22',
          phase: 'Solution / Demo (10-22s)',
          visualAction: `Step-by-step live demo using ${productName}. Satisfying tactile sound and visual proof.`,
          spokenAudio: `With this, you get instant seamless results in seconds. The difference is night and day from day one.`,
          textOverlay: `✨ Real-time Results • 100% Verified`,
          bRollCue: 'Upbeat trending studio audio backing',
        },
        {
          id: 4,
          timeRange: '0:22 - 0:30',
          phase: 'CTA / Offer (22-30s)',
          visualAction: `Showing special limited promotion code on screen with cheerful wrap-up gesture.`,
          spokenAudio: `Claim the exclusive discount by tapping the link right below before this batch sells out!`,
          textOverlay: '🎁 GET YOURS NOW ➔ Link Below',
          bRollCue: 'Subtle sparkle VFX + chime audio',
        },
      ]);
    }, 900);
  };

  const handleApproveAndSettle = () => {
    setIsApproved(true);
    setPayoutSuccess(true);
    setTimeout(() => {
      setPayoutSuccess(false);
    }, 4000);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#040612] text-gray-100 overflow-hidden font-sans selection:bg-orange-500 selection:text-white">
      {/* Top Header - Inflame AI Hub */}
      <header className="border-b border-gray-800/80 bg-[#060919] px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-2xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Command Center"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-3">
            {/* Embossed Inflame 3D Icon */}
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-600 flex items-center justify-center text-white shadow-[0_8px_20px_rgba(249,115,22,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.6)] border-t border-white/40">
              <span className="text-xl filter drop-shadow">🔥</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-black tracking-wider uppercase bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 bg-clip-text text-transparent">
                  TRUEARTAVATAR CREATORUGC • VIRAL CREATOR MARKETING SUITE
                </span>
                <span className="px-2 py-0.2 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-300 text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
                  INSTANT PAYOUTS • NO ESCROW DELAY
                </span>
              </div>
              <h1 className="text-sm font-black text-white flex items-center gap-2">
                <span>AI Creator Collaboration, Viral Hook Studio & Campaign Automation</span>
              </h1>
            </div>
          </div>
        </div>

        {/* Global Hub Navigation Links */}
        <div className="flex items-center gap-2">
          {onNavigateToAIVideo && (
            <button
              onClick={onNavigateToAIVideo}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>🎬</span> TrueArtAvatar GenVid
            </button>
          )}
          {onNavigateToSketch && (
            <button
              onClick={onNavigateToSketch}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-purple-500/60 text-xs font-semibold text-gray-300 hover:text-purple-300 transition flex items-center gap-1.5"
            >
              <span>🎨</span> TrueArtAvatar SketchAnim
            </button>
          )}
          {onNavigateToMoneyPrinter && (
            <button
              onClick={onNavigateToMoneyPrinter}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-emerald-500/60 text-xs font-semibold text-gray-300 hover:text-emerald-300 transition flex items-center gap-1.5"
            >
              <span>⚡</span> TrueArtAvatar AutoShorts
            </button>
          )}
          {onNavigateToRankChief && (
            <button
              onClick={onNavigateToRankChief}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-blue-500/60 text-xs font-semibold text-gray-300 hover:text-blue-300 transition flex items-center gap-1.5"
            >
              <span>👑</span> TrueArtAvatar RankSEO
            </button>
          )}
        </div>
      </header>

      {statusMessage && (
        <div className="mx-6 mt-3 px-4 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-300 flex items-center justify-between">
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="text-emerald-200 hover:text-white font-bold ml-4">Dismiss</button>
        </div>
      )}

      {/* Main CreatorUGC Suite Tab Navigation */}
      <nav className="bg-[#050717] border-b border-gray-800 px-6 py-2 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-2">
          {[
            { id: 'ugc_engine', label: '1️⃣ Viral UGC Script & Hook Studio', badge: 'AI Scriptwriter' },
            { id: 'campaign_marketplace', label: '2️⃣ Brand Deals & Creator Hub', badge: 'Active Campaigns' },
            { id: 'content_approval', label: '3️⃣ Video Verification & Instant Payout', badge: 'Zero Escrow' },
            { id: 'rate_calculator', label: '4️⃣ Creator Rate & Monetization Engine', badge: 'ROI Predictor' },
            { id: 'growth_optimizer', label: '5️⃣ A/B Hook & Retention Analytics', badge: 'Thumb-Stop AI' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as InflameTab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 text-white shadow-md shadow-orange-500/30 ring-1 ring-white/20'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-extrabold uppercase">
                {tab.badge}
              </span>
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-orange-400 hidden lg:flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping" />
          <span>TrueArtAvatar CreatorUGC Protocol v4.8</span>
        </div>
      </nav>

      {/* Main Workspace Area */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: VIRAL UGC SCRIPT & HOOK STUDIO                         */}
        {/* ============================================================ */}
        {activeTab === 'ugc_engine' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Hero Feature Banner */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-950/60 via-orange-950/40 to-rose-950/50 border border-orange-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40 text-[10px] font-mono font-bold">
                    TRUEARTAVATAR CREATORUGC SCRIPT & HOOK ENGINE
                  </span>
                  <span className="text-xs text-gray-400">High-converting 30-second native video frameworks</span>
                </div>
                <h2 className="text-xl font-black text-white mt-1">
                  AI Viral UGC Scriptwriter & Multi-Hook Generator 🎬
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl leading-relaxed">
                  Generate high-retention vertical shorts, visual stories, and widescreen creator scripts with timecoded visual cues, spoken dialogue, on-screen text overlays, and high-impact thumb-stopping hooks.
                </p>
              </div>

              <button
                onClick={handleGenerateScript}
                disabled={isGeneratingScript}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:scale-105 active:scale-95 transition disabled:opacity-50 flex items-center gap-2 shrink-0"
              >
                {isGeneratingScript ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Synthesizing Viral UGC...</span>
                  </>
                ) : (
                  <>
                    <span>⚡</span>
                    <span>Generate AI UGC Script</span>
                  </>
                )}
              </button>
            </div>

            {/* Hook Archetype Selector */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider font-mono">
                Select Tested Viral Hook Archetype:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {VIRAL_HOOK_TEMPLATES.map((hook, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedHookArchetype(hook.archetype)}
                    className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                      selectedHookArchetype === hook.archetype
                        ? 'bg-gradient-to-b from-orange-950/80 to-gray-900 border-orange-400 shadow-lg shadow-orange-500/20 ring-1 ring-orange-400/50'
                        : 'bg-gray-900/60 border-gray-800 hover:border-gray-700 hover:bg-gray-800/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-black text-white">{hook.archetype}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-orange-500/20 text-orange-300 font-mono">
                          {hook.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-300 line-clamp-2 italic font-serif">
                        "{hook.hook}"
                      </p>
                    </div>
                    <div className="text-[10px] text-gray-400 mt-2 line-clamp-2">
                      {hook.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Script Input Parameters & Live Preview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Product & Prompt Setup (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-3.5 shadow-xl">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-400" />
                    Campaign & Product Parameters
                  </h3>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                      Product / Service Name
                    </label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                      Target Audience & Persona
                    </label>
                    <input
                      type="text"
                      value={targetAudience}
                      onChange={(e) => setTargetAudience(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:border-orange-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Tone of Voice
                      </label>
                      <select
                        value={toneOfVoice}
                        onChange={(e) => setToneOfVoice(e.target.value)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2 text-xs text-white"
                      >
                        <option value="Casual & Authentic (Creator Native)">Casual & Authentic (Creator Native)</option>
                        <option value="Problem-Agitate-Solve (Direct Response)">Direct Response Sales</option>
                        <option value="Hyped & Excited (Unboxing)">Hyped & Excited (Unboxing)</option>
                        <option value="Skeptical turned Believer">Skeptical turned Believer</option>
                        <option value="Cinematic Luxury ASMR">Cinematic Luxury ASMR</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Target Aspect Ratio
                      </label>
                      <select
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2 text-xs text-white"
                      >
                        <option value="9:16">9:16 (Vertical Shorts / Stories)</option>
                        <option value="1:1">1:1 (Square Social Feed)</option>
                        <option value="16:9">16:9 (Widescreen Stream)</option>
                        <option value="4:5">4:5 (Portrait Feed Ads)</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-800 flex items-center justify-between text-xs">
                    <span className="text-gray-400 font-mono text-[11px]">Recommended Duration:</span>
                    <span className="font-bold text-orange-400 font-mono">25 - 32 Seconds</span>
                  </div>
                </div>

                {/* Safe-Zone Layout Guide */}
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Safe-Zone Overlay Guides
                    </span>
                    <span className="px-2 py-0.5 rounded bg-orange-950 text-orange-300 text-[10px] font-mono">
                      {aspectRatio} UI Mask
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-400 leading-relaxed">
                    TrueArtAvatar CreatorUGC automatically verifies that all text overlays and product framing sit cleanly inside vertical safe zones, avoiding account usernames, caption bars, and right-side interactive buttons.
                  </div>
                </div>
              </div>

              {/* Right Column: Timed Multi-Scene Storyboard (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-pulse" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                        Timecoded UGC Storyboard Pipeline
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(
                          generatedScenes.map((s) => `[${s.timeRange}] ${s.phase}\nVisual: ${s.visualAction}\nSpoken: "${s.spokenAudio}"\nOverlay: ${s.textOverlay}\nCue: ${s.bRollCue}\n`).join('\n')
                        );
                        setStatusMessage('Script copied to clipboard!');
                      }}
                      className="px-3 py-1 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-mono text-gray-300 hover:text-white transition flex items-center gap-1.5"
                    >
                      <span>📋</span> Copy Full Script
                    </button>
                  </div>

                  {/* Scene Cards List */}
                  <div className="space-y-3">
                    {generatedScenes.map((scene) => (
                      <div
                        key={scene.id}
                        className="p-4 rounded-2xl bg-gray-950/70 border border-gray-800 space-y-2.5 hover:border-orange-500/40 transition"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-300 text-[10px] font-mono font-bold">
                              {scene.timeRange}
                            </span>
                            <span className="text-xs font-black text-white">{scene.phase}</span>
                          </div>
                          <span className="text-[10px] font-mono text-gray-400">Scene #{scene.id}</span>
                        </div>

                        {/* Spoken Audio Script */}
                        <div className="p-2.5 rounded-xl bg-[#070a19] border border-gray-800/80">
                          <span className="text-[10px] font-bold text-orange-400 uppercase font-mono block mb-0.5">
                            🗣️ Spoken Voiceover / A-Roll:
                          </span>
                          <p className="text-xs text-gray-100 italic font-serif">"{scene.spokenAudio}"</p>
                        </div>

                        {/* Visual & On-Screen Overlay Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="p-2 rounded-xl bg-gray-900/60 border border-gray-800">
                            <span className="text-[10px] font-bold text-cyan-400 uppercase font-mono block">
                              🎥 Visual Action & Framing:
                            </span>
                            <p className="text-[11px] text-gray-300 mt-0.5">{scene.visualAction}</p>
                          </div>
                          <div className="p-2 rounded-xl bg-gray-900/60 border border-gray-800">
                            <span className="text-[10px] font-bold text-pink-400 uppercase font-mono block">
                              🔤 On-Screen Text Overlay:
                            </span>
                            <p className="text-[11px] text-yellow-300 font-bold mt-0.5">{scene.textOverlay}</p>
                          </div>
                        </div>

                        <div className="text-[10px] font-mono text-gray-500 pt-1 flex items-center gap-1.5">
                          <span>🎵 Audio / SFX Cue:</span>
                          <span className="text-gray-400">{scene.bRollCue}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: BRAND DEALS & CREATOR CAMPAIGN HUB                     */}
        {/* ============================================================ */}
        {activeTab === 'campaign_marketplace' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-orange-950/60 via-indigo-950/40 to-amber-950/50 border border-orange-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40 text-[10px] font-mono font-bold">
                  CREATORUGC BRAND DEALS MARKETPLACE
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Active Brand Opportunities & Creator Collaboration
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Connect directly with verified brands running high-performance creator campaigns. Instant rate matching and no messy email negotiation.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  $45,000 Total Active Escrow
                </span>
              </div>
            </div>

            {/* Campaign Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SAMPLE_CAMPAIGNS.map((camp) => (
                <div
                  key={camp.id}
                  className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-4 hover:border-orange-500/50 transition-all shadow-xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-500/20 to-amber-500/20 border border-orange-400/30 flex items-center justify-center text-2xl shadow-inner">
                          {camp.logo}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-orange-400 font-mono uppercase">
                              {camp.brand}
                            </span>
                            <span className="px-2 py-0.2 rounded-full bg-gray-800 text-[10px] text-gray-300 font-medium">
                              {camp.niche}
                            </span>
                          </div>
                          <h3 className="text-base font-black text-white mt-0.5">{camp.title}</h3>
                        </div>
                      </div>

                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
                        ${camp.payoutPerVideo} / post
                      </span>
                    </div>

                    <p className="text-xs text-gray-300 leading-relaxed mt-2">{camp.briefSummary}</p>

                    <div className="mt-4 p-3 rounded-2xl bg-gray-950/70 border border-gray-800/80 space-y-1.5">
                      <span className="text-[10px] font-bold text-gray-400 uppercase font-mono block">
                        Mandatory Requirements:
                      </span>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-gray-300">
                        {camp.requirements.map((req, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="text-orange-400 text-xs">✓</span>
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-800 flex items-center justify-between">
                    <div className="text-[11px] font-mono text-gray-400">
                      <span>Spots: </span>
                      <strong className="text-white">{camp.spotsLeft} remaining</strong> • {camp.deadline}
                    </div>

                    <button
                      onClick={() => {
                        setSelectedCampaign(camp);
                        setActiveTab('content_approval');
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 text-white font-bold text-xs shadow-md transition active:scale-95 flex items-center gap-1.5"
                    >
                      <span>Submit Content</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: VIDEO VERIFICATION & INSTANT PAYOUT (ZERO ESCROW)     */}
        {/* ============================================================ */}
        {activeTab === 'content_approval' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-950/50 via-gray-900 to-orange-950/50 border border-emerald-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold">
                  CREATORUGC VERIFICATION & PAYOUT ENGINE
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Frame-by-Frame Video Review & Instant Settlement ⚡
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Automated checklist validation for brands. As soon as deliverables meet requirements, payout settles directly into creator wallet with zero hold periods.
                </p>
              </div>

              <div className="text-right">
                <div className="text-[10px] uppercase font-mono text-gray-400">Campaign Payout</div>
                <div className="text-2xl font-black text-emerald-400 font-mono">
                  ${selectedCampaign.payoutPerVideo}.00 USD
                </div>
              </div>
            </div>

            {/* Payout Success Alert */}
            {payoutSuccess && (
              <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 flex items-center justify-between animate-bounce">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎉</span>
                  <div>
                    <div className="text-xs font-bold text-white">Instant Payout Settled Successfully!</div>
                    <div className="text-[11px] text-emerald-300">
                      ${selectedCampaign.payoutPerVideo}.00 transferred to Creator Wallet • Transaction Ref: #INF-{Date.now().toString().slice(-6)}
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-black text-xs font-black">
                  PAID INSTANTLY
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Simulated Video Player & Annotations (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                        Submitted UGC Draft ({selectedCampaign.brand})
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400">1080x1920 (60 FPS)</span>
                  </div>

                  {/* Video Viewport Simulated Canvas */}
                  <div className="relative aspect-[9/16] max-h-[460px] mx-auto rounded-2xl bg-black border-2 border-gray-700 overflow-hidden flex items-center justify-center shadow-2xl group">
                    {/* Simulated Scene Graphic */}
                    <div className="absolute inset-0 bg-gradient-to-b from-[#18112c] via-[#0d122b] to-[#12081f] flex flex-col items-center justify-between p-6">
                      {/* Top Overlay Badge */}
                      <div className="w-full flex items-center justify-between text-[11px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-black/60 text-white backdrop-blur">
                          {selectedCampaign.brand}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-orange-500/80 text-white font-bold">
                          UGC Showcase
                        </span>
                      </div>

                      {/* Center Visual Mockup */}
                      <div className="text-center space-y-2">
                        <div className="text-6xl animate-pulse">✨</div>
                        <div className="text-sm font-black text-white px-4 py-1.5 rounded-xl bg-black/50 backdrop-blur border border-white/20">
                          "I will never go back to regular serums!"
                        </div>
                        <div className="text-xs text-orange-300 font-mono">
                          Timestamp: 00:{videoTimestamp < 10 ? `0${videoTimestamp}` : videoTimestamp} / 00:30
                        </div>
                      </div>

                      {/* Bottom Safe Zone Overlay Marker */}
                      <div className="w-full text-center p-2 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-[10px] text-emerald-300 font-mono">
                        ✓ Inside Safe Zones • Subtitles & CTA Compliant
                      </div>
                    </div>

                    {/* Play / Pause Toggle Button */}
                    <button
                      onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                      className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-2xl">
                        {isVideoPlaying ? '⏸️' : '▶️'}
                      </div>
                    </button>
                  </div>

                  {/* Scrubber Timeline */}
                  <div className="space-y-1 pt-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-gray-400">
                      <span>00:00 (Hook)</span>
                      <span className="text-orange-400 font-bold">Scrub: 00:{videoTimestamp < 10 ? `0${videoTimestamp}` : videoTimestamp}s</span>
                      <span>00:30 (CTA)</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      value={videoTimestamp}
                      onChange={(e) => setVideoTimestamp(Number(e.target.value))}
                      className="w-full accent-orange-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: AI Compliance Checklist & Payout Action (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-4 shadow-xl">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Automated Quality & Brand Compliance
                  </h3>

                  <div className="space-y-2.5">
                    {[
                      { key: 'hookCheck', title: 'First 3-Sec Hook Retention', desc: 'Visual stop-scroll trigger present within 2.1s' },
                      { key: 'brandCompliance', title: 'Brand Guidelines Adherence', desc: 'Key features highlighted without unapproved claims' },
                      { key: 'audioClarity', title: 'Audio & Voiceover Quality', desc: 'Normalized vocal track at -14 LUFS, crisp lavalier' },
                      { key: 'hdLighting', title: '1080p Resolution & Lighting', desc: '60 FPS vertical video with natural ambient lighting' },
                      { key: 'ctaClarity', title: 'Call-To-Action & Promo Link', desc: 'Promo code clearly visible on screen for 5+ seconds' },
                    ].map((item) => (
                      <div
                        key={item.key}
                        onClick={() =>
                          setChecklist((prev: any) => ({ ...prev, [item.key]: !prev[item.key] }))
                        }
                        className="p-3 rounded-2xl bg-gray-950 border border-gray-800 flex items-start gap-3 cursor-pointer hover:border-emerald-500/50 transition"
                      >
                        <input
                          type="checkbox"
                          checked={(checklist as any)[item.key]}
                          onChange={() => {}}
                          className="mt-0.5 w-4 h-4 accent-emerald-500 cursor-pointer"
                        />
                        <div>
                          <div className="text-xs font-bold text-white">{item.title}</div>
                          <div className="text-[10px] text-gray-400 leading-snug">{item.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary & Instant Payout Button */}
                  <div className="pt-4 border-t border-gray-800 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-gray-400">Escrow Hold Time:</span>
                      <span className="text-emerald-400 font-bold">0 Seconds (Instant)</span>
                    </div>

                    <button
                      onClick={handleApproveAndSettle}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:from-emerald-400 hover:to-teal-400 text-black font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/25 transition active:scale-95 flex items-center justify-center gap-2"
                    >
                      <span>⚡</span>
                      <span>Approve & Settle Instant Payout (${selectedCampaign.payoutPerVideo})</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: CREATOR RATE & MONETIZATION CALCULATOR                 */}
        {/* ============================================================ */}
        {activeTab === 'rate_calculator' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-pink-950/50 border border-indigo-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[10px] font-mono font-bold">
                  CREATORUGC DYNAMIC RATE PROTOCOL
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Creator Rate Card & Brand ROAS Calculator 📊
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Standardized pricing algorithm backed by verified short-form, vertical stories, and long-form performance metrics. Balance fair creator pay with high brand return on ad spend.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-gray-950/80 border border-gray-800 text-right">
                <div className="text-[10px] font-mono uppercase text-gray-400">Fair Market Rate</div>
                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-300 font-mono">
                  ${estimatedRate} USD
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Sliders & Parameter Controls (6 cols) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-4 shadow-xl">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                    Channel & Performance Metrics
                  </h3>

                  {/* Followers Slider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-gray-400">Audience Following:</span>
                      <span className="font-bold text-white">{creatorFollowers.toLocaleString()} Followers</span>
                    </div>
                    <input
                      type="range"
                      min={1000}
                      max={500000}
                      step={1000}
                      value={creatorFollowers}
                      onChange={(e) => setCreatorFollowers(Number(e.target.value))}
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                  </div>

                  {/* Avg Views Slider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-gray-400">Average Views per Short:</span>
                      <span className="font-bold text-cyan-400">{creatorAvgViews.toLocaleString()} Views</span>
                    </div>
                    <input
                      type="range"
                      min={1000}
                      max={200000}
                      step={500}
                      value={creatorAvgViews}
                      onChange={(e) => setCreatorAvgViews(Number(e.target.value))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>

                  {/* Engagement Rate Slider */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-gray-400">Audience Engagement Rate:</span>
                      <span className="font-bold text-pink-400">{engagementRate}%</span>
                    </div>
                    <input
                      type="range"
                      min={1.0}
                      max={18.0}
                      step={0.1}
                      value={engagementRate}
                      onChange={(e) => setEngagementRate(Number(e.target.value))}
                      className="w-full accent-pink-500 cursor-pointer"
                    />
                  </div>

                  {/* Content Scope Selection */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Deliverable Type
                      </label>
                      <select
                        value={contentType}
                        onChange={(e) => setContentType(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2 text-xs text-white"
                      >
                        <option value="Raw UGC">Raw UGC Footage</option>
                        <option value="Edited Short">Edited 30s Short (Native)</option>
                        <option value="Paid Whitelist Ad">Spark / Whitelist Paid Ad</option>
                        <option value="Full Perpetuity">Full Perpetuity Commercial</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        Usage & Ad Rights
                      </label>
                      <select
                        value={rightsDuration}
                        onChange={(e) => setRightsDuration(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl p-2 text-xs text-white"
                      >
                        <option value="Organic (30 Days)">Organic (30 Days)</option>
                        <option value="Paid Ads (60 Days)">Paid Ads (60 Days)</option>
                        <option value="Unlimited Perpetuity">Unlimited Perpetuity</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Detailed Rate Breakdown & ROI (6 cols) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-4 shadow-xl">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    TrueArtAvatar CreatorUGC Rate Breakdown
                  </h3>

                  <div className="space-y-3 font-mono text-xs">
                    <div className="p-3 rounded-2xl bg-gray-950 border border-gray-800 flex items-center justify-between">
                      <span className="text-gray-400">Base Production Fee:</span>
                      <span className="text-white font-bold">${baseRate} USD</span>
                    </div>

                    <div className="p-3 rounded-2xl bg-gray-950 border border-gray-800 flex items-center justify-between">
                      <span className="text-gray-400">Deliverable Format Multiplier:</span>
                      <span className="text-cyan-400 font-bold">{typeMultiplier}x ({contentType})</span>
                    </div>

                    <div className="p-3 rounded-2xl bg-gray-950 border border-gray-800 flex items-center justify-between">
                      <span className="text-gray-400">Usage Rights Multiplier:</span>
                      <span className="text-pink-400 font-bold">{rightsMultiplier}x ({rightsDuration})</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/80 to-cyan-950/80 border border-emerald-500/40 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-black text-white">Suggested Final Pitch:</div>
                        <div className="text-[10px] text-emerald-300">Predicted ROAS: {estimatedROAS}x</div>
                      </div>
                      <div className="text-2xl font-black text-emerald-400 font-mono">
                        ${estimatedRate}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        `TrueArtAvatar CreatorUGC Rate Card Quote:\n- Channel: ${creatorFollowers.toLocaleString()} Followers (${creatorAvgViews.toLocaleString()} Avg Views)\n- Deliverable: ${contentType} (${rightsDuration})\n- Quoted Rate: $${estimatedRate} USD\n- Estimated ROAS: ${estimatedROAS}x`
                      );
                      setStatusMessage('Rate quote copied to clipboard!');
                    }}
                    className="w-full py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-mono font-bold text-white transition flex items-center justify-center gap-2"
                  >
                    <span>📋</span> Copy Official Rate Proposal
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: A/B HOOK & RETENTION GROWTH OPTIMIZER                 */}
        {/* ============================================================ */}
        {activeTab === 'growth_optimizer' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/60 via-indigo-950/40 to-cyan-950/50 border border-purple-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-mono font-bold">
                  CREATORUGC RETENTION & THUMB-STOP AI
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Second-by-Second Retention Curve & A/B Hook Matrix 📈
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Simulate audience drop-off and compare 3 alternate hooks side-by-side to ensure maximum algorithmic push across short-form vertical feeds.
                </p>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 text-xs font-mono text-cyan-300">
                Algorithm: For-You-Page Velocity Score
              </div>
            </div>

            {/* A/B Hook Comparison Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  variant: 'Hook A (Curiosity Void)',
                  hook: '"The secret 99% of creators are completely ignoring right now..."',
                  thumbStop: '78.4%',
                  retention3s: '64.2%',
                  score: 'A+',
                  color: 'border-cyan-500/50',
                  badge: 'Top Performer',
                },
                {
                  variant: 'Hook B (Direct Pain Agitate)',
                  hook: '"If your videos are not converting sales, you made this exact mistake."',
                  thumbStop: '71.1%',
                  retention3s: '58.0%',
                  score: 'A',
                  color: 'border-purple-500/50',
                  badge: 'High Conversion',
                },
                {
                  variant: 'Hook C (Lifestyle POV)',
                  hook: '"POV: You decided to test this viral product so your followers didn\'t have to."',
                  thumbStop: '63.5%',
                  retention3s: '49.8%',
                  score: 'B+',
                  color: 'border-orange-500/50',
                  badge: 'Authentic Tone',
                },
              ].map((variant, i) => (
                <div
                  key={i}
                  className={`p-5 rounded-3xl bg-gray-900/80 border ${variant.color} space-y-3.5 shadow-xl`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">{variant.variant}</span>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] font-bold">
                      {variant.badge}
                    </span>
                  </div>

                  <p className="text-xs text-gray-200 italic font-serif p-2.5 rounded-xl bg-gray-950 border border-gray-800">
                    {variant.hook}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                    <div className="p-2 rounded-xl bg-gray-950 text-center">
                      <div className="text-[10px] text-gray-400">Thumb-Stop Rate</div>
                      <div className="text-base font-black text-cyan-400">{variant.thumbStop}</div>
                    </div>
                    <div className="p-2 rounded-xl bg-gray-950 text-center">
                      <div className="text-[10px] text-gray-400">3-Sec Retention</div>
                      <div className="text-base font-black text-emerald-400">{variant.retention3s}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Simulated 30-Second Retention Graph */}
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                    Predicted 30-Second Audience Retention Graph
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400">Avg Completion: 48.2%</span>
              </div>

              {/* Bar Chart Simulator */}
              <div className="h-44 flex items-end gap-1.5 sm:gap-3 pt-6 pb-2 px-2 bg-gray-950 rounded-2xl border border-gray-800">
                {[
                  { sec: '1s', val: 98, label: 'Hook' },
                  { sec: '3s', val: 84, label: 'Intro' },
                  { sec: '6s', val: 76, label: 'Agitate' },
                  { sec: '10s', val: 71, label: 'Proof' },
                  { sec: '15s', val: 65, label: 'Demo' },
                  { sec: '20s', val: 58, label: 'Value' },
                  { sec: '25s', val: 52, label: 'Offer' },
                  { sec: '30s', val: 48, label: 'CTA' },
                ].map((pt, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                    <span className="text-[10px] font-mono text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {pt.val}%
                    </span>
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-orange-600 via-amber-500 to-cyan-400 transition-all group-hover:brightness-125"
                      style={{ height: `${pt.val}%` }}
                    />
                    <span className="text-[10px] font-mono text-gray-400">{pt.sec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default InflameAIStudio;
