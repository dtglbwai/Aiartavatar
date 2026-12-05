import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Smile } from 'lucide-react';

const LordiconStudio: React.FC = () => {
  const [query, setQuery] = useState('');
  return (
    <StudioBase mode={ChatMode.LORDICON_STUDIO} title="TrueArtAvatar IconAnim Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={query} onChange={e => setQuery(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="Search animated icons..." />
          <button onClick={() => handleGenerate(`Search icons: ${query}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-yellow-600 p-3 rounded-lg hover:bg-yellow-700">
            <Smile size={20} /> {loading ? 'Searching...' : 'Search Icons'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default LordiconStudio;
