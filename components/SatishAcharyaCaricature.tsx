import React, { useState, useRef } from 'react';
import { blobToBase64 } from '../utils/fileUtils';
import { geminiService } from '../services/geminiService';
import { ImageAspectRatio } from '../types';
import { Sparkles, Upload, Download, RefreshCw, Trash2 } from 'lucide-react';

interface SatishAcharyaCaricatureProps {
  onGenerate?: (prompt: string, imageBase64?: string) => void;
}

const PRESET_TOPICS = [
  'Drawing a bold political cartoon on a giant digital canvas',
  'Analyzing breaking news headlines with satirical expression',
  'Standing victorious with a drawing stylus against a city skyline',
  'Cricket world cup victory satirical cartoon with team trophies',
];

const SatishAcharyaCaricature: React.FC<SatishAcharyaCaricatureProps> = ({ onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await blobToBase64(file);
        setUploadedImage(base64);
        setError(null);
      } catch (err) {
        setError('Failed to load image.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalTheme = prompt.trim() || 'drawing a satirical political cartoon';
    const satishPrompt = uploadedImage
      ? `Create a political cartoon-style caricature of the person in the provided photo in the signature style of Satish Acharya. Style: Bold lines, satirical edge, high-contrast ink crosshatching, vibrant primary coloring, punchy editorial cartoon look. Action/Scene: ${finalTheme}.`
      : `Create an expressive, political cartoon-style caricature of the famous Indian cartoonist Satish Acharya. Style: Satish Acharya signature style with bold black lines, satire, high energy. Satish is ${finalTheme}.`;

    if (onGenerate) {
      onGenerate(satishPrompt, uploadedImage || undefined);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      let result = '';
      if (uploadedImage) {
        result = await geminiService.editImage(satishPrompt, uploadedImage);
      } else {
        result = await geminiService.generateImage(satishPrompt, ImageAspectRatio.ONE_TO_ONE);
      }
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || 'Generation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-start p-4 bg-slate-900 overflow-y-auto custom-scrollbar text-slate-100">
      <div className="w-full max-w-3xl bg-slate-950 p-6 rounded-3xl shadow-2xl border border-slate-800 space-y-6">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Satirical Cartoon Engine
          </div>
          <h1 className="text-2xl font-black text-white">Satish Acharya Caricature</h1>
          <p className="text-xs text-slate-400">
            Create bold, hard-hitting satirical cartoon caricatures in the iconic style of Satish Acharya.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-950/80 border border-rose-600/50 rounded-xl text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Reference Photo (Optional)
            </label>
            <input type="file" ref={fileInputRef} accept="image/*" onChange={handleFileUpload} className="hidden" />
            {uploadedImage ? (
              <div className="relative border border-slate-700 bg-slate-900 rounded-xl p-3 flex items-center justify-center max-h-48">
                <img src={uploadedImage} alt="Ref" className="max-h-40 rounded-lg object-contain" />
                <button
                  type="button"
                  onClick={() => setUploadedImage(null)}
                  className="absolute top-2 right-2 p-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-4 border-2 border-dashed border-slate-700 hover:border-rose-500/60 rounded-xl text-xs text-slate-400 flex items-center justify-center gap-2 hover:bg-slate-900/50 transition-all"
              >
                <Upload className="w-4 h-4 text-rose-400" />
                <span>Upload face to transform into Satish Acharya caricature</span>
              </button>
            )}
          </div>

          <div>
            <label htmlFor="satish-prompt" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Cartoon Theme / Situation / Satire Focus
            </label>
            <textarea
              id="satish-prompt"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="e.g., 'Drawing a bold cartoon with a giant brush', 'Commentary on modern tech obsession'"
              rows={3}
              className="w-full p-3 bg-slate-900 text-slate-100 border border-slate-800 rounded-xl text-xs resize-none focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Preset Prompts */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-400">Quick Inspiration Themes:</span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_TOPICS.map((topic, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPrompt(topic)}
                  className="text-[10px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors text-left"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-rose-900/30"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Rendering Caricature...' : 'Generate Satish Acharya Style Caricature'}
          </button>
        </form>

        {/* Output Area */}
        {generatedImage && (
          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase">Generated Result</h3>
            <div className="aspect-square max-h-96 mx-auto rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center">
              <img src={generatedImage} alt="Satish Acharya Caricature" className="w-full h-full object-contain" />
            </div>
            <div className="flex justify-end gap-2">
              <a
                href={generatedImage}
                download="satish-acharya-caricature.png"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Download Caricature
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SatishAcharyaCaricature;
