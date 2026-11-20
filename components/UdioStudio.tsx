import React, { useState } from 'react';
import { Music, Sparkles } from 'lucide-react';

const UdioStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = () => {
    setLoading(true);
    // Placeholder for AI music generation
    setTimeout(() => setLoading(false), 3000);
  };

  return (
    <div className="p-8 bg-gray-950 min-h-screen text-gray-100">
      <h1 className="text-3xl font-bold mb-8">Udio AI Music Generator</h1>
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
        <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe the music you want to create (genre, mood, instruments)..." 
        />
        <button 
            onClick={handleGenerate} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 p-3 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Sparkles size={20} /> {loading ? 'Generating Music...' : 'Create Music'}
        </button>
      </div>
    </div>
  );
};
export default UdioStudio;
