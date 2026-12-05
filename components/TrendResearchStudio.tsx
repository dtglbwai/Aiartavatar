import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { TrendingUp } from 'lucide-react';

const TrendResearchStudio: React.FC = () => {
  const [topic, setTopic] = useState('');

  return (
    <StudioBase mode={ChatMode.TREND_RESEARCH_STUDIO} title="TrueArtAvatar TrendRadar Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="text"
            value={topic} 
            onChange={e => setTopic(e.target.value)} 
            className="w-full p-3 bg-gray-700 rounded-lg text-white" 
            placeholder="Enter topic to research trends..." 
          />
          <button 
            onClick={() => handleGenerate(`Analyze trends for: ${topic}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 p-3 rounded-lg hover:bg-emerald-700 disabled:bg-gray-600"
          >
            <TrendingUp size={20} /> {loading ? 'Analyzing...' : 'Discover Trends'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default TrendResearchStudio;
