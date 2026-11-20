import React, { useState } from 'react';
import { VideoAspectRatio, VideoResolution, AvailableVideoModels } from '../types';

interface VibeMotionStudioProps {
  onBack: () => void;
  onGenerate: (task: any, payload: any) => void;
  isSending?: boolean;
}

const VIBE_TEMPLATES = [
    { id: 'cinematic_drift', name: 'Cinematic Drift', prompt: 'Cinematic wide shot of a luxury car drifting in sunset canyon', motion: 'pan_left', style: 'cinematic', model: AvailableVideoModels.VEO_HQ },
    { id: 'cyberpunk_flythrough', name: 'Cyberpunk Flythrough', prompt: 'FPV drone shot of neon futuristic city', motion: 'zoom_in', style: 'cyberpunk', model: AvailableVideoModels.VEO_FAST },
    { id: 'mystical_forest', name: 'Mystical Forest', prompt: 'Bioluminescent enchanted forest with floating spores', motion: 'orbit', style: '3d', model: AvailableVideoModels.VEO_HQ },
];

const VibeMotionStudio: React.FC<VibeMotionStudioProps> = ({ onBack, onGenerate, isSending }) => {
    const [selectedTemplate, setSelectedTemplate] = useState(VIBE_TEMPLATES[0]);

    return (
        <div className="p-6 text-white h-full overflow-y-auto">
            <button onClick={onBack} className="text-gray-400 hover:text-white mb-6 flex items-center gap-2">← Back</button>
            <h1 className="text-3xl font-black mb-6">VibeMotion Premium Pro</h1>
            
            <div className="grid grid-cols-3 gap-4 mb-6">
                {VIBE_TEMPLATES.map(t => (
                    <button key={t.id} onClick={() => setSelectedTemplate(t)} className={`p-4 rounded-xl border ${selectedTemplate.id === t.id ? 'bg-indigo-600 border-indigo-400' : 'bg-gray-800 border-gray-700'}`}>
                        {t.name}
                    </button>
                ))}
            </div>

            <button 
                onClick={() => onGenerate('express', { 
                    prompt: selectedTemplate.prompt, 
                    cameraMotion: selectedTemplate.motion,
                    model: selectedTemplate.model,
                    aspectRatio: 'SIXTEEN_TO_NINE',
                    resolution: '1080p'
                })}
                disabled={isSending}
                className="w-full py-4 bg-emerald-600 rounded-xl font-bold hover:bg-emerald-500 transition"
            >
                {isSending ? 'Rendering Vibe...' : `Generate ${selectedTemplate.name}`}
            </button>
        </div>
    );
};

export default VibeMotionStudio;
