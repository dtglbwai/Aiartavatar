import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Video } from 'lucide-react';

const VideoCreationStudio: React.FC = () => {
  const [script, setScript] = useState('');
  const [style, setStyle] = useState('Cinematic');
  const [voice, setVoice] = useState('Neutral');
  const [captionStyle, setCaptionStyle] = useState('Dynamic');
  const [assetSource, setAssetSource] = useState('Stock');

  return (
    <StudioBase mode={ChatMode.VIDEO_CREATION_STUDIO} title="TrueArtAvatar VidSuite Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={script} 
            onChange={e => setScript(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Enter your script here..." 
          />
          <div className="grid grid-cols-2 gap-4">
            <select value={style} onChange={e => setStyle(e.target.value)} className="bg-gray-700 p-2 rounded text-white">
              <option>Cinematic</option>
              <option>Animation</option>
              <option>Documentary</option>
            </select>
            <select value={voice} onChange={e => setVoice(e.target.value)} className="bg-gray-700 p-2 rounded text-white">
              <option>Neutral</option>
              <option>Energetic</option>
              <option>Professional</option>
            </select>
            <select value={captionStyle} onChange={e => setCaptionStyle(e.target.value)} className="bg-gray-700 p-2 rounded text-white">
              <option>Dynamic</option>
              <option>Minimal</option>
              <option>None</option>
            </select>
            <select value={assetSource} onChange={e => setAssetSource(e.target.value)} className="bg-gray-700 p-2 rounded text-white">
              <option>Stock</option>
              <option>AI Generated</option>
            </select>
          </div>
          <button 
            onClick={() => handleGenerate(`${script} | Style: ${style} | Voice: ${voice} | Captions: ${captionStyle} | Source: ${assetSource}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-purple-600 p-3 rounded-lg hover:bg-purple-700"
          >
            <Video size={20} /> {loading ? 'Processing...' : 'Generate Video'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default VideoCreationStudio;
