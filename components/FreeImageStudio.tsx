import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { ImageIcon } from 'lucide-react';

const FreeImageStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  return (
    <StudioBase mode={ChatMode.FREE_IMAGE_STUDIO} title="TrueArtAvatar OpenImg Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="Describe image..." />
          <button onClick={() => handleGenerate(`Generate free image: ${prompt}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-purple-500 p-3 rounded-lg hover:bg-purple-600">
            <ImageIcon size={20} /> {loading ? 'Generating...' : 'Generate Image'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default FreeImageStudio;
