import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { BarChart2 } from 'lucide-react';

const LoadRunnerStudio: React.FC = () => {
  const [url, setUrl] = useState('');
  return (
    <StudioBase mode={ChatMode.LOADRUNNER_STUDIO} title="TrueArtAvatar LoadSim Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={url} onChange={e => setUrl(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="Target URL for load test..." />
          <button onClick={() => handleGenerate(`Start performance test: ${url}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-orange-600 p-3 rounded-lg hover:bg-orange-700">
            <BarChart2 size={20} /> {loading ? 'Testing...' : 'Start Load Test'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default LoadRunnerStudio;
