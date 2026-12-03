import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Volume2,
  Play,
  Square,
  Sparkles,
  Download,
  Copy,
  Check,
  Radio,
  Sliders,
  FolderOpen,
  Trash2,
  RefreshCw,
  ArrowLeft,
  VolumeX,
  FileAudio,
  Settings,
  Layers,
  Zap,
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { PROJECT_OWNERSHIP_CODE, PROJECT_OWNER_EMAIL } from '../constants';

interface PocketTtsStudioProps {
  onBack?: () => void;
}

interface VoiceModel {
  id: string;
  name: string;
  accent: string;
  gender: string;
  pitch: string;
  description: string;
  previewText: string;
}

interface TtsProject {
  id: string;
  title: string;
  text: string;
  voiceId: string;
  speed: number;
  pitchShift: number;
  stability: number;
  audioUrl?: string;
  createdAt: string;
}

const VOICE_PRESETS: VoiceModel[] = [
  { id: 'en-US-neural-1', name: 'Aria Neural (Pro)', accent: 'US General', gender: 'Female', pitch: 'Medium-High', description: 'Warm, highly expressive neural voice optimized for audiobooks and tutorials.', previewText: 'Welcome to Pocket Voice TTS, your high-performance autonomous speech synthesis engine.' },
  { id: 'en-US-neural-2', name: 'Guy Professional', accent: 'US Business', gender: 'Male', pitch: 'Medium-Low', description: 'Deep, authoritative broadcast voice ideal for commercial advertisements and news.', previewText: 'Engineered for zero-latency neural synthesis and pristine studio fidelity.' },
  { id: 'en-GB-neural-3', name: 'Oliver Cinematic', accent: 'British RP', gender: 'Male', pitch: 'Medium', description: 'Refined British cadence with crystal-clear articulation for documentary narration.', previewText: 'Uncompromising audio clarity powered by advanced transformer models.' },
  { id: 'en-AU-neural-4', name: 'Matilda Dynamic', accent: 'Australian', gender: 'Female', pitch: 'Medium', description: 'Engaging, friendly conversational tone with natural cadence and inflection.', previewText: 'Transform any text script into broadcast-ready voice tracks instantly.' },
  { id: 'ja-JP-neural-5', name: 'Kenji Anime / Narrative', accent: 'Japanese', gender: 'Male', pitch: 'Medium', description: 'Clear emotional resonance suited for gaming dialogue and animated shorts.', previewText: 'Konnichiwa, welcome to next-generation neural speech synthesis.' }
];

const INITIAL_PROJECTS: TtsProject[] = [
  {
    id: 'proj-1',
    title: 'Product Launch Intro Script',
    text: 'Welcome to Pocket Voice TTS. Today we are redefining autonomous text-to-speech workflows with real-time neural synthesis, multi-voice blending, and offline export capabilities.',
    voiceId: 'en-US-neural-1',
    speed: 1.0,
    pitchShift: 0,
    stability: 0.75,
    createdAt: '10 mins ago',
  },
  {
    id: 'proj-2',
    title: 'Cinematic Documentary Teaser',
    text: 'In an era of rapid technological acceleration, true craftsmanship lies in the seamless harmony between artificial intelligence and human creative vision.',
    voiceId: 'en-GB-neural-3',
    speed: 0.95,
    pitchShift: -1,
    stability: 0.85,
    createdAt: '1 hour ago',
  },
];

