import React, { useState } from 'react';
import { ChatMode } from '../types';

interface StudioProps {
  mode: ChatMode;
  title: string;
  description: string;
}

const StudioAgent: React.FC<StudioProps> = ({ title, description }) => {
  const [script, setScript] = useState('');

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">{title}</h1>
      <p className="mb-6 text-gray-600">{description}</p>
      
      <div className="space-y-4 mb-6">
        <textarea 
            value={script} 
            onChange={e => setScript(e.target.value)} 
            placeholder="Map out scenes and narrative..." 
            className="w-full p-2 border rounded h-32" 
        />
      </div>

      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">Map Story</button>
    </div>
  );
};

export const StoryflowStudio: React.FC = () => <StudioAgent mode={ChatMode.STORYFLOW_STUDIO} title="Storyflow Studio" description="Pre-production digital canvas with character logic." />;
export const LtxStudio: React.FC = () => <StudioAgent mode={ChatMode.LTX_STUDIO} title="LTX Studio" description="Shot-by-shot storyboarding and timeline control." />;
export const HigsfieldStudio: React.FC = () => <StudioAgent mode={ChatMode.HIGSFIELD_STUDIO} title="Higsfield Studio" description="Centralized creative control center for camera properties." />;
