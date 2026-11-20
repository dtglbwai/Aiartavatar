import React, { useState } from 'react';

const TripoAiStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
        setIsGenerating(false);
        alert('3D model generation requested!');
    }, 2000);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">TripoAI 3D Generator</h1>
      <p className="mb-6 text-gray-600">Turn text or images into high-quality 3D models.</p>
      
      <div className="p-4 border rounded shadow">
        <textarea 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)} 
            className="w-full p-2 border rounded" 
            placeholder="Describe the 3D model you want to create..." 
        />
        <button 
            onClick={handleGenerate} 
            disabled={isGenerating}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
            {isGenerating ? 'Generating...' : 'Generate 3D Model'}
        </button>
      </div>
    </div>
  );
};

export default TripoAiStudio;
