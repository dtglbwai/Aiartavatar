import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { ShieldAlert } from 'lucide-react';

const CodeMenderStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.CODEMENDER_STUDIO} title="TrueArtAvatar SecPatch Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <ShieldAlert size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar SecPatch Security</h2>
        <p className="text-gray-400 mt-2">Identify and fix software vulnerabilities in your codebase.</p>
      </div>
    </StudioBase>
  );
};

export default CodeMenderStudio;
