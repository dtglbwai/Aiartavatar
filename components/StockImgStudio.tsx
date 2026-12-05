import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Palette } from 'lucide-react';

const StockImgStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.STOCKIMG_STUDIO} title="TrueArtAvatar StockGen Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe the image you want to generate..." 
          />
          <button 
            onClick={() => handleGenerate(`Generate image: ${prompt}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-pink-600 p-3 rounded-lg hover:bg-pink-700 disabled:bg-gray-600"
          >
            <Palette size={20} /> {loading ? 'Generating...' : 'Generate Image'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default StockImgStudio;
