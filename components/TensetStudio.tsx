import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const TensetStudio: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleProcess = async () => {
    setIsProcessing(true);
    setStatusMessage(null);
    const result = await studioService.processRequest('TensetStudio', 'AnalyzeData', { query });
    setIsProcessing(false);
    if (result.success) {
        setStatusMessage({ type: 'success', text: 'TrueArtAvatar QuantX analysis complete.' });
    } else {
        setStatusMessage({ type: 'error', text: `Error: ${result.error}` });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">TrueArtAvatar QuantX Studio</h1>
      <textarea value={query} onChange={(e) => setQuery(e.target.value)} className="w-full h-32 p-4 border rounded" placeholder="Enter data or query for analysis..." />
      <button onClick={handleProcess} disabled={isProcessing} className="mt-4 bg-orange-600 text-white px-4 py-2 rounded">
        {isProcessing ? 'Processing...' : 'Run Analysis'}
      </button>
      {statusMessage && (
        <div className={`mt-3 p-3 rounded text-sm ${statusMessage.type === 'success' ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/40' : 'bg-red-900/40 text-red-300 border border-red-500/40'}`}>
          {statusMessage.text}
        </div>
      )}
    </div>
  );
};
export default TensetStudio;
