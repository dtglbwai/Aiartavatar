import React, { useState, useRef } from 'react';
import { blobToBase64 } from '../utils/fileUtils';

interface BabyGeneratorProps {
    onGenerate: (payload: { images: string[], prompt: string }) => void;
    isSending: boolean;
}

const BabyGenerator: React.FC<BabyGeneratorProps> = ({ onGenerate, isSending }) => {
    const [parent1, setParent1] = useState<string | null>(null);
    const [parent2, setParent2] = useState<string | null>(null);
    const [gender, setGender] = useState('Surprise me');

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, setParent: (b64: string) => void) => {
        const file = event.target.files?.[0];
        if (file) {
            const base64 = await blobToBase64(file);
            setParent(base64);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (parent1 && parent2) {
            const prompt = `Generate a photorealistic image of a cute baby that looks like a combination of the two people provided in the images. The baby should be a ${gender === 'Surprise me' ? 'baby' : gender}. High quality, detailed features, soft lighting.`;
            onGenerate({ images: [parent1, parent2], prompt });
        }
    };

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">Future Baby Generator</h1>
                    <p className="text-md text-gray-400 mt-2">Upload photos of two parents to see what their baby might look like!</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Parent 1</label>
                            <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setParent1)} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700 mb-2"/>
                            {parent1 && <img src={parent1} alt="Parent 1" className="h-40 w-full object-cover rounded-lg" />}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Parent 2</label>
                            <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setParent2)} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700 mb-2"/>
                            {parent2 && <img src={parent2} alt="Parent 2" className="h-40 w-full object-cover rounded-lg" />}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Gender Prediction</label>
                        <div className="flex gap-4">
                            {['Boy', 'Girl', 'Surprise me'].map(g => (
                                <button
                                    key={g}
                                    type="button"
                                    onClick={() => setGender(g)}
                                    className={`flex-1 py-2 rounded-lg border ${gender === g ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-600 text-gray-300 hover:border-gray-500'}`}
                                >
                                    {g}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={!parent1 || !parent2 || isSending}
                            className="w-full p-3 rounded-lg bg-pink-600 hover:bg-pink-700 font-semibold disabled:bg-gray-600 flex items-center justify-center gap-2 text-white"
                        >
                            {isSending ? 'Predicting...' : 'Generate Future Baby'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BabyGenerator;