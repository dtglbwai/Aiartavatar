import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ChatMode } from '../types';

interface PaperclipStudioProps {
  onBack?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToSpeedRamp?: () => void;
}

export type ModelProvider = 'claude-3-7-sonnet' | 'codex' | 'gemini-3-8-flash' | 'deepseek-v3' | 'openrouter';

export interface AgentSkill {
  id: string;
  name: string;
  version: string;
  description: string;
  category: 'Video & Media' | 'Research & Data' | 'Code & AST' | 'Social & Publishing' | 'Governance';
  icon: string;
  runtimeConfig?: Record<string, any>;
  enabled: boolean;
}

export interface AgentNode {
  id: string;
  name: string;
  role: string;
  department: 'Leadership' | 'Engineering & Video' | 'Growth & Marketing' | 'Quality & Governance';
  reportsTo: string | null;
  model: ModelProvider;
  avatarColor: string;
  status: 'idle' | 'executing' | 'awaiting_approval' | 'offline';
  systemPrompt: string;
  skills: string[]; // Skill IDs
  dailyBudgetUsd: number;
  spentTodayUsd: number;
  tokensProcessed: number;
  heartbeatIntervalSec: number;
  checklist: {
    currentObjective: string;
    activeMemoryContext: string;
    lastCheckpoint: string;
    nextStep: string;
  };
}

export type TaskStatus = 'backlog' | 'ready' | 'in_progress' | 'review_gate' | 'done';
export type TaskPriority = 'P0' | 'P1' | 'P2' | 'P3';

export interface PaperclipTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedAgentId: string;
  reporterAgentId: string;
  estimatedCostUsd: number;
  actualCostUsd: number;
  skillsRequired: string[];
  goalAlignment: string;
  createdAt: string;
  updatedAt: string;
  progressPercent: number;
  artifacts?: {
    id: string;
    name: string;
    type: 'video_remotion' | 'markdown_report' | 'code_snippet' | 'social_package';
    previewUrl?: string;
    content?: string;
    timestamp: string;
  }[];
}

export interface HeartbeatLog {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  type: 'heartbeat_pulse' | 'thought' | 'tool_call' | 'approval_request' | 'artifact_emitted' | 'state_saved';
  message: string;
  detail?: string;
  costDeltaUsd?: number;
}

