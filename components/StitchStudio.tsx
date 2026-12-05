import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Layout } from 'lucide-react';

const StitchStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.STITCH_STUDIO} title="TrueArtAvatar WireUI Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Layout size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar WireUI Studio</h2>
        <p className="text-gray-400 mt-2">Rapidly prototype and generate UI components from natural language.</p>
      </div>
    </StudioBase>
  );
};

export default StitchStudio;
