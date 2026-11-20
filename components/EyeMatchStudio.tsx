import React, { useState, useRef } from 'react';
import { Upload, Eye, Zap } from 'lucide-react';

const EyeMatchStudio: React.FC = () => {
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => setBaseImage(e.target?.result as string);
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  const handleAnalyze = () => {
    setLoading(true);
    setResult(null);
    // Placeholder for AI eye analysis
    setTimeout(() => {
        setLoading(false);
        setResult('Based on our AI analysis, your iris has a distinctive mix of hazel and green tones. Recommended lens color: Honey Amber or Subtle Gray.');
    }, 3000);
  };

  return (
    <div className="p-8 bg-gray-950 min-h-screen text-gray-100">
      <h1 className="text-3xl font-bold mb-8">EyeMatch AI</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg transition-colors"
          >
            <Upload size={20} /> Upload Eye Photo
          </button>
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
          
          {baseImage && (
            <button 
              onClick={handleAnalyze} 
              disabled={loading} 
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white p-3 rounded-lg transition-colors"
            >
              <Zap size={20} /> {loading ? 'Analyzing...' : 'Analyze Iris'}
            </button>
          )}
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg flex flex-col items-center justify-center">
          {baseImage ? (
            <img src={baseImage} alt="Eye" className="max-w-full h-auto rounded shadow-lg" />
          ) : (
            <div className="text-gray-500">Upload a clear photo of an eye</div>
          )}
          {result && (
              <div className="mt-6 p-4 bg-gray-700 rounded-lg text-sm flex items-start gap-2">
                  <Eye className="text-blue-400 mt-0.5" size={16}/>
                  {result}
              </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default EyeMatchStudio;
