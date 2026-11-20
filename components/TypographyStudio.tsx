import React, { useState } from 'react';

interface TypographyStudioProps {
  onGenerate: (brief: any) => void;
}

const TypographyStudio: React.FC<TypographyStudioProps> = ({ onGenerate }) => {
  const [text, setText] = useState('Type your headline');
  const [font, setFont] = useState('Inter');
  const [size, setSize] = useState(48);
  const [tracking, setTracking] = useState(0);

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <h2 className="text-2xl font-black italic tracking-tighter mb-8">TYPOGRAPHY STUDIO</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            className="w-full p-4 bg-gray-800 rounded-lg text-white"
            rows={3}
          />
          <div className="flex gap-4">
            <select value={font} onChange={e => setFont(e.target.value)} className="bg-gray-800 p-2 rounded">
              <option>Inter</option>
              <option>Space Grotesk</option>
              <option>JetBrains Mono</option>
            </select>
            <input type="number" value={size} onChange={e => setSize(Number(e.target.value))} className="bg-gray-800 p-2 rounded w-20" />
          </div>
          <button 
            onClick={() => onGenerate({ text, font, size, tracking })}
            className="w-full py-3 bg-blue-600 rounded-lg font-bold hover:bg-blue-700"
          >
            Apply & Generate Style
          </button>
        </div>
        
        <div className="bg-gray-800 p-8 rounded-xl flex items-center justify-center border border-gray-700">
          <div style={{ fontFamily: font, fontSize: `${size}px`, letterSpacing: `${tracking}px` }} className="text-white">
            {text}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypographyStudio;