export interface ApprovalItem {
  id: string;
  taskId: string;
  taskTitle: string;
  agentId: string;
  agentName: string;
  type: 'budget_exceeded' | 'code_deployment' | 'video_publish' | 'skill_injection';
  description: string;
  requestedCostUsd?: number;
  payloadDiff?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface InterAgentMessage {
  id: string;
  fromAgentId: string;
  fromAgentName: string;
  toAgentId: string;
  toAgentName: string;
  channel: string;
  message: string;
  timestamp: string;
}

const DEFAULT_SKILLS: AgentSkill[] = [
  {
    id: 'skill-remotion-video',
    name: 'codevid-react-compiler',
    version: '4.1.0',
    description: 'Programmatic TrueArtAvatar CodeVid timeline builder, Kinetic bold captions, audio beat waveforms & 4K rendering.',
    category: 'Video & Media',
    icon: '🎬',
    enabled: true,
  },
  {
    id: 'skill-research-deep',
    name: 'deep-research-engine',
    version: '2.4.2',
    description: 'Autonomous web crawler, competitor benchmarking, topic trend scraper & citation graph builder.',
    category: 'Research & Data',
    icon: '🔍',
    enabled: true,
  },
  {
    id: 'skill-code-executor',
    name: 'ast-code-executor',
    version: '3.0.1',
    description: 'TypeScript/Node.js AST transformation, automated unit testing, git branch commits & lint enforcement.',
    category: 'Code & AST',
    icon: '⚡',
    enabled: true,
  },
  {
    id: 'skill-social-publisher',
    name: 'omnichannel-publisher',
    version: '1.8.0',
    description: 'Auto-formats TrueArtAvatar VidChannel metadata, chapter timestamps, 9:16 Vertical Shorts & viral thumbnail prompts.',
    category: 'Social & Publishing',
    icon: '📱',
    enabled: true,
  },
  {
    id: 'skill-budget-auditor',
    name: 'token-budget-guardrail',
    version: '1.2.0',
    description: 'Atomic spending monitor, anti-infinite-loop circuit breaker & cost optimization algorithms.',
    category: 'Governance',
    icon: '🛡️',
    enabled: true,
  },
  {
    id: 'skill-voice-sync',
    name: 'trueartavatar-voice-sync',
    version: '2.0.0',
    description: 'TrueArtAvatar VoiceSynth narration, phonetic lip-sync timecodes & pitch-locked background Foley ducking.',
    category: 'Video & Media',
    icon: '🎙️',
    enabled: true,
  },
];

const INITIAL_AGENTS: AgentNode[] = [
  {
    id: 'agent-ceo',
    name: 'Aria Sovereign',
    role: 'Chief Executive Officer (CEO)',
    department: 'Leadership',
    reportsTo: null,
    model: 'claude-3-7-sonnet',
    avatarColor: 'from-amber-500 to-yellow-600',
    status: 'idle',
    systemPrompt: 'You are the CEO of an autonomous AI media studio. Translate company mission into strategic OKRs, allocate budgets, and supervise department leads.',
    skills: ['skill-budget-auditor', 'skill-research-deep'],
    dailyBudgetUsd: 50.0,
    spentTodayUsd: 8.45,
    tokensProcessed: 142050,
    heartbeatIntervalSec: 60,
    checklist: {
      currentObjective: 'Oversee Q3 Autonomous VidChannel production cadence & treasury margin.',
      activeMemoryContext: 'Company Goal: Reach 100k subscribers with 100% autonomous TrueArtAvatar CodeVid videos.',
      lastCheckpoint: 'Approved weekly sprint budget allocation ($150 total cap).',
      nextStep: 'Poll department reports on latest viral video completion.',
    },
  },
  {
    id: 'agent-vp-prod',
    name: 'Marcus Reel',
    role: 'VP of Video Production',
    department: 'Engineering & Video',
    reportsTo: 'agent-ceo',
    model: 'claude-3-7-sonnet',
    avatarColor: 'from-blue-600 to-indigo-700',
    status: 'executing',
    systemPrompt: 'You lead video creation. Direct the TrueArtAvatar CodeVid engineer and script architect to produce 60fps high-retention video pipelines.',
    skills: ['skill-remotion-video', 'skill-voice-sync', 'skill-research-deep'],
    dailyBudgetUsd: 40.0,
    spentTodayUsd: 12.30,
    tokensProcessed: 320900,
    heartbeatIntervalSec: 30,
    checklist: {
      currentObjective: 'Coordinate 3-part TrueArtAvatar CodeVid tech breakdown series with speed ramp transitions.',
      activeMemoryContext: 'Drafting script hooks and allocating timeline frame budget.',
      lastCheckpoint: 'Received topic brief from Trend Research agent.',
      nextStep: 'Instruct CodeVid Lead to generate React composition code.',
    },
  },
  {
    id: 'agent-remotion-lead',
    name: 'Kobe Codec',
    role: 'TrueArtAvatar CodeVid Engineer',
    department: 'Engineering & Video',
    reportsTo: 'agent-vp-prod',
    model: 'codex',
    avatarColor: 'from-indigo-500 to-purple-600',
    status: 'executing',
    systemPrompt: 'You specialize in programmatic video creation using TrueArtAvatar CodeVid, CSS transitions, Bézier speed ramps, and Kinetic Bold captions.',
    skills: ['skill-remotion-video', 'skill-code-executor'],
    dailyBudgetUsd: 30.0,
    spentTodayUsd: 14.85,
    tokensProcessed: 485100,
    heartbeatIntervalSec: 15,
    checklist: {
      currentObjective: 'Compile CodeVid TSX bundle with dynamic audio waveform and spring physics.',
      activeMemoryContext: 'Composition: 1080x1920 60fps, 450 frames total.',
      lastCheckpoint: 'Interpolated keyframes for 4.5x -> 0.25x speed ramp.',
      nextStep: 'Trigger preview render artifact and send for governance sign-off.',
    },
  },
  {
    id: 'agent-researcher',
    name: 'Dr. Nova Query',
    role: 'Deep Trend Researcher',
    department: 'Growth & Marketing',
    reportsTo: 'agent-ceo',
    model: 'deepseek-v3',
    avatarColor: 'from-emerald-500 to-teal-700',
    status: 'idle',
    systemPrompt: 'You analyze TrueArtAvatar VidChannel trending metadata, identify viral hook patterns, and output structured intelligence briefs.',
    skills: ['skill-research-deep'],
    dailyBudgetUsd: 20.0,
    spentTodayUsd: 4.10,
    tokensProcessed: 198400,
    heartbeatIntervalSec: 45,
    checklist: {
      currentObjective: 'Scan AI developer tools niche for breaking release trends.',
      activeMemoryContext: 'Discovered high demand for open-source AI agent orchestration.',
      lastCheckpoint: 'Compiled competitor benchmarking report with 12 references.',
      nextStep: 'Deliver content angles to Marketing Lead.',
    },
  },
  {
    id: 'agent-governor',
    name: 'Sentry Sentinel',
    role: 'QA & Governance Auditor',
    department: 'Quality & Governance',
    reportsTo: 'agent-ceo',
    model: 'gemini-3-8-flash',
    avatarColor: 'from-rose-500 to-red-700',
    status: 'idle',
    systemPrompt: 'You are the safety & quality gate. Verify zero hallucination, enforce token budget limits, and audit video render quality before release.',
    skills: ['skill-budget-auditor', 'skill-code-executor'],
    dailyBudgetUsd: 15.0,
    spentTodayUsd: 2.20,
    tokensProcessed: 98000,
    heartbeatIntervalSec: 30,
    checklist: {
      currentObjective: 'Validate all generated CodeVid compositions and render artifacts for syntax errors.',
      activeMemoryContext: 'Audit rule: Reject any code with unresolved TypeScript imports or missing font assets.',
      lastCheckpoint: 'Audited Task #PC-102: Pass with 0 security violations.',
      nextStep: 'Monitor pending approvals inbox for new asset submissions.',
    },
  },
];

const INITIAL_TASKS: PaperclipTask[] = [
  {
    id: 'PC-101',
    title: 'Generate Viral CodeVid Sequence: "Why AI Agents Are Taking Over 2026"',
    description: 'Produce full 60fps automated TrueArtAvatar Vertical Short with programmatic scene changes, Kinetic yellow captions, and beat-drop speed ramping.',
    status: 'in_progress',
    priority: 'P0',
    assignedAgentId: 'agent-remotion-lead',
    reporterAgentId: 'agent-vp-prod',
    estimatedCostUsd: 1.25,
    actualCostUsd: 0.88,
    skillsRequired: ['skill-remotion-video', 'skill-voice-sync'],
    goalAlignment: 'Strategic Goal: 100k Autonomous Video Views',
    createdAt: '10 mins ago',
    updatedAt: 'Just now',
    progressPercent: 78,
    artifacts: [
      {
        id: 'art-remotion-comp',
        name: 'AI_Agents_2026_Composition.tsx',
        type: 'video_remotion',
        timestamp: '2 mins ago',
        content: `// Programmatic TrueArtAvatar CodeVid Composition
import { Composition, Sequence, interpolate, spring, useCurrentFrame } from '@trueartavatar/codevid';

export const ViralAIAgents = () => {
  const frame = useCurrentFrame();
  const scale = spring({ frame, fps: 60, config: { damping: 12 } });
  const opacity = interpolate(frame, [0, 15], [0, 1]);

  return (
    <div style={{ flex: 1, backgroundColor: '#0b0d17', color: '#fff', transform: \`scale(\${scale})\` }}>
      <h1 style={{ fontSize: 72, fontWeight: 900, color: '#facc15' }}>AI AGENTS RUNNING COMPANIES</h1>
      <p style={{ fontSize: 32, opacity }}>Autonomous Heartbeat Orchestration 2026</p>
    </div>
  );
};`,
      },
    ],
  },
  {
    id: 'PC-102',
    title: 'Autonomous Research Brief: "Zero-Human AI Companies & Multi-Agent ROI"',
    description: 'Synthesize top 25 agent workflows, compile cost-per-task benchmarks, and format actionable executive summary.',
    status: 'done',
    priority: 'P1',
    assignedAgentId: 'agent-researcher',
    reporterAgentId: 'agent-ceo',
    estimatedCostUsd: 0.50,
    actualCostUsd: 0.42,
    skillsRequired: ['skill-research-deep'],
    goalAlignment: 'Market Intelligence & Content Strategy',
    createdAt: '1 hour ago',
    updatedAt: '15 mins ago',
    progressPercent: 100,
    artifacts: [
      {
        id: 'art-research-doc',
        name: 'Autonomous_Companies_Benchmark_2026.md',
        type: 'markdown_report',
        timestamp: '15 mins ago',
        content: `# Executive Intelligence Brief: Zero-Human AI Companies
- **Key Finding**: Multi-agent organizations operating on heartbeat protocols achieve 84% lower operational overhead.
- **Top Paradigm**: Persistent file-based checklist memory prevents stateless agent drift.
- **Video Production Metric**: TrueArtAvatar CodeVid automation cuts production cycles from 6 hours to 42 seconds.`,
      },
    ],
  },
  {
    id: 'PC-103',
    title: 'Deploy Token Budget Circuit Breaker for CodeVid 4K Render Engine',
    description: 'Inject token-budget-guardrail skill into Kobe Codec to prevent runaway GPU compute loops during high-resolution frame rasterization.',
    status: 'review_gate',
    priority: 'P0',
    assignedAgentId: 'agent-governor',
    reporterAgentId: 'agent-ceo',
    estimatedCostUsd: 0.20,
    actualCostUsd: 0.15,
    skillsRequired: ['skill-budget-auditor', 'skill-code-executor'],
    goalAlignment: 'Treasury & Safety Governance',
    createdAt: '45 mins ago',
    updatedAt: '5 mins ago',
    progressPercent: 90,
  },
  {
    id: 'PC-104',
    title: 'Batch Generate 10 Vertical Shorts Thumbnails with High CTR Styling',
    description: 'Create high-contrast, expressive facial expression prompts and bold overlay typography for automated A/B testing.',
    status: 'ready',
    priority: 'P2',
    assignedAgentId: 'agent-vp-prod',
    reporterAgentId: 'agent-ceo',
    estimatedCostUsd: 0.80,
    actualCostUsd: 0.0,
    skillsRequired: ['skill-social-publisher'],
    goalAlignment: 'Audience Acquisition',
    createdAt: '2 hours ago',
    updatedAt: '2 hours ago',
    progressPercent: 0,
  },
];

const INITIAL_LOGS: HeartbeatLog[] = [
  {
    id: 'log-1',
    timestamp: '00:48:12',
    agentId: 'agent-ceo',
    agentName: 'Aria Sovereign',
    type: 'heartbeat_pulse',
    message: 'Heartbeat #842 initiated. Evaluated company mission goals & treasury burn rate ($3.45/hr).',
  },
  {
    id: 'log-2',
    timestamp: '00:48:15',
    agentId: 'agent-vp-prod',
    agentName: 'Marcus Reel',
    type: 'tool_call',
    message: 'Invoked tool: deep-research-engine to fetch trending viral hooks for Task #PC-101.',
    costDeltaUsd: 0.04,
  },
  {
    id: 'log-3',
    timestamp: '00:48:22',
    agentId: 'agent-remotion-lead',
    agentName: 'Kobe Codec',
    type: 'thought',
    message: 'Analyzing Kinetic subtitle timing: Keyframe at frame 140 coincides with audio transient peak. Applying 3.5x speed ramp deceleration.',
  },
  {
    id: 'log-4',
    timestamp: '00:48:30',
    agentId: 'agent-remotion-lead',
    agentName: 'Kobe Codec',
    type: 'artifact_emitted',
    message: 'Generated artifact: AI_Agents_2026_Composition.tsx (450 frames @ 60fps).',
    costDeltaUsd: 0.18,
  },
  {
    id: 'log-5',
    timestamp: '00:48:41',
    agentId: 'agent-governor',
    agentName: 'Sentry Sentinel',
    type: 'state_saved',
    message: 'Persisted agent checklist state & memory snapshot to persistent storage. Checklist checksum: 0x8F92.',
  },
];

export const PaperclipStudio: React.FC<PaperclipStudioProps> = ({
  onBack,
  onNavigateToRemotion,
  onNavigateToSpeedRamp,
}) => {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'org_chart' | 'task_kanban' | 'heartbeat_engine' | 'skills_registry' | 'governance_gate' | 'artifacts_vault' | 'agent_comms'>('task_kanban');

  // Core State
  const [companyName, setCompanyName] = useState('TrueArtAvatar Autonomous Media');
  const [companyMission, setCompanyMission] = useState('Build a self-sustaining, zero-human autonomous TrueArtAvatar VidChannel & AI video creation media empire.');
  const [isEditingMission, setIsEditingMission] = useState(false);
  const [treasuryBalance, setTreasuryBalance] = useState(14820.45);
  const [hourlyBurnRate, setHourlyBurnRate] = useState(3.68);
  const [autonomyMode, setAutonomyMode] = useState<'maximizer' | 'semi_autonomous' | 'supervised'>('maximizer');
  
  // Heartbeat Timer State
  const [heartbeatTimer, setHeartbeatTimer] = useState(15);
  const [isHeartbeatRunning, setIsHeartbeatRunning] = useState(true);

  // Entities
  const [agents, setAgents] = useState<AgentNode[]>(INITIAL_AGENTS);
  const [tasks, setTasks] = useState<PaperclipTask[]>(INITIAL_TASKS);
  const [skills, setSkills] = useState<AgentSkill[]>(DEFAULT_SKILLS);
  const [logs, setLogs] = useState<HeartbeatLog[]>(INITIAL_LOGS);
  const [selectedAgent, setSelectedAgent] = useState<AgentNode>(INITIAL_AGENTS[2]); // Kobe Codec
  const [selectedTask, setSelectedTask] = useState<PaperclipTask | null>(INITIAL_TASKS[0]);
  
  // Approvals
  const [approvals, setApprovals] = useState<ApprovalItem[]>([
    {
      id: 'app-1',
      taskId: 'PC-103',
      taskTitle: 'Deploy Token Budget Circuit Breaker for CodeVid 4K Render Engine',
      agentId: 'agent-governor',
      agentName: 'Sentry Sentinel',
      type: 'skill_injection',
      description: 'Requesting permission to hot-inject token-budget-guardrail skill directly into Kobe Codec execution sandbox.',
      requestedCostUsd: 0.15,
      status: 'pending',
      createdAt: '5 mins ago',
    },
  ]);

  // Inter-agent Comms
  const [commsMessages, setCommsMessages] = useState<InterAgentMessage[]>([
    {
      id: 'msg-1',
      fromAgentId: 'agent-vp-prod',
      fromAgentName: 'Marcus Reel',
      toAgentId: 'agent-remotion-lead',
      toAgentName: 'Kobe Codec',
      channel: '#video-production',
      message: 'Kobe, we need the Hook sequence to start with a punchy 0.5s whip-pan at 60fps before the yellow subtitle drops.',
      timestamp: '00:45:10',
    },
    {
      id: 'msg-2',
      fromAgentId: 'agent-remotion-lead',
      fromAgentName: 'Kobe Codec',
      toAgentId: 'agent-vp-prod',
      toAgentName: 'Marcus Reel',
      channel: '#video-production',
      message: 'Implemented via interpolate(frame, [0, 30], [1.2, 1.0], { extrapolateRight: "clamp" }). Audio waveform synced to 132 BPM.',
      timestamp: '00:46:02',
    },
    {
      id: 'msg-3',
      fromAgentId: 'agent-governor',
      fromAgentName: 'Sentry Sentinel',
      toAgentId: 'agent-remotion-lead',
      toAgentName: 'Kobe Codec',
      channel: '#qa-reviews',
      message: 'Code syntax check passed. Verified memory context checklist checkpoint 0x8F92.',
      timestamp: '00:47:18',
    },
  ]);
  const [newCommsInput, setNewCommsInput] = useState('');

  // Modals
  const [showHireModal, setShowHireModal] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentRole, setNewAgentRole] = useState('');
  const [newAgentModel, setNewAgentModel] = useState<ModelProvider>('claude-3-7-sonnet');
  const [newAgentBudget, setNewAgentBudget] = useState(25);
  const [newAgentReportsTo, setNewAgentReportsTo] = useState('agent-ceo');

  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('P1');
  const [newTaskAgentId, setNewTaskAgentId] = useState('agent-remotion-lead');

