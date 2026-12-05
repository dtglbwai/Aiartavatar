import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Image as ImageIcon } from 'lucide-react';

const PngMakerStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  return (
    <StudioBase mode={ChatMode.PNGMAKER_STUDIO} title="TrueArtAvatar AlphaPNG Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="Describe PNG to generate..." />
          <button onClick={() => handleGenerate(`Generate PNG: ${prompt}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-indigo-600 p-3 rounded-lg hover:bg-indigo-700">
            <ImageIcon size={20} /> {loading ? 'Generating...' : 'Create PNG'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default PngMakerStudio;
