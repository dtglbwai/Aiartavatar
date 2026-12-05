import React, { useState } from 'react';
import { ChatMode, FacelessWorkflowBrief } from '../types';

interface FacelessWorkflowProps {
    onGenerate: (brief: FacelessWorkflowBrief) => void;
    isSending: boolean;
}

const FacelessWorkflow: React.FC<FacelessWorkflowProps> = ({ onGenerate, isSending }) => {
    const [brief, setBrief] = useState<FacelessWorkflowBrief>({
        niche: '',
        videoTopic: '',
        targetAudience: '',
        videoGoal: 'educational',
    });

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">Faceless VidChannel Workflow</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Niche</label>
                    <input 
                        value={brief.niche} 
                        onChange={e => setBrief({...brief, niche: e.target.value})} 
                        className="w-full p-2 bg-gray-700 rounded-lg"
                        placeholder="e.g., Personal Finance"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Video Topic</label>
                    <input 
                        value={brief.videoTopic} 
                        onChange={e => setBrief({...brief, videoTopic: e.target.value})} 
                        className="w-full p-2 bg-gray-700 rounded-lg"
                        placeholder="e.g., How to save money in 2026"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Target Audience</label>
                    <input 
                        value={brief.targetAudience} 
                        onChange={e => setBrief({...brief, targetAudience: e.target.value})} 
                        className="w-full p-2 bg-gray-700 rounded-lg"
                        placeholder="e.g., Students"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Video Goal</label>
                    <select 
                        value={brief.videoGoal} 
                        onChange={e => setBrief({...brief, videoGoal: e.target.value as any})} 
                        className="w-full p-2 bg-gray-700 rounded-lg"
                    >
                        <option value="educational">Educational</option>
                        <option value="entertainment">Entertainment</option>
                        <option value="promotional">Promotional</option>
                    </select>
                </div>
                <button 
                    onClick={() => onGenerate(brief)} 
                    disabled={isSending}
                    className="w-full p-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg font-bold"
                >
                    {isSending ? 'Generating...' : 'Generate Workflow'}
                </button>
            </div>
        </div>
    );
};

export default FacelessWorkflow;
