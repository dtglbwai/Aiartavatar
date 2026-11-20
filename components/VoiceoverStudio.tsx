import React, { useState } from 'react';

interface VoiceoverStudioProps {
  onGenerate: (data: any) => void;
}

const VoiceoverStudio: React.FC<VoiceoverStudioProps> = ({ onGenerate }) => {
  const [model, setModel] = useState<'chattts' | 'f5tts' | 'xtts'>('chattts');

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <h2 className="text-2xl font-black italic tracking-tighter mb-8">VOICEOVER & TTS STUDIO</h2>
      
      <div className="grid grid-cols-1 gap-4 mb-8">
        <button onClick={() => setModel('chattts')} className={`p-4 rounded-xl ${model === 'chattts' ? 'bg-sky-900' : 'bg-gray-800'}`}>ChatTTS (Conversational)</button>
        <button onClick={() => setModel('f5tts')} className={`p-4 rounded-xl ${model === 'f5tts' ? 'bg-violet-900' : 'bg-gray-800'}`}>F5-TTS (Flow Matching)</button>
        <button onClick={() => setModel('xtts')} className={`p-4 rounded-xl ${model === 'xtts' ? 'bg-rose-900' : 'bg-gray-800'}`}>XTTS v2 (Cloning)</button>
      </div>
      
      <button 
            onClick={() => onGenerate({ model })}
            className="mt-8 w-full py-3 bg-sky-600 rounded-lg font-bold hover:bg-sky-700"
        >
            Generate Voiceover
        </button>
    </div>
  );
};

export default VoiceoverStudio;