  const [isExecutingTask, setIsExecutingTask] = useState(false);
  const [activeStepText, setActiveStepText] = useState('');

  // Heartbeat countdown effect
  useEffect(() => {
    if (!isHeartbeatRunning) return;
    const interval = setInterval(() => {
      setHeartbeatTimer((prev) => {
        if (prev <= 1) {
          triggerHeartbeatPulse();
          return 30; // reset 30s cycle
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isHeartbeatRunning, autonomyMode]);

  // Trigger Heartbeat Pulse Simulation
  const triggerHeartbeatPulse = () => {
    const timeStr = new Date().toTimeString().split(' ')[0];
    const workingAgent = agents[Math.floor(Math.random() * agents.length)];
    
    // Pick random heartbeat thought or tool execution
    const sampleThoughts = [
      `Heartbeat pulse: Checked persistent checklist. Active objective: "${workingAgent.checklist.currentObjective}".`,
      `Executed tool: codevid-react-compiler with parameters { fps: 60, resolution: "1080x1920" }.`,
      `Audited token spend: consumed 420 tokens. Total daily spend: $${(workingAgent.spentTodayUsd + 0.05).toFixed(2)}.`,
      `Memory state checkpointed to file-backed storage (solved stateless agent context retention).`,
    ];

    const randomMsg = sampleThoughts[Math.floor(Math.random() * sampleThoughts.length)];
    const costIncrement = parseFloat((Math.random() * 0.08).toFixed(3));

    const newLog: HeartbeatLog = {
      id: `log-${Date.now()}`,
      timestamp: timeStr,
      agentId: workingAgent.id,
      agentName: workingAgent.name,
      type: randomMsg.includes('tool') ? 'tool_call' : randomMsg.includes('checkpointed') ? 'state_saved' : 'thought',
      message: randomMsg,
      costDeltaUsd: costIncrement,
    };

    setLogs((prev) => [newLog, ...prev.slice(0, 49)]);
    setTreasuryBalance((prev) => Math.max(0, prev - costIncrement));

    // Update agent state
    setAgents((prev) =>
      prev.map((a) =>
        a.id === workingAgent.id
          ? {
              ...a,
              spentTodayUsd: +(a.spentTodayUsd + costIncrement).toFixed(2),
              tokensProcessed: a.tokensProcessed + Math.floor(Math.random() * 1200),
            }
          : a
      )
    );
  };

  // Run Task Execution Simulation
  const handleExecuteTask = async (task: PaperclipTask) => {
    setIsExecutingTask(true);
    const assigned = agents.find((a) => a.id === task.assignedAgentId) || agents[2];

    setActiveStepText(`[Heartbeat 1/4] Agent "${assigned.name}" loading checklist & goal alignment...`);
    await new Promise((r) => setTimeout(r, 900));

    setActiveStepText(`[Heartbeat 2/4] Injecting runtime skills [${task.skillsRequired.join(', ')}]...`);
    await new Promise((r) => setTimeout(r, 1100));

    setActiveStepText(`[Heartbeat 3/4] Synthesizing TrueArtAvatar CodeVid composition and Kinetic captions...`);
    await new Promise((r) => setTimeout(r, 1200));

    setActiveStepText(`[Heartbeat 4/4] Emitting video artifact and updating persistent memory state...`);
    await new Promise((r) => setTimeout(r, 800));

    // Finish task
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? {
              ...t,
              status: 'done',
              progressPercent: 100,
              actualCostUsd: +(t.actualCostUsd + 0.45).toFixed(2),
              artifacts: [
                ...(t.artifacts || []),
                {
                  id: `art-${Date.now()}`,
                  name: `${task.title.slice(0, 24).replace(/\s+/g, '_')}_Final.mp4`,
                  type: 'video_remotion',
                  timestamp: 'Just now',
                  content: `// TrueArtAvatar CodeVid Render Ready\n// FPS: 60 | 4K UHD | Speed Ramping: 4.5x -> 0.25x\nexport default { status: 'rendered', durationSec: 15 };`,
                },
              ],
            }
          : t
      )
    );

    setIsExecutingTask(false);
    setActiveStepText('');
    triggerHeartbeatPulse();
  };

  // Create Task
  const handleCreateTask = () => {
    if (!newTaskTitle.trim()) return;
    const newTask: PaperclipTask = {
      id: `PC-${100 + tasks.length + 1}`,
      title: newTaskTitle,
      description: newTaskDesc || 'Autonomous execution requested via TrueArtAvatar SwarmOps control plane.',
      status: 'ready',
      priority: newTaskPriority,
      assignedAgentId: newTaskAgentId,
      reporterAgentId: 'agent-ceo',
      estimatedCostUsd: 0.75,
      actualCostUsd: 0.0,
      skillsRequired: ['skill-remotion-video', 'skill-code-executor'],
      goalAlignment: 'Autonomous Media Expansion',
      createdAt: 'Just now',
      updatedAt: 'Just now',
      progressPercent: 0,
    };
    setTasks((prev) => [newTask, ...prev]);
    setNewTaskTitle('');
    setNewTaskDesc('');
    setShowCreateTaskModal(false);
  };

  // Hire Agent
  const handleHireAgent = () => {
    if (!newAgentName.trim() || !newAgentRole.trim()) return;
    const newAgent: AgentNode = {
      id: `agent-${Date.now().toString(36)}`,
      name: newAgentName,
      role: newAgentRole,
      department: 'Engineering & Video',
      reportsTo: newAgentReportsTo,
      model: newAgentModel,
      avatarColor: 'from-cyan-500 to-blue-600',
      status: 'idle',
      systemPrompt: `You are ${newAgentRole}. Execute tickets assigned by your manager using your injected skills.`,
      skills: ['skill-code-executor', 'skill-budget-auditor'],
      dailyBudgetUsd: newAgentBudget,
      spentTodayUsd: 0.0,
      tokensProcessed: 0,
      heartbeatIntervalSec: 30,
      checklist: {
        currentObjective: 'Onboarding completed. Ready for first ticket assignment.',
        activeMemoryContext: 'Initialized agent persona and memory scratchpad.',
        lastCheckpoint: 'Agent hired into TrueArtAvatar SwarmOps org chart.',
        nextStep: 'Poll Ready column on Kanban board.',
      },
    };
    setAgents((prev) => [...prev, newAgent]);
    setNewAgentName('');
    setNewAgentRole('');
    setShowHireModal(false);
  };

  // Send Inter-agent chat message
  const handleSendMessage = () => {
    if (!newCommsInput.trim()) return;
    const newMsg: InterAgentMessage = {
      id: `msg-${Date.now()}`,
      fromAgentId: 'user-admin',
      fromAgentName: 'Commander (Human Lead)',
      toAgentId: selectedAgent.id,
      toAgentName: selectedAgent.name,
      channel: '#leadership',
      message: newCommsInput,
      timestamp: new Date().toTimeString().split(' ')[0],
    };
    setCommsMessages((prev) => [...prev, newMsg]);
    setNewCommsInput('');
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#07090e] text-gray-100 overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Paperclip Platform Header & Treasury Control Plane */}
      <header className="border-b border-gray-800/90 bg-[#0c0e17] px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Return to Studio Hub"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          {/* Paperclip Logo & Company Name */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 text-white shadow-lg shadow-indigo-500/30">
              {/* Paperclip SVG icon */}
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-indigo-400">
                  TRUEARTAVATAR SWARMOPS
                </span>
                <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                  v2.0 Orchestrator
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>{companyName}</span>
                <button
                  onClick={() => setIsEditingMission(!isEditingMission)}
                  className="text-gray-500 hover:text-gray-300 text-xs"
                  title="Edit Mission Statement"
                >
                  ✎
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Telemetry & Heartbeat Pulse Monitor */}
        <div className="flex items-center gap-4">
          {/* Treasury Balance */}
          <div className="bg-gray-950/80 border border-gray-800 rounded-xl px-3.5 py-1.5 flex items-center gap-3">
            <div>
              <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Treasury</div>
              <div className="text-xs font-black text-emerald-400 font-mono">
                ${treasuryBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
            <div className="w-px h-6 bg-gray-800" />
            <div>
              <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Burn Rate</div>
              <div className="text-xs font-bold text-amber-400 font-mono">
                ${hourlyBurnRate.toFixed(2)}/hr
              </div>
            </div>
          </div>

          {/* Autonomy Mode Selector */}
          <div className="flex bg-gray-950 border border-gray-800 rounded-xl p-1 text-xs">
            <button
              onClick={() => setAutonomyMode('maximizer')}
              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition ${
                autonomyMode === 'maximizer'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
              title="Full autonomous execution on heartbeat pulses"
            >
              <span>🚀</span>
              <span>Maximizer</span>
            </button>
            <button
              onClick={() => setAutonomyMode('semi_autonomous')}
              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition ${
                autonomyMode === 'semi_autonomous'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
              title="Human approval required for budget & deployments"
            >
              <span>🛡️</span>
              <span>Semi-Auto</span>
            </button>
            <button
              onClick={() => setAutonomyMode('supervised')}
              className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition ${
                autonomyMode === 'supervised'
                  ? 'bg-gray-800 text-white shadow'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
              title="Manual execution only"
            >
              <span>⏸️</span>
              <span>Supervised</span>
            </button>
          </div>

          {/* Heartbeat Pulse Button & Countdown */}
          <button
            onClick={triggerHeartbeatPulse}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-pink-500/25 transition active:scale-95"
            title="Force immediate heartbeat pulse to all agents"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
            </span>
            <span>Pulse Now ({heartbeatTimer}s)</span>
          </button>
        </div>
      </header>

      {/* Mission Alignment Banner */}
      {isEditingMission ? (
        <div className="bg-indigo-950/40 border-b border-indigo-500/30 px-6 py-2.5 flex items-center gap-3">
          <span className="text-xs font-bold text-indigo-300 font-mono">MISSION:</span>
          <input
            type="text"
            value={companyMission}
            onChange={(e) => setCompanyMission(e.target.value)}
            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => setIsEditingMission(false)}
            className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
          >
            Save Goal
          </button>
        </div>
      ) : (
        <div className="bg-[#0a0c13] border-b border-gray-800/80 px-6 py-2 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-2 truncate">
            <span className="font-mono text-indigo-400 font-bold">🎯 STRATEGIC MISSION:</span>
            <span className="text-gray-300 font-medium truncate">{companyMission}</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-[11px] font-mono text-gray-400 shrink-0">
            <span>Active Agents: <strong className="text-white">{agents.length}</strong></span>
            <span>Completed Tasks: <strong className="text-emerald-400">{tasks.filter(t => t.status === 'done').length}/{tasks.length}</strong></span>
            <span>Pending Approvals: <strong className="text-amber-400">{approvals.filter(a => a.status === 'pending').length}</strong></span>
          </div>
        </div>
      )}

      {/* Studio Navigation Bar */}
      <nav className="bg-[#0a0c13] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'task_kanban', label: '📋 Tasks & Issues Board', icon: '📋' },
            { id: 'org_chart', label: '🏢 Org Chart & Agents', icon: '🏢' },
            { id: 'heartbeat_engine', label: '💓 Heartbeat & Checklist', icon: '💓' },
            { id: 'skills_registry', label: '🧰 Runtime Skills Injection', icon: '🧰' },
            { id: 'governance_gate', label: `🛡️ Approvals (${approvals.filter(a => a.status === 'pending').length})`, icon: '🛡️' },
            { id: 'artifacts_vault', label: '📦 Output Artifacts', icon: '📦' },
            { id: 'agent_comms', label: '💬 Inter-Agent Matrix', icon: '💬' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Quick Launch Connected Studio Handshake */}
        <div className="hidden lg:flex items-center gap-2">
          {onNavigateToRemotion && (
            <button
              onClick={onNavigateToRemotion}
              className="px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-800 hover:border-indigo-500/60 text-[11px] font-semibold text-gray-300 hover:text-indigo-300 transition flex items-center gap-1"
            >
              <span>🎬</span> TrueArtAvatar CodeVid
            </button>
          )}
          {onNavigateToSpeedRamp && (
            <button
              onClick={onNavigateToSpeedRamp}
              className="px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-800 hover:border-pink-500/60 text-[11px] font-semibold text-gray-300 hover:text-pink-300 transition flex items-center gap-1"
            >
              <span>⚡</span> Speed Ramping
            </button>
          )}
        </div>
      </nav>

      {/* Main Content Area Based on Active Tab */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: TASK & ISSUE KANBAN BOARD */}
        {/* ============================================================ */}
        {activeTab === 'task_kanban' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header controls */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>Issue & Task Management</span>
                  <span className="text-xs font-mono font-normal text-gray-400">
                    (Atomic Autonomous Execution Engine)
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  Every task aligns with strategic goals and executes atomically during agent heartbeat pulses.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setShowCreateTaskModal(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow transition"
                >
                  <span>+</span> New Issue Ticket
                </button>
              </div>
            </div>

            {/* Live Task Execution Banner if running */}
            {isExecutingTask && (
              <div className="p-4 rounded-2xl bg-indigo-950/60 border border-indigo-500/50 shadow-xl flex items-center justify-between gap-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                  <div>
                    <div className="text-xs font-bold text-white uppercase tracking-wider">
                      Executing Agent Heartbeat
                    </div>
                    <div className="text-xs text-indigo-300 font-mono">{activeStepText}</div>
                  </div>
                </div>
                <div className="text-xs font-mono text-gray-400">Atomic Lock Active</div>
              </div>
            )}

            {/* Kanban Columns */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {(
                [
                  { id: 'backlog', title: 'Backlog', color: 'border-gray-700', badge: 'bg-gray-800 text-gray-400' },
                  { id: 'ready', title: 'Ready (To Do)', color: 'border-blue-700/60', badge: 'bg-blue-900/60 text-blue-300' },
                  { id: 'in_progress', title: 'In Progress (Active)', color: 'border-indigo-500', badge: 'bg-indigo-900/60 text-indigo-300' },
                  { id: 'review_gate', title: 'Review & Governance', color: 'border-amber-600/60', badge: 'bg-amber-900/60 text-amber-300' },
                  { id: 'done', title: 'Done (Completed)', color: 'border-emerald-600/60', badge: 'bg-emerald-900/60 text-emerald-300' },
                ] as const
              ).map((col) => {
                const columnTasks = tasks.filter((t) => t.status === col.id);
                return (
                  <div
                    key={col.id}
                    className={`bg-[#0d101a] rounded-2xl border ${col.color} p-3.5 flex flex-col min-h-[500px] shadow-lg`}
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-gray-800/80 mb-3">
                      <h3 className="text-xs font-bold text-gray-200">{col.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${col.badge}`}>
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="space-y-3 flex-1 overflow-y-auto">
                      {columnTasks.map((task) => {
                        const assignedAgent = agents.find((a) => a.id === task.assignedAgentId);
                        const isSelected = selectedTask?.id === task.id;

                        return (
                          <div
                            key={task.id}
                            onClick={() => setSelectedTask(task)}
                            className={`p-3.5 rounded-xl border transition cursor-pointer flex flex-col justify-between gap-2.5 ${
                              isSelected
                                ? 'bg-indigo-950/50 border-indigo-500 shadow-md'
                                : 'bg-[#121624] hover:bg-[#161a2c] border-gray-800 hover:border-gray-700'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="font-mono text-[10px] text-gray-500 font-bold">{task.id}</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono ${
                                    task.priority === 'P0'
                                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                      : task.priority === 'P1'
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                      : 'bg-blue-500/20 text-blue-300'
                                  }`}
                                >
                                  {task.priority}
                                </span>
                              </div>

                              <h4 className="text-xs font-bold text-white line-clamp-2 mb-1">
                                {task.title}
                              </h4>
                              <p className="text-[11px] text-gray-400 line-clamp-2">
                                {task.description}
                              </p>
                            </div>

                            {/* Progress bar if in progress */}
                            {task.status === 'in_progress' && (
                              <div>
                                <div className="flex justify-between text-[10px] text-gray-400 mb-1 font-mono">
                                  <span>Heartbeat Progress</span>
                                  <span>{task.progressPercent}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full transition-all duration-300"
                                    style={{ width: `${task.progressPercent}%` }}
                                  />
                                </div>
                              </div>
                            )}

                            {/* Footer info: assigned agent + cost + run button */}
                            <div className="pt-2 border-t border-gray-800/80 flex items-center justify-between text-[11px]">
                              <div className="flex items-center gap-1.5 text-gray-300">
                                <div
                                  className={`w-4 h-4 rounded-full bg-gradient-to-br ${
                                    assignedAgent?.avatarColor || 'from-gray-500 to-gray-700'
                                  } flex items-center justify-center text-[8px] font-black text-white`}
                                >
                                  {assignedAgent?.name.charAt(0)}
                                </div>
                                <span className="truncate max-w-[80px]">{assignedAgent?.name.split(' ')[0]}</span>
                              </div>

                              <span className="font-mono text-emerald-400 font-semibold text-[10px]">
                                ${task.actualCostUsd.toFixed(2)}
                              </span>
                            </div>

                            {/* Action Trigger Button */}
                            {task.status !== 'done' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleExecuteTask(task);
                                }}
                                disabled={isExecutingTask}
                                className="w-full py-1 rounded-lg bg-indigo-600/80 hover:bg-indigo-600 disabled:opacity-50 text-white text-[11px] font-bold transition flex items-center justify-center gap-1 mt-1"
                              >
                                <span>⚡</span> Run Heartbeat Task
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Task Details Drawer */}
            {selectedTask && (
              <div className="bg-[#0c0f18] rounded-2xl border border-gray-800 p-5 shadow-2xl">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-indigo-400 font-bold">{selectedTask.id}</span>
                      <span className="px-2 py-0.5 rounded bg-gray-800 text-gray-300 text-xs font-mono font-bold">
                        Priority {selectedTask.priority}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-indigo-900/60 text-indigo-300 text-xs font-bold capitalize">
                        Status: {selectedTask.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white">{selectedTask.title}</h3>
                    <p className="text-xs text-gray-400 mt-1">{selectedTask.description}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleExecuteTask(selectedTask)}
                      disabled={isExecutingTask || selectedTask.status === 'done'}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/25 transition disabled:opacity-50 flex items-center gap-1.5"
                    >
                      <span>⚡</span> Execute on Heartbeat
                    </button>
                  </div>
                </div>

                {/* Task Artifacts Display */}
                {selectedTask.artifacts && selectedTask.artifacts.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-800">
                    <h4 className="text-xs font-bold text-gray-300 mb-2 flex items-center gap-2">
                      <span>📦 Output Artifacts Generated:</span>
                    </h4>
                    <div className="space-y-3">
                      {selectedTask.artifacts.map((art) => (
                        <div key={art.id} className="bg-gray-950 border border-gray-800 rounded-xl p-3.5">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-mono font-bold text-indigo-300">{art.name}</span>
                            <span className="text-[10px] text-gray-500 font-mono">{art.timestamp}</span>
                          </div>
                          {art.content && (
                            <pre className="bg-[#08090f] p-3 rounded-lg text-[11px] font-mono text-gray-300 overflow-x-auto border border-gray-900 leading-relaxed">
                              {art.content}
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: ORG CHART & AGENT ROSTER */}
        {/* ============================================================ */}
        {activeTab === 'org_chart' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>Organizational Structure & Agents</span>
                </h2>
                <p className="text-xs text-gray-400">
                  Manage agent reporting lines, persona system prompts, daily token budgets, and runtime model selection.
                </p>
              </div>

              <button
                onClick={() => setShowHireModal(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg transition flex items-center gap-1.5"
              >
                <span>+</span> Hire New Agent
              </button>
            </div>

            {/* Visual Org Tree / Roster Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {agents.map((agent) => {
                const manager = agents.find((a) => a.id === agent.reportsTo);
                const isSelected = selectedAgent.id === agent.id;

                return (
                  <div
                    key={agent.id}
                    onClick={() => setSelectedAgent(agent)}
                    className={`rounded-2xl border p-5 transition cursor-pointer flex flex-col justify-between shadow-xl ${
                      isSelected
                        ? 'bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500/50'
                        : 'bg-[#0e111a] hover:bg-[#121624] border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    <div>
                      {/* Top bar: Avatar + Status + Department */}
                      <div className="flex items-start justify-between gap-3 mb-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${agent.avatarColor} flex items-center justify-center text-white font-black text-base shadow-md`}
                          >
                            {agent.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-bold text-sm text-white flex items-center gap-2">
                              <span>{agent.name}</span>
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  agent.status === 'executing'
                                    ? 'bg-emerald-400 animate-ping'
                                    : agent.status === 'awaiting_approval'
                                    ? 'bg-amber-400'
                                    : 'bg-blue-400'
                                }`}
                              />
                            </h3>
                            <p className="text-xs text-indigo-400 font-semibold">{agent.role}</p>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded-full bg-gray-900 text-gray-400 border border-gray-800 text-[10px] font-mono">
                          {agent.department}
                        </span>
                      </div>

                      {/* Model & Reporting Line */}
                      <div className="bg-gray-950/80 rounded-xl p-2.5 border border-gray-800/80 mb-3 space-y-1 text-xs">
                        <div className="flex justify-between text-gray-400">
                          <span>LLM Model:</span>
                          <span className="font-mono text-white font-semibold">{agent.model}</span>
                        </div>
                        <div className="flex justify-between text-gray-400">
                          <span>Reports To:</span>
                          <span className="text-indigo-300 font-medium">{manager ? manager.name : 'None (Top Executive)'}</span>
                        </div>
                        <div className="flex justify-between text-gray-400">
                          <span>Heartbeat:</span>
                          <span className="font-mono text-gray-300">Every {agent.heartbeatIntervalSec}s</span>
                        </div>
                      </div>

                      {/* Active Checklist Summary (Memento Man Solution) */}
                      <div className="bg-[#090b12] rounded-xl p-3 border border-gray-900 text-xs mb-3">
                        <div className="text-[10px] font-bold uppercase text-gray-500 font-mono mb-1">
                          Persistent Memory Checklist:
                        </div>
                        <p className="text-gray-300 text-xs line-clamp-2">
                          {agent.checklist.currentObjective}
                        </p>
                      </div>

                      {/* Skills Badges */}
                      <div className="flex flex-wrap gap-1 mb-4">
                        {agent.skills.map((sId) => {
                          const sk = skills.find((s) => s.id === sId);
                          return (
                            <span
                              key={sId}
                              className="px-2 py-0.5 rounded-md bg-indigo-950/60 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono flex items-center gap-1"
                            >
                              <span>{sk?.icon || '⚡'}</span>
                              <span>{sk?.name || sId}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Spend & Token Telemetry Footer */}
                    <div className="pt-3 border-t border-gray-800 flex items-center justify-between text-xs font-mono">
                      <div>
                        <div className="text-[10px] text-gray-500">Daily Spend</div>
                        <div className="text-emerald-400 font-bold">
                          ${agent.spentTodayUsd.toFixed(2)} / ${agent.dailyBudgetUsd.toFixed(2)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-gray-500">Tokens Processed</div>
                        <div className="text-gray-300 font-bold">{agent.tokensProcessed.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: HEARTBEAT ENGINE & CHECKLIST INSPECTOR */}
        {/* ============================================================ */}
        {activeTab === 'heartbeat_engine' && (
          <div className="space-y-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Realtime Heartbeat Activity Stream */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>Live Heartbeat Activity Feed</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </h3>
                  <p className="text-xs text-gray-400">
                    Real-time pulses, thought steps, tool invocations, and memory state checkpoints.
                  </p>
                </div>

                <button
                  onClick={() => setLogs([])}
                  className="text-xs text-gray-500 hover:text-gray-300"
                >
                  Clear Console
                </button>
              </div>

              {/* Console log box */}
              <div className="bg-[#090b12] rounded-2xl border border-gray-800 p-4 font-mono text-xs h-[520px] overflow-y-auto space-y-2.5 shadow-inner">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-xl bg-gray-950/70 border border-gray-800/80 hover:border-gray-700 transition space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-gray-500">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 font-bold">{log.timestamp}</span>
                        <span className="px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 font-bold">
                          {log.agentName}
                        </span>
                        <span
                          className={`uppercase font-bold ${
                            log.type === 'tool_call'
                              ? 'text-amber-400'
                              : log.type === 'artifact_emitted'
                              ? 'text-emerald-400'
                              : log.type === 'state_saved'
                              ? 'text-purple-400'
                              : 'text-blue-400'
                          }`}
                        >
                          [{log.type}]
                        </span>
                      </div>
                      {log.costDeltaUsd && (
                        <span className="text-emerald-400 font-bold">+${log.costDeltaUsd.toFixed(3)}</span>
                      )}
                    </div>
                    <p className="text-gray-200 leading-relaxed">{log.message}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 1 Col: Persistent State & "Memento Man" Checklist Inspector */}
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Heartbeat Checklist Inspector</span>
                </h3>
                <p className="text-xs text-gray-400">
                  Persistent context & memory checkpoints solving the stateless agent dilemma.
                </p>
              </div>

              {/* Agent selector dropdown */}
              <div className="bg-[#0e111a] rounded-2xl border border-gray-800 p-4 space-y-4 shadow-xl">
                <div>
                  <label className="text-[11px] font-bold text-gray-400 uppercase font-mono block mb-1.5">
                    Inspect Agent Memory:
                  </label>
                  <select
                    value={selectedAgent.id}
                    onChange={(e) => {
                      const found = agents.find((a) => a.id === e.target.value);
                      if (found) setSelectedAgent(found);
                    }}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.role})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Checklist Fields */}
                <div className="space-y-3 text-xs">
                  <div className="bg-gray-950 p-3 rounded-xl border border-gray-800">
                    <div className="text-[10px] font-mono font-bold text-indigo-400 uppercase mb-1">
                      1. Current Active Objective:
                    </div>
                    <p className="text-white font-medium">{selectedAgent.checklist.currentObjective}</p>
                  </div>

                  <div className="bg-gray-950 p-3 rounded-xl border border-gray-800">
                    <div className="text-[10px] font-mono font-bold text-purple-400 uppercase mb-1">
                      2. Persistent Memory Context:
                    </div>
                    <p className="text-gray-300">{selectedAgent.checklist.activeMemoryContext}</p>
                  </div>

                  <div className="bg-gray-950 p-3 rounded-xl border border-gray-800">
                    <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase mb-1">
                      3. Last Checkpoint Hash:
                    </div>
                    <p className="text-gray-300 font-mono">{selectedAgent.checklist.lastCheckpoint}</p>
                  </div>

                  <div className="bg-gray-950 p-3 rounded-xl border border-gray-800">
                    <div className="text-[10px] font-mono font-bold text-amber-400 uppercase mb-1">
                      4. Scheduled Next Step on Pulse:
                    </div>
                    <p className="text-amber-200">{selectedAgent.checklist.nextStep}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: RUNTIME SKILLS & TOOL REGISTRY */}
        {/* ============================================================ */}
        {activeTab === 'skills_registry' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>Runtime Skills & Tool Registry</span>
                </h2>
                <p className="text-xs text-gray-400">
                  Inject capabilities into agents dynamically at runtime without retraining or restarting sessions.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {skills.map((skill) => (
                <div
                  key={skill.id}
                  className="bg-[#0e111a] rounded-2xl border border-gray-800 p-5 flex flex-col justify-between shadow-xl hover:border-indigo-500/50 transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-center text-xl shadow">
                          {skill.icon}
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-white">{skill.name}</h3>
                          <span className="text-[10px] font-mono text-indigo-400">v{skill.version}</span>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded bg-gray-900 text-gray-400 text-[10px] font-mono border border-gray-800">
                        {skill.category}
                      </span>
                    </div>

                    <p className="text-xs text-gray-400 leading-relaxed mb-4">{skill.description}</p>
                  </div>

                  <div className="pt-3 border-t border-gray-800 flex items-center justify-between">
                    <span className="text-xs text-emerald-400 font-mono flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      Runtime Injected
                    </span>

                    <button
                      onClick={() => {
                        setSkills((prev) =>
                          prev.map((s) => (s.id === skill.id ? { ...s, enabled: !s.enabled } : s))
                        );
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                        skill.enabled
                          ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                          : 'bg-gray-800 text-gray-400 hover:text-white'
                      }`}
                    >
                      {skill.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: GOVERNANCE & APPROVALS INBOX */}
        {/* ============================================================ */}
        {activeTab === 'governance_gate' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Human-in-the-Loop Governance & Approvals</span>
              </h2>
              <p className="text-xs text-gray-400">
                Review, audit, approve or roll back proposed agent actions, budget increases, and external releases.
              </p>
            </div>

            {approvals.length === 0 ? (
              <div className="p-12 text-center bg-gray-950/60 rounded-3xl border border-gray-800">
                <div className="text-4xl mb-3">🛡️</div>
                <h3 className="text-sm font-bold text-white">All Governance Checks Clear</h3>
                <p className="text-xs text-gray-400">No pending approval requests requiring human intervention.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {approvals.map((app) => (
                  <div
                    key={app.id}
                    className="bg-[#0e111a] rounded-2xl border border-gray-800 p-5 shadow-xl space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs text-amber-400 font-bold">[{app.type.toUpperCase()}]</span>
                          <span className="text-xs text-gray-400">Requested by <strong>{app.agentName}</strong></span>
                        </div>
                        <h3 className="text-sm font-bold text-white">{app.taskTitle}</h3>
                        <p className="text-xs text-gray-300 mt-1">{app.description}</p>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase font-mono ${
                          app.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : app.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>

                    {app.status === 'pending' && (
                      <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-800">
                        <button
                          onClick={() => {
                            setApprovals((prev) =>
                              prev.map((a) => (a.id === app.id ? { ...a, status: 'rejected' } : a))
                            );
                          }}
                          className="px-4 py-1.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-rose-400 border border-rose-500/30 text-xs font-bold transition"
                        >
                          Reject & Rollback
                        </button>
                        <button
                          onClick={() => {
                            setApprovals((prev) =>
                              prev.map((a) => (a.id === app.id ? { ...a, status: 'approved' } : a))
                            );
                            triggerHeartbeatPulse();
                          }}
                          className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow transition flex items-center gap-1"
                        >
                          <span>✓</span> Approve & Continue
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 6: ARTIFACTS VAULT */}
        {/* ============================================================ */}
        {activeTab === 'artifacts_vault' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Output Artifacts Vault</span>
              </h2>
              <p className="text-xs text-gray-400">
                Inspect, download, and review TrueArtAvatar CodeVid compositions, intelligence reports, and code deliverables.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {tasks
                .flatMap((t) => (t.artifacts || []).map((art) => ({ ...art, taskRef: t })))
                .map((art) => (
                  <div
                    key={art.id}
                    className="bg-[#0e111a] rounded-2xl border border-gray-800 p-5 shadow-xl flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono font-bold text-indigo-400 flex items-center gap-1.5">
                          <span>{art.type === 'video_remotion' ? '🎬' : '📄'}</span>
                          <span>{art.name}</span>
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">{art.timestamp}</span>
                      </div>
                      <div className="text-xs text-gray-400 mb-3">
                        Generated for: <strong className="text-gray-200">{art.taskRef.title}</strong>
                      </div>

                      {art.content && (
                        <pre className="bg-[#08090f] p-3.5 rounded-xl text-[11px] font-mono text-gray-300 overflow-x-auto border border-gray-900 max-h-48 leading-relaxed">
                          {art.content}
                        </pre>
                      )}
                    </div>

                    <div className="pt-4 border-t border-gray-800 flex items-center justify-between mt-4">
                      <span className="text-xs text-emerald-400 font-mono">Status: Verified 4K</span>
                      <button
                        onClick={() => {
                          const blob = new Blob([art.content || ''], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = art.name;
                          a.click();
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow transition flex items-center gap-1.5"
                      >
                        <span>⬇</span> Export Artifact
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 7: INTER-AGENT COMMS MATRIX */}
        {/* ============================================================ */}
        {activeTab === 'agent_comms' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Inter-Agent Communication Matrix</span>
              </h2>
              <p className="text-xs text-gray-400">
                Live transcript of autonomous agents delegating tickets, requesting peer reviews, and coordinating assets.
              </p>
            </div>

            {/* Chat Messages Container */}
            <div className="bg-[#090b12] rounded-2xl border border-gray-800 p-4 h-[480px] overflow-y-auto space-y-3.5 shadow-inner">
              {commsMessages.map((msg) => {
                const isUser = msg.fromAgentId === 'user-admin';
                return (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-2xl border ${
                      isUser
                        ? 'bg-indigo-950/60 border-indigo-500/40 ml-12'
                        : 'bg-[#101422] border-gray-800/90 mr-12'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1 font-mono">
                      <div className="flex items-center gap-2">
                        <strong className={isUser ? 'text-indigo-300' : 'text-purple-300'}>
                          {msg.fromAgentName}
                        </strong>
                        <span>→</span>
                        <strong className="text-gray-300">{msg.toAgentName}</strong>
                        <span className="px-1.5 py-0.2 rounded bg-gray-900 text-gray-500">{msg.channel}</span>
                      </div>
                      <span>{msg.timestamp}</span>
                    </div>
                    <p className="text-xs text-gray-200 leading-relaxed">{msg.message}</p>
                  </div>
                );
              })}
            </div>

            {/* Direct message prompt input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newCommsInput}
                onChange={(e) => setNewCommsInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Broadcast directive or direct message to active agent..."
                className="flex-1 bg-gray-900 border border-gray-700/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 shadow-inner"
              />
              <button
                onClick={handleSendMessage}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow transition"
              >
                Send Directive
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ============================================================ */}
      {/* MODAL: HIRE NEW AGENT */}
      {/* ============================================================ */}
      {showHireModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0e111a] rounded-3xl border border-gray-800 max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Hire New Agent into Org Chart</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-gray-400 block mb-1">Agent Name:</label>
                <input
                  type="text"
                  value={newAgentName}
                  onChange={(e) => setNewAgentName(e.target.value)}
                  placeholder="e.g. Leo Soundcraft"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1">Role Title:</label>
                <input
                  type="text"
                  value={newAgentRole}
                  onChange={(e) => setNewAgentRole(e.target.value)}
                  placeholder="e.g. Foley Audio & Dubbing Specialist"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1">LLM Model Provider:</label>
                <select
                  value={newAgentModel}
                  onChange={(e) => setNewAgentModel(e.target.value as ModelProvider)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="claude-3-7-sonnet">TrueArtAvatar Reasoner Pro (Architecture)</option>
                  <option value="codex">TrueArtAvatar CodeGen (React / CodeVid)</option>
                  <option value="gemini-3-8-flash">TrueArtAvatar FlashEngine (Ultra Latency)</option>
                  <option value="deepseek-v3">TrueArtAvatar DeepSearch (Deep Research)</option>
                </select>
              </div>

              <div>
                <label className="text-gray-400 block mb-1">Reports To (Manager):</label>
                <select
                  value={newAgentReportsTo}
                  onChange={(e) => setNewAgentReportsTo(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-gray-400 block mb-1">Daily Token Budget Limit ($USD):</label>
                <input
                  type="number"
                  value={newAgentBudget}
                  onChange={(e) => setNewAgentBudget(Number(e.target.value))}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-800">
              <button
                onClick={() => setShowHireModal(false)}
                className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleHireAgent}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow"
              >
                Onboard Agent
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: CREATE NEW TASK */}
      {/* ============================================================ */}
      {showCreateTaskModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0e111a] rounded-3xl border border-gray-800 max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Create New Task Issue</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-gray-400 block mb-1">Task Title:</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Generate 4K Speed Ramp Sequence for Product Hook"
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1">Description / Prompt:</label>
                <textarea
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  rows={3}
                  placeholder="Specify frame duration, CodeVid parameters, caption styles, etc."
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1">Priority:</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                  >
                    <option value="P0">P0 - Critical</option>
                    <option value="P1">P1 - High</option>
                    <option value="P2">P2 - Medium</option>
                    <option value="P3">P3 - Low</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 block mb-1">Assign To Agent:</label>
                  <select
                    value={newTaskAgentId}
                    onChange={(e) => setNewTaskAgentId(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.role.slice(0, 16)}...)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-800">
              <button
                onClick={() => setShowCreateTaskModal(false)}
                className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTask}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow"
              >
                Dispatch Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaperclipStudio;
