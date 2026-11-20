
import React, { useState } from 'react';
import { ActionBrief } from '../types';

interface ActionChoreographerProps {
  onGenerate: (brief: ActionBrief) => void;
}

const ActionChoreographer: React.FC<ActionChoreographerProps> = ({ onGenerate }) => {
  const [brief, setBrief] = useState<ActionBrief>({
    sceneSetting: '',
    numberOfCombatants: '2',
    fightingStyles: 'Martial Arts',
    keyMoments: '',
    intensity: 'Gritty and realistic',
  });

  const handleBriefChange = (field: keyof ActionBrief, value: string) => {
    setBrief(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(brief);
  };

  const isFormValid = brief.sceneSetting && brief.keyMoments;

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
          <h1 className="text-2xl font-bold text-white">AI Action Choreographer</h1>
          <p className="text-md text-gray-400 mt-2">Design a thrilling action sequence, beat by beat.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Scene Setting">
            <input
              type="text"
              value={brief.sceneSetting}
              onChange={e => handleBriefChange('sceneSetting', e.target.value)}
              placeholder="e.g., 'A rainy rooftop in a neon-lit city'"
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
            />
          </FormField>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Number of Combatants">
              <input
                type="text"
                value={brief.numberOfCombatants}
                onChange={e => handleBriefChange('numberOfCombatants', e.target.value)}
                placeholder="e.g., '2', '1 vs 5'"
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              />
            </FormField>
            <FormField label="Fighting Style(s)">
              <input
                type="text"
                value={brief.fightingStyles}
                onChange={e => handleBriefChange('fightingStyles', e.target.value)}
                placeholder="e.g., 'Kung Fu, Krav Maga, Swordplay'"
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              />
            </FormField>
          </div>

          <FormField label="Key Moments or Beats">
            <textarea
              value={brief.keyMoments}
              onChange={e => handleBriefChange('keyMoments', e.target.value)}
              placeholder="e.g., 'Hero disarms an opponent, a narrow escape through a window, a final standoff.'"
              rows={3}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y"
            />
          </FormField>

          <FormField label="Intensity & Tone">
            <select
              value={brief.intensity}
              onChange={e => handleBriefChange('intensity', e.target.value)}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
            >
              <option>Gritty and realistic</option>
              <option>Highly stylized and acrobatic</option>
              <option>Slapstick and comedic</option>
              <option>Tense and suspenseful</option>
            </select>
          </FormField>
          
          <div className="pt-4">
             <button
              type="submit"
              disabled={!isFormValid}
              className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              Generate Action Sequence
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ActionChoreographer;
