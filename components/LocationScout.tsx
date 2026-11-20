
import React, { useState } from 'react';
import { LocationBrief } from '../types';

interface LocationScoutProps {
  onGenerate: (brief: LocationBrief) => void;
}

const LocationScout: React.FC<LocationScoutProps> = ({ onGenerate }) => {
  const [brief, setBrief] = useState<LocationBrief>({
    setting: '',
    timeOfDay: 'Night',
    mood: 'Ominous and futuristic',
    keyElements: '',
  });

  const handleBriefChange = (field: keyof LocationBrief, value: string) => {
    setBrief(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(brief);
  };

  const isFormValid = brief.setting && brief.keyElements;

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
          <h1 className="text-2xl font-bold text-white">AI Location Scout</h1>
          <p className="text-md text-gray-400 mt-2">Visualize the perfect setting for your scene.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="General Setting">
            <input
              type="text"
              value={brief.setting}
              onChange={e => handleBriefChange('setting', e.target.value)}
              placeholder="e.g., 'A forgotten temple in a jungle', 'A bustling cyberpunk market'"
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
            />
          </FormField>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Time of Day">
              <input
                type="text"
                value={brief.timeOfDay}
                onChange={e => handleBriefChange('timeOfDay', e.target.value)}
                placeholder="e.g., 'Golden hour', 'Misty morning'"
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              />
            </FormField>
            <FormField label="Mood & Atmosphere">
              <input
                type="text"
                value={brief.mood}
                onChange={e => handleBriefChange('mood', e.target.value)}
                placeholder="e.g., 'Peaceful and serene', 'Chaotic and dangerous'"
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              />
            </FormField>
          </div>

          <FormField label="Key Visual Elements">
            <textarea
              value={brief.keyElements}
              onChange={e => handleBriefChange('keyElements', e.target.value)}
              placeholder="e.g., 'Ancient moss-covered statues, a glowing magical artifact, bioluminescent plants.'"
              rows={3}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y"
            />
          </FormField>
          
          <div className="pt-4">
             <button
              type="submit"
              disabled={!isFormValid}
              className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              Generate Location Concept
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LocationScout;
