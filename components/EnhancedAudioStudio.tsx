import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Mic, Zap } from 'lucide-react';

const EnhancedAudioStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.ENHANCED_AUDIO_STUDIO} title="TrueArtAvatar AudioEnh Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Mic size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar Audio Enhancement</h2>
        <p className="text-gray-400 mt-2">Upload your audio to remove noise and enhance clarity automatically.</p>
        <button className="mt-6 flex items-center gap-2 bg-blue-600 px-6 py-3 rounded-lg hover:bg-blue-700">
            <Zap size={20} /> Upload & Enhance
        </button>
      </div>
    </StudioBase>
  );
};

export default EnhancedAudioStudio;
