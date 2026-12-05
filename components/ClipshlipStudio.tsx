import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Scissors } from 'lucide-react';

const ClipshlipStudio: React.FC = () => {
  const [url, setUrl] = useState('');
  const [sceneResult, setSceneResult] = useState<string | null>(null);
  
  return (
    <StudioBase mode={ChatMode.CLIPSHLIP_STUDIO} title="TrueArtAvatar ClipCut Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input 
            type="url"
            value={url} 
            onChange={e => setUrl(e.target.value)} 
            className="w-full p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Paste URL of long-form content..." 
          />
          <button 
            onClick={() => handleGenerate(`Clip content from: ${url}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-pink-600 p-3 rounded-lg hover:bg-pink-700"
          >
            <Scissors size={20} /> {loading ? 'Clipping...' : 'Create Clip'}
          </button>
          <button 
            onClick={async () => {
              const response = await fetch('/api/studio/clipshlip_studio', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'detectScenes', data: { url } })
              });
              const data = await response.json();
              setSceneResult(JSON.stringify(data.result));
            }}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700"
          >
            Detect Scenes
          </button>
          {sceneResult && <pre className="p-3 bg-gray-900 rounded-lg text-xs text-gray-300 overflow-x-auto">{sceneResult}</pre>}
        </div>
      )}
    </StudioBase>
  );
};

export default ClipshlipStudio;
