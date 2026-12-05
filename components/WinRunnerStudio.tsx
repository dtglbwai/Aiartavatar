import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { PlayCircle } from 'lucide-react';

const WinRunnerStudio: React.FC = () => {
  const [script, setScript] = useState('');
  return (
    <StudioBase mode={ChatMode.WINRUNNER_STUDIO} title="TrueArtAvatar QARunner Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea value={script} onChange={e => setScript(e.target.value)} className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" placeholder="Paste QA test script..." />
          <button onClick={() => handleGenerate(`Run test script: ${script}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-purple-600 p-3 rounded-lg hover:bg-purple-700">
            <PlayCircle size={20} /> {loading ? 'Testing...' : 'Run Test'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default WinRunnerStudio;
