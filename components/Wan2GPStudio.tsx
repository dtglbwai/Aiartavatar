import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Play } from 'lucide-react';

const Wan2GPStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState('wan_2.1'); // Default model
  const [task, setTask] = useState('text_to_video');

  return (
    <StudioBase mode={ChatMode.WAN2GP_STUDIO} title="TrueArtAvatar VidGP Studio" requiredApis={['runway']}>
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Enter your prompt for TrueArtAvatar VidGP..." 
          />
          <div className="flex gap-4">
            <select value={model} onChange={e => setModel(e.target.value)} className="bg-gray-700 p-2 rounded text-white flex-1">
                <option value="wan_2.1">TrueArtAvatar VidGen 2.1</option>
                <option value="hunyuan_video">TrueArtAvatar CineVid Engine</option>
                <option value="flux">TrueArtAvatar RenderArt</option>
            </select>
            <select value={task} onChange={e => setTask(e.target.value)} className="bg-gray-700 p-2 rounded text-white flex-1">
                <option value="text_to_video">Text to Video</option>
                <option value="image_to_video">Image to Video</option>
                <option value="video_editing">Video Editing</option>
            </select>
          </div>
          <button 
            onClick={() => handleGenerate(JSON.stringify({ prompt, model, task }))} 
            disabled={loading || !prompt.trim()} 
            className="w-full flex items-center justify-center gap-2 bg-purple-600 p-3 rounded-lg hover:bg-purple-700 disabled:bg-gray-600"
          >
            <Play size={20} /> {loading ? 'Generating...' : 'Generate with TrueArtAvatar VidGP'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};

export default Wan2GPStudio;
