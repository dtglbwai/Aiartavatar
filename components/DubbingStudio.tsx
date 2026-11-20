
import React, { useState, useRef } from 'react';
import { blobToBase64 } from '../utils/fileUtils';
import { AvailableLanguages, AvailableVoices } from '../types';

interface DubbingStudioProps {
    onGenerate: (payload: { videoBase64: string, language: AvailableLanguages, voice: AvailableVoices }) => void;
    isSending: boolean;
}

const DubbingStudio: React.FC<DubbingStudioProps> = ({ onGenerate, isSending }) => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
    const [targetLanguage, setTargetLanguage] = useState<AvailableLanguages>(AvailableLanguages.HINDI);
    const [voice, setVoice] = useState<AvailableVoices>(AvailableVoices.Kore);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setVideoFile(file);
            setVideoPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (videoFile) {
            const videoBase64 = await blobToBase64(videoFile);
            onGenerate({ videoBase64, language: targetLanguage, voice });
        }
    };

    const isFormValid = videoFile !== null;

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">AI Dubbing Studio</h1>
                    <p className="text-md text-gray-400 mt-2">Translate and dub your videos into new languages automatically.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">1. Upload Your Video</label>
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept="video/mp4,video/webm,video/quicktime"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full p-4 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-gray-500 hover:text-gray-300 transition"
                        >
                            {videoFile ? `Selected: ${videoFile.name}` : 'Click to select a video file'}
                        </button>
                        {videoPreviewUrl && (
                             <video src={videoPreviewUrl} controls className="w-full mt-4 rounded-lg bg-black" />
                        )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="language-select" className="block text-sm font-medium text-gray-300 mb-2">2. Select Target Language</label>
                            <select
                                id="language-select"
                                value={targetLanguage}
                                onChange={e => setTargetLanguage(e.target.value as AvailableLanguages)}
                                className="w-full p-2 bg-gray-700 rounded-lg"
                            >
                                {Object.values(AvailableLanguages).map(lang => (
                                    <option key={lang} value={lang}>{lang}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                             <label htmlFor="voice-select" className="block text-sm font-medium text-gray-300 mb-2">3. Select Voice</label>
                            <select
                                id="voice-select"
                                value={voice}
                                onChange={e => setVoice(e.target.value as AvailableVoices)}
                                className="w-full p-2 bg-gray-700 rounded-lg"
                            >
                                {Object.values(AvailableVoices).map(v => (
                                    <option key={v} value={v}>{v}</option>
                                ))}
                            </select>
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
                                    Generating Dubbing Kit...
                                </>
                            ) : 'Generate Dubbing Kit'}
                        </button>
                         <p className="text-xs text-center text-gray-500 mt-2">This will generate a translated script and a downloadable audio file.</p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DubbingStudio;
