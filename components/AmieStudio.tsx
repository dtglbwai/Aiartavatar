import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Stethoscope } from 'lucide-react';

const AmieStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.AMIE_STUDIO} title="TrueArtAvatar MedIntel Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Stethoscope size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar MedIntel Research</h2>
        <p className="text-gray-400 mt-2">Medical AI exploration and consultation capabilities.</p>
      </div>
    </StudioBase>
  );
};

export default AmieStudio;
