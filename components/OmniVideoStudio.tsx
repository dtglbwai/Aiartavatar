import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Video } from 'lucide-react';

const OmniVideoStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.OMNI_VIDEO_STUDIO} title="TrueArtAvatar OmniVid Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Video size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar OmniVid Generation</h2>
        <p className="text-gray-400 mt-2">Generate and edit videos using TrueArtAvatar Omni multimodal capabilities.</p>
      </div>
    </StudioBase>
  );
};

export default OmniVideoStudio;
