import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import MusicStudio from './MusicStudio';
import AudioStudio from './AudioStudio';
import { Music, Mic, Volume2 } from 'lucide-react';

const SoundHubStudio: React.FC = () => {
  const [selectedTool, setSelectedTool] = useState<string | null>(null);

  const tools = [
    { id: 'music', name: 'Music Studio', icon: <Music />, component: <MusicStudio /> },
    { id: 'audio', name: 'Audio Studio', icon: <Mic />, component: <AudioStudio /> },
  ];

  if (selectedTool) {
    const tool = tools.find(t => t.id === selectedTool);
    return (
      <div className="space-y-4">
        <button onClick={() => setSelectedTool(null)} className="text-blue-400 hover:text-blue-300">← Back to TrueArtAvatar SoundHub</button>
        {tool?.component}
      </div>
    );
  }

  return (
    <StudioBase mode={ChatMode.SOUND_HUB} title="TrueArtAvatar SoundHub Studio">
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

export default SoundHubStudio;
