import React, { useState } from 'react';
import { CampaignObjective, SocialGrowthBrief, SocialGrowthStrategy, PlatformStrategy, GrowthAction } from '../types';
import { geminiService } from '../services/geminiService';

const PlatformIcon: React.FC<{ platform: string }> = ({ platform }) => {
    const p = platform.toLowerCase();
    if (p.includes('instagram')) return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>;
    if (p.includes('youtube')) return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>;
    if (p.includes('tiktok')) return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8.1V15c0 3.3-2.7 6-6 6s-6-2.7-6-6V2.9c0-.5.4-1 .9-1s.9.4.9 1v12.2c0 2.2 1.8 4 4 4s4-1.8 4-4V2.9c0-.5.4-1 .9-1s.9.4.9 1v5.2z"></path></svg>;
    if (p.includes('facebook')) return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>;
    if (p.includes('twitter')) return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg>;
    return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>;
};


const SocialGrowthStudio = () => {
    const [brief, setBrief] = useState<SocialGrowthBrief>({
        contentUrl: '',
        objective: CampaignObjective.BRAND_AWARENESS,
        targetAudience: '',
        budget: 50,
    });
    const [strategy, setStrategy] = useState<SocialGrowthStrategy | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showConfirmation, setShowConfirmation] = useState<string | null>(null);

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setStrategy(null);
        try {
            const result = await geminiService.generateSocialGrowthStrategy(brief);
            setStrategy(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handlePurchase = (action: GrowthAction) => {
        setShowConfirmation(`Your order for "${action.title}" has been placed for $${action.price}. The campaign will begin shortly!`);
    };

    const isFormValid = brief.contentUrl && brief.targetAudience;
    
    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 md:p-6 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-4xl space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-white">AI Social Growth Studio</h1>
                    <p className="text-md text-gray-400 mt-2">Amplify your content's reach with an AI-powered strategy.</p>
                </div>

                <div className="bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50 space-y-4">
                    <h2 className="text-xl font-semibold text-center">1. Define Your Campaign</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="url" placeholder="https://your-content-link.com" value={brief.contentUrl} onChange={e => setBrief(b => ({...b, contentUrl: e.target.value}))} className="w-full p-2 bg-gray-700 rounded-lg" />
                        <select value={brief.objective} onChange={e => setBrief(b => ({...b, objective: e.target.value as CampaignObjective}))} className="w-full p-2 bg-gray-700 rounded-lg">
                            {Object.values(CampaignObjective).map(o => <option key={o} value={o}>{o.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                        </select>
                    </div>
                    <textarea value={brief.targetAudience} onChange={e => setBrief(b => ({...b, targetAudience: e.target.value}))} placeholder="Describe your target audience..." rows={3} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    <div>
                        <label className="block text-sm mb-1">Budget: ${brief.budget}</label>
                        <input type="range" min="10" max="1000" step="10" value={brief.budget} onChange={e => setBrief(b => ({...b, budget: parseInt(e.target.value, 10)}))} className="w-full" />
                    </div>
                    <button onClick={handleGenerate} disabled={!isFormValid || isLoading} className="w-full p-3 bg-blue-600 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-600 flex items-center justify-center gap-2">
                         {isLoading ? (
                            <>
                                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Generating Strategy...
                            </>
                         ) : 'Generate Growth Strategy'}
                    </button>
                </div>
                
                {error && <div className="p-4 bg-red-900/50 text-red-300 rounded-lg text-center">{error}</div>}

                {strategy && (
                    <div className="bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50 space-y-6">
                        <h2 className="text-xl font-semibold text-center">2. Your AI-Generated Strategy</h2>
                        <div className="p-4 bg-gray-800/60 rounded-lg">
                            <h3 className="font-semibold text-blue-400 mb-2">Overall Summary</h3>
                            <p className="text-gray-300 text-sm">{strategy.overallSummary}</p>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            {strategy.platformStrategies.map(p => (
                                <div key={p.platform} className="bg-gray-800 p-4 rounded-lg flex flex-col">
                                    <div className="flex items-center gap-3 mb-2">
                                        <PlatformIcon platform={p.platform} />
                                        <h3 className="font-bold text-lg">{p.platform}</h3>
                                    </div>
                                    <p className="text-xs text-gray-400 italic mb-4">{p.rationale}</p>
                                    <div className="space-y-2 flex-grow">
                                        {p.suggestedActions.map(action => (
                                            <button key={action.title} onClick={() => handlePurchase(action)} className="w-full text-left p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors">
                                                <div className="flex justify-between items-center">
                                                    <h4 className="font-semibold text-sm">{action.title}</h4>
                                                    <span className="text-sm font-bold text-green-400">${action.price}</span>
                                                </div>
                                                <p className="text-xs text-gray-400 mt-1">{action.description}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {showConfirmation && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowConfirmation(null)}>
                    <div className="bg-gray-800 rounded-lg p-6 max-w-sm w-full text-center shadow-2xl border border-gray-600" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold text-green-400 mb-2">Order Placed!</h3>
                        <p className="text-gray-300 mb-4">{showConfirmation}</p>
                        <button onClick={() => setShowConfirmation(null)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg">Close</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SocialGrowthStudio;