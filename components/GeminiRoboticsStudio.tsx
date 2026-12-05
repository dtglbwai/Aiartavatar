import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Bot } from 'lucide-react';

const GeminiRoboticsStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.GEMINI_ROBOTICS_STUDIO} title="TrueArtAvatar RoboSim Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Bot size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar RoboSim Engine</h2>
        <p className="text-gray-400 mt-2">Spatial reasoning and robotics orchestration.</p>
      </div>
    </StudioBase>
  );
};

export default GeminiRoboticsStudio;
