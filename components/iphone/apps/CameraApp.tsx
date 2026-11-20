import React, { useState } from 'react';
import {
  Flashlight,
  RefreshCw,
  Sliders,
  Sparkles,
  Zap,
  Check,
  Video,
  Camera as CameraIcon,
  CircleDot
} from 'lucide-react';

interface CameraAppProps {
  onCapture: (url: string) => void;
  recentThumbnail: string;
  onOpenPhotos: () => void;
}

export const CameraApp: React.FC<CameraAppProps> = ({
  onCapture,
  recentThumbnail,
  onOpenPhotos
}) => {
  const [cameraMode, setCameraMode] = useState<'cinematic' | 'video' | 'photo' | 'portrait' | 'spatial' | 'pano'>('photo');
  const [cameraZoom, setCameraZoom] = useState<'.5' | '1x' | '2' | '5'>('1x');
  const [flashMode, setFlashMode] = useState<'off' | 'auto' | 'on'>('auto');
  const [isRecording, setIsRecording] = useState(false);
  const [photographicStyle, setPhotographicStyle] = useState<'standard' | 'rich' | 'vibrant' | 'warm' | 'cool'>('standard');
  const [exposureSlider, setExposureSlider] = useState(0);

  const samplePhotoShots = [
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80'
  ];

  const handleShutter = () => {
    if (cameraMode === 'video' || cameraMode === 'cinematic') {
      setIsRecording(r => !r);
    } else {
      const randomPhoto = samplePhotoShots[Math.floor(Math.random() * samplePhotoShots.length)];
      onCapture(randomPhoto);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between bg-black p-4 select-none overflow-hidden">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between text-white text-xs pt-1 px-2">
        <button
          onClick={() => setFlashMode(f => (f === 'off' ? 'auto' : f === 'auto' ? 'on' : 'off'))}
          className={`p-2 rounded-full border transition ${
            flashMode === 'on' ? 'bg-amber-400 text-black border-amber-400' : 'bg-white/10 text-white border-white/20'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-amber-300">
          <span>4K • 120 FPS</span>
          <span className="text-[8px] bg-white/20 px-1.5 py-0.5 rounded-full text-white">RAW MAX</span>
        </div>

        <button
          onClick={() => {
            const styles: Array<'standard' | 'rich' | 'vibrant' | 'warm' | 'cool'> = ['standard', 'rich', 'vibrant', 'warm', 'cool'];
            const nextIdx = (styles.indexOf(photographicStyle) + 1) % styles.length;
            setPhotographicStyle(styles[nextIdx]);
          }}
          className="px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold capitalize flex items-center gap-1"
        >
          <Sliders className="w-3 h-3 text-amber-300" />
          <span>{photographicStyle}</span>
        </button>
      </div>

      {/* Main Viewfinder Simulation */}
      <div className="relative flex-1 my-2 bg-slate-950 rounded-3xl overflow-hidden border border-white/15 flex items-center justify-center">
        <img
          src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80"
          alt="Camera Viewfinder"
          className={`w-full h-full object-cover transition-all duration-300 ${
            cameraZoom === '.5' ? 'scale-90' : cameraZoom === '2' ? 'scale-125' : cameraZoom === '5' ? 'scale-150' : 'scale-100'
          } ${photographicStyle === 'warm' ? 'sepia-[0.25]' : photographicStyle === 'cool' ? 'hue-rotate-15' : photographicStyle === 'vibrant' ? 'saturate-150' : ''}`}
        />

        {/* Focus Reticle Indicator */}
        <div className="absolute w-20 h-20 border border-amber-300/90 rounded-lg flex items-center justify-center pointer-events-none shadow-lg">
          <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
        </div>

        {/* Video Recording Live Time Banner */}
        {isRecording && (
          <div className="absolute top-4 px-3 py-1 bg-red-600/90 rounded-full text-white text-[11px] font-mono font-bold flex items-center gap-1.5 animate-pulse shadow-xl">
            <span className="w-2 h-2 bg-white rounded-full" />
            <span>00:14 • 4K Dolby Vision</span>
          </div>
        )}

        {/* Zoom Switcher Pod */}
        <div className="absolute bottom-4 bg-black/60 backdrop-blur-md rounded-full px-3 py-1 flex items-center gap-3 border border-white/15">
          {(['.5', '1x', '2', '5'] as const).map(z => (
            <button
              key={z}
              onClick={() => setCameraZoom(z)}
              className={`text-xs font-black transition ${
                cameraZoom === z ? 'text-amber-400 scale-115' : 'text-white/70 hover:text-white'
              }`}
            >
              {z}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Carousel & Shutter Section */}
      <div className="space-y-3">
        {/* Mode Selector */}
        <div className="flex items-center justify-center gap-4 text-xs font-bold text-white/60 uppercase tracking-widest overflow-x-auto custom-scrollbar py-1">
          {(['spatial', 'cinematic', 'video', 'photo', 'portrait', 'pano'] as const).map(mode => (
            <button
              key={mode}
              onClick={() => setCameraMode(mode)}
              className={`transition whitespace-nowrap ${cameraMode === mode ? 'text-amber-300 font-black scale-105' : 'hover:text-white'}`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Bottom Shutter Bar */}
        <div className="flex items-center justify-between px-6 pb-2">
          {/* Gallery Thumbnail */}
          <button
            onClick={onOpenPhotos}
            className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-white/80 shadow-md active:scale-95 transition"
          >
            <img
              src={recentThumbnail || samplePhotoShots[0]}
              alt="Recent thumbnail"
              className="w-full h-full object-cover"
            />
          </button>

          {/* Shutter Button */}
          <button
            onClick={handleShutter}
            className="w-18 h-18 rounded-full border-4 border-white p-1 flex items-center justify-center active:scale-90 transition shadow-2xl"
          >
            <div
              className={`w-full h-full rounded-full transition-all ${
                cameraMode === 'video' || cameraMode === 'cinematic'
                  ? isRecording
                    ? 'bg-red-600 rounded-md w-7 h-7'
                    : 'bg-red-600'
                  : 'bg-white'
              }`}
            />
          </button>

          {/* Flip Camera */}
          <button className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center text-white active:scale-95 transition">
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
