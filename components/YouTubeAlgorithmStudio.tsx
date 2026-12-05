import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { geminiService } from '../services/geminiService';
import {
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Play,
  Share2,
  TrendingUp,
  Search,
  Home,
  Tv,
  Zap,
  Sliders,
  Eye,
  Clock,
  Heart,
  MessageSquare,
  ThumbsUp,
  UserCheck,
  ChevronRight,
  Layers,
  BarChart3,
  Cpu,
  Target,
  Flame,
  BookOpen,
  ArrowRight,
  Filter,
  RotateCcw,
  Copy,
  Check,
  Info,
  HelpCircle
} from 'lucide-react';

export enum AlgorithmTab {
  OVERVIEW_SYSTEMS = 'overview_systems',
  METRICS_SIMULATOR = 'metrics_simulator',
  RIPPLE_TESTING = 'ripple_testing',
  CREATOR_WORKBENCH = 'creator_workbench',
  FEED_RESET_GUIDE = 'feed_reset_guide',
}

export enum SubSystemType {
  HOME = 'home',
  SUGGESTED = 'suggested',
  SEARCH = 'search',
  SUBSCRIPTIONS = 'subscriptions',
  SHORTS = 'shorts',
}

interface ScenarioPreset {
  id: string;
  name: string;
  category: string;
  title: string;
  description: string;
  transcript: string;
  tags: string;
  thumbnailIdea: string;
  format: 'long_form' | 'shorts';
  niche: string;
  mockMetrics: {
    ctr: number;
    avdPercent: number;
    satisfaction: number; // 1-5
    shares: number;
  };
}

const SCENARIOS: ScenarioPreset[] = [
  {
    id: 'ai-tech-explainer',
    name: 'Tech Video Essay (Deep Dive)',
    category: 'Education / Tech',
    title: 'How The TrueArtAvatar AlgoLab ACTUALLY Works in 2026 (Reverse Engineered)',
    description: 'We breakdown the two-step candidate generation and ranking models used by TrueArtAvatar VidChannel engineers to pull personalized videos to over 2.5 billion viewers.',
    transcript: 'Stop uploading videos until you understand this exact two-step machine learning model. In this video, we are reverse engineering candidate generation, neural ranking, and the 4-stage ripple test so your videos finally get pulled to the right audience.',
    tags: 'vidchannel algorithm, channel growth, video recommendation engine, video seo, ctr optimization',
    thumbnailIdea: 'High-contrast split image of VidChannel recommendation pipeline with a glowing neural network diagram and bold text "PULL VS PUSH"',
    format: 'long_form',
    niche: 'Creator Economy & Technology',
    mockMetrics: { ctr: 9.4, avdPercent: 58, satisfaction: 4.8, shares: 1420 }
  },
  {
    id: 'recipe-viral-short',
    name: 'Culinary Shorts (Rapid-Fire)',
    category: 'Food & Cooking',
    title: 'Crispy Butter Garlic Naan in 20 Seconds! 🤤🔥 #Shorts',
    description: 'The secret high-heat skillet technique for fluffy, blistered restaurant-style naan at home without a tandoor.',
    transcript: 'Never make flat bread again. Watch this sizzling garlic butter bubble up on hot cast iron in just 15 seconds. Here is the secret ingredient you missed.',
    tags: 'shorts, cooking, indian food, quick recipe, naan hack',
    thumbnailIdea: 'Ultra close-up macro shot of sizzling bubbly golden garlic butter glistening on charred naan',
    format: 'shorts',
    niche: 'Food & Lifestyle',
    mockMetrics: { ctr: 12.8, avdPercent: 115, satisfaction: 4.6, shares: 8900 }
  },
  {
    id: 'gaming-challenge',
    name: 'Gaming High-Stakes Challenge',
    category: 'Gaming',
    title: 'I Survived 100 Days in Hardcore VR with ZERO Equipment',
    description: 'Surviving the hardest difficulty with full sensory feedback. Every mistake resets the world.',
    transcript: 'If my heart rate spikes above 140 bpm, the entire world collapses. I have spent the last 99 days building this underground fortress without dying once.',
    tags: 'gaming, vr challenge, hardcore survival, 100 days',
    thumbnailIdea: 'Dramatic wide-angle facecam showing panicked expression with a neon digital HUD showing 139 BPM in red',
    format: 'long_form',
    niche: 'Gaming & Entertainment',
    mockMetrics: { ctr: 11.2, avdPercent: 52, satisfaction: 4.5, shares: 3200 }
  },
  {
    id: 'faceless-documentary',
    name: 'Faceless Mystery / Crime',
    category: 'Documentary',
    title: 'The Billion-Dollar Heist Nobody Was Supposed to Notice',
    description: 'An investigative breakdown of the most sophisticated cyber heist in central banking history.',
    transcript: 'On February 4th at 8:14 PM, a single printer in the central bank of Bangladesh jammed. What seemed like a paper glitch was actually a 1-billion-dollar operation.',
    tags: 'documentary, heist, true crime, cyber security, investigative',
    thumbnailIdea: 'Moody monochrome central bank building silhouette with glowing neon red money flow lines and a timestamp',
    format: 'long_form',
    niche: 'Documentary & True Crime',
    mockMetrics: { ctr: 8.1, avdPercent: 64, satisfaction: 4.9, shares: 5400 }
  }
];

interface YouTubeAlgorithmStudioProps {
  onBack?: () => void;
  onNavigateToYouTubeStudio?: () => void;
}

