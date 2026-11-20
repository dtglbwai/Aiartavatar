import React, { useState, useRef } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { 
  Volume2, Play, Pause, Download, Sparkles, Sliders, 
  Mic, User, FileText, Check, Wand2, ShieldCheck 
} from 'lucide-react';

interface VoiceModel {
  id: string;
  name: string;
  category: 'narration' | 'commercial' | 'character' | 'conversational';
  gender: 'male' | 'female';
  accent: string;
  description: string;
  previewUrl: string;
}

const ELEVEN_VOICES: VoiceModel[] = [
  {
    id: '21m00Tcm4TlvDq8ikWAM',
    name: 'Rachel - Calm & Engaging',
    category: 'narration',
    gender: 'female',
    accent: 'American',
    description: 'Crisp, natural female voice perfect for audiobooks, documentaries, and explainers.',
    previewUrl: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg'
  },
  {
    id: 'AZnzlk1XvdvUeBnXmlld',
    name: 'Domi - Strong & Confident',
    category: 'commercial',
    gender: 'female',
    accent: 'American',
    description: 'Dynamic, high-impact voice crafted for commercials, tech promos, and hooks.',
    previewUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg'
  },
  {
    id: 'EXAVITQu4vr4xnSDxMaL',
    name: 'Bella - Expressive & Warm',
    category: 'conversational',
    gender: 'female',
    accent: 'American',
    description: 'Empathetic and warm voice for podcasts, personal stories, and meditation.',
    previewUrl: 'https://actions.google.com/sounds/v1/transportation/car_horn.ogg'
  },
  {
    id: 'ErXwobaYiN019PkySvjV',
    name: 'Antoni - Professional & Steady',
    category: 'narration',
    gender: 'male',
    accent: 'American',
    description: 'Deep authoritative tone designed for corporate presentations and financial news.',
    previewUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg'
  },
  {
    id: 'TxGEqnHWrfWFTfGW9XjX',
    name: 'Josh - Young & Casual',
    category: 'conversational',
    gender: 'male',
    accent: 'American',
    description: 'Natural creator tone for YouTube Shorts, Reels, and casual vlog commentary.',
    previewUrl: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg'
  },
  {
    id: 'VR6AewLTigWG4xSOukaG',
    name: 'Arnold - Cinematic Trailer Voice',
    category: 'character',
    gender: 'male',
    accent: 'American',
    description: 'Ultra-deep resonant trailer voice for movie intros and gaming teasers.',
    previewUrl: 'https://actions.google.com/sounds/v1/science_fiction/deep_whoosh.ogg'
  }
];

