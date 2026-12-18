import React, { useState } from 'react';
import {
  ArrowLeft,
  Film,
  Sparkles,
  Wand2,
  Clapperboard,
  Video,
  Music,
  Play,
  Layers,
  Sliders,
  CheckCircle2,
  Copy,
  Check,
  Download,
  Flame,
  Radio,
  Share2,
  RefreshCw,
} from 'lucide-react';
import { PROJECT_OWNERSHIP_CODE, PROJECT_OWNER_EMAIL } from '../constants';
import { geminiService } from '../services/geminiService';

interface TrueArtMovieFlowStudioProps {
  onBack?: () => void;
}

const GENRES = [
  'Cinematic Sci-Fi',
  'Epic Fantasy Trailer',
  'Cyberpunk Thriller',
  'Romantic Drama',
  'True Crime Documentary',
  'Animation Short',
  'Commercial Ad Spot',
];

export const TrueArtMovieFlowStudio: React.FC<TrueArtMovieFlowStudioProps> = ({ onBack }) => {
  const [prompt, setPrompt] = useState('');
  const [selectedGenre, setSelectedGenre] = useState(GENRES[0]);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [isGenerating, setIsGenerating] = useState(false);
  const [sceneBreakdown, setSceneBreakdown] = useState<{ scene: number; visual: string; audio: string; camera: string }[]>([
    { scene: 1, visual: 'Establishing wide shot of a neon-drenched futuristic Tokyo alleyway in heavy rain.', audio: 'Low cinematic drone with rain ambience and distant synth pulses.', camera: 'Anamorphic 35mm slow push-in tracking shot.' },
    { scene: 2, visual: 'Close up on protagonist activating an encrypted quantum datapad.', audio: 'Sharp digital beep followed by a rising mechanical tension chord.', camera: 'Macro 50mm shallow depth of field rack focus.' },
    { scene: 3, visual: 'Rapid montage of holo-projections and escaping pursuit drones.', audio: 'High-tempo rhythmic percussion and electronic bass swell.', camera: 'Dynamic FPV drone sweep and rapid whip pans.' },
  ]);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(
    'https://cdn.pixabay.com/video/2020/05/25/40149-425026938_tiny.mp4'
  );
  const [copied, setCopied] = useState(false);

  const handleGenerateMovie = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const result = await geminiService.generateVideo(
        `Cinematic film scene: ${prompt}. Genre: ${selectedGenre}. Professional studio lighting, 8k resolution.`,
        aspectRatio,
        '720p'
      );
      if (result.videoUrl) {
        setGeneratedVideoUrl(result.videoUrl);
      }
    } catch (err) {
      console.error('MovieFlow generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyScript = () => {
    const text = sceneBreakdown.map((s) => `Scene ${s.scene}: Visual: ${s.visual} | Camera: ${s.camera} | Audio: ${s.audio}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-pink-600 to-amber-600 flex items-center justify-center shadow-lg shadow-rose-900/40">
            <Film className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-black tracking-wider bg-gradient-to-r from-rose-400 via-pink-300 to-amber-300 bg-clip-text text-transparent">
                TRUEART CINEMATIC FLOW
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-medium">
                AI Video & Script Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">Autonomous Storyboard, Shot List & Cinematic Video Generation</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs text-slate-400 font-mono">
          <span className="text-rose-400 font-bold">{PROJECT_OWNERSHIP_CODE}</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Story & Prompt Control */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/60 backdrop-blur border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Cinematic Prompt / Plot Outline
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your movie sequence, character arc, or trailer concept in vivid detail..."
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500 transition-colors text-sm resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2.5">
                Cinematic Genre
              </label>
              <div className="grid grid-cols-2 gap-2">
                {GENRES.map((genre) => (
                  <button
                    key={genre}
                    onClick={() => setSelectedGenre(genre)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                      selectedGenre === genre
                        ? 'bg-rose-600/20 border-rose-500 text-rose-200 shadow-md shadow-rose-950/40'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-2">
                {(['16:9', '9:16', '1:1'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`py-2 rounded-lg text-xs font-mono font-bold border transition-all ${
                      aspectRatio === ratio
                        ? 'bg-gradient-to-r from-rose-600 to-pink-600 border-transparent text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerateMovie}
              disabled={isGenerating || !prompt.trim()}
              className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 text-white shadow-xl shadow-rose-900/40 hover:opacity-95 transition-opacity disabled:opacity-50 flex items-center justify-center space-x-2 text-base"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Directing Cinematic Render...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Generate Cinematic Sequence</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Video Preview & Scene Breakdown */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center relative min-h-[380px] overflow-hidden group shadow-2xl">
            {generatedVideoUrl ? (
              <div className="relative w-full h-full flex items-center justify-center">
                <video
                  src={generatedVideoUrl}
                  controls
                  autoPlay
                  loop
                  muted
                  className="max-h-[380px] w-auto rounded-xl shadow-2xl border border-slate-800"
                />
              </div>
            ) : (
              <div className="text-center space-y-3">
                <Clapperboard className="w-16 h-16 text-slate-700 mx-auto" />
                <p className="text-sm text-slate-500">Your generated cinematic video preview will appear here</p>
              </div>
            )}
          </div>

          <div className="bg-slate-900/60 backdrop-blur border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200">AI Shot List & Storyboard Breakdown</h3>
              <button
                onClick={handleCopyScript}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center space-x-1.5 text-xs"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied Script' : 'Copy Script'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {sceneBreakdown.map((s) => (
                <div key={s.scene} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-mono text-rose-400 font-bold">
                    <span>SCENE 0{s.scene}</span>
                    <span className="text-slate-500">{s.camera}</span>
                  </div>
                  <div className="text-slate-200">
                    <strong className="text-slate-400">Visual:</strong> {s.visual}
                  </div>
                  <div className="text-slate-300">
                    <strong className="text-slate-400">Audio/Score:</strong> {s.audio}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-slate-900/80 border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500 flex items-center justify-between">
        <div>TrueArt Cinematic Flow Studio • Powered by TrueArtAvatar</div>
        <div className="font-mono text-slate-400">{PROJECT_OWNERSHIP_CODE} • {PROJECT_OWNER_EMAIL}</div>
      </footer>
    </div>
  );
};

export default TrueArtMovieFlowStudio;
