import React, { useState, useEffect, useRef } from 'react';
import { ChatMode } from '../types';

interface CampaignAutoStudioProps {
  onBack?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToPaperclip?: () => void;
}

export type PlatformTarget = 'meta' | 'google' | 'tiktok' | 'omnichannel';
export type CampaignObjective = 'sales_roas' | 'lead_gen' | 'app_installs' | 'brand_traffic';
export type VideoAspect = '9:16' | '1:1' | '16:9';

export interface VideoCreative {
  id: string;
  name: string;
  hookType: 'Problem-Agitation' | 'Curiosity-Gap' | 'Social-Proof-UGC' | 'Transformation-Showcase' | 'Direct-Offer';
  hookText: string;
  durationSec: number;
  aspectRatio: VideoAspect;
  script: {
    hook: string;
    agitation: string;
    solution: string;
    proof: string;
    cta: string;
  };
  captionsStyle: 'hormozi_yellow' | 'cyber_neon' | 'clean_white' | 'bold_pill';
  voiceoverStyle: 'Enthusiastic Creator' | 'Authoritative Founder' | 'Friendly Relatable' | 'Cinematic Deep';
  simulatedCtr: number;
  simulatedRoas: number;
  bgGradient: string;
  activeScene: number;
}

export interface AdCopyVariant {
  id: string;
  framework: 'AIDA' | 'PAS' | 'BAB' | 'Short-Punchy';
  headline: string;
  primaryText: string;
  description: string;
  ctaButton: 'Shop Now' | 'Claim 50% Off' | 'Get Started Free' | 'Book Demo' | 'Install App';
  predictedCtr: number;
    channels: ('Social Feed' | 'Visual Stories' | 'Search Network' | 'Video Stream' | 'Short-Form Video')[];
}

export interface LandingPageData {
  title: string;
  headline: string;
  subheadline: string;
  heroCta: string;
  socialProofCount: string;
  features: { icon: string; title: string; desc: string }[];
  testimonials: { author: string; role: string; quote: string; stars: number }[];
  pricing: { tier: string; price: string; period: string; perks: string[]; isPopular?: boolean }[];
  faqs: { q: string; a: string }[];
}

export interface CrmClosedLoopStat {
  channel: string;
  adSpendUsd: number;
  impressions: number;
  clicks: number;
  adReportedLeads: number;
  crmClosedDeals: number;
  crmNetRevenueUsd: number;
  realRoas: number;
  status: 'scaling' | 'optimizing' | 'paused' | 'testing';
}

const DEFAULT_VIDEO_CREATIVES: VideoCreative[] = [
  {
    id: 'vid-1',
    name: 'Variant A: High-Hook Problem Solver',
    hookType: 'Problem-Agitation',
    hookText: 'Stop wasting $10,000/mo on bloated ad agencies that take 3 weeks to make 1 video ad.',
    durationSec: 30,
    aspectRatio: '9:16',
    script: {
      hook: 'Stop wasting $10k/month on slow agencies that take weeks to deliver mediocre ad creatives.',
      agitation: 'While your competitors test 50 fresh video hooks every week, your ad fatigue is killing your ROAS.',
      solution: 'This single AI prompt builds high-converting video ads, matching landing pages, and launches campaigns in 60 seconds.',
      proof: 'Over 4,200 brands increased their TrueArtAvatar Multi-Channel Ads ROAS by 340% within their first 14 days.',
      cta: 'Click below right now to claim your first 5 automated video ad creatives 100% free.',
    },
    captionsStyle: 'hormozi_yellow',
    voiceoverStyle: 'Enthusiastic Creator',
    simulatedCtr: 3.84,
    simulatedRoas: 4.62,
    bgGradient: 'from-purple-900 via-indigo-950 to-black',
    activeScene: 0,
  },
  {
    id: 'vid-2',
    name: 'Variant B: Social Proof & Raw UGC',
    hookType: 'Social-Proof-UGC',
    hookText: 'I went from $0.80 CPC to $0.18 CPC in 48 hours with this exact video ad script.',
    durationSec: 25,
    aspectRatio: '9:16',
    script: {
      hook: 'I went from $0.80 CPC down to $0.18 CPC in literally 48 hours.',
      agitation: 'Most ads look too polished and get instantly scrolled past like spam.',
      solution: 'These native UGC-style video ads look organic, grip retention in the first 2 seconds, and convert like crazy.',
      proof: 'Zero camera equipment needed. 100% generated with dynamic kinetic punch captions & voice sync.',
      cta: 'Tap the link to test this exact UGC template on your product today.',
    },
    captionsStyle: 'cyber_neon',
    voiceoverStyle: 'Friendly Relatable',
    simulatedCtr: 4.12,
    simulatedRoas: 5.15,
    bgGradient: 'from-emerald-950 via-teal-950 to-black',
    activeScene: 0,
  },
  {
    id: 'vid-3',
    name: 'Variant C: Direct Transformation Hook',
    hookType: 'Transformation-Showcase',
    hookText: 'Type 1 sentence -> Get 10 Campaign Ads + High-Converting Landing Page instantly.',
    durationSec: 20,
    aspectRatio: '1:1',
    script: {
      hook: 'What if you could launch an entire multi-channel ad campaign from just one single sentence?',
      agitation: 'No designers. No video editors. No landing page developers. No delay.',
      solution: 'Watch this: paste your product link, hit generate, and your full ad stack is live with closed-loop CRM tracking.',
      proof: 'Engineered for E-commerce, SaaS, Agencies, and Storefront brands.',
      cta: 'Try it free today and launch your next winning campaign before lunch.',
    },
    captionsStyle: 'bold_pill',
    voiceoverStyle: 'Authoritative Founder',
    simulatedCtr: 3.45,
    simulatedRoas: 3.88,
    bgGradient: 'from-blue-950 via-slate-900 to-black',
    activeScene: 0,
  },
];

