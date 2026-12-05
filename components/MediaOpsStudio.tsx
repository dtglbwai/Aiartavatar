import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Radio, Tv, Play, Pause, Square, SkipForward, FastForward, Rewind,
  Scissors, Sparkles, Send, Shield, Folder, Video, Mic, Volume2,
  VolumeX, Check, AlertCircle, Clock, Calendar, Globe, Share2,
  Sliders, Eye, RefreshCw, Copy, Download, Upload, ExternalLink,
  Layers, BarChart3, TrendingUp, Users, FileText, CheckCircle2,
  ChevronRight, ArrowRight, CornerDownRight, MessageSquare, Maximize2
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { GEMINI_FLASH_MODEL } from '../constants';

// --- Types & Interfaces ---
export type MediaOpsStage = 
  | 'discover'
  | 'ingest'
  | 'create'
  | 'edit'
  | 'review'
  | 'approve'
  | 'schedule'
  | 'publish'
  | 'manage';

export type MediaOpsTab = 
  | 'radar'
  | 'intake'
  | 'flowx'
  | 'editing'
  | 'creative'
  | 'live'
  | 'highlights'
  | 'approvals'
  | 'publishing'
  | 'library'
  | 'analytics';

export interface WireItem {
  id: string;
  source: 'GlobalWire' | 'DeskWire' | 'MarketWire' | 'TechWire' | 'Local Wire';
  headline: string;
  timeAgo: string;
  velocity: number; // percentage spike
  category: 'Breaking' | 'Geopolitics' | 'Technology' | 'Economy' | 'Climate';
  sentiment: 'Bullish' | 'Critical' | 'Neutral';
  verified: boolean;
  leadParagraph: string;
}

export interface DraftPackage {
  id: string;
  title: string;
  kicker: string;
  status: 'DRAFT' | 'IN_REVIEW' | 'APPROVED' | 'CERTIFIED' | 'SCHEDULED' | 'PUBLISHED';
  assignedEditor: string;
  stage: MediaOpsStage;
  createdAt: string;
  storyLead: string;
  tvScript: string;
  socialCopy: {
    x: string;
    youtube: string;
    tiktok: string;
    linkedin: string;
    webArticle: string;
  };
  durationSec: number;
  channels: string[];
  complianceCleared: boolean;
  legalSignOff: string | null;
  factCheckScore: number;
}

export interface TimelineTrack {
  id: string;
  name: string;
  type: 'video' | 'broll' | 'graphics' | 'audio' | 'music';
  color: string;
  clips: {
    id: string;
    label: string;
    start: number; // seconds
    duration: number; // seconds
    content?: string;
  }[];
}

