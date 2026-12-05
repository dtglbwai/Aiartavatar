import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Target } from 'lucide-react';

const PomelliStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.POMELLI_STUDIO} title="TrueArtAvatar BrandMkt Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Target size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar BrandMkt Studio</h2>
        <p className="text-gray-400 mt-2">Generate on-brand marketing content and social campaigns.</p>
      </div>
    </StudioBase>
  );
};

export default PomelliStudio;