const DEFAULT_AD_COPIES: AdCopyVariant[] = [
  {
    id: 'copy-1',
    framework: 'AIDA',
    headline: 'Launch High-Converting Video Ads in 60 Seconds',
    primaryText: 'Attention Founders & Marketers: Tired of burning ad spend on low CTR creatives? TrueArtAvatar CampMX crafts high-retention video ads, dynamic kinetic punch subtitles, and high-converting landing pages from a single prompt. Scale your social & search campaigns with closed-loop CRM optimization.',
    description: '4.6x Average ROAS | Zero Design Skills Required | Instant Export',
    ctaButton: 'Claim 50% Off',
    predictedCtr: 3.92,
    channels: ['Social Feed', 'Visual Stories', 'Short-Form Video'],
  },
  {
    id: 'copy-2',
    framework: 'PAS',
    headline: 'Ad Fatigue Killing Your ROAS? Fix It In 1 Click.',
    primaryText: 'Problem: Ad creatives fatigue in 7 days, causing your CPC to skyrocket. Agitation: Hiring creators and video editors is slow and expensive. Solution: Generate 20 high-converting video variations and landing pages on demand. Keep your ad performance at peak 24/7.',
    description: 'Cut Creative Production Costs by 85%. Start Today.',
    ctaButton: 'Get Started Free',
    predictedCtr: 4.15,
    channels: ['Social Feed', 'Visual Stories', 'Search Network'],
  },
  {
    id: 'copy-3',
    framework: 'BAB',
    headline: 'From Stagnant Sales to 4.8x ROAS on Autopilot',
    primaryText: 'Before: Spending hours fiddling with video timelines and landing page code. After: Enter your product URL once, and watch your multi-channel ads and CRM-optimized campaign deploy automatically.',
    description: 'Trusted by 4,200+ fast-growing e-commerce & SaaS brands.',
    ctaButton: 'Shop Now',
    predictedCtr: 3.75,
    channels: ['Video Stream', 'Visual Stories', 'Short-Form Video'],
  },
];

const DEFAULT_LANDING_PAGE: LandingPageData = {
  title: 'TrueArtAvatar CampMX - Automated Performance Creative Engine',
  headline: 'Create High-Converting Video Ads & Landing Pages in Under 1 Minute',
  subheadline: 'Enter a single prompt to generate viral video ads, high-converting landing pages, and optimize social & search campaigns using closed-loop CRM sales data.',
  heroCta: 'Start Free 14-Day Trial',
  socialProofCount: 'Over 4,200+ brands and marketing teams scaling with 4.2x Average ROAS',
  features: [
    {
      icon: '⚡',
      title: 'Single-Prompt Generation',
      desc: 'Type your product URL or description and generate full ad suites with video, copy, and landing pages in 60s.',
    },
    {
      icon: '🎬',
      title: 'High-Retention Video Ads',
      desc: 'Kinetic punch captions, dynamic B-roll, 60fps spring transitions, and multi-angle hooks (9:16, 1:1, 16:9).',
    },
    {
      icon: '🌐',
      title: 'Matching High-Converting Pages',
      desc: 'Instantly deployed landing pages matching your ad messaging to guarantee maximum conversion consistency.',
    },
    {
      icon: '📈',
      title: 'Closed-Loop CRM Feedback',
      desc: 'Sync real closed revenue from payment gateways, e-commerce carts, or CRM pipelines to auto-scale winning ad sets.',
    },
  ],
  testimonials: [
    {
      author: 'Sarah Lin',
      role: 'Head of Growth at CloudScale SaaS',
      quote: 'We replaced our entire 3-person creative contractor agency. Our social ad spend efficiency doubled in the first month!',
      stars: 5,
    },
    {
      author: 'David Vance',
      role: 'E-commerce Founder (7-figure brand)',
      quote: 'The video hooks are genuinely viral. The fact that it builds the matching landing page in the same breath is unmatched.',
      stars: 5,
    },
    {
      author: 'Elena Rostova',
      role: 'Performance Marketing Director',
      quote: 'The closed-loop CRM optimization alone saved us over $14k in wasted ad spend on fake bot clicks.',
      stars: 5,
    },
  ],
  pricing: [
    {
      tier: 'Starter Growth',
      price: '$49',
      period: '/month',
      perks: ['25 AI Video Ad Creatives / mo', '3 High-Converting Landing Pages', 'Multi-Network 1-Click Export', 'Standard Subtitle Engine'],
    },
    {
      tier: 'Scale Pro',
      price: '$129',
      period: '/month',
      perks: ['Unlimited Video Ad Variations', 'Unlimited Landing Pages & A/B Tests', 'Closed-Loop CRM Revenue Sync', 'Kinetic Punch Captions', 'Multi-channel Auto-Optimization AI'],
      isPopular: true,
    },
    {
      tier: 'Agency Scale',
      price: '$299',
      period: '/month',
      perks: ['10 Client Workspaces', 'White-Label Landing Page Domains', 'Custom Voice Clones & 4K Render', 'Dedicated Webhook API Pipeline'],
    },
  ],
  faqs: [
    {
      q: 'How does the single-prompt generation work?',
      a: 'Our AI analyzes your product URL or description, extracts key value propositions, user pain points, and generates tailored video scripts, visual storyboards, ad copy variants, and matching high-converting landing pages in parallel.',
    },
    {
      q: 'Can I export the video ads directly to ad networks?',
      a: 'Yes! You can download rendered high-resolution MP4s, copy TrueArtAvatar CodeVid templates, or push directly to Social & Search Ads Managers via API.',
    },
    {
      q: 'What is Closed-Loop CRM Optimization?',
      a: 'Instead of optimizing for superficial ad clicks or likes, our engine connects to your CRM & payment webhooks to track actual paying customers and automatically shifts budget to the highest real-revenue ad sets.',
    },
  ],
};

const INITIAL_CRM_STATS: CrmClosedLoopStat[] = [
  {
    channel: 'Social Vertical Reels',
    adSpendUsd: 1840.0,
    impressions: 245000,
    clicks: 6840,
    adReportedLeads: 412,
    crmClosedDeals: 68,
    crmNetRevenueUsd: 8840.0,
    realRoas: 4.80,
    status: 'scaling',
  },
  {
    channel: 'Social Newsfeed Placement',
    adSpendUsd: 1220.0,
    impressions: 162000,
    clicks: 3910,
    adReportedLeads: 240,
    crmClosedDeals: 34,
    crmNetRevenueUsd: 4420.0,
    realRoas: 3.62,
    status: 'scaling',
  },
  {
    channel: 'Search Performance Max',
    adSpendUsd: 950.0,
    impressions: 89000,
    clicks: 2400,
    adReportedLeads: 180,
    crmClosedDeals: 26,
    crmNetRevenueUsd: 3380.0,
    realRoas: 3.55,
    status: 'optimizing',
  },
  {
    channel: 'Short-Form Video (9:16 UGC Hook)',
    adSpendUsd: 680.0,
    impressions: 198000,
    clicks: 5200,
    adReportedLeads: 195,
    crmClosedDeals: 21,
    crmNetRevenueUsd: 2730.0,
    realRoas: 4.01,
    status: 'scaling',
  },
  {
    channel: 'Search Broad Match (Low ROAS)',
    adSpendUsd: 420.0,
    impressions: 14500,
    clicks: 380,
    adReportedLeads: 12,
    crmClosedDeals: 1,
    crmNetRevenueUsd: 130.0,
    realRoas: 0.31,
    status: 'paused',
  },
];

