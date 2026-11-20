import React, { useState } from 'react';

const VideoAgent: React.FC = () => {
  const [script, setScript] = useState('');
  const [style, setStyle] = useState('cinematic');

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Video Agent</h1>
      <p className="mb-6 text-gray-600">Cinematic ad construction workspace.</p>
      
      <div className="space-y-4 mb-6">
        <textarea value={script} onChange={e => setScript(e.target.value)} placeholder="Ad Script" className="w-full p-2 border rounded h-32" />
        <select value={style} onChange={e => setStyle(e.target.value)} className="w-full p-2 border rounded">
            <option value="cinematic">Cinematic</option>
            <option value="minimalist">Minimalist</option>
            <option value="energetic">Energetic</option>
        </select>
      </div>

      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">Construct Video</button>
    </div>
  );
};

export default VideoAgent;
