import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { AppWindow } from 'lucide-react';

const OpalStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.OPAL_STUDIO} title="TrueArtAvatar OpalCore Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <AppWindow size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar OpalCore App Builder</h2>
        <p className="text-gray-400 mt-2">Build functional AI mini-apps from plain English descriptions.</p>
      </div>
    </StudioBase>
  );
};

export default OpalStudio;
