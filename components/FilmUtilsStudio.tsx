import React, { useState } from 'react';

interface FilmUtilsStudioProps {
  onGenerate: (data: any) => void;
}

const FilmUtilsStudio: React.FC<FilmUtilsStudioProps> = ({ onGenerate }) => {
  const [tool, setTool] = useState<'checksum' | 'framecoach' | 'luts'>('checksum');

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <h2 className="text-2xl font-black italic tracking-tighter mb-8">FILM UTILITIES</h2>
      
      <div className="flex gap-4 mb-8">
        {(['checksum', 'framecoach', 'luts'] as const).map(t => (
            <button 
                key={t}
                onClick={() => setTool(t)}
                className={`px-4 py-2 rounded-lg font-bold capitalize ${tool === t ? 'bg-indigo-600' : 'bg-gray-800 hover:bg-gray-700'}`}
            >
                {t}
            </button>
        ))}
      </div>

      <div className="flex-1">
        {tool === 'checksum' && <div className="p-8 border-2 border-dashed border-gray-700 rounded-xl text-center">Camera Card MHL Checksum Verifier (Upload)</div>}
        {tool === 'framecoach' && <div className="p-8 border-2 border-dashed border-gray-700 rounded-xl text-center">Real-time Frame Composition Coach</div>}
        {tool === 'luts' && <div className="p-8 border-2 border-dashed border-gray-700 rounded-xl text-center">LUT Library & Management</div>}
      </div>
    </div>
  );
};

export default FilmUtilsStudio;
