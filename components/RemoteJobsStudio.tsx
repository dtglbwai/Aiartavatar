import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Briefcase } from 'lucide-react';

const RemoteJobsStudio: React.FC = () => {
  const [query, setQuery] = useState('');

  return (
    <StudioBase mode={ChatMode.REMOTE_JOBS_STUDIO} title="TrueArtAvatar WorkHub Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={query} 
            onChange={e => setQuery(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Search for remote jobs (e.g., 'Data Entry', 'Remote Customer Support')..." 
          />
          <button 
            onClick={() => handleGenerate(`Find remote jobs for: ${query}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-green-600 p-3 rounded-lg hover:bg-green-700 disabled:bg-gray-600"
          >
            <Briefcase size={20} /> {loading ? 'Searching...' : 'Find Jobs'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default RemoteJobsStudio;
