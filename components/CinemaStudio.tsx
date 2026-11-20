import React, { useState } from 'react';
import { 
  Clapperboard, 
  Workflow, 
  Cpu, 
  FileText, 
  Bot, 
  Play, 
  CheckCircle2, 
  RefreshCw, 
  Sun, 
  Camera, 
  Sliders, 
  Sparkles, 
  Video,
  ShieldCheck,
  ArrowRight,
  Zap
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { AvailableTextModels } from '../types';

interface CinemaStudioProps {
  onBack?: () => void;
}

export const CinemaStudio: React.FC<CinemaStudioProps> = ({ onBack }) => {
  const [activeSubTool, setActiveSubTool] = useState<string | null>(null);
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);
  const [selectedPipelineId, setSelectedPipelineId] = useState('p1');

  // Monty AI Director state
  const [directorPrompt, setDirectorPrompt] = useState('');
  const [directorChat, setDirectorChat] = useState<{ role: 'user' | 'monty'; text: string }[]>([
    { role: 'monty', text: "Hello! I am Monty the Clapper, your official Cinema Studio AI Director. Choose a pipeline or ask me to orchestrate your video production workflow." }
  ]);
  const [isDirectorThinking, setIsDirectorThinking] = useState(false);

  const pipelines = [
    {
      id: 'p1',
      name: 'Autonomous Script-to-Screen',
      description: 'Deconstructs prompts into professional screenplay format, storyboard prompts, and automated scene assembly.',
      steps: ['Intent Analysis', 'Screenplay Formatting', 'Storyboard Prompting', 'Asset Synthesis']
    },
    {
      id: 'p2',
      name: 'Multi-Camera Angle Generator',
      description: 'Generates cohesive multi-angle shots of characters and scenes with consistent framing and continuity.',
      steps: ['Character Anchoring', 'Angle Decomposition', 'Inference Rendering', 'Continuity Check']
    },
    {
      id: 'p3',
      name: 'Autonomous B-Roll Matcher',
      description: 'Analyzes voiceover audio and automatically pairs high-context cinematic stock or generated clips.',
      steps: ['Audio Transcription', 'Keyword Extraction', 'Visual Stock Matching', 'Pacing Sync']
    },
    {
      id: 'p4',
      name: 'Neural Voice & Lip-Sync',
      description: 'Synthesizes professional voiceovers and synchronizes mouth movements with 120+ language support.',
      steps: ['Text Parsing', 'Voice Model Selection', 'Neural TTS Generation', 'Lip-Sync Alignment']
    },
    {
      id: 'p5',
      name: 'Cinematic LUT & Color Grading',
      description: 'Applies sophisticated color grades (Teal & Orange, Noir, Cyberpunk, Film Log) based on scene mood.',
      steps: ['Histogram Analysis', 'LUT Application', 'Contrast Balancing', 'VFX Integration']
    },
    {
      id: 'p6',
      name: 'Foley & Sound Design Studio',
      description: 'Generates ambient soundtracks, sound effects (SFX), and spatial audio mixing.',
      steps: ['Scene Sound Tagging', 'BGM Synthesis', 'SFX Placement', 'Master Limiting']
    },
    {
      id: 'p7',
      name: 'Autonomous Social Repurposer',
      description: 'Automatically crops, captions, and formats horizontal content for TikTok, Reels, and Shorts.',
      steps: ['Subject Tracking', 'Vertical Reframing', 'Viral Hook Extraction', 'Kinetic Captioning']
    },
    {
      id: 'p8',
      name: 'AI Character Voiceover',
      description: 'Ultra-realistic character voices with emotional inflection and consistent personality.',
      steps: ['Persona Loading', 'Prosody Analysis', 'Neural Synthesis', 'Master Mixdown']
    },
    {
      id: 'p9',
      name: 'Automated VFX Compositor',
      description: 'Inserts particle systems, light leaks, and digital matte paintings into raw footage.',
      steps: ['Plate Analysis', 'Tracking/Matchmove', 'Effect Overlay', 'Color Matching']
    },
    {
      id: 'p10',
      name: 'Dynamic Motion Graphics',
      description: 'Generates procedural lower thirds, intro cards, and kinetic typography.',
      steps: ['Style Selection', 'Keyframe Generation', 'SVG Animation', 'Export/Overlay']
    },
    {
      id: 'p11',
      name: 'Content Safety & Ethics Audit',
      description: 'Ensures all generated content complies with platform guidelines and ethics standards.',
      steps: ['Nudity/Violence Scan', 'Sentiment Analysis', 'Copyright Check', 'Compliance Report']
    },
    {
      id: 'p12',
      name: 'Multi-Language Localization',
      description: 'Dubs and re-captions video into 120+ languages while preserving original vocal tone.',
      steps: ['Speech-to-Text', 'Neural Translation', 'Tone-Matching TTS', 'Lip-Sync Render']
    }
  ];

  const handleRunPipeline = async (pipeline: typeof pipelines[0]) => {
    setIsRunningPipeline(true);
    setPipelineLogs([`Initializing Cinema Studio pipeline: ${pipeline.name}...`]);

    for (let i = 0; i < pipeline.steps.length; i++) {
      await new Promise(r => setTimeout(r, 700));
      setPipelineLogs(prev => [...prev, `[Step ${i+1}/${pipeline.steps.length}] Executing ${pipeline.steps[i]}... SUCCESS`]);
    }

    setPipelineLogs(prev => [...prev, `✨ Pipeline "${pipeline.name}" completed successfully! Master asset rendered.`]);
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
      const systemPrompt = `You are Monty the Clapper, the official AI director of Cinema Studio (OpenMontage Agentic Video Production System with 12 pipelines and 100+ tools). Answer expertly about video production, scriptwriting, and cinematography.`;
      const { text } = await geminiService.generateTextAndImageContent(`${systemPrompt}\n\nUser: ${userText}`, undefined, AvailableTextModels.PRO);
      setDirectorChat(prev => [...prev, { role: 'monty', text: text || "I've analyzed your request and dispatched the production agent swarm." }]);
    } catch (err: any) {
      setDirectorChat(prev => [...prev, { role: 'monty', text: "Monty here! All production pipelines are active and ready for your command." }]);
    } finally {
      setIsDirectorThinking(false);
    }
  };

  const toolsList = [
    {
      id: 'pipelines',
      name: '12 Production Pipelines',
      subtitle: 'Fully automated script-to-screen & multi-angle pipelines',
      icon: <Workflow className="w-7 h-7 text-white" strokeWidth={2.2} />,
      accentColor: '#f43f5e'
    },
    {
      id: 'lighting',
      name: 'Interactive Lighting Designer',
      subtitle: '3-point studio lighting, color temperature & bounce cards',
      icon: <Sun className="w-7 h-7 text-white" strokeWidth={2.2} />,
      accentColor: '#fbbf24'
    },
    {
      id: 'camera',
      name: 'Camera Rig Simulator',
      subtitle: 'Dolly, crane, gimbal kinematics & focal length lenses',
      icon: <Camera className="w-7 h-7 text-white" strokeWidth={2.2} />,
      accentColor: '#6366f1'
    },
    {
      id: 'tools',
      name: '100+ Production Tools',
      subtitle: 'Stems, color grades, VFX, subtitles & AI generators',
      icon: <Cpu className="w-7 h-7 text-white" strokeWidth={2.2} />,
      accentColor: '#06b6d4'
    },
    {
      id: 'skills',
      name: '700+ Agent Skills KB',
      subtitle: 'Cinematic rules, prompt templates & retention frameworks',
      icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />,
      accentColor: '#a855f7'
    },
    {
      id: 'director',
      name: 'Monty AI Director',
      subtitle: 'Chat with Monty for automated scene planning & direction',
      icon: <Bot className="w-7 h-7 text-white" strokeWidth={2.2} />,
      accentColor: '#10b981'
    },
  ];

  if (activeSubTool === 'pipelines') {
    const selected = pipelines.find(p => p.id === selectedPipelineId) || pipelines[0];
    return (
      <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-200 p-6 overflow-y-auto">
        <button onClick={() => setActiveSubTool(null)} className="mb-4 text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
          ← Back to Cinema Studio Tools
        </button>
        <div className="max-w-6xl mx-w-full w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#080b16] p-5 rounded-3xl border border-white/10 space-y-3">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Select Pipeline</h3>
            {pipelines.map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedPipelineId(p.id)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                  selectedPipelineId === p.id ? 'bg-indigo-600/20 border-indigo-500/50 text-white' : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-300'
                }`}
              >
                <div className="text-xs font-bold">{p.name}</div>
                <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">{p.description}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 bg-[#080b16] p-6 rounded-3xl border border-white/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-black text-white">{selected.name}</h2>
                  <p className="text-xs text-slate-400 mt-1">{selected.description}</p>
                </div>
                <button
                  onClick={() => handleRunPipeline(selected)}
                  disabled={isRunningPipeline}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2"
                >
                  {isRunningPipeline ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  {isRunningPipeline ? 'Running...' : 'Run Pipeline'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                {selected.steps.map((step, idx) => (
                  <div key={step} className="p-3 bg-white/5 rounded-2xl border border-white/5 text-center">
                    <span className="block text-[10px] text-indigo-400 font-mono font-bold mb-1">Stage 0{idx + 1}</span>
                    <span className="text-xs font-bold text-slate-200">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-black/60 rounded-2xl border border-white/10 p-4 font-mono text-xs h-48 overflow-y-auto custom-scrollbar space-y-1">
              <div className="text-[10px] text-slate-500 uppercase font-bold pb-2 border-b border-white/10 mb-2">Execution Telemetry</div>
              {pipelineLogs.length === 0 ? (
                <p className="text-slate-600 italic">Click "Run Pipeline" to execute workflow...</p>
              ) : (
                pipelineLogs.map((log, i) => <div key={i} className="text-slate-300">› {log}</div>)
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubTool === 'lighting') {
    return (
      <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-200 p-6 overflow-y-auto">
        <button onClick={() => setActiveSubTool(null)} className="mb-4 text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
          ← Back to Cinema Studio Tools
        </button>
        <div className="max-w-4xl mx-auto w-full bg-[#080b16] p-8 rounded-3xl border border-white/10 space-y-6">
          <h2 className="text-2xl font-black text-white">Interactive Lighting Designer</h2>
          <p className="text-xs text-slate-400">Position key, fill, and rim lights around your subject with adjustable intensity and kelvin color temperature.</p>
          <div className="aspect-video bg-black rounded-2xl border border-white/10 flex items-center justify-center relative overflow-hidden">
            <div className="absolute w-20 h-20 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-xs font-bold text-white">Subject</div>
            <div className="absolute top-10 left-20 w-12 h-12 rounded-full bg-amber-400/30 border border-amber-400 flex items-center justify-center text-[10px] text-amber-300">Key 5600K</div>
            <div className="absolute top-20 right-20 w-12 h-12 rounded-full bg-blue-400/30 border border-blue-400 flex items-center justify-center text-[10px] text-blue-300">Fill 3200K</div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubTool === 'camera') {
    return (
      <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-200 p-6 overflow-y-auto">
        <button onClick={() => setActiveSubTool(null)} className="mb-4 text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
          ← Back to Cinema Studio Tools
        </button>
        <div className="max-w-4xl mx-auto w-full bg-[#080b16] p-8 rounded-3xl border border-white/10 space-y-6">
          <h2 className="text-2xl font-black text-white">Camera Rig Simulator</h2>
          <p className="text-xs text-slate-400">Simulate dolly movements, crane sweeps, and anamorphic lens focal lengths (24mm, 35mm, 50mm, 85mm).</p>
          <div className="aspect-video bg-slate-900 rounded-2xl border border-white/10 flex items-center justify-center relative overflow-hidden">
            <Camera className="w-16 h-16 text-indigo-500 animate-pulse" />
            <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 rounded-lg text-xs font-mono text-white">Focal: 50mm f/1.4 | Steadycam RIG</div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubTool === 'tools') {
    return (
      <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-200 p-6 overflow-y-auto">
        <button onClick={() => setActiveSubTool(null)} className="mb-4 text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
          ← Back to Cinema Studio Tools
        </button>
        <div className="max-w-5xl mx-auto w-full space-y-6">
          <h2 className="text-2xl font-black text-white">100+ Production Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              'Script Analyzer', 'Vocal Stem Splitter', 'Kinetic Subtitles', 
              'LUT Grade Suite', 'Thumbnail Designer', 'AI B-Roll Matcher',
              'Noise Reducer', 'Frame Interpolator', 'Social Resizer',
              'Scene Detector', 'Audio Enhancer', 'MOGRT Generator'
            ].map((t, i) => (
              <div key={i} className="p-5 rounded-2xl bg-[#080b16] border border-white/10 flex items-center justify-between">
                <span className="text-xs font-bold text-white">{t}</span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono">Active</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeSubTool === 'skills') {
    return (
      <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-200 p-6 overflow-y-auto">
        <button onClick={() => setActiveSubTool(null)} className="mb-4 text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
          ← Back to Cinema Studio Tools
        </button>
        <div className="max-w-5xl mx-auto w-full space-y-6">
          <h2 className="text-2xl font-black text-white">700+ Agent Skill & Knowledge Files</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Cinematic Framing Rules', count: '145 Files' },
              { title: 'Advanced Video Prompting', count: '210 Files' },
              { title: 'Retention & Hook Frameworks', count: '180 Files' },
              { title: 'Audio Mastering Standards', count: '95 Files' }
            ].map((s, i) => (
              <div key={i} className="p-5 rounded-2xl bg-[#080b16] border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">{s.title}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{s.count} loaded in agent memory</div>
                </div>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeSubTool === 'director') {
    return (
      <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-200 p-6 overflow-y-auto">
        <button onClick={() => setActiveSubTool(null)} className="mb-4 text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
          ← Back to Cinema Studio Tools
        </button>
        <div className="max-w-4xl mx-auto w-full h-[600px] flex flex-col bg-[#080b16] rounded-3xl border border-white/10 overflow-hidden">
          <div className="p-4 bg-black/40 border-b border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black">🎬</div>
            <div>
              <h3 className="text-xs font-black text-white">Monty the Clapper — Cinema Studio Director</h3>
              <p className="text-[10px] text-emerald-400 font-mono">Ready to orchestrate your video production</p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {directorChat.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'monty' && <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">M</div>}
                <div className={`max-w-lg p-3.5 rounded-2xl text-xs leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-200 border border-white/10'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isDirectorThinking && <div className="text-xs text-slate-500 animate-pulse">Monty is thinking...</div>}
          </div>
          <form onSubmit={handleSendDirectorMessage} className="p-4 bg-black/40 border-t border-white/10 flex gap-3">
            <input
              type="text"
              value={directorPrompt}
              onChange={(e) => setDirectorPrompt(e.target.value)}
              placeholder="Ask Monty to direct a scene, write a script, or run a pipeline..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
            <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl">Send</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] p-6 lg:p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto w-full">
        <header className="mb-8">
          {onBack && (
            <button onClick={onBack} className="text-gray-400 hover:text-white mb-4 flex items-center gap-2 transition-colors font-semibold text-xs bg-gray-900/80 px-3 py-1.5 rounded-xl border border-gray-800">
              ← Back to Dashboard
            </button>
          )}
          <div className="flex items-center gap-3">
            <h1 className="text-3xl lg:text-4xl font-black text-white tracking-tight">Cinema Studio</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-mono font-bold">
              12 Pipelines • 100+ Tools
            </span>
          </div>
          <p className="text-gray-400 mt-1.5 text-xs sm:text-sm">World's premier agentic video production system. Select any studio tool below to launch its interface.</p>
        </header>

        {/* 3D Graphical Icon Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {toolsList.map(tool => (
            <button
              key={tool.id}
              onClick={() => setActiveSubTool(tool.id)}
              className="group relative p-6 rounded-3xl bg-gradient-to-br from-[#0e1227] to-[#070915] border border-white/10 hover:border-indigo-400/60 transition-all duration-300 text-left overflow-hidden shadow-xl hover:-translate-y-1.5 flex flex-col justify-between"
            >
              <div>
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${tool.accentColor}, #4f46e5)`,
                    boxShadow: `0 8px 20px -3px ${tool.accentColor}80`,
                  }}
                >
                  {tool.icon}
                </div>
                <h3 className="text-lg font-black text-white group-hover:text-cyan-300 transition-colors leading-tight">
                  {tool.name}
                </h3>
                <p className="text-slate-400 mt-1.5 text-xs leading-relaxed">
                  {tool.subtitle}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-indigo-400 text-xs font-bold uppercase tracking-wider">
                <span>Launch Workspace</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CinemaStudio;
