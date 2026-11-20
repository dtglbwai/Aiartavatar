import React, { useState } from 'react';
import { MonetizationBrief } from '../types';

interface MonetizationTrackerProps {
    onGenerate: (brief: MonetizationBrief) => void;
    isSending: boolean;
}

const MonetizationTracker: React.FC<MonetizationTrackerProps> = ({ onGenerate, isSending }) => {
    const [brief, setBrief] = useState<MonetizationBrief>({ subscribers: 0, watchHours: 0 });

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">Monetization Tracker</h2>
            <div className="space-y-4">
                <input type="number" value={brief.subscribers} onChange={e => setBrief({...brief, subscribers: parseInt(e.target.value)})} className="w-full p-2 bg-gray-700 rounded-lg" placeholder="Current Subscribers" />
                <input type="number" value={brief.watchHours} onChange={e => setBrief({...brief, watchHours: parseInt(e.target.value)})} className="w-full p-2 bg-gray-700 rounded-lg" placeholder="Current Watch Hours" />
                <button onClick={() => onGenerate(brief)} disabled={isSending} className="w-full p-3 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-lg font-bold">
                    {isSending ? 'Analyzing...' : 'Check Monetization Status'}
                </button>
            </div>
        </div>
    );
};

export default MonetizationTracker;
