import React, { useState, useRef } from 'react';
import { Upload, Download, Type, Palette } from 'lucide-react';

const MemeStudio: React.FC = () => {
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [topText, setTopText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => setBaseImage(e.target?.result as string);
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  return (
    <div className="p-8 bg-gray-950 min-h-screen text-gray-100">
      <h1 className="text-3xl font-bold mb-8">Meme Generator</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Editor */}
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg transition-colors"
          >
            <Upload size={20} /> Upload Base Image
          </button>
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />

          <div className="space-y-2">
            <label className="text-sm text-gray-400 flex items-center gap-2"><Type size={16}/> Top Text</label>
            <input type="text" value={topText} onChange={(e) => setTopText(e.target.value)} className="w-full p-2 bg-gray-700 rounded text-white" placeholder="Top Text" />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-gray-400 flex items-center gap-2"><Type size={16}/> Bottom Text</label>
            <input type="text" value={bottomText} onChange={(e) => setBottomText(e.target.value)} className="w-full p-2 bg-gray-700 rounded text-white" placeholder="Bottom Text" />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm text-gray-400 flex items-center gap-2"><Palette size={16}/> Text Color</label>
            <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-full h-10 rounded cursor-pointer" />
          </div>
        </div>

        {/* Preview */}
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg flex flex-col items-center justify-center relative overflow-hidden">
          {baseImage ? (
            <div className="relative">
              <img src={baseImage} alt="Meme Base" className="max-w-full h-auto rounded" />
              <div className="absolute top-0 w-full p-4 text-center text-4xl font-black uppercase tracking-wider drop-shadow-lg" style={{ color: textColor }}>{topText}</div>
              <div className="absolute bottom-0 w-full p-4 text-center text-4xl font-black uppercase tracking-wider drop-shadow-lg" style={{ color: textColor }}>{bottomText}</div>
            </div>
          ) : (
            <div className="text-gray-500">Upload an image to start</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemeStudio;
