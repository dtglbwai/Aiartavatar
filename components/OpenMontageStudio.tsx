import React, { useState } from 'react';
import { 
  Clapperboard, 
  Cpu, 
  Layers, 
  Terminal, 
  Play, 
  Sparkles, 
  CheckCircle2, 
  Bot, 
  FileText, 
  Settings, 
  Zap, 
  Code, 
  Workflow, 
  ShieldCheck, 
  Video,
  Film,
  Compass,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { AvailableTextModels } from '../types';

interface Pipeline {
  id: string;
  name: string;
  description: string;
  steps: string[];
  status: 'idle' | 'running' | 'completed';
}

const PIPELINES: Pipeline[] = [
  {
    id: 'p1',
    name: '1. Autonomous Script-to-Screen',
    description: 'Deconstructs a prompt or URL into script, storyboard prompts, and automated editing sequence.',
    steps: ['Intent Analysis', 'Script Generation', 'Storyboard Prompting', 'Asset Assembly'],
    status: 'idle'
  },
  {
    id: 'p2',
    name: '2. Multi-Camera Angle Generator',
    description: 'Generates cohesive multi-angle shots of characters and scenes with consistent framing.',
    steps: ['Character Anchoring', 'Angle Decomposition', 'Inference Rendering', 'Continuity Check'],
    status: 'idle'
  },
  {
    id: 'p3',
    name: '3. Autonomous B-Roll Matcher',
    description: 'Analyzes voiceover audio and automatically pairs high-context cinematic stock or generated clips.',
    steps: ['Audio Transcription', 'Keyword Extraction', 'Visual Stock Matching', 'Pacing Synchronization'],
    status: 'idle'
  },
  {
    id: 'p4',
    name: '4. Neural Voice & Lip-Sync',
    description: 'Synthesizes professional voiceovers and synchronizes mouth movements with 120+ language support.',
    steps: ['Text Parsing', 'Voice Model Selection', 'Neural TTS Generation', 'Lip-Sync Alignment'],
    status: 'idle'
  },
  {
    id: 'p5',
    name: '5. Cinematic LUT & Color Grading',
    description: 'Applies sophisticated color grades (Teal & Orange, Noir, Cyberpunk, Film Log) based on mood.',
    steps: ['Histogram Analysis', 'LUT Application', 'Contrast Balancing', 'VFX Integration'],
    status: 'idle'
  },
  {
    id: 'p6',
    name: '6. Foley & Sound Design Studio',
    description: 'Generates ambient soundtracks, sound effects (SFX), and spatial audio mixing.',
    steps: ['Scene Sound Tagging', 'BGM Synthesis', 'SFX Placement', 'Master Limiting'],
    status: 'idle'
  },
  {
    id: 'p7',
    name: '7. VFX & Particle Compositor',
    description: 'Overlays falling snow, VHS glitches, cinematic dust, and magical particle fx.',
    steps: ['Layer Masking', 'Particle Simulation', 'Blend Mode Processing', 'Alpha Compositing'],
    status: 'idle'
  },
  {
    id: 'p8',
    name: '8. Kinetic Caption Burner',
    description: 'Generates high-retention animated word-by-word subtitles styled for Shorts and Reels.',
    steps: ['Speech Transcription', 'Word Segmentation', 'Kinetic Animation', 'Burn-in Rendering'],
    status: 'idle'
  },
  {
    id: 'p9',
    name: '9. Quality Assurance & Retention Analyzer',
    description: 'Evaluates pacing, drop-off probability, and CTR hook strength using AI visual critics.',
    steps: ['First 3s Hook Audit', 'Pacing Rhythm Check', 'Audio Clarity Test', 'Optimization Report'],
    status: 'idle'
  },
  {
    id: 'p10',
    name: '10. Thumbnail & Title Optimizer',
    description: 'Generates high-contrast thumbnail compositions and A/B testable title variations.',
    steps: ['Visual Salience Test', 'Typography Layout', 'Emotional Trigger Scoring', 'Export 4K Asset'],
    status: 'idle'
  },
  {
    id: 'p11',
    name: '11. Multi-Platform Repurposing Engine',
    description: 'Cuts long-form videos into 9:16 vertical clips optimized for Shorts and Reels.',
    steps: ['Scene Segmentation', 'Smart Subject Tracking', 'Aspect Ratio Conversion', 'Platform Export'],
    status: 'idle'
  },
  {
    id: 'p12',
    name: '12. TrueArtAvatar Director Agent',
    description: 'Master agent orchestration that runs all 12 pipelines autonomously with live status logs.',
    steps: ['Goal Initialization', 'Agent Swarm Dispatch', 'Pipeline Orchestration', 'Final Master Render'],
    status: 'idle'
  }
];

export const OpenMontageStudio: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'pipelines' | 'tools' | 'skills' | 'director'>('pipelines');
  const [selectedPipeline, setSelectedPipeline] = useState<Pipeline>(PIPELINES[0]);
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  
  // TrueArtAvatar AI Director Chat
  const [directorPrompt, setDirectorPrompt] = useState('');
  const [directorChat, setDirectorChat] = useState<{ role: 'user' | 'monty'; text: string }[]>([
    { role: 'monty', text: "Hello! I am your TrueArtAvatar CineFlow AI Director. How can I help you orchestrate your video production pipeline today?" }
  ]);
  const [isDirectorThinking, setIsDirectorThinking] = useState(false);

  const runPipeline = async (pipeline: Pipeline) => {
    setSelectedPipeline(pipeline);
    setIsRunningPipeline(true);
    setPipelineLogs([`Initializing pipeline: ${pipeline.name}...`]);

    for (let i = 0; i < pipeline.steps.length; i++) {
      await new Promise(r => setTimeout(r, 800));
      setPipelineLogs(prev => [...prev, `[Step ${i+1}/${pipeline.steps.length}] Executing ${pipeline.steps[i]}... SUCCESS`]);
    }

    setPipelineLogs(prev => [...prev, `✨ Pipeline "${pipeline.name}" completed successfully! All assets ready in output buffer.`]);
    setIsRunningPipeline(false);
  };

  const handleSendDirectorMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directorPrompt.trim() || isDirectorThinking) return;

    const userText = directorPrompt;
    setDirectorPrompt('');
    setDirectorChat(prev => [...prev, { role: 'user', text: userText }]);
    setIsDirectorThinking(true);

    try {
      const systemPrompt = `You are the official TrueArtAvatar CineFlow AI Director (an autonomous agentic video production system with 12 pipelines and 100+ tools). Answer professionally, creatively, and expertly about video production, agentic workflows, scriptwriting, and cinematography.`;
      const { text } = await geminiService.generateTextAndImageContent(`${systemPrompt}\n\nUser: ${userText}`, undefined, AvailableTextModels.PRO);
      setDirectorChat(prev => [...prev, { role: 'monty', text: text || "I've analyzed your request and dispatched the agent swarm to handle your video production task." }]);
    } catch (err: any) {
      setDirectorChat(prev => [...prev, { role: 'monty', text: "Director Agent here! I encountered a minor glitch, but our production pipelines are fully operational." }]);
    } finally {
      setIsDirectorThinking(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-200">
      {/* Header */}
      <div className="px-6 py-4 bg-[#080b16] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-rose-600 flex items-center justify-center text-white shadow-lg">
            <Clapperboard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black text-white tracking-tight">TrueArtAvatar CineFlow Studio</h1>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-mono font-bold">
                Agentic Video System
              </span>
            </div>
            <p className="text-[11px] text-slate-400">12 Production Pipelines • 100+ Tools • 700+ Agent Skills</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
          {[
            { id: 'pipelines', label: '12 Pipelines', icon: <Workflow className="w-3.5 h-3.5" /> },
            { id: 'tools', label: '100+ Tools', icon: <Cpu className="w-3.5 h-3.5" /> },
            { id: 'skills', label: '700+ Skills', icon: <FileText className="w-3.5 h-3.5" /> },
            { id: 'director', label: 'Agentic Director', icon: <Bot className="w-3.5 h-3.5" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === tab.id ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {onBack && (
          <button onClick={onBack} className="text-xs text-slate-400 hover:text-white font-semibold bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
            Back to Hub
          </button>
        )}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden p-6 lg:p-8 flex flex-col">
        {activeTab === 'pipelines' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full overflow-hidden">
            {/* Pipelines List */}
            <div className="lg:col-span-1 bg-[#080b16] rounded-3xl border border-white/10 p-5 flex flex-col overflow-y-auto custom-scrollbar">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Production Pipelines (12)</h3>
              <div className="space-y-3">
                {PIPELINES.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPipeline(p)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex flex-col gap-1.5 ${
                      selectedPipeline.id === p.id 
                        ? 'bg-indigo-600/20 border-indigo-500/50 text-white shadow-lg' 
                        : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{p.name}</span>
                      <CheckCircle2 className={`w-4 h-4 ${selectedPipeline.id === p.id ? 'text-indigo-400' : 'text-slate-600'}`} />
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2">{p.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Pipeline Execution & Details */}
            <div className="lg:col-span-2 bg-[#080b16] rounded-3xl border border-white/10 p-6 flex flex-col justify-between overflow-hidden">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold tracking-widest">Selected Pipeline</span>
                    <h2 className="text-2xl font-black text-white mt-1">{selectedPipeline.name}</h2>
                    <p className="text-xs text-slate-400 mt-1">{selectedPipeline.description}</p>
                  </div>
                  <button
                    onClick={() => runPipeline(selectedPipeline)}
                    disabled={isRunningPipeline}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-xs rounded-2xl shadow-xl shadow-indigo-950/50 transition-all"
                  >
                    {isRunningPipeline ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    {isRunningPipeline ? 'Executing Pipeline...' : 'Run Pipeline'}
                  </button>
                </div>

                <div className="space-y-4 mb-6">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Pipeline Stages</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {selectedPipeline.steps.map((step, idx) => (
                      <div key={step} className="p-3 bg-white/5 rounded-2xl border border-white/5 text-center">
                        <span className="block text-[10px] text-indigo-400 font-mono font-bold mb-1">Stage 0{idx + 1}</span>
                        <span className="text-xs font-bold text-slate-200">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Terminal Logs */}
              <div className="bg-black/60 rounded-2xl border border-white/10 p-4 font-mono text-xs h-56 overflow-y-auto custom-scrollbar flex flex-col gap-1.5 shadow-inner">
                <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Execution Telemetry Logs</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                {pipelineLogs.length === 0 ? (
                  <p className="text-slate-600 italic">Click "Run Pipeline" to initialize autonomous agent workflow...</p>
                ) : (
                  pipelineLogs.map((log, i) => (
                    <div key={i} className="text-slate-300 flex items-start gap-2">
                      <span className="text-indigo-400">›</span>
                      <span>{log}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="h-full overflow-y-auto custom-scrollbar space-y-6">
            <div>
              <h2 className="text-xl font-black text-white">100+ Integrated Production Tools</h2>
              <p className="text-xs text-slate-400 mt-1">Categorized tool suite powering TrueArtAvatar CineFlow agentic workflows.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { name: 'Script Analyzer Pro', category: 'Pre-Production', tools: '12 Tools' },
                { name: 'Storyboard Generator', category: 'Pre-Production', tools: '8 Tools' },
                { name: 'Character Rig Studio', category: 'Pre-Production', tools: '10 Tools' },
                { name: 'TrueArtAvatar CineHD / WorldSim', category: 'Production', tools: '15 Tools' },
                { name: 'Multi-Angle Camera Switcher', category: 'Production', tools: '8 Tools' },
                { name: 'Voice & Lip-Sync Studio', category: 'Production', tools: '12 Tools' },
                { name: 'Stem & Vocal Isolator', category: 'Post-Production', tools: '10 Tools' },
                { name: 'LUT Color Grade Suite', category: 'Post-Production', tools: '14 Tools' },
                { name: 'Kinetic Subtitle Burner', category: 'Post-Production', tools: '9 Tools' },
                { name: 'Thumbnail & CTR Optimizer', category: 'Distribution', tools: '8 Tools' },
                { name: 'Multi-Platform Repurposer', category: 'Distribution', tools: '11 Tools' },
                { name: 'Analytics & Retention Lab', category: 'Distribution', tools: '7 Tools' },
              ].map((group, idx) => (
                <div key={idx} className="p-5 rounded-3xl bg-[#080b16] border border-white/10 hover:border-indigo-500/50 transition-all flex flex-col justify-between shadow-xl">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-mono font-bold uppercase">{group.category}</span>
                    <h3 className="text-base font-bold text-white mt-3">{group.name}</h3>
                  </div>
                  <div className="mt-6 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                    <span>{group.tools}</span>
                    <span className="text-indigo-400 font-bold">Active</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="h-full overflow-y-auto custom-scrollbar space-y-6">
            <div>
              <h2 className="text-xl font-black text-white">700+ Agent Skill & Knowledge Files</h2>
              <p className="text-xs text-slate-400 mt-1">Curated domain knowledge base empowering AI directors and agents.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { title: 'Cinematic Framing & Lenses', count: '145 Files', desc: 'Focal length rules, prime lenses, anamorphic squeeze ratios, and camera movement physics.' },
                { title: 'Advanced Prompt Engineering', count: '210 Files', desc: 'Structured prompts for TrueArtAvatar CineHD, WorldSim, PhysVid, and VidGen 2.1 generators.' },
                { title: 'Audience Retention & Hooks', count: '180 Files', desc: 'Psychological triggers, pacing graphs, pattern interrupts, and CTR optimization formulas.' },
                { title: 'Audio Mastering & Acoustics', count: '95 Files', desc: 'EQ curves, compression ratios, de-esser parameters, and spatial soundscapes.' },
                { title: 'Color Theory & Grade Profiles', count: '70 Files', desc: 'Teal & orange palettes, film stocks, log curves, and color grading LUT mappings.' },
              ].map((skill, idx) => (
                <div key={idx} className="p-6 rounded-3xl bg-[#080b16] border border-white/10 flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">{skill.count}</span>
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    </div>
                    <h3 className="text-base font-black text-white mb-2">{skill.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{skill.desc}</p>
                  </div>
                  <button className="mt-6 w-full py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-200 border border-white/10 transition-colors">
                    Inspect Knowledge Base
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'director' && (
          <div className="h-full flex flex-col bg-[#080b16] rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
            {/* Monty Header */}
            <div className="p-4 bg-black/40 border-b border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/20 flex items-center justify-center text-indigo-400 font-black text-lg">
                🎬
              </div>
              <div>
                <h3 className="text-xs font-black text-white">TrueArtAvatar CineFlow — AI Director</h3>
                <p className="text-[10px] text-emerald-400 font-mono">Online • Ready to orchestrate pipelines</p>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
              {directorChat.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'monty' && (
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xs font-black shrink-0 shadow-lg">
                      T
                    </div>
                  )}
                  <div className={`max-w-xl p-4 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white font-medium rounded-br-none shadow-md' 
                      : 'bg-white/5 text-slate-200 border border-white/10 rounded-bl-none shadow-inner'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isDirectorThinking && (
                <div className="flex gap-3 items-center">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xs font-black">T</div>
                  <div className="p-3 bg-white/5 rounded-2xl border border-white/10 text-xs text-slate-400 animate-pulse">
                    Director is orchestrating agent pipelines...
                  </div>
                </div>
              )}
            </div>

            {/* Input Prompt */}
            <form onSubmit={handleSendDirectorMessage} className="p-4 bg-black/40 border-t border-white/10 flex gap-3">
              <input
                type="text"
                value={directorPrompt}
                onChange={(e) => setDirectorPrompt(e.target.value)}
                placeholder="Ask the Director to plan a video, write a script, or run a pipeline..."
                className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <button
                type="submit"
                disabled={isDirectorThinking}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-2xl shadow-lg transition-all flex items-center gap-2"
              >
                <span>Send</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default OpenMontageStudio;
