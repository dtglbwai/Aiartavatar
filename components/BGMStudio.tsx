import React, { useState } from 'react';

interface BGMStudioProps {
  onGenerate: (data: any) => void;
}

const BGMStudio: React.FC<BGMStudioProps> = ({ onGenerate }) => {
  const [approach, setApproach] = useState<'ai' | 'orchestral' | 'interactive'>('ai');

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <h2 className="text-2xl font-black italic tracking-tighter mb-8">BGM CREATION STUDIO</h2>
      
      <div className="grid grid-cols-1 gap-4">
        <button onClick={() => setApproach('ai')} className={`p-4 rounded-xl ${approach === 'ai' ? 'bg-indigo-900' : 'bg-gray-800'}`}>AI/Generative (MusicGen)</button>
        <button onClick={() => setApproach('orchestral')} className={`p-4 rounded-xl ${approach === 'orchestral' ? 'bg-amber-900' : 'bg-gray-800'}`}>Orchestral Scoring</button>
        <button onClick={() => setApproach('interactive')} className={`p-4 rounded-xl ${approach === 'interactive' ? 'bg-emerald-900' : 'bg-gray-800'}`}>Interactive BGM</button>
      </div>
      
      <button 
            onClick={() => onGenerate({ approach })}
            className="mt-8 w-full py-3 bg-indigo-600 rounded-lg font-bold hover:bg-indigo-700"
        >
            Generate BGM Track
        </button>
    </div>
  );
};

export default BGMStudio;
