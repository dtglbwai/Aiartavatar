
import React, { useState } from 'react';
import { VideoAssemblyBrief, AvailableLanguages, AvailableVoices, ImageAspectRatio } from '../types';

interface VideoAssemblyStudioProps {
    onGenerate: (brief: VideoAssemblyBrief) => void;
    isSending: boolean;
}

const VideoAssemblyStudio: React.FC<VideoAssemblyStudioProps> = ({ onGenerate, isSending }) => {
    const [brief, setBrief] = useState<VideoAssemblyBrief>({
        script: '',
        language: AvailableLanguages.HINDI,
        voice: AvailableVoices.Kore,
        visualStyle: 'cinematic, photorealistic',
        aspectRatio: ImageAspectRatio.SIXTEEN_TO_NINE,
    });

    const handleBriefChange = (field: keyof VideoAssemblyBrief, value: string) => {
        setBrief(prev => ({ ...prev, [field]: value as any }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate(brief);
    };

    const isFormValid = brief.script.trim() !== '' && brief.visualStyle.trim() !== '';

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">Video Assembly Studio</h1>
                    <p className="text-md text-gray-400 mt-2">Create videos from a script with AI voiceover and B-roll.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="script-input" className="block text-sm font-medium text-gray-300 mb-2">1. Enter Your Video Script</label>
                        <textarea
                            id="script-input"
                            value={brief.script}
                            onChange={e => handleBriefChange('script', e.target.value)}
                            placeholder="Type or paste the full script for your video here..."
                            rows={10}
                            className="w-full p-3 bg-gray-700 rounded-lg resize-y text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="language-select" className="block text-sm font-medium text-gray-300 mb-2">2. Voiceover Language</label>
                            <select id="language-select" value={brief.language} onChange={e => handleBriefChange('language', e.target.value)} className="w-full p-2 bg-gray-700 rounded-lg">
                                {Object.values(AvailableLanguages).map(lang => <option key={lang} value={lang}>{lang}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="voice-select" className="block text-sm font-medium text-gray-300 mb-2">3. Voiceover Voice</label>
                            <select id="voice-select" value={brief.voice} onChange={e => handleBriefChange('voice', e.target.value)} className="w-full p-2 bg-gray-700 rounded-lg">
                                {Object.values(AvailableVoices).map(v => <option key={v} value={v}>{v}</option>)}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="style-input" className="block text-sm font-medium text-gray-300 mb-2">4. Visual Style for B-Roll</label>
                        <input
                            id="style-input"
                            type="text"
                            value={brief.visualStyle}
                            onChange={e => handleBriefChange('visualStyle', e.target.value)}
                            placeholder="e.g., cinematic, photorealistic, anime style, watercolor"
                            className="w-full p-2 bg-gray-700 rounded-lg"
                        />
                    </div>
                    
                    <div>
                        <label htmlFor="aspect-ratio-select" className="block text-sm font-medium text-gray-300 mb-2">5. Aspect Ratio</label>
                        <select id="aspect-ratio-select" value={brief.aspectRatio} onChange={e => handleBriefChange('aspectRatio', e.target.value)} className="w-full p-2 bg-gray-700 rounded-lg">
                            {Object.values(ImageAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                    </div>

                    <div className="pt-2">
                        <button type="submit" disabled={!isFormValid || isSending} className="w-full p-3 rounded-lg bg-blue-600 hover:bg-blue-700 font-semibold disabled:bg-gray-600 flex items-center justify-center gap-2">
                            {isSending ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Generating Video Kit...
                                </>
                            ) : 'Generate Video Production Kit'}
                        </button>
                         <p className="text-xs text-center text-gray-500 mt-2">This generates a voiceover audio file and a collection of B-roll images.</p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default VideoAssemblyStudio;
