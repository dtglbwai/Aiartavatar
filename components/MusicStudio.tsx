import React, { useState } from 'react';
import { MusicCompositionBrief, MusicGenre, MusicMood } from '../types';

interface MusicStudioProps {
    onGenerate: (brief: MusicCompositionBrief) => void;
    isSending: boolean;
}

const MusicStudio: React.FC<MusicStudioProps> = ({ onGenerate, isSending }) => {
    const [songTitle, setSongTitle] = useState('');
    const [genre, setGenre] = useState<MusicGenre>(MusicGenre.POP);
    const [mood, setMood] = useState<MusicMood>(MusicMood.HAPPY_UPBEAT);
    const [instrumentation, setInstrumentation] = useState('');
    const [tempo, setTempo] = useState('120 BPM');
    const [theme, setTheme] = useState('');

    const handleGenerate = async () => {
        const response = await fetch('/api/music', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ songTitle, genre, mood, instrumentation, tempo, theme })
        });
        if (response.ok) {
            onGenerate({ songTitle, genre, mood, instrumentation, tempo, theme });
        }
    };

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">Music Studio</h2>
            <div className="space-y-4">
                <input 
                    value={songTitle} 
                    onChange={e => setSongTitle(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                    placeholder="Song Title"
                />
                <textarea 
                    value={theme} 
                    onChange={e => setTheme(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                    placeholder="What is the song about? (Theme)"
                />
                <select 
                    value={genre} 
                    onChange={e => setGenre(e.target.value as MusicGenre)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                >
                    {Object.values(MusicGenre).map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                <select 
                    value={mood} 
                    onChange={e => setMood(e.target.value as MusicMood)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                >
                    {Object.values(MusicMood).map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <input 
                    value={instrumentation} 
                    onChange={e => setInstrumentation(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                    placeholder="Instrumentation (e.g., piano, synth, drums)"
                />
                <input 
                    value={tempo} 
                    onChange={e => setTempo(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                    placeholder="Tempo (e.g., 120 BPM)"
                />
                <button 
                    onClick={handleGenerate} 
                    disabled={isSending || !songTitle || !theme}
                    className="w-full p-3 bg-gradient-to-r from-blue-600 to-green-600 rounded-lg font-bold"
                >
                    {isSending ? 'Composing...' : 'Generate Music'}
                </button>
            </div>
        </div>
    );
};

export default MusicStudio;
