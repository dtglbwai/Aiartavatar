import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Target } from 'lucide-react';

const QTPStudio: React.FC = () => {
  const [test, setTest] = useState('');
  return (
    <StudioBase mode={ChatMode.QTP_STUDIO} title="TrueArtAvatar AutoTest Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea value={test} onChange={e => setTest(e.target.value)} className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" placeholder="Paste automated test script..." />
          <button onClick={() => handleGenerate(`Execute automated test: ${test}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-indigo-600 p-3 rounded-lg hover:bg-indigo-700">
            <Target size={20} /> {loading ? 'Running...' : 'Run Automation'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default QTPStudio;
