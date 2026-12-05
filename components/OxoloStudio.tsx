import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Play } from 'lucide-react';

const OxoloStudio: React.FC = () => {
  const [script, setScript] = useState('');
  return (
    <StudioBase mode={ChatMode.OXOLO_VIDEO_STUDIO} title="TrueArtAvatar PromoVid Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea value={script} onChange={e => setScript(e.target.value)} className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" placeholder="Enter video script..." />
          <button onClick={() => handleGenerate(`Generate video with script: ${script}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-red-500 p-3 rounded-lg hover:bg-red-600">
            <Play size={20} /> {loading ? 'Generating...' : 'Generate Video'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default OxoloStudio;
