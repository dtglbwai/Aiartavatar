import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { FileText } from 'lucide-react';

const AdCopyStudio: React.FC = () => {
  const [product, setProduct] = useState('');

  return (
    <StudioBase mode={ChatMode.AD_COPY_STUDIO} title="TrueArtAvatar AdCopy Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <textarea 
            value={product} 
            onChange={e => setProduct(e.target.value)} 
            className="w-full h-32 p-4 bg-gray-700 rounded-lg text-white" 
            placeholder="Describe your product for ad copy..." 
          />
          <button 
            onClick={() => handleGenerate(`Generate compelling ad copy for: ${product}`)} 
            disabled={loading} 
            className="w-full flex items-center justify-center gap-2 bg-blue-600 p-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-600"
          >
            <FileText size={20} /> {loading ? 'Generating...' : 'Generate Ad Copy'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default AdCopyStudio;
