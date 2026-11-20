import React, { useState, useRef } from 'react';
import { Upload, User, Zap } from 'lucide-react';

const FaceMatchStudio: React.FC = () => {
  const [image1, setImage1] = useState<string | null>(null);
  const [image2, setImage2] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileInputRef1 = useRef<HTMLInputElement>(null);
  const fileInputRef2 = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>, setImage: React.Dispatch<React.SetStateAction<string | null>>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => setImage(e.target?.result as string);
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  const handleMatch = () => {
    setLoading(true);
    setResult(null);
    // Placeholder for AI face matching
    setTimeout(() => {
        setLoading(false);
        setResult('Faces matched successfully! Similarity score: 98.4%.');
    }, 3000);
  };

  return (
    <div className="p-8 bg-gray-950 min-h-screen text-gray-100">
      <h1 className="text-3xl font-bold mb-8">Face Match AI</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <button onClick={() => fileInputRef1.current?.click()} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg">
            <Upload size={20} /> Upload Image 1
          </button>
          <input type="file" ref={fileInputRef1} onChange={(e) => handleImageUpload(e, setImage1)} className="hidden" accept="image/*" />
          {image1 && <img src={image1} alt="Face 1" className="max-w-full h-auto rounded" />}
        </div>
        
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <button onClick={() => fileInputRef2.current?.click()} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg">
            <Upload size={20} /> Upload Image 2
          </button>
          <input type="file" ref={fileInputRef2} onChange={(e) => handleImageUpload(e, setImage2)} className="hidden" accept="image/*" />
          {image2 && <img src={image2} alt="Face 2" className="max-w-full h-auto rounded" />}
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg flex flex-col items-center justify-center space-y-4">
            {image1 && image2 && (
                <button 
                  onClick={handleMatch} 
                  disabled={loading} 
                  className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white p-3 rounded-lg"
                >
                  <Zap size={20} /> {loading ? 'Matching...' : 'Match Faces'}
                </button>
            )}
            {result && (
                <div className="p-4 bg-gray-700 rounded-lg text-sm flex items-start gap-2">
                    <User className="text-emerald-400 mt-0.5" size={16}/>
                    {result}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
export default FaceMatchStudio;
