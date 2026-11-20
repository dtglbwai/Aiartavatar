import React, { useState } from 'react';

interface RiteshGuptaCartoonProps {
  onGenerate: (prompt: string) => void;
}

const RiteshGuptaCartoon: React.FC<RiteshGuptaCartoonProps> = ({ onGenerate }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onGenerate(prompt);
    }
  };

  const isFormValid = prompt.trim() !== '';

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-2xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Ritesh Gupta Cartoon Generator</h1>
          <p className="text-md text-gray-400 mt-2">Create a fun cartoon for a Facebook post!</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cartoon-prompt" className="block text-sm font-medium text-gray-300 mb-1">
              Describe what Ritesh should be doing:
            </label>
            <textarea
              id="cartoon-prompt"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="e.g., 'riding a unicorn on a rainbow', 'presenting a keynote speech to aliens'"
              rows={4}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="pt-4">
             <button
              type="submit"
              disabled={!isFormValid}
              className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              Generate Cartoon
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RiteshGuptaCartoon;
