
import React, { useState } from 'react';
import { ViralShortsBrief, ViralVideoFormat } from '../types';

interface ViralShortsSeriesProps {
    onGenerate: (brief: ViralShortsBrief) => void;
    isSending: boolean;
}

type Tab = 'story' | 'split' | 'quiz' | 'rather';

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-t-lg focus:outline-none transition-colors whitespace-nowrap ${
            isActive ? 'bg-red-900/50 text-white border-b-2 border-red-500' : 'text-gray-400 hover:bg-gray-800 hover:text-white border-b-2 border-transparent'
        }`}
    >
        {label}
    </button>
);

const ViralShortsSeries: React.FC<ViralShortsSeriesProps> = ({ onGenerate, isSending }) => {
    const [activeTab, setActiveTab] = useState<Tab>('story');
    
    // Default brief structure
    const [brief, setBrief] = useState<ViralShortsBrief>({
        seriesName: '',
        niche: '',
        videoFormat: ViralVideoFormat.CLASSIC_STORY,
        visualStyle: 'Cinematic, high contrast',
        voicePersonality: 'Deep & Mysterious',
        backgroundMusicVibe: 'Suspenseful',
        gameplayBackground: 'none',
        quizQuestionCount: 3,
    });

    const handleGenerate = () => {
        let format = ViralVideoFormat.CLASSIC_STORY;
        if (activeTab === 'split') format = ViralVideoFormat.SPLIT_SCREEN;
        if (activeTab === 'quiz') format = ViralVideoFormat.QUIZ_TRIVIA;
        if (activeTab === 'rather') format = ViralVideoFormat.WOULD_YOU_RATHER;

        onGenerate({ ...brief, videoFormat: format });
    };

    const isFormValid = brief.seriesName && brief.niche;

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">Viral Content Lab</h1>
                    <p className="text-md text-gray-400 mt-2">Generate high-retention shorts, quizzes, and split-screen videos.</p>
                </div>

                <div className="flex justify-center border-b border-gray-700 mb-6 overflow-x-auto">
                    <TabButton label="Classic Story" isActive={activeTab === 'story'} onClick={() => setActiveTab('story')} />
                    <TabButton label="Split Screen" isActive={activeTab === 'split'} onClick={() => setActiveTab('split')} />
                    <TabButton label="Quiz / Trivia" isActive={activeTab === 'quiz'} onClick={() => setActiveTab('quiz')} />
                    <TabButton label="Would You Rather" isActive={activeTab === 'rather'} onClick={() => setActiveTab('rather')} />
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Series Name</label>
                            <input 
                                type="text" 
                                value={brief.seriesName} 
                                onChange={e => setBrief({...brief, seriesName: e.target.value})}
                                className="w-full p-3 bg-gray-700 rounded-lg text-white focus:ring-2 focus:ring-red-500 outline-none"
                                placeholder="e.g. Daily Mysteries"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">
                                {activeTab === 'story' ? 'Niche / Topic' : 
                                 activeTab === 'split' ? 'Main Topic (Top Screen)' : 
                                 activeTab === 'quiz' ? 'Trivia Category' : 'Comparison Topic'}
                            </label>
                            <input 
                                type="text" 
                                value={brief.niche} 
                                onChange={e => setBrief({...brief, niche: e.target.value})}
                                className="w-full p-3 bg-gray-700 rounded-lg text-white focus:ring-2 focus:ring-red-500 outline-none"
                                placeholder={activeTab === 'quiz' ? 'e.g. 90s Music, Geography' : 'e.g. Scary Facts, Rich vs Poor'}
                            />
                        </div>
                    </div>

                    {/* Specific Controls based on Tab */}
                    
                    {activeTab === 'split' && (
                        <div className="bg-red-900/10 border border-red-500/30 p-4 rounded-xl">
                            <h3 className="text-red-400 font-semibold mb-3 flex items-center gap-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                Engagement Bait (Bottom Screen)
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                {['minecraft_parkour', 'gta_ramps', 'subway_surfers', 'satisfying_sand'].map((game) => (
                                    <button
                                        key={game}
                                        onClick={() => setBrief({...brief, gameplayBackground: game as any})}
                                        className={`p-3 rounded-lg text-sm text-left transition-colors ${brief.gameplayBackground === game ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                                    >
                                        {game.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'quiz' && (
                        <div className="bg-blue-900/10 border border-blue-500/30 p-4 rounded-xl">
                            <h3 className="text-blue-400 font-semibold mb-3">Quiz Settings</h3>
                            <label className="block text-sm text-gray-300 mb-1">Number of Questions per Video</label>
                            <input 
                                type="range" 
                                min="1" 
                                max="5" 
                                value={brief.quizQuestionCount} 
                                onChange={e => setBrief({...brief, quizQuestionCount: parseInt(e.target.value)})}
                                className="w-full accent-blue-500"
                            />
                            <div className="text-right text-sm text-blue-300 font-bold">{brief.quizQuestionCount} Questions</div>
                        </div>
                    )}

                    {activeTab === 'rather' && (
                        <div className="bg-purple-900/10 border border-purple-500/30 p-4 rounded-xl text-center text-sm text-purple-200">
                            The AI will generate "Would You Rather" scenarios with percentage statistics for this topic.
                        </div>
                    )}

                    {/* Shared Style Settings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Narrator Voice</label>
                            <select 
                                value={brief.voicePersonality} 
                                onChange={e => setBrief({...brief, voicePersonality: e.target.value})}
                                className="w-full p-3 bg-gray-700 rounded-lg text-white outline-none"
                            >
                                <option>Deep & Mysterious</option>
                                <option>Energetic & Fast</option>
                                <option>Calm & Wise</option>
                                <option>Scary & Raspy</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Visual/Music Vibe</label>
                            <input 
                                type="text" 
                                value={brief.visualStyle} 
                                onChange={e => setBrief({...brief, visualStyle: e.target.value})}
                                className="w-full p-3 bg-gray-700 rounded-lg text-white"
                                placeholder="e.g. Dark Cinematic"
                            />
                        </div>
                    </div>

                    <div className="flex justify-center pt-4">
                        <button
                            onClick={handleGenerate}
                            disabled={!isFormValid || isSending}
                            className="w-full p-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 rounded-xl font-bold text-white shadow-lg transform transition hover:scale-[1.01] disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center gap-3"
                        >
                            {isSending ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Generating Assets...
                                </>
                            ) : (
                                <>
                                    <span>🚀</span> Launch {activeTab === 'split' ? 'Split Screen' : activeTab === 'quiz' ? 'Quiz' : 'Viral'} Batch
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViralShortsSeries;
