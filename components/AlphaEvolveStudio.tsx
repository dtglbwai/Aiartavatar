import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { BrainCircuit } from 'lucide-react';

const AlphaEvolveStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.ALPHAEVOLVE_STUDIO} title="TrueArtAvatar EvolveOpt Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <BrainCircuit size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar EvolveOpt Optimizer</h2>
        <p className="text-gray-400 mt-2">Advanced code optimization and algorithmic problem solving.</p>
      </div>
    </StudioBase>
  );
};

export default AlphaEvolveStudio;
