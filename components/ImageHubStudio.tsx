import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import AutoDrawStudio from './AutoDrawStudio';
import CaricatureStudio from './CaricatureStudio';
import FreeImageStudio from './FreeImageStudio';
import { Image, Palette, Aperture } from 'lucide-react';

const ImageHubStudio: React.FC = () => {
  const [selectedTool, setSelectedTool] = useState<string | null>(null);

  const tools = [
    { id: 'auto', name: 'TrueArtAvatar SketchPad', icon: <Palette />, component: <AutoDrawStudio /> },
    { id: 'caricature', name: 'TrueArtAvatar Caricature', icon: <Aperture />, component: <CaricatureStudio /> },
    { id: 'free', name: 'TrueArtAvatar OpenImg', icon: <Image />, component: <FreeImageStudio /> },
  ];

  if (selectedTool) {
    const tool = tools.find(t => t.id === selectedTool);
    return (
      <div className="space-y-4">
        <button onClick={() => setSelectedTool(null)} className="text-blue-400 hover:text-blue-300">← Back to TrueArtAvatar ImageHub</button>
        {tool?.component}
      </div>
    );
  }

  return (
    <StudioBase mode={ChatMode.IMAGE_HUB} title="TrueArtAvatar ImageHub Studio">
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

export default ImageHubStudio;
