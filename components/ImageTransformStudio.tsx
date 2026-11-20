import React, { useState, useRef, useEffect } from 'react';
import { Slider, RotateCw, FlipHorizontal, FlipVertical, Crop, Sun, Sliders, Type, Download, ArrowLeft, Check, Sparkles } from 'lucide-react';

interface ImageTransformStudioProps {
  onBack: () => void;
  onApply: (transformedDataUrl: string) => void;
  image: string | null;
}

export const ImageTransformStudio: React.FC<ImageTransformStudioProps> = ({ onBack, onApply, image }) => {
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [blur, setBlur] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<'free' | '1:1' | '16:9' | '4:3'>('free');
  
  // Text Overlay
  const [overlayText, setOverlayText] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const [textSize, setTextSize] = useState(28);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [renderedDataUrl, setRenderedDataUrl] = useState<string | null>(image);

  // Render transformed image on canvas whenever settings change
  useEffect(() => {
    if (!image) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = image;

    img.onload = () => {
      const canvas = canvasRef.current || document.createElement('canvas');
      canvasRef.current = canvas;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Calculate width/height based on rotation
      let width = img.naturalWidth || 800;
      let height = img.naturalHeight || 800;

      // Handle Crop aspect ratio constraints if needed
      if (aspectRatio === '1:1') {
        const minDim = Math.min(width, height);
        width = minDim;
        height = minDim;
      } else if (aspectRatio === '16:9') {
        height = Math.round(width * (9 / 16));
      } else if (aspectRatio === '4:3') {
        height = Math.round(width * (3 / 4));
      }

      const isQuarterRotated = rotation % 180 !== 0;
      canvas.width = isQuarterRotated ? height : width;
      canvas.height = isQuarterRotated ? width : height;

      ctx.save();

      // Clear Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Translate center for rotation & flips
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);

      // Apply CSS-style canvas filters
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`;

      // Draw image
      ctx.drawImage(img, -width / 2, -height / 2, width, height);

      ctx.restore();

      // Draw overlay text if present
      if (overlayText.trim()) {
        ctx.save();
        ctx.font = `bold ${textSize}px sans-serif`;
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 8;
        ctx.fillText(overlayText.trim(), canvas.width / 2, canvas.height - 40);
        ctx.restore();
      }

      setRenderedDataUrl(canvas.toDataURL('image/png'));
    };
  }, [image, brightness, contrast, saturation, blur, rotation, flipX, flipY, aspectRatio, overlayText, textColor, textSize]);

  const handleReset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setBlur(0);
    setRotation(0);
    setFlipX(false);
    setFlipY(false);
    setAspectRatio('free');
    setOverlayText('');
  };

  const handleApplyClick = () => {
    if (renderedDataUrl) {
      onApply(renderedDataUrl);
    }
  };

  return (
    <div className="p-6 text-white h-full overflow-y-auto bg-slate-950 flex flex-col gap-6 custom-scrollbar">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white flex items-center gap-2 text-xs font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Creator
        </button>
        <h1 className="text-xl font-black text-white flex items-center gap-2">
          <Crop className="w-5 h-5 text-blue-400" /> Image Studio: Crop & Modification
        </h1>
        <button
          onClick={handleReset}
          className="text-xs text-rose-400 hover:text-rose-300 font-bold border border-rose-500/30 px-3 py-1.5 rounded-lg bg-rose-500/10 transition-colors"
        >
          Reset All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Interactive View Canvas (7 cols) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-900 border border-slate-800 rounded-3xl p-6 min-h-[420px] shadow-2xl relative">
          {renderedDataUrl ? (
            <div className="relative max-w-full max-h-[480px] overflow-hidden rounded-2xl border border-slate-700 bg-black/80 flex items-center justify-center p-2">
              <img
                src={renderedDataUrl}
                alt="Modified Output"
                className="max-h-[440px] w-auto object-contain transition-all shadow-xl"
              />
            </div>
          ) : (
            <div className="text-slate-500 text-sm font-semibold flex flex-col items-center gap-2">
              <Crop className="w-10 h-10 text-slate-600 animate-pulse" />
              <span>No image available to modify</span>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Controls Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Crop Aspect Ratios & Flips */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <label className="text-xs font-black uppercase text-slate-300 flex items-center gap-2">
              <Crop className="w-4 h-4 text-emerald-400" />
              1. Aspect Ratio Cropper & Flips
            </label>

            <div className="grid grid-cols-4 gap-2">
              {(['free', '1:1', '16:9', '4:3'] as const).map(ratio => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    aspectRatio === ratio
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {ratio.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setRotation(r => (r + 90) % 360)}
                className="flex-1 py-2 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 text-slate-200"
              >
                <RotateCw className="w-3.5 h-3.5" /> Rotate 90°
              </button>
              <button
                onClick={() => setFlipX(f => !f)}
                className={`px-4 py-2 border rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                  flipX ? 'bg-blue-600/20 border-blue-500 text-blue-300' : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <FlipHorizontal className="w-3.5 h-3.5" /> Flip H
              </button>
              <button
                onClick={() => setFlipY(f => !f)}
                className={`px-4 py-2 border rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                  flipY ? 'bg-blue-600/20 border-blue-500 text-blue-300' : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <FlipVertical className="w-3.5 h-3.5" /> Flip V
              </button>
            </div>
          </div>

          {/* Color & Filter Adjustments */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <label className="text-xs font-black uppercase text-slate-300 flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" />
              2. Lighting, Contrast & Color Adjustments
            </label>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Brightness</span>
                  <span className="text-amber-400 font-bold">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={brightness}
                  onChange={e => setBrightness(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Contrast</span>
                  <span className="text-indigo-400 font-bold">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={contrast}
                  onChange={e => setContrast(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Saturation</span>
                  <span className="text-rose-400 font-bold">{saturation}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={saturation}
                  onChange={e => setSaturation(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Blur Filter</span>
                  <span className="text-cyan-400 font-bold">{blur}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={blur}
                  onChange={e => setBlur(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Text Watermark Overlay */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-black uppercase text-slate-300 flex items-center gap-2">
              <Type className="w-4 h-4 text-purple-400" />
              3. Text Overlay & Watermark
            </label>

            <input
              type="text"
              value={overlayText}
              onChange={e => setOverlayText(e.target.value)}
              placeholder="Add watermark or overlay text..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white focus:ring-2 focus:ring-purple-500 outline-none"
            />

            {overlayText && (
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="color"
                  value={textColor}
                  onChange={e => setTextColor(e.target.value)}
                  className="w-8 h-8 rounded-lg bg-transparent border border-slate-700 cursor-pointer"
                />
                <input
                  type="range"
                  min="16"
                  max="60"
                  value={textSize}
                  onChange={e => setTextSize(Number(e.target.value))}
                  className="flex-1 accent-purple-500 cursor-pointer"
                />
                <span className="text-xs text-slate-400">{textSize}px</span>
              </div>
            )}
          </div>

          {/* Apply and Export Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleApplyClick}
              disabled={!renderedDataUrl}
              className="flex-1 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Check className="w-4 h-4" /> Apply Modifications to Project
            </button>

            {renderedDataUrl && (
              <a
                href={renderedDataUrl}
                download="transformed-image.png"
                className="px-4 py-3.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2"
                title="Download directly"
              >
                <Download className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageTransformStudio;
