import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Play, Zap } from 'lucide-react';

const MazwaiStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.MAZWAI_STUDIO} title="TrueArtAvatar ClipVault Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="text"
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Search for video footage (e.g., 'Nature', 'City')..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-red-600 p-3 rounded-lg hover:bg-red-700"
          >
            <Play size={20} /> {loading ? 'Searching...' : 'Search Videos'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default MazwaiStudio;
