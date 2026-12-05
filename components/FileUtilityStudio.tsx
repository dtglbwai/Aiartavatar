import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { FileUp, Info, Trash2 } from 'lucide-react';

const FileUtilityStudio: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);

  const getFileInfo = () => {
    if (!file) return null;
    return {
      name: file.name,
      size: (file.size / 1024).toFixed(2) + ' KB',
      type: file.type || 'Unknown'
    };
  };

  const fileInfo = getFileInfo();

  return (
    <StudioBase mode={ChatMode.FILE_UTILITY_STUDIO} title="TrueArtAvatar FileOps Studio">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
        <label className="block p-3 bg-gray-700 rounded-lg text-white text-center cursor-pointer hover:bg-gray-600">
          <FileUp className="inline mr-2" /> Select File
          <input 
            type="file"
            onChange={e => setFile(e.target.files?.[0] || null)} 
            className="hidden" 
          />
        </label>
        
        {fileInfo && (
          <div className="bg-gray-900 p-4 rounded-lg border border-gray-600">
            <h3 className="font-semibold flex items-center gap-2"><Info size={16} /> File Details</h3>
            <p><strong>Name:</strong> {fileInfo.name}</p>
            <p><strong>Size:</strong> {fileInfo.size}</p>
            <p><strong>Type:</strong> {fileInfo.type}</p>
            <button 
              onClick={() => setFile(null)}
              className="mt-4 flex items-center gap-2 text-red-400 hover:text-red-300"
            >
              <Trash2 size={16} /> Clear Selection
            </button>
          </div>
        )}
      </div>
    </StudioBase>
  );
};
export default FileUtilityStudio;
