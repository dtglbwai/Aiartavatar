import React, { useState } from 'react';

const PosterAgent: React.FC = () => {
  const [product, setProduct] = useState('');
  const [platform, setPlatform] = useState('instagram');

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Poster Agent</h1>
      <p className="mb-6 text-gray-600">Static layout generation for advertisements.</p>
      
      <div className="space-y-4 mb-6">
        <input value={product} onChange={e => setProduct(e.target.value)} placeholder="Product Name" className="w-full p-2 border rounded" />
        <select value={platform} onChange={e => setPlatform(e.target.value)} className="w-full p-2 border rounded">
            <option value="instagram">TrueArtAvatar Feed Poster (4:5)</option>
            <option value="facebook">TrueArtAvatar Banner Card (16:9)</option>
            <option value="pinterest">TrueArtAvatar Pin Grid (2:3)</option>
        </select>
      </div>

      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">Generate Poster</button>
    </div>
  );
};

export default PosterAgent;
