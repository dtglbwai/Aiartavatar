import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { FileEdit, Zap } from 'lucide-react';

const ContentCreationStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.CONTENT_CREATION_STUDIO} title="TrueArtAvatar ContentHub Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe the content you want to create (e.g., 'Write a blog post about AI', 'Create a social media caption')..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700"
          >
            <FileEdit size={20} /> {loading ? 'Generating...' : 'Generate Content'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default ContentCreationStudio;
