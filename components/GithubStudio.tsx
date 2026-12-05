import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { GitBranch } from 'lucide-react';

const GithubStudio: React.FC = () => {
  const [repo, setRepo] = useState('');
  return (
    <StudioBase mode={ChatMode.GITHUB_STUDIO} title="TrueArtAvatar RepoHub Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={repo} onChange={e => setRepo(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="Enter repository URL..." />
          <button onClick={() => handleGenerate(`Analyze/Manage repository: ${repo}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-slate-600 p-3 rounded-lg hover:bg-slate-700">
            <GitBranch size={20} /> {loading ? 'Analyzing...' : 'Manage Repo'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default GithubStudio;
