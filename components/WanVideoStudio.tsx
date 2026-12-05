import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Video } from 'lucide-react';

const WanVideoStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  
  return (
    <StudioBase mode={ChatMode.WAN_VIDEO_STUDIO} title="TrueArtAvatar VidGen Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe the video you want to generate (TrueArtAvatar VidGen)..." 
          />
          <button 
            onClick={() => handleGenerate(`Generate video with TrueArtAvatar VidGen: ${prompt}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-red-600 p-3 rounded-lg hover:bg-red-700"
          >
            <Video size={20} /> {loading ? 'Generating...' : 'Generate with TrueArtAvatar VidGen'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};

export default WanVideoStudio;
