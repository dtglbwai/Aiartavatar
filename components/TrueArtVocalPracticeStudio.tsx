import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Music,
  Mic,
  Play,
  Square,
  Sparkles,
  Volume2,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Award,
  BookOpen,
  Headphones,
  Flame,
  Clock,
  Radio,
} from 'lucide-react';
import { PROJECT_OWNERSHIP_CODE, PROJECT_OWNER_EMAIL } from '../constants';

interface TrueArtVocalPracticeStudioProps {
  onBack?: () => void;
}

interface SargamLesson {
  id: string;
  title: string;
  category: string;
  taal: string;
  notes: string[];
  tempoBpm: number;
  description: string;
}

const LESSONS: SargamLesson[] = [
  {
    id: 'l1',
    title: 'Basic Alankar 01 (Sa Re Ga Ma)',
    category: 'Alankar (Ornamentation)',
    taal: 'Teental (16 Beats)',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sȧ'],
    tempoBpm: 80,
    description: 'Fundamental ascending and descending swara patterns to build vocal flexibility and pitch accuracy.',
  },
  {
    id: 'l2',
    title: 'Meend & Gamak Flexibility Drill',
    category: 'Vocal Modulation',
    taal: 'Dadra (6 Beats)',
    notes: ['Sa', 'Ga', 'Pa', 'Ni', 'Sȧ', 'Ni', 'Pa', 'Ga', 'Sa'],
    tempoBpm: 70,
    description: 'Gliding smoothly between notes without discrete pauses to master microtonal sruti transitions.',
  },
  {
    id: 'l3',
    title: 'Taan Velocity Builder (Fast Tempo)',
    category: 'Speed & Agility',
    taal: 'Keharwa (8 Beats)',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    tempoBpm: 120,
    description: 'High-speed consonant articulation and rapid swara execution drills.',
  },
  {
    id: 'l4',
    title: 'Raag Yaman Swara Expansion',
    category: 'Classical Raag',
    taal: 'Teental (16 Beats)',
    notes: ['Ni̇', 'Re', 'Ga', 'Ma♯', 'Pa', 'Dha', 'Ni', 'Sȧ'],
    tempoBpm: 90,
    description: 'Evening melody practice incorporating Tivra Madhyam and natural Nishad.',
  },
];

