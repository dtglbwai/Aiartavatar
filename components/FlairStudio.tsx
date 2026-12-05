import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Camera, Upload } from 'lucide-react';

const FlairStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [file, setFile] = useState<File | null>(null);

  return (
    <StudioBase mode={ChatMode.FLAIR_STUDIO} title="TrueArtAvatar ProdStage Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <div className="border-2 border-dashed border-gray-600 p-8 text-center rounded-lg">
             <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" id="file-upload" />
             <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2 text-gray-400">
               <Upload size={32} />
               {file ? file.name : 'Upload Product Photo'}
             </label>
          </div>
          <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe background scene..." 
          />
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading || !file} 
            className="w-full flex items-center justify-center gap-2 bg-pink-600 p-3 rounded-lg hover:bg-pink-700 disabled:bg-gray-600"
          >
            <Camera size={20} /> {loading ? 'Generating...' : 'Create Scene'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default FlairStudio;
