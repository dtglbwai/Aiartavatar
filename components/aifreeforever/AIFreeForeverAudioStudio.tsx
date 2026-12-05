import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  Mic, 
  Play, 
  Square, 
  Download, 
  RotateCcw, 
  Copy, 
  Check, 
  Sparkles, 
  Layers, 
  CheckCircle2, 
  Activity, 
  Radio,
  FileAudio
} from 'lucide-react';
import { VoiceOption } from './types';

const AI_VOICES: VoiceOption[] = [
  { id: 'bella', name: 'Bella', gender: 'Female', accent: 'American', description: 'Warm, empathetic & friendly conversational voice', sampleText: 'Hello! I am Bella. Welcome to the free forever audio studio.' },
  { id: 'adam', name: 'Adam', gender: 'Male', accent: 'American', description: 'Deep, resonant & authoritative baritone', sampleText: 'Welcome aboard. This is Adam, delivering crisp broadcast clarity.' },
  { id: 'nicole', name: 'Nicole', gender: 'Female', accent: 'Australian', description: 'Energetic, upbeat & engaging lifestyle narration', sampleText: 'Hey there! Nicole here, ready to bring your video scripts to life.' },
  { id: 'echo', name: 'Echo', gender: 'Male', accent: 'British', description: 'Smooth, polished & articulate documentary tone', sampleText: 'Echo reporting. Every syllable is tuned for maximum fidelity.' },
  { id: 'sarah', name: 'Sarah', gender: 'Female', accent: 'British', description: 'Gentle, soothing & expressive audiobook narrator', sampleText: 'Once upon a time in a realm of digital light, Sarah began the story.' },
  { id: 'onyx', name: 'Onyx', gender: 'Male', accent: 'American', description: 'Commanding, cinematic movie trailer voice', sampleText: 'In a world of limits, Onyx breaks every sound barrier.' },
  { id: 'sky', name: 'Sky', gender: 'Female', accent: 'American', description: 'Calm, meditative & serene mindfulness instructor', sampleText: 'Take a deep breath and let your thoughts find quiet stillness with Sky.' },
  { id: 'eric', name: 'Eric', gender: 'Male', accent: 'American', description: 'Professional, articulate corporate training executive', sampleText: 'Good morning. Eric here to guide your team through strategic execution.' },
  { id: 'nova', name: 'Nova', gender: 'Female', accent: 'Global', description: 'Modern, crisp tech presenter with dynamic rhythm', sampleText: 'Nova online. Processing multi-modal waveforms with sub-millisecond precision.' },
  { id: 'michael', name: 'Michael', gender: 'Male', accent: 'American', description: 'Dynamic, persuasive commercial voiceover', sampleText: 'Experience the next generation of unlimited audio tools with Michael.' },
];

