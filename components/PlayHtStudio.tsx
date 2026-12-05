import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const PlayHtStudio: React.FC = () => {
  const [text, setText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    const result = await studioService.processRequest('PlayHtStudio', 'Generate', { text });
    setIsGenerating(false);
    if (result.success) {
        console.log('Voice generated!');
    } else {
        console.warn(`Error: ${result.error}`);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">TrueArtAvatar SpeechIO Studio</h1>
      <textarea value={text} onChange={(e) => setText(e.target.value)} className="w-full h-32 p-4 border rounded" placeholder="Enter text..." />
      <button onClick={handleGenerate} disabled={isGenerating} className="mt-4 bg-green-600 text-white px-4 py-2 rounded">
        {isGenerating ? 'Generating...' : 'Generate Voice'}
      </button>
    </div>
  );
};
export default PlayHtStudio;
