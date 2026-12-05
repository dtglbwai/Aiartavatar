import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { BookOpen, Search } from 'lucide-react';

const Sp3ResearchStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <StudioBase mode={ChatMode.SP3_RESEARCH_STUDIO} title="TrueArtAvatar ArchiveR3 Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Search TrueArtAvatar ArchiveR3 research papers (topic, author, year)..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700"
          >
            <Search size={20} /> {loading ? 'Searching Archive...' : 'Search ArchiveR3'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default Sp3ResearchStudio;
