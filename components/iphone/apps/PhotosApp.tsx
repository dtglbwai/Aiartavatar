import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Heart,
  Share2,
  Trash2,
  Sliders,
  ChevronLeft,
  Info,
  Sparkles,
  Grid,
  Play
} from 'lucide-react';
import { PHOTOS_GALLERY } from '../data';

interface PhotosAppProps {
  capturedPhotos: string[];
}

export const PhotosApp: React.FC<PhotosAppProps> = ({ capturedPhotos }) => {
  const [selectedPhoto, setSelectedPhoto] = useState<any | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'years' | 'months' | 'days'>('all');
  const [activeTab, setActiveTab] = useState<'library' | 'memories' | 'albums' | 'search'>('library');

  const allPhotos = [
    ...capturedPhotos.map((url, i) => ({
      id: `cap-${i}`,
      url,
      title: 'Captured Photo',
      date: 'Today, 9:41 AM',
      location: 'TrueArt Hub, CA',
      exif: '48MP Fusion • 24mm ƒ/1.78 • ISO 64 • 1/500s'
    })),
    ...PHOTOS_GALLERY
  ];

  return (
    <div className="flex-1 flex flex-col bg-black text-white overflow-hidden justify-between">
      {/* If inspecting a single photo */}
      {selectedPhoto ? (
        <div className="flex-1 flex flex-col justify-between p-3 select-none">
          <div className="flex items-center justify-between py-1">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="flex items-center gap-1 text-blue-400 font-bold text-xs"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <span className="text-[11px] text-slate-300 font-bold">{selectedPhoto.date}</span>
            <button className="p-1 text-blue-400">
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 my-auto flex items-center justify-center relative">
            <img
              src={selectedPhoto.url}
              alt={selectedPhoto.title}
              className="max-h-72 w-full object-contain rounded-2xl shadow-2xl"
            />
          </div>

          {/* EXIF Metadata Card */}
          <div className="p-3 bg-slate-900/90 rounded-2xl border border-white/10 text-xs space-y-1.5 shadow-xl">
            <div className="flex items-center justify-between font-bold text-white">
              <span className="flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-blue-400" /> {selectedPhoto.title}
              </span>
              <span className="text-amber-400 font-mono text-[10px]">TrueArt ProRAW</span>
            </div>
            <div className="text-[10px] text-slate-300 font-mono">{selectedPhoto.exif}</div>
            <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-white/5">
              <span>📍 {selectedPhoto.location}</span>
              <span className="text-emerald-400 font-bold">100% P3 Wide Color</span>
            </div>
          </div>
        </div>
      ) : (
        // MAIN GALLERY GRID
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Segmented Controls */}
          <div className="p-4 pb-2 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-lg font-black text-white">Photos</h2>
            <div className="flex items-center bg-slate-900 border border-white/15 rounded-xl p-0.5 text-[10px] font-bold">
              {(['all', 'days', 'months', 'years'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilterMode(tab)}
                  className={`px-2.5 py-1 rounded-lg uppercase ${
                    filterMode === tab ? 'bg-white text-black' : 'text-slate-400'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Memories Reel Banner */}
          <div className="px-4 py-2">
            <div className="relative h-28 rounded-2xl overflow-hidden border border-white/15 shadow-lg group cursor-pointer">
              <img
                src={allPhotos[0]?.url || ''}
                alt="Memories highlight"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 flex flex-col justify-end">
                <span className="text-[9px] uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Memory Reel
                </span>
                <div className="text-xs font-black text-white flex items-center justify-between">
                  <span>Golden Hour in Big Sur</span>
                  <Play className="w-4 h-4 text-white fill-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Photo Thumbnails 3-Column Grid */}
          <div className="flex-1 p-4 pt-1 overflow-y-auto custom-scrollbar">
            <div className="grid grid-cols-3 gap-1.5">
              {allPhotos.map(photo => (
                <div
                  key={photo.id}
                  onClick={() => setSelectedPhoto(photo)}
                  className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:opacity-80 transition relative border border-white/10 shadow-sm"
                >
                  <img src={photo.url} alt={photo.title} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Tabs */}
          <div className="bg-[#1c1c1e] border-t border-white/10 px-4 py-2 flex items-center justify-around text-[10px] font-semibold text-slate-400">
            <button
              onClick={() => setActiveTab('library')}
              className={`flex flex-col items-center gap-0.5 ${activeTab === 'library' ? 'text-blue-400 font-bold' : ''}`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Library</span>
            </button>
            <button
              onClick={() => setActiveTab('memories')}
              className={`flex flex-col items-center gap-0.5 ${activeTab === 'memories' ? 'text-blue-400 font-bold' : ''}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>For You</span>
            </button>
            <button
              onClick={() => setActiveTab('albums')}
              className={`flex flex-col items-center gap-0.5 ${activeTab === 'albums' ? 'text-blue-400 font-bold' : ''}`}
            >
              <Grid className="w-4 h-4" />
              <span>Albums</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
