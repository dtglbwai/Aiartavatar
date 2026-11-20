import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Mic } from 'lucide-react';

const AdobePodcastStudio: React.FC = () => {
  const [audioUrl, setAudioUrl] = useState('');
  return (
    <StudioBase mode={ChatMode.ADOBE_PODCAST_STUDIO} title="Adobe Podcast Enhance">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={audioUrl} onChange={e => setAudioUrl(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="Paste audio file URL..." />
          <button onClick={() => handleGenerate(`Enhance audio: ${audioUrl}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-red-600 p-3 rounded-lg hover:bg-red-700">
            <Mic size={20} /> {loading ? 'Enhancing...' : 'Enhance Audio'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default AdobePodcastStudio;
