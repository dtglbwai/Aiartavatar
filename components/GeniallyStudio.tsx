import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const GeniallyStudio: React.FC = () => {
  const [selectedType, setSelectedType] = useState('Presentation');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleCreate = async () => {
    setIsProcessing(true);
    setStatusMessage(null);
    const result = await studioService.processRequest('GeniallyStudio', 'Create', { type: selectedType });
    setIsProcessing(false);
    if (result.success) {
        setStatusMessage({ type: 'success', text: `${selectedType} project created.` });
    } else {
        setStatusMessage({ type: 'error', text: `Error: ${result.error}` });
    }
  };
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">TrueArtAvatar InteractX Studio</h1>
      <p className="mb-6 text-gray-600">Create interactive presentations, infographics, and more.</p>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {['Presentation', 'Infographic', 'Gamification', 'Interactive Image'].map(type => (
            <button 
                key={type}
                onClick={() => setSelectedType(type)}
                className={`p-4 border rounded shadow ${selectedType === type ? 'bg-blue-100 border-blue-500' : 'hover:bg-gray-50'}`}
            >
                {type}
            </button>
        ))}
      </div>
      
      <div className="p-8 border-2 border-dashed rounded text-center text-gray-500">
        <p>Editor Canvas for {selectedType}</p>
        <p className="text-sm mt-2">Drag and drop interactive elements here.</p>
        <button 
            onClick={handleCreate}
            disabled={isProcessing}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
            {isProcessing ? 'Creating...' : 'Create Project'}
        </button>
        {statusMessage && (
          <div className={`mt-4 p-3 rounded text-sm ${statusMessage.type === 'success' ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/40' : 'bg-red-900/40 text-red-300 border border-red-500/40'}`}>
            {statusMessage.text}
          </div>
        )}
      </div>
    </div>
  );
};

export default GeniallyStudio;
