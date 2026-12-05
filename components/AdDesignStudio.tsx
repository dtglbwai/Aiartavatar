import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Layout } from 'lucide-react';

const AdDesignStudio: React.FC = () => {
  const [brief, setBrief] = useState('');

  return (
    <StudioBase mode={ChatMode.AD_DESIGN_STUDIO} title="TrueArtAvatar AdDesign Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={brief} 
            onChange={e => setBrief(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe your ad design brief..." 
          />
          <button 
            onClick={() => handleGenerate(`Design ad based on: ${brief}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-orange-600 p-3 rounded-lg hover:bg-orange-700 disabled:bg-gray-600"
          >
            <Layout size={20} /> {loading ? 'Designing...' : 'Design Ad'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default AdDesignStudio;
