
import React, { useState, useRef } from 'react';
import { blobToBase64 } from '../utils/fileUtils';

interface VideoRepurposerProps {
    onGenerate: (payload: { videoBase64: string, prompt: string }) => void;
    isSending: boolean;
}

const VideoRepurposer: React.FC<VideoRepurposerProps> = ({ onGenerate, isSending }) => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
    const [prompt, setPrompt] = useState(
        "Analyze this video and create a plan for 3 short, engaging social media clips. For each clip, provide a catchy title, a summary of the key content, the start and end timestamps, and a suggested caption with relevant hashtags."
    );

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
            onGenerate({ videoBase64, prompt });
        }
    };

    const isFormValid = videoFile && prompt.trim() !== '';

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">Video Repurposing Studio</h1>
                    <p className="text-md text-gray-400 mt-2">Turn long-form videos into engaging short clips with AI.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">1. Upload Your Long-Form Video</label>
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
                    
                    <div>
                        <label htmlFor="repurpose-prompt" className="block text-sm font-medium text-gray-300 mb-2">2. Define Your Goal</label>
                        <textarea
                            id="repurpose-prompt"
                            value={prompt}
                            onChange={e => setPrompt(e.target.value)}
                            rows={5}
                            className="w-full p-3 bg-gray-700 rounded-lg resize-y text-sm"
                        />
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
                                    Analyzing & Generating Plan...
                                </>
                            ) : 'Generate Repurposing Plan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default VideoRepurposer;
