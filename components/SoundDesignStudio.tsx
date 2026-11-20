import React, { useState } from 'react';

interface SoundDesignStudioProps {
  onGenerate: (data: any) => void;
}

const SoundDesignStudio: React.FC<SoundDesignStudioProps> = ({ onGenerate }) => {
  const [category, setCategory] = useState<'synthesis' | 'spatial' | 'post'>('synthesis');

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <h2 className="text-2xl font-black italic tracking-tighter mb-8">SOUND DESIGN STUDIO</h2>
      
      <div className="flex gap-4 mb-8">
        {(['synthesis', 'spatial', 'post'] as const).map(c => (
            <button 
                key={c}
                onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-lg font-bold capitalize ${category === c ? 'bg-indigo-600' : 'bg-gray-800 hover:bg-gray-700'}`}
            >
                {c.replace('post', 'Post-Production')}
            </button>
        ))}
      </div>

      <div className="flex-1 space-y-4">
        {category === 'synthesis' && (
            <div className="p-8 border-2 border-dashed border-gray-700 rounded-xl text-center">
                <h3>Synthesis Engine</h3>
                <p className="text-gray-500">Configure parameters for procedural sound design.</p>
            </div>
        )}
        {category === 'spatial' && (
            <div className="p-8 border-2 border-dashed border-gray-700 rounded-xl text-center">
                <h3>Spatial Audio Mixer</h3>
                <p className="text-gray-500">Binaural, Ambisonics & 3D Panning.</p>
            </div>
        )}
        {category === 'post' && (
            <div className="p-8 border-2 border-dashed border-gray-700 rounded-xl text-center">
                <h3>Post-Production Toolkit</h3>
                <p className="text-gray-500">Automated Dialogue Cleanup & Batch Processing.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default SoundDesignStudio;
