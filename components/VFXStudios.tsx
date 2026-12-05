import React, { useState } from 'react';
import { ChatMode } from '../types';

interface StudioProps {
  mode: ChatMode;
  title: string;
  description: string;
}

const StudioAgent: React.FC<StudioProps> = ({ title, description }) => {
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">{title}</h1>
      <p className="mb-6 text-gray-600">{description}</p>
      
      <div className="border-2 border-dashed border-gray-300 p-8 rounded-lg text-center mb-6">
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mb-4" />
          <p className="text-sm text-gray-500">Upload video plate</p>
      </div>

      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">Process VFX</button>
    </div>
  );
};

export const AutodeskFlowStudio: React.FC = () => <StudioAgent mode={ChatMode.AUTODESK_FLOW_STUDIO} title="TrueArtAvatar MeshSub Studio" description="Live-action to 3D character substitution." />;
export const SwitchXStudio: React.FC = () => <StudioAgent mode={ChatMode.SWITCH_X_STUDIO} title="TrueArtAvatar RelightFX Studio" description="Complex VFX propagation and relighting." />;
