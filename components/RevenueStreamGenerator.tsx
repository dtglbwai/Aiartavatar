import React, { useState } from 'react';
import { RevenueBrief } from '../types';

interface RevenueStreamGeneratorProps {
    onGenerate: (brief: RevenueBrief) => void;
    isSending: boolean;
}

const RevenueStreamGenerator: React.FC<RevenueStreamGeneratorProps> = ({ onGenerate, isSending }) => {
    const [brief, setBrief] = useState<RevenueBrief>({ niche: '', existingIncomeStreams: [] });

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">Revenue Stream Generator</h2>
            <div className="space-y-4">
                <input value={brief.niche} onChange={e => setBrief({...brief, niche: e.target.value})} className="w-full p-2 bg-gray-700 rounded-lg" placeholder="Niche" />
                <button onClick={() => onGenerate(brief)} disabled={isSending} className="w-full p-3 bg-gradient-to-r from-red-600 to-pink-600 rounded-lg font-bold">
                    {isSending ? 'Generating Ideas...' : 'Generate New Revenue Streams'}
                </button>
            </div>
        </div>
    );
};

export default RevenueStreamGenerator;
