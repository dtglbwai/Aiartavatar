import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Mic, Zap } from 'lucide-react';

const FishAIStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.FISH_AI_STUDIO} title="TrueArtAvatar VoxAI Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Enter text for high-quality TTS or voice conversion..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 p-3 rounded-lg hover:bg-indigo-700"
          >
            <Mic size={20} /> {loading ? 'Generating...' : 'Generate Audio'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default FishAIStudio;
