import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Play } from 'lucide-react';

const AniMasterStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  
  return (
    <StudioBase mode={ChatMode.ANIMASTER_STUDIO} title="TrueArtAvatar AniFX Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe the animation you want to master..." 
          />
          <button 
            onClick={() => handleGenerate(`Generate animation: ${prompt}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-yellow-600 p-3 rounded-lg hover:bg-yellow-700"
          >
            <Play size={20} /> {loading ? 'Animating...' : 'Generate Animation'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};

export default AniMasterStudio;
