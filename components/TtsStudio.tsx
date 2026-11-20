import React, { useState } from 'react';
import { TtsBrief } from '../types';

interface TtsStudioProps {
    onGenerate: (brief: TtsBrief) => void;
    isSending: boolean;
}

const TtsStudio: React.FC<TtsStudioProps> = ({ onGenerate, isSending }) => {
    const [text, setText] = useState('');
    const [voice, setVoice] = useState('Puck');

    const handleGenerate = async () => {
        const response = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, voice })
        });
        if (response.ok) {
            onGenerate({ text, voice });
        }
    };

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">TTS Studio</h2>
            <div className="space-y-4">
                <textarea 
                    value={text} 
                    onChange={e => setText(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg h-32"
                    placeholder="Enter text to convert to speech..."
                />
                <select 
                    value={voice} 
                    onChange={e => setVoice(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                >
                    {['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
                <button 
                    onClick={handleGenerate} 
                    disabled={isSending || !text}
                    className="w-full p-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg font-bold"
                >
                    {isSending ? 'Converting...' : 'Generate Speech'}
                </button>
            </div>
        </div>
    );
};

export default TtsStudio;
