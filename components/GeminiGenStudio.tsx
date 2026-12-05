import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Sparkles } from 'lucide-react';

const GeminiGenStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  
  return (
    <StudioBase mode={ChatMode.GEMINIGEN_STUDIO} title="TrueArtAvatar GenSuite Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe what you want TrueArtAvatar GenSuite to generate (text, code, or ideas)..." 
          />
          <button 
            onClick={() => handleGenerate(`Generate AI content: ${prompt}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-purple-600 p-3 rounded-lg hover:bg-purple-700"
          >
            <Sparkles size={20} /> {loading ? 'Generating...' : 'Generate with TrueArtAvatar GenSuite'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};

export default GeminiGenStudio;
