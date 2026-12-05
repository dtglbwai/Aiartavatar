import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { LayoutGrid, Zap } from 'lucide-react';

const UizardStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.UIZARD_STUDIO} title="TrueArtAvatar UIProto Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe your app or website design (e.g., 'A fintech mobile app with a dashboard, transaction history, and dark theme')..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-pink-600 p-3 rounded-lg hover:bg-pink-700"
          >
            <LayoutGrid size={20} /> {loading ? 'Designing...' : 'Generate UI Design'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default UizardStudio;
