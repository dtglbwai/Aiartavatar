import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Settings } from 'lucide-react';

const AgentPlatformStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.AGENT_PLATFORM_STUDIO} title="TrueArtAvatar AgentHub Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Settings size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar AgentHub Platform</h2>
        <p className="text-gray-400 mt-2">Manage and run custom TrueArtAvatar AI agents.</p>
      </div>
    </StudioBase>
  );
};

export default AgentPlatformStudio;
