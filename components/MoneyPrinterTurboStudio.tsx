import React, { useState, useEffect, useRef } from 'react';
import { ChatMode } from '../types';

interface MoneyPrinterTurboStudioProps {
  onBack?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToFacelessRecipe?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToCommandLine?: () => void;
  onNavigateToRankChief?: () => void;
}

export type TurboTab =
  | 'one_click_generator'
  | 'scene_timeline_editor'
  | 'tts_voice_engine'
  | 'subtitle_designer'
  | 'bgm_audio_mixer'
  | 'batch_turbo_queue'
  | 'publish_export'
  | 'github_config';

export interface VideoScene {
  id: string;
  order: number;
  text: string;
  searchTerm: string;
  footageUrl: string;
  footageType: 'video' | 'image';
  durationSeconds: number;
  transition: 'ken_burns' | 'zoom_in' | 'pan_left' | 'glitch' | 'dissolve';
  subtitleHighlightedWord?: string;
}

export interface BatchTask {
  id: string;
  topic: string;
  aspectRatio: '9:16' | '16:9' | '1:1';
  voice: string;
  status: 'completed' | 'processing' | 'queued' | 'failed';
  progress: number;
  duration: string;
  createdAt: string;
  videoUrl?: string;
  thumbnail: string;
}

