import React, { useState } from 'react';
import {
  Folder,
  FileText,
  Image as ImageIcon,
  HardDrive,
  Cloud,
  Search,
  MoreVertical,
  ChevronRight
} from 'lucide-react';

export const FilesApp: React.FC = () => {
  const [currentFolder, setCurrentFolder] = useState<'iCloud' | 'OnMyIPhone'>('iCloud');

  const files = [
    { name: 'TrueArtDev25_Keynote_Script.pdf', size: '2.4 MB', date: 'Today, 9:15 AM', type: 'doc' },
    { name: 'T18_Pro_Thermal_Model.usdz', size: '18.6 MB', date: 'Yesterday', type: '3d' },
    { name: 'TrueHDR_Spatial_Clip.mov', size: '142 MB', date: 'Aug 28', type: 'video' },
    { name: 'TrueArt_Intelligence_Architecture.sketch', size: '4.8 MB', date: 'Aug 24', type: 'sketch' }
  ];

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      {/* Search Header */}
      <div className="space-y-2 pb-2">
        <h2 className="text-xl font-black text-white">Files</h2>
        <div className="flex items-center gap-2 bg-[#1c1c1e] border border-white/10 rounded-xl px-3 py-1.5 text-xs">
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search documents and tags..."
            className="bg-transparent flex-1 text-white focus:outline-none"
          />
        </div>
      </div>

      {/* Locations */}
      <div className="space-y-3 my-2">
        <div className="text-xs font-bold text-slate-400">LOCATIONS</div>
        <div className="space-y-1">
          <button
            onClick={() => setCurrentFolder('iCloud')}
            className={`w-full p-3 rounded-2xl flex items-center justify-between transition ${
              currentFolder === 'iCloud' ? 'bg-blue-600/20 border border-blue-500/40' : 'bg-[#1c1c1e]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Cloud className="w-5 h-5 text-sky-400" />
              <span className="text-xs font-bold text-white">TrueArt Cloud Drive</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">1.8 TB of 2 TB</span>
          </button>

          <button
            onClick={() => setCurrentFolder('OnMyIPhone')}
            className={`w-full p-3 rounded-2xl flex items-center justify-between transition ${
              currentFolder === 'OnMyIPhone' ? 'bg-blue-600/20 border border-blue-500/40' : 'bg-[#1c1c1e]'
            }`}
          >
            <div className="flex items-center gap-3">
              <HardDrive className="w-5 h-5 text-slate-300" />
              <span className="text-xs font-bold text-white">On My MobLab</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">420 GB Available</span>
          </button>
        </div>
      </div>

      {/* File List */}
      <div className="flex-1 my-2 bg-[#1c1c1e] rounded-3xl p-3 border border-white/10 overflow-y-auto custom-scrollbar">
        <div className="text-[10px] font-black text-slate-400 mb-2 uppercase">Recent Files</div>
        <div className="divide-y divide-white/10">
          {files.map(f => (
            <div key={f.name} className="py-2.5 flex items-center justify-between hover:bg-white/5 px-2 rounded-xl cursor-pointer">
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-white truncate max-w-[170px]">{f.name}</div>
                  <div className="text-[9px] text-slate-400">{f.size} • {f.date}</div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
