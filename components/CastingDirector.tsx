
import React, { useState } from 'react';
import { CastingBrief } from '../types';

interface CastingDirectorProps {
  onGenerate: (brief: CastingBrief) => void;
}

const CastingDirector: React.FC<CastingDirectorProps> = ({ onGenerate }) => {
  const [brief, setBrief] = useState<CastingBrief>({
    characterName: '',
    ageRange: '',
    gender: '',
    physicalDescription: '',
    personalityTraits: '',
    backstory: '',
  });

  const handleBriefChange = (field: keyof CastingBrief, value: string) => {
    setBrief(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(brief);
  };

  const isFormValid = brief.characterName && brief.physicalDescription && brief.personalityTraits;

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
          <h1 className="text-2xl font-bold text-white">AI Casting Director</h1>
          <p className="text-md text-gray-400 mt-2">Create a detailed character profile and get casting ideas.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <FormField label="Character Name">
                    <input
                      type="text"
                      value={brief.characterName}
                      onChange={e => handleBriefChange('characterName', e.target.value)}
                      className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
                    />
                </FormField>
                <FormField label="Age Range">
                    <input
                      type="text"
                      value={brief.ageRange}
                      onChange={e => handleBriefChange('ageRange', e.target.value)}
                      placeholder="e.g., 25-35"
                      className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
                    />
                </FormField>
                <FormField label="Gender/Identity">
                    <input
                      type="text"
                      value={brief.gender}
                      onChange={e => handleBriefChange('gender', e.target.value)}
                      placeholder="e.g., Female"
                      className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
                    />
                </FormField>
            </div>
          
          <FormField label="Physical Description">
            <textarea
              value={brief.physicalDescription}
              onChange={e => handleBriefChange('physicalDescription', e.target.value)}
              placeholder="e.g., 'Tall, athletic build, sharp features, a scar above the left eye...'"
              rows={3}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y"
            />
          </FormField>

          <FormField label="Personality Traits">
            <textarea
              value={brief.personalityTraits}
              onChange={e => handleBriefChange('personalityTraits', e.target.value)}
              placeholder="e.g., 'Stoic and cynical on the outside, but fiercely loyal to her crew...'"
              rows={3}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y"
            />
          </FormField>

          <FormField label="Character Backstory">
            <textarea
              value={brief.backstory}
              onChange={e => handleBriefChange('backstory', e.target.value)}
              placeholder="e.g., 'A former special forces soldier, dishonorably discharged after a mission went wrong...'"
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
              Generate Casting Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CastingDirector;
