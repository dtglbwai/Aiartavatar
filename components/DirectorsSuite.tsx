import React, { useState } from 'react';
import Cinematographer from './Cinematographer';
import ProductionDesigner from './ProductionDesigner';

interface DirectorsSuiteProps {
  onGenerate: (payload: any) => void;
}

const DirectorsSuite: React.FC<DirectorsSuiteProps> = ({ onGenerate }) => {
  const [activeTab, setActiveTab] = useState<'cinematography' | 'design' | 'composition'>('cinematography');

  const compositionRules = [
    { name: 'Rule of Thirds', desc: 'Place subjects along the lines or at the intersections.' },
    { name: 'Leading Lines', desc: 'Use natural lines in the environment to draw the eye.' },
    { name: 'Framing', desc: 'Use architectural elements to frame the subject.' },
    { name: 'Symmetry', desc: 'Create balance and order.' },
  ];

  return (
    <div className="flex-1 flex flex-col p-6 bg-gray-900 rounded-2xl border border-gray-800 text-gray-200">
      <div className="flex items-center justify-between mb-8 border-b border-gray-800 pb-4">
        <h2 className="text-2xl font-black italic tracking-tighter">DIRECTOR'S SUITE</h2>
        <div className="flex gap-2">
            {(['cinematography', 'design', 'composition'] as const).map(tab => (
                <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-lg font-bold capitalize ${activeTab === tab ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'}`}
                >
                    {tab}
                </button>
            ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'cinematography' && <Cinematographer onGenerate={(brief) => onGenerate({ task: 'cinematography', data: brief })} />}
        {activeTab === 'design' && <ProductionDesigner onGenerate={(brief) => onGenerate({ task: 'design', data: brief })} />}
        {activeTab === 'composition' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {compositionRules.map(rule => (
                    <div key={rule.name} className="p-6 bg-gray-800 rounded-xl border border-gray-700">
                        <h4 className="text-lg font-bold mb-2">{rule.name}</h4>
                        <p className="text-sm text-gray-400">{rule.desc}</p>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default DirectorsSuite;
