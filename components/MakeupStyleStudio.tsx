import React, { useState } from 'react';

interface MakeupStyleStudioProps {
  onGenerate: (data: any) => void;
}

const MakeupStyleStudio: React.FC<MakeupStyleStudioProps> = ({ onGenerate }) => {
  const [style, setStyle] = useState('cinematic');

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <h2 className="text-2xl font-black italic tracking-tighter mb-8">MAKEUP & AESTHETIC STUDIO</h2>
      
      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => setStyle('horror')} className={`p-4 rounded-xl ${style === 'horror' ? 'bg-red-900' : 'bg-gray-800'}`}>Horror/FX</button>
        <button onClick={() => setStyle('period')} className={`p-4 rounded-xl ${style === 'period' ? 'bg-amber-900' : 'bg-gray-800'}`}>Period/Vintage</button>
        <button onClick={() => setStyle('editorial')} className={`p-4 rounded-xl ${style === 'editorial' ? 'bg-blue-900' : 'bg-gray-800'}`}>Editorial</button>
        <button onClick={() => setStyle('natural')} className={`p-4 rounded-xl ${style === 'natural' ? 'bg-emerald-900' : 'bg-gray-800'}`}>Natural/Clean</button>
      </div>
      
      <button 
            onClick={() => onGenerate({ style })}
            className="mt-8 w-full py-3 bg-pink-600 rounded-lg font-bold hover:bg-pink-700"
        >
            Apply Aesthetic Palette
        </button>
    </div>
  );
};

export default MakeupStyleStudio;
