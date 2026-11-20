
import React, { useState } from 'react';
import { ProductionDesignBrief, DesignElement } from '../types';

interface ProductionDesignerProps {
  onGenerate: (brief: ProductionDesignBrief) => void;
}

const ProductionDesigner: React.FC<ProductionDesignerProps> = ({ onGenerate }) => {
  const [brief, setBrief] = useState<ProductionDesignBrief>({
    elementToDesign: DesignElement.SET,
    description: '',
    artStyle: 'Sci-Fi Realism',
    era: 'Futuristic',
  });

  const handleBriefChange = (field: keyof ProductionDesignBrief, value: string) => {
    setBrief(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(brief);
  };

  const isFormValid = brief.description && brief.artStyle;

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
          <h1 className="text-2xl font-bold text-white">AI Production Designer</h1>
          <p className="text-md text-gray-400 mt-2">Generate concept art for sets, costumes, and props.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Element to Design">
             <select
                value={brief.elementToDesign}
                onChange={e => handleBriefChange('elementToDesign', e.target.value)}
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              >
                {Object.values(DesignElement).map(e => (
                  <option key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</option>
                ))}
              </select>
          </FormField>
          
          <FormField label="Detailed Description">
            <textarea
              value={brief.description}
              onChange={e => handleBriefChange('description', e.target.value)}
              placeholder={`Describe the ${brief.elementToDesign}... e.g., 'The bridge of a starship, minimalist design with holographic displays.'`}
              rows={4}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y"
            />
          </FormField>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Art Style">
              <input
                type="text"
                value={brief.artStyle}
                onChange={e => handleBriefChange('artStyle', e.target.value)}
                placeholder="e.g., 'Gothic', 'Art Deco', 'Cyberpunk'"
                className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg"
              />
            </FormField>
            <FormField label="Era / Time Period">
              <input
                type="text"
                value={brief.era}
                onChange={e => handleBriefChange('era', e.target.value)}
                placeholder="e.g., 'Victorian England', '23rd Century'"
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
              Generate Concept Art
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductionDesigner;
