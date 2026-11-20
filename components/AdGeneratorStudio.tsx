import React, { useState } from 'react';

const AdGeneratorStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Ad Generator</h1>
      <p className="mb-6 text-gray-600">Convert your cinematic assets into marketing ad creatives.</p>
      
      <div className="p-4 border rounded shadow">
        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} className="w-full p-2 border rounded" placeholder="Describe product/ad goal..." />
        <button className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">Generate Ad Creative</button>
      </div>
    </div>
  );
};

export default AdGeneratorStudio;
