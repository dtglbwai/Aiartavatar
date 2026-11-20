import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const VidRushStudio: React.FC = () => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleGenerate = async (type: string) => {
    setIsProcessing(true);
    const result = await studioService.processRequest('VidRushStudio', 'Generate', { type });
    setIsProcessing(false);
    if (result.success) {
        alert(`${type} generation initiated!`);
    } else {
        alert(`Error: ${result.error}`);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">VidRush AI Studio</h1>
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
      
      <div className="p-8 border-2 border-dashed rounded text-center text-gray-500">
        <p>VidRush Editor Canvas</p>
      </div>
    </div>
  );
};

export default VidRushStudio;
