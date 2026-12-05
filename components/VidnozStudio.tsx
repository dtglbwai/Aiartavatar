import React, { useState } from 'react';
import { ChatMode } from '../types';

interface VidnozStudioProps {
  onGenerate: (brief: any) => void;
  isSending: boolean;
}

const VidnozStudio: React.FC<VidnozStudioProps> = ({ onGenerate, isSending }) => {
  const [script, setScript] = useState('');
  const [avatar, setAvatar] = useState('professional_man');
  const [template, setTemplate] = useState('modern_minimal');

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white p-6">
      <h2 className="text-3xl font-bold mb-6">TrueArtAvatar TalkCast Studio</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <h3 className="text-lg font-semibold mb-4">Content Settings</h3>
            <textarea 
                value={script} 
                onChange={e => setScript(e.target.value)} 
                className="w-full h-32 p-3 bg-slate-900 rounded-lg border border-slate-600 mb-4"
                placeholder="Enter script for your AI video..."
            />
            <label className="block text-sm mb-2">Select Avatar</label>
            <select value={avatar} onChange={e => setAvatar(e.target.value)} className="w-full p-2 bg-slate-700 rounded mb-4">
                <option value="professional_man">Professional Man</option>
                <option value="professional_woman">Professional Woman</option>
            </select>
            <label className="block text-sm mb-2">Select Template</label>
            <select value={template} onChange={e => setTemplate(e.target.value)} className="w-full p-2 bg-slate-700 rounded">
                <option value="modern_minimal">Modern Minimal</option>
                <option value="dark_corporate">Dark Corporate</option>
            </select>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex flex-col justify-center items-center">
            <div className="w-full aspect-video bg-slate-950 rounded-lg mb-6 flex items-center justify-center border-2 border-dashed border-slate-600 text-slate-500">
                Preview Area
            </div>
            <button 
                onClick={() => onGenerate({ script, avatar, template })}
                disabled={isSending || !script}
                className="w-full p-4 bg-indigo-600 rounded-lg font-bold hover:bg-indigo-700 transition"
            >
                {isSending ? 'Generating Video...' : 'Generate AI Video'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default VidnozStudio;
