import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const KlingMotionStudio: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    const result = await studioService.processRequest('KlingMotionStudio', 'Generate', { hasFile: !!file });
    setIsGenerating(false);
    if (result.success) {
        console.log('TrueArtAvatar KinMotion generation initiated!');
    } else {
        console.warn(`Error: ${result.error}`);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">TrueArtAvatar KinMotion Control</h1>
      <p className="mb-6 text-gray-400">Create smooth cinematic AI videos with advanced motion control.</p>
      
      <div className="p-4 border rounded shadow">
        <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Upload Image</label>
            <input 
                type="file" 
                onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                className="w-full p-2 border rounded" 
            />
        </div>
        <button 
            onClick={handleGenerate} 
            disabled={isGenerating}
            className="w-full bg-indigo-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
            {isGenerating ? 'Generating Video...' : 'Generate Motion Video'}
        </button>
      </div>
    </div>
  );
};

export default KlingMotionStudio;
