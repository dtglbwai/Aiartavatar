
import React, { useState } from 'react';
import { CinematographerBrief } from '../types';

interface CinematographerProps {
  onGenerate: (brief: CinematographerBrief) => void;
}

const Cinematographer: React.FC<CinematographerProps> = ({ onGenerate }) => {
  const [brief, setBrief] = useState<CinematographerBrief>({
    sceneSummary: '',
    mood: 'Suspenseful',
    lightingStyle: 'Low-key / Noir',
    cameraMovement: 'Slow dolly shots and static',
  });

  const handleBriefChange = (field: keyof CinematographerBrief, value: string) => {
    setBrief(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(brief);
  };

  const isFormValid = brief.sceneSummary && brief.mood;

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
          <h1 className="text-2xl font-bold text-white">AI Cinematographer</h1>
          <p className="text-md text-gray-400 mt-2">Generate a professional shot list and lighting plan.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Scene Summary">
            <textarea
              value={brief.sceneSummary}
              onChange={e => handleBriefChange('sceneSummary', e.target.value)}
              placeholder="e.g., 'A detective interrogates a nervous witness in a dimly lit office.'"
              rows={4}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y"
            />
          </FormField>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Overall Mood">
              <input
                type="text"
                value={brief.mood}
                onChange={e => handleBriefChange('mood', e.target.value)}
                placeholder="e.g., 'Tense', 'Romantic', 'Chaotic'"
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              />
            </FormField>
            <FormField label="Lighting Style">
              <input
                type="text"
                value={brief.lightingStyle}
                onChange={e => handleBriefChange('lightingStyle', e.target.value)}
                placeholder="e.g., 'High-key', 'Noir', 'Naturalistic'"
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              />
            </FormField>
          </div>

          <FormField label="Composition/Frame Coach">
            <select
              value={brief.cameraMovement}
              onChange={e => handleBriefChange('cameraMovement', e.target.value)}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
            >
              <option value="Rule of Thirds">Rule of Thirds</option>
              <option value="Symmetry">Symmetry</option>
              <option value="Leading Lines">Leading Lines</option>
              <option value="Golden Ratio">Golden Ratio</option>
              <option value="Frame Within a Frame">Frame Within a Frame</option>
            </select>
          </FormField>
          
          <div className="pt-4">
             <button
              type="submit"
              disabled={!isFormValid}
              className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              Generate Shot List
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Cinematographer;
