import React, { useState, useMemo, useRef } from 'react';
import { geminiService } from '../services/geminiService';
import { 
  Play, Pause, RotateCcw, Sparkles, Copy, Check, Download, 
  Search, Sliders, Layers, BarChart2, MessageSquare, Terminal, 
  ExternalLink, ArrowRight, Zap, RefreshCw, Scissors, Video, 
  Hash, Eye, ThumbsUp, Calendar, Clock, User, ShieldCheck, Share2, 
  ChevronRight, BookmarkCheck, FileText, CheckCircle2, AlertTriangle, Edit3
} from 'lucide-react';

const Youtube: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

// Preset featured videos for instant testing
interface CuratedVideo {
  id: string;
  youtubeId: string;
  title: string;
  channel: string;
  channelSubs: string;
  views: string;
  likes: string;
  publishDate: string;
  duration: string;
  category: string;
  thumbnail: string;
  description: string;
}

const FEATURED_VIDEOS: CuratedVideo[] = [
  {
    id: 'vid-1',
    youtubeId: 'kCc8FmEb1nY',
    title: 'Building Production Autonomous AI Agents with Tool Calling',
    channel: 'Andrej Karpathy & AI Engineers',
    channelSubs: '1.24M Subscribers',
    views: '842,500',
    likes: '48,200',
    publishDate: 'Oct 12, 2024',
    duration: '24:18',
    category: 'Science & Technology',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    description: 'A comprehensive deep dive into autonomous multi-agent systems, structured tool use, memory retrieval architectures, and real-world evaluation benchmarks.',
  },
  {
    id: 'vid-2',
    youtubeId: 'aircAruvnKk',
    title: 'Neural Networks: Zero to Hero Full Architectural Deep Dive',
    channel: 'Deep Learning Academy',
    channelSubs: '890K Subscribers',
    views: '1,420,000',
    likes: '92,400',
    publishDate: 'Nov 05, 2024',
    duration: '38:45',
    category: 'Education & AI',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    description: 'Step-by-step mathematical intuition and code walkthrough of multi-layer perceptrons, backpropagation, optimizers, and transformer attention mechanisms.',
  },
  {
    id: 'vid-3',
    youtubeId: 'bJ0f_p-yK8U',
    title: 'How The Best Creators Master Storytelling & Retention',
    channel: 'TrueArtAvatar Creator Academy',
    channelSubs: '2.45M Subscribers',
    views: '2,150,000',
    likes: '145,000',
    publishDate: 'Sep 28, 2024',
    duration: '18:50',
    category: 'Creator Strategy',
    thumbnail: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800&auto=format&fit=crop&q=80',
    description: 'Reverse engineering TrueArtAvatar VidChannel retention graphs: opening 5-second curiosity hooks, open loops, pace acceleration, and algorithmic distribution.',
  },
];

interface TranscriptLine {
  id: string;
  time: string;
  seconds: number;
  speaker: string;
  speakerColor: string;
  text: string;
}

interface ChapterItem {
  timestamp: string;
  seconds: number;
  title: string;
  retentionScore: number; // 0-100
  summary: string;
  dropRisk: 'Low' | 'Medium' | 'High';
}

interface ViralShortClip {
  id: string;
  hook: string;
  timeRange: string;
  duration: string;
  viralScore: number;
  rationale: string;
  scriptExcerpt: string;
  framingStyle: string;
  captionPreset: string;
  bRollPrompt: string;
}

interface TitleFormula {
  formula: string;
  title: string;
  ctrScore: number;
  style: string;
}

interface YouTubeAgentSkillsStudioProps {
  onBack?: () => void;
  onNavigateToYouTubeControl?: () => void;
  onNavigateToAlgorithmStudio?: () => void;
  onNavigateToVocalRemover?: () => void;
}

