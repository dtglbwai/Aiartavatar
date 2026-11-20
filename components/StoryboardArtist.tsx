
import React, { useState } from 'react';
import { StoryboardBrief } from '../types';

interface StoryboardArtistProps {
  onGenerate: (brief: StoryboardBrief) => void;
}

const StoryboardArtist: React.FC<StoryboardArtistProps> = ({ onGenerate }) => {
  const [brief, setBrief] = useState<StoryboardBrief>({
    sceneDescription: '',
    numberOfPanels: 4,
    cameraAngle: 'Variety of angles (wide, medium, close-up)',
    style: 'Clean black and white sketch style',
  });

  const handleBriefChange = (field: keyof StoryboardBrief, value: string | number) => {
    setBrief(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(brief);
  };

  const isFormValid = brief.sceneDescription && brief.style;

  const FormField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {children}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-2xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">AI Storyboard Artist</h1>
          <p className="text-md text-gray-400 mt-2">Visualize your scene with AI-generated storyboard panels.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Scene Description">
            <textarea
              value={brief.sceneDescription}
              onChange={e => handleBriefChange('sceneDescription', e.target.value)}
              placeholder="Describe the scene from your script. Be specific about actions, characters, and key objects."
              rows={5}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y"
            />
          </FormField>
          
          <FormField label="Panel Layout">
             <select
               value={brief.numberOfPanels}
               onChange={e => handleBriefChange('numberOfPanels', parseInt(e.target.value))}
               className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
             >
               <option value="2">2 Panels</option>
               <option value="4">4 Panels (Standard)</option>
               <option value="6">6 Panels (Detailed)</option>
               <option value="9">9 Panels (Comic Style)</option>
             </select>
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Camera Angle Notes">
              <input
                type="text"
                value={brief.cameraAngle}
                onChange={e => handleBriefChange('cameraAngle', e.target.value)}
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              />
            </FormField>
            <FormField label="Art Style">
              <input
                type="text"
                value={brief.style}
                onChange={e => handleBriefChange('style', e.target.value)}
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              />
            </FormField>
          </div>
          
          <div className="pt-4">
             <button
              type="submit"
              disabled={!isFormValid}
              className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              Generate Storyboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StoryboardArtist;
