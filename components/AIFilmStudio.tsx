import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Film, Clapperboard, Sparkles, Mic, Music, Camera, 
  Layers, Sliders, Play, Plus, Trash2, ShieldCheck, Wand2 
} from 'lucide-react';

interface FilmShot {
  id: string;
  shotType: 'establishing' | 'medium' | 'close_up' | 'drone' | 'pov';
  actionPrompt: string;
  dialogue: string;
  sfx: string;
  cameraMovement: string;
  durationSeconds: number;
}

const SHOT_TYPE_OPTIONS = [
  { id: 'establishing', name: 'Wide Establishing Shot', desc: 'Sets the mood, architecture, time of day & geography' },
  { id: 'medium', name: 'Medium Dynamic 2-Shot', desc: 'Shows characters interacting with environment and each other' },
  { id: 'close_up', name: 'Extreme Close-Up (ECU)', desc: 'Focuses on intense emotion, eyes, or crucial object detail' },
  { id: 'drone', name: '4K Cinematic Drone Flight', desc: 'Expansive sweeping aerial movement with depth' },
  { id: 'pov', name: 'First-Person POV Track', desc: 'Immersive subject perspective with natural head shake' }
];

const AIFilmStudio: React.FC = () => {
  const [filmTitle, setFilmTitle] = useState('THE NEON AWAKENING');
  const [genre, setGenre] = useState('Sci-Fi / Cyberpunk Thriller');
  const [colorGrade, setColorGrade] = useState('Moody Teal & Orange Blade Runner Look');
  const [shots, setShots] = useState<FilmShot[]>([
    {
      id: 'shot-1',
      shotType: 'establishing',
      actionPrompt: 'A vast cyberpunk metropolis covered in dense volumetric rain and neon billboards. Holographic fish swim through skyscrapers.',
      dialogue: 'Narrator: In 2088, silence was the rarest commodity in New Neo-Tokyo.',
      sfx: 'Distant siren, rain patter on metal, heavy bass braam',
      cameraMovement: 'Slow crane down from cloud level',
      durationSeconds: 4
    },
    {
      id: 'shot-2',
      shotType: 'close_up',
      actionPrompt: 'A cloaked detective adjusts an augmented-reality monocle. The lens glints with iridescent data streams reflected in the iris.',
      dialogue: 'Detective: The signal originated right here.',
      sfx: 'Mechanical ocular click, data beep, electrical hum',
      cameraMovement: 'Push in rack focus to the pupil',
      durationSeconds: 3
    }
  ]);

  const [activeShotIndex, setActiveShotIndex] = useState<number>(0);
  const currentShot = shots[activeShotIndex] || shots[0];

  const handleAddShot = () => {
    const newShot: FilmShot = {
      id: `shot-${Date.now()}`,
      shotType: 'medium',
      actionPrompt: 'Enter visual action description for this film shot...',
      dialogue: '',
      sfx: 'Whoosh, environmental ambient room tone',
      cameraMovement: 'Steady handheld tracking shot',
      durationSeconds: 3
    };
    setShots([...shots, newShot]);
    setActiveShotIndex(shots.length);
  };

  const handleDeleteShot = (idx: number) => {
    if (shots.length <= 1) return;
    const updated = shots.filter((_, i) => i !== idx);
    setShots(updated);
    setActiveShotIndex(Math.max(0, idx - 1));
  };

  const updateCurrentShot = (updates: Partial<FilmShot>) => {
    const updated = [...shots];
    updated[activeShotIndex] = { ...updated[activeShotIndex], ...updates };
    setShots(updated);
  };

  const totalRuntime = shots.reduce((sum, s) => sum + s.durationSeconds, 0);

  return (
    <StudioBase mode={ChatMode.AIFILM_STUDIO} title="AI Film Studio – Cinematic Movie Production & Multi-Shot Director">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-indigo-500/20 border border-indigo-500/40 rounded-full">AI Movie Production Suite</span>
                <span>Shot-by-Shot Storyboard</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Clapperboard className="text-indigo-400 w-6 h-6" /> AI Film & Cinematic Director Studio
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">
                Direct complete cinematic movie trailers, dramatic short films, and commercial scenes with multi-shot storyboarding and Foley sound design.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs bg-black/50 border border-gray-700 px-3 py-1.5 rounded-xl text-gray-300 font-mono">
                Total Runtime: ~{totalRuntime}s
              </span>
              <button
                onClick={handleAddShot}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow transition"
              >
                <Plus size={16} /> Add Next Shot
              </button>
            </div>
          </div>

          {/* Film Metadata */}
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Film / Trailer Title</label>
              <input
                type="text"
                value={filmTitle}
                onChange={e => setFilmTitle(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2.5 text-white font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Genre & Tone</label>
              <input
                type="text"
                value={genre}
                onChange={e => setGenre(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Color Grade & Aesthetic LUT</label>
              <input
                type="text"
                value={colorGrade}
                onChange={e => setColorGrade(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Storyboard Shots Strip */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2 custom-scrollbar">
            {shots.map((shot, idx) => (
              <div
                key={shot.id}
                onClick={() => setActiveShotIndex(idx)}
                className={`p-3 rounded-xl border cursor-pointer shrink-0 w-52 transition-all ${
                  activeShotIndex === idx 
                    ? 'bg-indigo-600/20 border-indigo-500 shadow-md ring-1 ring-indigo-500' 
                    : 'bg-gray-900 hover:bg-gray-800 border-gray-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-white">Shot #{idx + 1} ({shot.durationSeconds}s)</span>
                  {shots.length > 1 && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteShot(idx);
                      }} 
                      className="text-gray-400 hover:text-red-400 p-1"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-indigo-300 font-semibold uppercase">{shot.shotType}</p>
                <p className="text-[11px] text-gray-300 truncate mt-0.5">{shot.actionPrompt}</p>
              </div>
            ))}
          </div>

          {/* Active Shot Editor */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Visuals & Prompting */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Camera size={14} className="text-indigo-400" /> Shot #{activeShotIndex + 1} Visual Action & Framing
                  </h3>
                  <span className="text-[10px] text-gray-400">{currentShot.durationSeconds}s Duration</span>
                </div>

                <textarea
                  value={currentShot.actionPrompt}
                  onChange={e => updateCurrentShot({ actionPrompt: e.target.value })}
                  placeholder="Describe visual action, subject placement, lighting, and textures..."
                  className="w-full h-32 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-indigo-500 resize-none custom-scrollbar"
                />

                {/* Shot Type & Camera Movement */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1">Camera Framing Type</label>
                    <select
                      value={currentShot.shotType}
                      onChange={e => updateCurrentShot({ shotType: e.target.value as any })}
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-indigo-500"
                    >
                      {SHOT_TYPE_OPTIONS.map(opt => (
                        <option key={opt.id} value={opt.id}>{opt.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1">Camera Movement Path</label>
                    <input
                      type="text"
                      value={currentShot.cameraMovement}
                      onChange={e => updateCurrentShot({ cameraMovement: e.target.value })}
                      placeholder="e.g. Slow push-in, fast whip pan, steady crane"
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Audio, SFX & Full Scene Assembly */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Mic size={14} className="text-indigo-400" /> Dialogue & Sound Design (SFX / Foley)
                </h3>

                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1 flex items-center gap-1">
                      <Mic size={12} /> Character Dialogue / Voiceover
                    </label>
                    <input
                      type="text"
                      value={currentShot.dialogue}
                      onChange={e => updateCurrentShot({ dialogue: e.target.value })}
                      placeholder="e.g. 'We don't have much time left...'"
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1 flex items-center gap-1">
                      <Music size={12} /> SFX / Soundscape Cues
                    </label>
                    <input
                      type="text"
                      value={currentShot.sfx}
                      onChange={e => updateCurrentShot({ sfx: e.target.value })}
                      placeholder="e.g. Thunder rumble, mechanical clicks, sub-bass braam"
                      className="w-full bg-gray-800 border border-gray-700 rounded-xl p-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <button
                  onClick={() => handleGenerate(JSON.stringify({
                    filmTitle,
                    genre,
                    colorGrade,
                    shots
                  }))}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 transition disabled:opacity-50 mt-4"
                >
                  <Sparkles size={16} /> {loading ? 'Producing AI Film Storyboard...' : `Generate Master Film Blueprint (${shots.length} Shots)`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudioBase>
  );
};

export default AIFilmStudio;
