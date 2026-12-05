import React, { useState } from 'react';

const HardwareRegistryStudio: React.FC = () => {
  const [detectedHardware, setDetectedHardware] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const simulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
        setDetectedHardware(['Cinema 35 RAW Camera Body', 'TrueArtAvatar Tensor Neural GPU', 'TrueArtAvatar DeckLink 8K Capture']);
        setIsScanning(false);
    }, 2000);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Hardware Registry</h1>
      <p className="mb-6 text-gray-600">Register and identify cinema hardware for AI-driven production optimization.</p>
      
      <button 
        onClick={simulateScan} 
        disabled={isScanning}
        className="mb-6 bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {isScanning ? 'Scanning...' : 'Scan for Hardware'}
      </button>

      {detectedHardware.length > 0 && (
        <div className="p-4 border rounded shadow">
            <h2 className="text-lg font-semibold mb-2">Identified Hardware</h2>
            <ul className="list-disc pl-5">
                {detectedHardware.map(item => <li key={item}>{item} - <span className="text-green-600 font-bold">AI Modulated</span></li>)}
            </ul>
            <p className="mt-4 text-sm text-gray-500">AI tools are now calibrated for optimal performance with your hardware.</p>
        </div>
      )}
    </div>
  );
};

export default HardwareRegistryStudio;
