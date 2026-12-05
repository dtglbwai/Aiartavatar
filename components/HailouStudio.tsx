import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

const HailouStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = () => {
    setLoading(true);
    // Placeholder for API call
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="p-8 bg-gray-950 min-h-screen text-gray-100">
      <h1 className="text-3xl font-bold mb-8">TrueArtAvatar PulseVid Studio</h1>
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" placeholder="Enter prompt for TrueArtAvatar PulseVid..." />
        <button onClick={handleGenerate} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700">
          <Sparkles size={20} /> {loading ? 'Generating...' : 'Generate Video'}
        </button>
      </div>
    </div>
  );
};
export default HailouStudio;
