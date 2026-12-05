import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Eraser } from 'lucide-react';

const MagicEraserStudio: React.FC = () => {
  const [imageUrl, setImageUrl] = useState('');

  return (
    <StudioBase mode={ChatMode.MAGIC_ERASER_STUDIO} title="TrueArtAvatar MaskErase Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="text"
            value={imageUrl} 
            onChange={e => setImageUrl(e.target.value)} 
            className="w-full p-3 bg-gray-700 rounded-lg text-white" 
            placeholder="Paste image URL to erase objects..." 
          />
          <button 
            onClick={() => handleGenerate(`Erase objects from image: ${imageUrl}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-red-600 p-3 rounded-lg hover:bg-red-700 disabled:bg-gray-600"
          >
            <Eraser size={20} /> {loading ? 'Erasing...' : 'Mask Erase'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default MagicEraserStudio;
