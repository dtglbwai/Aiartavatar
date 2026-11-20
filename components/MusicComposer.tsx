
import React, { useState } from 'react';
import { 
    MusicCompositionBrief, 
    MusicGenre, 
    MusicMood,
    StudioProductionBrief,
    ProductionGoal
} from '../types';
import RecordingStudio from './RecordingStudio'; // We'll reuse this as a child component

interface MusicStudioProps {
  onGenerate: (payload: { task: 'compose' | 'produce'; data: any; }) => void;
  onVocalFeedback: (audioBase64: string) => void;
}

type StudioStep = 'compose' | 'record' | 'produce';

const MusicStudio: React.FC<MusicStudioProps> = ({ onGenerate, onVocalFeedback }) => {
  const [step, setStep] = useState<StudioStep>('compose');

  // State for all steps
  const [compositionBrief, setCompositionBrief] = useState<MusicCompositionBrief>({
    songTitle: '', genre: MusicGenre.POP, mood: MusicMood.HAPPY_UPBEAT,
    instrumentation: '', tempo: '', theme: '',
  });
  const [productionBrief, setProductionBrief] = useState<StudioProductionBrief>({
      trackTitle: '', productionGoal: ProductionGoal.RADIO_READY_POP,
      compositionPlan: '', vocalPerformanceAnalysis: '', additionalNotes: ''
  });

  const isCompositionFormValid = compositionBrief.songTitle && compositionBrief.instrumentation && compositionBrief.theme;
  const isProductionFormValid = productionBrief.trackTitle && productionBrief.compositionPlan && productionBrief.vocalPerformanceAnalysis;


  const renderStepIndicator = () => (
    <div className="flex justify-center items-center gap-4 mb-6">
      {['Compose', 'Record', 'Produce'].map((s, i) => {
        const stepId = s.toLowerCase() as StudioStep;
        const isActive = step === stepId;
        const isDone = (step === 'record' && i < 1) || (step === 'produce' && i < 2);
        return (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 ${isActive ? 'text-blue-400' : isDone ? 'text-green-400' : 'text-gray-500'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${isActive ? 'border-blue-400 bg-blue-900/50' : isDone ? 'border-green-400 bg-green-900/50' : 'border-gray-600'}`}>
                {i + 1}
              </div>
              <span className="font-semibold">{s}</span>
            </div>
            {i < 2 && <div className="flex-1 h-px bg-gray-600"></div>}
          </React.Fragment>
        );
      })}
    </div>
  );

  const renderComposeStep = () => (
    <form onSubmit={(e) => { e.preventDefault(); onGenerate({ task: 'compose', data: compositionBrief }); }} className="space-y-4">
        <input type="text" value={compositionBrief.songTitle} onChange={e => setCompositionBrief(p => ({...p, songTitle: e.target.value}))} placeholder="Song Title" className="w-full p-2 bg-gray-700 rounded-lg"/>
        {/* Other fields for composition... */}
        <textarea value={compositionBrief.instrumentation} onChange={e => setCompositionBrief(p => ({...p, instrumentation: e.target.value}))} placeholder="Instrumentation" rows={2} className="w-full p-2 bg-gray-700 rounded-lg"/>
        <textarea value={compositionBrief.theme} onChange={e => setCompositionBrief(p => ({...p, theme: e.target.value}))} placeholder="Core Theme / Idea" rows={2} className="w-full p-2 bg-gray-700 rounded-lg"/>
        <button type="submit" disabled={!isCompositionFormValid} className="w-full p-3 bg-blue-600 rounded-lg">Generate Composition Plan</button>
        <p className="text-xs text-center text-gray-400">After generating, copy the plan from the chat, then proceed to the next step.</p>
    </form>
  );

  const renderRecordStep = () => (
    <RecordingStudio onGetFeedback={onVocalFeedback} />
  );

  const renderProduceStep = () => (
    <form onSubmit={(e) => { e.preventDefault(); onGenerate({ task: 'produce', data: productionBrief }); }} className="space-y-4">
        <input type="text" value={productionBrief.trackTitle} onChange={e => setProductionBrief(p => ({...p, trackTitle: e.target.value}))} placeholder="Track Title" className="w-full p-2 bg-gray-700 rounded-lg"/>
        <textarea value={productionBrief.compositionPlan} onChange={e => setProductionBrief(p => ({...p, compositionPlan: e.target.value}))} placeholder="Paste Composition Plan from Step 1..." rows={5} className="w-full p-2 bg-gray-700 rounded-lg font-mono text-xs"/>
        <textarea value={productionBrief.vocalPerformanceAnalysis} onChange={e => setProductionBrief(p => ({...p, vocalPerformanceAnalysis: e.target.value}))} placeholder="Paste Vocal Feedback from Step 2..." rows={5} className="w-full p-2 bg-gray-700 rounded-lg font-mono text-xs"/>
        <button type="submit" disabled={!isProductionFormValid} className="w-full p-3 bg-blue-600 rounded-lg">Generate Production & Mastering Plan</button>
    </form>
  );

  return (
    <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">AI Music Studio</h1>
          <p className="text-md text-gray-400 mt-2">A complete workflow from idea to mastered track.</p>
        </div>
        {renderStepIndicator()}
        <div className="mt-6 p-4 bg-gray-800 rounded-lg">
            {step === 'compose' && renderComposeStep()}
            {step === 'record' && renderRecordStep()}
            {step === 'produce' && renderProduceStep()}
        </div>
        <div className="flex justify-between mt-4">
            <button onClick={() => setStep(p => p === 'record' ? 'compose' : 'record')} disabled={step === 'compose'} className="px-4 py-2 bg-gray-600 rounded-lg disabled:opacity-50">Previous</button>
            <button onClick={() => setStep(p => p === 'compose' ? 'record' : 'produce')} disabled={step === 'produce'} className="px-4 py-2 bg-gray-600 rounded-lg disabled:opacity-50">Next</button>
        </div>
      </div>
    </div>
  );
};

export default MusicStudio;