const ElevenLabsStudio: React.FC = () => {
  const [text, setText] = useState('In a world where technology moves at lightspeed, artificial intelligence is rewriting the rules of digital storytelling.');
  const [selectedVoice, setSelectedVoice] = useState<VoiceModel>(ELEVEN_VOICES[0]);
  const [model, setModel] = useState<'eleven_multilingual_v2' | 'eleven_turbo_v2_5' | 'eleven_flash_v2'>('eleven_multilingual_v2');
  
  // Voice Design Sliders
  const [stability, setStability] = useState<number>(0.50);
  const [clarity, setClarity] = useState<number>(0.75); // Similarity boost
  const [styleExaggeration, setStyleExaggeration] = useState<number>(0.15);
  const [speakerBoost, setSpeakerBoost] = useState<boolean>(true);
  
  // Audio state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePreview = (url: string) => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current.src = url;
      audioRef.current.play();
      setIsPlayingAudio(true);
      audioRef.current.onended = () => setIsPlayingAudio(false);
    }
  };

  return (
    <StudioBase mode={ChatMode.VOICE_AUDIO_STUDIO} title="ElevenLabs AI Voice Studio – Ultra-Realistic Text-to-Speech & Voice Cloning">
      {(handleGenerate, loading) => (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-950 via-slate-900 to-rose-950 border border-red-500/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 text-red-400 font-bold uppercase tracking-widest text-xs mb-1">
                <span className="px-2 py-0.5 bg-red-500/20 border border-red-500/40 rounded-full">Neural Audio Synthesis</span>
                <span>Hyper-Realistic Human Emotions</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white flex items-center gap-2">
                <Volume2 className="text-red-500 w-6 h-6" /> ElevenLabs Voice & Audio Lab
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">
                Synthesize human-grade speech in 29+ languages with fine emotional inflection, stability controls, and crystal-clear acoustic clarity.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-black/40 border border-red-500/30 px-3 py-1.5 rounded-xl text-xs text-red-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Commercial Voice License
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Script & Voice Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <FileText size={14} className="text-red-400" /> Speech Text & Script Input
                  </h3>
                  <span className="text-[11px] text-gray-400 font-mono">{text.length} Characters • ~{Math.ceil(text.split(/\s+/).length / 2.5)}s Audio</span>
                </div>

                <textarea
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Type or paste the speech text you want ElevenLabs to synthesize..."
                  className="w-full h-36 bg-gray-800 border border-gray-700 rounded-xl text-white text-xs p-3 focus:outline-none focus:border-red-500 resize-none custom-scrollbar placeholder-gray-500"
                />

                {/* Model Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-gray-800 text-xs">
                  {[
                    { id: 'eleven_multilingual_v2', name: 'Multilingual v2', badge: 'High Quality' },
                    { id: 'eleven_turbo_v2_5', name: 'Turbo v2.5', badge: 'Ultra-Fast' },
                    { id: 'eleven_flash_v2', name: 'Flash v2', badge: 'Low Latency' }
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => setModel(m.id as any)}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        model === m.id 
                          ? 'bg-red-500/10 border-red-500 text-red-300 font-semibold' 
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <div className="font-bold text-xs">{m.name}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{m.badge}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice Sliders */}
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sliders size={14} className="text-red-400" /> Voice Stability & Modulation Parameters
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Stability: {(stability * 100).toFixed(0)}%</span>
                      <span className="text-[10px] text-gray-500">{stability > 0.6 ? 'More Consistent' : 'More Expressive'}</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.05"
                      value={stability}
                      onChange={e => setStability(parseFloat(e.target.value))}
                      className="w-full accent-red-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Clarity / Similarity Boost: {(clarity * 100).toFixed(0)}%</span>
                      <span className="text-[10px] text-gray-500">Acoustic Match</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.05"
                      value={clarity}
                      onChange={e => setClarity(parseFloat(e.target.value))}
                      className="w-full accent-red-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Style Exaggeration: {(styleExaggeration * 100).toFixed(0)}%</span>
                      <span className="text-[10px] text-gray-500">Emotion Punch</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={styleExaggeration}
                      onChange={e => setStyleExaggeration(parseFloat(e.target.value))}
                      className="w-full accent-red-500"
                    />
                  </div>

                  <div className="flex items-center justify-between bg-gray-800/60 p-2.5 rounded-xl border border-gray-700">
                    <span className="text-gray-300 text-xs">Speaker Boost</span>
                    <button
                      onClick={() => setSpeakerBoost(!speakerBoost)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                        speakerBoost ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-400'
                      }`}
                    >
                      {speakerBoost ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Voice Library Browser */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <User size={14} className="text-red-400" /> Voice Library ({ELEVEN_VOICES.length} Voices)
                  </h3>
                  <span className="text-[10px] text-gray-500">Instant Preview</span>
                </div>

                {/* Voice List */}
                <div className="space-y-2 max-h-[360px] overflow-y-auto custom-scrollbar pr-1">
                  {ELEVEN_VOICES.map(voice => {
                    const isSelected = selectedVoice.id === voice.id;
                    return (
                      <div
                        key={voice.id}
                        onClick={() => setSelectedVoice(voice)}
                        className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                          isSelected 
                            ? 'bg-red-500/10 border-red-500 shadow-md ring-1 ring-red-500' 
                            : 'bg-gray-800/80 hover:bg-gray-800 border-gray-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePreview(voice.previewUrl);
                            }}
                            className="w-8 h-8 rounded-full bg-gray-700 hover:bg-red-600 flex items-center justify-center text-white shrink-0 transition"
                          >
                            <Play size={12} />
                          </button>
                          <div>
                            <div className="text-xs font-bold text-white line-clamp-1">{voice.name}</div>
                            <p className="text-[10px] text-gray-400 line-clamp-1 mt-0.5">{voice.description}</p>
                          </div>
                        </div>

                        <span className="text-[10px] uppercase font-bold bg-gray-900 text-red-400 px-2 py-0.5 rounded border border-gray-700 shrink-0">
                          {voice.category}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Generate Speech Action */}
                <button
                  onClick={() => handleGenerate(JSON.stringify({
                    text,
                    voiceId: selectedVoice.id,
                    voiceName: selectedVoice.name,
                    model,
                    stability,
                    clarity,
                    styleExaggeration,
                    speakerBoost
                  }))}
                  disabled={loading || !text.trim()}
                  className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 transition disabled:opacity-50"
                >
                  <Sparkles size={16} /> {loading ? 'Synthesizing ElevenLabs Voice...' : 'Generate Neural Voice Speech'}
                </button>
              </div>
            </div>
          </div>

          <audio ref={audioRef} className="hidden" />
        </div>
      )}
    </StudioBase>
  );
};

export default ElevenLabsStudio;
