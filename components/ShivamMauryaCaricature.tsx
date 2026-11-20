import React, { useState, useRef } from 'react';
import { blobToBase64 } from '../utils/fileUtils';
import { geminiService } from '../services/geminiService';
import { ImageAspectRatio } from '../types';
import { Sparkles, Upload, Download, RefreshCw, Trash2 } from 'lucide-react';

interface ShivamMauryaCaricatureProps {
  onGenerate?: (prompt: string, imageBase64?: string) => void;
}

const PRESET_TOPICS = [
  'As a visionary creator coding the next generation AI metaverse',
  'Playing a sitar under starry twilight with glowing ethereal lighting',
  'Superhero in golden armor defending a cyberpunk neon metropolis',
  'Holding a glowing paintbrush turning ideas into vivid digital reality',
];

const ShivamMauryaCaricature: React.FC<ShivamMauryaCaricatureProps> = ({ onGenerate }) => {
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
    const finalTheme = prompt.trim() || 'creating a digital painting masterpiece';
    const shivamPrompt = uploadedImage
      ? `Create a masterpiece digital art caricature of the person in the provided image in the signature Shivam Maurya Art style. Style: Expressive digital painting, rich painterly textures, visible impasto brushstrokes, dramatic cinematic rim lighting, soulful expressive eyes, and a thoughtful atmospheric aesthetic. Action/Scene: ${finalTheme}.`
      : `Create a masterpiece digital art caricature of a creative visionary named Shivam Maurya in the signature Shivam Maurya Art style. Style: Expressive digital painting with visible brushstrokes, deep vibrant colors, cinematic lighting, and artistic flair. In this art piece, Shivam is ${finalTheme}.`;

    if (onGenerate) {
      onGenerate(shivamPrompt, uploadedImage || undefined);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      let result = '';
      if (uploadedImage) {
        result = await geminiService.editImage(shivamPrompt, uploadedImage);
      } else {
        result = await geminiService.generateImage(shivamPrompt, ImageAspectRatio.ONE_TO_ONE);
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Painterly Fine-Art Caricature
          </div>
          <h1 className="text-2xl font-black text-white">Shivam Maurya Art Caricature</h1>
          <p className="text-xs text-slate-400">
            Create expressive fine-art digital painting caricatures with rich brushwork & cinematic lighting.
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
                className="w-full py-4 border-2 border-dashed border-slate-700 hover:border-purple-500/60 rounded-xl text-xs text-slate-400 flex items-center justify-center gap-2 hover:bg-slate-900/50 transition-all"
              >
                <Upload className="w-4 h-4 text-purple-400" />
                <span>Upload face to transform into Shivam Maurya fine art</span>
              </button>
            )}
          </div>

          <div>
            <label htmlFor="shivam-prompt" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Theme / Creative Narrative / Pose
            </label>
            <textarea
              id="shivam-prompt"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="e.g., 'As a superhero coding in the clouds', 'Playing sitar in deep meditation'"
              rows={3}
              className="w-full p-3 bg-slate-900 text-slate-100 border border-slate-800 rounded-xl text-xs resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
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
            className="w-full py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-purple-900/30"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Rendering Fine Art...' : 'Generate Shivam Maurya Art Caricature'}
          </button>
        </form>

        {/* Output Area */}
        {generatedImage && (
          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase">Generated Fine-Art Result</h3>
            <div className="aspect-square max-h-96 mx-auto rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center">
              <img src={generatedImage} alt="Shivam Maurya Art" className="w-full h-full object-contain" />
            </div>
            <div className="flex justify-end gap-2">
              <a
                href={generatedImage}
                download="shivam-maurya-caricature.png"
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

export default ShivamMauryaCaricature;
