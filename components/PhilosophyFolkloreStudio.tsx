import React, { useState } from 'react';

interface PhilosophyFolkloreStudioProps {
  onGenerate: (data: any) => void;
}

const PhilosophyFolkloreStudio: React.FC<PhilosophyFolkloreStudioProps> = ({ onGenerate }) => {
  const [topic, setTopic] = useState('');
  const [approach, setApproach] = useState('folklore');

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <h2 className="text-2xl font-black italic tracking-tighter mb-8">NARRATIVE & CONCEPT STUDIO</h2>
      
      <div className="space-y-4">
        <input 
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="Enter theme, myth, or philosophical concept..."
          className="w-full p-4 bg-gray-800 rounded-lg text-white"
        />
        <select value={approach} onChange={e => setApproach(e.target.value)} className="w-full p-4 bg-gray-800 rounded-lg text-white">
            <option value="folklore">Folklore Analysis</option>
            <option value="philosophy">Philosophical Explanation</option>
            <option value="cinematic">Cinematic Adaptation</option>
        </select>
        <button 
            onClick={() => onGenerate({ topic, approach })}
            className="w-full py-3 bg-purple-600 rounded-lg font-bold hover:bg-purple-700"
        >
            Generate Concept Narrative
        </button>
      </div>
    </div>
  );
};

export default PhilosophyFolkloreStudio;
