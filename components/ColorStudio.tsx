import React, { useState } from 'react';
import { ColorBrief } from '../types';

interface ColorStudioProps {
    onGenerate: (brief: ColorBrief) => void;
    isSending: boolean;
}

const ColorStudio: React.FC<ColorStudioProps> = ({ onGenerate, isSending }) => {
    const [query, setQuery] = useState<string>('');

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">Color Studio</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Search Colors</label>
                    <input 
                        value={query} 
                        onChange={e => setQuery(e.target.value)} 
                        className="w-full p-2 bg-gray-700 rounded-lg"
                        placeholder="e.g., sunset, forest, ocean"
                    />
                </div>
                <button 
                    onClick={() => onGenerate({ query })} 
                    disabled={isSending || !query}
                    className="w-full p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg font-bold"
                >
                    {isSending ? 'Generating...' : 'Search Colors'}
                </button>
            </div>
        </div>
    );
};

export default ColorStudio;
