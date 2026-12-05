import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Bot, User, Globe, Mic, Sliders, Image, Video, Sparkles, 
  Settings, Play, Eye, Layers, Palette, ShieldCheck, Check, MessageSquare
} from 'lucide-react';

interface AvatarModel {
  id: string;
  name: string;
  category: 'corporate' | 'casual' | 'creator' | 'healthcare' | 'news';
  gender: string;
  thumbnail: string;
  previewVideo?: string;
  outfits: string[];
}

const HEYGEN_AVATARS: AvatarModel[] = [
  {
    id: 'hg-1',
    name: 'Sarah - Tech & Executive Host',
    category: 'corporate',
    gender: 'Female',
    thumbnail: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop',
    outfits: ['Dark Navy Suit', 'Business Smart White', 'Casual Studio']
  },
  {
    id: 'hg-2',
    name: 'Marcus - Commercial & Sales Presenter',
    category: 'corporate',
    gender: 'Male',
    thumbnail: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=600&auto=format&fit=crop',
    outfits: ['Grey Blazer', 'Modern Black Shirt', 'Studio Casual']
  },
  {
    id: 'hg-3',
    name: 'Aanya - Hindi & English Creator Host',
    category: 'creator',
    gender: 'Female',
    thumbnail: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop',
    outfits: ['Creator Yellow Hoodie', 'Smart Casual Blazer', 'Traditional Festive']
  },
  {
    id: 'hg-4',
    name: 'David - News & Podcast Anchor',
    category: 'news',
    gender: 'Male',
    thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop',
    outfits: ['News Studio Suit', 'Podcast Polo', 'Casual Tech']
  },
  {
    id: 'hg-5',
    name: 'Elena - Educator & Course Instructor',
    category: 'healthcare',
    gender: 'Female',
    thumbnail: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=600&auto=format&fit=crop',
    outfits: ['Medical / Lab Coat', 'Education Casual', 'Teal Shirt']
  }
];