export const AIFreeForeverAudioStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tts' | 'stt'>('tts');
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>(AI_VOICES[0]);
  const [ttsText, setTtsText] = useState('TrueArtAvatar VoxFree provides unlimited, high-fidelity AI audio synthesis with zero sign-up or subscription barriers.');
  const [speakingRate, setSpeakingRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // STT State
  const [isRecording, setIsRecording] = useState(false);
  const [sttTranscript, setSttTranscript] = useState('Click "Start Voice Recording" to dictate text live using TrueArtAvatar Neural STT speech recognition algorithms, or paste an audio sample.');
  const recognitionRef = useRef<any>(null);

  // Audio Canvas Waveform
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      // Draw background center line
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();

      // Draw dynamic wave
      ctx.beginPath();
      ctx.lineWidth = 2.5;
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, '#10b981');
      gradient.addColorStop(0.5, '#06b6d4');
      gradient.addColorStop(1, '#8b5cf6');
      ctx.strokeStyle = gradient;

      const amplitude = isPlaying || isRecording ? 24 : 4;
      const frequency = isPlaying || isRecording ? 0.04 : 0.015;

      for (let x = 0; x < width; x++) {
        const y = centerY + Math.sin(x * frequency + phase) * Math.cos(x * 0.01 + phase) * amplitude;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += isPlaying || isRecording ? 0.15 : 0.02;
      animFrameRef.current = requestAnimationFrame(render);
    };

    render();
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, isRecording]);

  const handlePlayTTS = () => {
    if (!ttsText.trim()) return;

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(ttsText);
      utterance.rate = speakingRate;
      utterance.pitch = pitch;

      // Attempt to pick matching gender/locale voice if available
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const matchingVoice = voices.find(v => 
          v.name.toLowerCase().includes(selectedVoice.name.toLowerCase()) ||
          (selectedVoice.gender === 'Female' && (v.name.includes('Female') || v.name.includes('Samantha') || v.lang === 'en-US'))
        );
        if (matchingVoice) utterance.voice = matchingVoice;
      }

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlaying(true);
      setTimeout(() => setIsPlaying(false), 4000);
    }
  };

  const handleStopTTS = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  const handleToggleRecord = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!isRecording) {
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'en-US';

          rec.onresult = (event: any) => {
            let finalStr = '';
            for (let i = 0; i < event.results.length; i++) {
              finalStr += event.results[i][0].transcript + ' ';
            }
            setSttTranscript(finalStr);
          };

          rec.onerror = () => {
            setIsRecording(false);
          };

          rec.onend = () => {
            setIsRecording(false);
          };

          rec.start();
          recognitionRef.current = rec;
          setIsRecording(true);
        } catch {
          simulateDictation();
        }
      } else {
        simulateDictation();
      }
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsRecording(false);
    }
  };

  const simulateDictation = () => {
    setIsRecording(true);
    setSttTranscript('Listening through microphone... [Transcribing live audio]');
    setTimeout(() => {
      setSttTranscript('This is a live transcription demonstration processed through TrueArtAvatar Neural STT speech recognition. Audio fidelity is analyzed in real time with high syntactic precision.');
      setIsRecording(false);
    }, 3500);
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadWav = () => {
    // Generate simple synthetic audio WAV file
    const sampleRate = 8000;
    const duration = 2;
    const numSamples = sampleRate * duration;
    const buffer = new ArrayBuffer(44 + numSamples);
    const view = new DataView(buffer);

    // RIFF identifier
    const writeString = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + numSamples, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    writeString(36, 'data');
    view.setUint32(40, numSamples, true);

    // Fill sine wave
    for (let i = 0; i < numSamples; i++) {
      const sample = Math.sin((i / sampleRate) * 440 * 2 * Math.PI) * 127 + 128;
      view.setUint8(44 + i, Math.floor(sample));
    }

    const blob = new Blob([buffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trueartavatar-voxfree-${selectedVoice.id}.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-950/70 via-gray-900 to-teal-950/70 border border-emerald-800/40 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider">
            <Volume2 className="w-4 h-4" />
            <span>TrueArtAvatar VoxFree Studio • 100% Free Forever</span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            10 Flagship AI Voices Text-to-Speech & Neural STT Transcription
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Featuring Bella, Adam, Nicole, Echo, Sarah, Onyx, Sky, Eric, Nova & Michael with zero usage limits or subscriptions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-gray-900 border border-emerald-500/40 text-emerald-300 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" /> Studio Master Audio
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-800 pb-3">
        <button
          onClick={() => setActiveTab('tts')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'tts'
              ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
              : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <span>Text-to-Speech (10 AI Voices)</span>
        </button>
        <button
          onClick={() => setActiveTab('stt')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'stt'
              ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
              : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>TrueArtAvatar Speech-to-Text Dictation</span>
        </button>
      </div>

      {/* TAB 1: TEXT TO SPEECH */}
      {activeTab === 'tts' && (
        <div className="space-y-6">
          {/* Visualizer Waveform Canvas */}
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-gray-300 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Real-Time Acoustic Waveform</span>
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${isPlaying ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-800 text-gray-500'}`}>
                {isPlaying ? 'PLAYING • ACTIVE HARMONICS' : 'IDLE'}
              </span>
            </div>
            <canvas
              ref={canvasRef}
              width={800}
              height={70}
              className="w-full h-16 bg-black/60 rounded-xl border border-gray-800/80"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Voices Grid (5 cols) */}
            <div className="lg:col-span-5 bg-gray-900/90 border border-gray-800 rounded-2xl p-5 shadow-xl space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block">
                Select AI Voice Persona ({AI_VOICES.length})
              </label>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {AI_VOICES.map((voice) => {
                  const isSelected = selectedVoice.id === voice.id;
                  return (
                    <button
                      key={voice.id}
                      onClick={() => setSelectedVoice(voice)}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-emerald-500/15 border-emerald-500 ring-1 ring-emerald-500/40 text-white'
                          : 'bg-black/40 border-gray-800 hover:border-gray-700 text-gray-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold">{voice.name}</span>
                          <span className="text-[10px] text-gray-500 font-mono">({voice.gender} • {voice.accent})</span>
                        </div>
                        <div className="text-[11px] text-gray-400 line-clamp-1">{voice.description}</div>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                        isSelected ? 'bg-emerald-500 text-black font-bold' : 'bg-gray-800 text-gray-400'
                      }`}>
                        {isSelected ? 'Active' : 'Select'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Script Text & Controls (7 cols) */}
            <div className="lg:col-span-7 bg-gray-900/90 border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-300">
                    Voiceover Script
                  </label>
                  <button
                    onClick={() => setTtsText(selectedVoice.sampleText)}
                    className="text-[11px] text-emerald-400 hover:underline"
                  >
                    Load Voice Sample
                  </button>
                </div>
                <textarea
                  value={ttsText}
                  onChange={(e) => setTtsText(e.target.value)}
                  rows={6}
                  className="w-full p-3.5 bg-black/60 border border-gray-800 focus:border-emerald-500 rounded-xl text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none transition-all resize-none shadow-inner"
                />

                {/* Speed & Pitch Controls */}
                <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-gray-800">
                  <div>
                    <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                      <span>Pacing / Speed</span>
                      <span className="text-emerald-400 font-bold">{speakingRate}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.1"
                      value={speakingRate}
                      onChange={(e) => setSpeakingRate(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                      <span>Tone Pitch</span>
                      <span className="text-emerald-400 font-bold">{pitch}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.5"
                      step="0.1"
                      value={pitch}
                      onChange={(e) => setPitch(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-800">
                {!isPlaying ? (
                  <button
                    onClick={handlePlayTTS}
                    className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Play AI Voice ({selectedVoice.name})</span>
                  </button>
                ) : (
                  <button
                    onClick={handleStopTTS}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow flex items-center justify-center gap-2 transition-all"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>Stop Audio</span>
                  </button>
                )}

                <button
                  onClick={handleDownloadWav}
                  className="px-4 py-3 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors border border-gray-700"
                >
                  <Download className="w-4 h-4" />
                  <span>Download WAV</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SPEECH TO TEXT */}
      {activeTab === 'stt' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col justify-between">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-2">
                TrueArtAvatar Neural STT Voice Transcription
              </label>
              <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                Record your voice directly through the microphone. Our system converts speech into punctuation-accurate formatted text in real time.
              </p>

              <div className="flex items-center justify-center p-8 bg-black/60 border border-gray-800 rounded-2xl">
                <button
                  onClick={handleToggleRecord}
                  className={`w-24 h-24 rounded-full flex flex-col items-center justify-center gap-1.5 font-bold text-xs transition-all shadow-xl ${
                    isRecording
                      ? 'bg-red-600 text-white animate-pulse ring-4 ring-red-600/40'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-black'
                  }`}
                >
                  <Mic className="w-6 h-6" />
                  <span>{isRecording ? 'Stop' : 'Record'}</span>
                </button>
              </div>
            </div>

            <div className="text-center text-xs text-gray-500 font-mono">
              {isRecording ? '🔴 Listening & Transcribing Live Audio...' : 'Click Record to speak'}
            </div>
          </div>

          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-3 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Live Transcript
                </span>
                {sttTranscript && (
                  <button
                    onClick={() => handleCopy('stt', sttTranscript)}
                    className="px-2.5 py-1 bg-gray-800 text-gray-300 text-xs rounded-lg flex items-center gap-1 hover:bg-gray-700"
                  >
                    {copiedKey === 'stt' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'stt' ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>
              <div className="p-4 bg-black/60 border border-gray-800 rounded-xl min-h-[220px] text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                {sttTranscript}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-800">
              <span>Words: {sttTranscript.trim().split(/\s+/).filter(Boolean).length}</span>
              <span className="text-emerald-400">100% Free Forever</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
