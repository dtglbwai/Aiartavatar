import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Mic } from 'lucide-react';

const VoiceAudioStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.VOICE_AUDIO_STUDIO} title="TrueArtAvatar VoxAudio Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Mic size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar VoxAudio Capabilities</h2>
        <p className="text-gray-400 mt-2">Record, transcribe, and enhance audio using advanced AI features.</p>
      </div>
    </StudioBase>
  );
};

export default VoiceAudioStudio;