const BACKGROUND_PRESETS = [
  { id: 'greenscreen', name: 'Transparent / Green Screen', preview: 'bg-emerald-600', type: 'color' },
  { id: 'modern_office', name: 'Modern Tech Loft', preview: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=600&auto=format&fit=crop', type: 'image' },
  { id: 'news_room', name: 'Broadcast Newsroom', preview: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=600&auto=format&fit=crop', type: 'image' },
  { id: 'cozy_studio', name: 'Neon Creator Studio', preview: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=600&auto=format&fit=crop', type: 'image' },
  { id: 'gradient_blur', name: 'Deep Cyberpunk Gradient', preview: 'bg-gradient-to-tr from-indigo-900 via-purple-900 to-slate-900', type: 'color' }
];

const HeyGenStudio: React.FC = () => {
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarModel>(HEYGEN_AVATARS[0]);
  const [selectedOutfit, setSelectedOutfit] = useState(HEYGEN_AVATARS[0].outfits[0]);
  const [selectedBg, setSelectedBg] = useState(BACKGROUND_PRESETS[1]);
  const [mode, setMode] = useState<'avatar' | 'photo' | 'dialogue'>('avatar');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  
  // Voice & Speech
  const [language, setLanguage] = useState('English (US)');
  const [voiceGender, setVoiceGender] = useState('Female');
  const [speedRate, setSpeedRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [script, setScript] = useState('Welcome back creators! Today we are exploring how to automate high-converting video production in seconds with AI avatars.');

  return (
    <StudioBase mode={ChatMode.HEYGEN_STUDIO} title="TrueArtAvatar TwinCast – 4K Digital Twins & Photorealistic Presenters">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border border-blue-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-blue-500/20 border border-blue-500/40 rounded-full">Pro Digital Twin Engine</span>
                <span>Hyper-Realistic Lip Sync</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Bot className="text-blue-400 w-6 h-6" /> TrueArtAvatar TwinCast Studio
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">
                Produce studio-grade talking avatars, multilingual video presentations, and viral Shorts with pixel-perfect lip synchronization.
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="flex bg-gray-900 border border-gray-800 p-1 rounded-xl">
              {[
                { id: 'avatar', label: '3D AI Avatar', icon: Bot },
                { id: 'photo', label: 'Talking Photo', icon: Image },
                { id: 'dialogue', label: 'Dual Dialogue', icon: MessageSquare }
              ].map(m => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    mode === m.id ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <m.icon size={14} /> {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Studio Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Avatar Selection & Customizer */}
            <div className="lg:col-span-7 space-y-4">
              {/* Avatar Selector Grid */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <User size={14} className="text-blue-400" /> Select AI Presenter ({HEYGEN_AVATARS.length} Available)
                  </h3>
                  <div className="flex gap-1.5 text-[10px]">
                    <span className="bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded border border-blue-500/30">4K Photorealistic</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {HEYGEN_AVATARS.map(avatar => {
                    const isSelected = selectedAvatar.id === avatar.id;
                    return (
                      <div
                        key={avatar.id}
                        onClick={() => {
                          setSelectedAvatar(avatar);
                          setSelectedOutfit(avatar.outfits[0]);
                        }}
                        className={`group relative rounded-xl overflow-hidden border cursor-pointer transition-all aspect-square ${
                          isSelected 
                            ? 'border-blue-500 ring-2 ring-blue-500/30 scale-105 shadow-lg shadow-blue-500/20' 
                            : 'border-gray-800 hover:border-gray-700 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img src={avatar.thumbnail} alt={avatar.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end p-2">
                          <span className="text-[10px] font-bold text-white line-clamp-1">{avatar.name.split(' - ')[0]}</span>
                          <span className="text-[9px] text-blue-300 capitalize">{avatar.category}</span>
                        </div>
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 bg-blue-500 text-white p-0.5 rounded-full shadow">
                            <Check size={10} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Outfit Selector */}
                <div className="pt-2 border-t border-gray-800 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-gray-400 text-[11px]">Avatar Wardrobe:</span>
                  {selectedAvatar.outfits.map(outfit => (
                    <button
                      key={outfit}
                      onClick={() => setSelectedOutfit(outfit)}
                      className={`px-2.5 py-1 rounded-lg text-xs transition ${
                        selectedOutfit === outfit 
                          ? 'bg-blue-600 text-white font-semibold' 
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                      }`}
                    >
                      {outfit}
                    </button>
                  ))}
                </div>
              </div>

              {/* Script Teleprompter & Speech Engine */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Mic size={14} className="text-blue-400" /> Script Teleprompter & Natural Voice Engine
                  </h3>
                  <span className="text-[11px] text-gray-400 font-mono">{script.length} characters</span>
                </div>

                <textarea
                  value={script}
                  onChange={e => setScript(e.target.value)}
                  placeholder="Enter the speech script for your avatar. You can insert [pause: 1s] or emphasis markers..."
                  className="w-full h-32 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-blue-500 placeholder-gray-500 resize-none custom-scrollbar"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1">Language & Accent</label>
                    <select
                      value={language}
                      onChange={e => setLanguage(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="English (US)">🇺🇸 English (US)</option>
                      <option value="English (UK)">🇬🇧 English (UK)</option>
                      <option value="English (India)">🇮🇳 English (India)</option>
                      <option value="Hindi (India)">🇮🇳 Hindi (हिन्दी)</option>
                      <option value="Spanish (Spain)">🇪🇸 Spanish (Español)</option>
                      <option value="French (France)">🇫🇷 French (Français)</option>
                      <option value="German">🇩🇪 German (Deutsch)</option>
                      <option value="Japanese">🇯🇵 Japanese (日本語)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                      <span>Speed: {speedRate}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.5"
                      step="0.05"
                      value={speedRate}
                      onChange={e => setSpeedRate(parseFloat(e.target.value))}
                      className="w-full accent-blue-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                      <span>Pitch: {pitch}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="1.2"
                      step="0.05"
                      value={pitch}
                      onChange={e => setPitch(parseFloat(e.target.value))}
                      className="w-full accent-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Scene Canvas & Output Inspector */}
            <div className="lg:col-span-5 space-y-4">
              {/* Virtual Studio Background & Monitor */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Eye size={14} className="text-blue-400" /> Live Studio Composition
                  </h3>
                  <div className="flex gap-1 bg-gray-800 p-0.5 rounded-lg text-xs">
                    {['16:9', '9:16', '1:1'].map(ratio => (
                      <button
                        key={ratio}
                        onClick={() => setAspectRatio(ratio as any)}
                        className={`px-2 py-0.5 rounded ${aspectRatio === ratio ? 'bg-blue-600 text-white font-bold' : 'text-gray-400'}`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stage Box */}
                <div className={`relative rounded-xl overflow-hidden border border-gray-800 flex items-center justify-center shadow-inner ${
                  aspectRatio === '16:9' ? 'aspect-video' : aspectRatio === '9:16' ? 'aspect-[9/16] max-h-[380px]' : 'aspect-square'
                }`}>
                  {/* Background Layer */}
                  {selectedBg.type === 'color' ? (
                    <div className={`absolute inset-0 ${selectedBg.preview}`} />
                  ) : (
                    <img src={selectedBg.preview} alt="Background" className="absolute inset-0 w-full h-full object-cover" />
                  )}

                  {/* Avatar Layer */}
                  <div className="relative z-10 flex flex-col items-center justify-end h-full w-full pointer-events-none">
                    <img 
                      src={selectedAvatar.thumbnail} 
                      alt={selectedAvatar.name} 
                      className="max-h-[85%] object-contain drop-shadow-2xl" 
                    />
                  </div>

                  {/* Teleprompter Subtitle Overlay */}
                  <div className="absolute bottom-2 left-2 right-2 z-20 bg-black/70 backdrop-blur-md border border-white/10 p-2 rounded-lg text-center">
                    <p className="text-[11px] text-white font-semibold line-clamp-2 leading-tight">
                      "{script}"
                    </p>
                  </div>
                </div>

                {/* Background Selector */}
                <div className="space-y-1.5">
                  <label className="text-[11px] text-gray-400 block">Virtual Set Environment:</label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {BACKGROUND_PRESETS.map(bg => (
                      <button
                        key={bg.id}
                        onClick={() => setSelectedBg(bg)}
                        title={bg.name}
                        className={`h-9 rounded-lg border overflow-hidden transition relative ${
                          selectedBg.id === bg.id ? 'border-blue-500 ring-2 ring-blue-500/40' : 'border-gray-700'
                        }`}
                      >
                        {bg.type === 'color' ? (
                          <div className={`w-full h-full ${bg.preview}`} />
                        ) : (
                          <img src={bg.preview} alt={bg.name} className="w-full h-full object-cover" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  onClick={() => handleGenerate(JSON.stringify({
                    avatar: selectedAvatar.name,
                    outfit: selectedOutfit,
                    background: selectedBg.name,
                    aspectRatio,
                    language,
                    speedRate,
                    pitch,
                    script
                  }))}
                  disabled={loading || !script.trim()}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition disabled:opacity-50"
                >
                  <Sparkles size={16} /> {loading ? 'Synthesizing Avatar Video...' : 'Generate 4K TwinCast Video'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudioBase>
  );
};

export default HeyGenStudio;
