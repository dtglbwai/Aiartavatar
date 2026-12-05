import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Zap } from 'lucide-react';

const JitterStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  return (
    <StudioBase mode={ChatMode.JITTER_STUDIO} title="TrueArtAvatar KineticUI Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" placeholder="Describe motion design..." />
          <button onClick={() => handleGenerate(`Generate motion: ${prompt}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-orange-600 p-3 rounded-lg hover:bg-orange-700">
            <Zap size={20} /> {loading ? 'Generating...' : 'Generate Motion'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default JitterStudio;
