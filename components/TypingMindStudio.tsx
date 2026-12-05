import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { MessageSquare } from 'lucide-react';

const TypingMindStudio: React.FC = () => {
  const [text, setText] = useState('');
  return (
    <StudioBase mode={ChatMode.TYPINGMIND_STUDIO} title="TrueArtAvatar PromptDesk Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea value={text} onChange={e => setText(e.target.value)} className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" placeholder="Type prompt..." />
          <button onClick={() => handleGenerate(`TrueArtAvatar PromptDesk: ${text}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-orange-500 p-3 rounded-lg hover:bg-orange-600">
            <MessageSquare size={20} /> {loading ? 'Thinking...' : 'Generate'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default TypingMindStudio;
