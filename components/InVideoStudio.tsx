import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Film, Sparkles, Tv, Music, Type, Sliders, 
  Volume2, Play, CheckCircle, Video, Wand2, Compass 
} from 'lucide-react';

const WORKFLOW_TYPES = [
  { id: 'youtube_explainer', name: 'Long-Form Explainer', icon: Tv, desc: 'Structured 5-10 min documentary video with automatic chapter B-Roll.' },
  { id: 'viral_short', name: 'Vertical 9:16 Reels & Shorts', icon: Film, desc: 'High-pacing 9:16 vertical video with kinetic captions & hook.' },
  { id: 'script_to_video', name: 'Script-to-Video Generator', icon: Type, desc: 'Paste your raw text and let TrueArtAvatar ScriptVid auto-select stock clips & music.' }
];

const CAPTION_STYLES = [
  { id: 'hormozi', name: '🔥 Bold Viral Yellow/Green', preview: 'bg-yellow-400 text-black font-black' },
  { id: 'cinematic_minimal', name: '🎬 Clean Cinematic White Box', preview: 'bg-black/80 text-white font-medium' },
  { id: 'neon_gradient', name: '✨ Neon Cyan & Purple Glow', preview: 'bg-gradient-to-r from-cyan-400 to-pink-500 text-black font-bold' }
];

const InVideoStudio: React.FC = () => {
  const [workflow, setWorkflow] = useState(WORKFLOW_TYPES[1].id);
  const [topic, setTopic] = useState('5 AI Tools That Will Save You 20 Hours Every Week');
  const [tone, setTone] = useState('Energetic & Engaging');
  const [voiceAccent, setVoiceAccent] = useState('American Male - Deep & Confident');
  const [captionStyle, setCaptionStyle] = useState(CAPTION_STYLES[0].id);
  const [musicMood, setMusicMood] = useState('Upbeat Tech Beat (120 BPM)');
  const [targetAudience, setTargetAudience] = useState('Content Creators & Tech Enthusiasts');

  return (
    <StudioBase mode={ChatMode.INVIDEO_STUDIO} title="TrueArtAvatar ScriptVid Studio">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border border-emerald-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/40 rounded-full">Automated Pipeline</span>
                <span>Full Faceless Video Engine</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Film className="text-emerald-400 w-6 h-6" /> TrueArtAvatar ScriptVid Studio
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">
                Transform any prompt into a complete published video with auto-generated scripts, matching 4K stock B-roll, realistic voiceovers, and subtitles.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-black/40 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-xs text-emerald-300">
              <CheckCircle className="w-4 h-4 text-emerald-400" /> TrueArtAvatar Stock & B-Roll Integrated
            </div>
          </div>

          {/* Workflow Selector */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {WORKFLOW_TYPES.map(wf => {
              const Icon = wf.icon;
              const isSelected = workflow === wf.id;
              return (
                <div
                  key={wf.id}
                  onClick={() => setWorkflow(wf.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-emerald-500/10 border-emerald-500 shadow-md ring-1 ring-emerald-500' 
                      : 'bg-gray-900 hover:bg-gray-800/80 border-gray-800'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className={`w-5 h-5 ${isSelected ? 'text-emerald-400' : 'text-gray-400'}`} />
                    <span className="font-bold text-white text-xs">{wf.name}</span>
                  </div>
                  <p className="text-[11px] text-gray-400">{wf.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Main Controls Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Script Topic & Audience Parameters */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Wand2 size={14} className="text-emerald-400" /> Video Concept & Prompt Direction
                  </h3>
                  <span className="text-[10px] text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/20">
                    AI Script Generator
                  </span>
                </div>

                <textarea
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="Describe what your video should be about (e.g. 'Create a high retention vertical short about how focus rituals double productivity...')"
                  className="w-full h-32 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-emerald-500 resize-none custom-scrollbar placeholder-gray-500"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1">Narrator Tone & Style</label>
                    <select
                      value={tone}
                      onChange={e => setTone(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Energetic & Engaging">🔥 Energetic & High-Retention Hook</option>
                      <option value="Authoritative Documentary">🎙️ Authoritative Editorial Documentary</option>
                      <option value="Humorous & Casual">😂 Casual, Witty & Humorous</option>
                      <option value="Emotional & Inspiring">✨ Cinematic, Emotional & Inspiring</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1">Target Audience</label>
                    <input
                      type="text"
                      value={targetAudience}
                      onChange={e => setTargetAudience(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Voice & Music */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-gray-400 block mb-1 flex items-center gap-1">
                    <Volume2 size={12} className="text-emerald-400" /> AI Voiceover Engine
                  </label>
                  <select
                    value={voiceAccent}
                    onChange={e => setVoiceAccent(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="American Male - Deep & Confident">🇺🇸 American Male - Deep & Confident</option>
                    <option value="American Female - Warm & Professional">🇺🇸 American Female - Warm & Professional</option>
                    <option value="British Male - Storyteller">🇬🇧 British Male - Storyteller</option>
                    <option value="Indian English - Energetic">🇮🇳 Indian English - Energetic Tech</option>
                    <option value="Hindi Male - Engaging Creator">🇮🇳 Hindi Male - Engaging Creator</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-gray-400 block mb-1 flex items-center gap-1">
                    <Music size={12} className="text-emerald-400" /> Background Music Track
                  </label>
                  <select
                    value={musicMood}
                    onChange={e => setMusicMood(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Upbeat Tech Beat (120 BPM)">⚡ Upbeat Tech Lo-Fi (120 BPM)</option>
                    <option value="Dramatic Orchestral Trailer">🎬 Dramatic Orchestral Trailer</option>
                    <option value="Chill Lo-Fi Study Beats">☕ Chill Acoustic / Lo-Fi</option>
                    <option value="High Voltage Rock / Action">🎸 High-Energy Bass / Action</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Column: Caption Styler & Render Trigger */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Type size={14} className="text-emerald-400" /> Auto-Generated Subtitles Preset
                </h3>

                <div className="space-y-2">
                  {CAPTION_STYLES.map(style => (
                    <div
                      key={style.id}
                      onClick={() => setCaptionStyle(style.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                        captionStyle === style.id ? 'bg-emerald-500/10 border-emerald-500' : 'bg-gray-800 border-gray-700'
                      }`}
                    >
                      <span className="text-xs font-semibold text-white">{style.name}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded ${style.preview}`}>
                        SAMPLE TEXT
                      </span>
                    </div>
                  ))}
                </div>

                {/* Video Generation Trigger */}
                <button
                  onClick={() => handleGenerate(JSON.stringify({
                    workflow,
                    topic,
                    tone,
                    targetAudience,
                    voiceAccent,
                    musicMood,
                    captionStyle
                  }))}
                  disabled={loading || !topic.trim()}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
                >
                  <Sparkles size={16} /> {loading ? 'Compiling TrueArtAvatar ScriptVid Project...' : 'Generate Full AI Video'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudioBase>
  );
};

export default InVideoStudio;
