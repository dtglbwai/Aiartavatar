import React, { useState } from 'react';
import { 
  Flame, 
  History, 
  Search, 
  MessageSquare, 
  Music, 
  Zap, 
  Gamepad2, 
  Image as ImageIcon, 
  Type, 
  Share2, 
  Play, 
  CheckCircle2, 
  RefreshCw, 
  Bot, 
  Layers, 
  TrendingUp, 
  Calendar, 
  BarChart3,
  Video,
  FileText,
  Clock,
  ArrowRight,
  Globe
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { AvailableTextModels } from '../types';

interface VideoSeries {
  id: string;
  name: string;
  niche: string;
  status: 'active' | 'paused';
  nextPost: string;
  stats: { views: string; likes: string };
}

export const AutonomousViralFactory: React.FC<{ onBack?: () => void; initialTab?: 'create' | 'visuals' | 'voice' | 'scheduler' | 'tools' }> = ({ onBack, initialTab = 'create' }) => {
  const [activeTab, setActiveTab] = useState<'create' | 'visuals' | 'voice' | 'scheduler' | 'tools'>(initialTab);
  
  // Create Tab State
  const [niche, setNiche] = useState('Daily Trivia');
  const [inputSource, setInputSource] = useState<'preset' | 'reddit' | 'trending' | 'custom'>('preset');
  const [prompt, setAiPrompt] = useState('');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [generatedScript, setGeneratedScript] = useState('');

  // Visuals Tab State
  const [bgStyle, setBgType] = useState<'ai_gen' | 'gameplay' | 'aesthetic' | 'lyric'>('gameplay');
  const [gameplayType, setGameplayType] = useState<'gta' | 'minecraft' | 'subway' | 'sand'>('gta');
  const [aestheticType, setAestheticType] = useState<'luxury' | 'nature' | 'satisfying'>('nature');

  // Voice & Caption Tab State
  const [voiceId, setVoiceId] = useState('v1');
  const [fontStyle, setFontStyle] = useState('Montserrat Black');
  const [captionEffect, setCaptionEffect] = useState<'kinetic' | 'pop' | 'typewriter'>('kinetic');

  // Scheduler State
  const [seriesList] = useState<VideoSeries[]>([
    { id: 's1', name: 'Forum Thread Tales', niche: 'True Stories', status: 'active', nextPost: 'In 2h 14m', stats: { views: '12.4k', likes: '1.2k' } },
    { id: 's2', name: 'History Uncut', niche: 'Education', status: 'active', nextPost: 'Tomorrow 9:00 AM', stats: { views: '8.1k', likes: '900' } },
    { id: 's3', name: 'Market Pulse', niche: 'Finance', status: 'paused', nextPost: 'On Hold', stats: { views: '45.2k', likes: '4.5k' } },
  ]);

  const handleGenerateScript = async () => {
    if (isGeneratingScript) return;
    setIsGeneratingScript(true);
    try {
      const systemPrompt = `You are the Script Engine for the Autonomous Viral Factory. 
      Generate a high-retention viral video script for a 60-second video.
      Niche: ${niche}
      Source: ${inputSource}
      Topic Details: ${prompt || 'General viral content'}
      
      Format: Use [Visual Cue] tags and [Narration] tags.`;
      
      const { text } = await geminiService.generateTextAndImageContent(systemPrompt, undefined, AvailableTextModels.PRO);
      setGeneratedScript(text || "Error generating script. Swarm agents are rebooting.");
    } catch (err) {
      setGeneratedScript("Failed to reach the script engine. Please try again.");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-100 overflow-y-auto selection:bg-rose-500 selection:text-white">
      {/* Header */}
      <div className="px-6 py-5 bg-[#080b18] border-b border-white/10 flex items-center justify-between shrink-0 shadow-xl relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-600 flex items-center justify-center text-white shadow-lg shadow-rose-950/40">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-white tracking-tight">Autonomous Viral Factory</h1>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-mono font-bold">
                24/7 Automation
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Multi-Niche Video Pipelines • 0-Face Required</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-black/40 p-1.5 rounded-2xl border border-white/5">
          {[
            { id: 'create', label: '1. Script & Idea', icon: <FileText className="w-3.5 h-3.5" /> },
            { id: 'visuals', label: '2. Visual Engine', icon: <ImageIcon className="w-3.5 h-3.5" /> },
            { id: 'voice', label: '3. Voice & Text', icon: <Music className="w-3.5 h-3.5" /> },
            { id: 'scheduler', label: '4. Social Scheduler', icon: <Calendar className="w-3.5 h-3.5" /> },
            { id: 'tools', label: '100+ Tools', icon: <Zap className="w-3.5 h-3.5" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {onBack && (
          <button onClick={onBack} className="text-xs text-slate-400 hover:text-white font-semibold bg-white/5 px-4 py-2 rounded-xl border border-white/10 transition-all">
            Back to Hub
          </button>
        )}
      </div>

      <div className="flex-1 max-w-7xl w-full mx-auto p-6 lg:p-8 space-y-8">
        
        {activeTab === 'create' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
            {/* Input Config */}
            <div className="lg:col-span-1 space-y-6 bg-[#080b18] p-6 rounded-3xl border border-white/10 shadow-2xl h-fit">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Select Content Niche</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Daily Trivia', 'Forum Stories', 'Mystery & Suspense', 'Facts & History', 'Motivation', 'Product Showcase'].map(n => (
                    <button
                      key={n}
                      onClick={() => setNiche(n)}
                      className={`px-3 py-2.5 rounded-xl text-[11px] font-bold border transition-all text-left ${
                        niche === n ? 'bg-rose-600/20 border-rose-500 text-white shadow-md' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Input Source Strategy</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'preset', label: 'Preset Scripts', icon: <History className="w-3.5 h-3.5" /> },
                    { id: 'reddit', label: 'Story Threads', icon: <MessageSquare className="w-3.5 h-3.5" /> },
                    { id: 'trending', label: 'Trending Topics', icon: <TrendingUp className="w-3.5 h-3.5" /> },
                    { id: 'custom', label: 'Custom Prompt', icon: <Bot className="w-3.5 h-3.5" /> }
                  ].map(s => (
                    <button
                      key={s.id}
                      onClick={() => setInputSource(s.id as any)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-[11px] font-bold border transition-all ${
                        inputSource === s.id ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      {s.icon}
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Context / Instructions</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g., A funny story about a gym fail, or top 5 facts about Mars..."
                  className="w-full bg-black/40 border border-white/15 rounded-2xl p-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500 transition-all shadow-inner resize-none h-32"
                />
              </div>

              <button
                onClick={handleGenerateScript}
                disabled={isGeneratingScript}
                className="w-full py-4 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-black text-sm rounded-2xl shadow-xl shadow-rose-950/50 transition-all flex items-center justify-center gap-2"
              >
                {isGeneratingScript ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Generate Autonomous Script
              </button>
            </div>

            {/* Script Display */}
            <div className="lg:col-span-2 flex flex-col bg-[#080b18] rounded-3xl border border-white/10 shadow-2xl overflow-hidden min-h-[500px]">
              <div className="p-5 border-b border-white/5 bg-black/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-rose-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Generated Video Script</span>
                </div>
                {generatedScript && (
                  <button className="text-[10px] font-bold text-indigo-400 hover:underline">Edit Script Manually</button>
                )}
              </div>
              <div className="flex-1 p-8 font-mono text-xs overflow-y-auto custom-scrollbar leading-relaxed">
                {!generatedScript ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-slate-500 max-w-sm mx-auto">
                    <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center">
                      <Bot className="w-8 h-8 opacity-20" />
                    </div>
                    <p className="italic">Choose a niche and input source, then click generate. Our AI will craft a high-retention script with visual cues.</p>
                  </div>
                ) : (
                  <div className="space-y-4 whitespace-pre-wrap text-slate-300">
                    {generatedScript}
                  </div>
                )}
              </div>
              {generatedScript && (
                <div className="p-4 bg-black/40 border-t border-white/5 flex justify-end">
                   <button 
                    onClick={() => setActiveTab('visuals')}
                    className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
                   >
                     <span>Proceed to Visual Engine</span>
                     <ArrowRight className="w-4 h-4" />
                   </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'visuals' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { id: 'ai_gen', label: 'AI Generative', icon: <ImageIcon className="w-6 h-6" />, desc: 'Custom visuals for every scene' },
                { id: 'gameplay', label: 'Kinetic Loops', icon: <Gamepad2 className="w-6 h-6" />, desc: 'Arcade Parkour, Voxel Runner, Drift Loops' },
                { id: 'aesthetic', label: 'Aesthetic / Relax', icon: <Zap className="w-6 h-6" />, desc: 'Satisfying, nature, luxury' },
                { id: 'lyric', label: 'Lyric / Abstract', icon: <Music className="w-6 h-6" />, desc: 'Animated text-centric backgrounds' }
              ].map(type => (
                <button
                  key={type.id}
                  onClick={() => setBgType(type.id as any)}
                  className={`p-6 rounded-3xl border transition-all text-left flex flex-col gap-4 shadow-xl ${
                    bgStyle === type.id ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-[#080b18] border-white/10 text-slate-400 hover:border-indigo-500/50'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bgStyle === type.id ? 'bg-white/20' : 'bg-white/5 text-indigo-400'}`}>
                    {type.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-black tracking-tight">{type.label}</h3>
                    <p className={`text-[10px] mt-1 ${bgStyle === type.id ? 'text-indigo-100' : 'text-slate-500'}`}>{type.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="bg-[#080b18] p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
               <div className="flex flex-col lg:flex-row gap-12 items-center">
                  <div className="flex-1 space-y-6">
                    <h2 className="text-2xl font-black text-white">Visual Engine Configuration</h2>
                    
                    {bgStyle === 'gameplay' && (
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Select Kinetic Loop</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { id: 'gta', label: 'Stunt Drift' },
                            { id: 'minecraft', label: 'Voxel Parkour' },
                            { id: 'subway', label: 'Rail Runner' },
                            { id: 'sand', label: 'Kinetic Sand' },
                          ].map(g => (
                            <button
                              key={g.id}
                              onClick={() => setGameplayType(g.id as any)}
                              className={`px-4 py-3 rounded-2xl border text-xs font-bold transition-all ${
                                gameplayType === g.id ? 'bg-rose-600 border-rose-400 text-white' : 'bg-white/5 border-white/5 text-slate-400'
                              }`}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                        <p className="text-[11px] text-slate-500 italic mt-2">Retention hack: Use gameplay footage to keep younger audiences engaged longer.</p>
                      </div>
                    )}

                    {bgStyle === 'aesthetic' && (
                      <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Select Aesthetic Mood</label>
                        <div className="grid grid-cols-3 gap-3">
                          {['luxury', 'nature', 'satisfying'].map(a => (
                            <button
                              key={a}
                              onClick={() => setAestheticType(a as any)}
                              className={`px-4 py-3 rounded-2xl border text-xs font-bold transition-all capitalize ${
                                aestheticType === a ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-white/5 border-white/5 text-slate-400'
                              }`}
                            >
                              {a}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {bgStyle === 'ai_gen' && (
                      <div className="p-6 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 space-y-2">
                        <p className="text-xs font-bold flex items-center gap-2">
                          <Bot className="w-4 h-4" />
                          Dynamic Scene Generation Enabled
                        </p>
                        <p className="text-[10px] opacity-80">Our AI will automatically generate unique photorealistic images or video clips for every segment of your script based on the [Visual Cue] tags.</p>
                      </div>
                    )}

                    <div className="pt-6 border-t border-white/5">
                      <button 
                        onClick={() => setActiveTab('voice')}
                        className="flex items-center gap-2 px-8 py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-sm rounded-2xl shadow-xl shadow-rose-950/50 transition-all"
                      >
                        <span>Lock Visuals & Set Voice</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="w-full lg:w-80 aspect-[9/16] bg-black rounded-3xl border-4 border-white/10 shadow-2xl relative overflow-hidden flex items-center justify-center group">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                      
                      {bgStyle === 'gameplay' && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-40 bg-slate-800">
                          <Gamepad2 className="w-12 h-12 text-white animate-pulse" />
                        </div>
                      )}
                      {bgStyle === 'aesthetic' && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-40 bg-emerald-900">
                          <TrendingUp className="w-12 h-12 text-white animate-bounce" />
                        </div>
                      )}

                      <div className="z-20 text-center px-6">
                        <p className="text-white font-black text-xl drop-shadow-lg leading-tight uppercase">
                          Viral Preview
                        </p>
                        <p className="text-rose-400 text-[10px] font-bold mt-2 tracking-widest">{bgStyle.toUpperCase()} ENGINE</p>
                      </div>

                      <div className="absolute bottom-10 left-6 right-6 z-20 space-y-2">
                         <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                           <div className="h-full w-1/3 bg-rose-500 animate-pulse" />
                         </div>
                         <div className="flex justify-between text-[8px] font-mono text-white/60">
                           <span>0:12</span>
                           <span>0:60</span>
                         </div>
                      </div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'voice' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            <div className="space-y-6 bg-[#080b18] p-8 rounded-3xl border border-white/10 shadow-2xl">
              <h2 className="text-2xl font-black text-white">Voice & Narration</h2>
              <p className="text-xs text-slate-400">Choose from hyper-realistic human voices for your faceless channel.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'v1', name: 'James', tag: 'Deep Narrator', vibe: 'Documentary' },
                  { id: 'v2', name: 'Sarah', tag: 'Fast-paced', vibe: 'Short-Form / Viral' },
                  { id: 'v3', name: 'Marcus', tag: 'Deep Calm', vibe: 'Philosophy' },
                  { id: 'v4', name: 'Elena', tag: 'Expressive', vibe: 'Storytelling' }
                ].map(v => (
                  <button
                    key={v.id}
                    onClick={() => setVoiceId(v.id)}
                    className={`p-4 rounded-2xl border transition-all text-left flex items-center gap-4 ${
                      voiceId === v.id ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${voiceId === v.id ? 'bg-white/20' : 'bg-indigo-500/20 text-indigo-400'}`}>
                      <Play className="w-4 h-4 fill-current" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black">{v.name}</h4>
                      <p className="text-[9px] opacity-70">{v.vibe}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-6 border-t border-white/5 space-y-6">
                <h3 className="text-xs font-black text-white uppercase tracking-widest">Caption Styling</h3>
                <div className="space-y-4">
                   <div className="grid grid-cols-3 gap-2">
                      {['Montserrat Black', 'Impact Bold', 'Roboto Italic'].map(f => (
                        <button 
                          key={f} 
                          onClick={() => setFontStyle(f)}
                          className={`py-2 rounded-xl text-[10px] font-bold border transition-all ${fontStyle === f ? 'bg-rose-600 border-rose-400 text-white' : 'bg-white/5 border-white/5 text-slate-400'}`}
                        >
                          {f.split(' ')[0]}
                        </button>
                      ))}
                   </div>
                   <div className="grid grid-cols-3 gap-2">
                      {['kinetic', 'pop', 'typewriter'].map(e => (
                        <button 
                          key={e} 
                          onClick={() => setCaptionEffect(e as any)}
                          className={`py-2 rounded-xl text-[10px] font-bold border transition-all capitalize ${captionEffect === e ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-white/5 border-white/5 text-slate-400'}`}
                        >
                          {e}
                        </button>
                      ))}
                   </div>
                </div>
              </div>
            </div>

            <div className="bg-[#080b18] p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col justify-center items-center text-center space-y-6">
               <div className="w-24 h-24 rounded-full bg-rose-600/10 flex items-center justify-center text-rose-500 animate-pulse">
                  <Music className="w-10 h-10" />
               </div>
               <div>
                  <h3 className="text-xl font-black text-white">Neural Voice Engine</h3>
                  <p className="text-xs text-slate-400 mt-2 max-w-xs mx-auto">Selected: <span className="text-rose-400 font-bold">{voiceId === 'v1' ? 'James' : voiceId === 'v2' ? 'Sarah' : 'AI Pro'}</span>. Processing 120+ languages with emotional inflection.</p>
               </div>
               <div className="w-full bg-black/40 p-6 rounded-2xl border border-white/5 font-bold text-lg italic text-white shadow-inner">
                  "In a world where attention is the new currency..."
               </div>
               <button 
                onClick={() => setActiveTab('scheduler')}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm rounded-2xl shadow-xl shadow-emerald-950/50 transition-all flex items-center justify-center gap-2"
               >
                 <CheckCircle2 className="w-4 h-4" />
                 Finalize Production & Schedule
               </button>
            </div>
          </div>
        )}

        {activeTab === 'scheduler' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[
                { label: 'Total Views', val: '254.8k', change: '+12%', color: 'text-indigo-400' },
                { label: 'Followers Gained', val: '12,402', change: '+8.4%', color: 'text-emerald-400' },
                { label: 'Active Series', val: '5', change: 'Live', color: 'text-rose-400' }
              ].map((stat, i) => (
                <div key={i} className="bg-[#080b18] p-6 rounded-3xl border border-white/10 shadow-xl">
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</div>
                  <div className="flex items-end justify-between">
                    <div className="text-3xl font-black text-white">{stat.val}</div>
                    <div className={`text-xs font-bold ${stat.color}`}>{stat.change}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#080b18] rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
               <div className="p-6 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-rose-500" />
                    <h3 className="text-lg font-black text-white">Active Content Pipelines</h3>
                  </div>
                  <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-300 border border-white/10 transition-all flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5" />
                    Sync Status
                  </button>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-black/20 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5">
                        <th className="px-8 py-4">Series Name</th>
                        <th className="px-8 py-4">Niche</th>
                        <th className="px-8 py-4">Status</th>
                        <th className="px-8 py-4">Next Release</th>
                        <th className="px-8 py-4">Avg. Engagement</th>
                        <th className="px-8 py-4"></th>
                      </tr>
                    </thead>
                    <tbody className="text-xs">
                      {seriesList.map((s, i) => (
                        <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-black">
                                 {s.name.charAt(0)}
                               </div>
                               <span className="font-black text-white group-hover:text-rose-400 transition-colors">{s.name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-slate-400">{s.niche}</td>
                          <td className="px-8 py-5">
                            <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase ${s.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-500'}`}>
                              {s.status}
                            </span>
                          </td>
                          <td className="px-8 py-5 font-mono text-slate-300 flex items-center gap-2">
                             <Clock className="w-3 h-3 text-slate-500" />
                             {s.nextPost}
                          </td>
                          <td className="px-8 py-5">
                             <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1"><Play className="w-3 h-3 text-indigo-400" /> {s.stats.views}</span>
                                <span className="flex items-center gap-1"><BarChart3 className="w-3 h-3 text-emerald-400" /> {s.stats.likes}</span>
                             </div>
                          </td>
                          <td className="px-8 py-5 text-right">
                             <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400 hover:text-white">
                                <Share2 className="w-4 h-4" />
                             </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
            
            <div className="flex items-center justify-center p-8 bg-gradient-to-r from-rose-900/20 to-indigo-900/20 rounded-3xl border border-white/10 border-dashed">
               <div className="text-center space-y-4 max-w-sm">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-slate-400">
                    <Zap className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-black text-white">Create New Series Pipeline</h4>
                  <p className="text-[11px] text-slate-400">Start a new 24/7 automated faceless channel with a single idea.</p>
                  <button className="px-8 py-3 bg-white text-black font-black text-xs rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-xl">
                    Launch Pipeline Wizard
                  </button>
               </div>
            </div>
          </div>
        )}
        {activeTab === 'tools' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: 'Thread-to-Video', icon: <MessageSquare className="w-5 h-5" />, desc: 'Convert discussion threads into viral storytelling videos' },
                { name: 'Article-to-Video', icon: <FileText className="w-5 h-5" />, desc: 'Transform blog posts and news into engaging shorts' },
                { name: 'Website-to-Video', icon: <Globe className="w-5 h-5" />, desc: 'Generate marketing videos from any website URL' },
                { name: 'Script-to-Video', icon: <Bot className="w-5 h-5" />, desc: 'High-quality video from a single text prompt' },
                { name: 'Video-to-Shorts', icon: <Video className="w-5 h-5" />, desc: 'AI-driven vertical cropping for long-form clips' },
                { name: 'AI Caption Burner', icon: <Type className="w-5 h-5" />, desc: 'Animated high-retention word-by-word subtitles' },
                { name: 'Vocal Stem Splitter', icon: <Music className="w-5 h-5" />, desc: 'Isolate or remove background music from voice' },
                { name: 'Color Grade Suite', icon: <Zap className="w-5 h-5" />, desc: 'Apply cinematic Teal & Orange or Noir LUTs' },
                { name: '24/7 Social Poster', icon: <Share2 className="w-5 h-5" />, desc: 'Hands-free automated multi-platform publishing' },
                { name: 'Trend Analyzer', icon: <TrendingUp className="w-5 h-5" />, desc: 'Analyze TrueArtAvatar SocialFeed and Reels for high-velocity sounds and niches' },
                { name: 'AI Hook Generator', icon: <Flame className="w-5 h-5" />, desc: 'Generate 10+ viral hook variations for any script' },
                { name: 'Niche Researcher', icon: <Search className="w-5 h-5" />, desc: 'Discover low-competition, high-CPM faceless niches' },
              ].map((tool, i) => (
                <div key={i} className="p-6 rounded-3xl bg-[#080b18] border border-white/10 hover:border-rose-500/50 transition-all group flex flex-col gap-4 shadow-xl">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-rose-400 group-hover:bg-rose-600/10 group-hover:text-rose-500 transition-colors">
                    {tool.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">{tool.name}</h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{tool.desc}</p>
                  </div>
                  <button className="mt-2 py-2.5 bg-white/5 group-hover:bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-wider text-slate-300 transition-all">
                    Launch Sub-Tool
                  </button>
                </div>
              ))}
            </div>
            
            <div className="p-8 bg-gradient-to-r from-rose-600/20 to-indigo-900/20 rounded-3xl border border-white/10 flex items-center justify-between">
              <div>
                <h4 className="text-lg font-black text-white">Advanced Custom Automations</h4>
                <p className="text-xs text-slate-400 mt-1">Chain multiple tools together for a truly autonomous 24/7 channel.</p>
              </div>
              <button className="px-6 py-3 bg-white text-black font-black text-xs rounded-2xl shadow-xl hover:scale-105 transition-all">
                Build Workflow
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AutonomousViralFactory;