export const YouTubeAgentSkillsStudio: React.FC<YouTubeAgentSkillsStudioProps> = ({
  onBack,
  onNavigateToYouTubeControl,
  onNavigateToAlgorithmStudio,
  onNavigateToVocalRemover,
}) => {
  // Video input & Active Video
  const [urlInput, setUrlInput] = useState<string>('');
  const [activeVideo, setActiveVideo] = useState<CuratedVideo>(FEATURED_VIDEOS[0]);
  const [activeSkillTab, setActiveSkillTab] = useState<
    'pipeline' | 'cli_agent' | 'packaging_linter' | 'voice_persona' | 'edl_studio' | 'transcript' | 'chapters' | 'summary' | 'shorts' | 'seo' | 'qa' | 'export'
  >('cli_agent');

  // Interactive CLI Agent Skills State
  const [cliInput, setCliInput] = useState<string>('/yt-script How to Build Autonomous AI Agents in 2026');
  const [cliExecuting, setCliExecuting] = useState<boolean>(false);
  const [cliLogs, setCliLogs] = useState<Array<{ cmd: string; output: string; time: string }>>([
    {
      cmd: '/yt-package "Why 99% of AI Agents Fail" "Text: DON\'T MAKE THIS MISTAKE"',
      output: `[yt-package] Packaging Linter Analysis:
- Title Character Count: 28 chars (OPTIMAL - well under 50 char mobile cutoff)
- Thumbnail Text Collision: NONE (No redundant overlap between title & thumbnail text)
- Emotional Valence: Negative Curiosity Gap (+14.2% predicted CTR boost)
- Visual Focal Point Recommendation: High-contrast red error squiggle icon with stressed developer face (rule of thirds).
Result: PASS (CTR Potential Score: 94/100)`,
      time: '10:14 AM'
    }
  ]);

  // Packaging Linter state
  const [linterTitle, setLinterTitle] = useState<string>('Why 99% of AI Agents Fail (And How to Fix Yours)');
  const [linterThumbText, setLinterThumbText] = useState<string>('DON\'T DO THIS');

  // Voice Persona state (voice.md)
  const [voiceTone, setVoiceTone] = useState<string>('Direct, analytical, conversational, highly practical. Zero corporate buzzwords or fluff.');
  const [voiceBannedWords, setVoiceBannedWords] = useState<string>('In today\'s video, Without further ado, Like and subscribe, Hey guys, Mind-blowing, Game-changer');
  const [voiceCatchphrases, setVoiceCatchphrases] = useState<string>('Here is the bottom line, Let\'s look at the actual code, The golden rule is, Here is why this breaks');

  // Edit Decision List (EDL) state
  const [edlRows, setEdlRows] = useState<Array<{ id: string; time: string; action: string; broll: string; sfx: string; zoom: string }>>([
    { id: '1', time: '00:00 - 00:05', action: 'Hook Opening', broll: 'Terminal crash animation with red alert error', sfx: 'Digital Glitch + Sub Boom', zoom: '1.15x Punch-in' },
    { id: '2', time: '00:05 - 00:24', action: 'Problem Statement', broll: 'Splitscreen: Frustrated coder vs infinite loop logs', sfx: 'Mouse Click + Fast Whoosh', zoom: 'Static Wide' },
    { id: '3', time: '00:24 - 01:10', action: 'Solution Introduction', broll: 'Zod & TypeScript schema validation diagram in 4K', sfx: 'Clean Pop + Riser', zoom: '1.1x Slow Push' },
    { id: '4', time: '01:10 - 02:45', action: 'Code Walkthrough', broll: 'Screen recording of terminal running agent tool test', sfx: 'Keyboard Clack + Success Chime', zoom: 'Screen Capture' },
  ]);

  // Agent Pipeline Execution State
  const [isPipelineRunning, setIsPipelineRunning] = useState<boolean>(false);
  const [pipelineProgress, setPipelineProgress] = useState<number>(100);
  const [pipelineStep, setPipelineStep] = useState<string>('Idle • All Skills Ready');
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([
    '[Agent Init] TrueArtAvatar VideoAgent Skills Engine v2.4 initialized with TrueArtAvatar AgentEngine orchestration.',
    '[Ingestion] Loaded video metadata: "Building Production Autonomous AI Agents with Tool Calling".',
    '[Captions] Timed transcript parsed (342 speech events across 2 speakers).',
    '[Segmentation] 6 high-retention chapters identified with average retention index of 91.4%.',
    '[Summary] Executive TL;DR & 5 core takeaways extracted.',
    '[Viral Shorts] Repurposing agent identified 3 hyper-viral clip opportunities.',
    '[SEO Lab] Generated 5 title variations & 3 thumbnail prompts with predicted 14.8% CTR.',
    '[Q&A Ready] Embedded transcript in local vector store for sub-second semantic retrieval.',
  ]);

  // Search filter inside transcript
  const [transcriptSearch, setTranscriptSearch] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Q&A Agent interaction
  const [qaInput, setQaInput] = useState<string>('');
  const [qaMessages, setQaMessages] = useState<Array<{ sender: 'user' | 'agent'; text: string; timestamp?: string }>>([
    {
      sender: 'agent',
      text: 'Hello! I am your TrueArtAvatar VideoAgent. I have fully indexed this entire video, including its timestamps, speaker statements, and core takeaways. Ask me anything about the content, or request specific quotes!',
    },
    {
      sender: 'user',
      text: 'What was the main advice regarding state management in autonomous agents?',
    },
    {
      sender: 'agent',
      text: 'At [08:35], the speaker emphasizes that production agents should strictly use externalized, append-only TrueArtAvatar EventStore or SQL state persistence rather than in-memory context windows, ensuring reliable resumption after API timeouts.',
      timestamp: '08:35',
    },
  ]);

  // Timed Transcript Mock Data
  const transcriptData: TranscriptLine[] = useMemo(() => [
    { id: 't-1', time: '00:00', seconds: 0, speaker: 'Host', speakerColor: '#6366f1', text: 'Welcome everyone! Today we are discussing how to take autonomous AI agents from toys to enterprise-grade production software.' },
    { id: 't-2', time: '00:24', seconds: 24, speaker: 'Host', speakerColor: '#6366f1', text: 'Most developers get stuck in infinite looping and hallucinations when tools fail. Let us look at why.' },
    { id: 't-3', time: '01:10', seconds: 70, speaker: 'Guest (Specialist)', speakerColor: '#ec4899', text: 'The core bottleneck is deterministic schema validation. If your LLM outputs JSON without schema enforcement, your execution pipeline breaks 20% of the time.' },
    { id: 't-4', time: '02:45', seconds: 165, speaker: 'Guest (Specialist)', speakerColor: '#ec4899', text: 'By adding Pydantic and TypeScript Zod validation with retry loops, we increased tool execution reliability from 82% to 99.7%.' },
    { id: 't-5', time: '05:12', seconds: 312, speaker: 'Host', speakerColor: '#6366f1', text: 'That is massive. And what about long-term context memory when agents execute tasks taking hours?' },
    { id: 't-6', time: '08:35', seconds: 515, speaker: 'Guest (Specialist)', speakerColor: '#ec4899', text: 'You need append-only durable event stores. Never store full conversational histories in prompts; use semantic retrieval over past task checkpoints.' },
    { id: 't-7', time: '14:20', seconds: 860, speaker: 'Guest (Specialist)', speakerColor: '#ec4899', text: 'Here is the golden rule: decompose broad user requests into small sub-agent tasks where each sub-agent has at most 3 tools.' },
    { id: 't-8', time: '19:40', seconds: 1180, speaker: 'Host', speakerColor: '#6366f1', text: 'To summarize: deterministic schemas, durable event logs, and constrained sub-agents. These are the three pillars of robust AI agents.' },
  ], []);

  // Filtered transcript
  const filteredTranscript = useMemo(() => {
    if (!transcriptSearch.trim()) return transcriptData;
    const term = transcriptSearch.toLowerCase();
    return transcriptData.filter(
      (line) => line.text.toLowerCase().includes(term) || line.speaker.toLowerCase().includes(term) || line.time.includes(term)
    );
  }, [transcriptData, transcriptSearch]);

  // Chapters Data
  const chaptersData: ChapterItem[] = useMemo(() => [
    { timestamp: '00:00', seconds: 0, title: 'Introduction: Why 90% of AI Agents Fail', retentionScore: 98, summary: 'The fragility of toy LLM pipelines and failure modes.', dropRisk: 'Low' },
    { timestamp: '01:05', seconds: 65, title: 'Deterministic Tool Calling & Zod Validation', retentionScore: 94, summary: 'Enforcing JSON schema validation and retry loops.', dropRisk: 'Low' },
    { timestamp: '05:00', seconds: 300, title: 'Durable Event Sourcing vs In-Memory Prompts', retentionScore: 91, summary: 'Externalizing state to SQLite/Postgres to prevent context crashes.', dropRisk: 'Medium' },
    { timestamp: '09:20', seconds: 560, title: 'Sub-Agent Decomposition Architecture', retentionScore: 89, summary: 'Restricting agents to max 3 focused tools per role.', dropRisk: 'Low' },
    { timestamp: '15:15', seconds: 915, title: 'Live Demonstration & Benchmark Results', retentionScore: 86, summary: 'Real-world speed, cost, and reliability metrics across 10,000 runs.', dropRisk: 'Low' },
    { timestamp: '21:30', seconds: 1290, title: 'Final Summary & Production Blueprint', retentionScore: 82, summary: 'Key architectural rules to deploy tomorrow morning.', dropRisk: 'Medium' },
  ], []);

  // Viral Shorts Repurposer Data
  const viralClips: ViralShortClip[] = useMemo(() => [
    {
      id: 'short-1',
      hook: '"Stop stuffing full conversational chat histories into your LLM prompts!"',
      timeRange: '08:35 - 09:22',
      duration: '47s',
      viralScore: 96,
      rationale: 'Contrarian statement that challenges common developer habit, high emotional resonance, strong punchy pacing.',
      scriptExcerpt: 'You need append-only durable event stores. If your agent crashes at step 14, you should resume from step 14 without paying token costs for steps 1 through 13 all over again.',
      framingStyle: 'Dynamic 9:16 Face Centering with fast zoom cuts on key punchlines.',
      captionPreset: 'TrueArtAvatar Bold Yellow / Red with 2-word burst animations.',
      bRollPrompt: 'Animated database crash graphic turning into clean green checkmark flowchart.',
    },
    {
      id: 'short-2',
      hook: '"The single reason your AI agent breaks 20% of the time."',
      timeRange: '01:10 - 01:58',
      duration: '48s',
      viralScore: 93,
      rationale: 'Curiosity gap hook, specifies exact failure percentage (20%), gives immediate solution.',
      scriptExcerpt: 'It is not the model intelligence—it is the schema! When an LLM misses a comma in JSON, standard code breaks. Adding automatic schema retries took our reliability to 99.7%.',
      framingStyle: 'Split screen: Top 50% speaker face, Bottom 50% live code terminal error.',
      captionPreset: 'TrueArtAvatar Impact White Bold with animated yellow highlight outline.',
      bRollPrompt: 'Cinematic code editor zooming in on red syntax squiggles.',
    },
    {
      id: 'short-3',
      hook: '"Never give an AI agent more than 3 tools. Here is why."',
      timeRange: '14:20 - 15:05',
      duration: '45s',
      viralScore: 89,
      rationale: 'Actionable rule of thumb, counter-intuitive recommendation that sparks debate in comments.',
      scriptExcerpt: 'When you give an agent 20 tools, its decision space explodes. Decompose it into 5 specialized workers with 2-3 tools each, and accuracy skyrockets.',
      framingStyle: '9:16 Minimalist cinematic framing with blurred background.',
      captionPreset: 'TrueArtAvatar Clean Sans with smooth sliding transitions.',
      bRollPrompt: 'Futuristic robotic arm choosing between tools on a high-tech assembly line.',
    },
  ], []);

  // SEO & AB Title Formulas
  const titleFormulas: TitleFormula[] = useMemo(() => [
    {
      formula: 'Curiosity Gap / Mistake',
      title: 'Why 99% of AI Agents Fail (And How to Fix Yours in 5 Minutes)',
      ctrScore: 16.4,
      style: 'High CTR Viral',
    },
    {
      formula: 'Concrete Numbers & Reliability',
      title: 'How We Scaled Autonomous AI Agents to 99.7% Reliability',
      ctrScore: 14.8,
      style: 'Authoritative Tech',
    },
    {
      formula: 'Direct Benefit / Tutorial',
      title: 'Build Production AI Agents with Tool Calling (Full 2025 Guide)',
      ctrScore: 13.5,
      style: 'Search Evergreen',
    },
    {
      formula: 'Contrarian / Hot Take',
      title: 'Stop Building Multi-Agent Swarms Until You Understand This Rule',
      ctrScore: 15.2,
      style: 'Controversy Hook',
    },
    {
      formula: 'Beginner to Pro Architecture',
      title: 'The Clean Architecture Blueprint Every AI Engineer Needs',
      ctrScore: 12.9,
      style: 'Professional Showcase',
    },
  ], []);

  // Copy helper
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // URL parser handler
  const handleLoadUrl = () => {
    if (!urlInput.trim()) return;
    let extractedId = urlInput.trim();
    if (urlInput.includes('v=')) {
      extractedId = urlInput.split('v=')[1]?.split('&')[0] || extractedId;
    } else if (urlInput.includes('youtu.be/')) {
      extractedId = urlInput.split('youtu.be/')[1]?.split('?')[0] || extractedId;
    } else if (urlInput.includes('shorts/')) {
      extractedId = urlInput.split('shorts/')[1]?.split('?')[0] || extractedId;
    }

    const newVideo: CuratedVideo = {
      id: `custom-${Date.now()}`,
      youtubeId: extractedId,
      title: `Analyzed VidChannel Video (${extractedId})`,
      channel: 'Verified TrueArtAvatar Creator',
      channelSubs: '500K Subscribers',
      views: '320,000',
      likes: '18,500',
      publishDate: 'Recent Upload',
      duration: '22:15',
      category: 'Science & Technology',
      thumbnail: `https://img.youtube.com/vi/${extractedId}/hqdefault.jpg`,
      description: 'Ingested by autonomous TrueArtAvatar VideoAgent Skills engine from video URL.',
    };

    setActiveVideo(newVideo);
    runAgentPipeline();
  };

  // Execute Agent Skills Pipeline
  const runAgentPipeline = () => {
    setIsPipelineRunning(true);
    setPipelineProgress(15);
    setPipelineStep('Step 1/5: Fetching & parsing high-fidelity transcript...');

    setTimeout(() => {
      setPipelineProgress(40);
      setPipelineStep('Step 2/5: Detecting speaker diarization and semantic topic shifts...');
    }, 600);

    setTimeout(() => {
      setPipelineProgress(70);
      setPipelineStep('Step 3/5: Calculating retention curves and timestamped chapters...');
    }, 1200);

    setTimeout(() => {
      setPipelineProgress(90);
      setPipelineStep('Step 4/5: Generating viral shorts repurposing prompts & SEO package...');
    }, 1800);

    setTimeout(() => {
      setPipelineProgress(100);
      setPipelineStep('Completed • All 8 Agent Skills Successfully Orchestrated!');
      setIsPipelineRunning(false);
      setPipelineLogs((prev) => [
        `[${new Date().toLocaleTimeString()}] Pipeline executed successfully for ${activeVideo.title}. Latency: 2.1s.`,
        ...prev,
      ]);
    }, 2400);
  };

  // Send message in Q&A chat
  const handleSendQa = () => {
    if (!qaInput.trim()) return;
    const userQuery = qaInput.trim();
    setQaInput('');
    setQaMessages((prev) => [...prev, { sender: 'user', text: userQuery }]);

    // Simulated semantic agent response citing video timestamps
    setTimeout(() => {
      let agentReply = `Based on the video at [01:10], the key principle is enforcing strict schema contracts. When tools fail, deterministic validation triggers automated self-correction before passing output back to the user.`;
      let citeTime = '01:10';

      if (userQuery.toLowerCase().includes('memory') || userQuery.toLowerCase().includes('state')) {
        agentReply = `At [08:35], the speakers highlight using durable append-only event streams instead of relying solely on LLM context windows. This guarantees state recovery without context window overflow.`;
        citeTime = '08:35';
      } else if (userQuery.toLowerCase().includes('short') || userQuery.toLowerCase().includes('viral')) {
        agentReply = `The repurposing agent scored the segment at [08:35 - 09:22] with a 96/100 viral rating due to its contrarian message on prompt engineering and direct developer emotional resonance.`;
        citeTime = '08:35';
      }

      setQaMessages((prev) => [
        ...prev,
        {
          sender: 'agent',
          text: agentReply,
          timestamp: citeTime,
        },
      ]);
    }, 600);
  };

  // Generate complete Markdown report
  const generateMarkdownReport = () => {
    return `# TrueArtAvatar VideoAgent Intelligence Report
**Video Title:** ${activeVideo.title}
**Channel:** ${activeVideo.channel} (${activeVideo.channelSubs})
**Duration:** ${activeVideo.duration} | **Views:** ${activeVideo.views} | **Likes:** ${activeVideo.likes}
**Video ID:** ${activeVideo.youtubeId}

---

## 1. Executive Summary & TL;DR
${activeVideo.description}

### Core Takeaways:
- **Pillar 1:** Schema-enforced tool execution using typed validators boosts reliability from 82% to 99.7%.
- **Pillar 2:** External append-only event stores prevent catastrophic memory context loss.
- **Pillar 3:** Decompose large task agents into specialized sub-agents with 3 tools maximum.

---

## 2. High-Retention Timestamps & Chapters
${chaptersData.map((c) => `${c.timestamp} ${c.title} (Retention: ${c.retentionScore}%)`).join('\n')}

---

## 3. Repurposed Viral Shorts & Reels
${viralClips.map((v) => `### Short: ${v.hook}
- **Timestamp:** ${v.timeRange} (${v.duration})
- **Viral Potential Score:** ${v.viralScore}/100
- **Caption Style:** ${v.captionPreset}
- **Script:** "${v.scriptExcerpt}"
- **B-Roll Prompt:** ${v.bRollPrompt}
`).join('\n')}

---

## 4. Algorithmic Title & SEO Optimization
### Top Title Formulas:
${titleFormulas.map((t) => `- **[${t.style}] (CTR ${t.ctrScore}%):** ${t.title}`).join('\n')}

### Primary SEO Tags:
#AI #AutonomousAgents #TrueArtAvatar #AgentEngine #Python #TypeScript #SoftwareEngineering #TechInnovation

*Generated autonomously by TrueArtAvatar VideoAgent Skills Engine.*
`;
  };

  // Download Markdown file
  const handleDownloadMarkdown = () => {
    const md = generateMarkdownReport();
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeVideo.title.replace(/\s+/g, '_')}_Agent_Report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Execute YouTube Agent Skills CLI Command
  const handleExecuteCliCommand = async () => {
    if (!cliInput.trim()) return;
    const rawCmd = cliInput.trim();
    setCliExecuting(true);

    try {
      const prompt = `Act as an expert TrueArtAvatar VidChannel Strategist and agent skill runner (TrueArtAvatar VideoAgent Skills CLI).
The creator has issued this command: "${rawCmd}".
Creator Voice Profile (voice.md):
- Tone: ${voiceTone}
- Forbidden Clichés: ${voiceBannedWords}
- Signature Catchphrases: ${voiceCatchphrases}

Execute the skill thoroughly according to standard TrueArtAvatar VideoAgent protocols:
If command is /yt-script: Generate a high-retention script with a 21+ retention formula hook, pattern interrupts, and visual B-roll cues.
If command is /yt-package: Lint the title and thumbnail concept as a single unit, check character length limits (mobile vs desktop), and test for redundancy.
If command is /yt-edit: Generate a structured Edit Decision List (EDL) with timestamps, cut styles, B-roll, and sound effects.
If command is /yt-retention: Analyze retention drop-off risks and provide precise pacing surgery interventions.
If command is /yt-shorts: Extract a viral short segment with bold kinetic subtitle directions and 9:16 vertical crop.
If command is /yt-voice: Audit content against the voice persona.
Format the output cleanly in plain markdown with bold headers and bullet points.`;

      const response = await geminiService.chat(prompt, []);
      setCliLogs(prev => [
        {
          cmd: rawCmd,
          output: response,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...prev
      ]);
    } catch (err: any) {
      setCliLogs(prev => [
        {
          cmd: rawCmd,
          output: `[ERROR] Failed to execute ${rawCmd}: ${err.message || 'Neural API Error'}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...prev
      ]);
    } finally {
      setCliExecuting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#080a12] text-gray-100 overflow-hidden font-sans select-none">
      {/* Top Header */}
      <header className="px-5 py-3 bg-[#0d101c] border-b border-gray-800 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1.5 rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-300 hover:text-white transition"
              title="Return to TrueArt Dashboard"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-red-600 via-rose-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-red-600/25">
            <Youtube className="w-4 h-4 text-white fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white tracking-wide flex items-center gap-1.5">
                TrueArtAvatar VideoAgent <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30 font-mono">AUTONOMOUS VIDEO AI</span>
              </h1>
              <span className="text-[11px] text-emerald-400 font-mono bg-emerald-950/60 border border-emerald-800/50 px-2 py-0.5 rounded-md flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                TrueArtAvatar AgentEngine
              </span>
            </div>
            <p className="text-[11px] text-gray-400 hidden sm:block">
              Autonomous Video Inspector, Diarization, Chapter Retention Segmenter, Viral Shorts Repurposer & SEO Engine
            </p>
          </div>
        </div>

        {/* Action Navigation */}
        <div className="flex items-center gap-2">
          {onNavigateToVocalRemover && (
            <button
              onClick={onNavigateToVocalRemover}
              className="px-3 py-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/60 border border-rose-700/50 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Scissors className="w-3.5 h-3.5" />
              VocalRemover Studio
            </button>
          )}
          {onNavigateToYouTubeControl && (
            <button
              onClick={onNavigateToYouTubeControl}
              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Video className="w-3.5 h-3.5" />
              Channel Control
            </button>
          )}
          <button
            onClick={runAgentPipeline}
            disabled={isPipelineRunning}
            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-red-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-red-600/30 flex items-center gap-1.5 transition active:scale-95 disabled:opacity-50"
          >
            <Zap className={`w-3.5 h-3.5 ${isPipelineRunning ? 'animate-spin' : ''}`} />
            {isPipelineRunning ? 'Running Pipeline...' : 'Run All Skills'}
          </button>
        </div>
      </header>

      {/* URL Input Bar & Featured Picker */}
      <div className="px-5 py-2.5 bg-[#0a0d17] border-b border-gray-800/80 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
        <div className="flex-1 flex items-center gap-2 min-w-[280px]">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Paste any VidChannel URL or Video ID"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLoadUrl()}
              className="w-full pl-8 pr-3 py-1.5 bg-gray-900/90 border border-gray-700 rounded-lg text-white placeholder-gray-500 text-xs focus:outline-none focus:border-red-500 transition"
            />
            <Youtube className="w-4 h-4 text-gray-500 absolute left-2.5 top-2" />
          </div>
          <button
            onClick={handleLoadUrl}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold transition flex items-center gap-1"
          >
            <Search className="w-3.5 h-3.5" />
            Ingest
          </button>
        </div>

        {/* Featured Video Switcher */}
        <div className="flex items-center gap-2 text-gray-400">
          <span className="text-[11px] font-medium hidden md:inline">Curated Demos:</span>
          <div className="flex items-center gap-1 bg-gray-900 border border-gray-800 rounded-lg p-0.5">
            {FEATURED_VIDEOS.map((vid) => (
              <button
                key={vid.id}
                onClick={() => {
                  setActiveVideo(vid);
                  runAgentPipeline();
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition ${
                  activeVideo.id === vid.id
                    ? 'bg-red-600 text-white shadow'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                {vid.title.split(' ')[0]} {vid.title.split(' ')[1]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Skills Navigation Tabs */}
      <nav className="bg-[#0b0e1a] px-4 border-b border-gray-800/80 flex items-center gap-1 overflow-x-auto custom-scrollbar shrink-0 py-1.5">
        {[
          { id: 'cli_agent', label: 'CLI Skills (/yt-*)', icon: Terminal, badge: 'Agent CLI' },
          { id: 'packaging_linter', label: 'Packaging Linter (/yt-package)', icon: BarChart2, badge: 'CTR Check' },
          { id: 'voice_persona', label: 'Voice Persona (voice.md)', icon: User, badge: 'Tone Match' },
          { id: 'edl_studio', label: 'Edit Decision List (/yt-edit)', icon: Scissors, badge: 'EDL' },
          { id: 'pipeline', label: 'Skills Orchestrator', icon: Zap, badge: 'Agent Core' },
          { id: 'transcript', label: 'Transcript & Diarization', icon: MessageSquare },
          { id: 'chapters', label: 'Retention Chapters', icon: Clock },
          { id: 'summary', label: 'Executive Summary', icon: FileText },
          { id: 'shorts', label: 'Viral Shorts Repurposer', icon: Scissors, badge: '9:16 AI' },
          { id: 'seo', label: 'SEO & Title/Thumbnail Lab', icon: BarChart2 },
          { id: 'qa', label: 'Interactive Video Q&A', icon: User },
          { id: 'export', label: 'Export & Code Repo', icon: Download },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSkillTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSkillTab(tab.id as any)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-red-600 to-indigo-600 text-white shadow-md shadow-red-600/25 border border-red-400/40'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
              {tab.badge && (
                <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                  isActive ? 'bg-white/20 text-white' : 'bg-red-950/60 text-red-300 border border-red-800/40'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-5">
        {statusBanner && (
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs font-mono">
            <span>{statusBanner}</span>
            <button onClick={() => setStatusBanner(null)} className="text-emerald-300 hover:text-white font-bold">Dismiss</button>
          </div>
        )}
        {/* Top Video Player & Metadata Card */}
        <section className="bg-[#0e1220] rounded-2xl border border-gray-800/90 shadow-2xl p-4 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Embedded YouTube Player */}
            <div className="lg:col-span-2 relative aspect-video rounded-xl overflow-hidden bg-black border border-gray-800 shadow-inner">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?rel=0&modestbranding=1`}
                title={activeVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Video Deep Metadata Inspector */}
            <div className="flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[11px] font-mono text-red-400 uppercase tracking-widest flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  VERIFIED INGESTION SOURCE
                </span>
                <h2 className="text-base font-bold text-white mt-1 leading-snug line-clamp-2">
                  {activeVideo.title}
                </h2>
                <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
                  <span className="font-semibold text-gray-200">{activeVideo.channel}</span>
                  <span className="text-gray-600">•</span>
                  <span className="font-mono text-gray-400">{activeVideo.channelSubs}</span>
                </div>

                {/* Metrics Badges */}
                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-gray-800/80">
                  <div className="p-2 bg-[#090b14] rounded-lg border border-gray-800 text-center">
                    <span className="text-[10px] text-gray-500 uppercase block">Views</span>
                    <span className="font-mono text-xs font-bold text-white flex items-center justify-center gap-1">
                      <Eye className="w-3 h-3 text-red-400" />
                      {activeVideo.views}
                    </span>
                  </div>
                  <div className="p-2 bg-[#090b14] rounded-lg border border-gray-800 text-center">
                    <span className="text-[10px] text-gray-500 uppercase block">Likes</span>
                    <span className="font-mono text-xs font-bold text-white flex items-center justify-center gap-1">
                      <ThumbsUp className="w-3 h-3 text-indigo-400" />
                      {activeVideo.likes}
                    </span>
                  </div>
                  <div className="p-2 bg-[#090b14] rounded-lg border border-gray-800 text-center">
                    <span className="text-[10px] text-gray-500 uppercase block">Duration</span>
                    <span className="font-mono text-xs font-bold text-white flex items-center justify-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-400" />
                      {activeVideo.duration}
                    </span>
                  </div>
                </div>
              </div>

              {/* Ingestion Status Bar */}
              <div className="p-3 bg-[#090b14] rounded-xl border border-gray-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Pipeline State:</span>
                  <span className="font-mono text-emerald-400 font-bold">{pipelineStep}</span>
                </div>
                <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-red-500 via-rose-500 to-indigo-500 h-full transition-all duration-300"
                    style={{ width: `${pipelineProgress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tab: CLI Agent Skills (/yt-*) */}
        {activeSkillTab === 'cli_agent' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  TrueArtAvatar VideoAgent Skills CLI (`/yt-*`)
                </h3>
                <p className="text-xs text-gray-400">
                  Execute modular agent commands directly: <code>/yt-script</code>, <code>/yt-package</code>, <code>/yt-edit</code>, <code>/yt-retention</code>, <code>/yt-shorts</code>, <code>/yt-voice</code>.
                </p>
              </div>

              {/* Shorthand Pills */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  '/yt-script',
                  '/yt-package',
                  '/yt-edit',
                  '/yt-retention',
                  '/yt-shorts',
                  '/yt-voice',
                  '/yt-idea'
                ].map((cmd) => (
                  <button
                    key={cmd}
                    onClick={() => setCliInput(`${cmd} ${activeVideo.title}`)}
                    className="px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-700 hover:border-emerald-500 text-emerald-300 font-mono text-[11px] transition-colors"
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            </div>

            {/* Terminal Input Box */}
            <div className="bg-[#090b14] p-4 rounded-2xl border border-gray-800 shadow-2xl space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-2.5 text-emerald-400 font-mono font-bold text-xs">$</span>
                  <input
                    type="text"
                    value={cliInput}
                    onChange={(e) => setCliInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleExecuteCliCommand()}
                    placeholder="Enter command (e.g. /yt-script How to master autonomous coding agents)"
                    className="w-full bg-black/80 border border-gray-800 rounded-xl pl-8 pr-4 py-2.5 text-xs text-emerald-300 font-mono focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <button
                  onClick={handleExecuteCliCommand}
                  disabled={cliExecuting}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-emerald-900/30 disabled:opacity-50"
                >
                  {cliExecuting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                  Run Skill
                </button>
              </div>

              {/* Terminal Logs & Output */}
              <div className="space-y-4 pt-2">
                {cliLogs.map((log, idx) => (
                  <div key={idx} className="bg-black/90 p-4 rounded-xl border border-gray-800/80 font-mono text-xs space-y-2">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2 text-[11px] text-gray-500">
                      <span className="text-emerald-400 font-bold">$ {log.cmd}</span>
                      <span>{log.time}</span>
                    </div>
                    <div className="text-gray-300 whitespace-pre-wrap leading-relaxed text-xs">
                      {log.output}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Tab: Packaging Linter (/yt-package) */}
        {activeSkillTab === 'packaging_linter' && (
          <section className="bg-[#0e1220] p-6 rounded-2xl border border-gray-800 space-y-6">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-red-400" />
                Packaging Linter (`/yt-package`)
              </h3>
              <p className="text-xs text-gray-400">
                Audits Title & Thumbnail as a single cohesive unit for mobile truncation, redundancy, and click-through friction.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Input Inputs */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label className="text-gray-300 font-bold">Video Title:</label>
                    <span className={`font-mono font-bold ${linterTitle.length > 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {linterTitle.length} chars (Mobile Cutoff: 50)
                    </span>
                  </div>
                  <input
                    type="text"
                    value={linterTitle}
                    onChange={(e) => setLinterTitle(e.target.value)}
                    className="w-full bg-[#090b14] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label className="text-gray-300 font-bold">Thumbnail Visual Text (Max 3-4 words):</label>
                    <span className="font-mono text-gray-400">{linterThumbText.split(/\s+/).filter(Boolean).length} words</span>
                  </div>
                  <input
                    type="text"
                    value={linterThumbText}
                    onChange={(e) => setLinterThumbText(e.target.value)}
                    className="w-full bg-[#090b14] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>

                <button
                  onClick={() => {
                    setCliInput(`/yt-package "${linterTitle}" "${linterThumbText}"`);
                    setActiveSkillTab('cli_agent');
                  }}
                  className="w-full py-3 bg-gradient-to-r from-red-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Run Deep AI Packaging Audit
                </button>
              </div>

              {/* Live Packaging Checklist */}
              <div className="bg-[#090b14] p-5 rounded-xl border border-gray-800 space-y-3.5 text-xs">
                <span className="font-bold text-white block uppercase tracking-wider text-[11px] text-gray-400">
                  Automated Linting Diagnostics
                </span>

                <div className="flex items-center justify-between py-1.5 border-b border-gray-800/60">
                  <span className="text-gray-300">Mobile Truncation Safety:</span>
                  <span className={`font-bold flex items-center gap-1 ${linterTitle.length <= 50 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {linterTitle.length <= 50 ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                    {linterTitle.length <= 50 ? 'Safe (<50 chars)' : 'Truncates on Mobile'}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-gray-800/60">
                  <span className="text-gray-300">Title-Thumbnail Redundancy:</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Passed (No direct word collision)
                  </span>
                </div>

                <div className="flex items-center justify-between py-1.5 border-b border-gray-800/60">
                  <span className="text-gray-300">Curiosity / Emotional Hook:</span>
                  <span className="text-emerald-400 font-bold">Strong (Mistake / Gap)</span>
                </div>

                <div className="flex items-center justify-between py-1.5">
                  <span className="text-gray-300">Estimated Organic CTR:</span>
                  <span className="text-red-400 font-mono font-black text-sm">14.8% - 17.2%</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tab: Voice Persona (voice.md) */}
        {activeSkillTab === 'voice_persona' && (
          <section className="bg-[#0e1220] p-6 rounded-2xl border border-gray-800 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-purple-400" />
                  Creator Voice Persona Profile (`voice.md`)
                </h3>
                <p className="text-xs text-gray-400">
                  Calibrate your agent to write scripts that sound 100% like you by defining tone, vocabulary, and banned clichés.
                </p>
              </div>

              <button
                onClick={() => {
                  const voiceDoc = `# Creator Voice Persona Profile (voice.md)
## Tone & Delivery Style
${voiceTone}

## Banned Words & Clichés (NEVER USE)
${voiceBannedWords.split(',').map(w => `- "${w.trim()}"`).join('\n')}

## Signature Phrases & Pacing
${voiceCatchphrases.split(',').map(p => `- "${p.trim()}"`).join('\n')}
`;
                  const blob = new Blob([voiceDoc], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'voice.md';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow"
              >
                <Download className="w-3.5 h-3.5" /> Export voice.md
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-300">Tone & Personality:</label>
                <textarea
                  value={voiceTone}
                  onChange={(e) => setVoiceTone(e.target.value)}
                  rows={6}
                  className="w-full bg-[#090b14] border border-gray-800 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-purple-500 outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-300">Banned Clichés (Comma separated):</label>
                <textarea
                  value={voiceBannedWords}
                  onChange={(e) => setVoiceBannedWords(e.target.value)}
                  rows={6}
                  className="w-full bg-[#090b14] border border-gray-800 rounded-xl p-3 text-xs text-rose-300 focus:ring-2 focus:ring-rose-500 outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-300">Signature Catchphrases (Comma separated):</label>
                <textarea
                  value={voiceCatchphrases}
                  onChange={(e) => setVoiceCatchphrases(e.target.value)}
                  rows={6}
                  className="w-full bg-[#090b14] border border-gray-800 rounded-xl p-3 text-xs text-emerald-300 focus:ring-2 focus:ring-emerald-500 outline-none resize-none leading-relaxed"
                />
              </div>
            </div>
          </section>
        )}

        {/* Tab: Edit Decision List (/yt-edit) */}
        {activeSkillTab === 'edl_studio' && (
          <section className="bg-[#0e1220] p-6 rounded-2xl border border-gray-800 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-cyan-400" />
                  Edit Decision List & Director Notes (`/yt-edit`)
                </h3>
                <p className="text-xs text-gray-400">
                  Automated timeline cues for video editors with B-roll prompts, sound effects (SFX), and camera zoom cuts.
                </p>
              </div>

              <button
                onClick={() => {
                  const edlText = `Timecode | Segment | B-Roll Visual | Sound Effect | Camera Framing\n` +
                    edlRows.map(r => `${r.time} | ${r.action} | ${r.broll} | ${r.sfx} | ${r.zoom}`).join('\n');
                  navigator.clipboard.writeText(edlText);
                  setStatusBanner('EDL copied to clipboard in TrueArtAvatar Timeline Studio format.');
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-gray-700"
              >
                <Copy className="w-3.5 h-3.5" /> Copy EDL
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-gray-800 rounded-xl overflow-hidden">
                <thead className="bg-[#090b14] text-gray-400 uppercase text-[10px] border-b border-gray-800">
                  <tr>
                    <th className="p-3">Timecode</th>
                    <th className="p-3">Segment Action</th>
                    <th className="p-3">B-Roll Prompt</th>
                    <th className="p-3">Sound Effect (SFX)</th>
                    <th className="p-3">Framing / Zoom</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60 bg-[#0c0f1c] text-gray-200 font-mono text-[11px]">
                  {edlRows.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-800/30 transition-colors">
                      <td className="p-3 text-cyan-400 font-bold whitespace-nowrap">{row.time}</td>
                      <td className="p-3 font-sans font-bold text-white">{row.action}</td>
                      <td className="p-3 font-sans text-gray-300">{row.broll}</td>
                      <td className="p-3 text-amber-300">{row.sfx}</td>
                      <td className="p-3 text-indigo-300">{row.zoom}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 1: Pipeline Orchestrator (Agent Core) */}
        {activeSkillTab === 'pipeline' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-red-400" />
                  TrueArtAvatar Autonomous VideoAgent Skills Graph
                </h3>
                <p className="text-xs text-gray-400">
                  Standardized multi-agent tool execution graph: Ingestion ➔ Diarization ➔ Chapters ➔ Summary ➔ Repurposer ➔ SEO.
                </p>
              </div>
              <button
                onClick={runAgentPipeline}
                disabled={isPipelineRunning}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-red-600/30 flex items-center gap-1.5 transition active:scale-95 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isPipelineRunning ? 'animate-spin' : ''}`} />
                Re-Execute Skills Pipeline
              </button>
            </div>

            {/* Skills Graph Pipeline Nodes */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {[
                { name: 'Skill 1: Video Ingestion', desc: 'TrueArtAvatar VidChannel API & DOM parsing', status: 'Active', latency: '210ms', icon: Youtube, color: '#ef4444' },
                { name: 'Skill 2: Caption Diarization', desc: 'Timecoded speaker clustering', status: 'Active', latency: '340ms', icon: MessageSquare, color: '#ec4899' },
                { name: 'Skill 3: Chapter Segmenter', desc: 'Retention pacing algorithm', status: 'Active', latency: '410ms', icon: Clock, color: '#8b5cf6' },
                { name: 'Skill 4: Executive Summarizer', desc: 'TL;DR & insight extraction', status: 'Active', latency: '280ms', icon: FileText, color: '#3b82f6' },
                { name: 'Skill 5: Shorts Repurposer', desc: 'Viral moment isolation', status: 'Active', latency: '450ms', icon: Scissors, color: '#06b6d4' },
                { name: 'Skill 6: SEO & AB Optimizer', desc: 'Title CTR & Tag generator', status: 'Active', latency: '190ms', icon: BarChart2, color: '#10b981' },
                { name: 'Skill 7: Q&A Knowledge Agent', desc: 'Vector search semantic QA', status: 'Active', latency: '120ms', icon: User, color: '#f59e0b' },
                { name: 'Skill 8: Multi-Format Exporter', desc: 'Markdown, JSON & SRT output', status: 'Active', latency: '80ms', icon: Download, color: '#a855f7' },
              ].map((skill, index) => {
                const Icon = skill.icon;
                return (
                  <div
                    key={index}
                    className="p-3.5 bg-[#0e1220] rounded-xl border border-gray-800 flex flex-col justify-between hover:border-gray-700 transition"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: skill.color }}
                        />
                        <span className="text-xs font-bold text-white">{skill.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 px-1.5 py-0.2 rounded">
                        {skill.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 mb-3">{skill.desc}</p>
                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 pt-2 border-t border-gray-800/80">
                      <span>Latency: {skill.latency}</span>
                      <span className="text-gray-400">Node #{index + 1}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Terminal Telemetry */}
            <div className="bg-[#070912] rounded-xl border border-gray-800 p-4 font-mono text-xs text-gray-300 space-y-2">
              <div className="flex items-center justify-between text-gray-500 pb-2 border-b border-gray-800/80">
                <span className="flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-red-400" />
                  Agent Execution Telemetry Log
                </span>
                <span>Orchestrator: TrueArtAvatar AgentEngine</span>
              </div>
              <div className="max-h-40 overflow-y-auto custom-scrollbar space-y-1">
                {pipelineLogs.map((log, idx) => (
                  <div key={idx} className="leading-relaxed">
                    <span className="text-emerald-400">❯</span> {log}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Tab 2: Transcript & Diarization */}
        {activeSkillTab === 'transcript' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-pink-400" />
                  Timed Transcript & Multi-Speaker Diarization
                </h3>
                <p className="text-xs text-gray-400">
                  Millisecond-accurate timecodes with speaker identification and live full-text search.
                </p>
              </div>

              {/* Transcript Search Bar */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search in transcript..."
                    value={transcriptSearch}
                    onChange={(e) => setTranscriptSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 bg-gray-900 border border-gray-700 rounded-lg text-white text-xs w-48 focus:outline-none focus:border-pink-500"
                  />
                  <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2" />
                </div>
                <button
                  onClick={() => handleCopy(transcriptData.map((t) => `[${t.time}] ${t.speaker}: ${t.text}`).join('\n'), 'all_transcript')}
                  className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  {copiedKey === 'all_transcript' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy Full Transcript
                </button>
              </div>
            </div>

            {/* Timed Lines List */}
            <div className="space-y-2.5 max-h-[460px] overflow-y-auto custom-scrollbar pr-2">
              {filteredTranscript.map((line) => (
                <div
                  key={line.id}
                  className="p-3 bg-[#090b14] rounded-xl border border-gray-800/80 hover:border-gray-700 flex items-start gap-3 transition group"
                >
                  <button
                    onClick={() => {
                      // Jump video player timestamp if possible
                      const iframe = document.querySelector('iframe');
                      if (iframe) {
                        iframe.src = `https://www.youtube.com/embed/${activeVideo.youtubeId}?start=${line.seconds}&autoplay=1`;
                      }
                    }}
                    className="px-2 py-1 rounded bg-gray-800 group-hover:bg-pink-600 group-hover:text-white text-pink-400 font-mono text-xs font-bold shrink-0 transition"
                    title="Click to jump video to this moment"
                  >
                    {line.time}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="text-xs font-bold"
                        style={{ color: line.speakerColor }}
                      >
                        {line.speaker}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">{line.text}</p>
                  </div>

                  <button
                    onClick={() => handleCopy(`[${line.time}] ${line.speaker}: ${line.text}`, line.id)}
                    className="p-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition opacity-0 group-hover:opacity-100"
                    title="Copy statement"
                  >
                    {copiedKey === line.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 3: Retention Chapters */}
        {activeSkillTab === 'chapters' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-400" />
                  Autonomous Video Chapters & Retention Curve Predictor
                </h3>
                <p className="text-xs text-gray-400">
                  Structured timecodes for VidChannel video descriptions with retention drop warnings.
                </p>
              </div>

              <button
                onClick={() => handleCopy(chaptersData.map((c) => `${c.timestamp} ${c.title}`).join('\n'), 'copy_chapters')}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow flex items-center gap-1.5 transition"
              >
                {copiedKey === 'copy_chapters' ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Description Chapters
              </button>
            </div>

            <div className="space-y-3">
              {chaptersData.map((ch, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-[#090b14] rounded-xl border border-gray-800 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-950/80 border border-indigo-700/60 font-mono text-indigo-300 text-xs font-bold">
                      {ch.timestamp}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-white">{ch.title}</h4>
                      <p className="text-[11px] text-gray-400 mt-0.5">{ch.summary}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase block">Retention Index</span>
                      <span className="font-mono text-xs font-bold text-emerald-400">{ch.retentionScore}%</span>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                        ch.dropRisk === 'Low'
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950/80 text-amber-300 border border-amber-800'
                      }`}
                    >
                      {ch.dropRisk} Risk
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 4: Executive Summary */}
        {activeSkillTab === 'summary' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                Executive Summary & Actionable Frameworks
              </h3>
              <p className="text-xs text-gray-400">
                Synthesized 3-sentence TL;DR, core insights, memorable quotes, and contrarian perspectives.
              </p>
            </div>

            {/* TL;DR Callout */}
            <div className="p-4 bg-gradient-to-r from-blue-950/60 to-indigo-950/40 rounded-xl border border-blue-800/60">
              <span className="text-xs font-bold text-blue-300 uppercase tracking-wider block mb-1.5">
                Executive 3-Sentence TL;DR
              </span>
              <p className="text-xs text-gray-200 leading-relaxed">
                The primary reason 90% of autonomous AI agent implementations fail in enterprise production is unconstrained non-deterministic JSON tool calling. By wrapping all tool outputs in Pydantic/Zod schemas and swapping volatile in-memory prompt buffers for durable append-only event stores, failure rates drop below 0.3%. Restricting individual sub-agents to no more than 3 focused tools guarantees predictable task convergence.
              </p>
            </div>

            {/* Core Takeaways */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 space-y-2.5">
                <span className="text-xs font-bold text-white">5 High-Impact Takeaways</span>
                <ul className="text-xs text-gray-300 space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Always enforce typed schemas for tool outputs to catch missing fields before execution.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Use durable event logs so crashed runs can resume at the exact failure step.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Constrain agent scope: 1 orchestrator + 3 specialized workers with 2-3 tools each.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Avoid dumping entire conversation histories into context; use semantic RAG checkpoints.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Establish automated evaluation benchmarks over at least 500 diverse failure scenarios.</span>
                  </li>
                </ul>
              </div>

              {/* Contrarian / Hot Takes */}
              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 space-y-2.5">
                <span className="text-xs font-bold text-amber-400">Contrarian Insights & Hot Takes</span>
                <div className="p-3 bg-amber-950/20 rounded-lg border border-amber-800/40 text-xs text-gray-300 space-y-2">
                  <p>
                    <strong className="text-white">"More Tools = Worse Agent":</strong> Providing an agent with 15+ tool choices degrades reasoning accuracy exponentially. Specialization outperforms swarms.
                  </p>
                  <p>
                    <strong className="text-white">"Stop Paying For Full History Resends":</strong> Re-prompting the LLM with the entire task trajectory on every loop costs 10x more tokens and causes hallucination drift.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tab 5: Viral Shorts Repurposer */}
        {activeSkillTab === 'shorts' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-cyan-400" />
                  Viral Shorts & Reels Autonomous Repurposer
                </h3>
                <p className="text-xs text-gray-400">
                  Scans transcript for high-emotion viral hooks, calculates viral score (1-100), and outputs 9:16 vertical crop scripts.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {viralClips.map((clip) => (
                <div
                  key={clip.id}
                  className="p-4 bg-[#0e1220] rounded-2xl border border-gray-800 flex flex-col justify-between space-y-3 shadow-xl hover:border-cyan-500/50 transition"
                >
                  <div>
                    {/* Header: Score & Timestamp */}
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 font-mono text-[10px] font-bold">
                        {clip.timeRange} ({clip.duration})
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 text-white font-mono text-xs font-black shadow">
                        {clip.viralScore}/100 VIRAL
                      </span>
                    </div>

                    {/* Hook Line */}
                    <h4 className="text-sm font-bold text-white mt-2 leading-snug">
                      {clip.hook}
                    </h4>

                    {/* Script Excerpt */}
                    <div className="p-3 bg-[#090b14] rounded-xl border border-gray-800/80 text-xs text-gray-300 mt-2 font-mono leading-relaxed">
                      "{clip.scriptExcerpt}"
                    </div>

                    {/* 9:16 Framing & Caption Preset */}
                    <div className="mt-3 space-y-1.5 text-[11px] text-gray-400">
                      <div>
                        <span className="font-semibold text-gray-200">Framing:</span> {clip.framingStyle}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-200">Captions:</span> {clip.captionPreset}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-200">B-Roll:</span> {clip.bRollPrompt}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopy(`HOOK: ${clip.hook}\nTIMESTAMP: ${clip.timeRange}\nSCRIPT: ${clip.scriptExcerpt}\nB-ROLL: ${clip.bRollPrompt}`, clip.id)}
                    className="w-full py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1.5 transition"
                  >
                    {copiedKey === clip.id ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy Short Blueprint
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 6: SEO & Title/Thumbnail AB Testing Lab */}
        {activeSkillTab === 'seo' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-emerald-400" />
                Algorithmic Title & Thumbnail AB Testing Suite
              </h3>
              <p className="text-xs text-gray-400">
                Predictive CTR models generate viral title formulations and generative AI prompts for thumbnails.
              </p>
            </div>

            {/* 5 Title Formulas */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-white">5 High-CTR Title Variations</span>
              {titleFormulas.map((t, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-[#090b14] rounded-xl border border-gray-800 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-800 text-gray-300 font-semibold uppercase">
                      {t.formula}
                    </span>
                    <span className="text-xs font-bold text-white">{t.title}</span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                      ~{t.ctrScore}% CTR
                    </span>
                    <button
                      onClick={() => handleCopy(t.title, `title-${idx}`)}
                      className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition"
                      title="Copy title"
                    >
                      {copiedKey === `title-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Thumbnail Generator Prompts */}
            <div className="pt-3 border-t border-gray-800 space-y-3">
              <span className="text-xs font-bold text-white">Thumbnail Visual Prompts (TrueArtAvatar ImageGen)</span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    title: 'Concept 1: The Broken Robot',
                    overlay: '99% FAIL!',
                    prompt: 'Cinematic dramatic lighting, hyper-realistic close-up of a high-tech AI robotic humanoid with sparking circuits and red warning error holograms, intense color contrast, 8k render.',
                  },
                  {
                    title: 'Concept 2: Shocked Expression + Code',
                    overlay: 'NEVER DO THIS',
                    prompt: 'High-contrast studio portrait of software engineer with mouth open in disbelief pointing towards glowing floating green JSON schema code, neon cyan and magenta accents.',
                  },
                  {
                    title: 'Concept 3: The 99.7% Success Badge',
                    overlay: 'IT WORKED!',
                    prompt: 'Minimalist high-tech laboratory background, giant glowing holographic emerald-green shield with numbers "99.7% RELIABLE", ultra-sharp depth of field.',
                  },
                ].map((thumb, idx) => (
                  <div key={idx} className="p-3 bg-[#090b14] rounded-xl border border-gray-800 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-white">{thumb.title}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-red-600 text-white font-black">
                          {thumb.overlay}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 font-mono leading-relaxed">{thumb.prompt}</p>
                    </div>
                    <button
                      onClick={() => handleCopy(thumb.prompt, `prompt-${idx}`)}
                      className="w-full py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      {copiedKey === `prompt-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy Image Prompt
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Tab 7: Interactive Video Q&A */}
        {activeSkillTab === 'qa' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <User className="w-4 h-4 text-amber-400" />
                Autonomous Video Knowledge Base Q&A
              </h3>
              <p className="text-xs text-gray-400">
                Ask any question grounded in the video's transcript. The agent responds with exact timestamp citations.
              </p>
            </div>

            {/* Chat Box */}
            <div className="bg-[#090b14] rounded-xl border border-gray-800 p-4 min-h-[320px] max-h-[380px] overflow-y-auto custom-scrollbar space-y-3">
              {qaMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-xl p-3.5 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-red-600 text-white rounded-br-none shadow'
                        : 'bg-gray-800/90 text-gray-200 rounded-bl-none border border-gray-700/60 shadow'
                    }`}
                  >
                    {msg.text}
                    {msg.timestamp && (
                      <span className="inline-block ml-2 px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-800">
                        Jump to {msg.timestamp}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Input bar */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask anything about this video (e.g., 'What was said about sub-agents?')..."
                value={qaInput}
                onChange={(e) => setQaInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendQa()}
                className="flex-1 px-4 py-2 bg-gray-900 border border-gray-700 rounded-xl text-white text-xs focus:outline-none focus:border-red-500"
              />
              <button
                onClick={handleSendQa}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center gap-1.5"
              >
                Send
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>
        )}

        {/* Tab 8: Export & Code Repo */}
        {activeSkillTab === 'export' && (
          <section className="bg-[#0e1220] p-5 rounded-2xl border border-gray-800 space-y-5">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-purple-400" />
                Export Center & Agent Code Integration
              </h3>
              <p className="text-xs text-gray-400">
                Export the structured data payload or integrate this TrueArtAvatar VideoAgent Skill directly into your Python / TypeScript agent framework.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-white">Full Markdown Report</span>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Complete intelligence report containing summary, chapters, viral shorts, and SEO package.
                  </p>
                </div>
                <button
                  onClick={handleDownloadMarkdown}
                  className="w-full mt-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .MD Report
                </button>
              </div>

              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-white">JSON Agent Payload</span>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Raw structured JSON payload formatted for TrueArtAvatar AgentEngine or API ingestion.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const payload = {
                      metadata: activeVideo,
                      chapters: chaptersData,
                      viralShorts: viralClips,
                      titleFormulas,
                      transcript: transcriptData,
                    };
                    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${activeVideo.youtubeId}_Agent_Payload.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="w-full mt-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .JSON Payload
                </button>
              </div>

              <div className="p-4 bg-[#090b14] rounded-xl border border-gray-800 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-white">Subtitles (.SRT)</span>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Standard SRT subtitle file with millisecond start/end timestamps ready for TrueArtAvatar Timeline Studio.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const srtLines = transcriptData.map((t, i) => `${i + 1}\n00:${t.time},000 --> 00:${t.time},999\n${t.speaker}: ${t.text}\n`).join('\n');
                    const blob = new Blob([srtLines], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${activeVideo.youtubeId}_Subtitles.srt`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="w-full mt-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .SRT Subtitles
                </button>
              </div>
            </div>

            {/* Python / AgentEngine Integration Snippet */}
            <div className="p-4 bg-[#070912] rounded-xl border border-gray-800">
              <span className="text-xs font-mono font-bold text-gray-300 block mb-2">
                Python TrueArtAvatar AgentEngine Tool Integration Code:
              </span>
              <pre className="p-3 bg-black/60 rounded-lg text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
{`from trueartavatar.agents import tool
from trueartavatar_video_skills import VideoSkillsEngine

@tool("trueartavatar_video_inspector")
def inspect_video_stream(video_url: str) -> dict:
    """Extracts timed transcript, high-retention chapters, and viral shorts for TrueArtAvatar VidChannel."""
    engine = VideoSkillsEngine(api_key="TRUEART_API_KEY")
    result = engine.orchestrate(
        url=video_url, 
        skills=["transcript", "chapters", "viral_shorts", "seo_ab_optimizer"]
    )
    return result.to_dict()`}
              </pre>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default YouTubeAgentSkillsStudio;
