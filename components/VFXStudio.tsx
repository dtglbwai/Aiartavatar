import React, { useState } from 'react';

interface VFXStudioProps {
  onGenerate: (data: any) => void;
}

const VFXStudio: React.FC<VFXStudioProps> = ({ onGenerate }) => {
  const [pipeline, setPipeline] = useState('compositing');

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <h2 className="text-2xl font-black italic tracking-tighter mb-8">VFX & PIPELINE STUDIO</h2>
      
      <div className="grid grid-cols-1 gap-4">
        <button onClick={() => setPipeline('compositing')} className={`p-4 rounded-xl ${pipeline === 'compositing' ? 'bg-blue-900' : 'bg-gray-800'}`}>Compositing & Keying</button>
        <button onClick={() => setPipeline('color')} className={`p-4 rounded-xl ${pipeline === 'color' ? 'bg-purple-900' : 'bg-gray-800'}`}>Color Management (OCIO)</button>
        <button onClick={() => setPipeline('generative')} className={`p-4 rounded-xl ${pipeline === 'generative' ? 'bg-emerald-900' : 'bg-gray-800'}`}>Generative VFX (Creative Code)</button>
      </div>
      
      <button 
            onClick={() => onGenerate({ pipeline })}
            className="mt-8 w-full py-3 bg-cyan-600 rounded-lg font-bold hover:bg-cyan-700"
        >
            Execute Pipeline Task
        </button>
    </div>
  );
};

export default VFXStudio;
