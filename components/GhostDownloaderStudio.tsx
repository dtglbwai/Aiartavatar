import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Download, Zap } from 'lucide-react';

const GhostDownloaderStudio: React.FC = () => {
  const [url, setUrl] = useState('');

  return (
    <StudioBase mode={ChatMode.GHOST_DOWNLOADER_STUDIO} title="TrueArtAvatar MediaFetch Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="text"
            value={url} 
            onChange={e => setUrl(e.target.value)} 
            className="w-full p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Enter article or media page URL..." 
          />
          <button 
            onClick={() => handleGenerate(url)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-green-600 p-3 rounded-lg hover:bg-green-700"
          >
            <Download size={20} /> {loading ? 'Downloading...' : 'Download Content'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default GhostDownloaderStudio;
