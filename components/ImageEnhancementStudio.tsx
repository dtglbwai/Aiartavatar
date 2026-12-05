import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Image as ImageIcon } from 'lucide-react';

const ImageEnhancementStudio: React.FC = () => {
  const [imageUrl, setImageUrl] = useState('');

  return (
    <StudioBase mode={ChatMode.IMAGE_ENHANCEMENT_STUDIO} title="TrueArtAvatar PhotoEnhance Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="text"
            value={imageUrl} 
            onChange={e => setImageUrl(e.target.value)} 
            className="w-full p-3 bg-gray-700 rounded-lg text-white" 
            placeholder="Paste image URL to enhance..." 
          />
          <button 
            onClick={() => handleGenerate(`Enhance this image: ${imageUrl}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-purple-600 p-3 rounded-lg hover:bg-purple-700 disabled:bg-gray-600"
          >
            <ImageIcon size={20} /> {loading ? 'Enhancing...' : 'Enhance Image'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default ImageEnhancementStudio;
