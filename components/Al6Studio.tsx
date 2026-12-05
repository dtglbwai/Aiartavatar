import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Video, Zap } from 'lucide-react';

const Al6Studio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.AL6_STUDIO} title="TrueArtAvatar FrameAI Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe your video project for TrueArtAvatar FrameAI..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-purple-600 p-3 rounded-lg hover:bg-purple-700"
          >
            <Video size={20} /> {loading ? 'Creating...' : 'Generate Video'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default Al6Studio;
