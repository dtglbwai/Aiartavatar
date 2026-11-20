import React, { useState } from 'react';

const ApparelAgent: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Apparel Agent</h1>
      <p className="mb-6 text-gray-600">Clothing try-on simulations and style analysis.</p>
      
      <div className="border-2 border-dashed border-gray-300 p-8 rounded-lg text-center mb-6">
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mb-4" />
          <p className="text-sm text-gray-500">Upload garment or model photo</p>
      </div>

      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">Simulate Try-on</button>
    </div>
  );
};

export default ApparelAgent;
