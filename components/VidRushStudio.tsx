import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const VidRushStudio: React.FC = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleGenerate = async (type: string) => {
    setIsProcessing(true);
    setStatusMessage(null);
    const result = await studioService.processRequest('VidRushStudio', 'Generate', { type });
    setIsProcessing(false);
    if (result.success) {
        setStatusMessage({ type: 'success', text: `${type} generation initiated.` });
    } else {
        setStatusMessage({ type: 'error', text: `Error: ${result.error}` });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">TrueArtAvatar VidRush Studio</h1>
      <p className="mb-6 text-gray-600">AI-powered video marketing automation.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <button onClick={() => handleGenerate('Ad')} disabled={isProcessing} className="p-4 border rounded shadow hover:bg-gray-50">
            <h3 className="font-semibold">AI Ad Generator</h3>
            <p className="text-sm text-gray-600">Create high-converting ads.</p>
        </button>
        <button onClick={() => handleGenerate('Script')} disabled={isProcessing} className="p-4 border rounded shadow hover:bg-gray-50">
            <h3 className="font-semibold">Script-to-Video</h3>
            <p className="text-sm text-gray-600">Turn scripts into videos instantly.</p>
        </button>
      </div>
      
      {statusMessage && (
        <div className={`mb-4 p-3 rounded text-sm ${statusMessage.type === 'success' ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/40' : 'bg-red-900/40 text-red-300 border border-red-500/40'}`}>
          {statusMessage.text}
        </div>
      )}

      <div className="p-8 border-2 border-dashed rounded text-center text-gray-500">
        <p>TrueArtAvatar VidRush Editor Canvas</p>
      </div>
    </div>
  );
};

export default VidRushStudio;