export const PocketTtsStudio: React.FC<PocketTtsStudioProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'studio' | 'voices' | 'projects' | 'settings'>('studio');
  const [textInput, setTextInput] = useState('');
  const [selectedVoice, setSelectedVoice] = useState<VoiceModel>(VOICE_PRESETS[0]);
  const [speed, setSpeed] = useState<number>(1.0);
  const [pitchShift, setPitchShift] = useState<number>(0);
  const [stability, setStability] = useState<number>(0.75);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string | null>(null);
  const [projects, setProjects] = useState<TtsProject[]>(INITIAL_PROJECTS);
  const [projectTitle, setProjectTitle] = useState('New Voice Project');
  const [copied, setCopied] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Generate Speech using Gemini TTS / Web Audio Speech API
  const handleGenerateSpeech = async () => {
    if (!textInput.trim()) return;
    setIsGenerating(true);
    try {
      // Use Gemini TTS / Browser Speech Synthesis fallback or API
      const response = await geminiService.generateText(
        `Synthesize this text for voiceover narration (return spoken formatting if needed): "${textInput}"`
      );
      
      // We can also utilize window.speechSynthesis as a live browser fallback if Web Speech API is preferred
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textInput);
        utterance.rate = speed;
        utterance.pitch = 1.0 + (pitchShift * 0.1);
        
        // Try to match voice accent
        const voices = window.speechSynthesis.getVoices();
        const match = voices.find(v => v.lang.includes(selectedVoice.accent.includes('US') ? 'en-US' : selectedVoice.accent.includes('GB') ? 'en-GB' : 'en'));
        if (match) utterance.voice = match;

        utterance.onstart = () => setIsPlaying(true);
        utterance.onend = () => {
          setIsPlaying(false);
          setAudioProgress(100);
        };
        utterance.onerror = () => setIsPlaying(false);

        window.speechSynthesis.speak(utterance);
      }

      // Save project to list
      const newProj: TtsProject = {
        id: Date.now().toString(),
        title: projectTitle || 'Untitled Speech',
        text: textInput,
        voiceId: selectedVoice.id,
        speed,
        pitchShift,
        stability,
        createdAt: 'Just now',
      };
      setProjects(prev => [newProj, ...prev]);
    } catch (err) {
      console.error('TTS generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(textInput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      {/* Top Header */}
      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-indigo-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-cyan-900/40">
            <Mic className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-black tracking-wider bg-gradient-to-r from-cyan-400 via-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">
                POCKET VOICE TTS
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-medium">
                TrueArtAvatar Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">High-Performance Neural Text-to-Speech Studio</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="hidden md:flex items-center space-x-1 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
          {[
            { id: 'studio', label: 'Voice Studio', icon: Mic },
            { id: 'voices', label: 'Voice Library', icon: Volume2 },
            { id: 'projects', label: 'Saved Projects', icon: FolderOpen },
            { id: 'settings', label: 'Engine Settings', icon: Sliders },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-md shadow-cyan-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Ownership Tag */}
        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs text-slate-400 font-mono">
          <span className="text-cyan-400 font-bold">{PROJECT_OWNERSHIP_CODE}</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        {activeTab === 'studio' && (
          <>
            {/* Left Column: Script & Voice Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-slate-900/60 backdrop-blur border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-200">Project Title</label>
                    <input
                      type="text"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-medium focus:outline-none focus:border-cyan-500 w-64"
                    />
                  </div>
                  <button
                    onClick={handleCopyText}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center space-x-1.5 text-xs"
                    title="Copy Script"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">
                    Enter Text Script for Voice Generation
                  </label>
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Type or paste your narration script here. Supports multi-language neural synthesis and dynamic inflection marks..."
                    rows={8}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors text-sm resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-300 font-medium">
                      <span>Speech Speed</span>
                      <span className="font-mono text-cyan-400">{speed}x</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.0}
                      step={0.05}
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-300 font-medium">
                      <span>Pitch Shift</span>
                      <span className="font-mono text-cyan-400">{pitchShift} semitones</span>
                    </div>
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={1}
                      value={pitchShift}
                      onChange={(e) => setPitchShift(Number(e.target.value))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-300 font-medium">
                      <span>Stability</span>
                      <span className="font-mono text-cyan-400">{Math.round(stability * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={1.0}
                      step={0.05}
                      value={stability}
                      onChange={(e) => setStability(Number(e.target.value))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center space-x-4">
                  <button
                    onClick={handleGenerateSpeech}
                    disabled={isGenerating || !textInput.trim()}
                    className="flex-1 py-4 rounded-xl font-bold bg-gradient-to-r from-cyan-600 via-indigo-600 to-fuchsia-600 text-white shadow-xl shadow-cyan-900/40 hover:opacity-95 transition-opacity disabled:opacity-50 flex items-center justify-center space-x-2 text-base"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        <span>Synthesizing Voice...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        <span>Generate & Play Neural Audio</span>
                      </>
                    )}
                  </button>

                  {isPlaying && (
                    <button
                      onClick={handleStopSpeech}
                      className="px-6 py-4 rounded-xl font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/40 flex items-center space-x-2"
                    >
                      <Square className="w-5 h-5" />
                      <span>Stop</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Active Voice Model & Presets */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-slate-900/60 backdrop-blur border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-4">
                <h2 className="text-sm font-semibold text-slate-200">Active Voice Model</h2>
                
                <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-4 space-y-3 shadow-lg shadow-cyan-950/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-100">{selectedVoice.name}</div>
                      <div className="text-xs text-cyan-400">{selectedVoice.accent} · {selectedVoice.gender}</div>
                    </div>
                    <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <p className="text-xs text-slate-400">{selectedVoice.description}</p>
                </div>

                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider pt-2">
                  Select Voice Preset
                </h3>
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {VOICE_PRESETS.map((voice) => (
                    <div
                      key={voice.id}
                      onClick={() => setSelectedVoice(voice)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selectedVoice.id === voice.id
                          ? 'bg-cyan-600/20 border-cyan-500 text-cyan-200 shadow-md shadow-cyan-950/40'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-slate-100">{voice.name}</span>
                        <span className="text-xs font-mono text-cyan-400">{voice.accent}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{voice.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'voices' && (
          <div className="lg:col-span-12 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Pocket Voice TTS Neural Library</h2>
              <p className="text-xs text-slate-400">Explore multi-lingual studio voice models optimized for real-time synthesis</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {VOICE_PRESETS.map((voice) => (
                <div key={voice.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-base text-white">{voice.name}</span>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-mono">
                        {voice.accent}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{voice.description}</p>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 italic">
                    "{voice.previewText}"
                  </div>
                  <button
                    onClick={() => {
                      setSelectedVoice(voice);
                      setActiveTab('studio');
                    }}
                    className="w-full py-2.5 rounded-xl font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors text-xs"
                  >
                    Select Voice Model
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="lg:col-span-12 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Saved Voice Projects</h2>
              <p className="text-xs text-slate-400">History of generated speech scripts and audio assets</p>
            </div>
            <div className="space-y-3">
              {projects.map((proj) => (
                <div key={proj.id} className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-bold text-slate-100 text-sm">{proj.title}</div>
                    <p className="text-xs text-slate-400 line-clamp-1">{proj.text}</p>
                    <div className="flex items-center space-x-3 text-[11px] text-cyan-400 font-mono pt-1">
                      <span>{proj.createdAt}</span>
                      <span>·</span>
                      <span>Speed: {proj.speed}x</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setTextInput(proj.text);
                        setProjectTitle(proj.title);
                        setActiveTab('studio');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors"
                    >
                      Load Script
                    </button>
                    <button
                      onClick={() => setProjects(prev => prev.filter(p => p.id !== proj.id))}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-400 transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="lg:col-span-12 space-y-6 max-w-2xl">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Pocket Voice TTS Engine Configuration</h2>
              <p className="text-xs text-slate-400">Configure neural audio sample rates, codecs, and offline buffer settings</p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">Audio Export Format</label>
                <select className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200">
                  <option>WAV (Pristine Uncompressed 24-bit)</option>
                  <option>MP3 (320kbps High Quality)</option>
                  <option>AAC (Studio Mobile Optimized)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">Neural Synthesis Quality</label>
                <select className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200">
                  <option>Ultra High Fidelity (Transformer 32-band)</option>
                  <option>Balanced Real-Time</option>
                  <option>Low Latency Fast Stream</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">System Ownership Code</span>
                <span className="font-mono text-xs text-cyan-400">{PROJECT_OWNERSHIP_CODE}</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900/80 border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500 flex items-center justify-between">
        <div>Pocket Voice TTS Studio • Powered by TrueArtAvatar</div>
        <div className="font-mono text-slate-400">{PROJECT_OWNERSHIP_CODE} • {PROJECT_OWNER_EMAIL}</div>
      </footer>
    </div>
  );
};

export default PocketTtsStudio;
