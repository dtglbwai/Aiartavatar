import React, { useState } from 'react';

interface WinningHunterStudioProps {
  onBack: () => void;
}

const WinningHunterStudio: React.FC<WinningHunterStudioProps> = ({ onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="flex flex-col items-center justify-center p-8 text-gray-200">
      <h2 className="text-3xl font-bold mb-6">TrueArtAvatar TrendHunt Studio</h2>
      <div className="w-full max-w-2xl bg-gray-800 p-6 rounded-lg border border-gray-700">
        <input 
            type="text" 
            placeholder="Search for winning products..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-3 rounded bg-gray-900 border border-gray-600 mb-4"
        />
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
            Search
        </button>
      </div>
    </div>
  );
};

export default WinningHunterStudio;
