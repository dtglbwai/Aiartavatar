import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Zap } from 'lucide-react';

const OmniFlashStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.OMNI_FLASH_STUDIO} title="TrueArtAvatar FlashMM Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Zap size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar FlashMM</h2>
        <p className="text-gray-400 mt-2">High-speed multimodal generation.</p>
      </div>
    </StudioBase>
  );
};

export default OmniFlashStudio;
