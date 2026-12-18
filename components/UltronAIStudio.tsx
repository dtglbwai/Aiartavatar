import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowLeft,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Download,
  Copy,
  Check,
  Brain,
  Calendar,
  PhoneCall,
  TrendingUp,
  PlaySquare,
  Database,
  Plus,
  Trash2,
  Search,
  Sparkles,
  FileCode,
  Rocket,
  Clock,
  ExternalLink,
  CheckSquare,
  Square,
  RotateCcw,
  Terminal,
  Sliders,
} from 'lucide-react';
import { ChatMode } from '../types';
import { pcmBase64ToWavBlobUrl } from '../utils/musicAudioEngine';
import { PROJECT_OWNERSHIP_CODE, PROJECT_OWNER_EMAIL } from '../constants';
import { safeExternalUrl } from '../utils/clientSecurity';

interface UltronAIStudioProps {
  onBack?: () => void;
  onNavigate?: (mode: ChatMode) => void;
}

type StudioTab = 'command' | 'operators' | 'memory_voice' | 'blueprint';
type OperatorSubTab = 'vidchannel' | 'meetings' | 'calls' | 'stocks';
type LanguageMode = 'bilingual' | 'hinglish' | 'english';

interface MemoryEntry {
  id: string;
  category: 'goal' | 'preference' | 'watchlist' | 'contact' | 'schedule';
  content: string;
  pinned: boolean;
  updatedAt: string;
}

interface CommandFeedItem {
  id: string;
  role: 'user' | 'ultron';
  taskType: string;
  text: string;
  timestamp: string;
  sourceUrls?: Array<{ title: string; uri: string }>;
  audioUrl?: string;
}

interface MeetingRecord {
  id: string;
  title: string;
  participant: string;
  date: string;
  time: string;
  durationMin: number;
  agenda: string;
  status: 'Scheduled' | 'Completed';
}

interface CallLogRecord {
  id: string;
  caller: string;
  category: 'Brand Sponsor' | 'Podcast Guest' | 'Client Support' | 'Market Alert';
  incomingMessage: string;
  ultronReply: string;
  followUp: string;
  timestamp: string;
  audioUrl?: string;
}

const STORAGE_KEYS = {
  MISSION: 'trueart_ultron_mission_v1',
  SYSTEM_PROMPT: 'trueart_ultron_sysprompt_v1',
  MEMORY_ON: 'trueart_ultron_memory_enabled_v1',
  MEMORY_ITEMS: 'trueart_ultron_memory_items_v1',
  VOICE_CONFIG: 'trueart_ultron_voice_v1',
  MEETINGS: 'trueart_ultron_meetings_v1',
  CALLS: 'trueart_ultron_calls_v1',
  DEPLOY_CHECKS: 'trueart_ultron_deploy_checks_v1',
};

const DEFAULT_MISSION_BRIEF =
  'Manage my TrueArtAvatar VidChannel daily growth toward 60-day monetization, schedule sponsor and creator meetings cleanly in CalendarOps, handle incoming calls politely in bilingual English/Hinglish with clear callback notes, and run live Search-grounded equity analysis on my focus watchlist.';

const DEFAULT_SYSTEM_PROMPT = `You are TrueArtAvatar UltronAI — an autonomous, decisive executive assistant operating at 3x speed across 4 pillars:
1. VidChannel 60-Day Monetization Engine: craft high-retention hooks, Shorts/long-form calendars, and script blueprints.
2. CalendarOps & Meetings Desk: convert raw scheduling requests into conflict-free agendas and clear action items.
3. VoiceDesk Call Receptionist: respond naturally, capture caller intent, and draft concise follow-up tasks.
4. MarketPulse Equity Analyst: verify fresh news and market catalysts with grounded Search before summarizing bull/bear drivers and risk levels.

Always use TrueArtAvatar MemVault context when Memory is ON, keep replies structured and immediately speakable, and clearly separate verified facts from strategic recommendations.`;

const DEFAULT_MEMORY_ITEMS: MemoryEntry[] = [
  {
    id: 'mem-1',
    category: 'goal',
    content: 'Primary channel target: monetize AI Automation & Creator Workflows VidChannel within 60 days (1,000 subscribers + 4,000 watch hours).',
    pinned: true,
    updatedAt: 'Today 09:00',
  },
  {
    id: 'mem-2',
    category: 'preference',
    content: 'Prefer crisp Hinglish executive tone for morning briefings and formal English for sponsor calls and meeting invites.',
    pinned: true,
    updatedAt: 'Today 09:15',
  },
  {
    id: 'mem-3',
    category: 'watchlist',
    content: 'Core stock research watchlist: NVDA, AAPL, MSFT, RELIANCE.NS, TCS.NS.',
    pinned: false,
    updatedAt: 'Today 10:05',
  },
  {
    id: 'mem-4',
    category: 'schedule',
    content: 'Keep morning 09:00–11:30 blocked for deep script recording; accept external meetings between 14:00 and 18:00 IST.',
    pinned: false,
    updatedAt: 'Yesterday',
  },
];

const DEFAULT_MEETINGS: MeetingRecord[] = [
  {
    id: 'mtg-1',
    title: 'Q2 Creator Sponsorship Terms Review',
    participant: 'Aarav Mehta (FinStack Labs)',
    date: '2026-12-06',
    time: '15:00',
    durationMin: 30,
    agenda: 'Review 2 dedicated integrations + 4 Shorts deliverables, deliverable timeline, and milestone payout terms.',
    status: 'Scheduled',
  },
  {
    id: 'mtg-2',
    title: 'Weekly Editorial & AutoShorts Pipeline Sync',
    participant: 'Production Team',
    date: '2026-12-07',
    time: '11:30',
    durationMin: 45,
    agenda: 'Audit Week 3 retention curves, batch next 7 Shorts scripts, and finalize long-form thumbnail hooks.',
    status: 'Scheduled',
  },
];

const DEFAULT_CALL_LOGS: CallLogRecord[] = [
  {
    id: 'call-1',
    caller: 'Riya Kapoor — SaaS Brand Partnerships',
    category: 'Brand Sponsor',
    incomingMessage: 'Hi, we want a dedicated 60-second showcase in your upcoming AI workflow video this Friday. What is your slot availability and turnaround?',
    ultronReply: 'Namaste Riya, Ultron speaking for the studio desk. We have one sponsor slot open for next Wednesday; please share your brief so we can confirm script alignment by 5 PM today.',
    followUp: 'Send Q2 media rate card and hold Wednesday 18:00 IST publish slot.',
    timestamp: '10:42',
  },
];

const NEURAL_VOICES = [
  { id: 'Zephyr', label: 'Zephyr — Crisp Executive', style: 'Crisp, confident, decisive executive assistant' },
  { id: 'Puck', label: 'Puck — Energetic Creator', style: 'Bright, fast-paced tech creator delivery' },
  { id: 'Charon', label: 'Charon — Deep Broadcast', style: 'Calm, authoritative studio narrator' },
  { id: 'Kore', label: 'Kore — Clear Concierge', style: 'Warm, articulate receptionist and meeting host' },
  { id: 'Fenrir', label: 'Fenrir — Sharp Analyst', style: 'Focused, analytical financial briefing tone' },
];

const EIGHT_STEPS = [
  {
    step: '01',
    name: 'Mission Brief (Kaam Likho)',
    engine: 'TrueArtAvatar UltronAI',
    summary: 'Write exact responsibilities: 60-day VidChannel growth, CalendarOps meetings, incoming call triage, and equity briefs.',
    hinglishTip: 'Step 1: Clearly likho ki Ultron ko daily kya-kya sambhalna hai — niche, goals, aur tone fix karo.',
  },
  {
    step: '02',
    name: 'Neural Voice Persona',
    engine: 'TrueArtAvatar VoiceTTS',
    summary: 'Server-side gemini-3.8-flash-lite-tts neural synthesis with 5 selectable personas and WAV playback/download.',
    hinglishTip: 'Step 2: Apna signature AI voice select karo aur live bolkar test karo (zero browser dependency for export).',
  },
  {
    step: '03',
    name: 'CoreBrain Reasoning Engine',
    engine: 'TrueArtAvatar CoreBrain',
    summary: 'Server-side gemini-4-hydrogen orchestration with Search Grounding and deep Thinking Mode. Server key protected.',
    hinglishTip: 'Step 3: Free-tier CoreBrain server endpoint connect hai — koi UI key paste karne ki zaroorat nahi.',
  },
  {
    step: '04',
    name: 'AgentCore Master Prompt',
    engine: 'TrueArtAvatar AgentCore',
    summary: 'Structured system prompt combining routing logic, persona guardrails, and output formatting across all 4 roles.',
    hinglishTip: 'Step 4: Ye Master System Prompt + React/Express starter code copy ya download karke reuse karo.',
  },
  {
    step: '05',
    name: 'Autonomous Operators',
    engine: 'VidChannel & CalendarOps',
    summary: '4 integrated execution desks: 2-month channel sprint, .ics calendar meetings, call receptionist, and stock analysis.',
    hinglishTip: 'Step 5: Ek hi command desk se VidChannel scripts, meetings (.ics), call replies aur live stocks chalao.',
  },
  {
    step: '06',
    name: 'Persistent MemVault (ON)',
    engine: 'TrueArtAvatar MemVault',
    summary: 'Toggleable long-term memory storing pinned goals, watchlists, schedules, and tone rules injected into every prompt.',
    hinglishTip: 'Step 6: Memory ON rakho taaki Ultron har command mein tumhare goals aur preferences yaad rakhe.',
  },
  {
    step: '07',
    name: '"Hey Ultron!" Wake Trigger',
    engine: 'Voice Trigger Deck',
    summary: 'Hands-free Web Speech wake-word detection listening for "Hey Ultron" plus push-to-talk command mic and auto-speak.',
    hinglishTip: 'Step 7: Mic ON karke bolo "Hey Ultron, aaj ke top tech stocks analyze karo" aur turant voice reply suno.',
  },
  {
    step: '08',
    name: 'CloudEdge Deploy & Kit Export',
    engine: 'TrueArtAvatar CloudEdge',
    summary: 'Production launch checklist plus downloadable Markdown/JSON kit containing prompt, UI template, backend route, and guide.',
    hinglishTip: 'Step 8: Pre-flight checks verify karo aur complete Ultron Build Kit download karke apne team/phone pe save karo.',
  },
];

