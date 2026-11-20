
import React, { useState, useRef } from 'react';
import MaskingCanvas, { MaskingCanvasHandle } from './MaskingCanvas';
import PhotographyStudio from './PhotographyStudio';
import ImageTransformStudio from './ImageTransformStudio';
import { 
    DesignTask,
    LogoBrief,
    BannerBrief,
    BannerPlatform,
    PhotographyBrief,
    ImageAspectRatio,
    ImageStudioTask,
} from '../types';
import { blobToBase64 } from '../utils/fileUtils';
import { geminiService } from '../services/geminiService';

interface DesignStudioProps {
    onGenerate: (payload: { task: DesignTask | ImageStudioTask; data: any; }) => void;
    isSending: boolean;
    messages: any[];
}

type MainTab = 'discovery' | 'create' | 'character' | 'publishing' | 'merch' | 'design' | 'edit' | 'utility' | 'history';

const AESTHETIC_STYLES = [
    { id: 'none', name: 'None', prompt: '' },
    { id: 'cinematic', name: 'Cinematic', prompt: 'cinematic lighting, hyper-realistic, 8k, highly detailed' },
    { id: 'anime', name: 'Anime', prompt: 'anime style, vibrant colors, expressive characters, clean lines' },
    { id: 'oil', name: 'Oil Painting', prompt: 'classical oil painting, thick brushstrokes, rich textures, canvas texture' },
    { id: 'cyberpunk', name: 'Cyberpunk', prompt: 'cyberpunk aesthetic, neon lights, futuristic, rainy streets, high contrast' },
    { id: 'watercolor', name: 'Watercolor', prompt: 'soft watercolor painting, bleeding colors, artistic, ethereal' },
    { id: '3d', name: '3D Render', prompt: 'octane render, unreal engine 5, 3d isometric, c4d, ray tracing' },
    { id: 'vintage', name: 'Vintage Photo', prompt: '1970s film photo, grainy, faded colors, nostalgic vibe' },
];

