import React from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Users, MessageSquare } from 'lucide-react';

const CollaborationStudio: React.FC = () => {
  return (
    <StudioBase mode={ChatMode.COLLABORATION_STUDIO} title="TrueArtAvatar CollabLab Studio">
      <div className="flex flex-col items-center justify-center h-64 bg-gray-800 rounded-xl border border-gray-700">
        <Users size={48} className="text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold">TrueArtAvatar Collaborative Workspace</h2>
        <p className="text-gray-400 mt-2">Invite team members to work on your projects in real-time.</p>
        <button className="mt-6 flex items-center gap-2 bg-blue-600 px-6 py-3 rounded-lg hover:bg-blue-700">
            <MessageSquare size={20} /> Invite Collaborators
        </button>
      </div>
    </StudioBase>
  );
};

export default CollaborationStudio;
