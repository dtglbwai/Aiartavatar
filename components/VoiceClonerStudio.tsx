import React, { useState } from 'react';
import { Mic, Sparkles, RefreshCw, Check, Volume2, Upload, Play } from 'lucide-react';

export const VoiceClonerStudio: React.FC = () => {
  const [voiceName, setVoiceName] = useState('My Custom Brand Voice');
  const [sampleFile, setSampleFile] = useState<string | null>(null);
  const [testText, setTestText] = useState('Welcome back to our channel! Today we are exploring the latest AI video generation breakthroughs.');
  const [isCloning, setIsCloning] = useState(false);
  const [cloned, setCloned] = useState(false);
  const [isPlayingTest, setIsPlayingTest] = useState(false);

  const handleCloneVoice = () => {
    setIsCloning(true);
    setCloned(false);
    setTimeout(() => {
      setIsCloning(false);
      setCloned(true);
    }, 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#070810] text-slate-100 min-h-screen p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        <header className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center">
            <Mic className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white">Neural Voice Cloner Pro</h1>
            <p className="text-xs text-slate-400">Clone any speaker voice from 30 seconds of clean audio with emotional inflection</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Mic className="w-4 h-4 text-pink-400" /> Audio Sample Ingestion
            </h3>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Voice Persona Name:</label>
              <input
                type="text"
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Upload Reference Audio (30s+ MP3/WAV):</label>
              <div
                onClick={() => setSampleFile('sample_voice_recording.wav')}
                className="border-2 border-dashed border-slate-800 hover:border-pink-500/80 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-950"
              >
                <Upload className="w-8 h-8 mx-auto text-slate-500 mb-2" />
                <p className="text-xs text-slate-300 font-bold">
                  {sampleFile ? `Attached: ${sampleFile}` : 'Click to select or drag & drop audio sample'}
                </p>
                <span className="text-[10px] text-slate-500">Supports MP3, WAV, M4A, FLAC</span>
              </div>
            </div>

            <button
              onClick={handleCloneVoice}
              disabled={isCloning}
              className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
            >
              {isCloning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Train Synthetic Neural Voice Model
            </button>
          </div>

          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-purple-400" /> Speech Test & Output
            </h3>

            {isCloning && (
              <div className="h-48 flex flex-col items-center justify-center text-center space-y-2">
                <RefreshCw className="w-8 h-8 text-pink-400 animate-spin" />
                <p className="text-xs text-slate-300">Analyzing acoustic timbre, pitch range, and vocal formants...</p>
              </div>
            )}

            {!isCloning && cloned && (
              <div className="space-y-4">
                <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> Voice Model Trained Successfully: <strong>{voiceName}</strong>
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-slate-400">Test Text-to-Speech Prompt:</label>
                  <textarea
                    value={testText}
                    onChange={(e) => setTestText(e.target.value)}
                    rows={4}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <button
                  onClick={() => {
                    setIsPlayingTest(true);
                    setTimeout(() => setIsPlayingTest(false), 3000);
                  }}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                >
                  <Play className={`w-4 h-4 ${isPlayingTest ? 'text-pink-400 animate-pulse' : ''}`} />
                  {isPlayingTest ? 'Synthesizing Audio Stream...' : 'Synthesize Speech'}
                </button>
              </div>
            )}

            {!isCloning && !cloned && (
              <div className="h-48 flex flex-col items-center justify-center text-center text-slate-500 text-xs p-4">
                <Mic className="w-8 h-8 mb-2 text-slate-600" />
                Provide a voice sample on the left to extract vocal embeddings.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceClonerStudio;
