import React, { useState } from 'react';

interface CalligraphyStudioProps {
  onGenerate: (data: any) => void;
}

const CalligraphyStudio: React.FC<CalligraphyStudioProps> = ({ onGenerate }) => {
  const [text, setText] = useState('');
  const [style, setStyle] = useState('italic');

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <h2 className="text-2xl font-black italic tracking-tighter mb-8">CALLIGRAPHY STUDIO</h2>
      
      <div className="space-y-4">
        <input 
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Enter text..."
          className="w-full p-4 bg-gray-800 rounded-lg text-white"
        />
        <select value={style} onChange={e => setStyle(e.target.value)} className="w-full p-4 bg-gray-800 rounded-lg text-white">
            <option value="italic">Italic</option>
            <option value="gothic">Gothic</option>
            <option value="copperplate">Copperplate</option>
        </select>
        <button 
            onClick={() => onGenerate({ text, style })}
            className="w-full py-3 bg-amber-600 rounded-lg font-bold hover:bg-amber-700"
        >
            Generate Calligraphy
        </button>
      </div>
    </div>
  );
};

export default CalligraphyStudio;
