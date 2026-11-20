import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Volume2, Zap } from 'lucide-react';

const MossSoundEffectStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.MOSS_SOUND_EFFECT_STUDIO} title="MOSS Sound Effect Generator">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe the sound effect to generate (e.g., 'Footsteps on gravel', 'Cinematic explosion')..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-purple-600 p-3 rounded-lg hover:bg-purple-700"
          >
            <Volume2 size={20} /> {loading ? 'Generating...' : 'Generate Sound Effect'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default MossSoundEffectStudio;
