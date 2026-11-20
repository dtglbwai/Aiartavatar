import React, { useState } from 'react';
import { AudienceBrief } from '../types';

interface AudienceGrowthStudioProps {
    onGenerate: (brief: AudienceBrief) => void;
    isSending: boolean;
}

const AudienceGrowthStudio: React.FC<AudienceGrowthStudioProps> = ({ onGenerate, isSending }) => {
    const [brief, setBrief] = useState<AudienceBrief>({ niche: '', topic: '' });

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">Audience Growth Studio</h2>
            <div className="space-y-4">
                <input value={brief.niche} onChange={e => setBrief({...brief, niche: e.target.value})} className="w-full p-2 bg-gray-700 rounded-lg" placeholder="Niche" />
                <input value={brief.topic} onChange={e => setBrief({...brief, topic: e.target.value})} className="w-full p-2 bg-gray-700 rounded-lg" placeholder="Video Topic" />
                <button onClick={() => onGenerate(brief)} disabled={isSending} className="w-full p-3 bg-gradient-to-r from-green-600 to-teal-600 rounded-lg font-bold">
                    {isSending ? 'Generating Strategy...' : 'Generate Audience Strategy'}
                </button>
            </div>
        </div>
    );
};

export default AudienceGrowthStudio;
