
import React, { useState } from 'react';
import { VideoAspectRatio, VideoResolution } from '../types';

interface ExpressVideoCreatorProps {
    onGenerate: (payload: { prompt: string; aspectRatio: VideoAspectRatio; resolution: VideoResolution }) => void;
    isSending: boolean;
}

type ExpressMode = 'viral-short' | 'explainer' | 'quote-video';

const ModeButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-lg focus:outline-none transition-colors ${
            isActive ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
        }`}
    >
        {label}
    </button>
);

const ExpressVideoCreator: React.FC<ExpressVideoCreatorProps> = ({ onGenerate, isSending }) => {
    const [mode, setMode] = useState<ExpressMode>('viral-short');
    
    // Viral Short State
    const [topic, setTopic] = useState('');
    const [vibe, setVibe] = useState('Funny & Fast-Paced');
    const [platform, setPlatform] = useState('Vertical 9:16 Reels');

    // Explainer State
    const [explainerTopic, setExplainerTopic] = useState('');
    const [targetAudience, setTargetAudience] = useState('General Audience');
    const [explainerStyle, setExplainerStyle] = useState('Clean & Minimalist');

    // Quote Video State
    const [quote, setQuote] = useState('');
    const [author, setAuthor] = useState('');
    const [quoteStyle, setQuoteStyle] = useState('Cinematic Typography');

    const handleGenerate = () => {
        let prompt = '';
        let aspectRatio = VideoAspectRatio.NINE_TO_SIXTEEN;
        
        switch (mode) {
            case 'viral-short':
                prompt = `Create a viral short video for ${platform} about: "${topic}". Vibe: ${vibe}. The video should be highly engaging, fast-paced, and visually striking to capture attention immediately.`;
                aspectRatio = VideoAspectRatio.NINE_TO_SIXTEEN;
                break;
            case 'explainer':
                prompt = `Create an educational explainer video about: "${explainerTopic}". Target Audience: ${targetAudience}. Visual Style: ${explainerStyle}. Clear, informative visuals with smooth transitions.`;
                aspectRatio = VideoAspectRatio.SIXTEEN_TO_NINE;
                break;
            case 'quote-video':
                prompt = `Create a visually stunning video featuring the quote: "${quote}" by ${author}. Style: ${quoteStyle}. The text should be integrated into the scene cinematically with mood lighting and subtle motion.`;
                aspectRatio = VideoAspectRatio.NINE_TO_SIXTEEN; // Changed from ONE_TO_ONE to NINE_TO_SIXTEEN as square video is not supported
                break;
        }

        onGenerate({ prompt, aspectRatio, resolution: VideoResolution.R720P });
    };

    const isValid = () => {
        if (mode === 'viral-short') return !!topic.trim();
        if (mode === 'explainer') return !!explainerTopic.trim();
        if (mode === 'quote-video') return !!quote.trim();
        return false;
    };

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">TrueArtAvatar ExpressVid Studio</h1>
                    <p className="text-md text-gray-400 mt-2">Turn ideas into videos instantly.</p>
                </div>

                <div className="flex justify-center gap-3 mb-6 flex-wrap">
                    <ModeButton label="Viral Short" isActive={mode === 'viral-short'} onClick={() => setMode('viral-short')} />
                    <ModeButton label="Explainer" isActive={mode === 'explainer'} onClick={() => setMode('explainer')} />
                    <ModeButton label="Quote Video" isActive={mode === 'quote-video'} onClick={() => setMode('quote-video')} />
                </div>

                <div className="space-y-6 bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                    {mode === 'viral-short' && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Topic / Idea</label>
                                <input type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g., Cats doing funny things, 3 Tips for Productivity" className="w-full p-3 bg-gray-700 rounded-lg" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Vibe</label>
                                    <select value={vibe} onChange={e => setVibe(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg">
                                        <option>Funny & Fast-Paced</option>
                                        <option>Inspirational & Epic</option>
                                        <option>Chill & Aesthetic</option>
                                        <option>Dark & Moody</option>
                                        <option>High Energy Hype</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Platform</label>
                                    <select value={platform} onChange={e => setPlatform(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg">
                                        <option>Vertical 9:16 Reels</option>
                                        <option>Short-Form 9:16</option>
                                        <option>Spotlight Vertical</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'explainer' && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Topic</label>
                                <input type="text" value={explainerTopic} onChange={e => setExplainerTopic(e.target.value)} placeholder="e.g., How Black Holes Work, History of Coffee" className="w-full p-3 bg-gray-700 rounded-lg" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Target Audience</label>
                                    <input type="text" value={targetAudience} onChange={e => setTargetAudience(e.target.value)} placeholder="e.g., Students, Professionals, Kids" className="w-full p-3 bg-gray-700 rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Visual Style</label>
                                    <select value={explainerStyle} onChange={e => setExplainerStyle(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg">
                                        <option>Clean & Minimalist</option>
                                        <option>3D Animated</option>
                                        <option>Documentary Style</option>
                                        <option>Whiteboard Sketch</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'quote-video' && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Quote</label>
                                <textarea value={quote} onChange={e => setQuote(e.target.value)} placeholder="Enter the quote here..." rows={3} className="w-full p-3 bg-gray-700 rounded-lg resize-y" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Author</label>
                                    <input type="text" value={author} onChange={e => setAuthor(e.target.value)} placeholder="e.g., Albert Einstein" className="w-full p-3 bg-gray-700 rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Style</label>
                                    <select value={quoteStyle} onChange={e => setQuoteStyle(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg">
                                        <option>Cinematic Typography</option>
                                        <option>Neon Lights</option>
                                        <option>Nature Background</option>
                                        <option>Vintage Paper</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    <div className="pt-4">
                        <button
                            onClick={handleGenerate}
                            disabled={!isValid() || isSending}
                            className="w-full p-4 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-bold text-white shadow-lg transform transition hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                        >
                            {isSending ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Generating Video...
                                </>
                            ) : 'Create Video Express'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExpressVideoCreator;
