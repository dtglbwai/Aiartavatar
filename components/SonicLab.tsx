
import React, { useState } from 'react';
import { AvailableVoices } from '../types';

interface SonicLabProps {
    onGenerate: (payload: { prompt: string; style: string; voice: AvailableVoices; useAutoLyrics: boolean; customLyrics?: string }) => void;
    isSending: boolean;
}

const STYLES = [
    'Pop', 'Hip Hop', 'Rock', 'R&B', 'Country', 'EDM', 'Jazz', 'Lofi', 'Metal', 'Synthwave'
];

const SonicLab: React.FC<SonicLabProps> = ({ onGenerate, isSending }) => {
    const [description, setDescription] = useState('');
    const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
    const [useAutoLyrics, setUseAutoLyrics] = useState(true);
    const [customLyrics, setCustomLyrics] = useState('');
    const [selectedVoice, setSelectedVoice] = useState<AvailableVoices>(AvailableVoices.Kore);

    const toggleStyle = (style: string) => {
        setSelectedStyles(prev => 
            prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]
        );
    };

    const handleSubmit = () => {
        const styleString = selectedStyles.join(', ');
        onGenerate({
            prompt: description,
            style: styleString,
            voice: selectedVoice,
            useAutoLyrics,
            customLyrics: useAutoLyrics ? undefined : customLyrics
        });
    };

    const isFormValid = (useAutoLyrics ? description.trim() !== '' : customLyrics.trim() !== '') && selectedStyles.length > 0;

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-orange-400">TrueArtAvatar SonicLab</h1>
                    <p className="text-md text-gray-400 mt-2">TrueArtAvatar Songwriter & Vocal Demo Generator</p>
                </div>

                <div className="space-y-6">
                    
                    {/* Input Mode Switch */}
                    <div className="flex justify-center bg-gray-800 rounded-lg p-1 w-fit mx-auto">
                        <button
                            onClick={() => setUseAutoLyrics(true)}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${useAutoLyrics ? 'bg-gray-700 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
                        >
                            Auto Lyrics
                        </button>
                        <button
                            onClick={() => setUseAutoLyrics(false)}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${!useAutoLyrics ? 'bg-gray-700 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
                        >
                            Custom Lyrics
                        </button>
                    </div>

                    {/* Main Input */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            {useAutoLyrics ? 'Describe your song' : 'Enter your lyrics'}
                        </label>
                        {useAutoLyrics ? (
                            <textarea
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="e.g., A catchy summer pop song about driving down the coast with friends..."
                                rows={3}
                                className="w-full p-3 bg-gray-700 rounded-lg resize-y focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                            />
                        ) : (
                            <textarea
                                value={customLyrics}
                                onChange={e => setCustomLyrics(e.target.value)}
                                placeholder="[Verse 1]&#10;Walking down the street..."
                                rows={6}
                                className="w-full p-3 bg-gray-700 rounded-lg resize-y focus:ring-2 focus:ring-orange-500 outline-none transition-all font-mono text-sm"
                            />
                        )}
                    </div>

                    {/* Style Selectors */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Select Genres / Vibes</label>
                        <div className="flex flex-wrap gap-2">
                            {STYLES.map(style => (
                                <button
                                    key={style}
                                    onClick={() => toggleStyle(style)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                                        selectedStyles.includes(style)
                                            ? 'bg-orange-500/20 border-orange-500 text-orange-400'
                                            : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                                    }`}
                                >
                                    {style}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Voice Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Vocal Style (AI Voice)</label>
                        <select
                            value={selectedVoice}
                            onChange={e => setSelectedVoice(e.target.value as AvailableVoices)}
                            className="w-full p-3 bg-gray-700 rounded-lg outline-none"
                        >
                            {Object.values(AvailableVoices).map(v => (
                                <option key={v} value={v}>{v}</option>
                            ))}
                        </select>
                    </div>

                    {/* Action */}
                    <button
                        onClick={handleSubmit}
                        disabled={!isFormValid || isSending}
                        className="w-full py-4 rounded-xl bg-gradient-to-r from-pink-600 to-orange-500 hover:from-pink-500 hover:to-orange-400 font-bold text-white shadow-lg transform transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isSending ? (
                            <>
                                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Producing...
                            </>
                        ) : 'Generate Song'}
                    </button>
                    
                    <p className="text-xs text-center text-gray-500">
                        Generates a full lyric sheet, album art, and a spoken-word/melodic vocal demo.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SonicLab;
