

import React, { useState } from 'react';
import { VideoProjectBrief, VideoProjectType, VideoStyle, VideoStudioTask } from '../types';

interface VideoStudioProps {
  onGenerate: (payload: { task: VideoStudioTask; data: any; }) => void;
  isSending: boolean;
}

const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
        <h3 className="text-lg font-semibold text-gray-200 mb-3 border-b border-gray-600 pb-2">{title}</h3>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

const FormField: React.FC<{ label: string; children: React.ReactNode; description?: string }> = ({ label, children, description }) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {description && <p className="text-xs text-gray-400 mb-2">{description}</p>}
      {children}
    </div>
);


const VideoStudio: React.FC<VideoStudioProps> = ({ onGenerate, isSending }) => {
  const [brief, setBrief] = useState<VideoProjectBrief>({
    projectTitle: '',
    projectType: VideoProjectType.EVENT_HIGHLIGHT,
    videoStyle: VideoStyle.CINEMATIC,
    availableAssets: 'e.g., 10 video clips from phone, 20 photos, 1 background music track.',
    keyMoments: 'e.g., The birthday cake, opening presents, guest interviews.',
    targetDuration: '2-3 minutes',
    additionalNotes: '', 
    bgmNotes: '', 
    bgsNotes: '', 
    sfxNotes: '', 
    dubbingInstructions: '', 
    vfxNotes: '', 
    mogrtsNotes: '',
  });

  const handleBriefChange = (field: keyof VideoProjectBrief, value: string) => {
    setBrief(prev => ({...prev, [field]: value}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({ task: VideoStudioTask.PLAN, data: brief });
  };
  
  const isFormValid = brief.projectTitle && brief.availableAssets && brief.keyMoments;

  return (
    <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
       <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
            <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-white">AI Post-Production Supervisor</h1>
                <p className="text-md text-gray-400 mt-2">Generate a complete post-production plan for your video project.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
                <FormSection title="Project Details">
                     <FormField label="Project Title">
                        <input type="text" value={brief.projectTitle} onChange={e => handleBriefChange('projectTitle', e.target.value)} placeholder="e.g., 'My Summer Vacation 2024'" className="w-full p-2 bg-gray-700 rounded-lg" />
                    </FormField>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField label="Project Type">
                            <select value={brief.projectType} onChange={e => handleBriefChange('projectType', e.target.value)} className="w-full p-2 bg-gray-700 rounded-lg">
                                {Object.values(VideoProjectType).map(v => <option key={v} value={v}>{v.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                            </select>
                        </FormField>
                        <FormField label="Video Style">
                            <select value={brief.videoStyle} onChange={e => handleBriefChange('videoStyle', e.target.value)} className="w-full p-2 bg-gray-700 rounded-lg">
                                {Object.values(VideoStyle).map(s => <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                            </select>
                        </FormField>
                    </div>
                </FormSection>

                <FormSection title="Assets & Scene Description">
                    <FormField label="Available Assets" description="List all the raw material you have for the edit.">
                        <textarea value={brief.availableAssets} onChange={e => handleBriefChange('availableAssets', e.target.value)} rows={3} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    </FormField>
                    <FormField label="Key Moments to Highlight" description="What are the most important parts of the story?">
                        <textarea value={brief.keyMoments} onChange={e => handleBriefChange('keyMoments', e.target.value)} rows={3} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    </FormField>
                    <FormField label="Target Duration">
                        <input type="text" value={brief.targetDuration} onChange={e => handleBriefChange('targetDuration', e.target.value)} placeholder="e.g., '30 seconds', '3-5 minutes'" className="w-full p-2 bg-gray-700 rounded-lg" />
                    </FormField>
                </FormSection>

                <FormSection title="Audio Post-Production Plan">
                    <FormField label="Background Music (BGM) Notes">
                        <textarea value={brief.bgmNotes} onChange={e => handleBriefChange('bgmNotes', e.target.value)} placeholder="e.g., 'Start with a soft piano, build to an epic orchestral piece during the climax.'" rows={2} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    </FormField>
                    <FormField label="Ambience / Background Sound (BGS) Notes">
                        <textarea value={brief.bgsNotes} onChange={e => handleBriefChange('bgsNotes', e.target.value)} placeholder="e.g., 'Sounds of a bustling city, birds chirping in the forest scenes.'" rows={2} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    </FormField>
                    <FormField label="Sound Effects (SFX) Notes">
                        <textarea value={brief.sfxNotes} onChange={e => handleBriefChange('sfxNotes', e.target.value)} placeholder="e.g., 'Add a whoosh sound on fast transitions, a gentle click for photo reveals.'" rows={2} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    </FormField>
                     <FormField label="Voice-over / Dubbing Instructions">
                        <textarea value={brief.dubbingInstructions} onChange={e => handleBriefChange('dubbingInstructions', e.target.value)} placeholder="Provide the full script here, or describe the tone for the voice-over artist." rows={3} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    </FormField>
                </FormSection>

                 <FormSection title="Visual Post-Production Plan">
                    <FormField label="Visual Effects (VFX) Notes">
                        <textarea value={brief.vfxNotes} onChange={e => handleBriefChange('vfxNotes', e.target.value)} placeholder="e.g., 'Add lens flare to sunset shots, subtle dust particles in indoor scenes.'" rows={2} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    </FormField>
                    <FormField label="Motion Graphics (MOGRTs) Notes">
                        <textarea value={brief.mogrtsNotes} onChange={e => handleBriefChange('mogrtsNotes', e.target.value)} placeholder="e.g., 'Animated lower thirds for interviews with names and titles. An animated logo at the end.'" rows={2} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    </FormField>
                </FormSection>

                <FormField label="Additional Director's Notes">
                    <textarea value={brief.additionalNotes} onChange={e => handleBriefChange('additionalNotes', e.target.value)} placeholder="Any other creative instructions or final thoughts." rows={2} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                </FormField>

                <div className="pt-2">
                    <button type="submit" className="w-full p-3 rounded-lg bg-blue-600 hover:bg-blue-700 font-semibold disabled:bg-gray-600" disabled={!isFormValid || isSending}>
                        {isSending ? 'Generating Plan...' : 'Generate Post-Production Plan'}
                    </button>
                </div>
            </form>
        </div>
    </div>
  );
};

export default VideoStudio;