export default function MediaOpsStudio({ onBack }: { onBack?: () => void }) {
  // Navigation & Pipeline State
  const [activeTab, setActiveTab] = useState<MediaOpsTab>('radar');
  const [activeStage, setActiveStage] = useState<MediaOpsStage>('discover');
  const [onAirStatus, setOnAirStatus] = useState<'ON_AIR' | 'REHEARSAL' | 'STANDBY'>('STANDBY');
  const [studioClock, setStudioClock] = useState<string>('');
  const [utcClock, setUtcClock] = useState<string>('');
  const [isCopied, setIsCopied] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Live Studio OnAir states
  const [activeVideoFeed, setActiveVideoFeed] = useState<'cam1' | 'cam2' | 'guest' | 'vt' | 'graphics'>('cam1');
  const [isRecordingMaster, setIsRecordingMaster] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [teleprompterSpeed, setTeleprompterSpeed] = useState(140); // WPM
  const [teleprompterPlaying, setTeleprompterPlaying] = useState(false);
  const [teleprompterOffset, setTeleprompterOffset] = useState(0);
  const [activeLowerThird, setActiveLowerThird] = useState<{ title: string; subtitle: string; show: boolean }>({
    title: 'BREAKING NEWS: Global AI Infrastructure Accord Signed',
    subtitle: 'Live from Geneva Summit • Broadcast Exclusive',
    show: true,
  });

  // Timeline / Edit with AI State
  const [timelinePlayhead, setTimelinePlayhead] = useState(12.5); // seconds
  const [isPlayingTimeline, setIsPlayingTimeline] = useState(false);
  const [aiEditPrompt, setAiEditPrompt] = useState('');
  const [isAiEditing, setIsAiEditing] = useState(false);
  const [aiProposedChanges, setAiProposedChanges] = useState<{
    description: string;
    details: string[];
    canUndo: boolean;
  } | null>(null);
  const [undoHistory, setUndoHistory] = useState<any[]>([]);

  // FlowX State
  const [flowXTopic, setFlowXTopic] = useState('Global Semiconductor Treaty & Quantum Compute Safety Framework 2026');
  const [flowXTone, setFlowXTone] = useState<'breaking' | 'analytical' | 'conversational' | 'investigative'>('breaking');
  const [flowXGenerating, setFlowXGenerating] = useState(false);
  const [flowXHeadlines, setFlowXHeadlines] = useState<string[]>([
    'Global Semiconductor Accord Reached in Geneva: What It Means for Next-Gen Tech',
    'BREAKING: 42 Nations Ratify Binding Quantum Safety & AI Compute Standards',
    'Silicon Sovereignty: Inside the Historic Geneva AI Infrastructure Treaty',
    'Why the Geneva Accord Changes Global AI Development Overnight',
    'WATCH: World Leaders Sign Milestone Compute Non-Proliferation Pact',
  ]);
  const [flowXScript, setFlowXScript] = useState<string>(
    `[ANCHOR INTRO - CAM 1]\nGood evening. A historic milestone tonight in Geneva, where representatives from forty-two nations have just signed the International Framework on Next-Generation Compute and Quantum Reliability.\n\n[LOWER THIRD: GENEVA ACCORD SIGNED / BINDING STANDARDS]\n\nThe treaty establishes strict verification protocols for sovereign compute clusters exceeding five hundred exaflops, while guaranteeing open research access for developing nations.\n\n[TOSS TO GUEST - REMOTE FEED]\nJoining us live from the Palais des Nations is Senior Technology Analyst Sarah Chen. Sarah, how quickly do these enforcement mechanisms take effect?`
  );

  // Creative Studio Virtual Presenter & Dubbing State
  const [selectedPresenter, setSelectedPresenter] = useState<'elena' | 'rajesh' | 'marcus' | 'ananya'>('elena');
  const [targetDubbingLang, setTargetDubbingLang] = useState<'Telugu' | 'Hindi' | 'Spanish' | 'French' | 'Japanese'>('Telugu');
  const [isDubbing, setIsDubbing] = useState(false);
  const [dubbingProgress, setDubbingProgress] = useState(0);
  const [dubbingResult, setDubbingResult] = useState<{
    originalLang: string;
    targetLang: string;
    translatedScript: string;
    syncScore: string;
  } | null>(null);

  // Live Highlight & Instant Shorts State
  const [highlightClips, setHighlightClips] = useState([
    {
      id: 'clip-1',
      title: 'Geneva Key Moment: The 500-Exaflop Threshold Defined',
      duration: '00:38',
      viralScore: 96,
      aspectRatio: '9:16 Vertical',
      hookText: 'Did World Leaders Just Limit AI Speed?',
      status: 'Ready to Publish',
    },
    {
      id: 'clip-2',
      title: 'Heated Exchange on Open Source Exemptions',
      duration: '00:44',
      viralScore: 91,
      aspectRatio: '9:16 Vertical',
      hookText: 'Why European Tech Founders Are Protesting',
      status: 'Ready to Publish',
    },
    {
      id: 'clip-3',
      title: 'Full Treaty Signing Ceremony in 30 Seconds',
      duration: '00:30',
      viralScore: 88,
      aspectRatio: '9:16 Vertical',
      hookText: 'History Was Made in Geneva Today ⚡',
      status: 'Queued',
    },
  ]);

  // Wire Stories for Show Radar
  const [wireFeed, setWireFeed] = useState<WireItem[]>([
    {
      id: 'wire-1',
      source: 'GlobalWire',
      headline: 'Geneva delegates conclude landmark multinational compute governance talks',
      timeAgo: '4m ago',
      velocity: 94,
      category: 'Breaking',
      sentiment: 'Bullish',
      verified: true,
      leadParagraph: 'Negotiators from 42 countries have finalized a historic agreement establishing binding verification protocols for supercomputing facilities.',
    },
    {
      id: 'wire-2',
      source: 'MarketWire',
      headline: 'Semiconductor equities rally following multilateral export clarification',
      timeAgo: '12m ago',
      velocity: 82,
      category: 'Economy',
      sentiment: 'Bullish',
      verified: true,
      leadParagraph: 'Global chipmaker stocks surged 3.4% as clarity over international silicon supply allocations reduced immediate regulatory uncertainty.',
    },
    {
      id: 'wire-3',
      source: 'TechWire',
      headline: 'Open-weights AI consortium demands transparent hardware allocation',
      timeAgo: '19m ago',
      velocity: 75,
      category: 'Technology',
      sentiment: 'Critical',
      verified: true,
      leadParagraph: 'A coalition of academic labs and open-source foundations has petitioned treaty organizers for guaranteed compute quotas.',
    },
    {
      id: 'wire-4',
      source: 'DeskWire',
      headline: 'Energy grid operators welcome nuclear-compute co-location guidelines',
      timeAgo: '31m ago',
      velocity: 64,
      category: 'Climate',
      sentiment: 'Neutral',
      verified: true,
      leadParagraph: 'Regional power authorities say standardized micro-reactor permitting will safeguard municipal energy supplies from data center surges.',
    },
  ]);

  // Active Draft Package
  const [activePackage, setActivePackage] = useState<DraftPackage>({
    id: 'PKG-2026-0881',
    title: 'Geneva AI Compute Accord: Special Evening Bulletin',
    kicker: 'MediaOps Broadcast Package',
    status: 'IN_REVIEW',
    assignedEditor: 'Marcus Sterling (Senior Executive Producer)',
    stage: 'review',
    createdAt: 'Today, 18:45 CET',
    storyLead: 'Forty-two nations have unified around binding compute thresholds, marking the biggest international tech consensus since the telecommunications pacts.',
    tvScript: flowXScript,
    socialCopy: {
      x: 'BREAKING: 42 nations formally ratify the Geneva AI Infrastructure Accord, setting global compute verification thresholds. Live special coverage ⬇️ #GenevaAccord #AI #TechPolicy',
      youtube: 'Geneva AI Accord Signed: 42 Nations Set Global Supercompute Safety Standards (Special Report & Analysis)',
      tiktok: 'World leaders just made the biggest AI agreement in history. Here is what happened in Geneva in 60 seconds 👇 #technews #geneva #future #explainers',
      linkedin: 'Executive Briefing: The Geneva Infrastructure Accord establishes new compliance frameworks for sovereign and enterprise compute clusters.',
      webArticle: 'GENEVA — In an unprecedented convergence of global superpowers, the 2026 International Treaty on Advanced Compute and Resilient Infrastructure was signed this evening at the Palais des Nations...',
    },
    durationSec: 184,
    channels: ['TrueArtAvatar TV', 'TrueArtAvatar VidChannel Live', 'TrueArtAvatar SocialFeed', 'TrueArtAvatar ProNet Live'],
    complianceCleared: true,
    legalSignOff: 'Approved by Legal Council (Ref #LGL-9921)',
    factCheckScore: 98,
  });

  // Timeline Tracks
  const [tracks, setTracks] = useState<TimelineTrack[]>([
    {
      id: 'v1',
      name: 'V1 • Main Host / Anchor',
      type: 'video',
      color: 'bg-indigo-600',
      clips: [
        { id: 'c1', label: 'Anchor Intro (CAM 1)', start: 0, duration: 25 },
        { id: 'c2', label: 'Anchor Wrap-Up (CAM 1)', start: 85, duration: 35 },
      ],
    },
    {
      id: 'v2',
      name: 'V2 • B-Roll & Remote Guest',
      type: 'broll',
      color: 'bg-emerald-600',
      clips: [
        { id: 'c3', label: 'Palais des Nations Exterior VT', start: 15, duration: 18 },
        { id: 'c4', label: 'Guest Live Feed (Sarah Chen)', start: 25, duration: 60 },
      ],
    },
    {
      id: 'g1',
      name: 'G1 • Lower Thirds & Graphics',
      type: 'graphics',
      color: 'bg-amber-600',
      clips: [
        { id: 'c5', label: 'Breaking Banner', start: 5, duration: 15 },
        { id: 'c6', label: 'Sarah Chen / Geneva Lower-Third', start: 26, duration: 20 },
        { id: 'c7', label: 'Key Provisions Bullet Chart', start: 55, duration: 25 },
      ],
    },
    {
      id: 'a1',
      name: 'A1 • Dialogue / Mic Feed',
      type: 'audio',
      color: 'bg-sky-600',
      clips: [
        { id: 'c8', label: 'Anchor Mic Primary', start: 0, duration: 120 },
      ],
    },
    {
      id: 'a2',
      name: 'A2 • Broadcast Ambience & Music',
      type: 'music',
      color: 'bg-purple-600',
      clips: [
        { id: 'c9', label: 'Newsroom Ambient Bed', start: 0, duration: 120 },
      ],
    },
  ]);

  // Teleprompter interval
  useEffect(() => {
    let interval: any;
    if (teleprompterPlaying) {
      interval = setInterval(() => {
        setTeleprompterOffset((prev) => prev + (teleprompterSpeed / 60) * 1.5);
      }, 50);
    }
    return () => clearInterval(interval);
  }, [teleprompterPlaying, teleprompterSpeed]);

  // Master Clock effect
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setStudioClock(
        now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setUtcClock(
        now.toISOString().substring(11, 19) + ' UTC'
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Live recording timer
  useEffect(() => {
    let t: any;
    if (isRecordingMaster) {
      t = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(t);
  }, [isRecordingMaster]);

  // Timeline scrubber playback simulation
  useEffect(() => {
    let frame: any;
    if (isPlayingTimeline) {
      frame = setInterval(() => {
        setTimelinePlayhead((prev) => {
          if (prev >= 120) return 0;
          return prev + 0.2;
        });
      }, 200);
    }
    return () => clearInterval(frame);
  }, [isPlayingTimeline]);

  // Copy helper
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(label);
    setTimeout(() => setIsCopied(null), 2500);
  };

  // FlowX Generation with Gemini
  const handleGenerateFlowX = async () => {
    setFlowXGenerating(true);
    try {
      const apiKey = process.env.API_KEY || (window as any).GEMINI_API_KEY || '';
      if (apiKey) {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `You are FlowX Intelligence, the broadcast AI writing engine in TrueArtAvatar MediaOps.
Generate professional newsroom broadcast assets for this breaking topic: "${flowXTopic}".
Tone requested: ${flowXTone}.
Output JSON format with:
1. headlines: array of 5 distinct newsroom headlines (Hard Lead, Curiosity Hook, SEO Lead, Short TV Ticker, Digital Feature)
2. tvScript: complete broadcast studio read with [CAM 1], [CAM 2], [LOWER THIRD], and talent cues.
3. socialX: short social feed post/thread lead with hashtags.
4. youtubeTitle: high CTR VidChannel video title.
5. tiktokHook: 40-word vertical short script hook.`;

        const res = await ai.models.generateContent({
          model: GEMINI_FLASH_MODEL,
          contents: prompt,
        });

        const text = res.text || '';
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.headlines) setFlowXHeadlines(parsed.headlines);
          if (parsed.tvScript) setFlowXScript(parsed.tvScript);
          if (parsed.socialX) {
            setActivePackage((prev) => ({
              ...prev,
              socialCopy: {
                ...prev.socialCopy,
                x: parsed.socialX,
                youtube: parsed.youtubeTitle || prev.socialCopy.youtube,
                tiktok: parsed.tiktokHook || prev.socialCopy.tiktok,
              },
            }));
          }
        }
      } else {
        // High quality fallback simulation
        await new Promise((r) => setTimeout(r, 900));
        setFlowXHeadlines([
          `BREAKING: ${flowXTopic} - Official Treaty Signed in Geneva`,
          `42 Nations Reach Consensus on ${flowXTopic} Ahead of Deadline`,
          `Analysis: How ${flowXTopic} Reshapes Global Strategic Infrastructure`,
          `Watch: Key Stakeholders Address Assembly Following ${flowXTopic}`,
          `Industry Leaders React to Landmark Standards: Full Special Report`,
        ]);
        setFlowXScript(
          `[ANCHOR - CAM 1]\nGood evening. Turning now to our top story tonight: ${flowXTopic}.\n\n[LOWER THIRD: BREAKING / SPECIAL REPORT]\nDelegates have just ratified the final provisions, establishing unified international parameters effective next quarter.\n\n[GRAPHIC: KEY METRICS V2]\nExperts project broad compliance across North American, European, and Asia-Pacific operations within eighteen months.\n\n[WRAP-UP TO DESK]\nWe will continue tracking market and diplomatic reactions throughout our continuous broadcast.`
        );
      }
    } catch (err) {
      console.warn('FlowX API note:', err);
    } finally {
      setFlowXGenerating(false);
    }
  };

  // Edit with AI handler (Ctrl + /)
  const handleApplyAiEdit = () => {
    if (!aiEditPrompt.trim()) return;
    setIsAiEditing(true);

    setTimeout(() => {
      setIsAiEditing(false);
      setAiProposedChanges({
        description: `Plan generated from: "${aiEditPrompt}"`,
        details: [
          'Detected 3 audio pauses (>0.6s) at 00:14, 00:48, and 01:12; auto-ripple trim scheduled',
          'Inserted animated Lower Third bug: "Geneva Accord 2026" on G1 track from 00:20 to 00:45',
          'Applied -14 LUFS loudness normalization and gentle broadcast high-pass filter at 80Hz',
          'Cross-faded background newsroom bed audio during speaker handoff',
        ],
        canUndo: true,
      });
      // Save current state to undo history
      setUndoHistory((h) => [tracks, ...h]);
    }, 1100);
  };

  const confirmAiChanges = () => {
    // Add a new clip to graphics track and audio
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id === 'g1') {
          return {
            ...t,
            clips: [
              ...t.clips,
              { id: 'ai-c' + Date.now(), label: 'AI: Geneva Bug (Normalized)', start: 70, duration: 15 },
            ],
          };
        }
        return t;
      })
    );
    setAiProposedChanges(null);
    setAiEditPrompt('');
  };

  const discardAiChanges = () => {
    setAiProposedChanges(null);
  };

  const handleUndo = () => {
    if (undoHistory.length > 0) {
      const [previousState, ...rest] = undoHistory;
      setTracks(previousState);
      setUndoHistory(rest);
    }
  };

  // Creative Studio Dubbing Simulation
  const handleRunDubbing = () => {
    setIsDubbing(true);
    setDubbingProgress(15);
    const interval = setInterval(() => {
      setDubbingProgress((p) => {
        if (p >= 95) {
          clearInterval(interval);
          setIsDubbing(false);
          setDubbingResult({
            originalLang: 'English (US Broadcast)',
            targetLang: targetDubbingLang,
            translatedScript:
              targetDubbingLang === 'Telugu'
                ? `[ప్రెజెంటర్ పరిచయం - CAM 1]\nనమస్కారం. ఈ రోజు జెనీవాలో 42 దేశాలు అధునాతన కంప్యూటింగ్ ప్రమాణాలపై చారిత్రాత్మక ఒప్పందంపై సంతకం చేశాయి. సూపర్ కంప్యూటింగ్ రంగంలో ఇది నూతన శకానికి నాంది.`
                : targetDubbingLang === 'Hindi'
                ? `[एंकर परिचय - CAM 1]\nशुभ संध्या। जेनेवा से बड़ी खबर, जहाँ 42 देशों ने उन्नत कंप्यूटिंग और क्वांटम सुरक्षा पर ऐतिहासिक समझौते पर हस्ताक्षर किए हैं।`
                : `[ANCHOR INTRO - ${targetDubbingLang.toUpperCase()}]\nBuenas noches. Un hito histórico hoy en Ginebra, donde cuarenta y dos naciones acaban de firmar el acuerdo global de infraestructura de cómputo.`,
            syncScore: '98.4% Phoneme Alignment',
          });
          return 100;
        }
        return p + 20;
      });
    }, 350);
  };

  // Connected Workflow Steps definition
  const workflowSteps: { key: MediaOpsStage; label: string; tab: MediaOpsTab; desc: string }[] = [
    { key: 'discover', label: '1. Discover', tab: 'radar', desc: 'Show Radar surfaces stories' },
    { key: 'ingest', label: '2. Ingest', tab: 'intake', desc: 'Wire, streams & media intake' },
    { key: 'create', label: '3. Create', tab: 'flowx', desc: 'FlowX AI story synthesis' },
    { key: 'edit', label: '4. Edit', tab: 'editing', desc: 'Timeline cut & Edit with AI' },
    { key: 'review', label: '5. Review', tab: 'approvals', desc: 'Editorial fact-check & verify' },
    { key: 'approve', label: '6. Approve', tab: 'approvals', desc: 'Legal sign-off & certification' },
    { key: 'schedule', label: '7. Schedule', tab: 'publishing', desc: 'Per-platform timing slots' },
    { key: 'publish', label: '8. Publish', tab: 'publishing', desc: 'Multi-channel distribution' },
    { key: 'manage', label: '9. Manage', tab: 'library', desc: 'MAM catalog & speaker diarization' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#0B0712] text-slate-100 font-sans selection:bg-rose-500 selection:text-white">
      {/* --- MASTER BROADCAST HEADER (TrueArtAvatar MediaOps Standard) --- */}
      <header className="sticky top-0 z-40 bg-[#0B0712]/95 backdrop-blur-md border-b border-white/10 px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Platform Info */}
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all text-xs flex items-center gap-1"
                title="Return to Main Workspace"
              >
                ← Back
              </button>
            )}

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-rose-600 via-pink-600 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-900/40">
                <Radio className="w-4 h-4 text-white animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base tracking-tight text-white font-serif">
                    TrueArtAvatar MediaOps
                  </span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    TrueArt Suite
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                    Media Operations & Broadcast Platform
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden md:block">
                  The Complete Media Operations Platform • AI-Powered Newsroom Automation
                </p>
              </div>
            </div>
          </div>

          {/* Broadcast Studio Clocks & On-Air Indicator */}
          <div className="flex items-center gap-3">
            {/* Clocks */}
            <div className="hidden lg:flex items-center gap-3 bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs font-mono">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>LOCAL:</span>
                <span className="text-white font-bold">{studioClock || '12:00:00'}</span>
              </div>
              <span className="text-white/20">|</span>
              <div className="text-slate-400">
                <span>{utcClock || '10:00:00 UTC'}</span>
              </div>
            </div>

            {/* On-Air State Selector */}
            <div className="flex items-center bg-black/40 border border-white/10 p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setOnAirStatus('STANDBY')}
                className={`px-2.5 py-1 rounded font-medium transition-all ${
                  onAirStatus === 'STANDBY'
                    ? 'bg-slate-700 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                STANDBY
              </button>
              <button
                onClick={() => setOnAirStatus('REHEARSAL')}
                className={`px-2.5 py-1 rounded font-medium transition-all ${
                  onAirStatus === 'REHEARSAL'
                    ? 'bg-amber-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                REHEARSAL
              </button>
              <button
                onClick={() => setOnAirStatus('ON_AIR')}
                className={`px-3 py-1 rounded font-bold flex items-center gap-1.5 transition-all ${
                  onAirStatus === 'ON_AIR'
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/50 animate-pulse'
                    : 'text-slate-400 hover:text-rose-400'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                ON AIR
              </button>
            </div>

            {/* Current Active Package Badge */}
            <div className="hidden xl:flex items-center gap-2 bg-rose-950/40 border border-rose-500/30 rounded-lg px-3 py-1 text-xs">
              <FileText className="w-3.5 h-3.5 text-rose-400" />
              <span className="text-slate-300">Active Package:</span>
              <span className="text-white font-semibold truncate max-w-[140px]">
                {activePackage.id}
              </span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                {activePackage.status}
              </span>
            </div>
          </div>
        </div>

        {/* --- 9-STAGE CONNECTED MEDIAOPS PIPELINE TRACKER --- */}
        <div className="max-w-7xl mx-auto mt-2 pt-2 border-t border-white/5 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1 min-w-[760px]">
            {workflowSteps.map((step, idx) => {
              const isCurrent = activeStage === step.key;
              const isPast =
                workflowSteps.findIndex((s) => s.key === activeStage) > idx;

              return (
                <button
                  key={step.key}
                  onClick={() => {
                    setActiveStage(step.key);
                    setActiveTab(step.tab);
                  }}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                    isCurrent
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-900/30 ring-1 ring-rose-400'
                      : isPast
                      ? 'bg-white/5 text-slate-300 hover:bg-white/10'
                      : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                  }`}
                  title={step.desc}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isCurrent
                        ? 'bg-white animate-ping'
                        : isPast
                        ? 'bg-emerald-400'
                        : 'bg-slate-600'
                    }`}
                  />
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* --- STUDIO MODULE NAVIGATION TABS --- */}
      <nav className="bg-[#120B1E]/90 border-b border-white/5 px-4 py-2 sticky top-[84px] z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-2 scrollbar-none">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('radar')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'radar'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              Show Radar
            </button>

            <button
              onClick={() => setActiveTab('intake')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'intake'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Media Intake
            </button>

            <button
              onClick={() => setActiveTab('flowx')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'flowx'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              FlowX Intelligence
            </button>

            <button
              onClick={() => setActiveTab('editing')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'editing'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              Editing Studio (Edit with AI)
            </button>

            <button
              onClick={() => setActiveTab('creative')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'creative'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              Creative Studio (AI Presenters & Dub)
            </button>

            <button
              onClick={() => setActiveTab('live')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'live'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Tv className="w-3.5 h-3.5 text-rose-400" />
              Live Studio & OnAir
            </button>

            <button
              onClick={() => setActiveTab('highlights')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'highlights'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <FastForward className="w-3.5 h-3.5" />
              Live Highlights & Shorts
            </button>

            <button
              onClick={() => setActiveTab('approvals')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'approvals'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Draft Packages & Approvals
            </button>

            <button
              onClick={() => setActiveTab('publishing')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'publishing'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              Publishing & Scheduling
            </button>

            <button
              onClick={() => setActiveTab('library')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'library'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Folder className="w-3.5 h-3.5" />
              Content Library (MAM)
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'analytics'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Competitive & Monetization
            </button>
          </div>
        </div>
      </nav>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {statusMessage && (
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs font-mono">
            <span>{statusMessage}</span>
            <button onClick={() => setStatusMessage(null)} className="text-emerald-300 hover:text-white font-bold">Dismiss</button>
          </div>
        )}
        
        {/* ============================================================== */}
        {/* MODULE 1: SHOW RADAR (News Discovery & Competitive Radar)     */}
        {/* ============================================================== */}
        {activeTab === 'radar' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-rose-950/40 via-purple-950/20 to-black/40 border border-rose-500/20 rounded-2xl p-6">
              <div>
                <div className="flex items-center gap-2 text-rose-400 text-xs font-mono uppercase tracking-wider">
                  <Radio className="w-4 h-4" />
                  Show Radar • News Discovery for Your Desk
                </div>
                <h2 className="text-2xl font-bold text-white mt-1">
                  Surfaces the story before it breaks across rival networks.
                </h2>
                <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                  Real-time ingest from global wire services, social heat detection, algorithmic credibility scoring, and direct one-click handoff to FlowX story synthesis.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setActiveTab('flowx');
                    setActiveStage('create');
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs flex items-center gap-2 shadow-lg shadow-rose-900/40 transition-all"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Pitch Selected Story to FlowX →
                </button>
              </div>
            </div>

            {/* Radar Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#120B1E] border border-white/10 rounded-xl p-4">
                <div className="text-xs text-slate-400 font-mono">BREAKING WIRE VELOCITY</div>
                <div className="text-2xl font-bold text-white mt-1 flex items-center gap-2">
                  <span>94.8%</span>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                    +18% spike
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-1">Geneva Accord topic volume</div>
              </div>

              <div className="bg-[#120B1E] border border-white/10 rounded-xl p-4">
                <div className="text-xs text-slate-400 font-mono">SPEED ADVANTAGE</div>
                <div className="text-2xl font-bold text-white mt-1 flex items-center gap-2">
                  <span className="text-rose-400">+8.5 min</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">Ahead of competitor wire desks</div>
              </div>

              <div className="bg-[#120B1E] border border-white/10 rounded-xl p-4">
                <div className="text-xs text-slate-400 font-mono">VERIFIED WIRE STREAMS</div>
                <div className="text-2xl font-bold text-white mt-1">28 Active</div>
                <div className="text-xs text-slate-500 mt-1">GlobalWire, DeskWire, MarketWire, TechWire</div>
              </div>

              <div className="bg-[#120B1E] border border-white/10 rounded-xl p-4">
                <div className="text-xs text-slate-400 font-mono">EDITORIAL PIPELINE</div>
                <div className="text-2xl font-bold text-white mt-1 text-amber-400">4 Packages</div>
                <div className="text-xs text-slate-500 mt-1">In review & scheduled for evening</div>
              </div>
            </div>

            {/* Live Wire Feed Table */}
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <h3 className="font-semibold text-sm text-white">
                    Live Wire Stream & Topic Radar
                  </h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Auto-refreshing every 10s • Latency 240ms
                </span>
              </div>

              <div className="divide-y divide-white/5">
                {wireFeed.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 hover:bg-white/5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded font-mono font-bold bg-white/10 text-white">
                          {item.source}
                        </span>
                        <span className="px-2 py-0.5 rounded font-mono bg-rose-500/20 text-rose-300">
                          {item.category}
                        </span>
                        <span className="text-slate-400 font-mono">{item.timeAgo}</span>
                        {item.verified && (
                          <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-mono">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified Wire
                          </span>
                        )}
                        <span className="font-mono text-amber-400">
                          Velocity: {item.velocity}%
                        </span>
                      </div>
                      <h4 className="text-base font-semibold text-white">
                        {item.headline}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {item.leadParagraph}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-center">
                      <button
                        onClick={() => {
                          setFlowXTopic(item.headline);
                          setActiveTab('flowx');
                          setActiveStage('create');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium flex items-center gap-1.5 shadow transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Draft in FlowX
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 2: UNIFIED MEDIA INTAKE                                 */}
        {/* ============================================================== */}
        {activeTab === 'intake' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-mono uppercase tracking-wider">
                <Upload className="w-4 h-4" />
                Unified Media Intake • Every source, one starting point
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Ingest live satellite, RTMP streams, field files, and wire copy
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                Ingests raw video feeds, correspondent remote links, press transcripts, and agency b-roll. Automatically performs audio transcription, compliance scanning, and asset proxy generation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Ingest Channels */}
              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                    <Radio className="w-4 h-4 text-rose-400" />
                    Incoming Live Feeds (SRT / RTMP)
                  </h3>
                  <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">
                    3 ACTIVE
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">FEED A • Geneva Plenary Hall</div>
                      <div className="text-slate-400 font-mono text-[11px]">SRT: srt://live.trueartavatar.com:9001 (1080p50)</div>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">FEED B • London Desk Correspondent</div>
                      <div className="text-slate-400 font-mono text-[11px]">WebRTC Low-Latency (Sarah Chen)</div>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">FEED C • New York Financial Floor</div>
                      <div className="text-slate-400 font-mono text-[11px]">RTMP Pull: cdn.marketwire.internal/feed</div>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('live')}
                  className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium flex items-center justify-center gap-2 transition-all"
                >
                  <Tv className="w-3.5 h-3.5 text-rose-400" />
                  Switch to Live Studio Control Room
                </button>
              </div>

              {/* Card 2: File Dropzone */}
              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                  <Upload className="w-4 h-4 text-sky-400" />
                  Drop Raw B-Roll, Clips or Audio
                </h3>

                <div className="border-2 border-dashed border-white/20 hover:border-rose-400/60 rounded-xl p-6 text-center cursor-pointer transition-all bg-black/20 flex flex-col items-center justify-center gap-2">
                  <Video className="w-8 h-8 text-slate-500" />
                  <p className="text-xs text-slate-200 font-medium">
                    Drag video packages or raw camera clips here
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Supports MP4, MOV, ProRes 422, WAV, MP3 up to 4K 60fps
                  </p>
                  <span className="mt-2 text-xs font-mono px-3 py-1 bg-white/10 rounded-lg text-white">
                    Browse File System
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 bg-white/5 p-3 rounded-xl">
                  Automated Intake Operations: Proxy video generation (720p H.264), loudness normalization (-14 LUFS), TrueArtAvatar Speech-to-Text transcript, authenticity check pass.
                </div>
              </div>

              {/* Card 3: Verification & Compliance Check */}
              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  Source Verification Matrix
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                    <span className="text-slate-300">Cryptographic Signature</span>
                    <span className="font-mono text-emerald-400 font-semibold">VALID (C2PA Signed)</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                    <span className="text-slate-300">Geo-Location Metadata</span>
                    <span className="font-mono text-white">Geneva, Switzerland (46.22° N)</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                    <span className="text-slate-300">Deepfake Probability</span>
                    <span className="font-mono text-emerald-400 font-semibold">0.02% (Authentic)</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                    <span className="text-slate-300">Commercial Music Detection</span>
                    <span className="font-mono text-emerald-400">None (Cleared for Broadcast)</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                    <span className="text-slate-300">Speech Diarization</span>
                    <span className="font-mono text-amber-400">2 Speakers Indexed</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setActiveTab('flowx');
                    setActiveStage('create');
                  }}
                  className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-rose-900/30 transition-all"
                >
                  Send Cleared Footage to FlowX Story Package →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 3: FLOWX INTELLIGENCE (AI Writing with Editorial Control) */}
        {/* ============================================================== */}
        {activeTab === 'flowx' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-mono uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                FlowX Intelligence • AI-Assisted Writing & Story Synthesis
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                FlowX suggests headlines, teleprompter scripts, and platform copy.
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                Editors keep the final say. Synthesizes wire feeds and intake packages into tailored broadcast scripts, teleprompter reads with phonetic guides, and cross-platform adaptations.
              </p>
            </div>

            {/* Input prompt & Tone controls */}
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <label className="text-xs font-mono text-slate-400 block mb-1">
                    STORY TOPIC OR WIRE HEADLINE CONTEXT
                  </label>
                  <input
                    type="text"
                    value={flowXTopic}
                    onChange={(e) => setFlowXTopic(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-rose-500 font-medium"
                    placeholder="Enter wire event or breaking topic..."
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-xs font-mono text-slate-400 block w-full md:w-auto">
                    EDITORIAL TONE:
                  </label>
                  {(['breaking', 'analytical', 'conversational', 'investigative'] as const).map((tone) => (
                    <button
                      key={tone}
                      onClick={() => setFlowXTone(tone)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                        flowXTone === tone
                          ? 'bg-rose-600 text-white shadow'
                          : 'bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                  <button
                    onClick={handleGenerateFlowX}
                    disabled={flowXGenerating}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-rose-900/40 transition-all disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
                    {flowXGenerating ? 'FlowX Synthesizing...' : 'Generate with FlowX'}
                  </button>
                </div>
              </div>
            </div>

            {/* Output Split: Headlines & Broadcast Teleprompter Script */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Column 1: Headline Variations */}
              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                    <Radio className="w-4 h-4 text-rose-400" />
                    Headlines & Crawl Tickers
                  </h3>
                  <span className="text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded text-slate-300">
                    5 STYLES
                  </span>
                </div>

                <div className="space-y-2.5">
                  {flowXHeadlines.map((h, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-rose-400/40 transition-all group relative"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                        <span>
                          {i === 0
                            ? 'HARD LEAD'
                            : i === 1
                            ? 'CURIOSITY HOOK'
                            : i === 2
                            ? 'EDITORIAL ANALYSIS'
                            : i === 3
                            ? 'DIGITAL FEATURE'
                            : 'TV TICKER CRAWL'}
                        </span>
                        <button
                          onClick={() => copyToClipboard(h, 'hl-' + i)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-300 hover:text-white"
                        >
                          {isCopied === 'hl-' + i ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <p className="text-xs font-medium text-white">{h}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 2 & 3: Broadcast Script Editor */}
              <div className="lg:col-span-2 bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Tv className="w-4 h-4 text-amber-400" />
                    <h3 className="font-semibold text-white text-sm">
                      TV Broadcast & Teleprompter Script (Estimated Read: 1m 24s)
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(flowXScript, 'script')}
                      className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-xs text-slate-300 flex items-center gap-1"
                    >
                      {isCopied === 'script' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      Copy Script
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('live');
                        setTeleprompterPlaying(true);
                      }}
                      className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white flex items-center gap-1.5 shadow"
                    >
                      <Tv className="w-3 h-3" />
                      Push to Teleprompter
                    </button>
                  </div>
                </div>

                <textarea
                  value={flowXScript}
                  onChange={(e) => setFlowXScript(e.target.value)}
                  rows={10}
                  className="w-full p-4 rounded-xl bg-black/50 border border-white/10 text-slate-200 font-mono text-xs leading-relaxed focus:outline-none focus:border-rose-500 selection:bg-rose-600"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5 text-xs">
                  <div className="flex items-center gap-3 text-slate-400">
                    <span>Words: {flowXScript.split(/\s+/).length}</span>
                    <span>WPM Pace: 140</span>
                    <span>Est. Time: ~85s</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setActiveTab('editing');
                        setActiveStage('edit');
                      }}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium flex items-center gap-2 transition-all"
                    >
                      <Scissors className="w-3.5 h-3.5 text-rose-400" />
                      Send to Editing Studio Timeline →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Multi-Platform Syndication Copy Preview */}
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
              <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-400" />
                Multi-Platform Instant Adaptations
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                {/* Platform: TrueArtAvatar SocialFeed */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between font-mono text-slate-400">
                    <span className="font-bold text-white">TrueArtAvatar SocialFeed</span>
                    <span>234 / 280 chars</span>
                  </div>
                  <p className="text-slate-300">{activePackage.socialCopy.x}</p>
                  <button
                    onClick={() => copyToClipboard(activePackage.socialCopy.x, 'x')}
                    className="text-[11px] text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1"
                  >
                    Copy Feed Copy
                  </button>
                </div>

                {/* Platform: TrueArtAvatar VidChannel */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between font-mono text-slate-400">
                    <span className="font-bold text-white">TrueArtAvatar VidChannel</span>
                    <span>Optimized Title</span>
                  </div>
                  <p className="text-slate-300">{activePackage.socialCopy.youtube}</p>
                  <button
                    onClick={() => copyToClipboard(activePackage.socialCopy.youtube, 'yt')}
                    className="text-[11px] text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1"
                  >
                    Copy VidChannel Title
                  </button>
                </div>

                {/* Platform: TrueArtAvatar Vertical Shorts */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between font-mono text-slate-400">
                    <span className="font-bold text-white">TrueArtAvatar Vertical Shorts</span>
                    <span>Hook & Visuals</span>
                  </div>
                  <p className="text-slate-300">{activePackage.socialCopy.tiktok}</p>
                  <button
                    onClick={() => copyToClipboard(activePackage.socialCopy.tiktok, 'tt')}
                    className="text-[11px] text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1"
                  >
                    Copy Short Hook
                  </button>
                </div>

                {/* Platform: TrueArtAvatar ProNet / Web CMS */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between font-mono text-slate-400">
                    <span className="font-bold text-white">TrueArtAvatar ProNet</span>
                    <span>Policy Analysis</span>
                  </div>
                  <p className="text-slate-300">{activePackage.socialCopy.linkedin}</p>
                  <button
                    onClick={() => copyToClipboard(activePackage.socialCopy.linkedin, 'li')}
                    className="text-[11px] text-rose-400 hover:text-rose-300 font-medium flex items-center gap-1"
                  >
                    Copy Executive Copy
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 4: EDITING STUDIO WITH "EDIT WITH AI" (Ctrl + /)        */}
        {/* ============================================================== */}
        {activeTab === 'editing' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 text-rose-400 text-xs font-mono uppercase tracking-wider">
                    <Scissors className="w-4 h-4" />
                    Editing Studio • Timeline & "Edit with AI" Engine
                  </div>
                  <h2 className="text-2xl font-bold text-white mt-1">
                    Edit with AI sits directly in the editor toolbar on Ctrl + /
                  </h2>
                  <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                    No new window, no separate tool — you stay on the timeline you are already working on. Describe changes in plain language; inspect proposed diffs before applying with full undo support.
                  </p>
                </div>

                <div className="hidden md:flex items-center gap-2 font-mono text-xs">
                  <kbd className="px-2 py-1 rounded bg-white/10 border border-white/20 text-slate-300">
                    Ctrl + /
                  </kbd>
                  <span className="text-slate-400">Prompt AI</span>
                  <span className="text-white/20">|</span>
                  <kbd className="px-2 py-1 rounded bg-white/10 border border-white/20 text-slate-300">
                    Ctrl + Z
                  </kbd>
                  <span className="text-slate-400">Undo</span>
                </div>
              </div>
            </div>

            {/* Video Program Monitor & "Edit with AI" Command Bar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Video Monitor */}
              <div className="lg:col-span-2 bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Tv className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-mono font-bold text-white">
                      PROGRAM MONITOR • 1080p50 (BROADCAST REC.709)
                    </span>
                  </div>
                  <div className="font-mono text-xs text-rose-400 font-bold bg-rose-500/10 px-2 py-0.5 rounded">
                    TIME: {Math.floor(timelinePlayhead / 60).toString().padStart(2, '0')}:
                    {Math.floor(timelinePlayhead % 60).toString().padStart(2, '0')}:
                    {Math.floor((timelinePlayhead % 1) * 30).toString().padStart(2, '0')}
                  </div>
                </div>

                {/* Simulated Broadcast Display Canvas */}
                <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-white/10 shadow-2xl flex items-center justify-center">
                  {/* Background studio image simulation */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-[#1A0E2A] to-rose-950/40 opacity-90" />
                  
                  {/* Grid Lines & Safe Title Bounds */}
                  <div className="absolute inset-6 border border-white/10 pointer-events-none rounded" />
                  <div className="absolute inset-12 border border-white/5 pointer-events-none" />

                  {/* Main Presenter Avatar Simulation */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 p-1 shadow-2xl shadow-rose-900/60 flex items-center justify-center">
                      <div className="w-full h-full rounded-full bg-[#120B1E] flex items-center justify-center text-4xl">
                        🎙️
                      </div>
                    </div>
                    <div className="mt-3 px-3 py-1 rounded-full bg-black/60 border border-white/20 text-xs font-mono text-white flex items-center gap-2 backdrop-blur">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      ANCHOR CAM 1 • LIVE REC
                    </div>
                  </div>

                  {/* Lower Third Overlay Preview */}
                  {activeLowerThird.show && (
                    <div className="absolute bottom-8 left-8 right-8 z-20">
                      <div className="bg-rose-950/90 border-l-4 border-rose-500 px-4 py-2.5 rounded-r-lg shadow-2xl backdrop-blur-md">
                        <div className="text-[11px] font-mono text-rose-300 uppercase tracking-widest font-bold">
                          {activeLowerThird.subtitle}
                        </div>
                        <div className="text-sm font-bold text-white tracking-wide">
                          {activeLowerThird.title}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Station Bug */}
                  <div className="absolute top-6 right-8 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/70 border border-white/15 text-[10px] font-mono font-bold text-white">
                    <Radio className="w-3 h-3 text-rose-500" />
                    TrueArtAvatar TV
                  </div>
                </div>

                {/* Timeline Transport Controls */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setTimelinePlayhead(0)}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                      title="Return to Start"
                    >
                      <Rewind className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setIsPlayingTimeline(!isPlayingTimeline)}
                      className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-lg shadow-rose-900/40"
                    >
                      {isPlayingTimeline ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => setTimelinePlayhead((prev) => Math.min(120, prev + 10))}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
                      title="Forward 10s"
                    >
                      <FastForward className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                    <span>TRACKS: 5</span>
                    <span>SNAP: ON</span>
                    <span>FRAME RATE: 50.00 fps</span>
                    <button
                      onClick={handleUndo}
                      disabled={undoHistory.length === 0}
                      className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-slate-200 disabled:opacity-40"
                    >
                      Undo (Ctrl + Z)
                    </button>
                  </div>
                </div>
              </div>

              {/* "Edit with AI" Assistant Panel */}
              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-rose-400 font-mono text-xs font-bold">
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      EDIT WITH AI (Ctrl + /)
                    </div>
                    <span className="text-[10px] font-mono bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded">
                      IN-TIMELINE
                    </span>
                  </div>

                  <p className="text-xs text-slate-300">
                    Describe your editorial change in plain words. It reads your timeline first, formulates a safe diff, and requires your explicit approval before applying.
                  </p>

                  <div className="space-y-2">
                    <textarea
                      value={aiEditPrompt}
                      onChange={(e) => setAiEditPrompt(e.target.value)}
                      placeholder='e.g. "Cut silent pauses over 0.5s, add lower third banner with anchor name, normalize audio to -14 LUFS"'
                      rows={4}
                      className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 font-mono"
                    />

                    {/* Quick suggestion buttons */}
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {[
                        'Trim pauses > 0.5s',
                        'Add Geneva lower-third',
                        'Normalize to -14 LUFS',
                        'Create 30s teaser cut',
                      ].map((preset) => (
                        <button
                          key={preset}
                          onClick={() => setAiEditPrompt(preset)}
                          className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/5"
                        >
                          + {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleApplyAiEdit}
                    disabled={isAiEditing || !aiEditPrompt.trim()}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-900/40 disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    {isAiEditing ? 'Analyzing Timeline & Clips...' : 'Review AI Edit Plan (Ctrl + /)'}
                  </button>
                </div>

                {/* AI Proposed Changes Modal / Diff Card */}
                {aiProposedChanges && (
                  <div className="mt-4 p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        AI Proposed Plan (Ready for Approval)
                      </span>
                      <span className="font-mono text-[10px] text-rose-300">Safe Diff</span>
                    </div>

                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {aiProposedChanges.details.map((d, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-rose-400 font-mono">▸</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                      <button
                        onClick={confirmAiChanges}
                        className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
                      >
                        Approve & Apply Edits
                      </button>
                      <button
                        onClick={discardAiChanges}
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-300 text-xs"
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Multi-Track Timeline View */}
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <div className="flex items-center gap-3">
                  <span className="text-white font-bold">TIMELINE SEQUENCER</span>
                  <span>TOTAL: 02:00.00</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>SCALE: 1s = 8px</span>
                  <input
                    type="range"
                    min="0"
                    max="120"
                    step="0.5"
                    value={timelinePlayhead}
                    onChange={(e) => setTimelinePlayhead(parseFloat(e.target.value))}
                    className="w-36 accent-rose-500"
                  />
                </div>
              </div>

              {/* Visual Tracks */}
              <div className="space-y-2 pt-2 border-t border-white/5 relative">
                {tracks.map((track) => (
                  <div key={track.id} className="flex items-center gap-3">
                    <div className="w-44 text-xs font-mono text-slate-300 truncate">
                      {track.name}
                    </div>

                    <div className="flex-1 h-9 bg-black/50 rounded-lg relative overflow-hidden border border-white/5">
                      {/* Clips */}
                      {track.clips.map((clip) => {
                        const leftPct = (clip.start / 120) * 100;
                        const widthPct = (clip.duration / 120) * 100;
                        return (
                          <div
                            key={clip.id}
                            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                            className={`absolute top-1 bottom-1 ${track.color} rounded text-white text-[10px] font-mono px-2 flex items-center justify-between truncate shadow`}
                          >
                            <span className="truncate">{clip.label}</span>
                            <span className="text-[9px] opacity-75">{clip.duration}s</span>
                          </div>
                        );
                      })}

                      {/* Playhead Marker */}
                      <div
                        style={{ left: `${(timelinePlayhead / 120) * 100}%` }}
                        className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-10 pointer-events-none shadow-lg shadow-rose-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 5: CREATIVE STUDIO (AI Video, Virtual Presenters & Dub) */}
        {/* ============================================================== */}
        {activeTab === 'creative' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-mono uppercase tracking-wider">
                <Video className="w-4 h-4" />
                Creative Studio • AI Video, Virtual Presenters & Multilingual Dubbing
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Virtual presenters with natural expression in English, Telugu, and Hindi
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                Consistent, authorized on-screen identities for presenter-led news, explainers, and approved scripts. Dub existing audio and video with synchronized phoneme alignment.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Virtual Presenter Selection */}
              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
                <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-rose-400" />
                  Authorized Virtual Presenters (V2)
                </h3>

                <div className="space-y-2.5">
                  {[
                    { id: 'elena', name: 'Elena Vance', title: 'Global News Anchor', langs: 'English, French', icon: '👩‍💼' },
                    { id: 'rajesh', name: 'Rajesh Sharma', title: 'Technology & Policy Desk', langs: 'Telugu, Hindi, English', icon: '👨‍💼' },
                    { id: 'marcus', name: 'Marcus Sterling', title: 'Special Investigations', langs: 'English, Spanish', icon: '🎙️' },
                    { id: 'ananya', name: 'Ananya Rao', title: 'Financial Intelligence', langs: 'Telugu, English', icon: '👩‍💻' },
                  ].map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPresenter(p.id as any)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                        selectedPresenter === p.id
                          ? 'bg-rose-500/20 border-rose-500 text-white shadow'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="text-2xl">{p.icon}</span>
                      <div className="flex-1">
                        <div className="font-bold text-xs text-white">{p.name}</div>
                        <div className="text-[11px] text-slate-400">{p.title}</div>
                        <div className="text-[10px] font-mono text-rose-400 mt-0.5">
                          Languages: {p.langs}
                        </div>
                      </div>
                      {selectedPresenter === p.id && (
                        <Check className="w-4 h-4 text-rose-400" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Multilingual Dubbing & Lip Sync Engine */}
              <div className="lg:col-span-2 bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-400" />
                    Multilingual Broadcast Dubbing & Lip Sync
                  </h3>
                  <span className="text-xs font-mono bg-white/10 px-2 py-0.5 rounded text-slate-300">
                    Phoneme Neural Aligner
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3">
                  <div className="text-xs text-slate-300">
                    Target Broadcast Language:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(['Telugu', 'Hindi', 'Spanish', 'French', 'Japanese'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setTargetDubbingLang(lang)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          targetDubbingLang === lang
                            ? 'bg-rose-600 text-white font-bold shadow'
                            : 'bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleRunDubbing}
                    disabled={isDubbing}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40 disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isDubbing
                      ? `Dubbing & Synthesizing (${dubbingProgress}%)...`
                      : `Run Full Multilingual Dubbing to ${targetDubbingLang}`}
                  </button>

                  {/* Dubbing Output Card */}
                  {dubbingResult && (
                    <div className="mt-3 p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-400">
                          Dubbed Audio Track Generated ({dubbingResult.targetLang})
                        </span>
                        <span className="text-slate-400 font-mono text-[10px]">
                          {dubbingResult.syncScore}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-slate-200 whitespace-pre-line bg-black/40 p-3 rounded-lg border border-white/5">
                        {dubbingResult.translatedScript}
                      </p>
                      <div className="flex items-center gap-2 pt-1 text-xs">
                        <button
                          onClick={() => copyToClipboard(dubbingResult.translatedScript, 'dub')}
                          className="px-3 py-1 rounded bg-white/10 hover:bg-white/15 text-slate-200 text-xs"
                        >
                          Copy Translated Script
                        </button>
                        <span className="text-emerald-400 font-mono text-[11px]">
                          ✓ Added to Timeline Track A3 (Alternate Language)
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 6: LIVE STUDIO & LIVE STUDIO ONAIR                      */}
        {/* ============================================================== */}
        {activeTab === 'live' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 text-rose-500 text-xs font-mono uppercase tracking-wider font-bold">
                    <Radio className="w-4 h-4 animate-pulse" />
                    Live Studio OnAir • The Control Room, in your Browser
                  </div>
                  <h2 className="text-2xl font-bold text-white mt-1">
                    Your always-on news channel, without a broadcast truck.
                  </h2>
                  <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                    Composites multiple live sources in browser. Guests join via link with zero installs. Video switcher, teleprompter, master recording, and automated playout.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsRecordingMaster(!isRecordingMaster)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                      isRecordingMaster
                        ? 'bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-900/50'
                        : 'bg-white/10 hover:bg-white/15 text-white'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isRecordingMaster ? 'bg-white' : 'bg-rose-500'
                      }`}
                    />
                    {isRecordingMaster
                      ? `RECORDING ALL (${recordingSeconds}s)`
                      : 'Record All Feeds'}
                  </button>
                </div>
              </div>
            </div>

            {/* Video Switcher Grid & Teleprompter */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Program Output Video */}
              <div className="lg:col-span-2 bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-white font-bold flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                    LIVE MASTER SWITCHER OUTPUT
                  </span>
                  <span className="text-slate-400">
                    ACTIVE FEED: <span className="text-rose-400 uppercase font-bold">{activeVideoFeed}</span>
                  </span>
                </div>

                {/* Main Screen Preview */}
                <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-white/10 shadow-2xl flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 to-indigo-950/50" />

                  {/* Video content simulation based on active feed */}
                  <div className="relative z-10 text-center">
                    {activeVideoFeed === 'cam1' && (
                      <div className="space-y-2">
                        <div className="text-5xl">🎙️</div>
                        <div className="font-bold text-white text-base">MAIN ANCHOR • CAM 1</div>
                        <div className="text-xs text-rose-400 font-mono">1080p50 • SDI-1</div>
                      </div>
                    )}
                    {activeVideoFeed === 'cam2' && (
                      <div className="space-y-2">
                        <div className="text-5xl">📹</div>
                        <div className="font-bold text-white text-base">STUDIO WIDE • CAM 2</div>
                        <div className="text-xs text-rose-400 font-mono">1080p50 • SDI-2</div>
                      </div>
                    )}
                    {activeVideoFeed === 'guest' && (
                      <div className="space-y-2">
                        <div className="text-5xl">💻</div>
                        <div className="font-bold text-white text-base">GENEVA DESK • SARAH CHEN</div>
                        <div className="text-xs text-emerald-400 font-mono">WebRTC Guest Link • Low Latency</div>
                      </div>
                    )}
                    {activeVideoFeed === 'vt' && (
                      <div className="space-y-2">
                        <div className="text-5xl">🎞️</div>
                        <div className="font-bold text-white text-base">VT B-ROLL • PALAIS DES NATIONS</div>
                        <div className="text-xs text-amber-400 font-mono">ProRes Tape 02 • Playing</div>
                      </div>
                    )}
                    {activeVideoFeed === 'graphics' && (
                      <div className="space-y-2">
                        <div className="text-5xl">📊</div>
                        <div className="font-bold text-white text-base">FULL-SCREEN GRAPHIC INFOGRAPHIC</div>
                        <div className="text-xs text-purple-400 font-mono">Key Provisions 2026</div>
                      </div>
                    )}
                  </div>

                  {/* Ticker & Lower Third on screen */}
                  <div className="absolute bottom-4 left-4 right-4 z-20">
                    <div className="bg-black/80 border-l-4 border-rose-600 px-4 py-2 rounded-r flex items-center justify-between text-xs">
                      <div>
                        <div className="text-rose-400 font-mono font-bold text-[10px]">
                          ON-AIR TICKER
                        </div>
                        <div className="text-white font-semibold">
                          {activeLowerThird.title}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        LIVE
                      </span>
                    </div>
                  </div>
                </div>

                {/* 5-Source Camera Switcher Buttons */}
                <div className="grid grid-cols-5 gap-2 pt-2">
                  {[
                    { id: 'cam1', label: 'CAM 1', sub: 'Anchor' },
                    { id: 'cam2', label: 'CAM 2', sub: 'Wide' },
                    { id: 'guest', label: 'GUEST', sub: 'Remote' },
                    { id: 'vt', label: 'VT CLIP', sub: 'B-Roll' },
                    { id: 'graphics', label: 'GFX', sub: 'Chart' },
                  ].map((btn) => (
                    <button
                      key={btn.id}
                      onClick={() => setActiveVideoFeed(btn.id as any)}
                      className={`p-2.5 rounded-xl text-center border transition-all ${
                        activeVideoFeed === btn.id
                          ? 'bg-rose-600 border-rose-500 text-white font-bold shadow-lg shadow-rose-900/40 ring-2 ring-white/30'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <div className="font-mono text-xs">{btn.label}</div>
                      <div className="text-[10px] opacity-75">{btn.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Built-in Broadcast Teleprompter */}
              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-rose-400 font-mono text-xs font-bold">
                      <Tv className="w-4 h-4" />
                      BROADCAST TELEPROMPTER
                    </div>
                    <span className="text-slate-400 font-mono text-[11px]">
                      {teleprompterSpeed} WPM
                    </span>
                  </div>

                  {/* Teleprompter Display Box */}
                  <div className="mt-3 h-64 bg-black rounded-xl p-4 overflow-hidden relative border border-white/15">
                    {/* Eyeline guide */}
                    <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-rose-500/40 z-10 pointer-events-none" />

                    <div
                      style={{
                        transform: `translateY(-${teleprompterOffset}px)`,
                        transition: 'transform 0.05s linear',
                      }}
                      className="text-white font-mono text-sm leading-relaxed whitespace-pre-line text-center select-none"
                    >
                      {flowXScript}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                    <span>SPEED:</span>
                    <input
                      type="range"
                      min="80"
                      max="220"
                      value={teleprompterSpeed}
                      onChange={(e) => setTeleprompterSpeed(parseInt(e.target.value))}
                      className="w-32 accent-rose-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setTeleprompterPlaying(!teleprompterPlaying)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow ${
                        teleprompterPlaying
                          ? 'bg-amber-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {teleprompterPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {teleprompterPlaying ? 'Pause Scroll' : 'Start Prompter'}
                    </button>
                    <button
                      onClick={() => setTeleprompterOffset(0)}
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 text-xs"
                      title="Reset Prompter"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 7: LIVE HIGHLIGHTS & INSTANT SHORTS (Reels & TikTok)    */}
        {/* ============================================================== */}
        {activeTab === 'highlights' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-mono uppercase tracking-wider">
                <FastForward className="w-4 h-4" />
                Live Highlights & Instant Publishing • Video-to-Shorts & Reels
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Clip the moment that matters from a live stream and publish it straight away.
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                Automatically isolates viral hooks, converts 16:9 broadcast feeds into 9:16 vertical video with face-centering, and generates dynamic animated subtitles ready for social feeds.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {highlightClips.map((clip) => (
                <div
                  key={clip.id}
                  className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Simulated 9:16 vertical preview */}
                    <div className="relative aspect-[9/16] max-h-72 w-full mx-auto bg-black rounded-xl overflow-hidden border border-white/10 flex items-center justify-center">
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-rose-950/30 to-black/80" />
                      <div className="text-4xl z-10">📱</div>
                      
                      {/* Burned-in caption simulation */}
                      <div className="absolute bottom-4 left-3 right-3 z-20 text-center bg-black/60 p-2 rounded backdrop-blur">
                        <span className="text-[11px] font-extrabold text-amber-300 uppercase leading-tight block">
                          "{clip.hookText}"
                        </span>
                      </div>

                      <div className="absolute top-2 right-2 bg-rose-600 text-white font-mono text-[10px] px-2 py-0.5 rounded font-bold">
                        {clip.duration}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs font-mono mb-1">
                        <span className="text-emerald-400 font-bold">
                          VIRAL SCORE: {clip.viralScore}%
                        </span>
                        <span className="text-slate-400">{clip.aspectRatio}</span>
                      </div>
                      <h4 className="font-semibold text-white text-sm line-clamp-2">
                        {clip.title}
                      </h4>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5 space-y-2">
                    <button
                      onClick={() => {
                        setActiveTab('publishing');
                        setActiveStage('publish');
                      }}
                      className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Publish to Shorts & Reels
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 8: DRAFT PACKAGES & EDITORIAL APPROVALS                 */}
        {/* ============================================================== */}
        {activeTab === 'approvals' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-mono uppercase tracking-wider">
                <Shield className="w-4 h-4" />
                Draft Packages & Editorial Approvals • Multi-Tier Governance
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Every story moves through clear stages: Review, Approve, Certify.
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                Each stage has an owner and a visible status. Editors write and edit, editorial teams coordinate discovery, and executives certify compliance before anything goes live.
              </p>
            </div>

            {/* Active Draft Package Review Card */}
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                    <span>PACKAGE ID: {activePackage.id}</span>
                    <span>•</span>
                    <span className="text-amber-400 font-bold">{activePackage.status}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1">
                    {activePackage.title}
                  </h3>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Assigned: {activePackage.assignedEditor} • Created: {activePackage.createdAt}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      setActivePackage((prev) => ({
                        ...prev,
                        status: 'APPROVED',
                        stage: 'approve',
                      }));
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Editor Sign-Off (Approve)
                  </button>

                  <button
                    onClick={() => {
                      setActivePackage((prev) => ({
                        ...prev,
                        status: 'CERTIFIED',
                        complianceCleared: true,
                        legalSignOff: 'Executive Board Certified (#EXP-2026-9)',
                      }));
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow"
                  >
                    <Shield className="w-4 h-4" />
                    Legal & Compliance Certify
                  </button>
                </div>
              </div>

              {/* 4-Step Governance Audit Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div className="text-xs font-mono text-slate-400">1. DRAFT PACKAGE</div>
                  <div className="text-sm font-bold text-white">Story, media & copy ready</div>
                  <div className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                    <Check className="w-3.5 h-3.5" />
                    Prepared by Desk
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div className="text-xs font-mono text-slate-400">2. FACT-CHECKING</div>
                  <div className="text-sm font-bold text-white">Wire source verification</div>
                  <div className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                    <Check className="w-3.5 h-3.5" />
                    Score: {activePackage.factCheckScore}%
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div className="text-xs font-mono text-slate-400">3. EDITORIAL APPROVAL</div>
                  <div className="text-sm font-bold text-white">Managing Editor Check</div>
                  <div className="text-xs text-amber-400 flex items-center gap-1 font-mono">
                    {activePackage.status === 'APPROVED' || activePackage.status === 'CERTIFIED'
                      ? '✓ Signed Off'
                      : 'Pending Senior Check'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div className="text-xs font-mono text-slate-400">4. COMPLIANCE & LEGAL</div>
                  <div className="text-sm font-bold text-white">Rights & Defamation clearance</div>
                  <div className="text-xs text-indigo-400 flex items-center gap-1 font-mono">
                    {activePackage.legalSignOff ? '✓ Certified' : 'In Review'}
                  </div>
                </div>
              </div>

              {/* Ready to Schedule / Publish Action */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-rose-950/30 border border-rose-500/30">
                <div className="flex items-center gap-3">
                  <Radio className="w-5 h-5 text-rose-400 animate-pulse" />
                  <div>
                    <div className="font-bold text-white text-sm">Package Ready for Playout & Publishing</div>
                    <div className="text-xs text-slate-400">
                      Approved for 4 destination channels with certified C2PA cryptographic provenance.
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setActiveTab('publishing');
                    setActiveStage('schedule');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-rose-900/40"
                >
                  Proceed to Multi-Platform Publishing →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 9: PUBLISHING & SCHEDULING                              */}
        {/* ============================================================== */}
        {activeTab === 'publishing' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-mono uppercase tracking-wider">
                <Send className="w-4 h-4" />
                Publishing & Scheduling • Multi-Platform Distribution Matrix
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Out to every platform with per-platform versions and schedules.
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                Deliver broadcast signals to linear TV, web CMS, and social channels simultaneously with platform-tailored aspect ratios, captions, and scheduling slots.
              </p>
            </div>

            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                <Globe className="w-4 h-4 text-rose-400" />
                Configured Output Destinations
              </h3>

              <div className="space-y-3">
                {[
                  {
                    name: 'TrueArtAvatar TV (Linear OnAir Stream)',
                    format: '1080p50 Broadcast SRT / HLS',
                    status: 'Active Playout',
                    sched: 'Immediate Live Broadcast',
                    icon: '📡',
                  },
                  {
                    name: 'TrueArtAvatar VidChannel Special Report (Live / VOD)',
                    format: '4K UltraHD / Rec.709 with Chapters',
                    status: 'Ready to Stream',
                    sched: 'Tonight, 19:00 CET',
                    icon: '▶️',
                  },
                  {
                    name: 'TrueArtAvatar SocialFeed Breaking Desk',
                    format: 'Video Thread + Fast Native Video',
                    status: 'Ready to Post',
                    sched: 'Instant Dispatch',
                    icon: '📰',
                  },
                  {
                    name: 'TrueArtAvatar Vertical Shorts & Reels',
                    format: '9:16 Vertical Video + Burned-in Captions',
                    status: 'Optimized',
                    sched: 'Scheduled (Prime 20:00)',
                    icon: '📱',
                  },
                  {
                    name: 'Web CMS & Syndication Wire',
                    format: 'Article + Embedded Master Video',
                    status: 'Queued',
                    sched: 'Published to wire',
                    icon: '📰',
                  },
                ].map((dest, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{dest.icon}</span>
                      <div>
                        <div className="font-bold text-white text-sm">{dest.name}</div>
                        <div className="text-xs text-slate-400 font-mono">
                          {dest.format} • Timing: {dest.sched}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono text-xs font-semibold">
                        {dest.status}
                      </span>
                      <button
                        onClick={() => {
                          setStatusMessage(`Publish command dispatched to ${dest.name}.`);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs flex items-center gap-1 shadow"
                      >
                        Publish Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 10: CONTENT LIBRARY (MAM) & SPEAKER DIARIZATION          */}
        {/* ============================================================== */}
        {activeTab === 'library' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-mono uppercase tracking-wider">
                <Folder className="w-4 h-4" />
                Content Library (MAM) • Everything you made, in one place
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Centralized media asset management with speaker diarization & exports.
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                Recordings appear in the Content Library with thumbnails, spoken word search, speaker diarization, expiry tracking, and broadcast ProRes / Web export presets.
              </p>
            </div>

            {/* Asset Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  id: 'REC-0881-A',
                  title: 'Geneva Accord Full Plenary Session',
                  type: 'Broadcast Master ProRes',
                  duration: '01:42:10',
                  speakers: '2 Speakers Diarized',
                  expires: 'In 30 days',
                  size: '48.2 GB',
                },
                {
                  id: 'REC-0881-B',
                  title: 'Sarah Chen Live Correspondent Hand-off',
                  type: 'Isolated Guest Feed',
                  duration: '00:14:22',
                  speakers: 'Single Speaker (Chen)',
                  expires: 'In 30 days',
                  size: '4.8 GB',
                },
                {
                  id: 'REC-0881-C',
                  title: 'FlowX 60-Second Social Reel (9:16)',
                  type: 'Vertical Cut with Subtitles',
                  duration: '00:00:58',
                  speakers: 'Voiceover + B-Roll',
                  expires: 'Archived Permanently',
                  size: '142 MB',
                },
              ].map((asset) => (
                <div
                  key={asset.id}
                  className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="aspect-video bg-black/80 rounded-xl flex items-center justify-center text-4xl border border-white/10">
                      🎬
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>{asset.id}</span>
                        <span>{asset.duration}</span>
                      </div>
                      <h4 className="font-bold text-white text-sm mt-1">{asset.title}</h4>
                      <div className="text-xs text-rose-400 font-mono mt-1">
                        {asset.type} • {asset.size}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {asset.speakers} • {asset.expires}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5 flex items-center gap-2">
                    <button
                      onClick={() => setStatusMessage(`Master asset ${asset.id} (${asset.type}) queued for download.`)}
                      className="flex-1 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Master
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('editing');
                        setActiveStage('edit');
                      }}
                      className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white"
                      title="Load into Editing Timeline"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODULE 11: COMPETITIVE ANALYSIS & SHOW MONETIZATION            */}
        {/* ============================================================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-mono uppercase tracking-wider">
                <BarChart3 className="w-4 h-4" />
                Competitive Analysis & Content Monetization
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Benchmark coverage against rival channels and follow revenue.
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                Follow sponsorship, programmatic CPM yield, viewer retention curves, and breaking speed advantages across broadcast and social distributions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-3">
                <div className="text-xs font-mono text-slate-400">TOTAL LIVE AUDIENCE REACH</div>
                <div className="text-3xl font-bold text-white">1,482,900</div>
                <div className="text-xs text-emerald-400 font-mono">
                  +34.2% higher than network average
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-rose-600 w-3/4 rounded-full" />
                </div>
              </div>

              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-3">
                <div className="text-xs font-mono text-slate-400">PROGRAMMATIC & SPONSOR CPM</div>
                <div className="text-3xl font-bold text-white">$24.80</div>
                <div className="text-xs text-emerald-400 font-mono">
                  Tier-1 Financial & Tech advertiser demand
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-emerald-500 w-4/5 rounded-full" />
                </div>
              </div>

              <div className="bg-[#120B1E] border border-white/10 rounded-2xl p-5 space-y-3">
                <div className="text-xs font-mono text-slate-400">SPEED BENCHMARK VS RIVALS</div>
                <div className="text-3xl font-bold text-rose-400">+8 min 30s</div>
                <div className="text-xs text-slate-400 font-mono">
                  Fastest to publish verified package
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-rose-500 w-full rounded-full" />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* --- MASTER FOOTER (TrueArtAvatar Identity) --- */}
      <footer className="bg-[#0B0712] border-t border-white/10 px-4 py-4 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-white font-serif">TrueArtAvatar MediaOps</span>
            <span>•</span>
            <span>The Complete Media Operations Platform</span>
            <span>•</span>
            <span className="font-mono text-slate-400">TrueArtAvatar Broadcast Engine</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Show Radar</span>
            <span>FlowX</span>
            <span>Live Studio OnAir</span>
            <span>Content Library</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