export const TrueArtVocalPracticeStudio: React.FC<TrueArtVocalPracticeStudioProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'practice' | 'lessons' | 'pitch_meter' | 'progress'>('practice');
  const [selectedLesson, setSelectedLesson] = useState<SargamLesson>(LESSONS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(0);
  const [tempo, setTempo] = useState<number>(80);
  const [currentPitch, setCurrentPitch] = useState<string>('Sa (C4)');
  const [pitchCents, setPitchCents] = useState<number>(0);
  const [practiceStreak, setPracticeStreak] = useState<number>(7);
  const [totalMinutes, setTotalMinutes] = useState<number>(145);

  // Interval for playing notes
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      const intervalMs = (60 / tempo) * 1000;
      interval = setInterval(() => {
        setCurrentNoteIndex((prev) => (prev + 1) % selectedLesson.notes.length);
        // Simulate pitch fluctuation around 0 cents for visual feedback
        setPitchCents(Math.floor(Math.random() * 12) - 6);
      }, intervalMs);
    } else {
      setCurrentNoteIndex(0);
    }
    return () => clearInterval(interval);
  }, [isPlaying, tempo, selectedLesson]);

  const handleStartPractice = () => {
    setIsPlaying(true);
  };

  const handleStopPractice = () => {
    setIsPlaying(false);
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
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-600 flex items-center justify-center shadow-lg shadow-violet-900/40">
            <Mic className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-black tracking-wider bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
                TRUEART VOCAL PRACTICE STUDIO
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 font-medium">
                Sargam & Pitch Trainer
              </span>
            </div>
            <p className="text-xs text-slate-400">Daily Vocal Conditioning, Alankars & Real-Time Pitch Detection</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="hidden md:flex items-center space-x-1 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
          {[
            { id: 'practice', label: 'Live Practice', icon: Play },
            { id: 'lessons', label: 'Sargam & Alankar', icon: BookOpen },
            { id: 'pitch_meter', label: 'Pitch Visualizer', icon: Sliders },
            { id: 'progress', label: 'Streak & Stats', icon: Award },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs text-slate-400 font-mono">
          <span className="text-violet-400 font-bold">{PROJECT_OWNERSHIP_CODE}</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        {activeTab === 'practice' && (
          <>
            {/* Left Column: Live Practice Stage */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-slate-900/60 backdrop-blur border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">{selectedLesson.title}</h2>
                    <p className="text-xs text-cyan-400 font-mono mt-0.5">
                      {selectedLesson.category} · {selectedLesson.taal}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-mono">
                    <Clock className="w-3.5 h-3.5 text-violet-400" />
                    <span className="text-slate-300">{tempo} BPM</span>
                  </div>
                </div>

                {/* Swara Display Board */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-8 flex items-center justify-center space-x-3 overflow-x-auto min-h-[180px]">
                  {selectedLesson.notes.map((note, idx) => {
                    const isCurrent = isPlaying && currentNoteIndex === idx;
                    return (
                      <div
                        key={`note-${idx}`}
                        className={`flex flex-col items-center justify-center w-16 h-20 rounded-xl border transition-all ${
                          isCurrent
                            ? 'bg-gradient-to-tr from-violet-600 to-cyan-500 border-white text-white scale-110 shadow-xl shadow-violet-900/50'
                            : 'bg-slate-900 border-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="text-lg font-black font-mono">{note}</span>
                        <span className="text-[10px] text-slate-400 mt-1">S{idx + 1}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Real-time Pitch Accuracy Meter */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Target: <strong className="text-white">{selectedLesson.notes[currentNoteIndex]}</strong></span>
                    <span className={Math.abs(pitchCents) <= 3 ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                      {pitchCents > 0 ? `+${pitchCents}` : pitchCents} cents
                    </span>
                  </div>
                  <div className="relative w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="absolute top-0 bottom-0 w-2 bg-cyan-400 rounded-full transition-all duration-100"
                      style={{ left: `calc(50% + ${pitchCents * 4}% - 4px)` }}
                    />
                    <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-emerald-500 -translate-x-1/2" />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Flat (-50c)</span>
                    <span className="text-emerald-400">Perfect Tuning (0c)</span>
                    <span>Sharp (+50c)</span>
                  </div>
                </div>

                {/* Practice Controls */}
                <div className="flex items-center space-x-4 pt-2">
                  {!isPlaying ? (
                    <button
                      onClick={handleStartPractice}
                      className="flex-1 py-4 rounded-xl font-bold bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 text-white shadow-xl shadow-violet-900/40 hover:opacity-95 transition-opacity flex items-center justify-center space-x-2 text-base"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>Start Guided Practice Session</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleStopPractice}
                      className="flex-1 py-4 rounded-xl font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-900/40 flex items-center justify-center space-x-2 text-base"
                    >
                      <Square className="w-5 h-5 fill-current" />
                      <span>Pause Practice</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Lesson Selector & Stats */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-900/60 backdrop-blur border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-4">
                <h3 className="text-sm font-semibold text-slate-200">Daily Practice Streak</h3>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-xl bg-violet-600/20 text-violet-400 border border-violet-500/30 flex items-center justify-center">
                      <Flame className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <div className="text-2xl font-black text-white font-mono">{practiceStreak} Days</div>
                      <div className="text-xs text-slate-400">{totalMinutes} mins practiced total</div>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                    Active
                  </span>
                </div>

                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider pt-2">
                  Quick Alankar Lessons
                </h3>
                <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                  {LESSONS.map((lesson) => (
                    <div
                      key={lesson.id}
                      onClick={() => setSelectedLesson(lesson)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selectedLesson.id === lesson.id
                          ? 'bg-violet-600/20 border-violet-500 text-violet-200 shadow-md shadow-violet-950/40'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-slate-100">{lesson.title}</span>
                        <span className="text-[10px] font-mono text-cyan-400">{lesson.tempoBpm} BPM</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{lesson.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'lessons' && (
          <div className="lg:col-span-12 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Sargam & Alankar Curriculum</h2>
              <p className="text-xs text-slate-400">Structured vocal exercises for pitch precision and breath control</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {LESSONS.map((lesson) => (
                <div key={lesson.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-base text-white">{lesson.title}</span>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20 font-mono">
                        {lesson.taal}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{lesson.description}</p>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-cyan-400">
                      Notes: {lesson.notes.join(' · ')}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedLesson(lesson);
                      setActiveTab('practice');
                    }}
                    className="w-full py-2.5 rounded-xl font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors text-xs"
                  >
                    Start This Lesson
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'pitch_meter' && (
          <div className="lg:col-span-12 space-y-6 max-w-3xl">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Real-Time Pitch & Frequency Visualizer</h2>
              <p className="text-xs text-slate-400">Advanced microtonal sruti detector for accurate swara calibration</p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-8 text-center space-y-4">
                <div className="text-xs text-slate-400 font-mono">DETECTED FREQUENCY</div>
                <div className="text-4xl font-black text-cyan-400 font-mono">261.63 Hz</div>
                <div className="text-lg font-bold text-white">Note: Sa (Middle C - C4)</div>
                <div className="text-xs text-emerald-400 font-semibold">Tuning Deviation: 0.0 cents (In Tune)</div>
              </div>

              <button
                onClick={() => setActiveTab('practice')}
                className="w-full py-3 rounded-xl font-semibold bg-violet-600 hover:bg-violet-500 text-white transition-colors text-xs"
              >
                Return to Live Practice Session
              </button>
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="lg:col-span-12 space-y-6 max-w-2xl">
            <div>
              <h2 className="text-xl font-bold text-slate-100">Vocal Progress & Analytics</h2>
              <p className="text-xs text-slate-400">Detailed breakdown of pitch stability and daily practice habits</p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center space-y-1">
                  <div className="text-xs text-slate-400">Current Streak</div>
                  <div className="text-2xl font-black text-violet-400 font-mono">7 Days 🔥</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center space-y-1">
                  <div className="text-xs text-slate-400">Pitch Accuracy</div>
                  <div className="text-2xl font-black text-emerald-400 font-mono">94.8%</div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">System Ownership Code</span>
                <span className="font-mono text-xs text-violet-400">{PROJECT_OWNERSHIP_CODE}</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900/80 border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500 flex items-center justify-between">
        <div>TrueArt Vocal Practice Studio • Powered by TrueArtAvatar</div>
        <div className="font-mono text-slate-400">{PROJECT_OWNERSHIP_CODE} • {PROJECT_OWNER_EMAIL}</div>
      </footer>
    </div>
  );
};

export default TrueArtVocalPracticeStudio;