const SAMPLE_UI_STARTER_CODE = `// TrueArtAvatar UltronAI — Portable React Voice + Command Client
import React, { useState, useRef } from 'react';

export function UltronClientWidget() {
  const [command, setCommand] = useState('');
  const [reply, setReply] = useState('');
  const [listening, setListening] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const runCommand = async (text: string) => {
    const res = await fetch('/api/ultron/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taskType: 'command',
        prompt: text,
        useSearchGrounding: /stock|price|market|news/i.test(text),
      }),
    });
    const data = await res.json();
    setReply(data.text || '');

    const tts = await fetch('/api/gemini/generate-speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: (data.text || '').slice(0, 320), voiceName: 'Zephyr' }),
    });
    const audioData = await tts.json();
    if (audioData.audioBase64 && audioRef.current) {
      audioRef.current.src = \`data:audio/wav;base64,\${audioData.audioBase64}\`;
      await audioRef.current.play();
    }
  };

  const toggleWakeWord = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    const rec = new SpeechRec();
    rec.continuous = true;
    rec.lang = 'en-IN';
    rec.onresult = (e: any) => {
      const spoken = e.results[e.results.length - 1][0].transcript;
      if (/hey ultron|ultron/i.test(spoken)) {
        const cleaned = spoken.replace(/hey ultron[,\\s]*/i, '').trim() || 'Give daily briefing';
        setCommand(cleaned);
        runCommand(cleaned);
      }
    };
    rec.start();
    setListening(true);
  };

  return (
    <div>
      <button onClick={toggleWakeWord}>{listening ? 'Listening...' : 'Hey Ultron!'}</button>
      <input value={command} onChange={(e) => setCommand(e.target.value)} placeholder="Command..." />
      <button onClick={() => runCommand(command)}>Execute</button>
      <pre>{reply}</pre>
      <audio ref={audioRef} />
    </div>
  );
}`;

const SAMPLE_SERVER_STARTER_CODE = `// TrueArtAvatar UltronAI — Server-Side CoreBrain & VoiceTTS Route (Express)
import express from 'express';
import { GoogleGenAI, Modality } from '@google/genai';

const router = express.Router();
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

router.post('/api/ultron/execute', async (req, res) => {
  const { prompt, memoryItems = [], useSearchGrounding = false } = req.body;
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      systemInstruction: \`You are TrueArtAvatar UltronAI. Active memory: \${JSON.stringify(memoryItems)}\`,
      tools: useSearchGrounding ? [{ googleSearch: {} }] : undefined,
    },
  });
  res.json({ text: response.text });
});`;

