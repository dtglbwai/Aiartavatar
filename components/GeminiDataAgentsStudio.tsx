import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Database } from 'lucide-react';

const GeminiDataAgentsStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.GEMINI_DATA_AGENTS_STUDIO} title="TrueArtAvatar DataOps Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Database size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar DataOps Agents</h2>
        <p className="text-gray-400 mt-2">Agentic AI for data cloud operations.</p>
      </div>
    </StudioBase>
  );
};

export default GeminiDataAgentsStudio;
