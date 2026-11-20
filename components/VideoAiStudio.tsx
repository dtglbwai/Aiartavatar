import React, { useState } from 'react';
import { VideoAiBrief } from '../types';

interface VideoAiStudioProps {
    onGenerate: (brief: VideoAiBrief) => void;
    isSending: boolean;
}

const VideoAiStudio: React.FC<VideoAiStudioProps> = ({ onGenerate, isSending }) => {
    const [script, setScript] = useState('');
    const [style, setStyle] = useState('cinematic');

    const handleGenerate = () => {
        onGenerate({ script, style });
    };

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">AI Video Studio</h2>
            <div className="space-y-4">
                <textarea 
                    value={script} 
                    onChange={e => setScript(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg h-32"
                    placeholder="Enter script for video generation..."
                />
                <select 
                    value={style} 
                    onChange={e => setStyle(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                >
                    {['cinematic', 'fast_paced', 'minimalist', 'retro_vhs'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button 
                    onClick={handleGenerate} 
                    disabled={isSending || !script}
                    className="w-full p-3 bg-gradient-to-r from-red-600 to-orange-600 rounded-lg font-bold"
                >
                    {isSending ? 'Generating Video...' : 'Generate Video'}
                </button>
            </div>
        </div>
    );
};

export default VideoAiStudio;
