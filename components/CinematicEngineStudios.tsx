import React, { useState } from 'react';
import { ChatMode } from '../types';

interface StudioProps {
  mode: ChatMode;
  title: string;
  description: string;
}

const StudioAgent: React.FC<StudioProps> = ({ title, description }) => {
  const [prompt, setPrompt] = useState('');

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">{title}</h1>
      <p className="mb-6 text-gray-600">{description}</p>
      
      <div className="space-y-4 mb-6">
        <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            placeholder="Describe your scene..." 
            className="w-full p-2 border rounded h-32" 
        />
      </div>

      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">Generate</button>
    </div>
  );
};

export const SoraStudio: React.FC = () => <StudioAgent mode={ChatMode.SORA_STUDIO} title="TrueArtAvatar WorldSim Studio" description="Complex scene generation and narrative depth." />;
export const VeoStudio: React.FC = () => <StudioAgent mode={ChatMode.VEO_STUDIO} title="TrueArtAvatar CineHD Studio" description="Cinematic B-roll and physical environment simulations." />;
export const KlingStudio: React.FC = () => <StudioAgent mode={ChatMode.KLING_STUDIO} title="TrueArtAvatar PhysVid Studio" description="Advanced human physics and complex motion transfer." />;
