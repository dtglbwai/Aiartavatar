import React, { useState, useEffect } from 'react';
import {
  Mic,
  Square,
  Play,
  Pause,
  Trash2,
  Share2,
  Sparkles,
  Sliders,
  Volume2
} from 'lucide-react';

export const VoiceMemosApp: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [voiceIsolation, setVoiceIsolation] = useState(true);
  const [recordings, setRecordings] = useState([
    { id: 'vm-1', title: 'Keynote Demo Run-through', duration: '02:45', date: 'Today, 8:30 AM' },
    { id: 'vm-2', title: 'Studio Acoustic Test', duration: '00:52', date: 'Yesterday' }
  ]);

  useEffect(() => {
    let int: any = null;
    if (isRecording) {
      int = setInterval(() => {
        setRecordDuration(d => d + 1);
      }, 1000);
    } else {
      setRecordDuration(0);
    }
    return () => clearInterval(int);
  }, [isRecording]);

  const handleStopRecording = () => {
    if (!isRecording) return;
    const mins = Math.floor(recordDuration / 60).toString().padStart(2, '0');
    const secs = (recordDuration % 60).toString().padStart(2, '0');
    const newMemo = {
      id: `vm-${Date.now()}`,
      title: `Recording #${recordings.length + 1}`,
      duration: `${mins}:${secs}`,
      date: 'Just now'
    };
    setRecordings([newMemo, ...recordings]);
    setIsRecording(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 justify-between overflow-hidden select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <h2 className="text-base font-black text-white">Voice Memos</h2>
        <button
          onClick={() => setVoiceIsolation(v => !v)}
          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 transition ${
            voiceIsolation ? 'bg-amber-400 text-black border-amber-400' : 'bg-slate-900 text-slate-300 border-white/15'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          {voiceIsolation ? 'Neural Isolation ON' : 'Standard Audio'}
        </button>
      </div>

      {/* Waveform Visualization Box */}
      <div className="flex-1 my-3 bg-[#1c1c1e] rounded-3xl p-4 border border-white/10 flex flex-col items-center justify-center relative overflow-hidden">
        {isRecording ? (
          <div className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-1.5 h-20">
              {[12, 34, 56, 78, 92, 45, 68, 84, 98, 42, 60, 80, 50, 30].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${Math.min(70, Math.max(10, (h * (Math.random() + 0.5))))}px` }}
                  className="w-1.5 bg-red-500 rounded-full animate-pulse transition-all duration-150"
                />
              ))}
            </div>
            <div className="text-3xl font-mono font-light text-red-500">
              {Math.floor(recordDuration / 60).toString().padStart(2, '0')}:
              {(recordDuration % 60).toString().padStart(2, '0')}
            </div>
            <p className="text-[10px] text-slate-400">4-Studio Microphones Beamforming</p>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col justify-between">
            <div className="text-xs font-black text-slate-400">ALL RECORDINGS</div>
            <div className="divide-y divide-white/10 overflow-y-auto custom-scrollbar">
              {recordings.map(rec => (
                <div key={rec.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">{rec.title}</div>
                    <div className="text-[10px] text-slate-400">{rec.date}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-300">{rec.duration}</span>
                    <button className="p-1.5 rounded-full bg-white/10 text-white hover:bg-white/20">
                      <Play className="w-3.5 h-3.5 fill-white" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Record Shutter Control */}
      <div className="flex justify-center pb-2">
        {isRecording ? (
          <button
            onClick={handleStopRecording}
            className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center active:scale-95 transition"
          >
            <div className="w-6 h-6 bg-red-600 rounded-md" />
          </button>
        ) : (
          <button
            onClick={() => setIsRecording(true)}
            className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center active:scale-95 transition"
          >
            <div className="w-12 h-12 bg-red-600 rounded-full" />
          </button>
        )}
      </div>
    </div>
  );
};
