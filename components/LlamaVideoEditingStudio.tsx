import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Scissors, Zap } from 'lucide-react';

const LlamaVideoEditingStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.LLAMA_VIDEO_EDITING_STUDIO} title="TrueArtAvatar CutFlow Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe your video edit (e.g., 'Trim to the action', 'Apply vintage filter')..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-purple-600 p-3 rounded-lg hover:bg-purple-700"
          >
            <Scissors size={20} /> {loading ? 'Processing...' : 'Apply Edit'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default LlamaVideoEditingStudio;
