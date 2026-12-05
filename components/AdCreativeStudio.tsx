import React, { useState } from 'react';
import { AdCreativeBrief, AdPlatform, ToneOfVoice } from '../types';
import { blobToBase64 } from '../utils/fileUtils';

interface AdCreativeStudioProps {
  onGenerate: (brief: AdCreativeBrief) => void;
  isSending: boolean;
}

const FormField: React.FC<{ label: string; children: React.ReactNode; description?: string }> = ({ label, children, description }) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {description && <p className="text-xs text-gray-400 mb-2">{description}</p>}
      {children}
    </div>
);

const AdCreativeStudio: React.FC<AdCreativeStudioProps> = ({ onGenerate, isSending }) => {
  const [brief, setBrief] = useState<AdCreativeBrief>({
    productName: '',
    productDescription: '',
    targetAudience: '',
    toneOfVoice: ToneOfVoice.PLAYFUL,
    platform: AdPlatform.FACEBOOK_FEED,
    brandLogo: undefined,
    brandColors: { primary: '#1D4ED8', secondary: '#FFFFFF' },
    visualPrompt: '',
    ctaText: 'Learn More',
  });

  const handleBriefChange = (field: keyof AdCreativeBrief, value: any) => {
    setBrief(prev => ({ ...prev, [field]: value }));
  };
  
  const handleColorChange = (colorType: 'primary' | 'secondary', value: string) => {
    setBrief(prev => ({
        ...prev,
        brandColors: {
            ...prev.brandColors,
            [colorType]: value
        }
    }));
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const base64 = await blobToBase64(file);
      handleBriefChange('brandLogo', base64);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(brief);
  };

  const isFormValid = brief.productName && brief.productDescription && brief.targetAudience && brief.visualPrompt;

  return (
    <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">TrueArtAvatar AdFX Studio</h1>
          <p className="text-md text-gray-400 mt-2">Generate a complete ad creative with visuals and copy.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Campaign Basics */}
          <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
            <h3 className="text-lg font-semibold text-gray-200 mb-3 border-b border-gray-600 pb-2">Campaign Basics</h3>
            <div className="space-y-4">
              <FormField label="Product / Service Name">
                <input type="text" value={brief.productName} onChange={e => handleBriefChange('productName', e.target.value)} placeholder="e.g., 'Aura Smartwatch'" className="w-full p-2 bg-gray-700 rounded-lg" />
              </FormField>
              <FormField label="Product / Service Description">
                <textarea value={brief.productDescription} onChange={e => handleBriefChange('productDescription', e.target.value)} placeholder="e.g., 'A sleek smartwatch with AI health tracking and 14-day battery life.'" rows={2} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
              </FormField>
              <FormField label="Target Audience">
                <input type="text" value={brief.targetAudience} onChange={e => handleBriefChange('targetAudience', e.target.value)} placeholder="e.g., 'Tech-savvy professionals aged 25-40 who are into fitness.'" className="w-full p-2 bg-gray-700 rounded-lg" />
              </FormField>
              <FormField label="Tone of Voice">
                <select value={brief.toneOfVoice} onChange={e => handleBriefChange('toneOfVoice', e.target.value as ToneOfVoice)} className="w-full p-2 bg-gray-700 rounded-lg">
                  {Object.values(ToneOfVoice).map(t => <option key={t} value={t}>{t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                </select>
              </FormField>
            </div>
          </div>
          
          {/* Section 2: Brand & Creative */}
          <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
            <h3 className="text-lg font-semibold text-gray-200 mb-3 border-b border-gray-600 pb-2">Brand & Creative</h3>
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField label="Brand Logo (Optional)">
                        <input type="file" accept="image/png, image/jpeg" onChange={handleLogoUpload} className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700"/>
                        {brief.brandLogo && <img src={brief.brandLogo} alt="Logo Preview" className="w-16 h-16 mt-2 rounded-md object-contain p-1 bg-white/10"/>}
                    </FormField>
                    <FormField label="Brand Colors">
                        <div className="flex items-center gap-4">
                            <div>
                                <label className="text-xs text-gray-400">Primary</label>
                                <input type="color" value={brief.brandColors.primary} onChange={e => handleColorChange('primary', e.target.value)} className="w-12 h-10 p-1 bg-gray-700 rounded-lg" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-400">Secondary</label>
                                <input type="color" value={brief.brandColors.secondary} onChange={e => handleColorChange('secondary', e.target.value)} className="w-12 h-10 p-1 bg-gray-700 rounded-lg" />
                            </div>
                        </div>
                    </FormField>
                </div>
                <FormField label="Ad Platform">
                     <select value={brief.platform} onChange={e => handleBriefChange('platform', e.target.value as AdPlatform)} className="w-full p-2 bg-gray-700 rounded-lg">
                        {Object.values(AdPlatform).map(p => <option key={p} value={p}>{p.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                     </select>
                </FormField>
                <FormField label="Visual Prompt" description="Describe the image you want the AI to create for your ad.">
                    <textarea value={brief.visualPrompt} onChange={e => handleBriefChange('visualPrompt', e.target.value)} placeholder="e.g., 'A dynamic shot of someone running through a futuristic city at sunrise, showing the Aura smartwatch on their wrist.'" rows={3} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                </FormField>
                <FormField label="Call to Action (CTA) Text">
                    <input type="text" value={brief.ctaText} onChange={e => handleBriefChange('ctaText', e.target.value)} placeholder="e.g., 'Shop Now', 'Learn More', 'Get Yours Today'" className="w-full p-2 bg-gray-700 rounded-lg" />
                </FormField>
            </div>
          </div>
          
          <div className="pt-2">
            <button type="submit" disabled={!isFormValid || isSending} className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                 {isSending ? (
                    <>
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Generating Creative...
                    </>
                 ) : "Generate Ad Creative"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdCreativeStudio;