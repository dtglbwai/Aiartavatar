import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Play,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Globe,
  Send,
  Download,
  Copy,
  Check,
  ShieldCheck,
  Users,
  Calendar,
  MessageSquare,
  GitBranch,
  Image as ImageIcon,
  Wand2,
  Plus,
  ExternalLink,
  UserCheck,
  Database,
} from 'lucide-react';
import { PROJECT_OWNERSHIP_CODE, PROJECT_OWNER_EMAIL } from '../constants';
import { safeExternalUrl } from '../utils/clientSecurity';

interface SocialMediaAgentTeamStudioProps {
  onBack?: () => void;
}

type StudioTab = 'orchestrator' | 'graph' | 'drafts' | 'engagement';
type ArchitectureStack = 'turnkey_draft' | 'state_graph' | 'nocode_pipeline';
type AgentStatus = 'idle' | 'running' | 'completed' | 'awaiting_approval' | 'error';

interface AgentNodeInfo {
  id: string;
  role: string;
  responsibility: string;
  status: AgentStatus;
  outputSummary: string;
  ioContract: string;
}

interface TrendTopic {
  topic: string;
  momentum: string;
  angle: string;
}

interface GroundingSource {
  uri: string;
  title: string;
}

interface PlatformDraft {
  id: string;
  platform: string;
  format: string;
  hook: string;
  body: string;
  cta: string;
  hashtags: string[];
  recommendedSlot: string;
  visualHeadline: string;
  visualSubline: string;
  visualPrompt: string;
  aspectRatio: string;
  approvalState: 'draft' | 'approved' | 'scheduled' | 'published';
  generatedBackdropUrl?: string;
}

interface EngagementItem {
  id: string;
  platform: string;
  channelType: 'Comment' | 'DM';
  authorHandle: string;
  messageText: string;
  receivedAt: string;
  status: 'untriaged' | 'triaging' | 'triaged' | 'replied' | 'escalated';
  intent?: string;
  confidence?: number;
  crmRoute?: string;
  requiresHumanApproval?: boolean;
  suggestedReply?: string;
  reasoning?: string;
}

interface CrmLead {
  id: string;
  handle: string;
  platform: string;
  intent: string;
  summary: string;
  routedAt: string;
  stage: 'Qualified Lead' | 'Demo Requested' | 'Support Escalated';
}

const ALL_PLATFORMS = ['Microblog Feed', 'Executive Network', 'Visual Carousel', 'Short Video'] as const;

const INITIAL_AGENTS: AgentNodeInfo[] = [
  {
    id: 'orchestrator',
    role: 'Master / Orchestrator Agent',
    responsibility: 'Decomposes high-level user goals into platform deliverables and enforces human approval gates.',
    status: 'idle',
    outputSummary: 'Ready to interpret campaign brief.',
    ioContract: 'Goal + Brand Voice -> Delegation Plan & State Graph',
  },
  {
    id: 'research',
    role: 'Research & Trend Agent',
    responsibility: 'Scans web sources, niche forums, and competitor positioning for rising keywords and angles.',
    status: 'idle',
    outputSummary: 'Awaiting campaign topic.',
    ioContract: 'Campaign Topic -> Trends + Keywords + Citations',
  },
  {
    id: 'copywriters',
    role: 'Platform Copywriter Agents',
    responsibility: 'Tailors hooks, body copy, and CTAs natively for Microblog Feed, Executive Network, Visual Carousel, and Short Video.',
    status: 'idle',
    outputSummary: 'Awaiting research brief.',
    ioContract: 'Trends + Platform Rules -> Native Multi-Channel Drafts',
  },
  {
    id: 'visual',
    role: 'Visual / Media Agent',
    responsibility: 'Generates platform-sized campaign graphics, art direction, and diffusion image prompts.',
    status: 'idle',
    outputSummary: 'Awaiting draft visual specifications.',
    ioContract: 'Copy + Brand Palette -> Aspect-Matched Visual Assets',
  },
  {
    id: 'scheduler',
    role: 'Scheduling & Publishing Agent',
    responsibility: 'Queues approved assets into optimal time slots with Draft Mode guardrails and webhook export.',
    status: 'idle',
    outputSummary: 'Draft Mode guardrails active.',
    ioContract: 'Approved Drafts -> Scheduled Queue / API Payload',
  },
  {
    id: 'engagement',
    role: 'Engagement & DM Agent',
    responsibility: 'Classifies comments and DMs, drafts replies, routes high-intent leads to CRM, and escalates sensitive issues.',
    status: 'idle',
    outputSummary: 'Monitoring 4 active inbox messages.',
    ioContract: 'Inbound Message -> Intent + CRM Route + Draft Reply',
  },
];