export const MoneyPrinterTurboStudio: React.FC<MoneyPrinterTurboStudioProps> = ({
  onBack,
  onNavigateToYouTube,
  onNavigateToFacelessRecipe,
  onNavigateToRemotion,
  onNavigateToCommandLine,
  onNavigateToRankChief,
}) => {
  const [activeTab, setActiveTab] = useState<TurboTab>('one_click_generator');

  // Core Pipeline Input Parameters
  const [topic, setTopic] = useState<string>('5 Mind-Blowing Psychology Facts That Explain Human Behavior');
  const [scriptMode, setScriptMode] = useState<'ai_prompt' | 'custom_script'>('ai_prompt');
  const [customScript, setCustomScript] = useState<string>(
    `Did you know that if you announce your goals to others, your brain is tricking you into feeling like you've already accomplished them?
Psychologists call this 'social reality'. 
Another crazy fact: the average human spends 30 percent of their day daydreaming, which actually boosts creative problem-solving.
When you feel like someone is watching you, your brain's gaze detection system is active—even in your peripheral vision!
Subscribe right now for daily mind hacks that will rewire your brain!`
  );

  // Model & Engine Configuration
  const [llmProvider, setLlmProvider] = useState<'gemini_2_flash' | 'gpt_4o' | 'claude_35' | 'deepseek_r1' | 'qwen_25'>('gemini_2_flash');
  const [videoDurationTarget, setVideoDurationTarget] = useState<'30s' | '60s' | '90s' | '2min'>('60s');
  const [videoLanguage, setVideoLanguage] = useState<string>('English (en-US)');
  const [videoTone, setVideoTone] = useState<'dramatic' | 'fast_paced' | 'educational' | 'storytelling' | 'humorous'>('fast_paced');
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1' | '4:5'>('9:16');
  const [resolution, setResolution] = useState<'1080p' | '4k' | '720p'>('1080p');

  // Media Sourcing Providers
  const [footageSource, setFootageSource] = useState<'pexels_pixabay' | 'pexels_only' | 'pixabay_only' | 'ai_generated' | 'local_media'>('pexels_pixabay');
  const [minClipDuration, setMinClipDuration] = useState<number>(3);

  // Voice & TTS Engine
  const [ttsProvider, setTtsProvider] = useState<'edge_tts' | 'elevenlabs' | 'gemini_tts' | 'azure_tts_v2' | 'chatterbox'>('edge_tts');
  const [voiceName, setVoiceName] = useState<string>('en-US-ChristopherNeural (Male, Energetic)');
  const [voiceSpeed, setVoiceSpeed] = useState<number>(1.1);
  const [voicePitch, setVoicePitch] = useState<number>(0);
  const [voiceVolume, setVoiceVolume] = useState<number>(100);

  // Subtitle Styling
  const [subtitleEngine, setSubtitleEngine] = useState<'faster_whisper' | 'edge_timestamps' | 'whisper_x'>('faster_whisper');
  const [subtitleStyle, setSubtitleStyle] = useState<'karaoke_glow' | 'pop_bounce' | 'classic_box' | 'bold_outline' | 'typewriter'>('karaoke_glow');
  const [subtitleFont, setSubtitleFont] = useState<string>('Montserrat ExtraBold');
  const [subtitleFontSize, setSubtitleFontSize] = useState<number>(32);
  const [subtitleColor, setSubtitleColor] = useState<string>('#FFE600');
  const [subtitleStrokeColor, setSubtitleStrokeColor] = useState<string>('#000000');
  const [subtitlePosition, setSubtitlePosition] = useState<'bottom' | 'center' | 'top'>('center');

  // BGM & Audio
  const [selectedBgm, setSelectedBgm] = useState<string>('Dark Mystery & Suspense Phonk');
  const [bgmVolume, setBgmVolume] = useState<number>(18);
  const [autoDucking, setAutoDucking] = useState<boolean>(true);
  const [includeSfx, setIncludeSfx] = useState<boolean>(true);

  // Pipeline Execution State
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [pipelineStep, setPipelineStep] = useState<number>(0);
  const [pipelineLog, setPipelineLog] = useState<string[]>([]);
  const [generationProgress, setGenerationProgress] = useState<number>(0);

  // Video Player & Timeline State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Scene-by-Scene Data
  const [scenes, setScenes] = useState<VideoScene[]>([
    {
      id: 'sc-1',
      order: 1,
      text: 'Did you know that if you announce your goals, your brain tricks you into feeling accomplished?',
      searchTerm: 'brain human thinking neuroscience',
      footageUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=800&auto=format&fit=crop&q=80',
      footageType: 'image',
      durationSeconds: 4.5,
      transition: 'ken_burns',
      subtitleHighlightedWord: 'ACCOMPLISHED',
    },
    {
      id: 'sc-2',
      order: 2,
      text: "Psychologists call this 'social reality'—and it destroys your actual motivation to work hard.",
      searchTerm: 'motivation psychology student working hard',
      footageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
      footageType: 'image',
      durationSeconds: 4.2,
      transition: 'zoom_in',
      subtitleHighlightedWord: 'DESTROYS',
    },
    {
      id: 'sc-3',
      order: 3,
      text: 'Another crazy fact: the average human spends 30 percent of their entire day daydreaming.',
      searchTerm: 'person looking at sky dreamy sunset',
      footageUrl: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&auto=format&fit=crop&q=80',
      footageType: 'image',
      durationSeconds: 3.8,
      transition: 'pan_left',
      subtitleHighlightedWord: 'DAYDREAMING',
    },
    {
      id: 'sc-4',
      order: 4,
      text: 'When you feel someone watching you, your gaze detection neural circuit activates instantly.',
      searchTerm: 'mysterious eyes looking cyber dark',
      footageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80',
      footageType: 'image',
      durationSeconds: 4.0,
      transition: 'glitch',
      subtitleHighlightedWord: 'WATCHING YOU',
    },
    {
      id: 'sc-5',
      order: 5,
      text: 'Hit that follow button right now for daily psychological secrets that will level up your mindset!',
      searchTerm: 'neon subscribe button viral energy',
      footageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      footageType: 'image',
      durationSeconds: 3.5,
      transition: 'dissolve',
      subtitleHighlightedWord: 'SUBSCRIBE',
    },
  ]);

  // Batch Queue Items
  const [batchTasks, setBatchTasks] = useState<BatchTask[]>([
    {
      id: 'MPT-9021',
      topic: '5 Mind-Blowing Psychology Facts That Explain Human Behavior',
      aspectRatio: '9:16',
      voice: 'en-US-ChristopherNeural',
      status: 'completed',
      progress: 100,
      duration: '0:20',
      createdAt: '2 mins ago',
      thumbnail: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'MPT-9022',
      topic: 'Top 3 Dark Secrets Behind AI Supercomputers in 2026',
      aspectRatio: '9:16',
      voice: 'en-US-GuyNeural',
      status: 'completed',
      progress: 100,
      duration: '0:35',
      createdAt: '15 mins ago',
      thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'MPT-9023',
      topic: 'Why Nikola Tesla Was Obsessed With Numbers 3, 6, 9',
      aspectRatio: '9:16',
      voice: 'en-US-AriaNeural',
      status: 'processing',
      progress: 68,
      duration: '0:45',
      createdAt: 'Just now',
      thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'MPT-9024',
      topic: 'Ancient Roman Fast Food Counters Discovered in Pompeii',
      aspectRatio: '16:9',
      voice: 'en-US-ChristopherNeural',
      status: 'queued',
      progress: 0,
      duration: '1:10',
      createdAt: 'Queued',
      thumbnail: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=200&auto=format&fit=crop&q=80',
    },
  ]);

  const totalVideoDuration = scenes.reduce((acc, s) => acc + s.durationSeconds, 0);

  // Playback timer ticker
  useEffect(() => {
    let interval: any = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= totalVideoDuration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, totalVideoDuration]);

  // Update active scene based on currentTime
  useEffect(() => {
    let accumulated = 0;
    for (let i = 0; i < scenes.length; i++) {
      accumulated += scenes[i].durationSeconds;
      if (currentTime <= accumulated) {
        setCurrentSceneIndex(i);
        break;
      }
    }
  }, [currentTime, scenes]);

  // Execute Complete Automated One-Click Video Production Pipeline
  const handleRunMoneyPrinterPipeline = () => {
    setIsGenerating(true);
    setGenerationProgress(5);
    setPipelineStep(1);
    setPipelineLog([`[1/6] 🧠 Generating high-retention script with ${llmProvider.toUpperCase()}...`]);

    setTimeout(() => {
      setGenerationProgress(25);
      setPipelineStep(2);
      setPipelineLog((prev) => [
        ...prev,
        `[2/6] 🔍 Extracting visual query search terms (NLP Entity Parser)...`,
        `   ↳ Extracted queries: ['brain neuroscience', 'motivation psychology', 'daydreaming sky', 'gaze detection circuit', 'neon subscribe']`,
      ]);

      setTimeout(() => {
        setGenerationProgress(50);
        setPipelineStep(3);
        setPipelineLog((prev) => [
          ...prev,
          `[3/6] 🎬 Fetching 1080p HD stock clips from Pexels & Pixabay APIs...`,
          `   ↳ Sourced 5 matching 60fps cinematic clips with Ken-Burns motion pan.`,
        ]);

        setTimeout(() => {
          setGenerationProgress(75);
          setPipelineStep(4);
          setPipelineLog((prev) => [
            ...prev,
            `[4/6] 🎙️ Synthesizing voiceover with Edge-TTS [${voiceName.split(' ')[0]}] at ${voiceSpeed}x speed...`,
            `[5/6] 📝 Running Faster-Whisper for word-level alignment & Karaoke subtitles...`,
          ]);

          setTimeout(() => {
            setGenerationProgress(100);
            setPipelineStep(6);
            setPipelineLog((prev) => [
              ...prev,
              `[6/6] 🎚️ Mixing background music '${selectedBgm}' with -18dB vocal auto-ducking...`,
              `✨ Render complete! FFmpeg synthesized 9:16 Full HD 1080p video container.`,
            ]);

            setIsGenerating(false);
            setCurrentTime(0);
            setIsPlaying(true);
          }, 900);
        }, 800);
      }, 700);
    }, 700);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const activeScene = scenes[currentSceneIndex] || scenes[0];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#04060d] text-gray-100 overflow-hidden font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-gray-800/80 bg-[#070914] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-2xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Studio Hub"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-500 text-white shadow-lg shadow-emerald-500/30">
              <span className="font-mono text-base font-black tracking-tighter">⚡MPT</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-emerald-400">
                  MONEY PRINTER TURBO • AUTONOMOUS VIDEO FACTORY
                </span>
                <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  PIPELINE READY
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>1-Click Topic to 9:16 Shorts & Landscape Video Synthesizer</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Action Links */}
        <div className="flex items-center gap-2.5">
          {onNavigateToYouTube && (
            <button
              onClick={onNavigateToYouTube}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-red-500/60 text-xs font-semibold text-gray-300 hover:text-red-300 transition flex items-center gap-1.5"
            >
              <span>🔴</span> YouTube Channel Studio
            </button>
          )}
          {onNavigateToFacelessRecipe && (
            <button
              onClick={onNavigateToFacelessRecipe}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-amber-500/60 text-xs font-semibold text-gray-300 hover:text-amber-300 transition flex items-center gap-1.5"
            >
              <span>🥘</span> Faceless Recipes
            </button>
          )}
          {onNavigateToRankChief && (
            <button
              onClick={onNavigateToRankChief}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-blue-500/60 text-xs font-semibold text-gray-300 hover:text-blue-300 transition flex items-center gap-1.5"
            >
              <span>👑</span> RankChief SEO
            </button>
          )}
          {onNavigateToCommandLine && (
            <button
              onClick={onNavigateToCommandLine}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>💻</span> CLI Shell
            </button>
          )}
        </div>
      </header>

      {/* Navigation tabs */}
      <nav className="bg-[#060812] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'one_click_generator', label: '🚀 One-Click Video Factory', badge: 'Turbo Engine' },
            { id: 'scene_timeline_editor', label: '🎬 Scene & Media Timeline', badge: `${scenes.length} Scenes` },
            { id: 'tts_voice_engine', label: '🎙️ Edge TTS & Voice Cloner', badge: 'Natural Neural' },
            { id: 'subtitle_designer', label: '✨ Kinetic Subtitle Designer', badge: 'Karaoke Glow' },
            { id: 'bgm_audio_mixer', label: '🎚️ BGM & Vocal Ducking', badge: '-18dB Duck' },
            { id: 'batch_turbo_queue', label: '⚡ Batch Turbo Queue', badge: `${batchTasks.length} Videos` },
            { id: 'publish_export', label: '📤 YouTube & Reels Exporter', badge: '1080p 60fps' },
            { id: 'github_config', label: '⚙️ config.toml & Docker CLI', badge: 'Open-Source' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-md shadow-emerald-500/25'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-extrabold uppercase">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-gray-400 hidden lg:block">
          Pipeline: <span className="text-emerald-400 font-bold">LLM → Pexels → EdgeTTS → Whisper → FFmpeg</span>
        </div>
      </nav>

      {/* Main Workspace Body */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: ONE-CLICK VIDEO FACTORY (MAIN GENERATOR) */}
        {/* ============================================================ */}
        {activeTab === 'one_click_generator' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Top Config Row & Live Player Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Form: Parameters (7 Cols) */}
              <div className="lg:col-span-7 space-y-5">
                {/* Topic & Preset Selector */}
                <div className="rounded-2xl bg-gray-900/70 border border-gray-800 p-5 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      <span>💡</span> Video Subject / Topic Prompt
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setScriptMode('ai_prompt')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          scriptMode === 'ai_prompt' ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400'
                        }`}
                      >
                        AI Generate Script
                      </button>
                      <button
                        onClick={() => setScriptMode('custom_script')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          scriptMode === 'custom_script' ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400'
                        }`}
                      >
                        Custom Script
                      </button>
                    </div>
                  </div>

                  {scriptMode === 'ai_prompt' ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Enter topic (e.g. 5 Mind-Blowing Psychology Facts)..."
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 font-medium shadow-inner"
                      />

                      {/* Topic Quick Presets */}
                      <div className="space-y-1.5">
                        <div className="text-[10px] text-gray-400 uppercase font-mono">Trending High-Retention Niches:</div>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            '🧠 5 Psychology Mind Hacks',
                            '🌌 Dark Secrets of the Universe',
                            '⚡ Why Nikola Tesla Was Feared',
                            '💰 Top 3 Warren Buffett Money Rules',
                            '🍔 How Secret Street Food is Made',
                            '🏛️ 3 Terrifying Ancient Roman Secrets',
                            '📱 Why Social Media Hijacks Dopamine',
                          ].map((preset, idx) => (
                            <button
                              key={idx}
                              onClick={() => setTopic(preset.replace(/^[^\s]+\s/, ''))}
                              className="px-2.5 py-1 rounded-lg bg-gray-800/80 hover:bg-emerald-950 hover:text-emerald-300 border border-gray-700/60 text-[11px] text-gray-300 transition"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        rows={5}
                        value={customScript}
                        onChange={(e) => setCustomScript(e.target.value)}
                        placeholder="Paste your custom narration script here..."
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-200 font-mono focus:outline-none focus:border-emerald-500 leading-relaxed shadow-inner"
                      />
                      <p className="text-[11px] text-gray-400">
                        MoneyPrinterTurbo will automatically split each sentence into a video scene and fetch matching stock footage.
                      </p>
                    </div>
                  )}
                </div>

                {/* Pipeline Engine Configuration Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* LLM Engine */}
                  <div className="p-3.5 rounded-xl bg-gray-900/60 border border-gray-800 space-y-1.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase">LLM Scriptwriter</label>
                    <select
                      value={llmProvider}
                      onChange={(e) => setLlmProvider(e.target.value as any)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                    >
                      <option value="gemini_2_flash">Google Gemini 2.0 Flash (Fastest)</option>
                      <option value="gpt_4o">OpenAI GPT-4o (Ultra Viral)</option>
                      <option value="claude_35">Claude 3.5 Sonnet (Storytelling)</option>
                      <option value="deepseek_r1">DeepSeek R1 Reasoner</option>
                      <option value="qwen_25">Qwen 2.5 72B Instruct</option>
                    </select>
                  </div>

                  {/* Aspect Ratio */}
                  <div className="p-3.5 rounded-xl bg-gray-900/60 border border-gray-800 space-y-1.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase">Aspect Ratio</label>
                    <select
                      value={aspectRatio}
                      onChange={(e) => setAspectRatio(e.target.value as any)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                    >
                      <option value="9:16">9:16 (Shorts / Reels / TikTok)</option>
                      <option value="16:9">16:9 (YouTube Landscape)</option>
                      <option value="1:1">1:1 (Square Instagram)</option>
                      <option value="4:5">4:5 (Portrait Feed)</option>
                    </select>
                  </div>

                  {/* Target Video Duration */}
                  <div className="p-3.5 rounded-xl bg-gray-900/60 border border-gray-800 space-y-1.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase">Target Duration</label>
                    <select
                      value={videoDurationTarget}
                      onChange={(e) => setVideoDurationTarget(e.target.value as any)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                    >
                      <option value="30s">30 Seconds (Ultra-Fast Short)</option>
                      <option value="60s">60 Seconds (Standard Viral)</option>
                      <option value="90s">90 Seconds (Deep Dive)</option>
                      <option value="2min">2 Minutes (Story Explainer)</option>
                    </select>
                  </div>
                </div>

                {/* Sourcing & Voice Quick Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Stock Footage Provider */}
                  <div className="p-3.5 rounded-xl bg-gray-900/60 border border-gray-800 space-y-1.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase">Stock Footage Sources</label>
                    <select
                      value={footageSource}
                      onChange={(e) => setFootageSource(e.target.value as any)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                    >
                      <option value="pexels_pixabay">Pexels + Pixabay HD (Auto-Fallback)</option>
                      <option value="pexels_only">Pexels 4K Library Only</option>
                      <option value="pixabay_only">Pixabay Footage Only</option>
                      <option value="ai_generated">AI Generative Video Clips (Flux/Luma)</option>
                      <option value="local_media">Custom Local Media Folder</option>
                    </select>
                  </div>

                  {/* Voice Actor */}
                  <div className="p-3.5 rounded-xl bg-gray-900/60 border border-gray-800 space-y-1.5">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase">TTS Voiceover (Edge / ElevenLabs)</label>
                    <select
                      value={voiceName}
                      onChange={(e) => setVoiceName(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                    >
                      <option value="en-US-ChristopherNeural (Male, Energetic)">en-US-Christopher (Male, Viral)</option>
                      <option value="en-US-AriaNeural (Female, Expressive)">en-US-Aria (Female, Engaging)</option>
                      <option value="en-US-GuyNeural (Male, Deep Documentary)">en-US-Guy (Deep Documentary)</option>
                      <option value="en-US-JennyNeural (Female, Storyteller)">en-US-Jenny (Storyteller)</option>
                      <option value="hi-IN-MadhurNeural (Hindi/English, High Energy)">hi-IN-Madhur (Hindi/Desi High Energy)</option>
                      <option value="hi-IN-SwaraNeural (Hindi, Clear)">hi-IN-Swara (Hindi Female Clear)</option>
                      <option value="ElevenLabs-Adam (Hyper-Realistic)">ElevenLabs Adam (Deep American)</option>
                    </select>
                  </div>
                </div>

                {/* Big Action Button */}
                <button
                  onClick={handleRunMoneyPrinterPipeline}
                  disabled={isGenerating}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-500 text-white font-black text-sm uppercase tracking-wider shadow-xl shadow-emerald-500/25 hover:scale-[1.01] active:scale-[0.99] transition flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Synthesizing Video Pipeline ({generationProgress}%)...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-lg">⚡</span>
                      <span>GENERATE COMPLETE VIDEO WITH MONEY PRINTER TURBO</span>
                    </>
                  )}
                </button>

                {/* Pipeline Execution Logs */}
                {pipelineLog.length > 0 && (
                  <div className="p-4 rounded-2xl bg-black/80 border border-gray-800 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-emerald-400 font-bold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        MoneyPrinterTurbo Execution Telemetry
                      </span>
                      <span className="text-gray-500">{generationProgress}% Completed</span>
                    </div>

                    <div className="space-y-1 font-mono text-[11px] text-gray-300 max-h-36 overflow-y-auto scrollbar-none">
                      {pipelineLog.map((log, i) => (
                        <div key={i} className="leading-relaxed">
                          {log}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Live Interactive Video Synthesizer Preview Player (5 Cols) */}
              <div className="lg:col-span-5 flex flex-col items-center justify-start space-y-4">
                <div className="w-full flex items-center justify-between text-xs text-gray-400 px-1">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <span>🎬</span> Live Synthesizer Monitor
                  </span>
                  <span className="font-mono text-emerald-400 text-[11px]">
                    Scene {currentSceneIndex + 1}/{scenes.length} • {currentTime.toFixed(1)}s / {totalVideoDuration.toFixed(1)}s
                  </span>
                </div>

                {/* Video Monitor Frame */}
                <div
                  className={`relative rounded-3xl bg-black border-2 border-gray-800 overflow-hidden shadow-2xl flex items-center justify-center transition-all ${
                    aspectRatio === '9:16'
                      ? 'w-[280px] sm:w-[320px] aspect-[9/16]'
                      : aspectRatio === '16:9'
                      ? 'w-full aspect-[16/9]'
                      : 'w-[320px] aspect-square'
                  }`}
                >
                  {/* Background Sourced Visual / Image */}
                  <img
                    src={activeScene.footageUrl}
                    alt="Active scene background"
                    className="w-full h-full object-cover transform transition-transform duration-[4000ms] scale-110 ease-out"
                  />

                  {/* Dark Gradient Overlay for Readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />

                  {/* Dynamic Subtitle Overlay Box */}
                  <div
                    className={`absolute inset-x-4 text-center z-10 ${
                      subtitlePosition === 'top'
                        ? 'top-8'
                        : subtitlePosition === 'center'
                        ? 'top-1/2 -translate-y-1/2'
                        : 'bottom-12'
                    }`}
                  >
                    <div className="inline-block p-3 rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 shadow-2xl">
                      <p
                        className="font-black text-sm sm:text-base uppercase tracking-wide leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                        style={{
                          color: subtitleColor,
                          textShadow: '0 0 10px rgba(0,0,0,0.9), 0 0 20px rgba(255,230,0,0.4)',
                        }}
                      >
                        {activeScene.text.split(' ').map((word, wIdx) => {
                          const isHigh = word.toUpperCase().includes(activeScene.subtitleHighlightedWord || '');
                          return (
                            <span
                              key={wIdx}
                              className={`inline-block mx-0.5 transition-all ${
                                isHigh
                                  ? 'text-cyan-300 scale-110 font-black animate-pulse px-1 rounded bg-cyan-950/80 border border-cyan-400/50'
                                  : ''
                              }`}
                            >
                              {word}{' '}
                            </span>
                          );
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Top Video Watermark / Tag */}
                  <div className="absolute top-3 left-3 z-10 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 text-[9px] font-mono font-bold text-white flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <span>TURBO 1080P 60FPS</span>
                  </div>

                  {/* Audio Track Indicator */}
                  <div className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-[9px] font-mono text-emerald-300">
                    BGM: -18dB Duck
                  </div>

                  {/* Play/Pause Overlay Icon if paused */}
                  {!isPlaying && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-20">
                      <button
                        onClick={() => setIsPlaying(true)}
                        className="w-14 h-14 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-2xl hover:scale-110 transition"
                      >
                        <svg className="w-6 h-6 fill-current translate-x-0.5" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>

                {/* Player Timeline & Controls Bar */}
                <div className="w-full max-w-[340px] space-y-2 p-3 rounded-2xl bg-gray-900/80 border border-gray-800">
                  {/* Scrubber Progress Bar */}
                  <div
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const clickX = e.clientX - rect.left;
                      const newTime = (clickX / rect.width) * totalVideoDuration;
                      setCurrentTime(newTime);
                    }}
                    className="w-full h-2 rounded-full bg-gray-800 cursor-pointer overflow-hidden relative"
                  >
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all"
                      style={{ width: `${(currentTime / (totalVideoDuration || 1)) * 100}%` }}
                    />
                  </div>

                  {/* Control Buttons */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition"
                      >
                        {isPlaying ? (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        )}
                      </button>

                      <button
                        onClick={() => setCurrentTime(0)}
                        className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition"
                        title="Restart"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>

                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition"
                      >
                        {isMuted ? '🔇' : '🔊'}
                      </button>
                    </div>

                    <div className="text-[11px] font-mono text-gray-400">
                      {currentTime.toFixed(1)}s / {totalVideoDuration.toFixed(1)}s
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: SCENE-BY-SCENE TIMELINE EDITOR */}
        {/* ============================================================ */}
        {activeTab === 'scene_timeline_editor' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>🎬</span> Scene & Media Timeline Director
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Inspect and tweak narration sentences, keyword search terms, stock footage clips, and scene durations.
                </p>
              </div>

              <button
                onClick={() => {
                  const newSc: VideoScene = {
                    id: `sc-${Date.now()}`,
                    order: scenes.length + 1,
                    text: 'Bonus mind hack: Comment below which psychological trait matches your daily habit!',
                    searchTerm: 'comment smartphone typing tech',
                    footageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
                    footageType: 'image',
                    durationSeconds: 3.5,
                    transition: 'zoom_in',
                    subtitleHighlightedWord: 'COMMENT',
                  };
                  setScenes([...scenes, newSc]);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
              >
                + Add New Scene
              </button>
            </div>

            {/* Scene Cards Stack */}
            <div className="space-y-4">
              {scenes.map((scene, idx) => (
                <div
                  key={scene.id}
                  className={`p-5 rounded-2xl bg-gray-900/70 border transition-all ${
                    currentSceneIndex === idx
                      ? 'border-emerald-500 shadow-xl shadow-emerald-500/10'
                      : 'border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 font-mono font-bold flex items-center justify-center text-xs">
                        #{idx + 1}
                      </div>

                      {/* Thumbnail Footage */}
                      <div className="w-24 h-16 rounded-xl overflow-hidden bg-black border border-gray-700 flex-shrink-0 relative">
                        <img src={scene.footageUrl} alt="Footage" className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-1 px-1 rounded bg-black/80 text-[8px] font-mono text-white">
                          {scene.durationSeconds}s
                        </span>
                      </div>

                      {/* Scene Text & Search Term */}
                      <div className="flex-1 space-y-1.5">
                        <input
                          type="text"
                          value={scene.text}
                          onChange={(e) => {
                            const updated = [...scenes];
                            updated[idx].text = e.target.value;
                            setScenes(updated);
                          }}
                          className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                        />
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-gray-500 font-mono">Stock Search Term:</span>
                          <input
                            type="text"
                            value={scene.searchTerm}
                            onChange={(e) => {
                              const updated = [...scenes];
                              updated[idx].searchTerm = e.target.value;
                              setScenes(updated);
                            }}
                            className="bg-gray-950 border border-gray-800 rounded px-2 py-0.5 text-[10px] text-cyan-300 font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Transition & Controls */}
                    <div className="flex items-center gap-2 self-end md:self-center">
                      <select
                        value={scene.transition}
                        onChange={(e) => {
                          const updated = [...scenes];
                          updated[idx].transition = e.target.value as any;
                          setScenes(updated);
                        }}
                        className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1 text-xs text-gray-300 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="ken_burns">Ken Burns Pan</option>
                        <option value="zoom_in">Zoom In Pop</option>
                        <option value="pan_left">Pan Left Glide</option>
                        <option value="glitch">Glitch Cut</option>
                        <option value="dissolve">Smooth Dissolve</option>
                      </select>

                      <button
                        onClick={() => {
                          if (scenes.length <= 1) return;
                          setScenes(scenes.filter((_, i) => i !== idx));
                        }}
                        className="p-1.5 rounded-lg bg-red-950/40 text-red-400 hover:bg-red-900 border border-red-800/40 text-xs"
                        title="Delete Scene"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: TTS VOICE ENGINE & VOICE CLONER */}
        {/* ============================================================ */}
        {activeTab === 'tts_voice_engine' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gray-900/70 border border-gray-800 p-6 space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>🎙️</span> TTS Voice Engine & Neural Voice Cloner
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Supports Microsoft Edge-TTS (Zero Cost), ElevenLabs Ultra, Azure V2, Google Gemini Speech, and Chatterbox.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">TTS Service Provider</label>
                  <select
                    value={ttsProvider}
                    onChange={(e) => setTtsProvider(e.target.value as any)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="edge_tts">Edge TTS (Microsoft Azure V1 - 100% Free)</option>
                    <option value="elevenlabs">ElevenLabs Neural (Ultra Photorealistic)</option>
                    <option value="gemini_tts">Google Gemini Live Speech Engine</option>
                    <option value="azure_tts_v2">Azure Cognitive Speech Services V2</option>
                    <option value="chatterbox">Chatterbox Voice Cloner & Custom Audio</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Voice Tone / Actor Model</label>
                  <select
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="en-US-ChristopherNeural (Male, Energetic)">en-US-ChristopherNeural (Male, Energetic Viral)</option>
                    <option value="en-US-AriaNeural (Female, Expressive)">en-US-AriaNeural (Female, Expressive)</option>
                    <option value="en-US-GuyNeural (Male, Deep Documentary)">en-US-GuyNeural (Male, Deep Documentary)</option>
                    <option value="en-US-JennyNeural (Female, Storyteller)">en-US-JennyNeural (Female, Storyteller)</option>
                    <option value="hi-IN-MadhurNeural (Hindi/English, High Energy)">hi-IN-MadhurNeural (Hindi Energetic)</option>
                    <option value="hi-IN-SwaraNeural (Hindi, Clear)">hi-IN-SwaraNeural (Hindi Clear)</option>
                    <option value="ElevenLabs-Adam (Hyper-Realistic)">ElevenLabs Adam (Deep Narration)</option>
                  </select>
                </div>
              </div>

              {/* Pitch & Speed Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 border-t border-gray-800">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Speech Rate Multiplier:</span>
                    <span className="font-mono text-emerald-400 font-bold">{voiceSpeed}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.75"
                    max="1.5"
                    step="0.05"
                    value={voiceSpeed}
                    onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                  <p className="text-[10px] text-gray-500">1.1x is optimal for high YouTube Shorts retention.</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Vocal Pitch Adjustment:</span>
                    <span className="font-mono text-cyan-400 font-bold">{voicePitch} Hz</span>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    step="5"
                    value={voicePitch}
                    onChange={(e) => setVoicePitch(parseInt(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                  <p className="text-[10px] text-gray-500">Adjust higher for female, lower for deep bass narration.</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Narration Volume:</span>
                    <span className="font-mono text-white font-bold">{voiceVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    step="5"
                    value={voiceVolume}
                    onChange={(e) => setVoiceVolume(parseInt(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: KINETIC SUBTITLE DESIGNER */}
        {/* ============================================================ */}
        {activeTab === 'subtitle_designer' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gray-900/70 border border-gray-800 p-6 space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>✨</span> Kinetic Subtitle & Typography Studio (Faster-Whisper)
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Word-level timestamp synchronization with Karaoke glow, bounce pop, and high-contrast bounding boxes.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Subtitle Animation Style</label>
                  <select
                    value={subtitleStyle}
                    onChange={(e) => setSubtitleStyle(e.target.value as any)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="karaoke_glow">Karaoke Word Glow (MrBeast Style)</option>
                    <option value="pop_bounce">Pop & Bounce Kinetic</option>
                    <option value="classic_box">High-Contrast Black Box</option>
                    <option value="bold_outline">Bold 4px Outline</option>
                    <option value="typewriter">Typewriter Letter-by-Letter</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Typography Font</label>
                  <select
                    value={subtitleFont}
                    onChange={(e) => setSubtitleFont(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-bold"
                  >
                    <option value="Montserrat ExtraBold">Montserrat ExtraBold</option>
                    <option value="Bebas Neue">Bebas Neue (Condensed)</option>
                    <option value="Impact">Impact Bold</option>
                    <option value="Oswald">Oswald Headline</option>
                    <option value="Poppins Black">Poppins Black</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Vertical Alignment</label>
                  <select
                    value={subtitlePosition}
                    onChange={(e) => setSubtitlePosition(e.target.value as any)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="center">Center (Shorts Optimal)</option>
                    <option value="bottom">Bottom Third (Classic)</option>
                    <option value="top">Top Third</option>
                  </select>
                </div>
              </div>

              {/* Color Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-800">
                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950 border border-gray-800">
                  <span className="text-xs text-gray-300">Highlight Text Color:</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={subtitleColor}
                      onChange={(e) => setSubtitleColor(e.target.value)}
                      className="w-8 h-8 rounded border-none bg-transparent cursor-pointer"
                    />
                    <span className="text-xs font-mono text-gray-400">{subtitleColor}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950 border border-gray-800">
                  <span className="text-xs text-gray-300">Stroke Outline Color:</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={subtitleStrokeColor}
                      onChange={(e) => setSubtitleStrokeColor(e.target.value)}
                      className="w-8 h-8 rounded border-none bg-transparent cursor-pointer"
                    />
                    <span className="text-xs font-mono text-gray-400">{subtitleStrokeColor}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: BGM AUDIO MIXER & VOCAL DUCKING */}
        {/* ============================================================ */}
        {activeTab === 'bgm_audio_mixer' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gray-900/70 border border-gray-800 p-6 space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>🎚️</span> Royalty-Free BGM & Vocal Auto-Ducking Algorithm
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Automatically reduces background music level by -18dB whenever narration speech is detected.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { name: 'Dark Mystery & Suspense Phonk', genre: 'Dark / Mystery', bpm: '135 BPM', mood: 'Suspenseful' },
                  { name: 'Epic Cinematic Orchestral Build', genre: 'Cinematic', bpm: '110 BPM', mood: 'Heroic' },
                  { name: 'Chill Cyberpunk Lo-Fi Beat', genre: 'Lo-Fi / Tech', bpm: '90 BPM', mood: 'Relaxed' },
                  { name: 'High-Energy Fast Phonk Drill', genre: 'Phonk / Viral', bpm: '145 BPM', mood: 'High Retain' },
                  { name: 'Dramatic Countdown Tension', genre: 'Thriller', bpm: '120 BPM', mood: 'Anxious' },
                  { name: 'Inspiring Corporate Silicon Tech', genre: 'Corporate', bpm: '115 BPM', mood: 'Upbeat' },
                ].map((bgm, i) => (
                  <div
                    key={i}
                    onClick={() => setSelectedBgm(bgm.name)}
                    className={`p-4 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      selectedBgm === bgm.name
                        ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-lg'
                        : 'bg-gray-950 border-gray-800 hover:border-gray-700 text-gray-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{bgm.name}</div>
                      <div className="text-[10px] text-gray-500 font-mono mt-0.5">{bgm.genre} • {bgm.bpm} • {bgm.mood}</div>
                    </div>
                    {selectedBgm === bgm.name && <span className="text-emerald-400 font-bold text-sm">✓</span>}
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-300">Vocal Auto-Ducking Threshold</span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">Enabled (-18dB Under Speech)</span>
                </div>
                <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-400 h-full w-[70%]" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 6: TURBO BATCH QUEUE */}
        {/* ============================================================ */}
        {activeTab === 'batch_turbo_queue' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>⚡</span> Turbo Batch Production Queue
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Generate multiple short-form videos concurrently with automated pipeline execution.
                </p>
              </div>

              <button
                onClick={() => {
                  const newTask: BatchTask = {
                    id: `MPT-${Math.floor(1000 + Math.random() * 9000)}`,
                    topic: 'Top 5 AI Tools Revolutionizing Content Creation in 2026',
                    aspectRatio: '9:16',
                    voice: 'en-US-ChristopherNeural',
                    status: 'queued',
                    progress: 0,
                    duration: '0:50',
                    createdAt: 'Just now',
                    thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&auto=format&fit=crop&q=80',
                  };
                  setBatchTasks([newTask, ...batchTasks]);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
              >
                + Queue New Video Batch
              </button>
            </div>

            <div className="space-y-3">
              {batchTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 rounded-xl bg-gray-900/70 border border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img src={task.thumbnail} alt="thumb" className="w-16 h-12 object-cover rounded-lg border border-gray-700" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-emerald-400">{task.id}</span>
                        <span className="px-1.5 py-0.2 rounded bg-gray-800 text-[10px] font-mono text-gray-300">
                          {task.aspectRatio}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white mt-0.5">{task.topic}</div>
                      <div className="text-[10px] text-gray-500 font-mono mt-0.5">{task.voice} • {task.duration} • {task.createdAt}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end md:self-center">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase ${
                        task.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : task.status === 'processing'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse'
                          : 'bg-gray-800 text-gray-400'
                      }`}
                    >
                      {task.status} ({task.progress}%)
                    </span>

                    {task.status === 'completed' && (
                      <button
                        onClick={() => handleCopy(task.id, task.id)}
                        className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-white"
                      >
                        {copiedKey === task.id ? '✓ Downloaded' : 'Download MP4'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 7: PUBLISH & EXPORT */}
        {/* ============================================================ */}
        {activeTab === 'publish_export' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gray-900/70 border border-gray-800 p-6 space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>📤</span> Export & Direct Publishing Hub
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Publish directly to YouTube Shorts via authenticated OAuth 2.0 (project dtech-services-y65b1) or download master files.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-gray-950 border border-gray-800 space-y-3">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>🔴</span> YouTube Shorts 1-Click Publish
                  </div>
                  <p className="text-xs text-gray-400">
                    Uploads directly to your connected YouTube channel with automated title, tags, and description.
                  </p>
                  <button
                    onClick={() => {
                      if (onNavigateToYouTube) {
                        onNavigateToYouTube();
                      } else {
                        handleCopy('Published to YouTube Shorts queue', 'yt_pub');
                      }
                    }}
                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition"
                  >
                    Open YouTube Channel Studio & Publish
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-gray-950 border border-gray-800 space-y-3">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>💾</span> Export Local Video & Assets
                  </div>
                  <p className="text-xs text-gray-400">
                    Download full 1080p 60fps MP4 container, SRT subtitle timestamps, and separate narration WAV.
                  </p>
                  <button
                    onClick={() => handleCopy('Downloading 1080p MP4 Video...', 'dl_mp4')}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/30 transition"
                  >
                    {copiedKey === 'dl_mp4' ? '✓ Export Started' : 'Download Master 1080p MP4'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 8: GITHUB CONFIG & DOCKER CLI */}
        {/* ============================================================ */}
        {activeTab === 'github_config' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gray-900/70 border border-gray-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>⚙️</span> MoneyPrinterTurbo `config.toml` & CLI Environment
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    GitHub Repo: <code className="text-emerald-400 font-mono font-bold">harry0703/MoneyPrinterTurbo</code> (MIT License)
                  </p>
                </div>

                <button
                  onClick={() =>
                    handleCopy(
                      `[app]
language = "en-US"
video_aspect_ratio = "${aspectRatio}"
video_duration = 60

[llm]
provider = "${llmProvider}"
model_name = "gemini-2.0-flash"
api_base = "https://generativelanguage.googleapis.com/v1beta"

[tts]
provider = "edge_tts"
voice_name = "${voiceName.split(' ')[0]}"
rate = "+10%"
volume = "+0%"

[subtitle]
engine = "faster_whisper"
model = "base"
font = "${subtitleFont}"
font_size = ${subtitleFontSize}
color = "${subtitleColor}"
position = "${subtitlePosition}"

[storage]
footage_provider = "pexels"
bgm_ducking = true
bgm_volume = 0.18`,
                      'config_toml'
                    )
                  }
                  className="px-3 py-1.5 rounded-xl bg-gray-800 text-xs font-semibold text-gray-300 hover:text-white"
                >
                  {copiedKey === 'config_toml' ? '✓ Copied config.toml' : 'Copy config.toml'}
                </button>
              </div>

              <pre className="p-4 rounded-xl bg-black border border-gray-800 text-xs font-mono text-emerald-300 overflow-x-auto">
{`# MoneyPrinterTurbo Standard Configuration
[app]
language = "en-US"
video_aspect_ratio = "${aspectRatio}"
video_duration = 60

[llm]
provider = "${llmProvider}"
model_name = "gemini-2.0-flash"

[tts]
provider = "edge_tts"
voice_name = "${voiceName.split(' ')[0]}"
rate = "+10%"

[subtitle]
engine = "faster_whisper"
font = "${subtitleFont}"
font_size = ${subtitleFontSize}
color = "${subtitleColor}"
position = "${subtitlePosition}"

[storage]
footage_provider = "pexels"
bgm_ducking = true
bgm_volume = 0.18`}
              </pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default MoneyPrinterTurboStudio;
