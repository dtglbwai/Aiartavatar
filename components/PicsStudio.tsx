import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Image as ImageIcon } from 'lucide-react';

const PicsStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.PICS_STUDIO} title="TrueArtAvatar SnapGen Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <ImageIcon size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">Image Studio</h2>
        <p className="text-gray-400 mt-2">Generate and edit images using new AI tools.</p>
      </div>
    </StudioBase>
  );
};

export default PicsStudio;
