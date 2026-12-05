import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Presentation, Plus, Trash2, User, Globe, Sparkles, 
  Layers, Volume2, Video, Check, Monitor, Layout 
} from 'lucide-react';

interface SlideScene {
  id: string;
  avatar: string;
  avatarAttire: string;
  voice: string;
  script: string;
  layout: 'center_avatar' | 'left_split' | 'right_split' | 'voiceover_only';
  title: string;
  bulletPoints: string[];
}

const SYNTHESIA_AVATARS = [
  { id: 'syn-1', name: 'James - Senior Executive', attire: ['Navy Business Suit', 'Charcoal Smart', 'Casual Linen'], avatarImg: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop' },
  { id: 'syn-2', name: 'Maya - Global Tech Lead', attire: ['Blazer White', 'Emerald Silk Shirt', 'Casual Studio'], avatarImg: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=400&auto=format&fit=crop' },
  { id: 'syn-3', name: 'Oliver - Creative Producer', attire: ['Denim Jacket', 'Minimalist Black Tee', 'Smart Grey'], avatarImg: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&auto=format&fit=crop' },
  { id: 'syn-4', name: 'Zara - Training & HR Lead', attire: ['Teal Formal Dress', 'Studio Casual', 'Executive Navy'], avatarImg: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=400&auto=format&fit=crop' }
];

const SynthesiaStudio: React.FC = () => {
  const [scenes, setScenes] = useState<SlideScene[]>([
    {
      id: 'scene-1',
      avatar: SYNTHESIA_AVATARS[0].name,
      avatarAttire: SYNTHESIA_AVATARS[0].attire[0],
      voice: 'English (US) - Professional Male',
      script: 'Welcome to this quarterly strategic briefing. Today we highlight our core breakthroughs in AI automation.',
      layout: 'left_split',
      title: 'Q3 Enterprise Strategy',
      bulletPoints: ['+240% Automation Efficiency', '10x Faster Video Workflows', 'Global Multilingual Reach']
    },
    {
      id: 'scene-2',
      avatar: SYNTHESIA_AVATARS[1].name,
      avatarAttire: SYNTHESIA_AVATARS[1].attire[0],
      voice: 'English (US) - Natural Female',
      script: 'By integrating interactive avatars, teams save over 80 hours per training course while maintaining 95% engagement.',
      layout: 'right_split',
      title: 'Measurable Impact',
      bulletPoints: ['Zero Production Crew Needed', 'Instant 120+ Language Localization', 'Real-time Slide Synchronization']
    }
  ]);

  const [activeSceneIndex, setActiveSceneIndex] = useState<number>(0);
  const currentScene = scenes[activeSceneIndex] || scenes[0];

  const handleAddScene = () => {
    const newScene: SlideScene = {
      id: `scene-${Date.now()}`,
      avatar: SYNTHESIA_AVATARS[0].name,
      avatarAttire: SYNTHESIA_AVATARS[0].attire[0],
      voice: 'English (US) - Professional Male',
      script: 'In this final section, we review action items and next steps.',
      layout: 'center_avatar',
      title: 'Next Steps',
      bulletPoints: ['Review Documentation', 'Deploy To Team']
    };
    setScenes([...scenes, newScene]);
    setActiveSceneIndex(scenes.length);
  };

  const handleDeleteScene = (index: number) => {
    if (scenes.length <= 1) return;
    const updated = scenes.filter((_, i) => i !== index);
    setScenes(updated);
    setActiveSceneIndex(Math.max(0, index - 1));
  };

  const updateCurrentScene = (updates: Partial<SlideScene>) => {
    const updated = [...scenes];
    updated[activeSceneIndex] = { ...updated[activeSceneIndex], ...updates };
    setScenes(updated);
  };

  const insertGesture = (gesture: string) => {
    updateCurrentScene({
      script: `${currentScene.script} [gesture:${gesture}] `
    });
  };

  return (
    <StudioBase mode={ChatMode.SYNTHESIA_STUDIO} title="TrueArtAvatar SlideCast – Enterprise Multi-Slide Video Presenter">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-indigo-500/20 border border-indigo-500/40 rounded-full">Slide-to-Video Engine</span>
                <span>120+ Languages</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Presentation className="text-indigo-400 w-6 h-6" /> TrueArtAvatar SlideCast Studio
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">
                Build professional multi-scene training modules, pitch decks, and explainer videos with synchronized slide layouts and gestural avatars.
              </p>
            </div>
            <button
              onClick={handleAddScene}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow transition shrink-0"
            >
              <Plus size={16} /> Add Scene Slide
            </button>
          </div>

          {/* Slide Scene Strip */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2 custom-scrollbar">
            {scenes.map((sc, idx) => (
              <div
                key={sc.id}
                onClick={() => setActiveSceneIndex(idx)}
                className={`p-3 rounded-xl border cursor-pointer shrink-0 w-48 transition-all ${
                  activeSceneIndex === idx 
                    ? 'bg-indigo-600/20 border-indigo-500 shadow-md ring-1 ring-indigo-500' 
                    : 'bg-gray-900 hover:bg-gray-800 border-gray-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-white">Scene {idx + 1}</span>
                  {scenes.length > 1 && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteScene(idx);
                      }} 
                      className="text-gray-400 hover:text-red-400 p-1"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-gray-300 truncate">{sc.title || 'Untitled Slide'}</p>
                <p className="text-[10px] text-gray-500 truncate mt-0.5">{sc.script}</p>
              </div>
            ))}
          </div>

          {/* Main Scene Customizer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Script, Gestures & Slides Layout */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Monitor size={14} className="text-indigo-400" /> Slide Content & Teleprompter (Scene {activeSceneIndex + 1})
                  </h3>
                  <div className="flex gap-1.5">
                    <button 
                      onClick={() => insertGesture('wave')}
                      className="text-[10px] bg-gray-800 hover:bg-indigo-600 hover:text-white px-2 py-0.5 rounded border border-gray-700 text-gray-300"
                    >
                      + [Wave]
                    </button>
                    <button 
                      onClick={() => insertGesture('nod')}
                      className="text-[10px] bg-gray-800 hover:bg-indigo-600 hover:text-white px-2 py-0.5 rounded border border-gray-700 text-gray-300"
                    >
                      + [Nod]
                    </button>
                    <button 
                      onClick={() => insertGesture('point')}
                      className="text-[10px] bg-gray-800 hover:bg-indigo-600 hover:text-white px-2 py-0.5 rounded border border-gray-700 text-gray-300"
                    >
                      + [Point]
                    </button>
                  </div>
                </div>

                <textarea
                  value={currentScene.script}
                  onChange={e => updateCurrentScene({ script: e.target.value })}
                  placeholder="Enter script text for this scene..."
                  className="w-full h-28 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-indigo-500 resize-none custom-scrollbar"
                />

                {/* Slide Title & Points */}
                <div className="space-y-2 pt-2 border-t border-gray-800">
                  <label className="text-[11px] text-gray-400 block">On-Screen Slide Header Title</label>
                  <input
                    type="text"
                    value={currentScene.title}
                    onChange={e => updateCurrentScene({ title: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Layout Type */}
                <div className="space-y-1.5">
                  <label className="text-[11px] text-gray-400 block">Scene Composition Layout</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'left_split', label: 'Left Avatar / Right Slide' },
                      { id: 'right_split', label: 'Right Avatar / Left Slide' },
                      { id: 'center_avatar', label: 'Center Full Presenter' }
                    ].map(lay => (
                      <button
                        key={lay.id}
                        onClick={() => updateCurrentScene({ layout: lay.id as any })}
                        className={`p-2 rounded-xl text-xs border transition ${
                          currentScene.layout === lay.id 
                            ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-bold' 
                            : 'bg-gray-800 border-gray-700 text-gray-400'
                        }`}
                      >
                        {lay.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Avatar Selector & Live Presentation Preview */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <User size={14} className="text-indigo-400" /> Presenter & Slide Monitor
                </h3>

                {/* Live Preview Box */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-gray-800 p-4 flex items-center justify-between shadow-2xl">
                  {/* Left Side (Avatar or text) */}
                  <div className="w-1/2 h-full flex flex-col justify-center">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Slide Preview</span>
                    <h4 className="text-sm font-extrabold text-white mt-1 leading-tight">{currentScene.title}</h4>
                    <ul className="mt-2 space-y-1">
                      {currentScene.bulletPoints.map((bp, i) => (
                        <li key={i} className="text-[10px] text-gray-300 flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-indigo-400" /> {bp}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right Side Avatar Mock */}
                  <div className="w-1/2 h-full flex items-end justify-center">
                    <img 
                      src={SYNTHESIA_AVATARS.find(a => a.name === currentScene.avatar)?.avatarImg || SYNTHESIA_AVATARS[0].avatarImg} 
                      alt="Avatar" 
                      className="max-h-[90%] object-contain drop-shadow-xl" 
                    />
                  </div>
                </div>

                {/* Avatar Choice */}
                <div className="space-y-1.5">
                  <label className="text-[11px] text-gray-400 block">Change Presenter for this Scene:</label>
                  <div className="grid grid-cols-4 gap-2">
                    {SYNTHESIA_AVATARS.map(av => (
                      <div
                        key={av.id}
                        onClick={() => updateCurrentScene({ avatar: av.name, avatarAttire: av.attire[0] })}
                        className={`rounded-xl border overflow-hidden cursor-pointer transition ${
                          currentScene.avatar === av.name ? 'border-indigo-500 ring-2 ring-indigo-500/30' : 'border-gray-800'
                        }`}
                      >
                        <img src={av.avatarImg} alt={av.name} className="w-full h-12 object-cover" />
                        <div className="p-1 bg-gray-800 text-[9px] text-white truncate text-center">
                          {av.name.split(' - ')[0]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action CTA */}
                <button
                  onClick={() => handleGenerate(JSON.stringify({ scenes }))}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition disabled:opacity-50"
                >
                  <Sparkles size={16} /> {loading ? 'Compiling Multi-Scene Video...' : `Render Full Video (${scenes.length} Scenes)`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudioBase>
  );
};

export default SynthesiaStudio;