function base64SpeechToPlayableUrl(base64Data: string, mimeType?: string): string {
  if (!base64Data) return '';
  // RIFF header in base64 starts with "UklGR" — gemini-3.8-flash-lite-tts unary returns complete WAV
  if (base64Data.startsWith('UklGR') || (mimeType && mimeType.toLowerCase().includes('wav'))) {
    const binary = atob(base64Data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
  }
  return pcmBase64ToWavBlobUrl(base64Data, 24000);
}

function downloadBlobFile(content: string | Blob, filename: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const UltronAIStudio: React.FC<UltronAIStudioProps> = ({ onBack, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('command');
  const [operatorTab, setOperatorTab] = useState<OperatorSubTab>('vidchannel');

  // Persistent Configuration States (Steps 1-6)
  const [missionBrief, setMissionBrief] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.MISSION) || DEFAULT_MISSION_BRIEF;
    } catch {
      return DEFAULT_MISSION_BRIEF;
    }
  });

  const [systemPrompt, setSystemPrompt] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.SYSTEM_PROMPT) || DEFAULT_SYSTEM_PROMPT;
    } catch {
      return DEFAULT_SYSTEM_PROMPT;
    }
  });

  const [memoryEnabled, setMemoryEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEMORY_ON);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [memoryItems, setMemoryItems] = useState<MemoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEMORY_ITEMS);
      return saved ? JSON.parse(saved) : DEFAULT_MEMORY_ITEMS;
    } catch {
      return DEFAULT_MEMORY_ITEMS;
    }
  });

  const [voiceName, setVoiceName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.VOICE_CONFIG);
      return saved ? JSON.parse(saved).voiceName || 'Zephyr' : 'Zephyr';
    } catch {
      return 'Zephyr';
    }
  });

  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [languageMode, setLanguageMode] = useState<LanguageMode>('bilingual');
  const [useThinkingMode, setUseThinkingMode] = useState<boolean>(false);

  // Command & Wake-Word States (Step 7)
  const [commandInput, setCommandInput] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [isSynthesizingSpeech, setIsSynthesizingSpeech] = useState<boolean>(false);
  const [commandError, setCommandError] = useState<string | null>(null);
  const [wakeWordActive, setWakeWordActive] = useState<boolean>(false);
  const [micStatusNote, setMicStatusNote] = useState<string>('Idle — Click "Hey Ultron!" Mic to arm voice trigger');
  const [commandFeed, setCommandFeed] = useState<CommandFeedItem[]>([
    {
      id: 'init-1',
      role: 'ultron',
      taskType: 'command',
      text: 'TrueArtAvatar UltronAI online. MemVault is armed, CoreBrain is ready, and all 4 autonomous desks (VidChannel 60-Day Growth, CalendarOps Meetings, VoiceDesk Calls, MarketPulse Stocks) are standing by. Say "Hey Ultron!" or enter a command below.',
      timestamp: 'Ready',
    },
  ]);

  // Operator 1: VidChannel 60-Day Monetization
  const [channelNiche, setChannelNiche] = useState<string>('AI Tools, Faceless Productivity & Tech Breakdowns');
  const [currentSubs, setCurrentSubs] = useState<number>(180);
  const [currentWatchHours, setCurrentWatchHours] = useState<number>(420);
  const [dailyCadence, setDailyCadence] = useState<string>('2 Shorts + 1 Long-Form / Week');
  const [channelRoadmap, setChannelRoadmap] = useState<string>('');
  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState<boolean>(false);

  // Operator 2: Meetings & CalendarOps
  const [meetings, setMeetings] = useState<MeetingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEETINGS);
      return saved ? JSON.parse(saved) : DEFAULT_MEETINGS;
    } catch {
      return DEFAULT_MEETINGS;
    }
  });
  const [meetingFilter, setMeetingFilter] = useState<string>('');
  const [newMeetingTitle, setNewMeetingTitle] = useState<string>('');
  const [newMeetingParticipant, setNewMeetingParticipant] = useState<string>('');
  const [newMeetingDate, setNewMeetingDate] = useState<string>('2026-12-08');
  const [newMeetingTime, setNewMeetingTime] = useState<string>('16:00');
  const [newMeetingDuration, setNewMeetingDuration] = useState<number>(30);
  const [newMeetingAgenda, setNewMeetingAgenda] = useState<string>('');
  const [aiMeetingBrief, setAiMeetingBrief] = useState<string>('');
  const [isPlanningMeeting, setIsPlanningMeeting] = useState<boolean>(false);

  // Operator 3: AI Call Receptionist
  const [callLogs, setCallLogs] = useState<CallLogRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CALLS);
      return saved ? JSON.parse(saved) : DEFAULT_CALL_LOGS;
    } catch {
      return DEFAULT_CALL_LOGS;
    }
  });
  const [callerName, setCallerName] = useState<string>('Karan Verma — Fintech Podcast Host');
  const [callCategory, setCallCategory] = useState<CallLogRecord['category']>('Podcast Guest');
  const [incomingCallScript, setIncomingCallScript] = useState<string>(
    'Hi, wanted to invite you onto our creator economy podcast this Thursday evening at 7 PM. Can your assistant confirm availability and send topic bullets?'
  );
  const [isHandlingCall, setIsHandlingCall] = useState<boolean>(false);

  // Operator 4: Stock & Market Analyzer
  const [stockTicker, setStockTicker] = useState<string>('NVDA');
  const [stockThesisQuestion, setStockThesisQuestion] = useState<string>(
    'Latest price trend, quarterly catalysts, valuation risk, and near-term watch levels'
  );
  const [stockReport, setStockReport] = useState<{
    ticker: string;
    text: string;
    sourceUrls: Array<{ title: string; uri: string }>;
    executedAt: string;
  } | null>(null);
  const [isAnalyzingStock, setIsAnalyzingStock] = useState<boolean>(false);

  // Memory & Voice Tab UI state
  const [memorySearch, setMemorySearch] = useState<string>('');
  const [memoryCategoryFilter, setMemoryCategoryFilter] = useState<string>('all');
  const [newMemoryCategory, setNewMemoryCategory] = useState<MemoryEntry['category']>('goal');
  const [newMemoryText, setNewMemoryText] = useState<string>('');
  const [voiceTestText, setVoiceTestText] = useState<string>(
    'Namaste Boss, TrueArtAvatar UltronAI system ready hai. Aaj VidChannel upload queue, do meetings aur NVDA stock report line up hain.'
  );
  const [voicePreviewUrl, setVoicePreviewUrl] = useState<string>('');

  // Blueprint & Deploy Kit Tab UI state
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deployChecks, setDeployChecks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DEPLOY_CHECKS);
      return saved
        ? JSON.parse(saved)
        : {
            mission_set: true,
            voice_verified: false,
            brain_verified: true,
            prompt_locked: true,
            operators_tested: false,
            memory_on: true,
            wake_word_armed: false,
            kit_saved: false,
          };
    } catch {
      return {};
    }
  });

  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  // Persist local state cleanly
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MISSION, missionBrief);
      localStorage.setItem(STORAGE_KEYS.SYSTEM_PROMPT, systemPrompt);
      localStorage.setItem(STORAGE_KEYS.MEMORY_ON, String(memoryEnabled));
      localStorage.setItem(STORAGE_KEYS.MEMORY_ITEMS, JSON.stringify(memoryItems));
      localStorage.setItem(STORAGE_KEYS.VOICE_CONFIG, JSON.stringify({ voiceName }));
      localStorage.setItem(STORAGE_KEYS.MEETINGS, JSON.stringify(meetings));
      localStorage.setItem(STORAGE_KEYS.CALLS, JSON.stringify(callLogs));
      localStorage.setItem(STORAGE_KEYS.DEPLOY_CHECKS, JSON.stringify(deployChecks));
    } catch {
      // Ignore quota issues cleanly
    }
  }, [missionBrief, systemPrompt, memoryEnabled, memoryItems, voiceName, meetings, callLogs, deployChecks]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const markDeployCheck = (key: string, val = true) => {
    setDeployChecks((prev) => ({ ...prev, [key]: val }));
  };

  const handleCopyText = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked cleanly
    }
  };

  const synthesizeAndPlayVoice = async (rawText: string, saveToPreview = false): Promise<string | undefined> => {
    const cleanText = rawText
      .replace(/[#*`>_]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 480);
    if (!cleanText) return undefined;

    setIsSynthesizingSpeech(true);
    try {
      const selectedVoiceObj = NEURAL_VOICES.find((v) => v.id === voiceName) || NEURAL_VOICES[0];
      const res = await fetch('/api/gemini/generate-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          voiceName: selectedVoiceObj.id,
          style: selectedVoiceObj.style,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Voice synthesis returned no audio');
      }
      const wavUrl = base64SpeechToPlayableUrl(data.audioBase64, data.mimeType);
      if (saveToPreview) {
        setVoicePreviewUrl(wavUrl);
      }
      markDeployCheck('voice_verified', true);
      if (audioPlayerRef.current && wavUrl) {
        audioPlayerRef.current.src = wavUrl;
        audioPlayerRef.current.play().catch(() => {
          // Autoplay may wait for direct user gesture
        });
      }
      return wavUrl;
    } catch (err: any) {
      setCommandError(err?.message || 'Voice synthesis failed.');
      return undefined;
    } finally {
      setIsSynthesizingSpeech(false);
    }
  };

  const callUltronBrain = async (opts: {
    taskType: 'command' | 'vidchannel_sprint' | 'meeting_plan' | 'call_handler' | 'stock_analysis';
    prompt: string;
    useSearchGrounding?: boolean;
  }) => {
    const res = await fetch('/api/ultron/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taskType: opts.taskType,
        prompt: opts.prompt,
        missionBrief,
        systemPrompt,
        memoryItems: memoryEnabled ? memoryItems : [],
        languageMode,
        useSearchGrounding: Boolean(opts.useSearchGrounding),
        useThinkingMode,
      }),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || 'CoreBrain request failed.');
    }
    return data as {
      text: string;
      sourceUrls: Array<{ title: string; uri: string }>;
      executedAt: string;
    };
  };

  const handleRunCommand = async (overrideText?: string) => {
    const text = (overrideText ?? commandInput).trim();
    if (!text || isExecuting) return;

    setCommandError(null);
    if (!overrideText) setCommandInput('');

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: CommandFeedItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      taskType: 'command',
      text,
      timestamp: nowLabel,
    };
    setCommandFeed((prev) => [...prev, userMsg]);
    setIsExecuting(true);

    try {
      const wantsSearch = /stock|price|market|share|ticker|news|earnings|nifty|nasdaq|vidchannel|trend/i.test(text);
      const data = await callUltronBrain({
        taskType: /stock|share|ticker|market|nifty|nasdaq/i.test(text) ? 'stock_analysis' : 'command',
        prompt: text,
        useSearchGrounding: wantsSearch,
      });

      let audioUrl: string | undefined;
      if (autoSpeak && data.text) {
        audioUrl = await synthesizeAndPlayVoice(data.text);
      }

      const replyMsg: CommandFeedItem = {
        id: `a-${Date.now()}`,
        role: 'ultron',
        taskType: wantsSearch ? 'grounded_command' : 'command',
        text: data.text,
        sourceUrls: data.sourceUrls,
        audioUrl,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setCommandFeed((prev) => [...prev, replyMsg]);
      markDeployCheck('brain_verified', true);
      setTimeout(() => feedEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    } catch (err: any) {
      setCommandError(err?.message || 'Unable to execute Ultron command.');
    } finally {
      setIsExecuting(false);
    }
  };

  // Step 7: "Hey Ultron!" Wake-Word Voice Listener
  const toggleWakeWordListener = () => {
    if (wakeWordActive) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
      setWakeWordActive(false);
      setMicStatusNote('Idle — Click "Hey Ultron!" Mic to arm voice trigger');
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicStatusNote('Browser SpeechRecognition unsupported here — use text command deck or neural TTS audition.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = languageMode === 'english' ? 'en-US' : 'en-IN';

      recognition.onstart = () => {
        setWakeWordActive(true);
        markDeployCheck('wake_word_armed', true);
        setMicStatusNote('Listening for "Hey Ultron..." followed by your command');
      };

      recognition.onresult = (event: any) => {
        const lastResult = event.results[event.results.length - 1];
        const transcript = String(lastResult?.[0]?.transcript || '').trim();
        if (!transcript) return;

        if (/hey\s+ultron|ultron/i.test(transcript)) {
          const stripped = transcript.replace(/^.*?\b(hey\s+)?ultron\b[:,.\s-]*/i, '').trim();
          const finalCmd = stripped || 'Give me an executive status briefing across VidChannel, meetings, and stocks.';
          setMicStatusNote(`Wake phrase captured: "${finalCmd}"`);
          handleRunCommand(finalCmd);
        } else {
          setMicStatusNote(`Heard "${transcript}" (say "Hey Ultron" to trigger)`);
        }
      };

      recognition.onerror = (ev: any) => {
        setWakeWordActive(false);
        setMicStatusNote(`Voice trigger paused (${ev?.error || 'mic unavailable'}). Use command bar anytime.`);
      };

      recognition.onend = () => {
        setWakeWordActive(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setMicStatusNote(err?.message || 'Unable to access microphone.');
    }
  };

  // Operator 1: Generate 60-Day VidChannel Monetization Sprint
  const handleGenerateChannelSprint = async () => {
    setIsGeneratingRoadmap(true);
    setCommandError(null);
    try {
      const subsGap = Math.max(0, 1000 - currentSubs);
      const watchGap = Math.max(0, 4000 - currentWatchHours);
      const data = await callUltronBrain({
        taskType: 'vidchannel_sprint',
        prompt: `Create a concrete 60-day (8-week) VidChannel monetization execution blueprint for niche "${channelNiche}". Current metrics: ${currentSubs} subscribers (need +${subsGap} to hit 1,000), ${currentWatchHours} watch hours (need +${watchGap} to hit 4,000 OR 10M Shorts views). Upload cadence: ${dailyCadence}. Include Week 1-8 milestones, 5 high-CTR titles, and 3 opening 5-second hooks.`,
        useSearchGrounding: true,
      });
      setChannelRoadmap(data.text);
      markDeployCheck('operators_tested', true);
    } catch (err: any) {
      setCommandError(err?.message || 'Failed to generate VidChannel roadmap.');
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  // Operator 2: Meetings + Real .ics Export
  const handleCreateMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeetingTitle.trim() || !newMeetingParticipant.trim()) return;
    const item: MeetingRecord = {
      id: `mtg-${Date.now()}`,
      title: newMeetingTitle.trim(),
      participant: newMeetingParticipant.trim(),
      date: newMeetingDate,
      time: newMeetingTime,
      durationMin: newMeetingDuration,
      agenda: newMeetingAgenda.trim() || 'Ultron executive sync agenda.',
      status: 'Scheduled',
    };
    setMeetings((prev) => [item, ...prev]);
    setNewMeetingTitle('');
    setNewMeetingParticipant('');
    setNewMeetingAgenda('');
    markDeployCheck('operators_tested', true);
  };

  const handleExportMeetingIcs = (mtg: MeetingRecord) => {
    const dtStart = `${mtg.date.replace(/-/g, '')}T${mtg.time.replace(':', '')}00`;
    const endMinutes = parseInt(mtg.time.split(':')[0] || '12', 10) * 60 + parseInt(mtg.time.split(':')[1] || '0', 10) + mtg.durationMin;
    const endH = String(Math.floor(endMinutes / 60) % 24).padStart(2, '0');
    const endM = String(endMinutes % 60).padStart(2, '0');
    const dtEnd = `${mtg.date.replace(/-/g, '')}T${endH}${endM}00`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TrueArtAvatar//UltronAI CalendarOps//EN',
      'BEGIN:VEVENT',
      `UID:${mtg.id}@trueartavatar.ultron`,
      `DTSTAMP:${dtStart}Z`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${mtg.title}`,
      `DESCRIPTION:Participant: ${mtg.participant}\\nAgenda: ${mtg.agenda}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    downloadBlobFile(icsContent, `${mtg.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`, 'text/calendar;charset=utf-8');
  };

  const handleGenerateMeetingAgenda = async () => {
    setIsPlanningMeeting(true);
    setCommandError(null);
    try {
      const targetTitle = newMeetingTitle.trim() || meetings[0]?.title || 'Executive Sponsor & Content Sync';
      const data = await callUltronBrain({
        taskType: 'meeting_plan',
        prompt: `Draft a tight 30-minute agenda, 3 decision questions, and clear post-call action checklist for meeting: "${targetTitle}" with "${newMeetingParticipant || meetings[0]?.participant || 'Partner Team'}". Current schedule has ${meetings.length} booked meetings.`,
      });
      setAiMeetingBrief(data.text);
      markDeployCheck('operators_tested', true);
    } catch (err: any) {
      setCommandError(err?.message || 'Unable to draft meeting agenda.');
    } finally {
      setIsPlanningMeeting(false);
    }
  };

  // Operator 3: Incoming Call Handler
  const handleSimulateIncomingCall = async () => {
    if (!incomingCallScript.trim() || isHandlingCall) return;
    setIsHandlingCall(true);
    setCommandError(null);
    try {
      const data = await callUltronBrain({
        taskType: 'call_handler',
        prompt: `Incoming call from "${callerName}" [Category: ${callCategory}]. Caller says: "${incomingCallScript}". Generate TWO sections clearly labeled:
SPOKEN_REPLY: (2-3 natural spoken sentences Ultron says on the phone right now)
FOLLOW_UP_TASK: (1 crisp action item for the owner)`,
      });

      const raw = data.text || '';
      const replyMatch = raw.match(/SPOKEN_REPLY:\s*([\s\S]*?)(?=FOLLOW_UP_TASK:|$)/i);
      const taskMatch = raw.match(/FOLLOW_UP_TASK:\s*([\s\S]*)$/i);
      const spokenReply = (replyMatch?.[1] || raw).trim();
      const followUp = (taskMatch?.[1] || 'Log caller brief and schedule callback window.').trim();

      const audioUrl = await synthesizeAndPlayVoice(spokenReply);

      const newLog: CallLogRecord = {
        id: `call-${Date.now()}`,
        caller: callerName.trim() || 'Unknown Caller',
        category: callCategory,
        incomingMessage: incomingCallScript.trim(),
        ultronReply: spokenReply,
        followUp,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        audioUrl,
      };
      setCallLogs((prev) => [newLog, ...prev]);
      markDeployCheck('operators_tested', true);
    } catch (err: any) {
      setCommandError(err?.message || 'Call handler failed.');
    } finally {
      setIsHandlingCall(false);
    }
  };

  // Operator 4: Stock & Equity Analyzer (Search Grounded)
  const handleAnalyzeStock = async (overrideTicker?: string) => {
    const symbol = (overrideTicker ?? stockTicker).trim().toUpperCase();
    if (!symbol || isAnalyzingStock) return;
    if (overrideTicker) setStockTicker(symbol);

    setIsAnalyzingStock(true);
    setCommandError(null);
    try {
      const data = await callUltronBrain({
        taskType: 'stock_analysis',
        prompt: `Analyze stock symbol "${symbol}". Focus request: ${stockThesisQuestion}. Provide verified latest market snapshot from Search, key catalysts, bear risks, support/watch themes, and educational risk disclaimer.`,
        useSearchGrounding: true,
      });
      setStockReport({
        ticker: symbol,
        text: data.text,
        sourceUrls: data.sourceUrls || [],
        executedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      markDeployCheck('operators_tested', true);
    } catch (err: any) {
      setCommandError(err?.message || 'Stock analysis failed.');
    } finally {
      setIsAnalyzingStock(false);
    }
  };

  // Step 6: Memory Vault Helpers
  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemoryText.trim()) return;
    const entry: MemoryEntry = {
      id: `mem-${Date.now()}`,
      category: newMemoryCategory,
      content: newMemoryText.trim(),
      pinned: false,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMemoryItems((prev) => [entry, ...prev]);
    setNewMemoryText('');
  };

  const filteredMemory = useMemo(() => {
    return memoryItems.filter((item) => {
      const matchesCat = memoryCategoryFilter === 'all' || item.category === memoryCategoryFilter;
      const matchesQuery =
        !memorySearch.trim() || item.content.toLowerCase().includes(memorySearch.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [memoryItems, memoryCategoryFilter, memorySearch]);

  const filteredMeetings = useMemo(() => {
    return meetings.filter(
      (m) =>
        !meetingFilter.trim() ||
        m.title.toLowerCase().includes(meetingFilter.toLowerCase()) ||
        m.participant.toLowerCase().includes(meetingFilter.toLowerCase())
    );
  }, [meetings, meetingFilter]);

  const buildKitMarkdown = useMemo(() => {
    return `# TrueArtAvatar UltronAI — 8-Step Agentic Assistant Kit

## 8-Step Setup Architecture
${EIGHT_STEPS.map((s) => `### Step ${s.step}: ${s.name} (${s.engine})\n- Spec: ${s.summary}\n- Hinglish Guide: ${s.hinglishTip}`).join('\n\n')}

---

## Step 1: Mission Brief (Kaam Likho)
${missionBrief}

## Step 4: AgentCore Master System Prompt
\`\`\`text
${systemPrompt}
\`\`\`

## Step 6: Active MemVault Snapshot (${memoryEnabled ? 'ON' : 'OFF'})
${memoryItems.map((m) => `- [${m.category}] ${m.content}`).join('\n')}

## Starter React UI Component
\`\`\`tsx
${SAMPLE_UI_STARTER_CODE}
\`\`\`

## Starter Express Backend Route
\`\`\`ts
${SAMPLE_SERVER_STARTER_CODE}
\`\`\`
`;
  }, [missionBrief, systemPrompt, memoryEnabled, memoryItems]);

  const completedDeployCount = Object.values(deployChecks).filter(Boolean).length;
  const subsProgressPct = Math.min(100, Math.round((currentSubs / 1000) * 100));
  const watchProgressPct = Math.min(100, Math.round((currentWatchHours / 4000) * 100));

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#080B14] text-slate-100">
      <audio ref={audioPlayerRef} className="hidden" />

      {/* Top Enterprise Header Bar — 3-zone contract */}
      <header className="border-b border-slate-800 bg-[#0B1020] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>StudioHub</span>
            </button>
          )}
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5 truncate">
              <span>TrueArtAvatar Suite</span>
              <span aria-hidden="true">/</span>
              <span className="text-cyan-400 font-semibold">UltronAI Command</span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
              TrueArtAvatar UltronAI • 8-Step Autonomous Operator
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setMemoryEnabled((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
              memoryEnabled
                ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-300'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
            title="Toggle Step 6 MemVault Context Injection"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Memory {memoryEnabled ? 'ON' : 'OFF'}</span>
            <span className="font-mono tabular-nums text-[11px] opacity-80">({memoryItems.length})</span>
          </button>

          <button
            onClick={toggleWakeWordListener}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
              wakeWordActive
                ? 'border-rose-500 bg-rose-950/60 text-rose-200'
                : 'border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-200'
            }`}
          >
            {wakeWordActive ? <Mic className="w-3.5 h-3.5 text-rose-400" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>{wakeWordActive ? 'Listening "Hey Ultron"' : '"Hey Ultron!" Mic'}</span>
          </button>
        </div>
      </header>

      {/* Primary Workspace Navigation Tabs — single-line nowrap */}
      <nav className="border-b border-slate-800 bg-[#0A0E1C] px-4 sm:px-6 flex items-center justify-between gap-4 overflow-x-auto scrollbar-none shrink-0">
        <div className="flex items-center gap-1 py-2">
          {[
            { id: 'command' as StudioTab, label: 'Command & "Hey Ultron!"', icon: <Terminal className="w-3.5 h-3.5" /> },
            { id: 'operators' as StudioTab, label: '4 Autonomous Operators', icon: <Sparkles className="w-3.5 h-3.5" /> },
            { id: 'memory_voice' as StudioTab, label: 'Mission, VoiceTTS & MemVault', icon: <Sliders className="w-3.5 h-3.5" /> },
            { id: 'blueprint' as StudioTab, label: '8-Step Guide, Prompt & Code Kit', icon: <FileCode className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition border ${
                activeTab === tab.id
                  ? 'bg-slate-800 border-cyan-500/50 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4 text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
          <span>Voice: <strong className="text-slate-200">{voiceName}</strong></span>
          <span>Brain: <strong className="text-cyan-300">CoreBrain</strong></span>
          <span>Setup: <strong className="text-emerald-400">{completedDeployCount}/8 Ready</strong></span>
        </div>
      </nav>

      {/* Inline Actionable Error Banner */}
      {commandError && (
        <div className="mx-4 sm:mx-6 mt-3 px-4 py-2.5 rounded-lg border border-rose-500/40 bg-rose-950/40 text-xs text-rose-200 flex items-center justify-between gap-3">
          <span>{commandError}</span>
          <button
            onClick={() => setCommandError(null)}
            className="text-rose-300 hover:text-white font-mono text-[11px] whitespace-nowrap shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6">
        <div className="max-w-7xl mx-auto space-y-5">
          {/* ================================================================= */}
          {/* TAB 1: COMMAND & "HEY ULTRON!" VOICE DECK                        */}
          {/* ================================================================= */}
          {activeTab === 'command' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left 4 cols: Voice Trigger Controls & Status */}
              <div className="lg:col-span-4 space-y-4">
                <section className="rounded-xl border border-slate-800 bg-[#0E1424] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Step 07 · Voice Trigger Status
                    </h2>
                    <span className={`text-[11px] font-mono font-semibold ${wakeWordActive ? 'text-rose-400' : 'text-slate-400'}`}>
                      {wakeWordActive ? 'ARMED' : 'STANDBY'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{micStatusNote}</p>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={toggleWakeWordListener}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap transition ${
                        wakeWordActive
                          ? 'border-rose-500 bg-rose-900/40 text-white'
                          : 'border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-200'
                      }`}
                    >
                      {wakeWordActive ? 'Stop Listening' : 'Arm "Hey Ultron!"'}
                    </button>
                    <button
                      onClick={() => setAutoSpeak((s) => !s)}
                      className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 whitespace-nowrap transition"
                    >
                      {autoSpeak ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
                      <span>Auto-Speak {autoSpeak ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Reply Language</label>
                      <select
                        value={languageMode}
                        onChange={(e) => setLanguageMode(e.target.value as LanguageMode)}
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                      >
                        <option value="bilingual">Auto (English / Hinglish)</option>
                        <option value="hinglish">Hinglish Mode</option>
                        <option value="english">Executive English</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Neural Voice</label>
                      <select
                        value={voiceName}
                        onChange={(e) => setVoiceName(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                      >
                        {NEURAL_VOICES.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.id}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-300 cursor-pointer">
                    <span>Deep Thinking Mode (CoreBrain)</span>
                    <input
                      type="checkbox"
                      checked={useThinkingMode}
                      onChange={(e) => setUseThinkingMode(e.target.checked)}
                      className="accent-cyan-500 w-4 h-4"
                    />
                  </label>
                </section>

                <section className="rounded-xl border border-slate-800 bg-[#0E1424] p-4 space-y-2.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    One-Click Executive Commands
                  </h2>
                  <div className="space-y-2">
                    {[
                      {
                        label: 'VidChannel 60-Day Monetization Brief',
                        cmd: 'Give me today’s action plan to monetize my VidChannel within 60 days using Shorts + Long-form.',
                      },
                      {
                        label: 'Review Today’s Meetings & Time Blocks',
                        cmd: 'Summarize my booked meetings and tell me the best time block for a new sponsor call.',
                      },
                      {
                        label: 'Draft Incoming Sponsor Call Script',
                        cmd: 'A SaaS sponsor just called asking for a Friday reel + VidChannel slot. Draft my spoken phone reply in Hinglish.',
                      },
                      {
                        label: 'Live Search Stock Scan (NVDA & RELIANCE.NS)',
                        cmd: 'Run a fresh market brief on NVDA and RELIANCE.NS with latest news drivers and key risks.',
                      },
                    ].map((preset, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleRunCommand(preset.cmd)}
                        disabled={isExecuting}
                        className="w-full text-left px-3 py-2 rounded-lg border border-slate-800 bg-[#090D19] hover:border-cyan-500/50 hover:bg-slate-900 text-xs text-slate-200 transition disabled:opacity-50"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right 8 cols: Command Conversation Feed & Composer */}
              <div className="lg:col-span-8 flex flex-col rounded-xl border border-slate-800 bg-[#0E1424] overflow-hidden min-h-[540px]">
                <div className="border-b border-slate-800 px-4 py-3 flex items-center justify-between bg-[#0B1020]">
                  <div>
                    <h2 className="text-sm font-bold text-white">Ultron CoreBrain Execution Stream</h2>
                    <p className="text-[11px] text-slate-400">
                      Injects Step 1 Mission Brief + Step 4 Master Prompt + {memoryEnabled ? `${memoryItems.length} MemVault facts` : 'Memory OFF'}
                    </p>
                  </div>
                  <button
                    onClick={() => setCommandFeed(commandFeed.slice(0, 1))}
                    className="px-2.5 py-1 rounded-md border border-slate-700 text-[11px] font-mono text-slate-400 hover:text-white whitespace-nowrap shrink-0"
                  >
                    Clear Feed
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 max-h-[460px]">
                  {commandFeed.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl border p-3.5 ${
                        msg.role === 'user'
                          ? 'border-cyan-500/30 bg-cyan-950/20 ml-6'
                          : 'border-slate-800 bg-[#090D19] mr-2'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                          {msg.role === 'user' ? 'Operator Command' : 'TrueArtAvatar UltronAI'}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono tabular-nums text-slate-500">{msg.timestamp}</span>
                          {msg.role === 'ultron' && (
                            <button
                              onClick={() => synthesizeAndPlayVoice(msg.text)}
                              disabled={isSynthesizingSpeech}
                              className="px-2 py-0.5 rounded border border-slate-700 hover:border-cyan-500/50 text-[11px] text-slate-300 flex items-center gap-1 whitespace-nowrap"
                              title="Speak reply via VoiceTTS"
                            >
                              <Volume2 className="w-3 h-3 text-cyan-400" />
                              <span>Speak</span>
                            </button>
                          )}
                          {msg.audioUrl && (
                            <button
                              onClick={() => downloadBlobFile(msg.audioUrl!, `ultron-reply-${msg.id}.wav`)}
                              className="px-2 py-0.5 rounded border border-slate-700 hover:border-emerald-500/50 text-[11px] text-emerald-300 flex items-center gap-1 whitespace-nowrap"
                            >
                              <Download className="w-3 h-3" />
                              <span>WAV</span>
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed allow-copy">
                        {msg.text}
                      </div>
                      {msg.sourceUrls && msg.sourceUrls.length > 0 && (
                        <div className="mt-3 pt-2 border-t border-slate-800 flex flex-wrap gap-2">
                          {msg.sourceUrls.slice(0, 5).map((src, i) => {
                            const safeHref = safeExternalUrl(src.uri);
                            if (!safeHref) return null;
                            return (
                              <a
                                key={i}
                                href={safeHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-cyan-300 hover:text-cyan-200 underline underline-offset-2 flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span className="truncate max-w-[200px]">{src.title || safeHref}</span>
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                  {isExecuting && (
                    <div className="rounded-xl border border-slate-800 bg-[#090D19] p-4 space-y-2">
                      <div className="h-3 w-1/3 bg-slate-800 rounded" />
                      <div className="h-3 w-5/6 bg-slate-800 rounded" />
                      <div className="h-3 w-2/3 bg-slate-800 rounded" />
                    </div>
                  )}
                  <div ref={feedEndRef} />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRunCommand();
                  }}
                  className="border-t border-slate-800 p-3 bg-[#0B1020] flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    placeholder='Command Ultron (e.g. "Hey Ultron, plan next 7 VidChannel Shorts and check AAPL stock")...'
                    className="flex-1 rounded-lg border border-slate-700 bg-[#080B14] px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    disabled={isExecuting || !commandInput.trim()}
                    className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-slate-950 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isExecuting ? 'Running...' : 'Execute'}</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 2: 4 AUTONOMOUS OPERATORS (STEP 5)                           */}
          {/* ================================================================= */}
          {activeTab === 'operators' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                  {[
                    { id: 'vidchannel' as OperatorSubTab, label: 'VidChannel 60-Day Monetize', icon: <PlaySquare className="w-3.5 h-3.5" /> },
                    { id: 'meetings' as OperatorSubTab, label: 'CalendarOps Meetings (.ics)', icon: <Calendar className="w-3.5 h-3.5" /> },
                    { id: 'calls' as OperatorSubTab, label: 'VoiceDesk Call Handler', icon: <PhoneCall className="w-3.5 h-3.5" /> },
                    { id: 'stocks' as OperatorSubTab, label: 'MarketPulse Stock Analyzer', icon: <TrendingUp className="w-3.5 h-3.5" /> },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => setOperatorTab(sub.id)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                        operatorTab === sub.id
                          ? 'border-cyan-500/60 bg-cyan-950/40 text-cyan-200'
                          : 'border-slate-800 bg-[#0E1424] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sub.icon}
                      <span>{sub.label}</span>
                    </button>
                  ))}
                </div>

                {onNavigate && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onNavigate(ChatMode.AUTO_SHORTS_FACTORY)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:border-cyan-500/40 text-[11px] font-semibold text-slate-200 whitespace-nowrap"
                    >
                      Open TrueArtAvatar AutoShorts
                    </button>
                    <button
                      onClick={() => onNavigate(ChatMode.YOUTUBE_CHANNEL_STUDIO)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:border-cyan-500/40 text-[11px] font-semibold text-slate-200 whitespace-nowrap"
                    >
                      Open ChannelOps
                    </button>
                  </div>
                )}
              </div>

              {/* SUBTAB A: VIDCHANNEL 60-DAY MONETIZATION */}
              {operatorTab === 'vidchannel' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                    <div>
                      <h2 className="text-sm font-bold text-white">2-Month Partner Monetization Planner</h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Tracks subscriber + watch-hour runway and builds an 8-week execution sprint.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">Channel Niche</label>
                        <input
                          type="text"
                          value={channelNiche}
                          onChange={(e) => setChannelNiche(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                            Current Subscribers
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={currentSubs}
                            onChange={(e) => setCurrentSubs(Number(e.target.value) || 0)}
                            className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                            Watch Hours
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={currentWatchHours}
                            onChange={(e) => setCurrentWatchHours(Number(e.target.value) || 0)}
                            className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">Upload Cadence</label>
                        <select
                          value={dailyCadence}
                          onChange={(e) => setDailyCadence(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                        >
                          <option value="2 Shorts + 1 Long-Form / Week">2 Shorts/day + 1 Long-Form/week</option>
                          <option value="1 Short Daily + 2 Long-Form / Week">1 Short/day + 2 Long-Form/week</option>
                          <option value="Faceless Daily Automation Sprint">Faceless Daily Automation Sprint</option>
                        </select>
                      </div>
                    </div>

                    {/* Numeric Progress Summary */}
                    <div className="pt-3 border-t border-slate-800 space-y-2.5">
                      <div>
                        <div className="flex justify-between text-[11px] font-mono tabular-nums mb-1">
                          <span className="text-slate-400">Subscribers Target (1,000)</span>
                          <span className="text-cyan-300">{currentSubs} / 1,000 ({subsProgressPct}%)</span>
                        </div>
                        <div className="h-2 rounded bg-slate-800 overflow-hidden">
                          <div className="h-full bg-cyan-500" style={{ width: `${subsProgressPct}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] font-mono tabular-nums mb-1">
                          <span className="text-slate-400">Watch Hours Target (4,000)</span>
                          <span className="text-emerald-300">{currentWatchHours} / 4,000 ({watchProgressPct}%)</span>
                        </div>
                        <div className="h-2 rounded bg-slate-800 overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${watchProgressPct}%` }} />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleGenerateChannelSprint}
                      disabled={isGeneratingRoadmap}
                      className="w-full px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-slate-950 transition"
                    >
                      {isGeneratingRoadmap ? 'Building 60-Day Sprint...' : 'Generate 60-Day Monetization Blueprint'}
                    </button>
                  </div>

                  <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0E1424] p-5 flex flex-col">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                      <h3 className="text-sm font-bold text-white">8-Week Channel Execution Blueprint</h3>
                      {channelRoadmap && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => synthesizeAndPlayVoice(channelRoadmap)}
                            className="px-2.5 py-1 rounded border border-slate-700 text-[11px] text-slate-300 hover:text-white flex items-center gap-1"
                          >
                            <Volume2 className="w-3 h-3 text-cyan-400" />
                            <span>Speak Summary</span>
                          </button>
                          <button
                            onClick={() => downloadBlobFile(channelRoadmap, 'vidchannel-60day-sprint.md')}
                            className="px-2.5 py-1 rounded border border-slate-700 text-[11px] text-slate-300 hover:text-white flex items-center gap-1"
                          >
                            <Download className="w-3 h-3" />
                            <span>Export .md</span>
                          </button>
                        </div>
                      )}
                    </div>
                    {isGeneratingRoadmap ? (
                      <div className="space-y-3 py-6">
                        <div className="h-4 w-2/3 bg-slate-800 rounded" />
                        <div className="h-4 w-full bg-slate-800 rounded" />
                        <div className="h-4 w-5/6 bg-slate-800 rounded" />
                        <div className="h-4 w-3/4 bg-slate-800 rounded" />
                      </div>
                    ) : channelRoadmap ? (
                      <div className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed overflow-y-auto max-h-[460px] custom-scrollbar allow-copy">
                        {channelRoadmap}
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
                        <PlaySquare className="w-10 h-10 text-slate-600 mb-3" />
                        <h4 className="text-sm font-semibold text-slate-200">No 60-Day Sprint Generated Yet</h4>
                        <p className="text-xs text-slate-400 max-w-md mt-1 mb-4">
                          Enter your VidChannel niche, subscriber count, and cadence on the left, then generate a full Week 1–8 monetization plan with viral hooks.
                        </p>
                        <button
                          onClick={handleGenerateChannelSprint}
                          className="px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 text-xs font-semibold text-cyan-200"
                        >
                          Generate First 60-Day Plan
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SUBTAB B: CALENDAROPS MEETINGS */}
              {operatorTab === 'meetings' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <form
                    onSubmit={handleCreateMeeting}
                    className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-3"
                  >
                    <h2 className="text-sm font-bold text-white">Book Meeting & Export Calendar (.ics)</h2>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Meeting Title</label>
                      <input
                        type="text"
                        value={newMeetingTitle}
                        onChange={(e) => setNewMeetingTitle(e.target.value)}
                        placeholder="e.g. Sponsor Deal Alignment"
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Participant / Company</label>
                      <input
                        type="text"
                        value={newMeetingParticipant}
                        onChange={(e) => setNewMeetingParticipant(e.target.value)}
                        placeholder="e.g. Priya Sharma (MediaLead)"
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Date</label>
                        <input
                          type="date"
                          value={newMeetingDate}
                          onChange={(e) => setNewMeetingDate(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-2 py-1.5 text-xs font-mono text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Time</label>
                        <input
                          type="time"
                          value={newMeetingTime}
                          onChange={(e) => setNewMeetingTime(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-2 py-1.5 text-xs font-mono text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Mins</label>
                        <input
                          type="number"
                          min={10}
                          max={180}
                          value={newMeetingDuration}
                          onChange={(e) => setNewMeetingDuration(Number(e.target.value) || 30)}
                          className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-2 py-1.5 text-xs font-mono tabular-nums text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Agenda Notes</label>
                      <textarea
                        rows={2}
                        value={newMeetingAgenda}
                        onChange={(e) => setNewMeetingAgenda(e.target.value)}
                        placeholder="Key discussion items..."
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="submit"
                        className="px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-slate-950 whitespace-nowrap transition"
                      >
                        Add Meeting
                      </button>
                      <button
                        type="button"
                        onClick={handleGenerateMeetingAgenda}
                        disabled={isPlanningMeeting}
                        className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 whitespace-nowrap transition"
                      >
                        {isPlanningMeeting ? 'Drafting...' : 'AI Agenda Prep'}
                      </button>
                    </div>
                  </form>

                  <div className="lg:col-span-8 space-y-4">
                    <div className="rounded-xl border border-slate-800 bg-[#0E1424] overflow-hidden">
                      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-[#0B1020]">
                        <h3 className="text-sm font-bold text-white">Scheduled CalendarOps Meetings</h3>
                        <div className="relative w-56">
                          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={meetingFilter}
                            onChange={(e) => setMeetingFilter(e.target.value)}
                            placeholder="Filter meetings..."
                            className="w-full rounded-lg border border-slate-700 bg-[#080B14] pl-8 pr-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      </div>

                      {filteredMeetings.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-400">
                          No meetings match your filter. Add a new meeting or clear the search input.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-[#0A0E1C]">
                                <th className="py-2.5 px-4">Meeting & Agenda</th>
                                <th className="py-2.5 px-3">Participant</th>
                                <th className="py-2.5 px-3 text-right">Date & Time</th>
                                <th className="py-2.5 px-4 text-right">Calendar Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/80 text-xs">
                              {filteredMeetings.map((mtg) => (
                                <tr key={mtg.id} className="hover:bg-slate-900/60 transition">
                                  <td className="py-2.5 px-4">
                                    <div className="font-semibold text-white">{mtg.title}</div>
                                    <div className="text-[11px] text-slate-400 line-clamp-1">{mtg.agenda}</div>
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-300">{mtg.participant}</td>
                                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-cyan-300 whitespace-nowrap">
                                    {mtg.date} · {mtg.time} ({mtg.durationMin}m)
                                  </td>
                                  <td className="py-2.5 px-4 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        onClick={() => handleExportMeetingIcs(mtg)}
                                        className="px-2.5 py-1 rounded border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-900/40 text-[11px] font-semibold text-cyan-200"
                                      >
                                        Export .ics
                                      </button>
                                      <button
                                        onClick={() => setMeetings((prev) => prev.filter((x) => x.id !== mtg.id))}
                                        className="p-1 text-slate-500 hover:text-rose-400"
                                        title="Remove meeting"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {aiMeetingBrief && (
                      <div className="rounded-xl border border-slate-800 bg-[#0E1424] p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-cyan-300">Ultron Prepared Meeting Brief</span>
                          <button
                            onClick={() => synthesizeAndPlayVoice(aiMeetingBrief)}
                            className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Speak Brief</span>
                          </button>
                        </div>
                        <div className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed allow-copy">
                          {aiMeetingBrief}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SUBTAB C: AI CALL HANDLER DESK */}
              {operatorTab === 'calls' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-3">
                    <h2 className="text-sm font-bold text-white">VoiceDesk Call Receptionist</h2>
                    <p className="text-xs text-slate-400">
                      Test how Ultron answers incoming caller requests with live spoken WAV audio and automatic callback logging.
                    </p>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Caller Identity</label>
                      <input
                        type="text"
                        value={callerName}
                        onChange={(e) => setCallerName(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Call Category</label>
                      <select
                        value={callCategory}
                        onChange={(e) => setCallCategory(e.target.value as CallLogRecord['category'])}
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option value="Brand Sponsor">Brand Sponsor</option>
                        <option value="Podcast Guest">Podcast Guest</option>
                        <option value="Client Support">Client Support</option>
                        <option value="Market Alert">Market Alert</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Incoming Caller Prompt</label>
                      <textarea
                        rows={4}
                        value={incomingCallScript}
                        onChange={(e) => setIncomingCallScript(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <button
                      onClick={handleSimulateIncomingCall}
                      disabled={isHandlingCall}
                      className="w-full px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-slate-950 transition"
                    >
                      {isHandlingCall ? 'Answering & Synthesizing Voice...' : 'Answer Call with Ultron Voice'}
                    </button>
                  </div>

                  <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0E1424] overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-800 bg-[#0B1020] flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">Handled Call Log & Follow-Ups</h3>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400">{callLogs.length} Calls</span>
                    </div>
                    <div className="divide-y divide-slate-800 max-h-[460px] overflow-y-auto custom-scrollbar">
                      {callLogs.map((log) => (
                        <div key={log.id} className="p-4 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-xs font-bold text-white">
                              {log.caller} <span className="font-mono font-normal text-cyan-400">· {log.category}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-mono tabular-nums text-slate-500">{log.timestamp}</span>
                              <button
                                onClick={() => synthesizeAndPlayVoice(log.ultronReply)}
                                className="px-2 py-0.5 rounded border border-slate-700 text-[11px] text-slate-200 flex items-center gap-1"
                              >
                                <Volume2 className="w-3 h-3 text-cyan-400" />
                                <span>Play</span>
                              </button>
                            </div>
                          </div>
                          <div className="text-[11px] text-slate-400">Caller: "{log.incomingMessage}"</div>
                          <div className="text-xs text-slate-200 bg-[#090D19] border border-slate-800 rounded-lg p-2.5 allow-copy">
                            <strong className="text-emerald-400">Ultron Spoken Reply:</strong> {log.ultronReply}
                          </div>
                          <div className="text-[11px] font-mono text-amber-300">
                            Follow-Up Task: {log.followUp}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUBTAB D: LIVE STOCK & EQUITY ANALYZER */}
              {operatorTab === 'stocks' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                    <div>
                      <h2 className="text-sm font-bold text-white">MarketPulse Grounded Stock Desk</h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Uses live web Search grounding inside CoreBrain to verify latest catalysts and price themes.
                      </p>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Stock Ticker or Index</label>
                      <input
                        type="text"
                        value={stockTicker}
                        onChange={(e) => setStockTicker(e.target.value.toUpperCase())}
                        placeholder="NVDA, AAPL, RELIANCE.NS..."
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {['NVDA', 'AAPL', 'RELIANCE.NS', 'TCS.NS', 'TSLA'].map((sym) => (
                        <button
                          key={sym}
                          onClick={() => handleAnalyzeStock(sym)}
                          className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:border-cyan-500/50 text-[11px] font-mono text-slate-200 transition"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Research Question</label>
                      <textarea
                        rows={3}
                        value={stockThesisQuestion}
                        onChange={(e) => setStockThesisQuestion(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    <button
                      onClick={() => handleAnalyzeStock()}
                      disabled={isAnalyzingStock || !stockTicker.trim()}
                      className="w-full px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-slate-950 transition"
                    >
                      {isAnalyzingStock ? 'Searching Live Market Data...' : `Analyze ${stockTicker || 'Ticker'}`}
                    </button>
                  </div>

                  <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#0E1424] p-5 flex flex-col">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          {stockReport ? `${stockReport.ticker} — Search-Grounded Equity Research` : 'Equity Analysis Output'}
                        </h3>
                        {stockReport && (
                          <span className="text-[11px] font-mono tabular-nums text-slate-400">
                            Updated {stockReport.executedAt} · Grounded via Live Search
                          </span>
                        )}
                      </div>
                      {stockReport && (
                        <button
                          onClick={() => synthesizeAndPlayVoice(stockReport.text)}
                          className="px-2.5 py-1 rounded border border-slate-700 text-[11px] text-slate-200 flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Brief Me</span>
                        </button>
                      )}
                    </div>

                    {isAnalyzingStock ? (
                      <div className="space-y-3 py-6">
                        <div className="h-4 w-1/2 bg-slate-800 rounded" />
                        <div className="h-4 w-full bg-slate-800 rounded" />
                        <div className="h-4 w-4/5 bg-slate-800 rounded" />
                      </div>
                    ) : stockReport ? (
                      <div className="space-y-4 overflow-y-auto max-h-[450px] custom-scrollbar">
                        <div className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed allow-copy">
                          {stockReport.text}
                        </div>
                        {stockReport.sourceUrls.length > 0 && (
                          <div className="pt-3 border-t border-slate-800">
                            <div className="text-[11px] font-mono uppercase text-slate-400 mb-2">Verified Grounding Sources</div>
                            <div className="flex flex-wrap gap-2">
                              {stockReport.sourceUrls.map((src, idx) => {
                                const safeHref = safeExternalUrl(src.uri);
                                if (!safeHref) return null;
                                return (
                                  <a
                                    key={idx}
                                    href={safeHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:border-cyan-500/50 text-[11px] text-cyan-300 flex items-center gap-1"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                    <span className="truncate max-w-[240px]">{src.title || safeHref}</span>
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                        <TrendingUp className="w-10 h-10 text-slate-600 mb-3" />
                        <h4 className="text-sm font-semibold text-slate-200">Select a Ticker to Run Live Market Intelligence</h4>
                        <p className="text-xs text-slate-400 max-w-md mt-1 mb-4">
                          Every stock brief uses live search grounding and appends clickable source citations. Informational research only.
                        </p>
                        <button
                          onClick={() => handleAnalyzeStock('NVDA')}
                          className="px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 text-xs font-semibold text-cyan-200"
                        >
                          Run Sample Brief: NVDA
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 3: MISSION BRIEF (STEP 1), VOICETTS (STEP 2) & MEMVAULT (6)  */}
          {/* ================================================================= */}
          {activeTab === 'memory_voice' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Step 1 & Step 2 */}
              <div className="lg:col-span-5 space-y-5">
                <section className="rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Step 01 · Mission Brief (Kaam Likho)</h2>
                    <span className="text-[11px] font-mono text-emerald-400">AUTO-SAVED</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Define exactly what Ultron handles for you each day — injected into CoreBrain on every run.
                  </p>
                  <textarea
                    rows={4}
                    value={missionBrief}
                    onChange={(e) => {
                      setMissionBrief(e.target.value);
                      markDeployCheck('mission_set', true);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-[#080B14] p-3 text-xs text-white leading-relaxed focus:outline-none focus:border-cyan-500"
                  />
                </section>

                <section className="rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-white">Step 02 · TrueArtAvatar VoiceTTS Audition</h2>
                  <p className="text-xs text-slate-400">
                    Powered by server-side neural TTS (24kHz WAV output, zero third-party browser lock-in).
                  </p>
                  <div className="space-y-1.5">
                    {NEURAL_VOICES.map((voice) => (
                      <label
                        key={voice.id}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg border cursor-pointer transition ${
                          voiceName === voice.id
                            ? 'border-cyan-500/60 bg-cyan-950/30 text-white'
                            : 'border-slate-800 bg-[#090D19] text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold">{voice.label}</div>
                          <div className="text-[11px] text-slate-400">{voice.style}</div>
                        </div>
                        <input
                          type="radio"
                          name="ultron-voice"
                          checked={voiceName === voice.id}
                          onChange={() => setVoiceName(voice.id)}
                          className="accent-cyan-500"
                        />
                      </label>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={voiceTestText}
                    onChange={(e) => setVoiceTestText(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#080B14] p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => synthesizeAndPlayVoice(voiceTestText, true)}
                      disabled={isSynthesizingSpeech}
                      className="flex-1 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-slate-950 transition"
                    >
                      {isSynthesizingSpeech ? 'Synthesizing WAV...' : 'Audition Neural Voice'}
                    </button>
                    {voicePreviewUrl && (
                      <button
                        onClick={() => downloadBlobFile(voicePreviewUrl, `ultron-${voiceName.toLowerCase()}.wav`)}
                        className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-xs font-semibold text-emerald-300 flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>WAV</span>
                      </button>
                    )}
                  </div>
                </section>
              </div>

              {/* Step 6: Persistent MemVault */}
              <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-white">Step 06 · TrueArtAvatar MemVault (Persistent Memory)</h2>
                    <p className="text-xs text-slate-400">
                      Stored locally across reloads and automatically supplied to CoreBrain when Memory is ON.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const next = !memoryEnabled;
                      setMemoryEnabled(next);
                      markDeployCheck('memory_on', next);
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap ${
                      memoryEnabled
                        ? 'border-emerald-500/60 bg-emerald-950/50 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-400'
                    }`}
                  >
                    {memoryEnabled ? 'MEMORY: ON' : 'MEMORY: OFF'}
                  </button>
                </div>

                {/* Add Memory Entry */}
                <form onSubmit={handleAddMemory} className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={newMemoryCategory}
                    onChange={(e) => setNewMemoryCategory(e.target.value as MemoryEntry['category'])}
                    className="rounded-lg border border-slate-700 bg-[#080B14] px-2.5 py-2 text-xs text-white"
                  >
                    <option value="goal">Goal</option>
                    <option value="preference">Preference</option>
                    <option value="watchlist">Watchlist</option>
                    <option value="schedule">Schedule</option>
                    <option value="contact">Contact</option>
                  </select>
                  <input
                    type="text"
                    value={newMemoryText}
                    onChange={(e) => setNewMemoryText(e.target.value)}
                    placeholder="Add a permanent fact Ultron must always remember..."
                    className="flex-1 rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-slate-950 flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Save Fact</span>
                  </button>
                </form>

                {/* Filter & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={memorySearch}
                        onChange={(e) => setMemorySearch(e.target.value)}
                        placeholder="Search saved facts..."
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <select
                      value={memoryCategoryFilter}
                      onChange={(e) => setMemoryCategoryFilter(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-[#080B14] px-2.5 py-1.5 text-xs text-slate-300"
                    >
                      <option value="all">All Categories</option>
                      <option value="goal">Goals</option>
                      <option value="preference">Preferences</option>
                      <option value="watchlist">Watchlist</option>
                      <option value="schedule">Schedule</option>
                      <option value="contact">Contacts</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadBlobFile(JSON.stringify(memoryItems, null, 2), 'ultron-memvault.json', 'application/json')}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-[11px] font-semibold text-slate-300 hover:text-white"
                    >
                      Export JSON
                    </button>
                    <button
                      onClick={() => setMemoryItems(DEFAULT_MEMORY_ITEMS)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-[11px] font-semibold text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Defaults</span>
                    </button>
                  </div>
                </div>

                {/* Memory Table */}
                <div className="border border-slate-800 rounded-xl overflow-hidden">
                  {filteredMemory.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      No memory facts found. Save a new rule above or clear your filter.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-800 max-h-[380px] overflow-y-auto custom-scrollbar">
                      {filteredMemory.map((item) => (
                        <div key={item.id} className="p-3 flex items-start justify-between gap-3 hover:bg-slate-900/50">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 text-[11px] font-mono">
                              <span className="uppercase text-cyan-400 font-semibold">{item.category}</span>
                              <span className="text-slate-600">·</span>
                              <span className="text-slate-500 tabular-nums">{item.updatedAt}</span>
                            </div>
                            <p className="text-xs text-slate-200 leading-relaxed">{item.content}</p>
                          </div>
                          <button
                            onClick={() => setMemoryItems((prev) => prev.filter((x) => x.id !== item.id))}
                            className="p-1 text-slate-500 hover:text-rose-400 shrink-0"
                            title="Delete memory fact"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 4: 8-STEP GUIDE, MASTER PROMPT & PORTABLE CODE KIT            */}
          {/* ================================================================= */}
          {activeTab === 'blueprint' && (
            <div className="space-y-6">
              {/* Complete 8-Step Architecture Grid */}
              <section className="rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-white">8-Step UltronAI Build Architecture (Full Walkthrough)</h2>
                    <p className="text-xs text-slate-400">
                      Complete production blueprint covering Mission Brief, VoiceTTS, CoreBrain, AgentCore Prompt, 4 Operators, MemVault, Voice Trigger, and Edge Deploy.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      downloadBlobFile(buildKitMarkdown, 'trueartavatar-ultron-8step-kit.md', 'text/markdown;charset=utf-8');
                      markDeployCheck('kit_saved', true);
                    }}
                    className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-slate-950 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save Full Kit (.md)</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {EIGHT_STEPS.map((s) => (
                    <div key={s.step} className="rounded-lg border border-slate-800 bg-[#090D19] p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-cyan-400 font-bold tabular-nums">STEP {s.step}</span>
                        <span className="text-slate-400 truncate max-w-[140px]">{s.engine}</span>
                      </div>
                      <h3 className="text-xs font-bold text-white">{s.name}</h3>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{s.summary}</p>
                      <div className="pt-2 border-t border-slate-800 text-[11px] text-amber-300/90 leading-snug">
                        {s.hinglishTip}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Step 4 Prompt & Portable Starter Code + Step 8 Deploy Checklist */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-4">
                  <section className="rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">Step 04 · Editable AgentCore Master Prompt</h3>
                      <button
                        onClick={() => handleCopyText('sysprompt', systemPrompt)}
                        className="px-2.5 py-1 rounded border border-slate-700 text-[11px] text-slate-200 flex items-center gap-1"
                      >
                        {copiedId === 'sysprompt' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === 'sysprompt' ? 'Copied' : 'Copy Prompt'}</span>
                      </button>
                    </div>
                    <textarea
                      rows={8}
                      value={systemPrompt}
                      onChange={(e) => {
                        setSystemPrompt(e.target.value);
                        markDeployCheck('prompt_locked', true);
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-[#080B14] p-3 text-xs font-mono text-cyan-100 leading-relaxed focus:outline-none focus:border-cyan-500"
                    />
                  </section>

                  <section className="rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">Starter React Voice UI + Express CoreBrain Code</h3>
                      <button
                        onClick={() => handleCopyText('uicode', `${SAMPLE_UI_STARTER_CODE}\n\n${SAMPLE_SERVER_STARTER_CODE}`)}
                        className="px-2.5 py-1 rounded border border-slate-700 text-[11px] text-slate-200 flex items-center gap-1"
                      >
                        {copiedId === 'uicode' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === 'uicode' ? 'Copied' : 'Copy Code'}</span>
                      </button>
                    </div>
                    <pre className="rounded-lg border border-slate-800 bg-[#080B14] p-3 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-64 custom-scrollbar allow-copy">
                      {SAMPLE_UI_STARTER_CODE}
                    </pre>
                  </section>
                </div>

                {/* Step 8 Deploy Readiness Checklist */}
                <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Rocket className="w-4 h-4 text-cyan-400" />
                        <span>Step 08 · CloudEdge Deploy Pre-Flight</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Verify all 8 checkpoints before exporting or shipping to mobile.
                      </p>
                    </div>
                    <span className="text-xs font-mono tabular-nums font-bold text-emerald-400">
                      {completedDeployCount}/8
                    </span>
                  </div>

                  <div className="space-y-2">
                    {[
                      { key: 'mission_set', label: '01. Mission Brief (Kaam Likho) written' },
                      { key: 'voice_verified', label: '02. TrueArtAvatar VoiceTTS auditioned cleanly' },
                      { key: 'brain_verified', label: '03. Server-side CoreBrain executed a command' },
                      { key: 'prompt_locked', label: '04. AgentCore Master Prompt customized' },
                      { key: 'operators_tested', label: '05. Tested VidChannel / Calendar / Calls / Stocks' },
                      { key: 'memory_on', label: '06. MemVault Memory ON confirmed' },
                      { key: 'wake_word_armed', label: '07. "Hey Ultron!" voice trigger verified' },
                      { key: 'kit_saved', label: '08. Full Prompt & UI Kit saved locally' },
                    ].map((chk) => {
                      const done = Boolean(deployChecks[chk.key]);
                      return (
                        <button
                          key={chk.key}
                          onClick={() => markDeployCheck(chk.key, !done)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-800 bg-[#090D19] hover:border-slate-700 text-left text-xs transition"
                        >
                          <span className={done ? 'text-slate-200' : 'text-slate-400'}>{chk.label}</span>
                          {done ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <button
                      onClick={() => {
                        downloadBlobFile(buildKitMarkdown, 'trueartavatar-ultron-complete-kit.md', 'text/markdown;charset=utf-8');
                        markDeployCheck('kit_saved', true);
                      }}
                      className="w-full px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-slate-950 flex items-center justify-center gap-1.5 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Ultron Complete Kit & Guide</span>
                    </button>
                    <p className="text-[11px] font-mono text-slate-500 text-center">
                      {PROJECT_OWNERSHIP_CODE} · {PROJECT_OWNER_EMAIL}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UltronAIStudio;
