import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { LayoutGrid } from 'lucide-react';

const FramerStudio: React.FC = () => {
  const [brief, setBrief] = useState('');

  return (
    <StudioBase mode={ChatMode.FRAMER_STUDIO} title="TrueArtAvatar WebFrame Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={brief} 
            onChange={e => setBrief(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe your website or landing page..." 
          />
          <button 
            onClick={() => handleGenerate(`Generate website/design based on: ${brief}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 p-3 rounded-lg hover:bg-indigo-700 disabled:bg-gray-600"
          >
            <LayoutGrid size={20} /> {loading ? 'Generating...' : 'Generate Site'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default FramerStudio;
