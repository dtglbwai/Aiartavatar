import React, { useState, useEffect, useRef } from 'react';
import { TypingBrief } from '../types';

interface TypingClubStudioProps {
    onGenerate: (brief: TypingBrief) => void;
    isSending: boolean;
}

const TypingClubStudio: React.FC<TypingClubStudioProps> = ({ onGenerate, isSending }) => {
    const textToType = "The quick brown fox jumps over the lazy dog.";
    const [typedText, setTypedText] = useState('');
    const [wpm, setWpm] = useState(0);
    const [accuracy, setAccuracy] = useState(100);
    const [startTime, setStartTime] = useState<number | null>(null);
    const [finished, setFinished] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (!startTime) setStartTime(Date.now());
        const value = e.target.value;
        setTypedText(value);

        if (value === textToType) {
            setFinished(true);
            const endTime = Date.now();
            const timeInMinutes = (endTime - startTime!) / 60000;
            setWpm(Math.round((value.length / 5) / timeInMinutes));
        }

        // Calculate accuracy
        let correctChars = 0;
        for (let i = 0; i < value.length; i++) {
            if (value[i] === textToType[i]) correctChars++;
        }
        setAccuracy(value.length > 0 ? Math.round((correctChars / value.length) * 100) : 100);
    };

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">TrueArtAvatar KeyFlow Studio</h2>
            <div className="mb-4 p-4 bg-gray-900 rounded text-xl">{textToType}</div>
            <textarea 
                value={typedText}
                onChange={handleInputChange}
                className="w-full p-2 bg-gray-700 rounded-lg h-32"
                disabled={finished}
            />
            <div className="flex gap-4 mt-4">
                <div className="bg-gray-700 p-2 rounded">WPM: {wpm}</div>
                <div className="bg-gray-700 p-2 rounded">Accuracy: {accuracy}%</div>
            </div>
            <button 
                onClick={() => { setTypedText(''); setStartTime(null); setFinished(false); setWpm(0); setAccuracy(100); }}
                className="w-full p-3 bg-blue-600 rounded-lg font-bold mt-4"
            >
                Restart
            </button>
        </div>
    );
};

export default TypingClubStudio;