export const YouTubeAlgorithmStudio: React.FC<YouTubeAlgorithmStudioProps> = ({
  onBack,
  onNavigateToYouTubeStudio
}) => {
  const [activeTab, setActiveTab] = useState<AlgorithmTab>(AlgorithmTab.OVERVIEW_SYSTEMS);
  const [selectedSubSystem, setSelectedSubSystem] = useState<SubSystemType>(SubSystemType.HOME);
  
  // Interactive Metric Simulator State
  const [simCTR, setSimCTR] = useState<number>(7.5);
  const [simAVDPercent, setSimAVDPercent] = useState<number>(55);
  const [simSatisfaction, setSimSatisfaction] = useState<number>(4.6);
  const [simDurationMinutes, setSimDurationMinutes] = useState<number>(12);
  const [simFormat, setSimFormat] = useState<'long_form' | 'shorts'>('long_form');
  const [simEngageShares, setSimEngageShares] = useState<number>(350);

  // Ripple Sandbox Stage
  const [rippleStage, setRippleStage] = useState<number>(1);
  const [isPlayingRipple, setIsPlayingRipple] = useState<boolean>(false);

  // Creator Workbench Form State
  const [inputTitle, setInputTitle] = useState<string>(SCENARIOS[0].title);
  const [inputDescription, setInputDescription] = useState<string>(SCENARIOS[0].description);
  const [inputTranscript, setInputTranscript] = useState<string>(SCENARIOS[0].transcript);
  const [inputTags, setInputTags] = useState<string>(SCENARIOS[0].tags);
  const [inputThumbnail, setInputThumbnail] = useState<string>(SCENARIOS[0].thumbnailIdea);
  const [inputFormat, setInputFormat] = useState<'long_form' | 'shorts'>('long_form');
  const [inputNiche, setInputNiche] = useState<string>(SCENARIOS[0].niche);

  // AI Evaluation State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

  // Load a scenario
  const handleLoadScenario = (s: ScenarioPreset) => {
    setInputTitle(s.title);
    setInputDescription(s.description);
    setInputTranscript(s.transcript);
    setInputTags(s.tags);
    setInputThumbnail(s.thumbnailIdea);
    setInputFormat(s.format);
    setInputNiche(s.niche);
    setSimCTR(s.mockMetrics.ctr);
    setSimAVDPercent(s.mockMetrics.avdPercent);
    setSimSatisfaction(s.mockMetrics.satisfaction);
    setSimFormat(s.format);
    setAnalysisResult(null);
  };

  // Run AI Analysis
  const handleRunAIAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const result = await geminiService.analyzeYouTubeAlgorithmSignals({
        title: inputTitle,
        description: inputDescription,
        transcript: inputTranscript,
        tags: inputTags,
        thumbnailIdea: inputThumbnail,
        contentType: inputFormat,
        targetNiche: inputNiche
      });
      setAnalysisResult(result);
    } catch (err) {
      console.error('Error analyzing algorithm signals:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Metric Simulator Calculations
  const calculateAlgorithmReach = () => {
    // Standard Pull Model Formula
    // Virality Index = (CTR * 0.35) + (AVD% * 0.40) + ((Satisfaction / 5) * 100 * 0.25)
    const baseScore = (simCTR * 3.5) + (simAVDPercent * 0.5) + (simSatisfaction * 16);
    
    // Clickbait dampener check: High CTR (>10%) but low satisfaction (<3.0) or low AVD (<25%)
    let clickbaitPenalty = 1.0;
    if (simCTR > 9 && (simSatisfaction < 3.2 || simAVDPercent < 30)) {
      clickbaitPenalty = 0.45; // Heavy algorithmic throttling
    }

    const finalViralityIndex = Math.min(100, Math.round(baseScore * clickbaitPenalty * 0.7));
    
    // Projected impressions multiplier
    let multiplier = 1;
    let reachLabel = 'Normal Core Audience';
    if (finalViralityIndex > 85) {
      multiplier = 18.5;
      reachLabel = 'Viral Ripple Breakout (Broad Mainstream)';
    } else if (finalViralityIndex > 70) {
      multiplier = 6.2;
      reachLabel = 'High Suggested & Niche Expansion';
    } else if (finalViralityIndex > 50) {
      multiplier = 2.4;
      reachLabel = 'Steady Core & Search Indexing';
    } else {
      multiplier = 0.8;
      reachLabel = 'Early Plateau (Throttled Retention)';
    }

    return {
      finalViralityIndex,
      multiplier,
      reachLabel,
      isClickbaitPenalized: clickbaitPenalty < 1.0,
      totalEstimatedWatchMinutes: Math.round((simDurationMinutes * (simAVDPercent / 100)) * 1000 * multiplier)
    };
  };

  const simResults = calculateAlgorithmReach();

  const handleCopyReport = () => {
    if (!analysisResult) return;
    const report = `
# TrueArtAvatar AlgoLab Deep Evaluation Report
**Title:** ${inputTitle}
**Target Niche:** ${inputNiche}
**Format:** ${inputFormat}
**Overall Algorithm Score:** ${analysisResult.overallScore}/100

### 1. Click-Through Rate (CTR) Prediction
- **Score:** ${analysisResult.ctrPrediction.score}/100 (${analysisResult.ctrPrediction.tier})
- **Emotive Angle:** ${analysisResult.ctrPrediction.emotiveAngle}
- **Feedback:** ${analysisResult.ctrPrediction.feedback}

### 2. Retention & First 30s Hook
- **Drop-off Risk:** ${analysisResult.retentionPrediction.dropoffRisk30s}
- **Hook Strength:** ${analysisResult.retentionPrediction.hookStrength}
- **Recommendations:**
${analysisResult.retentionPrediction.recommendations.map((r: string) => `  * ${r}`).join('\n')}

### 3. Metadata vs. Spoken Transcript Consistency
- **Alignment Score:** ${analysisResult.metadataConsistency.score}/100
- **Indexing Status:** ${analysisResult.metadataConsistency.indexingStatus}
- **Entity Alignment:** ${analysisResult.metadataConsistency.entityAlignment}

### 4. 5 Recommendation Sub-Systems Fit
- Home Feed: ${analysisResult.subsystemsFit.homeFeed.score}/100 (${analysisResult.subsystemsFit.homeFeed.notes})
- Suggested Videos: ${analysisResult.subsystemsFit.suggestedVideos.score}/100 (${analysisResult.subsystemsFit.suggestedVideos.notes})
- VidChannel Search: ${analysisResult.subsystemsFit.search.score}/100 (${analysisResult.subsystemsFit.search.notes})

### 5. High-Retention Viral Hook Alternatives
${analysisResult.viralHookAlternatives.map((h: string, i: number) => `${i + 1}. "${h}"`).join('\n')}
    `.trim();

    navigator.clipboard.writeText(report);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 min-h-screen overflow-y-auto custom-scrollbar">
      {/* Top Header & Standard Navigation */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-red-950/30">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">TrueArtAvatar AlgoLab Studio</h1>
              <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest bg-red-600/20 text-red-400 border border-red-500/30 rounded-full">
                Pull Model • ML Ranking 2026
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Complete recommendation architecture: Candidate Generation, 5 Sub-Systems, Metrics Funnel & Ripple Expansion
            </p>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab(AlgorithmTab.OVERVIEW_SYSTEMS)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === AlgorithmTab.OVERVIEW_SYSTEMS
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            5 Sub-Systems Architecture
          </button>

          <button
            onClick={() => setActiveTab(AlgorithmTab.METRICS_SIMULATOR)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === AlgorithmTab.METRICS_SIMULATOR
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Metrics & Retention Funnel
          </button>

          <button
            onClick={() => setActiveTab(AlgorithmTab.RIPPLE_TESTING)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === AlgorithmTab.RIPPLE_TESTING
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            4-Stage Ripple Sandbox
          </button>

          <button
            onClick={() => setActiveTab(AlgorithmTab.CREATOR_WORKBENCH)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === AlgorithmTab.CREATOR_WORKBENCH
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Content Evaluator
          </button>

          <button
            onClick={() => setActiveTab(AlgorithmTab.FEED_RESET_GUIDE)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === AlgorithmTab.FEED_RESET_GUIDE
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Feed Reset Guide
          </button>
        </div>
      </header>

      {/* Main Workspace Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* Core Principles Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-red-950/30 to-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-start gap-3 p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80">
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Personalized Pull System</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  TrueArtAvatar VidChannel does <strong className="text-slate-200">not push</strong> videos to an audience; it <strong className="text-blue-300">pulls videos for a specific viewer</strong> based on individual watch history and behavior.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80">
              <div className="p-2 bg-red-500/10 text-red-400 rounded-xl shrink-0">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Two-Step Recommendation Model</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Millions of videos are filtered into hundreds (<strong className="text-slate-200">Candidate Generation</strong>), then scored by deep neural networks (<strong className="text-red-300">Ranking</strong>).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80">
              <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl shrink-0">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Long-Term Viewer Satisfaction</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  High CTR is not enough. Post-watch surveys, retention curves, and positive sentiment protect feeds against empty clickbait.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* TAB 1: 5 RECOMMENDATION SUB-SYSTEMS ARCHITECTURE */}
        {activeTab === AlgorithmTab.OVERVIEW_SYSTEMS && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-red-500" />
                  The 5 Distinct Recommendation Sub-Systems
                </h2>
                <p className="text-xs text-slate-400">
                  TrueArtAvatar VidChannel does not evaluate all surfaces identically. Explore how each browsing surface operates:
                </p>
              </div>

              {/* Sub-system Pill Selector */}
              <div className="flex flex-wrap gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
                {[
                  { id: SubSystemType.HOME, label: '🏠 Home Feed', icon: Home },
                  { id: SubSystemType.SUGGESTED, label: '🎬 Suggested Videos', icon: Tv },
                  { id: SubSystemType.SEARCH, label: '🔍 VidChannel Search', icon: Search },
                  { id: SubSystemType.SUBSCRIPTIONS, label: '📬 Subscriptions Tab', icon: UserCheck },
                  { id: SubSystemType.SHORTS, label: '⚡ Shorts Feed', icon: Zap },
                ].map(sub => {
                  const Icon = sub.icon;
                  const isSelected = selectedSubSystem === sub.id;
                  return (
                    <button
                      key={sub.id}
                      onClick={() => setSelectedSubSystem(sub.id as SubSystemType)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                          : 'text-slate-400 hover:text-white bg-slate-950/60 hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sub-System Deep Dive Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Main Card (8 cols) */}
              <div className="lg:col-span-8 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
                {selectedSubSystem === SubSystemType.HOME && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-red-600/20 text-red-400 border border-red-500/30">
                          <Home className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-white">Home Feed Recommendation Sub-System</h3>
                          <span className="text-xs text-red-400 font-bold">Personalized Discovery & Lookalike Candidates</span>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-slate-800 text-[11px] font-bold text-slate-300 rounded-full border border-slate-700">
                        Surface Weight: ~40-60% of Total Views
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      The Home Feed is the most personalized surface on TrueArtAvatar VidChannel. It operates by constantly balancing two candidate pools:
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                        <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                          <Clock className="w-4 h-4" /> 1. Direct Affinity History
                        </h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Videos from channels the viewer has recently watched, subscribed to, or repeatedly engaged with in the past 30 days.
                        </p>
                      </div>

                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                        <h4 className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                          <Cpu className="w-4 h-4" /> 2. Collaborative Candidate Clusters
                        </h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Top-performing candidate videos that <strong className="text-slate-300">similar viewers (lookalike clusters)</strong> have watched and rated highly with high retention.
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-red-950/30 border border-red-600/30 rounded-2xl space-y-2 text-xs">
                      <span className="font-bold text-red-300 flex items-center gap-1.5">
                        <Info className="w-4 h-4" /> Ranking Objective:
                      </span>
                      <p className="text-slate-300 text-[11px] leading-relaxed">
                        To maximize expected session watch duration and viewer satisfaction probability. If a thumbnail has high CTR but viewers bounce within 15 seconds, the neural ranking score drops exponentially.
                      </p>
                    </div>
                  </div>
                )}

                {selectedSubSystem === SubSystemType.SUGGESTED && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
                          <Tv className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-white">Suggested Videos (Next Up & Watch Sequences)</h3>
                          <span className="text-xs text-purple-400 font-bold">Sidebar, Up Next & Co-Watch Graph</span>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-slate-800 text-[11px] font-bold text-slate-300 rounded-full border border-slate-700">
                        Surface Weight: ~25-40% of Total Views
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      Suggested videos appear next to or directly below the active video. Rather than pure search queries, this system is governed by <strong className="text-white">Co-Watch Affinity Graphs</strong>:
                    </p>

                    <div className="space-y-3 pt-2">
                      <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-2xl border border-slate-800 text-xs">
                        <span className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-300 font-bold flex items-center justify-center shrink-0">1</span>
                        <div>
                          <strong className="text-white">Sequential Co-Watch Behavior:</strong> Videos that other users statistically watch immediately after the current video finishes.
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-2xl border border-slate-800 text-xs">
                        <span className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-300 font-bold flex items-center justify-center shrink-0">2</span>
                        <div>
                          <strong className="text-white">Creator Catalog Continuity:</strong> Related videos from the same creator (enabling binge-watching session loops).
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-2xl border border-slate-800 text-xs">
                        <span className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-300 font-bold flex items-center justify-center shrink-0">3</span>
                        <div>
                          <strong className="text-white">Topical Breadth:</strong> Videos on the exact same topic from competitor/adjacent creators that offer complementary value.
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedSubSystem === SubSystemType.SEARCH && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
                          <Search className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-white">VidChannel Search Recommendation Sub-System</h3>
                          <span className="text-xs text-blue-400 font-bold">Relevance, Query Intent & Transcript NLP</span>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-slate-800 text-[11px] font-bold text-slate-300 rounded-full border border-slate-700">
                        Intent-Driven Discovery
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      Search is driven primarily by keyword intent and relevancy matching, but ranked by satisfaction signals:
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                        <h4 className="text-xs font-bold text-blue-400">Semantic Transcript Indexing</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          TrueArtAvatar VidChannel automatically transcribes spoken audio. Videos where spoken words closely match the title, description, and query intent receive prioritized indexing.
                        </p>
                      </div>

                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                        <h4 className="text-xs font-bold text-emerald-400">Query Satisfaction & Search CTR</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Videos that resolve the viewer’s search problem (preventing them from returning to search again) rise to position #1 over time.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedSubSystem === SubSystemType.SUBSCRIPTIONS && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30">
                          <UserCheck className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-white">Subscriptions Tab (Unfiltered Stream)</h3>
                          <span className="text-xs text-emerald-400 font-bold">Strictly Chronological Upload Feed</span>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-slate-800 text-[11px] font-bold text-emerald-400 rounded-full border border-slate-700">
                        Zero Algorithmic Throttling
                      </span>
                    </div>

                    <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl space-y-2">
                      <h4 className="text-xs font-bold text-emerald-300">Why Subscriber Count ≠ Views:</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        The Subscriptions feed is <strong className="text-white">strictly chronological</strong>. TrueArtAvatar VidChannel does not filter or re-order this feed. Every uploaded public video is delivered here to 100% of subscribers.
                      </p>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        However, less than 15-20% of viewers browse via the Subscriptions tab. The remaining 80%+ consume content through the algorithmic Home and Suggested feeds.
                      </p>
                    </div>
                  </div>
                )}

                {selectedSubSystem === SubSystemType.SHORTS && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-amber-600/20 text-amber-400 border border-amber-500/30">
                          <Zap className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-base font-black text-white">Shorts Feed (Rapid-Fire Retention Loop)</h3>
                          <span className="text-xs text-amber-400 font-bold">Viewed vs Swiped Away & Long-Form Funnel</span>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-slate-800 text-[11px] font-bold text-amber-400 rounded-full border border-slate-700">
                        Sub-Second Swipe Judgment
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                        <h4 className="text-xs font-bold text-amber-400">Viewed vs. Swiped Away (%)</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          If more than 25-30% of viewers swipe away in the first 2 seconds, the Short is immediately dropped from the rapid-fire testing loop.
                        </p>
                      </div>

                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                        <h4 className="text-xs font-bold text-rose-400">Average Percentage Viewed (APV)</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Viral Shorts frequently achieve &gt;110% APV through seamless looping where viewers re-watch the opening before realizing the video ended.
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400">
                      💡 <strong className="text-slate-200">Testing Ground:</strong> TrueArtAvatar VidChannel frequently tests new viewers on a creator's Shorts before introducing them to the creator's higher-monetization long-form videos.
                    </p>
                  </div>
                )}
              </div>

              {/* Two-Step ML Architecture Pipeline Visualizer (4 cols) */}
              <div className="lg:col-span-4 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                    <Cpu className="w-4 h-4 text-red-400" />
                    <h3 className="text-xs font-black text-white uppercase tracking-wider">The 2-Step Neural Architecture</h3>
                  </div>

                  <div className="space-y-4 pt-4 relative">
                    {/* Stage 1 */}
                    <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 relative">
                      <div className="text-[10px] font-bold text-blue-400 uppercase">Step 1: Candidate Generation</div>
                      <div className="text-xs font-bold text-white mt-1">Filtering Millions down to ~Hundreds</div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Uses collaborative filtering, co-watch embeddings, and viewer search history.
                      </p>
                    </div>

                    <div className="flex justify-center text-slate-600">
                      <ArrowRight className="w-4 h-4 rotate-90" />
                    </div>

                    {/* Stage 2 */}
                    <div className="p-3 bg-slate-950 rounded-2xl border border-red-500/40 shadow-lg shadow-red-950/20 relative">
                      <div className="text-[10px] font-bold text-red-400 uppercase">Step 2: Neural Ranking</div>
                      <div className="text-xs font-bold text-white mt-1">Deep Scoring for Final Position</div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Scores candidate items based on predicted CTR, average watch duration, and viewer satisfaction survey likelihood.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 text-[11px] text-slate-400">
                  <span className="font-bold text-slate-200">Key Takeaway:</span> You don't compete with every video on TrueArtAvatar VidChannel; you only compete with videos in the candidate pool for that specific viewer.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: METRICS & RETENTION FUNNEL SIMULATOR */}
        {activeTab === AlgorithmTab.METRICS_SIMULATOR && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-red-500" />
                  Core Performance Metrics & Retention Funnel
                </h2>
                <p className="text-xs text-slate-400">
                  Simulate the algorithmic impression pipeline: Impression ➔ CTR ➔ AVD ➔ Satisfaction ➔ Multiplier
                </p>
              </div>
            </div>

            {/* Visual Funnel Step Sequence */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-1">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Step 1: Visual Presentation</div>
                <div className="text-sm font-black text-white flex items-center justify-center gap-1">
                  <Eye className="w-4 h-4 text-blue-400" /> Impressions
                </div>
                <p className="text-[10px] text-slate-400">Thumbnail & Title</p>
              </div>

              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-1">
                <div className="text-[10px] font-bold text-amber-500 uppercase">Step 2: Conversion</div>
                <div className="text-sm font-black text-amber-300 flex items-center justify-center gap-1">
                  <Target className="w-4 h-4 text-amber-400" /> Click-Through Rate (CTR)
                </div>
                <p className="text-[10px] text-slate-400">Curiosity & Emotion</p>
              </div>

              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-1">
                <div className="text-[10px] font-bold text-purple-500 uppercase">Step 3: Consumption</div>
                <div className="text-sm font-black text-purple-300 flex items-center justify-center gap-1">
                  <Clock className="w-4 h-4 text-purple-400" /> Average View Duration (AVD)
                </div>
                <p className="text-[10px] text-slate-400">Retention Curve</p>
              </div>

              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-1">
                <div className="text-[10px] font-bold text-emerald-500 uppercase">Step 4: Algorithmic Reward</div>
                <div className="text-sm font-black text-emerald-300 flex items-center justify-center gap-1">
                  <Heart className="w-4 h-4 text-emerald-400" /> Viewer Satisfaction
                </div>
                <p className="text-[10px] text-slate-400">Post-watch Surveys</p>
              </div>
            </div>

            {/* Interactive Simulator Sliders & Outputs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Sliders Input (6 cols) */}
              <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
                <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-red-400" />
                  Adjust Metric Parameters
                </h3>

                {/* CTR Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-bold flex items-center gap-1">
                      👉 Click-Through Rate (CTR):
                    </span>
                    <span className="text-amber-400 font-black text-sm">{simCTR}%</span>
                  </div>
                  <input
                    type="range"
                    min="1.0"
                    max="20.0"
                    step="0.5"
                    value={simCTR}
                    onChange={e => setSimCTR(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Poor (&lt;3%)</span>
                    <span>Average (4-6%)</span>
                    <span>High (7-10%)</span>
                    <span>Viral (&gt;11%)</span>
                  </div>
                </div>

                {/* AVD % Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-bold flex items-center gap-1">
                      ⏱️ Average Percentage Viewed (AVD %):
                    </span>
                    <span className="text-purple-400 font-black text-sm">{simAVDPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="120"
                    step="5"
                    value={simAVDPercent}
                    onChange={e => setSimAVDPercent(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Early Bounce (20%)</span>
                    <span>Solid (50%)</span>
                    <span>Exceptional (70%)</span>
                    <span>Shorts Loop (&gt;100%)</span>
                  </div>
                </div>

                {/* Satisfaction Rating Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-bold flex items-center gap-1">
                      ❤️ Viewer Satisfaction Survey Score:
                    </span>
                    <span className="text-emerald-400 font-black text-sm">{simSatisfaction} / 5.0 ⭐</span>
                  </div>
                  <input
                    type="range"
                    min="1.0"
                    max="5.0"
                    step="0.1"
                    value={simSatisfaction}
                    onChange={e => setSimSatisfaction(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Disappointed (1.0)</span>
                    <span>Neutral (3.0)</span>
                    <span>High Value (4.5+)</span>
                  </div>
                </div>

                {/* Video Duration */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-bold">Video Total Duration:</span>
                    <span className="text-blue-400 font-black text-sm">{simDurationMinutes} minutes</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="60"
                    step="1"
                    value={simDurationMinutes}
                    onChange={e => setSimDurationMinutes(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
              </div>

              {/* Real-time Algorithmic Outcome (6 cols) */}
              <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center justify-between pb-3 border-b border-slate-800">
                    <span>Predicted Algorithmic Distribution</span>
                    <span className="text-[10px] font-bold text-slate-500">Real-time Pull Score</span>
                  </h3>

                  {simResults.isClickbaitPenalized && (
                    <div className="mt-4 p-4 bg-rose-950/80 border border-rose-600/50 rounded-2xl flex items-start gap-3 text-rose-200 text-xs">
                      <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                      <div>
                        <strong className="text-rose-100">Clickbait Penalty Dampener Activated!</strong>
                        <p className="text-[11px] text-rose-300 mt-1">
                          Your CTR is high ({simCTR}%), but your retention ({simAVDPercent}%) or satisfaction ({simSatisfaction}) is too low. The algorithm actively throttles reach when viewers feel misled.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-1 text-center">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Virality Pull Index</div>
                      <div className={`text-2xl font-black ${simResults.finalViralityIndex > 75 ? 'text-emerald-400' : simResults.finalViralityIndex > 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                        {simResults.finalViralityIndex} / 100
                      </div>
                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-1 text-center">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Reach Multiplier</div>
                      <div className="text-2xl font-black text-blue-400">
                        {simResults.multiplier}x
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Distribution Velocity Tier:</span>
                      <span className="font-bold text-white">{simResults.reachLabel}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Est. Total Session Watch Time:</span>
                      <span className="font-bold text-emerald-400">{simResults.totalEstimatedWatchMinutes.toLocaleString()} mins</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-blue-950/30 border border-blue-600/20 rounded-xl text-[11px] text-blue-300 flex items-center gap-2">
                  <Info className="w-4 h-4 shrink-0 text-blue-400" />
                  <span>Recommendation power scales with <strong>Session Watch Time</strong> — keeping viewers on TrueArtAvatar VidChannel after your video is the ultimate algorithm signal.</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 4-STAGE RIPPLE TESTING SANDBOX */}
        {activeTab === AlgorithmTab.RIPPLE_TESTING && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-red-500" />
                  How New Videos Are Tested: The 4-Stage Ripple Loop
                </h2>
                <p className="text-xs text-slate-400">
                  When you upload a new video, the algorithm processes it through an expanding concentric audience loop:
                </p>
              </div>

              <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map(stg => (
                  <button
                    key={stg}
                    onClick={() => setRippleStage(stg)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      rippleStage === stg
                        ? 'bg-red-600 text-white shadow-lg'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    Stage {stg}
                  </button>
                ))}
              </div>
            </div>

            {/* Ripple Canvas Visualizer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between min-h-[420px]">
                <div className="relative w-full aspect-video bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center overflow-hidden p-6">
                  {/* Concentric Circles */}
                  <div className={`absolute rounded-full border transition-all duration-700 ${
                    rippleStage >= 4 ? 'w-[85%] h-[85%] border-red-500/60 bg-red-500/10 animate-pulse' : 'w-[85%] h-[85%] border-slate-800/40'
                  }`} />

                  <div className={`absolute rounded-full border transition-all duration-700 ${
                    rippleStage >= 3 ? 'w-[65%] h-[65%] border-purple-500/60 bg-purple-500/10' : 'w-[65%] h-[65%] border-slate-800/40'
                  }`} />

                  <div className={`absolute rounded-full border transition-all duration-700 ${
                    rippleStage >= 2 ? 'w-[45%] h-[45%] border-blue-500/60 bg-blue-500/15' : 'w-[45%] h-[45%] border-slate-800/40'
                  }`} />

                  <div className={`absolute rounded-full border transition-all duration-700 ${
                    rippleStage >= 1 ? 'w-[25%] h-[25%] border-emerald-500/80 bg-emerald-500/20' : 'w-[25%] h-[25%] border-slate-800/40'
                  }`} />

                  {/* Center Node */}
                  <div className="z-10 text-center space-y-1">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white shadow-xl shadow-red-950/40">
                      <Play className="w-5 h-5 fill-white" />
                    </div>
                    <span className="text-[10px] font-black text-white uppercase tracking-wider block">New Upload</span>
                  </div>

                  {/* Stage Badges floating */}
                  {rippleStage >= 1 && (
                    <div className="absolute top-4 left-4 bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                      1. Ingestion & NLP
                    </div>
                  )}
                  {rippleStage >= 2 && (
                    <div className="absolute top-4 right-4 bg-blue-950/80 border border-blue-500/40 text-blue-300 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                      2. Core Seed Test
                    </div>
                  )}
                  {rippleStage >= 3 && (
                    <div className="absolute bottom-4 left-4 bg-purple-950/80 border border-purple-500/40 text-purple-300 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                      3. Niche Cluster
                    </div>
                  )}
                  {rippleStage >= 4 && (
                    <div className="absolute bottom-4 right-4 bg-red-950/80 border border-red-500/40 text-red-300 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                      4. Adjacent Viral
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-slate-800 text-xs">
                  <button
                    onClick={() => setRippleStage(prev => Math.max(1, prev - 1))}
                    disabled={rippleStage === 1}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white rounded-xl font-bold transition-all"
                  >
                    ← Previous Stage
                  </button>

                  <span className="text-slate-400 font-bold">Stage {rippleStage} of 4</span>

                  <button
                    onClick={() => setRippleStage(prev => Math.min(4, prev + 1))}
                    disabled={rippleStage === 4}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white rounded-xl font-bold transition-all shadow-lg"
                  >
                    Next Stage →
                  </button>
                </div>
              </div>

              {/* Stage Explanations (5 cols) */}
              <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                {rippleStage === 1 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Phase 1: Zero-Hour Ingestion</span>
                    <h3 className="text-base font-black text-white">1. Content & Audio Transcript Analysis</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      The system reads the title, description, tags, and automatically generated video transcripts to identify the primary entities and topic clusters.
                    </p>
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
                      <strong className="text-slate-200">Algorithmic Action:</strong> Creates semantic embedding vectors mapping the video against existing global topic nodes.
                    </div>
                  </div>
                )}

                {rippleStage === 2 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Phase 2: Hours 1 to 24</span>
                    <h3 className="text-base font-black text-white">2. Core Audience Seed Test</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      The video is first served to a small seed audience, typically the channel's most active subscribers, past viewers, and notification bell users.
                    </p>
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
                      <strong className="text-slate-200">Gate Requirement:</strong> Must achieve benchmark CTR (&gt;7%) and high 30-second retention to qualify for candidate generation expansion.
                    </div>
                  </div>
                )}

                {rippleStage === 3 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Phase 3: Days 2 to 7</span>
                    <h3 className="text-base font-black text-white">3. Niche Cluster Testing</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      If early retention and CTR are strong, the system introduces the video to viewers who watch similar content or competitor channels within the same specific niche.
                    </p>
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
                      <strong className="text-slate-200">Gate Requirement:</strong> The video appears in the Suggested sidebars of related videos. Co-watch watch time must remain high.
                    </div>
                  </div>
                )}

                {rippleStage === 4 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-black text-red-400 uppercase tracking-widest">Phase 4: Scaling Velocity</span>
                    <h3 className="text-base font-black text-white">4. Adjacent Broadening & Global Viral Loop</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      If performance stays consistently high, the video ripples outward to broader, adjacent audiences on Home Feeds until its performance metrics begin to level off or drop.
                    </p>
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
                      <strong className="text-slate-200">Plateau Point:</strong> As audience broadens, CTR will naturally decay. When satisfaction surveys dip below average, distribution stabilizes.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AI CONTENT EVALUATOR & CREATOR WORKBENCH */}
        {activeTab === AlgorithmTab.CREATOR_WORKBENCH && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-red-500" />
                  TrueArtAvatar VidChannel Content & Algorithm Evaluator
                </h2>
                <p className="text-xs text-slate-400">
                  Audit your title, opening 30-second script, and metadata consistency using TrueArtAvatar Core AI
                </p>
              </div>

              {/* Preset Scenario Quick-loader */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-bold hidden sm:inline">Try Preset:</span>
                <select
                  onChange={(e) => {
                    const selected = SCENARIOS.find(s => s.id === e.target.value);
                    if (selected) handleLoadScenario(selected);
                  }}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  {SCENARIOS.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Input & Output Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Creator Input Form (6 cols) */}
              <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-red-400" />
                    Video Metadata & Script Hook
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setInputFormat('long_form')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        inputFormat === 'long_form' ? 'bg-red-600 text-white' : 'bg-slate-950 text-slate-400'
                      }`}
                    >
                      Long-Form (16:9)
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputFormat('shorts')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        inputFormat === 'shorts' ? 'bg-red-600 text-white' : 'bg-slate-950 text-slate-400'
                      }`}
                    >
                      Shorts (9:16)
                    </button>
                  </div>
                </div>

                {/* Title */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Video Title (Click-Through Signal):</label>
                  <input
                    type="text"
                    value={inputTitle}
                    onChange={e => setInputTitle(e.target.value)}
                    placeholder="e.g., How The TrueArtAvatar AlgoLab Actually Works..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>

                {/* Opening 30 Seconds Transcript */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-slate-300">First 30 Seconds Script / Spoken Words:</label>
                    <span className="text-[10px] text-amber-400 font-semibold">Critical Retention Signal</span>
                  </div>
                  <textarea
                    rows={3}
                    value={inputTranscript}
                    onChange={e => setInputTranscript(e.target.value)}
                    placeholder="Paste the first 30-45 seconds of what you speak in the video..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-red-500 outline-none resize-none"
                  />
                </div>

                {/* Thumbnail Idea & Description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Thumbnail Visual Concept:</label>
                    <input
                      type="text"
                      value={inputThumbnail}
                      onChange={e => setInputThumbnail(e.target.value)}
                      placeholder="e.g., Expressive face, high-contrast text..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-red-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Target Niche / Category:</label>
                    <input
                      type="text"
                      value={inputNiche}
                      onChange={e => setInputNiche(e.target.value)}
                      placeholder="e.g., Tech & AI, Cooking, Gaming..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:ring-2 focus:ring-red-500 outline-none"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Description & Tags:</label>
                  <textarea
                    rows={2}
                    value={inputDescription}
                    onChange={e => setInputDescription(e.target.value)}
                    placeholder="Video description..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-red-500 outline-none resize-none"
                  />
                </div>

                {/* Analyze Button */}
                <button
                  type="button"
                  onClick={handleRunAIAnalysis}
                  disabled={isAnalyzing || !inputTitle.trim()}
                  className="w-full py-3.5 bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:via-rose-500 hover:to-amber-500 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-xl shadow-red-950/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Scanning Algorithm Signals...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Run Deep Algorithmic Audit</span>
                    </>
                  )}
                </button>
              </div>

              {/* Right Column: AI Analysis Result (6 cols) */}
              <div className="lg:col-span-6 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                {analysisResult ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Algorithm Health Score</span>
                        <div className="text-2xl font-black text-white flex items-center gap-2">
                          <span className={`${analysisResult.overallScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {analysisResult.overallScore}/100
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold border border-slate-700">
                            {analysisResult.ctrPrediction.tier}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={handleCopyReport}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center gap-1.5"
                      >
                        {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedReport ? 'Copied' : 'Copy Audit'}
                      </button>
                    </div>

                    {/* CTR & Retention Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                        <div className="text-[10px] font-bold text-amber-400 uppercase">CTR Prediction</div>
                        <div className="text-sm font-black text-white">{analysisResult.ctrPrediction.score}/100</div>
                        <p className="text-[10px] text-slate-400 line-clamp-2">{analysisResult.ctrPrediction.feedback}</p>
                      </div>

                      <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                        <div className="text-[10px] font-bold text-purple-400 uppercase">30s Drop-off Risk</div>
                        <div className="text-xs font-black text-white line-clamp-1">{analysisResult.retentionPrediction.dropoffRisk30s}</div>
                        <p className="text-[10px] text-slate-400 line-clamp-2">{analysisResult.retentionPrediction.hookStrength}</p>
                      </div>
                    </div>

                    {/* Spoken Word vs Metadata Alignment */}
                    <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-300 font-bold">Metadata vs Transcript Alignment:</span>
                        <span className="font-black text-emerald-400">{analysisResult.metadataConsistency.score}/100</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{analysisResult.metadataConsistency.entityAlignment}</p>
                    </div>

                    {/* Viral Hook Alternatives */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-red-400 uppercase tracking-wider">
                        ⚡ High-Retention Hook Alternatives:
                      </span>
                      <div className="space-y-1.5">
                        {analysisResult.viralHookAlternatives.map((hook: string, idx: number) => (
                          <div key={idx} className="p-2.5 bg-slate-950 rounded-xl border border-slate-800/90 text-[11px] text-slate-200 flex items-start gap-2">
                            <span className="font-bold text-red-400 shrink-0">{idx + 1}.</span>
                            <span>"{hook}"</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3 text-slate-500">
                    <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-600">
                      <Target className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-300">Ready to Evaluate</p>
                      <p className="text-xs text-slate-500 max-w-xs mt-1">
                        Fill in your video title and first 30 seconds of script to test against TrueArtAvatar VidChannel recommendation ranking criteria.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: VIEWER FEED RESET & CALIBRATION GUIDE */}
        {activeTab === AlgorithmTab.FEED_RESET_GUIDE && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 text-red-500" />
                  Personal Recommendation Feed Reset & Tuning Toolkit
                </h2>
                <p className="text-xs text-slate-400">
                  How viewers and researchers can retrain, reset, or take complete control over their TrueArtAvatar VidChannel recommendation algorithm
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Step 1 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-black text-xs">
                    01
                  </div>
                  <h3 className="text-sm font-bold text-white">Clear or Pause Watch History</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Watch history is the #1 seed for Candidate Generation. Going to <strong className="text-slate-200">History ➔ Clear All Watch History</strong> instantly resets your Home Feed back to neutral defaults.
                  </p>
                </div>
                <div className="text-[10px] text-blue-400 font-bold bg-blue-950/40 p-2 rounded-xl border border-blue-500/20">
                  Result: Erases past viewer affinity clusters
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center font-black text-xs">
                    02
                  </div>
                  <h3 className="text-sm font-bold text-white">Delete Search Query History</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    TrueArtAvatar VidChannel links temporary interest spikes from search queries to your Home Feed. Delete specific search history entries to stop seeing related suggested videos.
                  </p>
                </div>
                <div className="text-[10px] text-purple-400 font-bold bg-purple-950/40 p-2 rounded-xl border border-purple-500/20">
                  Result: Clears semantic intent triggers
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center font-black text-xs">
                    03
                  </div>
                  <h3 className="text-sm font-bold text-white">"Not Interested" vs "Don't Recommend"</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    <strong>"Not Interested"</strong> only dismisses that specific video topic. <strong>"Don't Recommend Channel"</strong> permanently suppresses that creator from your candidate generation pool.
                  </p>
                </div>
                <div className="text-[10px] text-amber-400 font-bold bg-amber-950/40 p-2 rounded-xl border border-amber-500/20">
                  Result: Fine-tunes creator exclusion filters
                </div>
              </div>

              {/* Step 4 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center font-black text-xs">
                    04
                  </div>
                  <h3 className="text-sm font-bold text-white">Calibrate Topic Chips & Incognito</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Use the horizontal topic pills at the top of the Home Feed to browse specific sub-clusters. Use Incognito mode when exploring one-off topics you don't want in your permanent feed.
                  </p>
                </div>
                <div className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 p-2 rounded-xl border border-emerald-500/20">
                  Result: Isolates temporary browsing spikes
                </div>
              </div>
            </div>

            {/* Creator Best Practices Summary */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Algorithmic Standards Checklist for Content Creators
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                  <span className="text-emerald-400 font-black">✓</span>
                  <div>
                    <strong className="text-xs text-white block">Content Scans & Clear Transcripts</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">Ensure spoken words directly match your title and description so audio NLP properly indexes topic intent.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                  <span className="text-emerald-400 font-black">✓</span>
                  <div>
                    <strong className="text-xs text-white block">Deliver Immediate Hook in 30 Seconds</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">Avoid long logos and generic intros. Jump straight into the video payoff to minimize early drop-off.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                  <span className="text-emerald-400 font-black">✓</span>
                  <div>
                    <strong className="text-xs text-white block">Emotive & High-Contrast Thumbnails</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">Use expressive face close-ups and bold text to lift CTR without overpromising content.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                  <span className="text-emerald-400 font-black">✓</span>
                  <div>
                    <strong className="text-xs text-white block">Engineer Binge Sessions via End Screens</strong>
                    <p className="text-[11px] text-slate-400 mt-0.5">Point viewers directly into structured playlists to maximize total session watch time on TrueArtAvatar VidChannel.</p>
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

export default YouTubeAlgorithmStudio;
