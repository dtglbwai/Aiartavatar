import React, { useState } from 'react';

interface PenUpStudioProps {
  onGenerate: (data: any) => void;
}

const PenUpStudio: React.FC<PenUpStudioProps> = ({ onGenerate }) => {
  const [mode, setMode] = useState<'drawing' | 'coloring' | 'community'>('drawing');

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <div className="flex items-center justify-between mb-8 border-b border-gray-800 pb-4">
        <h2 className="text-2xl font-black italic tracking-tighter">TRUEARTAVATAR PENLAB STUDIO</h2>
        <div className="flex gap-2">
            {(['drawing', 'coloring', 'community'] as const).map(tab => (
                <button 
                    key={tab}
                    onClick={() => setMode(tab)}
                    className={`px-4 py-2 rounded-lg font-bold capitalize ${mode === tab ? 'bg-orange-600' : 'bg-gray-800 hover:bg-gray-700'}`}
                >
                    {tab}
                </button>
            ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {mode === 'drawing' && <div className="p-8 border-2 border-dashed border-gray-700 rounded-xl text-center">Drawing Canvas (Integrate Sketchpad/Canvas)</div>}
        {mode === 'coloring' && <div className="p-8 border-2 border-dashed border-gray-700 rounded-xl text-center">Coloring Pages Gallery</div>}
        {mode === 'community' && <div className="p-8 border-2 border-dashed border-gray-700 rounded-xl text-center">Community Feed</div>}
      </div>
    </div>
  );
};

export default PenUpStudio;