const INITIAL_DRAFTS: PlatformDraft[] = [
  {
    id: 'draft-x',
    platform: 'Microblog Feed',
    format: 'Concise Launch Thread',
    hook: 'Most social workflows break because one prompt tries to do research, copy, design, and CRM triage.',
    body: 'We split the lifecycle across 6 specialized agents under a single orchestrator—with mandatory Draft Mode before anything ships.\n\n1/ Research scans live topics\n2/ Copywriters adapt per channel\n3/ Engagement routes leads straight to CRM',
    cta: 'See the multi-agent architecture live.',
    hashtags: ['#AIAgents', '#SocialOps', '#WorkflowAutomation'],
    recommendedSlot: 'Tue · 09:30 AM',
    visualHeadline: '6 Specialized Agents. One Orchestrator.',
    visualSubline: 'Draft-mode guardrails from research to CRM triage.',
    visualPrompt: 'Minimalist dark slate studio graphic showing six connected geometric nodes and crisp typography',
    aspectRatio: '16:9',
    approvalState: 'draft',
  },
  {
    id: 'draft-li',
    platform: 'Executive Network',
    format: 'Executive Breakdown',
    hook: 'How AI-native marketing teams separate orchestration from execution.',
    body: 'Treating social media as a single copywriting prompt produces generic posts. High-performing teams deploy a coordinated agent graph:\n\n• Research & Trend Agent: surfaces competitor gaps and live search signals.\n• Channel Copywriters: adapt tone natively for executive depth vs. short-post brevity.\n• Human Approval Gate: keeps every scheduled asset in Draft Mode until signed off.\n• Engagement Agent: routes high-intent DMs directly to Sales CRM.',
    cta: 'How is your team balancing autonomy with human review?',
    hashtags: ['#MarketingEngineering', '#MultiAgentSystems', '#B2BGrowth'],
    recommendedSlot: 'Wed · 08:45 AM',
    visualHeadline: 'The AI-Native Social Stack',
    visualSubline: 'Research · Copy · Visuals · Human Approval · CRM Routing',
    visualPrompt: 'Editorial architectural diagram of an enterprise marketing workflow on deep slate background',
    aspectRatio: '1:1',
    approvalState: 'draft',
  },
  {
    id: 'draft-ig',
    platform: 'Visual Carousel',
    format: 'Visual Carousel (5 Slides)',
    hook: 'Stop writing the same caption for four different algorithms.',
    body: 'Slide 1: Why single-prompt social tools sound robotic\nSlide 2: Dedicated Trend & Keyword Agent\nSlide 3: Native Visual & Copy Adaptation\nSlide 4: Draft Mode Guardrails\nSlide 5: Auto-triaging DMs into leads',
    cta: 'Save this workflow blueprint for your next launch week.',
    hashtags: ['#CreatorWorkflow', '#SocialStrategy', '#ContentSystems'],
    recommendedSlot: 'Thu · 12:15 PM',
    visualHeadline: '6 Agents Behind Every Post',
    visualSubline: 'Swipe the full multi-agent publishing pipeline.',
    visualPrompt: 'Clean bold editorial poster card with deep slate canvas and sky blue accent geometry',
    aspectRatio: '1:1',
    approvalState: 'draft',
  },
  {
    id: 'draft-tt',
    platform: 'Short Video',
    format: '45s Short Script',
    hook: '[0–3s Visual Hook]: Watch 6 AI agents build an entire launch week in 20 seconds.',
    body: '[03–15s]: Master orchestrator delegates live web research first, then passes keywords to channel-specific copywriters.\n[15–30s]: Nothing posts automatically without your click in Draft Mode.\n[30–45s]: Comment triage flags buyers and escalates edge cases.',
    cta: 'Comment "AGENT" if you want the workflow structure.',
    hashtags: ['#AITools', '#MarketingWorkflow', '#TechBreakdown'],
    recommendedSlot: 'Fri · 05:30 PM',
    visualHeadline: 'Watch 6 Agents Run a Launch',
    visualSubline: 'From trend scan to DM lead capture.',
    visualPrompt: 'Vertical 9:16 sleek studio frame with crisp kinetic headline layout',
    aspectRatio: '9:16',
    approvalState: 'draft',
  },
];

const INITIAL_INBOX: EngagementItem[] = [
  {
    id: 'msg-1',
    platform: 'Executive Network',
    channelType: 'DM',
    authorHandle: 'maya.patel.ops',
    messageText: 'We have a 12-person marketing team and want to integrate Draft Mode approval + CRM lead routing across 4 regional brand accounts. Do you support custom webhook exports and team seats?',
    receivedAt: '4m ago',
    status: 'untriaged',
  },
  {
    id: 'msg-2',
    platform: 'Microblog Feed',
    channelType: 'Comment',
    authorHandle: '@dev_marcus',
    messageText: 'Does the Research Agent use live web search grounding or only static training weights?',
    receivedAt: '18m ago',
    status: 'untriaged',
  },
  {
    id: 'msg-3',
    platform: 'Visual Carousel',
    channelType: 'DM',
    authorHandle: '@studio_nordic',
    messageText: 'Urgent: We saw an unauthorized reseller claiming to license your enterprise plan and threatening chargebacks. Please escalate to someone on your legal/billing team.',
    receivedAt: '32m ago',
    status: 'untriaged',
  },
  {
    id: 'msg-4',
    platform: 'Short Video',
    channelType: 'Comment',
    authorHandle: '@kyle_builds',
    messageText: 'Cleanest separation between copywriting and human approval guardrails I have seen this year.',
    receivedAt: '1h ago',
    status: 'untriaged',
  },
];

const STATUS_DISPLAY: Record<AgentStatus, { label: string; colorClass: string }> = {
  idle: { label: 'Standby', colorClass: 'text-slate-400' },
  running: { label: 'Executing', colorClass: 'text-sky-400' },
  completed: { label: 'Completed', colorClass: 'text-emerald-400' },
  awaiting_approval: { label: 'Draft Gate Active', colorClass: 'text-amber-400' },
  error: { label: 'Attention Needed', colorClass: 'text-rose-400' },
};

