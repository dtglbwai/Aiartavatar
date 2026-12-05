import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import WanVideoStudio from './WanVideoStudio';
import AniMasterStudio from './AniMasterStudio';
import ClipshlipStudio from './ClipshlipStudio';
import { Video, Play, Scissors } from 'lucide-react';

const VideoHubStudio: React.FC = () => {
  const [selectedTool, setSelectedTool] = useState<string | null>(null);

  const tools = [
    { id: 'wan', name: 'TrueArtAvatar VidGen', icon: <Video />, component: <WanVideoStudio /> },
    { id: 'ani', name: 'TrueArtAvatar AniFX', icon: <Play />, component: <AniMasterStudio /> },
    { id: 'clip', name: 'TrueArtAvatar ClipCut', icon: <Scissors />, component: <ClipshlipStudio /> },
  ];

  if (selectedTool) {
    const tool = tools.find(t => t.id === selectedTool);
    return (
      <div className="space-y-4">
        <button onClick={() => setSelectedTool(null)} className="text-blue-400 hover:text-blue-300">← Back to TrueArtAvatar VideoHub</button>
        {tool?.component}
      </div>
    );
  }

  return (
    <StudioBase mode={ChatMode.WAN_VIDEO_STUDIO} title="TrueArtAvatar VideoHub Studio">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={() => setSelectedTool(tool.id)}
            className="flex flex-col items-center p-6 bg-gray-800 rounded-xl border border-gray-700 hover:border-blue-500 transition-all"
          >
            {tool.icon}
            <span className="mt-2 text-lg font-semibold">{tool.name}</span>
          </button>
        ))}
      </div>
    </StudioBase>
  );
};

export default VideoHubStudio;