const DISCOVERY_FEED = [
    { id: '1', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=500&auto=format&fit=crop', title: 'Abstract Flow', prompt: 'Ethereal blue abstract flows, 8k, cinematic' },
    { id: '2', url: 'https://images.unsplash.com/photo-1633167606207-d840b5070fc2?q=80&w=500&auto=format&fit=crop', title: 'Cyberpunk City', prompt: 'Neon futuristic city at night, rain, reflections' },
    { id: '3', url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=500&auto=format&fit=crop', title: 'Portrait Study', prompt: 'Renaissance oil painting of a noble, chiaroscuro' },
    { id: '4', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=500&auto=format&fit=crop', title: 'Cinematic Portrait', prompt: 'Close up of a woman, golden hour, bokeh' },
    { id: '5', url: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=500&auto=format&fit=crop', title: 'Sci-Fi Corridor', prompt: 'Futuristic spaceship interior, clean white aesthetic' },
    { id: '6', url: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?q=80&w=500&auto=format&fit=crop', title: 'Minimalist Architecture', prompt: 'Brutalist concrete building, shadow play, sky' },
];

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-xs font-black transition-all rounded-xl whitespace-nowrap ${
            isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-gray-400 hover:text-white hover:bg-gray-800'
        }`}
    >
        {label}
    </button>
);

const SubTabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button onClick={onClick} className={`px-4 py-2 text-sm rounded-full transition-all whitespace-nowrap ${isActive ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
        {label}
    </button>
);

const DesignStudio: React.FC<DesignStudioProps> = ({ onGenerate, isSending, messages }) => {
  const [mainTab, setMainTab] = useState<MainTab>('discovery');
  const [isEnhancing, setIsEnhancing] = useState(false);
  
  // -- Global Advanced State --
  const [selectedModel, setSelectedModel] = useState<'flash' | 'imagen'>('flash');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('none');

  // -- Create Tab State --
  const [createSubTab, setCreateSubTab] = useState<'photo' | 'vector' | 'icons' | 'text' | 'sketch'>('photo');
  const [vectorPrompt, setVectorPrompt] = useState('');
  const [vectorAspectRatio, setVectorAspectRatio] = useState<ImageAspectRatio>(ImageAspectRatio.ONE_TO_ONE);
  const [iconSubject, setIconSubject] = useState('');
  const [iconStyle, setIconStyle] = useState('Minimalist line art');
  const [textEffectContent, setTextEffectContent] = useState('');
  const [textEffectStyle, setTextEffectStyle] = useState('Liquid Chrome');
  const [sketchImage, setSketchImage] = useState<string | null>(null);
  const [sketchPrompt, setSketchPrompt] = useState('');

  // -- Edit Tab State --
  const [editSubTab, setEditSubTab] = useState<'inpaint' | 'human_inpaint' | 'eraser' | 'background' | 'upscale' | 'text_in_image' | 'stylize'>('inpaint');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [bgMode, setBgMode] = useState<'remove' | 'remix'>('remove');
  const maskingCanvasRef = useRef<MaskingCanvasHandle>(null);

  // -- Merch & Business Tab State --
  const [merchSubTab, setMerchSubTab] = useState<'product' | 'influencer' | 'logo' | 'banner' | 'tshirt' | 'fashion' | 'mockup'>('product');
  const [logoBrief, setLogoBrief] = useState<LogoBrief>({ companyName: '', slogan: '', industry: '', style: 'Modern', colors: '', keywords: '' });
  const [bannerBrief, setBannerBrief] = useState<BannerBrief>({ headline: '', subheading: '', cta: '', platform: BannerPlatform.WEBSITE_HERO, style: 'Professional' });
  const [productImage, setProductImage] = useState<string | null>(null);
  const [productPrompt, setProductPrompt] = useState('');

  // -- Character Tab State --
  const [charSubTab, setCharSubTab] = useState<'consistent' | 'creator' | 'face' | 'pet' | 'model' | 'pose' | 'depth'>('creator');
  const [charImage, setCharImage] = useState<string | null>(null); 
  const [charPrompt, setCharPrompt] = useState('');

  // -- Publishing Tab State --
  const [pubSubTab, setPubSubTab] = useState<'cover' | 'kdp' | 'storybook' | 'thumbnail'>('cover');
  const [pubPrompt, setPubPrompt] = useState('');
  const [pubTitle, setPubTitle] = useState('');

  // -- Design Assets Tab State --
  const [designSubTab, setDesignSubTab] = useState<'pattern' | 'clipart' | 'coloring'>('pattern');
  const [designPrompt, setDesignPrompt] = useState('');

  // -- Utility Tab State --
  const [utilSubTab, setUtilSubTab] = useState<'prompt' | 'variations' | 'faceswap' | 'extend' | 'replicator'>('prompt');
  const [utilImage, setUtilImage] = useState<string | null>(null);
  const [utilImage2, setUtilImage2] = useState<string | null>(null);
  const [utilPrompt, setUtilPrompt] = useState('');

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, setImage: (b64: string) => void) => {
    const file = event.target.files?.[0];
    if (file) {
      const base64 = await blobToBase64(file);
      setImage(base64);
    }
    event.target.value = '';
  };

  const handleEnhance = async (currentPrompt: string, setPrompt: (p: string) => void) => {
      if (!currentPrompt) return;
      setIsEnhancing(true);
      try {
          const enhanced = await geminiService.enhanceImagePrompt(currentPrompt);
          setPrompt(enhanced);
      } catch (err) {
          console.error("Enhance failed", err);
      } finally {
          setIsEnhancing(false);
      }
  };

  const wrapGenerate = (task: DesignTask | ImageStudioTask, data: any) => {
      const styleObj = AESTHETIC_STYLES.find(s => s.id === selectedStyle);
      const stylePrompt = styleObj && styleObj.id !== 'none' ? `, ${styleObj.prompt}` : '';
      
      let finalData = { ...data };
      if (typeof data.prompt === 'string') {
          finalData.prompt = `${data.prompt}${stylePrompt}`;
          if (negativePrompt) {
              finalData.prompt += ` [Negative prompt: ${negativePrompt}]`;
          }
      }
      
      finalData.useModel = selectedModel;
      onGenerate({ task, data: finalData });
  };

  const renderAdvancedControls = (currentPrompt: string, setPrompt: (p: string) => void) => (
      <div className="mt-4 p-4 rounded-xl bg-gray-900/50 border border-gray-700/50 space-y-4 text-left">
          <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block text-left">Aesthetic Style</label>
                  <select 
                    value={selectedStyle} 
                    onChange={e => setSelectedStyle(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-xs text-white"
                  >
                      {AESTHETIC_STYLES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
              </div>
              <div className="flex-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block text-left">Model Engine</label>
                  <div className="flex bg-gray-800 p-1 rounded-lg border border-gray-700">
                      <button onClick={() => setSelectedModel('flash')} className={`flex-1 py-1 text-[10px] rounded transition ${selectedModel === 'flash' ? 'bg-indigo-600 text-white' : 'text-gray-400'}`}>Flash v2</button>
                      <button onClick={() => setSelectedModel('imagen')} className={`flex-1 py-1 text-[10px] rounded transition ${selectedModel === 'imagen' ? 'bg-indigo-600 text-white' : 'text-gray-400'}`}>Imagen 4</button>
                  </div>
              </div>
          </div>
          <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Negative Prompt</label>
                <span className="text-[9px] text-gray-500">Things to avoid</span>
              </div>
              <input 
                type="text" 
                value={negativePrompt} 
                onChange={e => setNegativePrompt(e.target.value)} 
                placeholder="e.g. blurry, distorted hands, low quality" 
                className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-xs text-white placeholder-gray-600" 
              />
          </div>
          <button 
            onClick={() => handleEnhance(currentPrompt, setPrompt)}
            disabled={isEnhancing || !currentPrompt}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-xs font-bold text-white shadow-lg hover:scale-[1.02] transition disabled:opacity-50 disabled:grayscale"
          >
            {isEnhancing ? (
                <><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Enhancing...</>
            ) : (
                <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13.536 14.95a1 1 0 010-1.414l.707-.707a1 1 0 111.414 1.414l-.707.707a1 1 0 01-1.414 0zM6.464 14.95a1 1 0 01-1.414 0l-.707-.707a1 1 0 011.414-1.414l.707.707a1 1 0 010 1.414z" /></svg> AI Prompt Enhancer</>
            )}
          </button>
      </div>
  );

  const renderDiscoveryTab = () => (
      <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-white flex items-center gap-2 text-left">
                <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 2v4a2 2 0 002 2h4" /></svg>
                </span>
                Community Discovery
            </h2>
            <p className="text-sm text-gray-400">Explore trending styles and prompts.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {DISCOVERY_FEED.map(item => (
                  <div key={item.id} className="group relative rounded-xl overflow-hidden border border-gray-700 bg-gray-900 cursor-pointer shadow-lg hover:shadow-indigo-500/20 transition-all duration-300">
                      <img src={item.url} alt={item.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end text-left">
                          <h4 className="text-white font-bold text-sm">{item.title}</h4>
                          <p className="text-gray-300 text-[10px] line-clamp-2 mt-1 italic">"{item.prompt}"</p>
                          <button 
                            onClick={() => { setVectorPrompt(item.prompt); setMainTab('create'); setCreateSubTab('vector'); }}
                            className="mt-2 text-[10px] bg-white/10 hover:bg-white/20 text-white py-1 rounded border border-white/20 transition backdrop-blur-sm"
                          >
                            Copy Prompt
                          </button>
                      </div>
                  </div>
              ))}
          </div>
      </div>
  );

  const renderCreateTab = () => (
      <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2 justify-center">
              <SubTabButton label="Photography" isActive={createSubTab === 'photo'} onClick={() => setCreateSubTab('photo')} />
              <SubTabButton label="Vector Art" isActive={createSubTab === 'vector'} onClick={() => setCreateSubTab('vector')} />
              <SubTabButton label="Icon Sets" isActive={createSubTab === 'icons'} onClick={() => setCreateSubTab('icons')} />
              <SubTabButton label="Text Effects" isActive={createSubTab === 'text'} onClick={() => setCreateSubTab('text')} />
              <SubTabButton label="Sketch to Art" isActive={createSubTab === 'sketch'} onClick={() => setCreateSubTab('sketch')} />
          </div>
          <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 min-h-[400px]">
              {createSubTab === 'photo' && <PhotographyStudio onGenerate={(brief: PhotographyBrief) => wrapGenerate(ImageStudioTask.GENERATE, brief)} />}
              {createSubTab === 'vector' && (
                  <div className="space-y-4 max-w-lg mx-auto">
                      <textarea value={vectorPrompt} onChange={e => setVectorPrompt(e.target.value)} placeholder="e.g., A cute flat vector robot, white background" rows={4} className="w-full p-3 bg-gray-700 rounded-lg resize-none text-sm" />
                      {renderAdvancedControls(vectorPrompt, setVectorPrompt)}
                      <select value={vectorAspectRatio} onChange={e => setVectorAspectRatio(e.target.value as ImageAspectRatio)} className="w-full p-3 bg-gray-700 rounded-lg text-sm">
                          {Object.values(ImageAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <button onClick={() => wrapGenerate(DesignTask.VECTOR_ART, { prompt: vectorPrompt, aspectRatio: vectorAspectRatio })} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl transition" disabled={!vectorPrompt || isSending}>Generate Vector</button>
                  </div>
              )}
              {createSubTab === 'icons' && (
                  <div className="space-y-4 max-w-lg mx-auto">
                      <input type="text" value={iconSubject} onChange={e => setIconSubject(e.target.value)} placeholder="Subject (e.g. Coffee Shop)" className="w-full p-3 bg-gray-700 rounded-lg text-sm" />
                      <input type="text" value={iconStyle} onChange={e => setIconStyle(e.target.value)} placeholder="Style (e.g. Line Art)" className="w-full p-3 bg-gray-700 rounded-lg text-sm" />
                      <button onClick={() => wrapGenerate(DesignTask.ICON_SET, { subject: iconSubject, style: iconStyle })} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold" disabled={!iconSubject || isSending}>Generate Icons</button>
                  </div>
              )}
              {createSubTab === 'text' && (
                  <div className="space-y-4 max-w-lg mx-auto">
                      <input type="text" value={textEffectContent} onChange={e => setTextEffectContent(e.target.value)} placeholder="Text to Stylize" className="w-full p-3 bg-gray-700 rounded-lg font-bold text-center" />
                      <textarea value={textEffectStyle} onChange={e => setTextEffectStyle(e.target.value)} placeholder="Describe the effect..." rows={3} className="w-full p-3 bg-gray-700 rounded-lg resize-none text-sm" />
                      <button onClick={() => wrapGenerate(ImageStudioTask.TEXT_EFFECTS, { text: textEffectContent, style: textEffectStyle })} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold" disabled={!textEffectContent || isSending}>Generate Text Art</button>
                  </div>
              )}
              {createSubTab === 'sketch' && (
                  <div className="space-y-4 max-w-lg mx-auto text-center">
                      <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setSketchImage)} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-blue-600 file:text-white mb-2"/>
                      {sketchImage && <img src={sketchImage} alt="Sketch" className="max-h-48 mx-auto rounded-lg border-2 border-blue-500/30" />}
                      <textarea value={sketchPrompt} onChange={e => setSketchPrompt(e.target.value)} placeholder="Describe the final result..." rows={3} className="w-full p-3 bg-gray-700 rounded-lg resize-none text-sm" />
                      {renderAdvancedControls(sketchPrompt, setSketchPrompt)}
                      <button onClick={() => wrapGenerate(ImageStudioTask.SKETCH_TO_IMAGE, { image: sketchImage, prompt: sketchPrompt })} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl" disabled={!sketchImage || isSending}>Render Sketch</button>
                  </div>
              )}
          </div>
      </div>
  );

  const renderEditTab = () => (
      <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2 justify-center">
              <SubTabButton label="Generative Fill" isActive={editSubTab === 'inpaint'} onClick={() => setEditSubTab('inpaint')} />
              <SubTabButton label="Human Inpaint" isActive={editSubTab === 'human_inpaint'} onClick={() => setEditSubTab('human_inpaint')} />
              <SubTabButton label="Magic Eraser" isActive={editSubTab === 'eraser'} onClick={() => setEditSubTab('eraser')} />
              <SubTabButton label="Backgrounds" isActive={editSubTab === 'background'} onClick={() => setEditSubTab('background')} />
              <SubTabButton label="Smart Upscale" isActive={editSubTab === 'upscale'} onClick={() => setEditSubTab('upscale')} />
              <SubTabButton label="Perfect Text" isActive={editSubTab === 'text_in_image'} onClick={() => setEditSubTab('text_in_image')} />
              <SubTabButton label="Stylizer" isActive={editSubTab === 'stylize'} onClick={() => setEditSubTab('stylize')} />
              <SubTabButton label="Transform" isActive={editSubTab === 'transform'} onClick={() => setEditSubTab('transform')} />
          </div>
          <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 min-h-[400px]">
              {['upscale', 'text_in_image', 'stylize', 'transform'].includes(editSubTab) ? (
                  <div className="max-w-lg mx-auto space-y-4 text-center">
                      <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setSourceImage)} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-blue-600 file:text-white mb-2"/>
                      {sourceImage && <img src={sourceImage} alt="Source" className="max-h-48 mx-auto rounded-lg shadow-2xl" />}
                      {editSubTab === 'transform' ? (
                          <ImageTransformStudio onBack={() => setEditSubTab('inpaint')} onApply={(transformedDataUrl) => { setSourceImage(transformedDataUrl); setEditSubTab('inpaint'); }} image={sourceImage} />
                      ) : (
                          <>
                            {editSubTab !== 'upscale' && <textarea value={editPrompt} onChange={e => setEditPrompt(e.target.value)} placeholder="Describe..." rows={3} className="w-full p-3 bg-gray-700 rounded-lg resize-none text-sm" />}
                            <button onClick={() => {
                                const task = editSubTab === 'upscale' ? ImageStudioTask.UPSCALE : editSubTab === 'text_in_image' ? ImageStudioTask.PERFECT_TEXT : ImageStudioTask.STYLE_REPLICATOR;
                                wrapGenerate(task, { image: sourceImage, prompt: editPrompt });
                            }} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl transition" disabled={!sourceImage || isSending}>Execute Action</button>
                          </>
                      )}
                  </div>
              ) : (
                  <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                          <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setSourceImage)} className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-blue-600 file:text-white"/>
                          {sourceImage && <div className="border-2 border-gray-700 rounded-xl overflow-hidden shadow-2xl">{editSubTab === 'background' ? <img src={sourceImage} alt="Source" className="w-full h-auto" /> : <MaskingCanvas ref={maskingCanvasRef} backgroundImage={sourceImage} />}</div>}
                      </div>
                      <div className="space-y-4 flex flex-col justify-center text-left">
                          {(editSubTab === 'inpaint' || editSubTab === 'human_inpaint') && (
                              <>
                                  <textarea value={editPrompt} onChange={e => setEditPrompt(e.target.value)} placeholder="Describe fill..." rows={4} className="w-full p-3 bg-gray-700 rounded-lg resize-none text-sm" />
                                  <button onClick={() => { if (sourceImage && maskingCanvasRef.current) wrapGenerate(editSubTab === 'human_inpaint' ? ImageStudioTask.HUMAN_INPAINTING : ImageStudioTask.INPAINT, { sourceImage, maskImage: maskingCanvasRef.current.exportMask(), prompt: editPrompt }); }} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl transition" disabled={!sourceImage || !editPrompt || isSending}>Generate Fill</button>
                              </>
                          )}
                          {editSubTab === 'eraser' && <button onClick={() => { if (sourceImage && maskingCanvasRef.current) wrapGenerate(ImageStudioTask.MAGIC_ERASER, { sourceImage, maskImage: maskingCanvasRef.current.exportMask() }); }} className="w-full p-3 bg-red-600 rounded-lg hover:bg-red-700 font-bold shadow-xl transition" disabled={!sourceImage || isSending}>Erase Object</button>}
                          {editSubTab === 'background' && (
                              <>
                                  <div className="flex gap-2 mb-2 bg-gray-900 p-1 rounded-lg">
                                      <button onClick={() => setBgMode('remove')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${bgMode === 'remove' ? 'bg-indigo-600 text-white' : 'text-gray-400'}`}>Remove BG</button>
                                      <button onClick={() => setBgMode('remix')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${bgMode === 'remix' ? 'bg-indigo-600 text-white' : 'text-gray-400'}`}>Remix BG</button>
                                  </div>
                                  {bgMode === 'remix' && <textarea value={editPrompt} onChange={e => setEditPrompt(e.target.value)} placeholder="Describe new background..." rows={3} className="w-full p-3 bg-gray-700 rounded-lg resize-none text-sm" />}
                                  <button onClick={() => wrapGenerate(bgMode === 'remove' ? ImageStudioTask.BACKGROUND_REMOVE : ImageStudioTask.BACKGROUND_REMIX, { image: sourceImage, prompt: editPrompt })} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl transition" disabled={!sourceImage || (bgMode === 'remix' && !editPrompt) || isSending}>Execute</button>
                              </>
                          )}
                      </div>
                  </div>
              )}
          </div>
      </div>
  );

  const renderMerchTab = () => (
      <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2 justify-center">
              <SubTabButton label="Product Photo" isActive={merchSubTab === 'product'} onClick={() => setMerchSubTab('product')} />
              <SubTabButton label="Mockup Creator" isActive={merchSubTab === 'mockup'} onClick={() => setMerchSubTab('mockup')} />
              <SubTabButton label="Logo Generator" isActive={merchSubTab === 'logo'} onClick={() => setMerchSubTab('logo')} />
              <SubTabButton label="Banner Ads" isActive={merchSubTab === 'banner'} onClick={() => setMerchSubTab('banner')} />
          </div>
          <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 min-h-[400px]">
              {(merchSubTab === 'product' || merchSubTab === 'mockup') && (
                  <div className="max-w-lg mx-auto space-y-4 text-center">
                      <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setProductImage)} className="block w-full text-sm text-gray-400 mb-2"/>
                      {productImage && <img src={productImage} alt="Product" className="max-h-48 mx-auto rounded-lg shadow-2xl" />}
                      <textarea value={productPrompt} onChange={e => setProductPrompt(e.target.value)} placeholder="Describe scene..." rows={3} className="w-full p-3 bg-gray-700 rounded-lg resize-none text-sm" />
                      <button onClick={() => wrapGenerate(merchSubTab === 'product' ? ImageStudioTask.PRODUCT_PHOTOGRAPHY : ImageStudioTask.PRODUCT_MOCKUP, { image: productImage, prompt: productPrompt })} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl transition" disabled={!productImage || !productPrompt || isSending}>Generate</button>
                  </div>
              )}
              {merchSubTab === 'logo' && (
                  <div className="space-y-4 max-w-lg mx-auto">
                      <input type="text" value={logoBrief.companyName} onChange={e => setLogoBrief({...logoBrief, companyName: e.target.value})} placeholder="Company Name" className="w-full p-2 bg-gray-700 rounded-lg text-sm" />
                      <input type="text" value={logoBrief.industry} onChange={e => setLogoBrief({...logoBrief, industry: e.target.value})} placeholder="Industry" className="w-full p-2 bg-gray-700 rounded-lg text-sm" />
                      <button onClick={() => wrapGenerate(DesignTask.LOGO, logoBrief)} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl transition" disabled={!logoBrief.companyName || isSending}>Create Logo</button>
                  </div>
              )}
          </div>
      </div>
  );

  const renderCharacterTab = () => (
      <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2 justify-center">
              <SubTabButton label="Character Creator" isActive={charSubTab === 'creator'} onClick={() => setCharSubTab('creator')} />
              <SubTabButton label="Consistent" isActive={charSubTab === 'consistent'} onClick={() => setCharSubTab('consistent')} />
              <SubTabButton label="Your Face" isActive={charSubTab === 'face'} onClick={() => setCharSubTab('face')} />
              <SubTabButton label="Pose Ref" isActive={charSubTab === 'pose'} onClick={() => setCharSubTab('pose')} />
              <SubTabButton label="Depth Ref" isActive={charSubTab === 'depth'} onClick={() => setCharSubTab('depth')} />
          </div>
          <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 min-h-[400px]">
              <div className="max-w-lg mx-auto space-y-4 text-center">
                  {['consistent', 'face', 'pose', 'depth'].includes(charSubTab) && <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setCharImage)} className="block w-full text-sm text-gray-400 mb-2"/>}
                  {charImage && <img src={charImage} alt="Reference" className="max-h-48 mx-auto rounded-lg shadow-2xl border-2 border-indigo-500/20" />}
                  <textarea value={charPrompt} onChange={e => setCharPrompt(e.target.value)} placeholder="Describe character/scene..." rows={4} className="w-full p-3 bg-gray-700 rounded-lg resize-none text-sm" />
                  {renderAdvancedControls(charPrompt, setCharPrompt)}
                  <button onClick={() => {
                      let task = ImageStudioTask.AI_CHARACTER_CREATOR;
                      if (charSubTab === 'consistent') task = ImageStudioTask.CONSISTENT_CHARACTER;
                      if (charSubTab === 'face') task = ImageStudioTask.YOUR_FACE_IN_AI;
                      if (charSubTab === 'pose' || charSubTab === 'depth') task = ImageStudioTask.GENERATE;
                      
                      const marker = charSubTab === 'pose' ? ' [MATCH_POSE]' : charSubTab === 'depth' ? ' [MATCH_DEPTH]' : '';
                      const finalPrompt = `${charPrompt}${marker}`;
                      
                      wrapGenerate(task, { image: charImage, prompt: finalPrompt });
                  }} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl transition" disabled={(!charImage && charSubTab !== 'creator') || !charPrompt || isSending}>Generate</button>
              </div>
          </div>
      </div>
  );

  const renderPublishingTab = () => (
      <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2 justify-center">
              <SubTabButton label="Book Covers" isActive={pubSubTab === 'cover'} onClick={() => setPubSubTab('cover')} />
              <SubTabButton label="Storybook" isActive={pubSubTab === 'storybook'} onClick={() => setPubSubTab('storybook')} />
          </div>
          <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 min-h-[400px]">
              <div className="max-w-lg mx-auto space-y-4 text-center">
                  <input type="text" value={pubTitle} onChange={e => setPubTitle(e.target.value)} placeholder="Title" className="w-full p-2 bg-gray-700 rounded-lg text-sm" />
                  <textarea value={pubPrompt} onChange={e => setPubPrompt(e.target.value)} placeholder="Describe genre/style..." rows={4} className="w-full p-3 bg-gray-700 rounded-lg resize-none text-sm" />
                  {renderAdvancedControls(pubPrompt, setPubPrompt)}
                  <button onClick={() => wrapGenerate(pubSubTab === 'cover' ? ImageStudioTask.BOOK_COVER : ImageStudioTask.STORYBOOK_MAKER, { title: pubTitle, prompt: pubPrompt })} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl transition" disabled={!pubPrompt || isSending}>Design</button>
              </div>
          </div>
      </div>
  );

  const renderUtilityTab = () => (
      <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2 justify-center">
              <SubTabButton label="Image to Prompt" isActive={utilSubTab === 'prompt'} onClick={() => setUtilSubTab('prompt')} />
              <SubTabButton label="Face Swap" isActive={utilSubTab === 'faceswap'} onClick={() => setUtilSubTab('faceswap')} />
              <SubTabButton label="Extender" isActive={utilSubTab === 'extend'} onClick={() => setUtilSubTab('extend')} />
          </div>
          <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 min-h-[400px]">
              <div className="max-w-lg mx-auto space-y-4 text-center">
                  <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setUtilImage)} className="block w-full text-sm text-gray-400 mb-2"/>
                  {utilImage && <img src={utilImage} alt="Upload" className="max-h-48 mx-auto rounded-lg shadow-2xl" />}
                  {utilSubTab === 'extend' && <select value={utilPrompt} onChange={e => setUtilPrompt(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-sm"><option value="Zoom out 2x">Zoom Out 2x</option></select>}
                  <button onClick={() => {
                      if (utilSubTab === 'prompt') wrapGenerate(ImageStudioTask.IMAGE_TO_PROMPT, { image: utilImage });
                      if (utilSubTab === 'extend') wrapGenerate(ImageStudioTask.IMAGE_EXTENDER, { image: utilImage, prompt: utilPrompt });
                  }} className="w-full p-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-bold shadow-xl transition" disabled={!utilImage || isSending}>Execute</button>
              </div>
          </div>
      </div>
  );

  return (
    <div className="flex-1 flex flex-col items-stretch bg-[#0a0b14] h-full overflow-hidden">
        <div className="flex items-center gap-2 border-b border-gray-800 bg-[#0d0e1b] px-4 py-2 overflow-x-auto scrollbar-none">
            <button onClick={() => setMainTab('discovery')} className={`px-4 py-2 text-xs font-black rounded-xl transition ${mainTab === 'discovery' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-gray-400 hover:bg-gray-800'}`}>Discovery Feed</button>
            <div className="w-px h-6 bg-gray-800 mx-2" />
            <TabButton label="Create" isActive={mainTab === 'create'} onClick={() => setMainTab('create')} />
            <TabButton label="Character" isActive={mainTab === 'character'} onClick={() => setMainTab('character')} />
            <TabButton label="Merch & Biz" isActive={mainTab === 'merch'} onClick={() => setMainTab('merch')} />
            <TabButton label="Publishing" isActive={mainTab === 'publishing'} onClick={() => setMainTab('publishing')} />
            <TabButton label="Edit & Fill" isActive={mainTab === 'edit'} onClick={() => setMainTab('edit')} />
            <TabButton label="Utilities" isActive={mainTab === 'utility'} onClick={() => setMainTab('utility')} />
            <div className="w-px h-6 bg-gray-800 mx-2" />
            <button onClick={() => setMainTab('history')} className={`px-4 py-2 text-xs font-black rounded-xl transition ${mainTab === 'history' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'text-gray-400 hover:bg-gray-800'}`}>My Library</button>
        </div>
      <div className="flex-grow overflow-y-auto custom-scrollbar p-6 bg-gradient-to-b from-[#0a0b14] to-[#05060d]">
        <div className="max-w-7xl mx-auto">
            {mainTab === 'discovery' && renderDiscoveryTab()}
            {mainTab === 'create' && renderCreateTab()}
            {mainTab === 'character' && renderCharacterTab()}
            {mainTab === 'publishing' && renderPublishingTab()}
            {mainTab === 'merch' && renderMerchTab()}
            {mainTab === 'edit' && renderEditTab()}
            {mainTab === 'utility' && renderUtilityTab()}
            {mainTab === 'history' && (
                <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-4">
                        <h2 className="text-2xl font-black text-white">My Creative Library</h2>
                        <span className="text-xs text-gray-500 font-mono">{messages.filter(m => m.role === 'model' && (m.images || m.videoUrl)).length} items generated</span>
                    </div>
                    
                    {messages.filter(m => m.role === 'model' && (m.images || m.videoUrl)).length === 0 ? (
                        <div className="text-center py-20 bg-gray-900/30 rounded-3xl border border-dashed border-gray-800">
                            <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-700">
                                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-400">Your library is empty</h3>
                            <p className="text-sm text-gray-600 mt-1">Start creating to see your history here.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {messages.filter(m => m.role === 'model' && (m.images || m.videoUrl)).map((item, idx) => (
                                <div key={idx} className="group relative aspect-square rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 shadow-xl hover:border-indigo-500/50 transition-all">
                                    {item.images ? (
                                        <img src={item.images[0]} alt="Generated" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-950">
                                            <svg className="w-8 h-8 text-indigo-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Video Content</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                                        <p className="text-white text-[10px] line-clamp-3 mb-3 italic">"{item.text || 'Generated Visual'}"</p>
                                        <button 
                                            onClick={() => {
                                                const link = document.createElement('a');
                                                link.href = item.images ? item.images[0] : item.videoUrl;
                                                link.download = `generation-${idx}.png`;
                                                link.click();
                                            }}
                                            className="w-full py-1.5 rounded-lg bg-indigo-600 text-[10px] font-bold text-white hover:bg-indigo-500 transition"
                                        >
                                            Download
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default DesignStudio;
