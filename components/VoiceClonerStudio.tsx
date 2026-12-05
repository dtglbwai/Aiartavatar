import React, { useState, useEffect } from 'react';
import { Mic, Sparkles, RefreshCw, Check, Volume2, Upload, Play, Download, AlertCircle } from 'lucide-react';
import { blobToBase64 } from '../utils/fileUtils';
import { pcmBase64ToWavBlobUrl } from '../utils/musicAudioEngine';

const VOICE_PERSONAS = [
  'Zephyr',
  'Puck',
  'Charon',
  'Kore',
  'Fenrir',
];

export const VoiceClonerStudio: React.FC = () => {
  const [voiceName, setVoiceName] = useState('Studio Brand Voice');
  const [selectedVoiceModel, setSelectedVoiceModel] = useState('Zephyr');
  const [sampleFile, setSampleFile] = useState<File | null>(null);
  const [testText, setTestText] = useState(
    'Welcome back to TrueArtAvatar Studio! Today we are unveiling our live multi-track AI composition and vocal production pipeline.'
  );
  const [isCloning, setIsCloning] = useState(false);
  const [cloned, setCloned] = useState(false);
  const [voiceProfile, setVoiceProfile] = useState('');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleCloneVoice = async () => {
    setErrorMsg(null);
    setIsCloning(true);
    setCloned(false);
    try {
      let profile = `Voice Profile "${voiceName}" mapped to neural persona "${selectedVoiceModel}".`;
      if (sampleFile) {
        const audioBase64 = await blobToBase64(sampleFile);
        const res = await fetch('/api/gemini/generate-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: `Analyze this speaker audio sample for pitch register, cadence, warmth, and vocal timbre, and summarize a voice cloning profile for "${voiceName}" in 3 concise sentences.`,
            imageBase64: audioBase64,
            model: 'gemini-4-hydrogen',
          }),
        });
        const data = await res.json();
        if (!res.ok || data?.error) {
          throw new Error(data?.error || 'Acoustic vocal analysis failed.');
        }
        if (data?.text) {
          profile = data.text;
        }
      }
      setVoiceProfile(profile);
      setCloned(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to analyze reference audio.');
    } finally {
      setIsCloning(false);
    }
  };

  const handleSynthesize = async () => {
    setErrorMsg(null);
    setIsSynthesizing(true);
    try {
      const res = await fetch('/api/gemini/generate-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: testText,
          voiceName: selectedVoiceModel,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.audioBase64) {
        throw new Error(data?.error || 'Speech synthesis returned empty audio.');
      }
      const url = pcmBase64ToWavBlobUrl(data.audioBase64, 24000);
      setAudioUrl(url);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Speech synthesis failed.');
    } finally {
      setIsSynthesizing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#070810] text-slate-100 p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        <header className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center">
            <Mic className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white">TrueArtAvatar VoiceClone & TTS Studio</h1>
            <p className="text-xs text-slate-400">
              Analyze reference speaker audio with TrueArtAvatar multimodal acoustic profiling and synthesize real speech via TrueArtAvatar Neural Audio.
            </p>
          </div>
        </header>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Mic className="w-4 h-4 text-pink-400" /> Audio Sample & Voice Persona
            </h3>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Voice Persona Label:</label>
              <input
                type="text"
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Base Neural Timbre:</label>
              <select
                value={selectedVoiceModel}
                onChange={(e) => setSelectedVoiceModel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
              >
                {VOICE_PERSONAS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Upload Reference Audio (Optional MP3/WAV):</label>
              <label className="block border-2 border-dashed border-slate-800 hover:border-pink-500/80 rounded-xl p-5 text-center cursor-pointer transition-colors bg-slate-950">
                <Upload className="w-7 h-7 mx-auto text-slate-500 mb-2" />
                <p className="text-xs text-slate-300 font-bold">
                  {sampleFile ? `Attached: ${sampleFile.name}` : 'Click to select audio sample'}
                </p>
                <span className="text-[10px] text-slate-500">Supports MP3, WAV, WebM, M4A</span>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => setSampleFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <button
              onClick={handleCloneVoice}
              disabled={isCloning}
              className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
            >
              {isCloning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{isCloning ? 'Analyzing Vocal Formants...' : 'Build Voice Profile'}</span>
            </button>
          </div>

          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-purple-400" /> Speech Synthesis & Output
            </h3>

            {cloned && voiceProfile && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-emerald-200 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Profile Active: {voiceName}</span>
                </div>
                <p className="text-[11px] text-slate-300">{voiceProfile}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Text-to-Speech Script:</label>
              <textarea
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <button
              onClick={handleSynthesize}
              disabled={isSynthesizing || !testText.trim()}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
            >
              {isSynthesizing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              <span>{isSynthesizing ? 'Synthesizing Audio...' : 'Synthesize Speech Audio'}</span>
            </button>

            {audioUrl && (
              <div className="space-y-2 pt-2">
                <audio src={audioUrl} controls className="w-full h-9" />
                <a
                  href={audioUrl}
                  download={`${voiceName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_tts.wav`}
                  className="text-xs text-purple-300 hover:underline inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download Speech WAV
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceClonerStudio;
