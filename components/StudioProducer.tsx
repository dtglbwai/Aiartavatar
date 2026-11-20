

import React, { useState } from 'react';
import { StudioProductionBrief, ProductionGoal } from '../types';

interface StudioProducerProps {
  onGeneratePlan: (brief: StudioProductionBrief) => void;
}

const StudioProducer: React.FC<StudioProducerProps> = ({ onGeneratePlan }) => {
  const [brief, setBrief] = useState<StudioProductionBrief>({
    trackTitle: '',
    productionGoal: ProductionGoal.RADIO_READY_POP,
    compositionPlan: '',
    vocalPerformanceAnalysis: '',
    additionalNotes: '',
  });

  const handleBriefChange = (field: keyof StudioProductionBrief, value: string) => {
    setBrief(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGeneratePlan(brief);
  };

  const isFormValid = brief.trackTitle && brief.compositionPlan && brief.vocalPerformanceAnalysis;
  
  const FormField: React.FC<{ label: string; children: React.ReactNode; description?: string }> = ({ label, children, description }) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {description && <p className="text-xs text-gray-400 mb-2">{description}</p>}
      {children}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">AI Studio Producer</h1>
          <p className="text-md text-gray-400 mt-2">Provide your assets to generate a final production & mastering plan.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Track Title">
            <input
              type="text"
              value={brief.trackTitle}
              onChange={e => handleBriefChange('trackTitle', e.target.value)}
              placeholder="e.g., 'Midnight Drive'"
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </FormField>
          
          <FormField label="Production Goal">
              <select
                value={brief.productionGoal}
                onChange={e => handleBriefChange('productionGoal', e.target.value)}
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Object.values(ProductionGoal).map(p => (
                  <option key={p} value={p}>{p.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
                ))}
              </select>
          </FormField>

          <FormField label="Composition Plan" description="Paste the full output from the AI Music Composer.">
            <textarea
              value={brief.compositionPlan}
              onChange={e => handleBriefChange('compositionPlan', e.target.value)}
              rows={5}
              placeholder="Paste composition plan here..."
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs"
            />
          </FormField>

          <FormField label="Vocal Performance Analysis" description="Paste the full feedback from the AI Vocal Coach.">
            <textarea
              value={brief.vocalPerformanceAnalysis}
              onChange={e => handleBriefChange('vocalPerformanceAnalysis', e.target.value)}
              rows={5}
              placeholder="Paste vocal analysis here..."
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs"
            />
          </FormField>
          
          <FormField label="Additional Notes (Optional)">
            <input
              type="text"
              value={brief.additionalNotes}
              onChange={e => handleBriefChange('additionalNotes', e.target.value)}
              placeholder="e.g., 'Make the chorus vocals extra wide.'"
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </FormField>
          
          <div className="pt-4">
             <button
              type="submit"
              disabled={!isFormValid}
              className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
            >
              Generate Production & Mastering Plan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudioProducer;