export const CampaignAutoStudio: React.FC<CampaignAutoStudioProps> = ({
  onBack,
  onNavigateToRemotion,
  onNavigateToPaperclip,
}) => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'single_prompt' | 'video_creatives' | 'landing_page' | 'ad_copy' | 'crm_optimizer' | 'launch_export'>('single_prompt');

  // Single-Prompt Input State
  const [productUrl, setProductUrl] = useState('https://trueartavatar.app/studio/avatar');
  const [productDescription, setProductDescription] = useState('Next-gen autonomous AI video creation studio for fast-growing brands. Generates 60fps viral TrueArtAvatar CodeVid ads, kinetic punch captions, matching landing pages, and optimizes omnichannel campaigns from 1 prompt.');
  const [targetObjective, setTargetObjective] = useState<CampaignObjective>('sales_roas');
  const [targetChannels, setTargetChannels] = useState<PlatformTarget>('omnichannel');
  const [dailyBudget, setDailyBudget] = useState(150);

  // Generation status
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [generationProgress, setGenerationProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Active Data
  const [videoCreatives, setVideoCreatives] = useState<VideoCreative[]>(DEFAULT_VIDEO_CREATIVES);
  const [selectedVideo, setSelectedVideo] = useState<VideoCreative>(DEFAULT_VIDEO_CREATIVES[0]);
  const [adCopies, setAdCopies] = useState<AdCopyVariant[]>(DEFAULT_AD_COPIES);
  const [landingPage, setLandingPage] = useState<LandingPageData>(DEFAULT_LANDING_PAGE);
  const [crmStats, setCrmStats] = useState<CrmClosedLoopStat[]>(INITIAL_CRM_STATS);

  // Video Player Simulation State
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [videoPlaybackProgress, setVideoPlaybackProgress] = useState(0);
  const videoIntervalRef = useRef<any>(null);

  // Landing Page Device Preview Mode
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile' | 'code'>('desktop');
  const [activeAbVariant, setActiveAbVariant] = useState<'A' | 'B' | 'C'>('A');

  // CRM Optimizer Live Simulation
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationLog, setOptimizationLog] = useState<string[]>([
    'System synced 149 closed CRM deals from payment webhook.',
    'Detected low real ROAS (0.31x) on Search Broad Match -> Auto-paused campaign to prevent burn.',
    'Identified top winner: Social Vertical Reels with 4.80x Real ROAS -> Shifted $350/day budget allocation.',
  ]);

  // Video playback timer
  useEffect(() => {
    if (isPlayingVideo) {
      videoIntervalRef.current = setInterval(() => {
        setVideoPlaybackProgress((prev) => {
          if (prev >= 100) {
            setIsPlayingVideo(false);
            return 0;
          }
          return prev + 4;
        });
      }, 100);
    } else {
      if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);
    }
    return () => {
      if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);
    };
  }, [isPlayingVideo]);

  // Handle 1-Prompt Campaign Generation
  const handleGenerateCampaign = async () => {
    if (!productDescription.trim()) return;
    setIsGenerating(true);
    setGenerationProgress(10);
    setGenerationStep('Scraping product value propositions & customer pain points...');
    await new Promise((r) => setTimeout(r, 900));

    setGenerationProgress(35);
    setGenerationStep('Synthesizing 3 multi-angle video ad scripts (high-retention hooks & 60fps storyboards)...');
    await new Promise((r) => setTimeout(r, 1100));

    setGenerationProgress(65);
    setGenerationStep('Constructing high-converting matching landing page with social proof & A/B variants...');
    await new Promise((r) => setTimeout(r, 1000));

    setGenerationProgress(85);
    setGenerationStep('Formulating omnichannel ad copy sets (AIDA, PAS, BAB frameworks)...');
    await new Promise((r) => setTimeout(r, 900));

    setGenerationProgress(100);
    setGenerationStep('Configuring Closed-Loop CRM revenue feedback loop & attribution pixels...');
    await new Promise((r) => setTimeout(r, 600));

    // Update dynamic landing page & video based on input
    const cleanName = productDescription.slice(0, 32);
    setLandingPage((prev) => ({
      ...prev,
      title: `${cleanName} - TrueArtAvatar CampMX Campaign`,
      headline: `The Ultimate High-Converting Solution for ${cleanName}`,
      subheadline: productDescription,
    }));

    setVideoCreatives((prev) =>
      prev.map((v, i) => ({
        ...v,
        script: {
          ...v.script,
          solution: `Our automated engine powers ${cleanName} with instant scale and peak efficiency.`,
        },
      }))
    );

    setIsGenerating(false);
    setActiveTab('video_creatives');
  };

  // Run AI Campaign Optimization Audit
  const handleRunOptimizationAudit = async () => {
    setIsOptimizing(true);
    await new Promise((r) => setTimeout(r, 1200));

    const newLogs = [
      `[Closed-Loop Sync ${new Date().toLocaleTimeString()}] Verified $19,500 total CRM closed revenue across 150 transactions.`,
      `[Auto-Scale Rule] Boosted Social Vertical Reels ad set budget by +25% (Winning Hook CTR: 4.12%).`,
      `[Creative Fatigue Alert] Variant C frequency reached 3.4. Auto-queued fresh B-roll hook variations.`,
    ];
    setOptimizationLog((prev) => [...newLogs, ...prev]);

    setCrmStats((prev) =>
      prev.map((s) =>
        s.channel.includes('Vertical Reels')
          ? { ...s, adSpendUsd: s.adSpendUsd + 200, crmNetRevenueUsd: s.crmNetRevenueUsd + 1100, realRoas: +( (s.crmNetRevenueUsd + 1100) / (s.adSpendUsd + 200) ).toFixed(2) }
          : s
      )
    );
    setIsOptimizing(false);
  };

  // Calculate Aggregated Metrics
  const totalSpend = crmStats.reduce((acc, curr) => acc + curr.adSpendUsd, 0);
  const totalRevenue = crmStats.reduce((acc, curr) => acc + curr.crmNetRevenueUsd, 0);
  const aggregateRoas = totalSpend > 0 ? (totalRevenue / totalSpend).toFixed(2) : '0.00';
  const totalClosedDeals = crmStats.reduce((acc, curr) => acc + curr.crmClosedDeals, 0);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#07090e] text-gray-100 overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header / Control Bar */}
      <header className="border-b border-gray-800/90 bg-[#0c0e17] px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-xl z-20">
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
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 text-white shadow-lg shadow-indigo-500/25">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-indigo-400">
                  TRUEARTAVATAR CAMPMX
                </span>
                <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                  Closed-Loop CRM
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Multi-Channel Ad Creatives & Landing Page Engine</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Live Campaign Metrics Banner */}
        <div className="flex items-center gap-4">
          <div className="bg-gray-950/90 border border-gray-800 rounded-xl px-3.5 py-1.5 flex items-center gap-3">
            <div>
              <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Total Ad Spend</div>
              <div className="text-xs font-black text-gray-300 font-mono">
                ${totalSpend.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="w-px h-6 bg-gray-800" />
            <div>
              <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Closed CRM Sales</div>
              <div className="text-xs font-black text-emerald-400 font-mono">
                ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="w-px h-6 bg-gray-800" />
            <div>
              <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Real ROAS</div>
              <div className="text-xs font-black text-amber-400 font-mono">
                {aggregateRoas}x
              </div>
            </div>
          </div>

          {/* Quick links to connected production suites */}
          <div className="hidden lg:flex items-center gap-2">
            {onNavigateToRemotion && (
              <button
                onClick={onNavigateToRemotion}
                className="px-2.5 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-500/60 text-xs font-semibold text-gray-300 hover:text-indigo-300 transition flex items-center gap-1.5"
              >
                <span>🎬</span> TrueArtAvatar CodeVid
              </button>
            )}
            {onNavigateToPaperclip && (
              <button
                onClick={onNavigateToPaperclip}
                className="px-2.5 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-purple-500/60 text-xs font-semibold text-gray-300 hover:text-purple-300 transition flex items-center gap-1.5"
              >
                <span>📎</span> TrueArtAvatar SwarmOps
              </button>
            )}
          </div>
        </div>
      </header>

      {statusMessage && (
        <div className="mx-6 mt-3 px-4 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-300 flex items-center justify-between">
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="text-emerald-200 hover:text-white font-bold ml-4">Dismiss</button>
        </div>
      )}

      {/* Main Studio Navigation Tabs */}
      <nav className="bg-[#0a0c13] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'single_prompt', label: '⚡ 1-Prompt Campaign Generator', badge: 'Fast' },
            { id: 'video_creatives', label: `🎬 Video Ad Studio (${videoCreatives.length})` },
            { id: 'landing_page', label: '🌐 Instant Landing Page' },
            { id: 'ad_copy', label: '✍️ Ad Copy Multi-Matrix' },
            { id: 'crm_optimizer', label: '📈 Closed-Loop CRM Optimizer', badge: 'Auto' },
            { id: 'launch_export', label: '🚀 Launch & 1-Click Export' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25'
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
          Channel Sync: <span className="text-emerald-400">Social + Search + Short Video Live</span>
        </div>
      </nav>

      {/* Main Scrollable Canvas */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: 1-PROMPT FULL CAMPAIGN GENERATOR */}
        {/* ============================================================ */}
        {activeTab === 'single_prompt' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-gradient-to-br from-[#0e1222] via-[#0f1426] to-[#0a0d18] rounded-3xl border border-indigo-500/30 p-6 md:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 font-mono text-xs font-bold border border-indigo-500/30">
                      ⚡ 1-Minute Full Stack Launch
                    </span>
                    <span className="text-xs text-gray-400 font-mono">No video designer or developer required</span>
                  </div>
                  <h2 className="text-2xl font-black text-white">
                    Generate High-Converting Video Ads, Landing Pages & Campaigns
                  </h2>
                  <p className="text-sm text-gray-300 mt-1">
                    Enter your product URL or description. In 60 seconds, TrueArtAvatar CampMX synthesizes video ads with kinetic punch captions, matching responsive landing pages, multi-channel ad copy, and sets up closed-loop CRM optimization.
                  </p>
                </div>

                {/* Input Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                      Product URL (Optional - Auto Scraping)
                    </label>
                    <div className="flex items-center bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 focus-within:border-indigo-500 transition">
                      <span className="text-gray-500 text-sm mr-2">🔗</span>
                      <input
                        type="text"
                        value={productUrl}
                        onChange={(e) => setProductUrl(e.target.value)}
                        placeholder="https://yourbrand.com/product"
                        className="w-full bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                      Product Brief & Core Value Proposition
                    </label>
                    <textarea
                      rows={3}
                      value={productDescription}
                      onChange={(e) => setProductDescription(e.target.value)}
                      placeholder="Describe what you are selling, key pain points solved, customer transformation, and target audience..."
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition resize-none leading-relaxed"
                    />
                  </div>

                  {/* Objective & Channel Selectors */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                        Campaign Goal
                      </label>
                      <select
                        value={targetObjective}
                        onChange={(e) => setTargetObjective(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="sales_roas">💰 Maximum Sales & Real ROAS</option>
                        <option value="lead_gen">📋 Qualified High-Intent Leads</option>
                        <option value="app_installs">📱 App Installs & User Growth</option>
                        <option value="brand_traffic">⚡ Viral Top-Of-Funnel Traffic</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                        Target Ad Channels
                      </label>
                      <select
                        value={targetChannels}
                        onChange={(e) => setTargetChannels(e.target.value as any)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="omnichannel">🌐 All-In-One (Social + Search + Short Video)</option>
                        <option value="meta">📸 Social Feed & Stories Ads</option>
                        <option value="google">🔎 Search Ads & Video PMax</option>
                        <option value="tiktok">🎵 Vertical Short-Form UGC Format</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                        Daily Target Budget
                      </label>
                      <div className="flex items-center bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs font-bold text-white">
                        <span className="text-gray-500 mr-1">$</span>
                        <input
                          type="number"
                          value={dailyBudget}
                          onChange={(e) => setDailyBudget(Number(e.target.value))}
                          className="w-full bg-transparent text-white font-mono focus:outline-none"
                        />
                        <span className="text-gray-500 text-[10px]">/day</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress bar during generation */}
                {isGenerating && (
                  <div className="space-y-2 p-4 rounded-2xl bg-indigo-950/60 border border-indigo-500/40 animate-pulse">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-indigo-300 font-bold">{generationStep}</span>
                      <span className="text-white font-bold">{generationProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-300"
                        style={{ width: `${generationProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Action Trigger Button */}
                <button
                  onClick={handleGenerateCampaign}
                  disabled={isGenerating || !productDescription.trim()}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-black text-sm uppercase tracking-wider shadow-xl shadow-indigo-500/30 transition transform active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Generating Full Ad Stack & Landing Page...</span>
                    </>
                  ) : (
                    <>
                      <span>⚡</span>
                      <span>Generate Full Campaign Suite in 60s</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Feature Highlights Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#0c0f18] border border-gray-800">
                <div className="text-2xl mb-2">🎬</div>
                <h4 className="text-sm font-bold text-white mb-1">AI Video Ad Generator</h4>
                <p className="text-xs text-gray-400">
                  Multiple hook variations, kinetic punch subtitles, speed ramp transitions, and 9:16/1:1 video formats.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0c0f18] border border-gray-800">
                <div className="text-2xl mb-2">🌐</div>
                <h4 className="text-sm font-bold text-white mb-1">Matching Landing Pages</h4>
                <p className="text-xs text-gray-400">
                  High-converting landing pages dynamically crafted to match your ad creative message to maximize conversion rates.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0c0f18] border border-gray-800">
                <div className="text-2xl mb-2">📈</div>
                <h4 className="text-sm font-bold text-white mb-1">Closed-Loop CRM Engine</h4>
                <p className="text-xs text-gray-400">
                  Optimizes campaigns based on actual closed revenue in connected CRM & billing feeds, automatically pruning low ROAS ad sets.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: AI VIDEO CREATIVE STUDIO */}
        {/* ============================================================ */}
        {activeTab === 'video_creatives' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>AI Video Ad Variations</span>
                  <span className="text-xs font-mono font-normal text-indigo-400">
                    (Kinetic Punch Captions & 60fps CodeVid Timeline)
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  High-retention hooks engineered for Vertical Shorts, Video Stories, Landscape Streams, and Social Feeds.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {onNavigateToRemotion && (
                  <button
                    onClick={onNavigateToRemotion}
                    className="px-3 py-1.5 rounded-xl bg-indigo-900/60 border border-indigo-500/50 hover:bg-indigo-800 text-indigo-200 text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <span>🎬</span> Open in TrueArtAvatar CodeVid Studio
                  </button>
                )}
              </div>
            </div>

            {/* Video Creative Showcase: Left Player Preview / Right Script Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Creative Selector + Simulated Player */}
              <div className="lg:col-span-5 space-y-4">
                {/* Variant Tabs */}
                <div className="flex bg-gray-950 border border-gray-800 rounded-2xl p-1.5 gap-1 overflow-x-auto scrollbar-none">
                  {videoCreatives.map((vid, idx) => (
                    <button
                      key={vid.id}
                      onClick={() => {
                        setSelectedVideo(vid);
                        setIsPlayingVideo(false);
                        setVideoPlaybackProgress(0);
                      }}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center justify-center gap-1.5 ${
                        selectedVideo.id === vid.id
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
                      }`}
                    >
                      <span>Variant {String.fromCharCode(65 + idx)}</span>
                      <span className="text-[10px] font-mono opacity-80">({vid.simulatedRoas}x)</span>
                    </button>
                  ))}
                </div>

                {/* Simulated 9:16 Video Player Container */}
                <div className="relative mx-auto w-full max-w-[320px] aspect-[9/16] bg-black rounded-3xl border-2 border-gray-800 shadow-2xl overflow-hidden flex flex-col justify-between p-5 select-none">
                  {/* Dynamic background gradient based on creative */}
                  <div className={`absolute inset-0 bg-gradient-to-b ${selectedVideo.bgGradient} opacity-90`} />
                  
                  {/* Animated Background Particle Mock */}
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

                  {/* Top Video Header: Hook Badge & Aspect */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold font-mono text-amber-300">
                      🔥 {selectedVideo.hookType}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-600/80 text-[10px] font-mono font-bold text-white">
                      60 FPS UHD
                    </span>
                  </div>

                  {/* Center Animated Caption Area (Alex Hormozi Style) */}
                  <div className="relative z-10 text-center px-2 space-y-3">
                    <div className="inline-block px-3 py-1 rounded-xl bg-black/70 border border-yellow-500/40 backdrop-blur-md shadow-2xl transform transition-transform duration-150 scale-105">
                      <span className="text-xs font-black uppercase tracking-wider text-yellow-400 font-sans leading-tight">
                        {videoPlaybackProgress < 30
                          ? `"${selectedVideo.script.hook}"`
                          : videoPlaybackProgress < 60
                          ? `"${selectedVideo.script.agitation}"`
                          : videoPlaybackProgress < 85
                          ? `"${selectedVideo.script.solution}"`
                          : `"${selectedVideo.script.cta}"`}
                      </span>
                    </div>

                    {/* Simulated Voice Waveform */}
                    {isPlayingVideo && (
                      <div className="flex items-center justify-center gap-1 h-6">
                        {[40, 80, 60, 100, 75, 45, 90, 65, 85, 50].map((h, i) => (
                          <div
                            key={i}
                            className="w-1 bg-yellow-400 rounded-full animate-pulse"
                            style={{ height: `${(h * (isPlayingVideo ? 1 : 0.2)) % 24 + 6}px` }}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Bottom Video Controls & CTA Button */}
                  <div className="relative z-10 space-y-3">
                    <div className="w-full py-2.5 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 text-black font-black text-xs text-center uppercase tracking-wider shadow-lg">
                      👉 Claim Exclusive Offer
                    </div>

                    {/* Play/Pause & Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="w-full h-1.5 bg-gray-800/80 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-yellow-400 rounded-full transition-all duration-100"
                          style={{ width: `${videoPlaybackProgress}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-gray-400 font-mono">
                        <button
                          onClick={() => setIsPlayingVideo(!isPlayingVideo)}
                          className="text-white hover:text-yellow-400 font-bold flex items-center gap-1"
                        >
                          <span>{isPlayingVideo ? '⏸ Pause' : '▶ Play Preview'}</span>
                        </button>
                        <span>
                          {((videoPlaybackProgress / 100) * selectedVideo.durationSec).toFixed(1)}s / {selectedVideo.durationSec}s
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Script Breakdown & Customization */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-[#0c0f18] rounded-2xl border border-gray-800 p-5 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-white">{selectedVideo.name}</h3>
                      <p className="text-xs text-gray-400 font-mono">
                        Predicted CTR: <strong className="text-emerald-400">{selectedVideo.simulatedCtr}%</strong> | Target ROAS: <strong className="text-amber-400">{selectedVideo.simulatedRoas}x</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-800 text-[11px] font-mono text-indigo-300">
                        Voice: {selectedVideo.voiceoverStyle}
                      </span>
                    </div>
                  </div>

                  {/* Scene by scene breakdown */}
                  <div className="space-y-3">
                    {[
                      { step: '0-3s Hook (Retention Grabber)', text: selectedVideo.script.hook, color: 'border-l-yellow-400' },
                      { step: '3-8s Problem Agitation', text: selectedVideo.script.agitation, color: 'border-l-rose-500' },
                      { step: '8-18s Solution & Transformation', text: selectedVideo.script.solution, color: 'border-l-indigo-500' },
                      { step: '18-24s Social Proof & Metric', text: selectedVideo.script.proof, color: 'border-l-emerald-500' },
                      { step: '24-30s Urgency Call to Action', text: selectedVideo.script.cta, color: 'border-l-pink-500' },
                    ].map((scene, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl bg-gray-950 border border-gray-800 border-l-4 ${scene.color} flex flex-col gap-1`}
                      >
                        <span className="text-[10px] font-mono uppercase font-bold text-gray-400">
                          {scene.step}
                        </span>
                        <p className="text-xs text-gray-200 leading-relaxed font-sans">{scene.text}</p>
                      </div>
                    ))}
                  </div>

                  {/* Subtitle & Style Configuration */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">
                        Caption Animation Preset
                      </label>
                      <select
                        value={selectedVideo.captionsStyle}
                        onChange={(e) =>
                          setSelectedVideo({ ...selectedVideo, captionsStyle: e.target.value as any })
                        }
                        className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="hormozi_yellow">⚡ Kinetic Punch Yellow</option>
                        <option value="cyber_neon">💜 Cyber Neon Glow</option>
                        <option value="clean_white">⚪ Minimalist Clean White</option>
                        <option value="bold_pill">🏷️ High-Contrast Pill Badges</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">
                        AI Neural Voice Model
                      </label>
                      <select
                        value={selectedVideo.voiceoverStyle}
                        onChange={(e) =>
                          setSelectedVideo({ ...selectedVideo, voiceoverStyle: e.target.value as any })
                        }
                        className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="Enthusiastic Creator">🎙️ Enthusiastic Creator (High Energy)</option>
                        <option value="Authoritative Founder">🎙️ Authoritative Founder (Direct & Confident)</option>
                        <option value="Friendly Relatable">🎙️ Friendly Relatable (Native UGC)</option>
                        <option value="Cinematic Deep">🎙️ Cinematic Deep Commercial</option>
                      </select>
                    </div>
                  </div>

                  {/* 1-Click Code / CodeVid Export */}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => {
                        setStatusMessage('Video render job queued! Generating 60fps MP4 with TrueArtAvatar CodeVid compiler.');
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg transition flex items-center justify-center gap-1.5"
                    >
                      <span>📥</span> Export Rendered 60fps MP4
                    </button>
                    {onNavigateToRemotion && (
                      <button
                        onClick={onNavigateToRemotion}
                        className="px-4 py-2.5 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 font-bold text-xs transition"
                      >
                        Open in TrueArtAvatar CodeVid CLI
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: INSTANT MATCHING LANDING PAGE BUILDER */}
        {/* ============================================================ */}
        {activeTab === 'landing_page' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>Matching High-Converting Landing Page</span>
                  <span className="text-xs font-mono font-normal text-emerald-400">
                    (Auto-Aligned with Video Ad Creatives)
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  Guarantees message consistency from ad click to checkout, maximizing landing page conversion rate (CVR).
                </p>
              </div>

              {/* Device Selector & A/B Variant */}
              <div className="flex items-center gap-2">
                <div className="flex bg-gray-950 border border-gray-800 rounded-xl p-1 text-xs">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                      previewDevice === 'desktop' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <span>💻</span> Desktop
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                      previewDevice === 'mobile' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <span>📱</span> Mobile
                  </button>
                  <button
                    onClick={() => setPreviewDevice('code')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                      previewDevice === 'code' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <span>{'</>'}</span> React Code
                  </button>
                </div>
              </div>
            </div>

            {/* Landing Page Content */}
            {previewDevice === 'code' ? (
              <div className="bg-[#0c0f18] rounded-2xl border border-gray-800 p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-gray-400 border-b border-gray-800 pb-2">
                  <span className="font-mono font-bold text-indigo-300">GeneratedLandingPage.tsx (Tailwind Ready)</span>
                  <button
                    onClick={() => navigator.clipboard?.writeText(JSON.stringify(landingPage, null, 2))}
                    className="px-3 py-1 rounded-lg bg-gray-900 border border-gray-700 text-white hover:bg-gray-800 text-xs font-bold"
                  >
                    📋 Copy Code
                  </button>
                </div>
                <pre className="bg-black/90 p-4 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed border border-gray-900">
{`// Auto-Generated High-Converting Landing Page Component
import React from 'react';

export default function PerformanceLandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold">
          ⚡ 2026 High-Converting Performance Stack
        </span>
        <h1 className="text-5xl font-extrabold tracking-tight mt-4 max-w-3xl mx-auto">
          ${landingPage.headline}
        </h1>
        <p className="text-lg text-slate-300 mt-4 max-w-2xl mx-auto">
          ${landingPage.subheadline}
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <button className="px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold shadow-lg shadow-indigo-500/30">
            ${landingPage.heroCta}
          </button>
        </div>
      </section>
    </div>
  );
}`}
                </pre>
              </div>
            ) : (
              /* Visual Interactive Browser Container */
              <div
                className={`mx-auto transition-all duration-300 bg-[#0a0d18] rounded-3xl border-2 border-gray-800 shadow-2xl overflow-hidden ${
                  previewDevice === 'mobile' ? 'max-w-[390px]' : 'max-w-full'
                }`}
              >
                {/* Simulated Browser Bar */}
                <div className="bg-[#121626] border-b border-gray-800 px-4 py-2 flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="bg-gray-950 px-4 py-1 rounded-lg border border-gray-800 font-mono text-[11px] text-gray-300 flex items-center gap-2">
                    <span className="text-emerald-400">🔒</span>
                    <span>https://get.yourbrand.com/offer-live</span>
                  </div>
                  <div className="text-[10px] font-mono text-emerald-400 font-bold">LIVE PREVIEW</div>
                </div>

                {/* Simulated Landing Page Body */}
                <div className="p-6 md:p-12 space-y-12 bg-gradient-to-b from-[#090b14] via-[#0d1020] to-[#080911]">
                  {/* Hero Section */}
                  <div className="text-center space-y-4 max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
                      <span>✨</span>
                      <span>{landingPage.socialProofCount}</span>
                    </div>

                    <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white leading-tight">
                      {landingPage.headline}
                    </h1>

                    <p className="text-sm md:text-base text-gray-300 leading-relaxed max-w-2xl mx-auto">
                      {landingPage.subheadline}
                    </p>

                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl shadow-indigo-500/30 transition transform hover:-translate-y-0.5">
                        {landingPage.heroCta}
                      </button>
                      <span className="text-xs text-gray-400 font-mono">No credit card required • Instant setup</span>
                    </div>
                  </div>

                  {/* Core Features 4-Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
                    {landingPage.features.map((feat, i) => (
                      <div
                        key={i}
                        className="p-5 rounded-2xl bg-gray-950/80 border border-gray-800/90 flex items-start gap-3.5 shadow-lg"
                      >
                        <div className="text-2xl p-2.5 rounded-xl bg-indigo-950 border border-indigo-500/30 shrink-0">
                          {feat.icon}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white mb-1">{feat.title}</h4>
                          <p className="text-xs text-gray-400 leading-relaxed">{feat.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pricing Cards */}
                  <div className="max-w-4xl mx-auto space-y-4">
                    <div className="text-center">
                      <h3 className="text-xl font-bold text-white">Simple, Transparent Pricing</h3>
                      <p className="text-xs text-gray-400">Scale as your ad campaigns grow</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {landingPage.pricing.map((tier, idx) => (
                        <div
                          key={idx}
                          className={`p-5 rounded-2xl border flex flex-col justify-between transition ${
                            tier.isPopular
                              ? 'bg-indigo-950/40 border-indigo-500 shadow-xl shadow-indigo-500/20 relative'
                              : 'bg-gray-950/80 border-gray-800'
                          }`}
                        >
                          {tier.isPopular && (
                            <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-black uppercase tracking-wider">
                              Most Popular
                            </span>
                          )}

                          <div>
                            <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider">{tier.tier}</h4>
                            <div className="flex items-baseline gap-1 my-2">
                              <span className="text-3xl font-black text-white font-mono">{tier.price}</span>
                              <span className="text-xs text-gray-500">{tier.period}</span>
                            </div>

                            <ul className="space-y-2 my-4 text-xs text-gray-300">
                              {tier.perks.map((p, pIdx) => (
                                <li key={pIdx} className="flex items-center gap-2">
                                  <span className="text-emerald-400">✓</span>
                                  <span>{p}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            className={`w-full py-2.5 rounded-xl font-bold text-xs transition ${
                              tier.isPopular
                                ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                                : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
                            }`}
                          >
                            Choose {tier.tier}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: AD COPY & MULTI-VARIANT MATRIX */}
        {/* ============================================================ */}
        {activeTab === 'ad_copy' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>Ad Copy Multi-Variant Matrix</span>
                  <span className="text-xs font-mono text-indigo-400 font-normal">
                    (AIDA, PAS, BAB Copywriting Frameworks)
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  Engineered for Social Ads Manager, Search Performance Max & Short-Form Video.
                </p>
              </div>

              <button
                onClick={() => {
                  const newCopy: AdCopyVariant = {
                    id: `copy-${Date.now()}`,
                    framework: 'Short-Punchy',
                    headline: 'The 60-Second Video Ad Engine That 4x Our Sales',
                    primaryText: 'Stop guessing what ad creatives work. Type 1 sentence and get 10 video ads with kinetic punch captions & matching landing pages.',
                    description: 'Used by 4,200+ fast-growing e-commerce & agency brands.',
                    ctaButton: 'Claim 50% Off',
                    predictedCtr: 4.35,
                    channels: ['Social Feed', 'Visual Stories', 'Short-Form Video'],
                  };
                  setAdCopies([newCopy, ...adCopies]);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <span>+</span> Generate New Angle
              </button>
            </div>

            <div className="space-y-4">
              {adCopies.map((variant) => (
                <div
                  key={variant.id}
                  className="bg-[#0c0f18] rounded-2xl border border-gray-800 p-5 shadow-xl space-y-4 hover:border-gray-700 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs font-mono font-bold border border-indigo-500/30">
                        Framework: {variant.framework}
                      </span>
                      <span className="text-xs font-mono text-emerald-400 font-bold">
                        Predicted CTR: {variant.predictedCtr}%
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {variant.channels.map((ch, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-gray-900 text-gray-400 border border-gray-800 text-[10px] font-mono"
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-gray-500 mb-1 font-mono">Headline</div>
                      <div className="text-sm font-bold text-white bg-gray-950 p-2.5 rounded-xl border border-gray-800">
                        {variant.headline}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] uppercase font-bold text-gray-500 mb-1 font-mono">Primary Text</div>
                      <div className="text-xs text-gray-300 bg-gray-950 p-3 rounded-xl border border-gray-800 leading-relaxed font-sans">
                        {variant.primaryText}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-gray-500 mb-1 font-mono">Newsfeed Description</div>
                        <div className="text-xs text-gray-400 bg-gray-950 p-2 rounded-xl border border-gray-800 font-mono">
                          {variant.description}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] uppercase font-bold text-gray-500 mb-1 font-mono">CTA Button Badge</div>
                        <div className="inline-block px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                          {variant.ctaButton}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-800/60">
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(
                          `Headline: ${variant.headline}\nPrimary Text: ${variant.primaryText}\nDescription: ${variant.description}\nCTA: ${variant.ctaButton}`
                        );
                        setStatusMessage('Ad copy variant copied to clipboard!');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 text-xs text-gray-300 font-bold transition"
                    >
                      📋 Copy Copywriting Bundle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: CLOSED-LOOP CRM CAMPAIGN OPTIMIZER */}
        {/* ============================================================ */}
        {activeTab === 'crm_optimizer' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>Closed-Loop CRM Campaign Optimizer</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold">
                    True ROAS Engine
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  Connects ad click tracking to billing gateways, CRM pipelines & storefront checkouts to shift budgets to real profit centers.
                </p>
              </div>

              <button
                onClick={handleRunOptimizationAudit}
                disabled={isOptimizing}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 transition flex items-center gap-2 disabled:opacity-50"
              >
                {isOptimizing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing CRM Closed Revenue...</span>
                  </>
                ) : (
                  <>
                    <span>🔄</span>
                    <span>Run Real-Time AI Optimization Audit</span>
                  </>
                )}
              </button>
            </div>

            {/* Performance Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-[#0c0f18] border border-gray-800">
                <div className="text-[10px] uppercase font-bold text-gray-500">Total Ad Spend</div>
                <div className="text-2xl font-black text-white font-mono mt-1">${totalSpend.toFixed(2)}</div>
                <div className="text-[11px] text-gray-400 mt-1">Across 5 Ad Sets</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0c0f18] border border-gray-800">
                <div className="text-[10px] uppercase font-bold text-gray-500">CRM Closed Revenue</div>
                <div className="text-2xl font-black text-emerald-400 font-mono mt-1">${totalRevenue.toFixed(2)}</div>
                <div className="text-[11px] text-emerald-300 mt-1">{totalClosedDeals} paying customers</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0c0f18] border border-gray-800">
                <div className="text-[10px] uppercase font-bold text-gray-500">Real Closed ROAS</div>
                <div className="text-2xl font-black text-amber-400 font-mono mt-1">{aggregateRoas}x</div>
                <div className="text-[11px] text-amber-300 mt-1">+34% vs reported pixel</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0c0f18] border border-gray-800">
                <div className="text-[10px] uppercase font-bold text-gray-500">Customer Acq. Cost (CAC)</div>
                <div className="text-2xl font-black text-indigo-400 font-mono mt-1">
                  ${totalClosedDeals > 0 ? (totalSpend / totalClosedDeals).toFixed(2) : '0.00'}
                </div>
                <div className="text-[11px] text-gray-400 mt-1">Down from $64.00 benchmark</div>
              </div>
            </div>

            {/* Closed-Loop Attribution Table */}
            <div className="bg-[#0c0f18] rounded-2xl border border-gray-800 overflow-hidden shadow-xl">
              <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Live Channel & Creative Attribution Matrix</h3>
                <span className="text-xs font-mono text-gray-400">Sync Interval: Real-time Webhook</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#08090f] text-gray-400 font-mono uppercase text-[10px] border-b border-gray-800">
                    <tr>
                      <th className="p-3.5">Ad Channel & Campaign</th>
                      <th className="p-3.5">Ad Spend</th>
                      <th className="p-3.5">Clicks</th>
                      <th className="p-3.5">Reported Leads</th>
                      <th className="p-3.5">Closed CRM Sales</th>
                      <th className="p-3.5">Real ROAS</th>
                      <th className="p-3.5">AI Optimizer Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/80 font-mono">
                    {crmStats.map((stat, i) => (
                      <tr key={i} className="hover:bg-gray-900/50 transition">
                        <td className="p-3.5 font-bold text-white font-sans">{stat.channel}</td>
                        <td className="p-3.5 text-gray-300">${stat.adSpendUsd.toFixed(2)}</td>
                        <td className="p-3.5 text-gray-400">{stat.clicks.toLocaleString()}</td>
                        <td className="p-3.5 text-gray-400">{stat.adReportedLeads}</td>
                        <td className="p-3.5 font-bold text-emerald-400">
                          {stat.crmClosedDeals} (${stat.crmNetRevenueUsd.toFixed(2)})
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`font-black ${
                              stat.realRoas >= 4.0
                                ? 'text-emerald-400'
                                : stat.realRoas >= 2.0
                                ? 'text-amber-400'
                                : 'text-rose-400'
                            }`}
                          >
                            {stat.realRoas.toFixed(2)}x
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              stat.status === 'scaling'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : stat.status === 'optimizing'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            {stat.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* AI Optimization Log Stream */}
            <div className="bg-[#0c0f18] rounded-2xl border border-gray-800 p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">
                🤖 Closed-Loop AI Optimization Action Log
              </h3>
              <div className="space-y-2">
                {optimizationLog.map((log, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-gray-300 flex items-start gap-2"
                  >
                    <span className="text-indigo-400">▶</span>
                    <span>{log}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 6: LAUNCH & 1-CLICK EXPORT */}
        {/* ============================================================ */}
        {activeTab === 'launch_export' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black text-white">Deploy Multi-Channel Campaign</h2>
              <p className="text-xs text-gray-400">
                Push your synthesized video ads, matching landing pages, and tracking pixels directly to ad networks.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-[#0c0f18] border border-gray-800 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">📸</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                      API READY
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">Push to Social Ads Manager</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Auto-creates campaign, configures dynamic CBO budget, uploads 3 video hooks, and sets up vertical feed placement.
                  </p>
                </div>
                <button
                  onClick={() => setStatusMessage('Social Ads payload synthesized! Pushed 3 ad creatives to Social Ads Manager.')}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow"
                >
                  🚀 1-Click Launch on Social Ads
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-[#0c0f18] border border-gray-800 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">🔎</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                      API READY
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">Push to Search Performance Max</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Packages 60fps video assets, headlines, and landing page URLs for automated search network AI bidding.
                  </p>
                </div>
                <button
                  onClick={() => setStatusMessage('Search Performance Max payload dispatched! Campaign ready for review.')}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white text-xs font-bold transition shadow"
                >
                  🚀 1-Click Launch on Search Ads
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-[#0c0f18] border border-gray-800 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">🌐</span>
                    <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-mono font-bold">
                      INSTANT HOSTING
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">Publish Landing Page</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Deploy the generated high-converting landing page to custom domain with SSL & checkout webhook.
                  </p>
                </div>
                <button
                  onClick={() => setStatusMessage('Landing page deployed live to CDN! SSL certificate active.')}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow"
                >
                  🌐 Deploy Landing Page Live
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-[#0c0f18] border border-gray-800 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">📦</span>
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                      ZIP BUNDLE
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">Download Complete Campaign ZIP</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Includes all MP4 video files, TrueArtAvatar CodeVid templates, copy JSON, and HTML landing page files.
                  </p>
                </div>
                <button
                  onClick={() => setStatusMessage('Packaging campaign assets into .zip bundle for download.')}
                  className="w-full py-3 rounded-xl bg-gray-900 border border-gray-700 hover:bg-gray-800 text-white text-xs font-bold transition shadow"
                >
                  📥 Download All Assets (.ZIP)
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CampaignAutoStudio;
