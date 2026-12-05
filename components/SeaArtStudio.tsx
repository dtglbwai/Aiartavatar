import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Image, Wand2 } from 'lucide-react';

const SeaArtStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState('Stable Diffusion XL');

  return (
    <StudioBase mode={ChatMode.SEAART_STUDIO} title="TrueArtAvatar RenderArt Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe the image you want to generate..." 
          />
          <div className="grid grid-cols-1 gap-4">
            <select value={model} onChange={e => setModel(e.target.value)} className="bg-gray-700 p-2 rounded text-white">
              <option>TrueArtAvatar Diffusion XL</option>
              <option>TrueArtAvatar RenderArt v2</option>
              <option>TrueArtAvatar Anime v4</option>
            </select>
          </div>
          <button 
            onClick={() => handleGenerate(`${prompt} | Model: ${model}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-600"
          >
            <Wand2 size={20} /> {loading ? 'Generating...' : 'Generate Image'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default SeaArtStudio;
