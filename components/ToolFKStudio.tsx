import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Settings, Zap } from 'lucide-react';

const ToolFKStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.TOOLFK_STUDIO} title="TrueArtAvatar ToolBox Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="text"
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Search tools (e.g., 'JSON formatter', 'Base64 encoder')..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-purple-600 p-3 rounded-lg hover:bg-purple-700"
          >
            <Settings size={20} /> {loading ? 'Running...' : 'Run Tool'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default ToolFKStudio;
