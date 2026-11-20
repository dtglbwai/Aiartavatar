
import React, { useState } from 'react';
import { AIPresenterBrief, AvailableVoices } from '../types';

interface AIPresenterStudioProps {
  onGenerate: (brief: AIPresenterBrief) => void;
  isSending: boolean;
}

const avatars = {
  'avatar1': 'professional woman with dark hair in a business suit, in an office setting',
  'avatar2': 'friendly young man with glasses and a casual shirt, in a modern apartment',
  'avatar3': 'experienced older woman with grey hair, in a library setting',
  'avatar4': 'energetic male presenter in a tech-style studio with neon lights',
};

const AIPresenterStudio: React.FC<AIPresenterStudioProps> = ({ onGenerate, isSending }) => {
  const [brief, setBrief] = useState<AIPresenterBrief>({
    avatar: Object.values(avatars)[0],
    script: '',
    voice: AvailableVoices.Zephyr,
  });

  const handleBriefChange = (field: keyof AIPresenterBrief, value: string) => {
    setBrief(prev => ({ ...prev, [field]: value as any }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(brief);
  };

  const isFormValid = brief.script.trim() !== '';

  return (
    <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">AI Presenter Studio</h1>
          <p className="text-md text-gray-400 mt-2">Create professional videos with AI avatars. Just provide a script!</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">1. Choose Your Presenter</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(avatars).map(([key, description]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleBriefChange('avatar', description)}
                  className={`p-2 rounded-lg border-2 transition-all ${brief.avatar === description ? 'border-blue-500 scale-105' : 'border-gray-600 hover:border-gray-500'}`}
                >
                  <div className={`aspect-square bg-gray-700 rounded-md flex items-center justify-center text-center p-2`}>
                    <span className="text-xs text-gray-300">{description.split(',')[0]}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label htmlFor="script-input" className="block text-sm font-medium text-gray-300 mb-2">2. Enter Your Script</label>
            <textarea
              id="script-input"
              value={brief.script}
              onChange={e => handleBriefChange('script', e.target.value)}
              placeholder="Type or paste the text you want the presenter to say..."
              rows={8}
              className="w-full p-3 bg-gray-700 rounded-lg resize-y text-sm"
            />
          </div>

          <div>
            <label htmlFor="voice-select" className="block text-sm font-medium text-gray-300 mb-2">3. Select a Voice</label>
            <select
              id="voice-select"
              value={brief.voice}
              onChange={e => handleBriefChange('voice', e.target.value)}
              className="w-full p-2 bg-gray-700 rounded-lg"
            >
              {Object.values(AvailableVoices).map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={!isFormValid || isSending}
              className="w-full p-3 rounded-lg bg-blue-600 hover:bg-blue-700 font-semibold disabled:bg-gray-600 flex items-center justify-center gap-2"
            >
              {isSending ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Generating Video...
                </>
              ) : 'Generate Presenter Video'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AIPresenterStudio;
