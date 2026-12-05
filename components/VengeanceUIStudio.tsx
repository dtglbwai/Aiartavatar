import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Shield } from 'lucide-react';

const VengeanceUIStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  
  return (
    <StudioBase mode={ChatMode.VENGEANCE_UI_STUDIO} title="TrueArtAvatar DarkUI Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-950 p-6 rounded-xl border border-red-900 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-900 rounded-lg text-red-500" 
            placeholder="Describe your dark theme UI design..." 
          />
          <button 
            onClick={() => handleGenerate(`Generate DarkUI: ${prompt}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-red-950 text-red-500 p-3 rounded-lg hover:bg-red-900"
          >
            <Shield size={20} /> {loading ? 'Generating...' : 'Generate UI'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};

export default VengeanceUIStudio;
