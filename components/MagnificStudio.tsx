import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Zap } from 'lucide-react';

const MagnificStudio: React.FC = () => {
  const [imageUrl, setImageUrl] = useState('');

  return (
    <StudioBase mode={ChatMode.MAGNIFIC_STUDIO} title="TrueArtAvatar UpScale4K Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="text"
            value={imageUrl} 
            onChange={e => setImageUrl(e.target.value)} 
            className="w-full p-3 bg-gray-700 rounded-lg text-white" 
            placeholder="Paste image URL to upscale..." 
          />
          <button 
            onClick={() => handleGenerate(`Upscale this image using TrueArtAvatar UpScale4K: ${imageUrl}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-yellow-600 p-3 rounded-lg hover:bg-yellow-700 disabled:bg-gray-600"
          >
            <Zap size={20} /> {loading ? 'Upscaling...' : 'Upscale Image'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default MagnificStudio;
