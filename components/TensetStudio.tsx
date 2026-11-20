import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const TensetStudio: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcess = async () => {
    setIsProcessing(true);
    const result = await studioService.processRequest('TensetStudio', 'AnalyzeData', { query });
    setIsProcessing(false);
    if (result.success) {
        alert('Tenset AI analysis complete!');
    } else {
        alert(`Error: ${result.error}`);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Tenset AI Studio</h1>
      <textarea value={query} onChange={(e) => setQuery(e.target.value)} className="w-full h-32 p-4 border rounded" placeholder="Enter data or query for analysis..." />
      <button onClick={handleProcess} disabled={isProcessing} className="mt-4 bg-orange-600 text-white px-4 py-2 rounded">
        {isProcessing ? 'Processing...' : 'Run Analysis'}
      </button>
    </div>
  );
};
export default TensetStudio;
