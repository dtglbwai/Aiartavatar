import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { TrendingUp, Zap } from 'lucide-react';

const TrendsStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.TRENDS_STUDIO} title="TrueArtAvatar TrendRadar Live Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="text"
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Enter location for trends (e.g., 'United States')..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700"
          >
            <TrendingUp size={20} /> {loading ? 'Fetching...' : 'Get Trends'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default TrendsStudio;
