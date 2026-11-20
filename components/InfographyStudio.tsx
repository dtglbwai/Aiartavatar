import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const InfographyStudio: React.FC = () => {
  const [data, setData] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    const result = await studioService.processRequest('InfographyStudio', 'Generate', { data });
    setIsGenerating(false);
    if (result.success) {
        alert('Infographic generated!');
    } else {
        alert(`Error: ${result.error}`);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Infography Studio</h1>
      <textarea value={data} onChange={(e) => setData(e.target.value)} className="w-full h-32 p-4 border rounded" placeholder="Enter data..." />
      <button onClick={handleGenerate} disabled={isGenerating} className="mt-4 bg-orange-600 text-white px-4 py-2 rounded">
        {isGenerating ? 'Generating...' : 'Generate Infographic'}
      </button>
    </div>
  );
};
export default InfographyStudio;
