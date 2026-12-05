import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Megaphone } from 'lucide-react';

const ReveAdsStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');

  return (
    <StudioBase mode={ChatMode.REVE_ADS_STUDIO} title="TrueArtAvatar AdGenFX Studio" requiredApis={['reve']}>
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe your advertisement visual (e.g., 'Modern sneaker ad, neon lighting, street background')..." 
          />
          <select value={aspectRatio} onChange={e => setAspectRatio(e.target.value)} className="w-full bg-gray-700 p-2 rounded text-white">
                <option value="1:1">1:1 Square</option>
                <option value="16:9">16:9 Wide</option>
                <option value="9:16">9:16 Portrait</option>
          </select>
          <button 
            onClick={() => handleGenerate(JSON.stringify({ prompt, aspectRatio }))} 
            disabled={loading || !prompt.trim()} 
            className="w-full flex items-center justify-center gap-2 bg-pink-600 p-3 rounded-lg hover:bg-pink-700 disabled:bg-gray-600"
          >
            <Megaphone size={20} /> {loading ? 'Generating Ad...' : 'Generate Ad Visual'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};

export default ReveAdsStudio;
