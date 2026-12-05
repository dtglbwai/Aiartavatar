import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Palette, Zap } from 'lucide-react';

const PolotnoStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.POLOTNO_STUDIO} title="TrueArtAvatar CanvasSDK Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe your design (e.g., 'Social square post for coffee shop')..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 p-3 rounded-lg hover:bg-indigo-700"
          >
            <Palette size={20} /> {loading ? 'Launching Editor...' : 'Launch TrueArtAvatar CanvasSDK'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default PolotnoStudio;
