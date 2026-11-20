import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const GeniallyStudio: React.FC = () => {
  const [selectedType, setSelectedType] = useState('Presentation');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCreate = async () => {
    setIsProcessing(true);
    const result = await studioService.processRequest('GeniallyStudio', 'Create', { type: selectedType });
    setIsProcessing(false);
    if (result.success) {
        alert(`${selectedType} project created!`);
    } else {
        alert(`Error: ${result.error}`);
    }
  };
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Genially Studio</h1>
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
      </div>
    </div>
  );
};

export default GeniallyStudio;
