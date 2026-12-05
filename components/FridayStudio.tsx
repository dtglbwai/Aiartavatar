import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Calendar } from 'lucide-react';

const FridayStudio: React.FC = () => {
  const [task, setTask] = useState('');
  return (
    <StudioBase mode={ChatMode.FRIDAY_STUDIO} title="TrueArtAvatar WorkFlowAI Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={task} onChange={e => setTask(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="What task to plan..." />
          <button onClick={() => handleGenerate(`Plan task: ${task}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-yellow-500 p-3 rounded-lg hover:bg-yellow-600">
            <Calendar size={20} /> {loading ? 'Planning...' : 'Plan Task'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default FridayStudio;
