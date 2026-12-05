import React, { useState, useRef } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Camera, Upload, Zap } from 'lucide-react';

const PhotoroomStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('Remove Background');
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => setImage(e.target?.result as string);
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  return (
    <StudioBase mode={ChatMode.PHOTOROOM_STUDIO} title="TrueArtAvatar CutoutPro Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 bg-gray-700 p-3 rounded-lg hover:bg-gray-600"
          >
            <Upload size={20} /> {image ? 'Change Image' : 'Upload Image for Editing'}
          </button>
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
          {image && <img src={image} alt="Source" className="max-w-full h-auto rounded" />}
          
          <button 
            onClick={() => handleGenerate(prompt)} 
            disabled={loading || !image} 
            className="w-full flex items-center justify-center gap-2 bg-green-600 p-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            <Camera size={20} /> {loading ? 'Processing...' : 'Remove Background'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default PhotoroomStudio;
