import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const MagicHourStudio: React.FC = () => {
  const [selectedFeature, setSelectedFeature] = useState('Video Generation');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcess = async () => {
    setIsProcessing(true);
    const result = await studioService.processRequest('MagicHourStudio', 'Process', { feature: selectedFeature });
    setIsProcessing(false);
    if (result.success) {
        alert(`${selectedFeature} initiated!`);
    } else {
        alert(`Error: ${result.error}`);
    }
  };
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">MagicHour AI Studio</h1>
      <p className="mb-6 text-gray-600">AI-powered video creation and motion graphics.</p>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {['Video Generation', 'Motion Graphics', 'Face Swap', 'Style Transfer', 'Upscaling'].map(feature => (
            <button 
                key={feature}
                onClick={() => setSelectedFeature(feature)}
                className={`p-4 border rounded shadow ${selectedFeature === feature ? 'bg-purple-100 border-purple-500' : 'hover:bg-gray-50'}`}
            >
                {feature}
            </button>
        ))}
      </div>
      
      <div className="p-8 border-2 border-dashed rounded text-center text-gray-500">
        <p>MagicHour Interface for {selectedFeature}</p>
        <p className="text-sm mt-2">Upload your video/image to start magic.</p>
        <button 
            onClick={handleProcess}
            disabled={isProcessing}
            className="mt-4 bg-purple-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
            {isProcessing ? 'Processing...' : 'Run Magic'}
        </button>
      </div>
    </div>
  );
};

export default MagicHourStudio;
