import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { LayoutTemplate, Play, Wand2 } from 'lucide-react';

const VideoTemplateStudio: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const templates = [
    { id: 'promo', name: 'Product Promo', icon: <Play /> },
    { id: 'social', name: 'Social Media Ad', icon: <Wand2 /> },
    { id: 'tutorial', name: 'Tutorial/Explainer', icon: <LayoutTemplate /> },
  ];

  return (
    <StudioBase mode={ChatMode.VIDEO_CREATION_STUDIO} title="TrueArtAvatar VidTmpl Studio">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {templates.map(template => (
          <button
            key={template.id}
            onClick={() => setSelectedTemplate(template.id)}
            className="flex flex-col items-center p-6 bg-gray-800 rounded-xl border border-gray-700 hover:border-blue-500 transition-all"
          >
            {template.icon}
            <span className="mt-2 text-lg font-semibold">{template.name}</span>
          </button>
        ))}
      </div>
      {selectedTemplate && (
        <div className="mt-8 p-6 bg-gray-700 rounded-xl">
          <h3 className="text-xl font-bold">Selected: {templates.find(t => t.id === selectedTemplate)?.name}</h3>
          <p className="text-gray-300">Customization options for {selectedTemplate} template would appear here.</p>
        </div>
      )}
    </StudioBase>
  );
};

export default VideoTemplateStudio;
