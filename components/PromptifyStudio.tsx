import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Wand2, Zap } from 'lucide-react';

const PromptifyStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.PROMPTIFY_STUDIO} title="TrueArtAvatar PromptGen Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Enter prompt to optimize or test..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700"
          >
            <Wand2 size={20} /> {loading ? 'Optimizing...' : 'Optimize & Test Prompt'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default PromptifyStudio;
