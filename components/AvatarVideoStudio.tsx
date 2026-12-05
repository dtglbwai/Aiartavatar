import React, { useState } from 'react';
import { AvatarVideoBrief } from '../types';

interface AvatarVideoStudioProps {
    onGenerate: (brief: AvatarVideoBrief) => void;
    isSending: boolean;
}

const AvatarVideoStudio: React.FC<AvatarVideoStudioProps> = ({ onGenerate, isSending }) => {
    const [brief, setBrief] = useState<AvatarVideoBrief>({
        avatarId: '',
        voiceId: '',
        script: '',
    });

    return (
        <div className="p-6 bg-gray-800 rounded-lg text-white">
            <h2 className="text-2xl font-bold mb-4">TrueArtAvatar AvatarVid Studio</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Avatar ID</label>
                    <input 
                        value={brief.avatarId} 
                        onChange={e => setBrief({...brief, avatarId: e.target.value})} 
                        className="w-full p-2 bg-gray-700 rounded-lg"
                        placeholder="e.g. avatar_01"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Voice ID</label>
                    <input 
                        value={brief.voiceId} 
                        onChange={e => setBrief({...brief, voiceId: e.target.value})} 
                        className="w-full p-2 bg-gray-700 rounded-lg"
                        placeholder="e.g. voice_01"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Script</label>
                    <textarea 
                        value={brief.script} 
                        onChange={e => setBrief({...brief, script: e.target.value})} 
                        className="w-full p-2 bg-gray-700 rounded-lg h-32"
                        placeholder="Enter the script for the avatar..."
                    />
                </div>
                <button 
                    onClick={() => onGenerate(brief)} 
                    disabled={isSending}
                    className="w-full p-3 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-lg font-bold"
                >
                    {isSending ? 'Generating Video...' : 'Generate Avatar Video'}
                </button>
                <div className="text-center text-sm mt-4 text-emerald-400 font-medium">
                    ✅ Powered by TrueArtAvatar AvatarVid Synthesis Engine
                </div>
            </div>
        </div>
    );
};

export default AvatarVideoStudio;
