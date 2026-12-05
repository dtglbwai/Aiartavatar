import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Type } from 'lucide-react';

const ATxtChatStudio: React.FC = () => {
  const [text, setText] = useState('');
  
  return (
    <StudioBase mode={ChatMode.ATXT_CHAT_STUDIO} title="TrueArtAvatar ChatCore Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={text} 
            onChange={e => setText(e.target.value)} 
            className="w-full h-48 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Start typing your chat..." 
          />
          <button 
            onClick={() => handleGenerate(`Chat: ${text}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700"
          >
            <Type size={20} /> {loading ? 'Thinking...' : 'Send to TrueArtAvatar ChatCore'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};

export default ATxtChatStudio;
