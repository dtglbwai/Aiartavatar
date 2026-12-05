import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Image, Zap } from 'lucide-react';

const ImagePi7Studio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.IMAGEPI7_STUDIO} title="TrueArtAvatar ImgUtil7 Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="text"
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Enter image URL or action (e.g., 'Compress this image')..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700"
          >
            <Image size={20} /> {loading ? 'Processing...' : 'Run Image Tool'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default ImagePi7Studio;
