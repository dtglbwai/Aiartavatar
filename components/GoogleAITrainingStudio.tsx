import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { BookOpen, Zap } from 'lucide-react';

const GoogleAITrainingStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.GOOGLE_AI_TRAINING_STUDIO} title="TrueArtAvatar TrainLab Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Search for training topics or request AI learning resources..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 p-3 rounded-lg hover:bg-indigo-700"
          >
            <BookOpen size={20} /> {loading ? 'Fetching...' : 'Get Training Resources'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default GoogleAITrainingStudio;
