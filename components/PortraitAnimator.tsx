import React, { useState, useRef } from 'react';
import { blobToBase64 } from '../utils/fileUtils';

interface PortraitAnimatorProps {
    onGenerate: (payload: { imageBase64: string, prompt: string }) => void;
    isSending: boolean;
}

const PortraitAnimator: React.FC<PortraitAnimatorProps> = ({ onGenerate, isSending }) => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
    const [prompt, setPrompt] = useState('Smile gently and blink naturally.');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImagePreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (imageFile && prompt.trim()) {
            const imageBase64 = await blobToBase64(imageFile);
            onGenerate({ imageBase64, prompt });
        }
    };

    const isFormValid = imageFile !== null && prompt.trim() !== '';

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">Portrait Animator</h1>
                    <p className="text-md text-gray-400 mt-2">Bring static photos to life with subtle, realistic motion.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">1. Upload a Portrait</label>
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full p-4 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-gray-500 hover:text-gray-300 transition flex flex-col items-center justify-center"
                        >
                            {imageFile ? (
                                <img src={imagePreviewUrl!} alt="Preview" className="h-64 object-contain rounded-lg" />
                            ) : (
                                <>
                                    <svg className="w-12 h-12 mb-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    <span>Click to upload a photo</span>
                                </>
                            )}
                        </button>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">2. Describe the Motion</label>
                        <textarea
                            value={prompt}
                            onChange={e => setPrompt(e.target.value)}
                            placeholder="e.g., 'Wind blowing through hair', 'Looking around the room', 'Laughing'"
                            rows={3}
                            className="w-full p-3 bg-gray-700 rounded-lg resize-y text-sm"
                        />
                        <div className="flex gap-2 mt-2">
                             {['Smile and blink', 'Wind blowing hair', 'Look left then right', 'Cinematic slow zoom'].map(suggestion => (
                                 <button key={suggestion} type="button" onClick={() => setPrompt(suggestion)} className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded-full text-gray-300 transition-colors">
                                     {suggestion}
                                 </button>
                             ))}
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={!isFormValid || isSending}
                            className="w-full p-3 rounded-lg bg-blue-600 hover:bg-blue-700 font-semibold disabled:bg-gray-600 flex items-center justify-center gap-2"
                        >
                            {isSending ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Animating...
                                </>
                            ) : 'Generate Living Photo'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PortraitAnimator;