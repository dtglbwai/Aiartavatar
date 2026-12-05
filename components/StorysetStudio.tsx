import React, { useState } from 'react';
import { StorysetBrief } from '../types';

interface StorysetStudioProps {
    onGenerate: (brief: StorysetBrief) => void;
    isSending: boolean;
}

const StorysetStudio: React.FC<StorysetStudioProps> = ({ onGenerate, isSending }) => {
    const [prompt, setPrompt] = useState<string>('');
    const [style, setStyle] = useState<string>('flat');

    const styles = ['flat', 'amico', 'bro', 'pana', 'rafiki'];

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">TrueArtAvatar VectorIllus Studio</h2>
            <div className="space-y-4">
                <input 
                    value={prompt} 
                    onChange={e => setPrompt(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                    placeholder="Describe your illustration (e.g., 'a team working on a project')"
                />
                <select 
                    value={style} 
                    onChange={e => setStyle(e.target.value)} 
                    className="w-full p-2 bg-gray-700 rounded-lg"
                >
                    {styles.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
                <button 
                    onClick={() => onGenerate({ prompt, style })} 
                    disabled={isSending || !prompt}
                    className="w-full p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg font-bold"
                >
                    {isSending ? 'Generating...' : 'Generate Illustration Idea'}
                </button>
            </div>
        </div>
    );
};

export default StorysetStudio;