export const SocialMediaAgentTeamStudio: React.FC<SocialMediaAgentTeamStudioProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('orchestrator');
  const [architectureStack, setArchitectureStack] = useState<ArchitectureStack>('turnkey_draft');

  // Campaign Brief State
  const [campaignGoal, setCampaignGoal] = useState<string>(
    'Promote our new multi-agent workflow feature this week to product founders and growth teams'
  );
  const [brandName, setBrandName] = useState<string>('TrueArtAvatar');
  const [targetAudience, setTargetAudience] = useState<string>(
    'SaaS founders, creator-led studios, and B2B growth engineers'
  );
  const [brandVoice, setBrandVoice] = useState<string>(
    'Crisp, technical, evidence-backed, zero marketing fluff'
  );
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([...ALL_PLATFORMS]);
  const [useLiveSearch, setUseLiveSearch] = useState<boolean>(true);
  const [draftModeGuardrail, setDraftModeGuardrail] = useState<boolean>(true);

  // Execution & Agent State
  const [isOrchestrating, setIsOrchestrating] = useState<boolean>(false);
  const [orchestrationError, setOrchestrationError] = useState<string | null>(null);
  const [agents, setAgents] = useState<AgentNodeInfo[]>(INITIAL_AGENTS);
  const [selectedGraphAgentId, setSelectedGraphAgentId] = useState<string>('orchestrator');
  const [campaignTitle, setCampaignTitle] = useState<string>('Multi-Agent Feature Launch Sprint');
  const [orchestratorSummary, setOrchestratorSummary] = useState<string>(
    'Master Orchestrator configured with 6 specialized agents and mandatory Draft Mode human approval prior to publishing.'
  );
  const [delegationSteps, setDelegationSteps] = useState<
    { agent: string; task: string; deliverable: string }[]
  >([
    { agent: 'Research & Trend Agent', task: 'Analyze live AI workflow & social automation topics', deliverable: '4 trend angles + 6 keywords' },
    { agent: 'Copywriter Agents', task: 'Draft native posts for Microblog, Executive, Visual, Short Video', deliverable: '4 platform-tailored drafts' },
    { agent: 'Visual / Media Agent', task: 'Compose aspect-matched visual assets & prompts', deliverable: '4 graphic layouts' },
    { agent: 'Scheduling Agent', task: 'Assign non-overlapping launch slots under Draft Mode', deliverable: 'Weekly publishing queue' },
  ]);
  const [trendingTopics, setTrendingTopics] = useState<TrendTopic[]>([
    { topic: 'Human-in-the-Loop AI Guardrails', momentum: 'Rising', angle: 'Why Draft Mode outperforms blind auto-posting for brand trust' },
    { topic: 'Specialized Agent Graphs vs. Monolithic Prompts', momentum: 'High Signal', angle: 'Separating trend research from platform-native copywriting' },
    { topic: 'Social DM Lead Capture Automation', momentum: 'Growing', angle: 'Routing high-intent inbound comments directly to CRM queues' },
  ]);
  const [keywords, setKeywords] = useState<string[]>([
    'multi-agent social ops',
    'draft mode AI workflow',
    'automated DM lead routing',
    'platform-native copywriting',
  ]);
  const [competitorGap, setCompetitorGap] = useState<string>(
    'Most scheduling tools still treat AI as a single generic caption box instead of a coordinated research, visual, approval, and engagement loop.'
  );
  const [groundingSources, setGroundingSources] = useState<GroundingSource[]>([]);

  // Drafts, Visuals & Schedule State
  const [drafts, setDrafts] = useState<PlatformDraft[]>(INITIAL_DRAFTS);
  const [activeDraftId, setActiveDraftId] = useState<string>(INITIAL_DRAFTS[0].id);
  const [rewriteInstruction, setRewriteInstruction] = useState<string>('');
  const [isRefiningId, setIsRefiningId] = useState<string | null>(null);
  const [isGeneratingBackdrop, setIsGeneratingBackdrop] = useState<boolean>(false);
  const [visualTheme, setVisualTheme] = useState<'slate' | 'cobalt' | 'emerald'>('slate');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [webhookEndpoint, setWebhookEndpoint] = useState<string>('https://hooks.your-workspace.example/social-pipeline');
  const [sheetSyncTarget, setSheetSyncTarget] = useState<string>('Campaign_Drafts_Q4 (Cloud Sheet / Docs Sync)');
  const [pipelineMessage, setPipelineMessage] = useState<string | null>(null);

  const visualCanvasRef = useRef<HTMLCanvasElement>(null);

  // Engagement & CRM State
  const [inbox, setInbox] = useState<EngagementItem[]>(INITIAL_INBOX);
  const [crmLeads, setCrmLeads] = useState<CrmLead[]>([]);
  const [newMsgAuthor, setNewMsgAuthor] = useState<string>('');
  const [newMsgPlatform, setNewMsgPlatform] = useState<string>('Executive Network');
  const [newMsgType, setNewMsgType] = useState<'Comment' | 'DM'>('DM');
  const [newMsgText, setNewMsgText] = useState<string>('');
  const [engagementError, setEngagementError] = useState<string | null>(null);

  const activeDraft = drafts.find((d) => d.id === activeDraftId) || drafts[0];

  const togglePlatform = (p: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    );
  };

  // Run full multi-agent orchestration via server-side TrueArtAvatar endpoint
  const handleRunAgentTeam = async () => {
    if (!campaignGoal.trim() || isOrchestrating) return;
    setIsOrchestrating(true);
    setOrchestrationError(null);
    setPipelineMessage(null);

    setAgents((prev) =>
      prev.map((a) =>
        a.id === 'orchestrator' || a.id === 'research'
          ? { ...a, status: 'running', outputSummary: 'Processing via TrueArtAvatar server orchestrator...' }
          : { ...a, status: 'idle', outputSummary: 'Queued in multi-agent graph...' }
      )
    );

    try {
      const resp = await fetch('/api/social-agents/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignGoal,
          brandName,
          targetAudience,
          brandVoice,
          platforms: selectedPlatforms,
          useLiveSearch,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Orchestration request failed.');
      }

      if (data.campaignTitle) setCampaignTitle(data.campaignTitle);
      if (data.orchestratorSummary) setOrchestratorSummary(data.orchestratorSummary);
      if (Array.isArray(data.delegationSteps)) setDelegationSteps(data.delegationSteps);
      if (data.research) {
        if (Array.isArray(data.research.trendingTopics)) setTrendingTopics(data.research.trendingTopics);
        if (Array.isArray(data.research.keywords)) setKeywords(data.research.keywords);
        if (data.research.competitorGap) setCompetitorGap(data.research.competitorGap);
      }
      if (Array.isArray(data.groundingSources)) {
        setGroundingSources(data.groundingSources);
      }

      if (Array.isArray(data.drafts) && data.drafts.length > 0) {
        const mapped: PlatformDraft[] = data.drafts.map((d: any, idx: number) => ({
          id: `draft-${Date.now()}-${idx}`,
          platform: d.platform,
          format: d.format,
          hook: d.hook,
          body: d.body,
          cta: d.cta,
          hashtags: Array.isArray(d.hashtags) ? d.hashtags : [],
          recommendedSlot: d.recommendedSlot,
          visualHeadline: d.visualHeadline,
          visualSubline: d.visualSubline,
          visualPrompt: d.visualPrompt,
          aspectRatio: d.aspectRatio || '1:1',
          approvalState: draftModeGuardrail ? 'draft' : 'approved',
        }));
        setDrafts(mapped);
        setActiveDraftId(mapped[0].id);
      }

      setAgents((prev) =>
        prev.map((a) => {
          if (a.id === 'scheduler') {
            return {
              ...a,
              status: draftModeGuardrail ? 'awaiting_approval' : 'completed',
              outputSummary: draftModeGuardrail
                ? 'Holding drafts for human sign-off (Draft Mode).'
                : 'Drafts approved and queued in publishing calendar.',
            };
          }
          if (a.id === 'engagement') {
            return { ...a, status: 'completed', outputSummary: 'Ready to classify inbound comments and DMs.' };
          }
          return {
            ...a,
            status: 'completed',
            outputSummary: `Deliverables ready for ${selectedPlatforms.join(', ')}.`,
          };
        })
      );
    } catch (err: any) {
      setOrchestrationError(err.message || 'Multi-agent orchestration encountered an error.');
      setAgents((prev) =>
        prev.map((a) =>
          a.status === 'running'
            ? { ...a, status: 'error', outputSummary: err.message || 'Execution failed' }
            : a
        )
      );
    } finally {
      setIsOrchestrating(false);
    }
  };

  // Refine single platform draft with Copywriter Agent
  const handleRefineDraft = async (draft: PlatformDraft) => {
    setIsRefiningId(draft.id);
    setOrchestrationError(null);
    try {
      const resp = await fetch('/api/social-agents/refine-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: draft.platform,
          currentBody: `Hook: ${draft.hook}\nBody: ${draft.body}\nCTA: ${draft.cta}`,
          instruction: rewriteInstruction || 'Tighten clarity and strengthen the opening hook.',
          brandVoice,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Copywriter rewrite failed.');

      setDrafts((prev) =>
        prev.map((item) =>
          item.id === draft.id
            ? {
                ...item,
                hook: data.hook || item.hook,
                body: data.body || item.body,
                cta: data.cta || item.cta,
                approvalState: 'draft',
              }
            : item
        )
      );
      setRewriteInstruction('');
    } catch (err: any) {
      setOrchestrationError(err.message || 'Failed to refine draft.');
    } finally {
      setIsRefiningId(null);
    }
  };

  // Optional Diffusion Backdrop generation for Visual / Media Agent
  const handleGenerateDiffusionBackdrop = async (draft: PlatformDraft) => {
    setIsGeneratingBackdrop(true);
    setOrchestrationError(null);
    try {
      const resp = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `${draft.visualPrompt}. Clean commercial editorial aesthetic, no embedded text.`,
          aspectRatio: draft.aspectRatio === '9:16' ? '9:16' : draft.aspectRatio === '16:9' ? '16:9' : '1:1',
        }),
      });
      const data = await resp.json();
      if (data?.imageUrl) {
        setDrafts((prev) =>
          prev.map((d) => (d.id === draft.id ? { ...d, generatedBackdropUrl: data.imageUrl } : d))
        );
      }
    } catch (err: any) {
      setOrchestrationError(err.message || 'Visual generation request failed.');
    } finally {
      setIsGeneratingBackdrop(false);
    }
  };

  // Render crisp branded social graphic onto HTML5 Canvas for active draft
  const renderVisualCanvas = useCallback(() => {
    const canvas = visualCanvasRef.current;
    if (!canvas || !activeDraft) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    const themes = {
      slate: { bg1: '#0f172a', bg2: '#020617', accent: '#38bdf8', text: '#f8fafc', muted: '#94a3b8' },
      cobalt: { bg1: '#172554', bg2: '#090d16', accent: '#60a5fa', text: '#ffffff', muted: '#bfdbfe' },
      emerald: { bg1: '#064e3b', bg2: '#022c22', accent: '#34d399', text: '#ecfdf5', muted: '#a7f3d0' },
    };
    const palette = themes[visualTheme];

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, palette.bg1);
    grad.addColorStop(1, palette.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle geometric architectural grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 40; y < h; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Accent bar
    ctx.fillStyle = palette.accent;
    ctx.fillRect(48, 48, 64, 5);

    // Brand & Platform header
    ctx.fillStyle = palette.muted;
    ctx.font = '600 15px sans-serif';
    ctx.fillText(`${brandName.toUpperCase()}  ·  ${activeDraft.platform.toUpperCase()}`, 48, 86);

    // Word-wrapped headline
    ctx.fillStyle = palette.text;
    ctx.font = '700 34px sans-serif';
    const words = (activeDraft.visualHeadline || activeDraft.hook).split(' ');
    let line = '';
    let yPos = 152;
    const maxW = w - 96;
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > maxW && i > 0) {
        ctx.fillText(line.trim(), 48, yPos);
        line = words[i] + ' ';
        yPos += 44;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), 48, yPos);

    // Subline
    ctx.fillStyle = palette.muted;
    ctx.font = '400 18px sans-serif';
    ctx.fillText(activeDraft.visualSubline.slice(0, 72), 48, Math.min(h - 76, yPos + 46));

    // Bottom slot line
    ctx.fillStyle = palette.accent;
    ctx.font = '600 13px monospace';
    ctx.fillText(`${activeDraft.format}  ·  ${activeDraft.aspectRatio}`, 48, h - 36);
  }, [activeDraft, visualTheme, brandName]);

  useEffect(() => {
    if (activeTab === 'drafts') {
      renderVisualCanvas();
    }
  }, [activeTab, renderVisualCanvas]);

  const handleDownloadVisualPng = () => {
    const canvas = visualCanvasRef.current;
    if (!canvas || !activeDraft) return;
    const link = document.createElement('a');
    link.download = `${brandName.toLowerCase().replace(/\s+/g, '-')}-${activeDraft.platform.toLowerCase()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Engagement & DM Triage Handler
  const handleTriageMessage = async (item: EngagementItem) => {
    setEngagementError(null);
    setInbox((prev) => prev.map((m) => (m.id === item.id ? { ...m, status: 'triaging' } : m)));

    try {
      const resp = await fetch('/api/social-agents/engagement-triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageText: item.messageText,
          authorHandle: item.authorHandle,
          platform: item.platform,
          channelType: item.channelType,
          brandContext: brandName,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Triage failed.');

      setInbox((prev) =>
        prev.map((m) =>
          m.id === item.id
            ? {
                ...m,
                status: data.requiresHumanApproval ? 'escalated' : 'triaged',
                intent: data.intent,
                confidence: data.confidence,
                crmRoute: data.crmRoute,
                requiresHumanApproval: Boolean(data.requiresHumanApproval),
                suggestedReply: data.suggestedReply,
                reasoning: data.reasoning,
              }
            : m
        )
      );

      if (data.intent === 'HIGH_INTENT_LEAD' || data.crmRoute?.toLowerCase().includes('crm')) {
        setCrmLeads((prev) => {
          if (prev.some((l) => l.handle === item.authorHandle && l.summary === item.messageText)) {
            return prev;
          }
          return [
            {
              id: `crm-${Date.now()}`,
              handle: item.authorHandle,
              platform: item.platform,
              intent: data.intent,
              summary: item.messageText,
              routedAt: 'Just now',
              stage: 'Qualified Lead',
            },
            ...prev,
          ];
        });
      }
    } catch (err: any) {
      setEngagementError(err.message || 'Engagement triage failed.');
      setInbox((prev) => prev.map((m) => (m.id === item.id ? { ...m, status: 'untriaged' } : m)));
    }
  };

  const handleAddCustomMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsgText.trim()) return;
    const item: EngagementItem = {
      id: `msg-${Date.now()}`,
      platform: newMsgPlatform,
      channelType: newMsgType,
      authorHandle: newMsgAuthor.trim() || '@prospect_user',
      messageText: newMsgText.trim(),
      receivedAt: 'Just now',
      status: 'untriaged',
    };
    setInbox((prev) => [item, ...prev]);
    setNewMsgText('');
    setNewMsgAuthor('');
  };

  const handleExportScheduleCsv = () => {
    const header = 'Platform,Format,Status,Slot,Hook,CTA,Hashtags\n';
    const rows = drafts
      .map((d) =>
        [
          d.platform,
          d.format,
          d.approvalState,
          d.recommendedSlot,
          `"${d.hook.replace(/"/g, '""')}"`,
          `"${d.cta.replace(/"/g, '""')}"`,
          `"${d.hashtags.join(' ')}"`,
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${brandName.toLowerCase().replace(/\s+/g, '-')}-social-schedule.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const selectedAgentInfo = agents.find((a) => a.id === selectedGraphAgentId) || agents[0];

  const langGraphSnippet = `// TrueArtAvatar Multi-Agent Social State Graph Blueprint
export interface SocialCampaignState {
  goal: string;
  brandVoice: string;
  trends: string[];
  drafts: Record<"Microblog Feed" | "Executive Network" | "Visual Carousel" | "Short Video", PostDraft>;
  humanApproved: boolean;
  crmLeads: LeadRecord[];
}

// Node Sequence:
// orchestrator -> research_agent -> copywriter_agents -> visual_agent
// -> human_approval_gate (Draft Mode) -> scheduler_agent -> engagement_agent`;

  const noCodeJsonSnippet = JSON.stringify(
    {
      pipelineName: `${brandName} Autonomous Social Loop`,
      sheetSyncTarget,
      webhookEndpoint,
      humanApprovalGate: draftModeGuardrail,
      nodes: agents.map((a) => ({ id: a.id, role: a.role, contract: a.ioContract })),
      scheduledItems: drafts.map((d) => ({
        platform: d.platform,
        slot: d.recommendedSlot,
        state: d.approvalState,
      })),
    },
    null,
    2
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="w-full px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-8 shrink-0">
        <div className="flex items-center gap-4 shrink-0">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
          )}
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            TrueArtAvatar Social Agent Team
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
          {[
            { id: 'orchestrator', label: 'Orchestrator' },
            { id: 'graph', label: 'Agent Graph' },
            { id: 'drafts', label: 'Drafts & Schedule' },
            { id: 'engagement', label: 'Engagement & CRM' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as StudioTab)}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                activeTab === item.id
                  ? 'text-white font-semibold underline underline-offset-8 decoration-sky-500 decoration-2'
                  : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleRunAgentTeam}
            disabled={isOrchestrating || !campaignGoal.trim()}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            {isOrchestrating ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{isOrchestrating ? 'Running Agents...' : 'Run Agent Team'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden flex items-center gap-1 p-2 bg-slate-900 border-b border-slate-800 overflow-x-auto">
        {[
          { id: 'orchestrator', label: 'Orchestrator' },
          { id: 'graph', label: 'Agent Graph' },
          { id: 'drafts', label: 'Drafts' },
          { id: 'engagement', label: 'Engagement' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as StudioTab)}
            className={`px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              activeTab === item.id
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <main className="flex-1 max-w-[1400px] w-full mx-auto p-6 space-y-6">
        {/* Workspace Title & Quiet Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">{campaignTitle}</h1>
            <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2 font-mono tabular-nums">
              <span>6 Specialized Agents</span>
              <span aria-hidden="true">·</span>
              <span>{selectedPlatforms.join(' / ')}</span>
              <span aria-hidden="true">·</span>
              <span>{draftModeGuardrail ? 'Draft Mode Guardrails On' : 'Auto-Queue Mode'}</span>
              <span aria-hidden="true">·</span>
              <span>
                {drafts.filter((d) => d.approvalState === 'approved' || d.approvalState === 'scheduled').length}/
                {drafts.length} Approved
              </span>
            </p>
          </div>

          {/* Interactive Workflow Mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            {[
              { id: 'turnkey_draft', label: 'Turnkey Draft Studio' },
              { id: 'state_graph', label: 'State Graph Loop' },
              { id: 'nocode_pipeline', label: 'No-Code Pipeline' },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setArchitectureStack(mode.id as ArchitectureStack)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  architectureStack === mode.id
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {orchestrationError && (
          <div className="p-4 bg-rose-950/50 border border-rose-800 rounded-xl flex items-center justify-between gap-4 text-xs text-rose-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{orchestrationError}</span>
            </div>
            <button
              onClick={() => setOrchestrationError(null)}
              className="text-rose-300 hover:text-white underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {pipelineMessage && (
          <div className="p-4 bg-emerald-950/40 border border-emerald-800 rounded-xl flex items-center justify-between gap-4 text-xs text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{pipelineMessage}</span>
            </div>
            <button
              onClick={() => setPipelineMessage(null)}
              className="text-emerald-300 hover:text-white underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: ORCHESTRATOR & LIVE RESEARCH */}
        {activeTab === 'orchestrator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Campaign Brief & Controls */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Campaign Directive</h2>
                  <span className="text-xs text-slate-400">Master Orchestrator Input</span>
                </div>

                <div>
                  <label htmlFor="campaign-goal" className="block text-xs font-medium text-slate-300 mb-1.5">
                    High-Level Goal
                  </label>
                  <textarea
                    id="campaign-goal"
                    rows={3}
                    value={campaignGoal}
                    onChange={(e) => setCampaignGoal(e.target.value)}
                    placeholder="e.g., Promote our new feature launch this week across social channels..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-100 focus:outline-none focus:border-sky-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="brand-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Brand / Product
                    </label>
                    <input
                      id="brand-name"
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="brand-voice" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Brand Voice
                    </label>
                    <input
                      id="brand-voice"
                      type="text"
                      value={brandVoice}
                      onChange={(e) => setBrandVoice(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="target-audience" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Target Audience
                  </label>
                  <input
                    id="target-audience"
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-300 mb-2">
                    Target Distribution Channels
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {ALL_PLATFORMS.map((plat) => {
                      const active = selectedPlatforms.includes(plat);
                      return (
                        <button
                          key={plat}
                          onClick={() => togglePlatform(plat)}
                          className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-sky-500/15 border-sky-500 text-sky-300'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {plat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-2.5 text-xs">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-300">Live Web Search Grounding (Research Agent)</span>
                    <input
                      type="checkbox"
                      checked={useLiveSearch}
                      onChange={(e) => setUseLiveSearch(e.target.checked)}
                      className="accent-sky-500 w-4 h-4"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-300">Draft Mode Guardrails (Require Human Sign-Off)</span>
                    <input
                      type="checkbox"
                      checked={draftModeGuardrail}
                      onChange={(e) => setDraftModeGuardrail(e.target.checked)}
                      className="accent-sky-500 w-4 h-4"
                    />
                  </label>
                </div>

                <button
                  onClick={handleRunAgentTeam}
                  disabled={isOrchestrating || !campaignGoal.trim()}
                  className="w-full py-3 px-4 text-xs font-semibold bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-slate-950 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {isOrchestrating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Coordinating 6 Specialized Agents...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Execute Multi-Agent Campaign</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Column: Live 6-Agent Roster & Research Brief */}
            <div className="lg:col-span-7 space-y-5">
              {/* Orchestrator Plan Summary */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Agent Team Execution Matrix</h2>
                  <button
                    onClick={() => setActiveTab('drafts')}
                    className="text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors"
                  >
                    Open Drafts & Visuals →
                  </button>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{orchestratorSummary}</p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2 pr-3 font-medium">Agent Role</th>
                        <th className="py-2 pr-3 font-medium">State</th>
                        <th className="py-2 font-medium">Current Output</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agents.map((agent) => {
                        const st = STATUS_DISPLAY[agent.status];
                        return (
                          <tr key={agent.id} className="border-b border-slate-800/60 last:border-0">
                            <td className="py-2.5 pr-3 font-medium text-slate-100 whitespace-nowrap">
                              {agent.role}
                            </td>
                            <td className={`py-2.5 pr-3 font-mono whitespace-nowrap ${st.colorClass}`}>
                              {st.label}
                            </td>
                            <td className="py-2.5 text-slate-300">{agent.outputSummary}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Research & Trend Agent Output */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Research & Trend Agent Findings</h2>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{useLiveSearch ? 'Search Grounded' : 'Strategic Synthesis'}</span>
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2 pr-3 font-medium">Trending Topic</th>
                        <th className="py-2 pr-3 font-medium">Momentum</th>
                        <th className="py-2 font-medium">Campaign Angle</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trendingTopics.map((item, i) => (
                        <tr key={`trend-${i}`} className="border-b border-slate-800/60 last:border-0">
                          <td className="py-2.5 pr-3 font-medium text-white">{item.topic}</td>
                          <td className="py-2.5 pr-3 font-mono text-sky-400 whitespace-nowrap">{item.momentum}</td>
                          <td className="py-2.5 text-slate-300">{item.angle}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
                  <div className="text-slate-400">
                    Target Keywords:{' '}
                    <span className="text-slate-200 font-mono">{keywords.join(' · ')}</span>
                  </div>
                  <div className="text-slate-400">
                    Competitor Positioning Gap:{' '}
                    <span className="text-slate-200">{competitorGap}</span>
                  </div>
                  {groundingSources.length > 0 && (
                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <span className="text-slate-400">Sources:</span>
                      {groundingSources.slice(0, 4).map((src, idx) => {
                        const safeHref = safeExternalUrl(src.uri);
                        if (!safeHref) return null;
                        return (
                          <a
                            key={`src-${idx}`}
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sky-400 hover:underline inline-flex items-center gap-1"
                          >
                            <span>{src.title || 'Web Reference'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MULTI-AGENT GRAPH & STACK ARCHITECTURE */}
        {activeTab === 'graph' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Cols: Interactive State Topology */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-sky-400" />
                  <span>Multi-Agent Execution Graph & Guardrail Flow</span>
                </h2>
                <span className="text-xs text-slate-400">Select any node to inspect contract</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {agents.map((node, index) => {
                    const isSelected = selectedGraphAgentId === node.id;
                    const st = STATUS_DISPLAY[node.status];
                    return (
                      <button
                        key={node.id}
                        onClick={() => setSelectedGraphAgentId(node.id)}
                        className={`text-left p-3.5 rounded-lg border transition-colors space-y-1.5 ${
                          isSelected
                            ? 'bg-sky-500/10 border-sky-500 text-white'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                          <span className="text-slate-400">Node 0{index + 1}</span>
                          <span className={st.colorClass}>{st.label}</span>
                        </div>
                        <div className="text-xs font-semibold text-white">{node.role}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-2">{node.ioContract}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Delegation Steps Log */}
                <div className="border-t border-slate-800 pt-4 space-y-2">
                  <div className="text-xs font-semibold text-slate-200">Active Edge Delegation Sequence</div>
                  <div className="space-y-1.5 text-xs">
                    {delegationSteps.map((step, i) => (
                      <div key={`del-${i}`} className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-slate-800/60 last:border-0">
                        <span className="font-medium text-sky-400">{step.agent}</span>
                        <span className="text-slate-300 flex-1 px-2">{step.task}</span>
                        <span className="font-mono text-slate-400">{step.deliverable}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Node Inspector + Architecture Export (Code Graph vs No-Code Pipeline) */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-white">{selectedAgentInfo.role}</h2>
                <p className="text-xs text-slate-300 leading-relaxed">{selectedAgentInfo.responsibility}</p>
                <div className="text-xs font-mono text-sky-400 pt-1">
                  I/O Contract: {selectedAgentInfo.ioContract}
                </div>
              </div>

              {architectureStack === 'nocode_pipeline' ? (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">No-Code Webhook & Sheet Sync</h3>
                    <button
                      onClick={() => handleCopyCode(noCodeJsonSnippet, 'nocode')}
                      className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1"
                    >
                      {copiedId === 'nocode' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === 'nocode' ? 'Copied JSON' : 'Copy Payload'}</span>
                    </button>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label htmlFor="sheet-target" className="block text-slate-300 mb-1">Sheet / Document Sync Target</label>
                      <input
                        id="sheet-target"
                        type="text"
                        value={sheetSyncTarget}
                        onChange={(e) => setSheetSyncTarget(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100"
                      />
                    </div>
                    <div>
                      <label htmlFor="webhook-url" className="block text-slate-300 mb-1">Automation Webhook Endpoint</label>
                      <input
                        id="webhook-url"
                        type="url"
                        value={webhookEndpoint}
                        onChange={(e) => setWebhookEndpoint(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono"
                      />
                    </div>
                  </div>
                  <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-56 allow-copy">
                    {noCodeJsonSnippet}
                  </pre>
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">State Graph Specification (TypeScript)</h3>
                    <button
                      onClick={() => handleCopyCode(langGraphSnippet, 'tsgraph')}
                      className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1"
                    >
                      {copiedId === 'tsgraph' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === 'tsgraph' ? 'Copied Code' : 'Copy Blueprint'}</span>
                    </button>
                  </div>
                  <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] font-mono text-slate-300 overflow-x-auto allow-copy">
                    {langGraphSnippet}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DRAFTS, VISUAL MEDIA AGENT & SCHEDULING */}
        {activeTab === 'drafts' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 Cols: Platform Draft Selector & Editor */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
                    {drafts.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => setActiveDraftId(d.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          activeDraft?.id === d.id
                            ? 'bg-sky-500 text-slate-950 font-semibold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {d.platform}
                      </button>
                    ))}
                  </div>

                  {activeDraft && (
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span
                        className={
                          activeDraft.approvalState === 'scheduled' || activeDraft.approvalState === 'published'
                            ? 'text-emerald-400'
                            : activeDraft.approvalState === 'approved'
                            ? 'text-sky-400'
                            : 'text-amber-400'
                        }
                      >
                        State: {activeDraft.approvalState.toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>

                {activeDraft && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span>Format: <strong className="text-slate-200">{activeDraft.format}</strong></span>
                      <span className="font-mono tabular-nums">
                        Body length: {activeDraft.body.length} chars
                      </span>
                    </div>

                    <div>
                      <label htmlFor="draft-hook" className="block text-xs font-medium text-slate-300 mb-1">
                        Opening Hook
                      </label>
                      <input
                        id="draft-hook"
                        type="text"
                        value={activeDraft.hook}
                        onChange={(e) =>
                          setDrafts((prev) =>
                            prev.map((item) =>
                              item.id === activeDraft.id ? { ...item, hook: e.target.value } : item
                            )
                          )
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <div>
                      <label htmlFor="draft-body" className="block text-xs font-medium text-slate-300 mb-1">
                        Platform-Adapted Copy
                      </label>
                      <textarea
                        id="draft-body"
                        rows={6}
                        value={activeDraft.body}
                        onChange={(e) =>
                          setDrafts((prev) =>
                            prev.map((item) =>
                              item.id === activeDraft.id ? { ...item, body: e.target.value } : item
                            )
                          )
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="draft-cta" className="block text-xs font-medium text-slate-300 mb-1">
                          Call to Action
                        </label>
                        <input
                          id="draft-cta"
                          type="text"
                          value={activeDraft.cta}
                          onChange={(e) =>
                            setDrafts((prev) =>
                              prev.map((item) =>
                                item.id === activeDraft.id ? { ...item, cta: e.target.value } : item
                              )
                            )
                          }
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="draft-slot" className="block text-xs font-medium text-slate-300 mb-1">
                          Scheduled Window
                        </label>
                        <input
                          id="draft-slot"
                          type="text"
                          value={activeDraft.recommendedSlot}
                          onChange={(e) =>
                            setDrafts((prev) =>
                              prev.map((item) =>
                                item.id === activeDraft.id
                                  ? { ...item, recommendedSlot: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-sky-500"
                        />
                      </div>
                    </div>

                    {/* Copywriter Agent Feedback Loop */}
                    <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={rewriteInstruction}
                        onChange={(e) => setRewriteInstruction(e.target.value)}
                        placeholder="Instruction for Copywriter Agent (e.g., Make hook punchier, add technical metric)..."
                        className="flex-1 min-w-[200px] bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                      />
                      <button
                        onClick={() => handleRefineDraft(activeDraft)}
                        disabled={isRefiningId === activeDraft.id}
                        className="px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>{isRefiningId === activeDraft.id ? 'Rewriting...' : 'AI Rewrite'}</span>
                      </button>
                    </div>

                    {/* Human Approval Guardrail Bar */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() =>
                            setDrafts((prev) =>
                              prev.map((d) =>
                                d.id === activeDraft.id ? { ...d, approvalState: 'approved' } : d
                              )
                            )
                          }
                          className="px-3.5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Approve Draft</span>
                        </button>
                        <button
                          onClick={() => {
                            if (draftModeGuardrail && activeDraft.approvalState === 'draft') {
                              setOrchestrationError(
                                'Draft Mode Guardrail is enabled: approve this draft before adding it to the publishing queue.'
                              );
                              return;
                            }
                            setDrafts((prev) =>
                              prev.map((d) =>
                                d.id === activeDraft.id ? { ...d, approvalState: 'scheduled' } : d
                              )
                            );
                            setPipelineMessage(
                              `${activeDraft.platform} post queued for ${activeDraft.recommendedSlot}.`
                            );
                          }}
                          className="px-3.5 py-2 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Queue to Schedule</span>
                        </button>
                      </div>

                      <button
                        onClick={() =>
                          handleCopyCode(
                            `${activeDraft.hook}\n\n${activeDraft.body}\n\n${activeDraft.cta}\n${activeDraft.hashtags.join(' ')}`,
                            activeDraft.id
                          )
                        }
                        className="px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        {copiedId === activeDraft.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === activeDraft.id ? 'Copied' : 'Copy Post'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right 5 Cols: Visual / Media Agent Compositor */}
              {activeDraft && (
                <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white">Visual / Media Agent</h2>
                    <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
                      {(['slate', 'cobalt', 'emerald'] as const).map((thm) => (
                        <button
                          key={thm}
                          onClick={() => setVisualTheme(thm)}
                          className={`px-2.5 py-1 text-[11px] capitalize rounded transition-colors ${
                            visualTheme === thm
                              ? 'bg-slate-800 text-white font-medium'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {thm}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                    <canvas
                      ref={visualCanvasRef}
                      width={720}
                      height={460}
                      className="w-full h-auto block"
                    />
                  </div>

                  {activeDraft.generatedBackdropUrl && (
                    <div className="space-y-1.5">
                      <div className="text-xs text-slate-400">Generated Diffusion Backdrop</div>
                      <img
                        src={activeDraft.generatedBackdropUrl}
                        alt={`Campaign visual for ${activeDraft.platform}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-40 object-cover rounded-lg border border-slate-800"
                      />
                    </div>
                  )}

                  <div className="text-xs text-slate-400">
                    Diffusion Prompt:{' '}
                    <span className="text-slate-300">{activeDraft.visualPrompt}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleDownloadVisualPng}
                      className="flex-1 py-2 px-3 text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Card PNG</span>
                    </button>
                    <button
                      onClick={() => handleGenerateDiffusionBackdrop(activeDraft)}
                      disabled={isGeneratingBackdrop}
                      className="py-2 px-3 text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{isGeneratingBackdrop ? 'Rendering...' : 'Diffusion Backdrop'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Publishing Queue & Schedule Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-white">Scheduling & Publishing Queue</h2>
                <button
                  onClick={handleExportScheduleCsv}
                  className="px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Schedule CSV</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3 font-medium">Platform</th>
                      <th className="py-2 pr-3 font-medium">Format</th>
                      <th className="py-2 pr-3 font-medium">Slot</th>
                      <th className="py-2 pr-3 font-medium">Opening Hook</th>
                      <th className="py-2 pr-3 font-medium">Guardrail Status</th>
                      <th className="py-2 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {drafts.map((d) => (
                      <tr key={`sched-${d.id}`} className="border-b border-slate-800/60 last:border-0">
                        <td className="py-2.5 pr-3 font-semibold text-white">{d.platform}</td>
                        <td className="py-2.5 pr-3 text-slate-300">{d.format}</td>
                        <td className="py-2.5 pr-3 font-mono tabular-nums text-sky-400 whitespace-nowrap">
                          {d.recommendedSlot}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-300 max-w-md truncate">{d.hook}</td>
                        <td className="py-2.5 pr-3 font-mono whitespace-nowrap">
                          {d.approvalState === 'draft' && (
                            <span className="text-amber-400 inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> Draft Mode
                            </span>
                          )}
                          {d.approvalState === 'approved' && (
                            <span className="text-sky-400 inline-flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" /> Approved
                            </span>
                          )}
                          {d.approvalState === 'scheduled' && (
                            <span className="text-emerald-400 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Scheduled
                            </span>
                          )}
                          {d.approvalState === 'published' && (
                            <span className="text-emerald-300 inline-flex items-center gap-1">
                              <Send className="w-3.5 h-3.5" /> Published
                            </span>
                          )}
                        </td>
                        <td className="py-2.5">
                          <button
                            onClick={() => setActiveDraftId(d.id)}
                            className="text-sky-400 hover:text-sky-300 font-medium"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ENGAGEMENT, DM TRIAGE & CRM ROUTING */}
        {activeTab === 'engagement' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Cols: Inbound Comments & DM Queue */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-sky-400" />
                    <span>Engagement & DM Triage Queue</span>
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {inbox.length} Messages
                  </span>
                </div>

                {engagementError && (
                  <div className="p-3 bg-rose-950/50 border border-rose-800 rounded-lg text-xs text-rose-200">
                    {engagementError}
                  </div>
                )}

                <div className="space-y-3">
                  {inbox.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{item.authorHandle}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-400">{item.platform} {item.channelType}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-slate-500">{item.receivedAt}</span>
                        </div>

                        <div className="font-mono text-xs">
                          {item.status === 'untriaged' && <span className="text-slate-400">Untriaged</span>}
                          {item.status === 'triaging' && <span className="text-sky-400">Analyzing...</span>}
                          {item.status === 'triaged' && (
                            <span className="text-emerald-400">{item.intent}</span>
                          )}
                          {item.status === 'escalated' && (
                            <span className="text-amber-400">Human Review: {item.intent}</span>
                          )}
                          {item.status === 'replied' && (
                            <span className="text-emerald-300">Reply Approved</span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed">{item.messageText}</p>

                      {item.suggestedReply && (
                        <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-slate-400 font-mono tabular-nums">
                            <span>Route: <strong className="text-sky-400">{item.crmRoute}</strong></span>
                            <span>Confidence: {item.confidence}%</span>
                          </div>
                          <div className="text-slate-400">Reasoning: {item.reasoning}</div>
                          <div>
                            <label className="block text-slate-300 mb-1 font-medium">Agent Suggested Reply</label>
                            <textarea
                              rows={2}
                              value={item.suggestedReply}
                              onChange={(e) =>
                                setInbox((prev) =>
                                  prev.map((m) =>
                                    m.id === item.id ? { ...m, suggestedReply: e.target.value } : m
                                  )
                                )
                              }
                              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {item.status === 'untriaged' || item.status === 'triaging' ? (
                          <button
                            onClick={() => handleTriageMessage(item)}
                            disabled={item.status === 'triaging'}
                            className="px-3.5 py-1.5 text-xs font-semibold bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-slate-950 rounded-lg transition-colors"
                          >
                            {item.status === 'triaging' ? 'Running Triage...' : 'Classify & Draft Reply'}
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() =>
                                setInbox((prev) =>
                                  prev.map((m) => (m.id === item.id ? { ...m, status: 'replied' } : m))
                                )
                              }
                              className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors flex items-center gap-1"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Approve & Send Reply</span>
                            </button>
                            <button
                              onClick={() =>
                                setInbox((prev) =>
                                  prev.map((m) => (m.id === item.id ? { ...m, status: 'escalated' } : m))
                                )
                              }
                              className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg transition-colors"
                            >
                              Flag for Human
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Add Inbound Message + CRM Lead Pipeline */}
            <div className="lg:col-span-5 space-y-5">
              <form
                onSubmit={handleAddCustomMessage}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3"
              >
                <h2 className="text-sm font-semibold text-white">Simulate Inbound Comment / DM</h2>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="@handle"
                    value={newMsgAuthor}
                    onChange={(e) => setNewMsgAuthor(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-100"
                  />
                  <select
                    value={newMsgPlatform}
                    onChange={(e) => setNewMsgPlatform(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-100"
                  >
                    {ALL_PLATFORMS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  <select
                    value={newMsgType}
                    onChange={(e) => setNewMsgType(e.target.value as 'Comment' | 'DM')}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-100"
                  >
                    <option value="DM">DM</option>
                    <option value="Comment">Comment</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={newMsgText}
                  onChange={(e) => setNewMsgText(e.target.value)}
                  placeholder="Enter a prospect question, pricing inquiry, or sensitive support message..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2 px-4 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Inbox Queue</span>
                </button>
              </form>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    <span>CRM Routed Leads</span>
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {crmLeads.length} Leads
                  </span>
                </div>

                {crmLeads.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    Classify an inbound message with buying intent to route it automatically into your CRM queue.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {crmLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">{lead.handle}</span>
                          <span className="font-mono text-emerald-400">{lead.stage}</span>
                        </div>
                        <div className="text-slate-400">
                          {lead.platform} · {lead.routedAt}
                        </div>
                        <p className="text-slate-300 line-clamp-2">{lead.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Quiet Ownership Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-4 px-6 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-4">
        <div>TrueArtAvatar Multi-Agent Social Studio · Research, Copy, Visuals, Draft Gate & CRM Triage</div>
        <div className="font-mono tabular-nums text-slate-400">
          {PROJECT_OWNERSHIP_CODE} · {PROJECT_OWNER_EMAIL}
        </div>
      </footer>
    </div>
  );
};

export default SocialMediaAgentTeamStudio;
