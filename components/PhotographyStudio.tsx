

import React, { useState } from 'react';
import { PhotographyBrief, PhotoStyle, LightingStyle, CompositionStyle, ImageAspectRatio, FilmboxStyle } from '../types';

interface PhotographyStudioProps {
  onGenerate: (brief: PhotographyBrief) => void;
}

const PhotographyStudio: React.FC<PhotographyStudioProps> = ({ onGenerate }) => {
  const [brief, setBrief] = useState<PhotographyBrief>({
    subject: '',
    photoStyle: PhotoStyle.PORTRAIT,
    aspectRatio: ImageAspectRatio.FOUR_TO_THREE,
    cameraType: 'DSLR',
    lens: '50mm f/1.8',
    aperture: 'f/2.8',
    shutterSpeed: '1/250s',
    iso: '100',
    whiteBalance: '5500K (Daylight)',
    lightingStyle: LightingStyle.NATURAL_LIGHT,
    composition: CompositionStyle.RULE_OF_THIRDS,
    filmStock: '',
    filmboxStyle: FilmboxStyle.NONE,
  });

  const handleBriefChange = (field: keyof PhotographyBrief, value: string) => {
    setBrief(prev => ({ ...prev, [field]: value as any }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(brief);
  };

  const isFormValid = brief.subject.trim() !== '';

  const FormField: React.FC<{ label: string; children: React.ReactNode; description?: string }> = ({ label, children, description }) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {description && <p className="text-xs text-gray-400 mb-2">{description}</p>}
      {children}
    </div>
  );

  const availableFilmboxStyles = Object.values(FilmboxStyle).filter(
    style => style !== FilmboxStyle.NEGATIVE_TO_COLOR && style !== FilmboxStyle.BW_RESTORATION
  );

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">AI Photography Studio</h1>
          <p className="text-md text-gray-400 mt-2">Craft the perfect shot by defining your subject, composition, and camera settings.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Subject">
            <textarea
              value={brief.subject}
              onChange={e => handleBriefChange('subject', e.target.value)}
              placeholder="e.g., 'A classic red sports car on a winding coastal road at sunset'"
              rows={3}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </FormField>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField label="Photo Style">
              <select value={brief.photoStyle} onChange={e => handleBriefChange('photoStyle', e.target.value)} className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg">
                {Object.values(PhotoStyle).map(s => <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
              </select>
            </FormField>
            <FormField label="Composition">
              <select value={brief.composition} onChange={e => handleBriefChange('composition', e.target.value)} className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg">
                {Object.values(CompositionStyle).map(c => <option key={c} value={c}>{c.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
              </select>
            </FormField>
            <FormField label="Aspect Ratio">
              <select value={brief.aspectRatio} onChange={e => handleBriefChange('aspectRatio', e.target.value)} className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg">
                {Object.values(ImageAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </FormField>
          </div>
          
          <div className="pt-2 mt-2 border-t border-gray-700">
            <h3 className="text-lg font-semibold text-gray-200 my-2 text-center">Camera & Lighting</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Camera Type">
                <input type="text" value={brief.cameraType} onChange={e => handleBriefChange('cameraType', e.target.value)} placeholder="e.g., 'DSLR', 'Vintage Film Camera'" className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg" />
              </FormField>
              <FormField label="Lens">
                <input type="text" value={brief.lens} onChange={e => handleBriefChange('lens', e.target.value)} placeholder="e.g., '85mm f/1.4', 'Wide-angle 24mm'" className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg" />
              </FormField>
              <FormField label="Aperture">
                <input type="text" value={brief.aperture} onChange={e => handleBriefChange('aperture', e.target.value)} placeholder="e.g., 'f/1.8 (blurry background)'" className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg" />
              </FormField>
              <FormField label="Shutter Speed">
                <input type="text" value={brief.shutterSpeed} onChange={e => handleBriefChange('shutterSpeed', e.target.value)} placeholder="e.g., '1/2000s (freeze motion)'" className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg" />
              </FormField>
              <FormField label="ISO">
                <input type="text" value={brief.iso} onChange={e => handleBriefChange('iso', e.target.value)} placeholder="e.g., '100 (low noise)'" className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg" />
              </FormField>
              <FormField label="White Balance">
                <input type="text" value={brief.whiteBalance} onChange={e => handleBriefChange('whiteBalance', e.target.value)} placeholder="e.g., '5500K (Daylight)'" className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg" />
              </FormField>
              <FormField label="Lighting Style">
                <select value={brief.lightingStyle} onChange={e => handleBriefChange('lightingStyle', e.target.value)} className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg">
                  {Object.values(LightingStyle).map(l => <option key={l} value={l}>{l.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                </select>
              </FormField>
                   <FormField label="LUT / Color Grade Style" description="Select a predefined film emulation or color grade.">
               <select value={brief.filmboxStyle} onChange={e => handleBriefChange('filmboxStyle', e.target.value)} className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg">
                   {availableFilmboxStyles.map(s => <option key={s} value={s}>{s === FilmboxStyle.NONE ? 'None' : s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
               </select>
            </FormField>
            </div>
          </div>

           <div className="pt-2 mt-2 border-t border-gray-700">
                <h3 className="text-lg font-semibold text-gray-200 my-2 text-center">Filmbox / Color Grading</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {availableFilmboxStyles.map(style => (
                        <button key={style} type="button" onClick={() => handleBriefChange('filmboxStyle', style)} className={`p-2 rounded-md text-xs transition-colors ${brief.filmboxStyle === style ? 'bg-blue-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`}>
                           {style === FilmboxStyle.NONE ? 'None' : style.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </button>
                    ))}
                </div>
            </div>
          
          <div className="pt-4">
             <button type="submit" disabled={!isFormValid} className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed">
              Generate Photograph
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PhotographyStudio;