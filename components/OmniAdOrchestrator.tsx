
import React, { useState, useRef } from 'react';
import { OmniAdBrief, OmniAdTask } from '../types';
import { blobToBase64 } from '../utils/fileUtils';

interface OmniAdOrchestratorProps {
    onGenerate: (task: OmniAdTask, payload: any) => void;
    isSending: boolean;
}

const OmniAdOrchestrator: React.FC<OmniAdOrchestratorProps> = ({ onGenerate, isSending }) => {
    const [activeTab, setActiveTab] = useState<'campaign' | 'audit'>('campaign');
    
    // Campaign Generator State
    const [brief, setBrief] = useState<OmniAdBrief>({
        productName: '',
        websiteUrl: '',
        targetAudience: '',
        valueProposition: '',
    });

    // Audit State
    const [auditImage, setAuditImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const base64 = await blobToBase64(file);
            setAuditImage(base64);
        }
    };

    const handleCampaignSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate(OmniAdTask.GENERATE_CAMPAIGN, brief);
    };

    const handleAuditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (auditImage) {
            onGenerate(OmniAdTask.AUDIT_CREATIVE, { image: auditImage });
        }
    };

    const isCampaignValid = brief.productName && brief.targetAudience && brief.valueProposition;

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-4xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-400">Omni-Ad Orchestrator</h1>
                    <p className="text-md text-gray-400 mt-2">Data-driven ad generation and creative intelligence.</p>
                </div>

                <div className="flex justify-center gap-6 mb-8 border-b border-gray-700 pb-2">
                    <button 
                        onClick={() => setActiveTab('campaign')} 
                        className={`pb-2 px-4 text-sm font-semibold transition-colors border-b-2 ${activeTab === 'campaign' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-400 hover:text-white'}`}
                    >
                        Campaign Generator
                    </button>
                    <button 
                        onClick={() => setActiveTab('audit')} 
                        className={`pb-2 px-4 text-sm font-semibold transition-colors border-b-2 ${activeTab === 'audit' ? 'border-teal-500 text-teal-400' : 'border-transparent text-gray-400 hover:text-white'}`}
                    >
                        Creative Audit (Pulse)
                    </button>
                </div>

                {activeTab === 'campaign' ? (
                    <form onSubmit={handleCampaignSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Product Name</label>
                                <input type="text" value={brief.productName} onChange={e => setBrief({...brief, productName: e.target.value})} className="w-full p-3 bg-gray-700 rounded-lg" placeholder="e.g. Lumina Lamp" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Website URL</label>
                                <input type="url" value={brief.websiteUrl} onChange={e => setBrief({...brief, websiteUrl: e.target.value})} className="w-full p-3 bg-gray-700 rounded-lg" placeholder="https://..." />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Target Audience</label>
                            <input type="text" value={brief.targetAudience} onChange={e => setBrief({...brief, targetAudience: e.target.value})} className="w-full p-3 bg-gray-700 rounded-lg" placeholder="e.g. Remote workers who need better lighting" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Value Proposition / Key Selling Points</label>
                            <textarea value={brief.valueProposition} onChange={e => setBrief({...brief, valueProposition: e.target.value})} rows={3} className="w-full p-3 bg-gray-700 rounded-lg resize-y" placeholder="e.g. Mimics natural sunlight, reduces eye strain, sleek design." />
                        </div>
                        
                        <div className="bg-blue-900/20 p-4 rounded-lg border border-blue-800 text-sm text-blue-200">
                            <strong>AI Strategy:</strong> The model will generate 3 distinct angles (Rational, Emotional, FOMO) with tailored copy and visual prompts for each.
                        </div>

                        <button type="submit" disabled={!isCampaignValid || isSending} className="w-full p-4 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 rounded-lg font-bold text-white shadow-lg transition-transform transform active:scale-95 disabled:opacity-50 disabled:transform-none">
                            {isSending ? 'Orchestrating Campaign...' : 'Generate Campaign Concepts'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleAuditSubmit} className="space-y-6">
                        <div className="text-center">
                            <label className="block text-sm font-medium text-gray-300 mb-4">Upload Ad Creative for Audit</label>
                            <input type="file" ref={fileInputRef} accept="image/*" onChange={handleFileChange} className="hidden" />
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full max-w-md mx-auto aspect-video border-2 border-dashed border-gray-600 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-teal-500 hover:bg-gray-800/50 transition-all"
                            >
                                {auditImage ? (
                                    <img src={auditImage} alt="Audit Target" className="w-full h-full object-contain rounded-lg" />
                                ) : (
                                    <div className="text-gray-400 flex flex-col items-center">
                                        <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        <span>Click to upload image</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        <div className="bg-teal-900/20 p-4 rounded-lg border border-teal-800 text-sm text-teal-200">
                            <strong>Creative Pulse:</strong> The AI Vision model will analyze your ad for visual hierarchy, copy clarity, and brand consistency, providing a score and actionable improvements.
                        </div>

                        <button type="submit" disabled={!auditImage || isSending} className="w-full p-4 bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 rounded-lg font-bold text-white shadow-lg transition-transform transform active:scale-95 disabled:opacity-50 disabled:transform-none">
                            {isSending ? 'Auditing Creative...' : 'Run Creative Audit'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default OmniAdOrchestrator;
