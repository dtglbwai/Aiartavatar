import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Search } from 'lucide-react';

const FacebookAdLibraryStudio: React.FC = () => {
  const [query, setQuery] = useState('');

  return (
    <StudioBase mode={ChatMode.FACEBOOK_AD_LIBRARY_STUDIO} title="TrueArtAvatar AdSpyDB Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full p-3 bg-gray-700 rounded-lg text-white"
            placeholder="Search by keyword or advertiser..."
          />
          <button
            onClick={() => handleGenerate(`Search TrueArtAvatar AdSpyDB for: ${query}`)}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-blue-700 p-3 rounded-lg hover:bg-blue-800 disabled:bg-gray-600"
          >
            <Search size={20} /> {loading ? 'Searching...' : 'Search Ads'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default FacebookAdLibraryStudio;
