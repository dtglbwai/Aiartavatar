import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import FlairStudio from './FlairStudio';
import StorysetStudio from './StorysetStudio';
import { Palette, Box, Layers } from 'lucide-react';

const LogoHubStudio: React.FC = () => {
  const [selectedTool, setSelectedTool] = useState<string | null>(null);

  const tools = [
    { id: 'flair', name: 'Flair', icon: <Palette />, component: <FlairStudio /> },
    { id: 'storyset', name: 'Storyset', icon: <Box />, component: <StorysetStudio /> },
  ];

  if (selectedTool) {
    const tool = tools.find(t => t.id === selectedTool);
    return (
      <div className="space-y-4">
        <button onClick={() => setSelectedTool(null)} className="text-blue-400 hover:text-blue-300">← Back to Logo Hub</button>
        {tool?.component}
      </div>
    );
  }

  return (
    <StudioBase mode={ChatMode.LOGO_HUB} title="Logo Creation Hub">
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

export default LogoHubStudio;
