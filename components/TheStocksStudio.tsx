import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { LayoutGrid } from 'lucide-react';

const TheStocksStudio: React.FC = () => {
  const [topic, setTopic] = useState('');
  return (
    <StudioBase mode={ChatMode.THESTOCKS_STUDIO} title="TrueArtAvatar StockVault Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={topic} onChange={e => setTopic(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="Search stock assets..." />
          <button onClick={() => handleGenerate(`Search stock assets: ${topic}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700">
            <LayoutGrid size={20} /> {loading ? 'Searching...' : 'Search Assets'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default TheStocksStudio;
