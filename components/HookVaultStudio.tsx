import React, { useState } from 'react';
import { ChatMode } from '../types';

interface HookVaultStudioProps {
  onGenerate: (brief: any) => void;
  isSending: boolean;
}

const HookVaultStudio: React.FC<HookVaultStudioProps> = ({ onGenerate, isSending }) => {
  const [topic, setTopic] = useState('');
  const [hooks, setHooks] = useState<string[]>([]);

  const handleGenerate = async () => {
    // In a real implementation, this would call the server
    onGenerate({ topic });
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white p-6">
      <h2 className="text-3xl font-bold mb-6">Hook Vault AI</h2>
      
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-6">
        <input 
            value={topic} 
            onChange={e => setTopic(e.target.value)} 
            className="w-full p-3 bg-slate-900 rounded-lg border border-slate-600 mb-4"
            placeholder="Enter your content topic (e.g., 'How to lose weight fast')..."
        />
        <button 
            onClick={handleGenerate}
            disabled={isSending || !topic}
            className="w-full p-4 bg-indigo-600 rounded-lg font-bold hover:bg-indigo-700 transition"
        >
            {isSending ? 'Analyzing Psychology...' : 'Generate Hooks'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {hooks.map((hook, index) => (
            <div key={index} className="bg-slate-800 p-4 rounded-lg mb-4 border border-slate-700">
                <p>{hook}</p>
            </div>
        ))}
      </div>
    </div>
  );
};

export default HookVaultStudio;
