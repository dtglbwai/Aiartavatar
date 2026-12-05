
import React, { useState, useRef, useEffect } from 'react';
import { blobToBase64 } from '../utils/fileUtils';
import { 
    MagicVideoTask, 
    VideoAspectRatio, 
    VideoResolution, 
    AvailableLanguages, 
    AvailableVoices, 
    ColorGradePreset, 
    VfxPreset,
    VideoProjectBrief,
    VideoProjectType,
    VideoStyle,
    ColorVfxBrief,
    MotionVideoBrief,
    UrlToVideoBrief,
    CharacterVideoBrief,
    VideoEditorBrief
} from '../types';

interface MagicVideoStudioProps {
    onGenerate: (task: MagicVideoTask, payload: any) => void;
    isSending: boolean;
    generatedVideoUrl?: string;
}

const SidebarButton: React.FC<{ label: string; icon: React.ReactNode; isActive: boolean; onClick: () => void }> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors border-l-2 ${
            isActive 
                ? 'bg-blue-600/20 text-blue-400 border-blue-500' 
                : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200 border-transparent'
        }`}
    >
        <span className="text-lg">{icon}</span>
        <span>{label}</span>
    </button>
);

const EditorTabButton: React.FC<{ label: string; icon: React.ReactNode; isActive: boolean; onClick: () => void }> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center gap-1 px-4 py-2 text-xs font-medium transition-colors rounded-lg min-w-[60px] ${
            isActive 
                ? 'bg-gray-700 text-white shadow-md' 
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
        }`}
    >
        <span className="text-lg">{icon}</span>
        <span>{label}</span>
    </button>
);

const CameraControlButton: React.FC<{ label: string; icon: React.ReactNode; isActive: boolean; onClick: () => void }> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`p-3 rounded-lg flex flex-col items-center justify-center gap-1 text-xs transition-all border ${
            isActive ? 'bg-purple-600 border-purple-500 text-white shadow-lg scale-105' : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
        }`}
        title={label}
        type="button"
    >
        <span className="text-xl">{icon}</span>
        <span className="hidden sm:inline">{label}</span>
    </button>
);

const FormField: React.FC<{ label: string; children: React.ReactNode; description?: string }> = ({ label, children, description }) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {description && <p className="text-xs text-gray-400 mb-2">{description}</p>}
      {children}
    </div>
);

const MagicVideoStudio: React.FC<MagicVideoStudioProps> = ({ onGenerate, isSending, generatedVideoUrl }) => {
    // Top Level Navigation
    const [activeSection, setActiveSection] = useState<'create' | 'editor' | 'plan'>('create');
    const [activeTask, setActiveTask] = useState<MagicVideoTask>(MagicVideoTask.MOTION_STUDIO); // Default to Cine-Magic (Motion)
    const [editorTab, setEditorTab] = useState<'timeline' | 'vfx' | 'audio' | 'text' | 'magic'>('timeline');
    const [showResult, setShowResult] = useState(false);

    // File Refs (Separate refs for clarity, though not strictly needed if using labels)
    const editorFileInputRef = useRef<HTMLInputElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // --- STATE FOR ALL TOOLS ---

    // Express Video
    const [expressMode, setExpressMode] = useState<'viral-short' | 'explainer' | 'quote-video' | 'product-ad'>('viral-short');
    const [expressTopic, setExpressTopic] = useState('');
    const [expressVibe, setExpressVibe] = useState('Funny & Fast-Paced');
    const [expressPlatform, setExpressPlatform] = useState('Vertical Shorts/Reels');
    
    // Character Video
    const [characterBrief, setCharacterBrief] = useState<CharacterVideoBrief>({
        characterImageBase64: '', actionPrompt: '', aspectRatio: VideoAspectRatio.NINE_TO_SIXTEEN,
        style: 'Realistic', backgroundPrompt: '', outfitPrompt: '',
    });
    const [characterPreview, setCharacterPreview] = useState<string | null>(null);
    const [savedCharacters, setSavedCharacters] = useState<{name: string, image: string}[]>([]);
    const [newCharName, setNewCharName] = useState('');

    // Cine-Magic (Motion) State
    const [motionBrief, setMotionBrief] = useState<MotionVideoBrief>({
        imageBase64: '', prompt: '', 
        cameraMove: 'static', motionStrength: 5, 
        lens: '50mm Standard', lighting: 'Natural / Ambient', filmStock: 'Digital Clean (Modern)', fps: 30
    });
    const [motionImagePreview, setMotionImagePreview] = useState<string | null>(null);

    // Editor / Post-Production State
    const [editorVideo, setEditorVideo] = useState<File | null>(null);
    const [editorVideoUrl, setEditorVideoUrl] = useState<string | null>(null);
    const [editorFirstFrame, setEditorFirstFrame] = useState<string | null>(null);
    const [vfxColor, setVfxColor] = useState<ColorGradePreset>(ColorGradePreset.NONE);
    const [vfxEffect, setVfxEffect] = useState<VfxPreset>(VfxPreset.NONE);
    const [vfxPrompt, setVfxPrompt] = useState('');
    const [dubbingLang, setDubbingLang] = useState<AvailableLanguages>(AvailableLanguages.HINDI);
    const [dubbingVoice, setDubbingVoice] = useState<AvailableVoices>(AvailableVoices.Kore);
    const [repurposePrompt, setRepurposePrompt] = useState("Analyze this video and create a plan for 3 short clips...");
    const [intelligenceOptions, setIntelligenceOptions] = useState({ generateMetadata: true, generateChapters: true, suggestAdBreaks: false, checkSafety: true });
    const [editorBrief, setEditorBrief] = useState<VideoEditorBrief>({ clips: [], musicPrompt: 'Upbeat pop', transitionStyle: 'cut' });

    // Other Tools
    const [urlVideoBrief, setUrlVideoBrief] = useState<UrlToVideoBrief>({ url: '', format: 'summary', targetPlatform: 'LinkedIn' });
    const [plannerBrief, setPlannerBrief] = useState<VideoProjectBrief>({ projectTitle: '', projectType: VideoProjectType.EVENT_HIGHLIGHT, videoStyle: VideoStyle.CINEMATIC, availableAssets: '', keyMoments: '', targetDuration: '', additionalNotes: '', bgmNotes: '', bgsNotes: '', sfxNotes: '', dubbingInstructions: '', vfxNotes: '', mogrtsNotes: '' });

    // Watch for new generated video URL
    useEffect(() => {
        if (generatedVideoUrl) {
            setShowResult(true);
        }
    }, [generatedVideoUrl]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, extractFrame: boolean = false, target: 'editor' | 'other' = 'other') => {
        const file = event.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            if (target === 'editor') {
                setEditorVideo(file);
                setEditorVideoUrl(url);
            }
            
            if (extractFrame) {
                const videoElement = document.createElement('video');
                videoElement.src = url;
                videoElement.muted = true;
                videoElement.onloadeddata = () => { videoElement.currentTime = 0.1; };
                videoElement.onseeked = () => {
                    const canvas = canvasRef.current;
                    if (canvas) {
                        canvas.width = videoElement.videoWidth;
                        canvas.height = videoElement.videoHeight;
                        const ctx = canvas.getContext('2d');
                        ctx?.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
                        if (target === 'editor') setEditorFirstFrame(canvas.toDataURL('image/jpeg'));
                    }
                    videoElement.remove();
                };
            }
        }
        event.target.value = '';
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void, previewSetter: (val: string) => void) => {
        const file = event.target.files?.[0];
        if (file) {
            const base64 = await blobToBase64(file);
            setter(base64);
            previewSetter(URL.createObjectURL(file));
        }
        event.target.value = '';
    };

    const handleSaveCharacter = () => {
        if (newCharName && characterBrief.characterImageBase64) {
            setSavedCharacters([...savedCharacters, { name: newCharName, image: characterBrief.characterImageBase64 }]);
            setNewCharName('');
        }
    };

    // --- RENDER SECTIONS ---

    const renderCineMagicTool = () => (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Cine-Magic Engine</h2>
                <span className="text-xs text-gray-400 bg-gray-800 px-3 py-1 rounded-full border border-gray-700">Image-to-Video</span>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Visual Preview / Upload */}
                <label className="border-2 border-dashed border-gray-700 rounded-2xl p-4 text-center cursor-pointer hover:bg-gray-800 transition-colors relative h-72 flex flex-col items-center justify-center group bg-gray-800/30">
                    <input type="file" accept="image/*" onChange={e => handleImageUpload(e, b64 => setMotionBrief(p => ({...p, imageBase64: b64})), setMotionImagePreview)} className="hidden" />
                    {motionImagePreview ? (
                        <>
                            <img src={motionImagePreview} className="w-full h-full object-contain rounded-lg shadow-lg" alt="Preview" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-lg backdrop-blur-sm">
                                <span className="text-white font-bold flex items-center gap-2">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    Change Source Image
                                </span>
                            </div>
                        </>
                    ) : (
                        <>
                            <svg className="w-16 h-16 text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <span className="text-gray-400 font-medium">Upload Image to Animate</span>
                            <span className="text-gray-500 text-xs mt-2">Supports JPG, PNG, WEBP</span>
                        </>
                    )}
                </label>

                {/* Camera Rig Controls */}
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Virtual Camera Rig</h3>
                    <div className="grid grid-cols-3 gap-2">
                        <CameraControlButton label="Pan Left" icon={<span>⬅️</span>} isActive={motionBrief.cameraMove === 'pan_left'} onClick={() => setMotionBrief({...motionBrief, cameraMove: 'pan_left'})} />
                        <CameraControlButton label="Tilt Up" icon={<span>⬆️</span>} isActive={motionBrief.cameraMove === 'tilt_up'} onClick={() => setMotionBrief({...motionBrief, cameraMove: 'tilt_up'})} />
                        <CameraControlButton label="Pan Right" icon={<span>➡️</span>} isActive={motionBrief.cameraMove === 'pan_right'} onClick={() => setMotionBrief({...motionBrief, cameraMove: 'pan_right'})} />
                        
                        <CameraControlButton label="Roll Left" icon={<span>↺</span>} isActive={motionBrief.cameraMove === 'roll_ccw'} onClick={() => setMotionBrief({...motionBrief, cameraMove: 'roll_ccw'})} />
                        <CameraControlButton label="Static" icon={<span>⏺</span>} isActive={motionBrief.cameraMove === 'static'} onClick={() => setMotionBrief({...motionBrief, cameraMove: 'static'})} />
                        <CameraControlButton label="Roll Right" icon={<span>↻</span>} isActive={motionBrief.cameraMove === 'roll_cw'} onClick={() => setMotionBrief({...motionBrief, cameraMove: 'roll_cw'})} />
                        
                        <CameraControlButton label="Zoom In" icon={<span>🔍+</span>} isActive={motionBrief.cameraMove === 'zoom_in'} onClick={() => setMotionBrief({...motionBrief, cameraMove: 'zoom_in'})} />
                        <CameraControlButton label="Tilt Down" icon={<span>⬇️</span>} isActive={motionBrief.cameraMove === 'tilt_down'} onClick={() => setMotionBrief({...motionBrief, cameraMove: 'tilt_down'})} />
                        <CameraControlButton label="Zoom Out" icon={<span>🔍-</span>} isActive={motionBrief.cameraMove === 'zoom_out'} onClick={() => setMotionBrief({...motionBrief, cameraMove: 'zoom_out'})} />
                    </div>
                    <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                        <div className="flex justify-between mb-2">
                            <label className="text-xs text-gray-400 font-medium">Motion Strength</label>
                            <span className="text-xs text-purple-400 font-bold">{motionBrief.motionStrength}/10</span>
                        </div>
                        <input type="range" min="1" max="10" value={motionBrief.motionStrength} onChange={e => setMotionBrief({...motionBrief, motionStrength: parseInt(e.target.value)})} className="w-full accent-purple-500 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer" />
                    </div>
                </div>
            </div>

            {/* Director's Kit */}
            <div className="bg-gray-800/50 p-5 rounded-xl border border-gray-700 space-y-4 shadow-inner">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide flex items-center gap-2">
                    <span className="text-lg">🎬</span> Director's Viewfinder
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField label="Lens Choice">
                        <select value={motionBrief.lens} onChange={e => setMotionBrief({...motionBrief, lens: e.target.value})} className="w-full p-2.5 bg-gray-700 rounded-lg text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none border border-gray-600">
                            <option>16mm Wide Angle</option>
                            <option>35mm Classic</option>
                            <option>50mm Standard</option>
                            <option>85mm Portrait</option>
                            <option>Anamorphic (Cinematic)</option>
                            <option>Macro</option>
                        </select>
                    </FormField>
                    <FormField label="Lighting Setup">
                        <select value={motionBrief.lighting} onChange={e => setMotionBrief({...motionBrief, lighting: e.target.value})} className="w-full p-2.5 bg-gray-700 rounded-lg text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none border border-gray-600">
                            <option>Natural / Ambient</option>
                            <option>Golden Hour</option>
                            <option>Studio Softbox</option>
                            <option>Neon / Cyberpunk</option>
                            <option>Volumetric Fog</option>
                            <option>Rembrandt</option>
                        </select>
                    </FormField>
                    <FormField label="Film Stock / Look">
                        <select value={motionBrief.filmStock} onChange={e => setMotionBrief({...motionBrief, filmStock: e.target.value})} className="w-full p-2.5 bg-gray-700 rounded-lg text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none border border-gray-600">
                            <option>Digital Clean (Modern)</option>
                            <option>35mm Warm Cinema 400</option>
                            <option>Black & White Noir</option>
                            <option>Vintage 16mm Grain</option>
                            <option>VHS Glitch</option>
                        </select>
                    </FormField>
                </div>
                <FormField label="Action Prompt (Optional)">
                    <input type="text" value={motionBrief.prompt} onChange={e => setMotionBrief({...motionBrief, prompt: e.target.value})} placeholder="Describe specific actions (e.g. 'swirling dust', 'blinking lights', 'subtle smile')" className="w-full p-3 bg-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 outline-none border border-gray-600" />
                </FormField>
            </div>

            <button 
                type="button" 
                onClick={(e) => {
                    e.preventDefault();
                    onGenerate(MagicVideoTask.MOTION_STUDIO, motionBrief);
                }} 
                disabled={!motionBrief.imageBase64 || isSending} 
                className="w-full p-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-white shadow-lg hover:shadow-purple-500/30 disabled:opacity-50 transition-all transform hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
                {isSending ? (
                    <>
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Rendering Cinematic Shot...
                    </>
                ) : (
                    <>
                        <span>✨</span> Generate Video Shot
                    </>
                )}
            </button>
        </div>
    );

    const renderCreateSection = () => (
        <div className="space-y-6">
            {activeTask === MagicVideoTask.EXPRESS && (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-white mb-4">Quick Gen Express</h2>
                    <div className="flex gap-2 flex-wrap mb-4">
                        {['viral-short', 'explainer', 'quote-video', 'product-ad'].map(m => (
                            <button key={m} onClick={() => setExpressMode(m as any)} className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors ${expressMode === m ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}`}>
                                {m.replace('-', ' ')}
                            </button>
                        ))}
                    </div>
                    {expressMode === 'viral-short' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField label="Topic"><input type="text" value={expressTopic} onChange={e => setExpressTopic(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg" placeholder="e.g. Funny Cats" /></FormField>
                            <FormField label="Vibe"><select value={expressVibe} onChange={e => setExpressVibe(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg"><option>Funny & Fast-Paced</option><option>Inspirational</option><option>Dark & Moody</option></select></FormField>
                        </div>
                    )}
                    {expressMode === 'product-ad' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField label="Product"><input type="text" value={expressTopic} onChange={e => setExpressTopic(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg" placeholder="e.g. NeoSoda" /></FormField>
                            <FormField label="Goal"><input type="text" value={expressVibe} onChange={e => setExpressVibe(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg" placeholder="e.g. Launch" /></FormField>
                        </div>
                    )}
                    {(expressMode === 'explainer' || expressMode === 'quote-video') && (
                        <FormField label={expressMode === 'quote-video' ? "Quote" : "Topic"}>
                            <textarea value={expressTopic} onChange={e => setExpressTopic(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg" rows={3} />
                        </FormField>
                    )}
                    <button onClick={() => {
                        let prompt = expressTopic;
                        let aspectRatio = VideoAspectRatio.NINE_TO_SIXTEEN;
                        if (expressMode === 'viral-short') prompt = `Create a viral short video for ${expressPlatform} about: "${expressTopic}". Vibe: ${expressVibe}.`;
                        else if (expressMode === 'explainer') { prompt = `Create an educational explainer about: "${expressTopic}".`; aspectRatio = VideoAspectRatio.SIXTEEN_TO_NINE; }
                        else if (expressMode === 'quote-video') prompt = `Create a cinematic video featuring the quote: "${expressTopic}".`;
                        else if (expressMode === 'product-ad') prompt = `Create a high-energy product commercial for "${expressTopic}". Theme: ${expressVibe}. Professional lighting, 4k resolution.`;
                        onGenerate(MagicVideoTask.EXPRESS, { prompt, aspectRatio, resolution: VideoResolution.R720P });
                    }} disabled={!expressTopic || isSending} className="w-full p-3 bg-blue-600 rounded-lg font-bold hover:bg-blue-700">{isSending ? 'Creating...' : 'Generate Video'}</button>
                </div>
            )}

            {activeTask === MagicVideoTask.CHARACTER && (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-white mb-4">Character Consistency</h2>
                    <div className="flex gap-4 overflow-x-auto pb-2">
                        {savedCharacters.map((char, idx) => (
                            <button key={idx} onClick={() => { setCharacterBrief(p => ({...p, characterImageBase64: char.image})); setCharacterPreview(char.image); }} className="flex flex-col items-center min-w-[60px]">
                                <img src={char.image} className="w-12 h-12 rounded-full object-cover border border-gray-500 hover:border-pink-500" />
                                <span className="text-[10px] mt-1 text-gray-400">{char.name}</span>
                            </button>
                        ))}
                        {/* Character upload using label */}
                        <label className="w-12 h-12 rounded-full border-2 border-dashed border-gray-500 flex items-center justify-center text-gray-400 hover:text-white hover:border-white cursor-pointer">
                            <input type="file" accept="image/*" onChange={e => handleImageUpload(e, b64 => setCharacterBrief(p => ({...p, characterImageBase64: b64})), setCharacterPreview)} className="hidden" />
                            +
                        </label>
                    </div>
                    
                    {characterPreview && (
                        <div className="flex items-center gap-2 bg-gray-800 p-2 rounded-lg border border-gray-700">
                            <img src={characterPreview} className="w-10 h-10 rounded object-cover" />
                            <input type="text" value={newCharName} onChange={e => setNewCharName(e.target.value)} placeholder="Name this character..." className="bg-transparent text-sm flex-1 outline-none text-white" />
                            <button onClick={handleSaveCharacter} disabled={!newCharName} className="text-xs bg-blue-600 px-3 py-1 rounded hover:bg-blue-500 disabled:bg-gray-600">Save Lib</button>
                        </div>
                    )}
                    <FormField label="Action"><textarea value={characterBrief.actionPrompt} onChange={e => setCharacterBrief({...characterBrief, actionPrompt: e.target.value})} className="w-full p-3 bg-gray-700 rounded-lg" placeholder="e.g. Walking down a runway, looking at camera" /></FormField>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="Outfit"><input value={characterBrief.outfitPrompt} onChange={e => setCharacterBrief({...characterBrief, outfitPrompt: e.target.value})} className="w-full p-2 bg-gray-700 rounded-lg" placeholder="Red dress" /></FormField>
                        <FormField label="Background"><input value={characterBrief.backgroundPrompt} onChange={e => setCharacterBrief({...characterBrief, backgroundPrompt: e.target.value})} className="w-full p-2 bg-gray-700 rounded-lg" placeholder="Paris street" /></FormField>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField label="Avatar ID"><input value={characterBrief.avatarId || ''} onChange={e => setCharacterBrief({...characterBrief, avatarId: e.target.value})} className="w-full p-2 bg-gray-700 rounded-lg" placeholder="e.g. avatar_01" /></FormField>
                        <FormField label="Voice ID"><input value={characterBrief.voiceId || ''} onChange={e => setCharacterBrief({...characterBrief, voiceId: e.target.value})} className="w-full p-2 bg-gray-700 rounded-lg" placeholder="e.g. voice_01" /></FormField>
                    </div>
                    <button onClick={() => onGenerate(MagicVideoTask.CHARACTER, characterBrief)} disabled={!characterBrief.characterImageBase64 || !characterBrief.actionPrompt || isSending} className="w-full p-3 bg-gradient-to-r from-pink-600 to-rose-600 rounded-lg font-bold">{isSending ? 'Animating...' : 'Animate Character'}</button>
                </div>
            )}

            {activeTask === MagicVideoTask.MOTION_STUDIO && renderCineMagicTool()}

            {activeTask === MagicVideoTask.WORKFLOW && (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-white mb-4">Automation Workflows</h2>
                    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                        <p className="text-sm text-gray-400 mb-4">Chain automated tasks for efficient content creation.</p>
                        <div className="space-y-2">
                            <button className="w-full text-left p-3 bg-gray-700 rounded hover:bg-gray-600 border border-gray-600">
                                <div className="font-bold text-white">Viral Short Machine</div>
                                <div className="text-xs text-gray-400">URL &rarr; Summary &rarr; Repurpose &rarr; Subtitles</div>
                            </button>
                            <button className="w-full text-left p-3 bg-gray-700 rounded hover:bg-gray-600 border border-gray-600">
                                <div className="font-bold text-white">Cinematic Content Pack</div>
                                <div className="text-xs text-gray-400">Image &rarr; Motion Shot &rarr; Color Grade &rarr; SFX</div>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    const renderEditorSection = () => (
        <div className="flex flex-col h-full">
            {/* Monitor / Preview Area */}
            <label className="bg-black aspect-video rounded-lg mb-4 flex items-center justify-center relative overflow-hidden group shadow-lg border border-gray-800 cursor-pointer">
                {editorVideoUrl ? (
                    <video src={editorVideoUrl} controls className="w-full h-full object-contain" />
                ) : (
                    <div className="text-center text-gray-500">
                        <p className="mb-2 font-mono text-xs">NO MEDIA LOADED</p>
                        <span className="px-4 py-2 bg-gray-800 rounded hover:bg-gray-700 text-sm border border-gray-600 inline-block">Import Footage</span>
                    </div>
                )}
                <input type="file" ref={editorFileInputRef} accept="video/mp4,video/webm" onChange={e => handleFileChange(e, true, 'editor')} className="hidden" />
            </label>

            {/* Timeline / Tabs */}
            <div className="bg-gray-800 rounded-xl flex-1 flex flex-col overflow-hidden border border-gray-700">
                <div className="flex bg-gray-900 border-b border-gray-700 p-2 gap-2 overflow-x-auto">
                    <EditorTabButton label="Timeline" icon={<span>✂️</span>} isActive={editorTab === 'timeline'} onClick={() => setEditorTab('timeline')} />
                    <EditorTabButton label="Grading" icon={<span>🎨</span>} isActive={editorTab === 'vfx'} onClick={() => setEditorTab('vfx')} />
                    <EditorTabButton label="Mix" icon={<span>🔊</span>} isActive={editorTab === 'audio'} onClick={() => setEditorTab('audio')} />
                    <EditorTabButton label="Text" icon={<span>T</span>} isActive={editorTab === 'text'} onClick={() => setEditorTab('text')} />
                    <EditorTabButton label="Magic" icon={<span>✨</span>} isActive={editorTab === 'magic'} onClick={() => setEditorTab('magic')} />
                </div>

                <div className="p-4 overflow-y-auto custom-scrollbar flex-1 bg-gray-850">
                    {editorTab === 'timeline' && (
                        <div className="space-y-4">
                            <div className="h-20 bg-gray-900 rounded-lg flex items-center justify-center text-gray-500 text-xs border border-gray-700 relative">
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 z-10"></div>
                                <span className="font-mono">TIMELINE SEQUENCE [00:00:00]</span>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Transition"><select value={editorBrief.transitionStyle} onChange={e => setEditorBrief({...editorBrief, transitionStyle: e.target.value as any})} className="w-full p-2 bg-gray-700 rounded-lg text-sm border border-gray-600"><option value="cut">Hard Cut</option><option value="fade">Cross Fade</option><option value="zoom">Zoom Blur</option></select></FormField>
                                <FormField label="Music Vibe"><input value={editorBrief.musicPrompt} onChange={e => setEditorBrief({...editorBrief, musicPrompt: e.target.value})} className="w-full p-2 bg-gray-700 rounded-lg text-sm border border-gray-600" /></FormField>
                            </div>
                            <button onClick={async () => {
                                let clips: string[] = [];
                                if (editorVideo) {
                                    const b64 = await blobToBase64(editorVideo);
                                    clips = [b64];
                                }
                                onGenerate(MagicVideoTask.VIDEO_EDITOR, { ...editorBrief, clips });
                            }} className="w-full p-3 bg-blue-600 rounded-lg font-bold hover:bg-blue-500">Render Timeline</button>
                        </div>
                    )}

                    {editorTab === 'vfx' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField label="Color Grade"><select value={vfxColor} onChange={e => setVfxColor(e.target.value as any)} className="w-full p-2 bg-gray-700 rounded-lg text-sm border border-gray-600"><option value="none">None</option>{Object.values(ColorGradePreset).filter(v=>v!=='none').map(v=><option key={v} value={v}>{v}</option>)}</select></FormField>
                                <FormField label="FX Layer"><select value={vfxEffect} onChange={e => setVfxEffect(e.target.value as any)} className="w-full p-2 bg-gray-700 rounded-lg text-sm border border-gray-600"><option value="none">None</option>{Object.values(VfxPreset).filter(v=>v!=='none').map(v=><option key={v} value={v}>{v}</option>)}</select></FormField>
                            </div>
                            <FormField label="Custom FX Prompt"><input value={vfxPrompt} onChange={e => setVfxPrompt(e.target.value)} className="w-full p-2 bg-gray-700 rounded-lg text-sm border border-gray-600" placeholder="e.g. Add lens flare" /></FormField>
                            <button onClick={async () => {
                                if (editorVideo && editorFirstFrame) {
                                    const videoBase64 = await blobToBase64(editorVideo);
                                    onGenerate(MagicVideoTask.VFX, { videoBase64, firstFrameBase64: editorFirstFrame, colorGrade: vfxColor, vfx: vfxEffect, customPrompt: vfxPrompt });
                                }
                            }} disabled={!editorVideo || isSending} className="w-full p-3 bg-purple-600 rounded-lg font-bold hover:bg-purple-500 disabled:opacity-50">Apply Grading & FX</button>
                        </div>
                    )}

                    {editorTab === 'audio' && (
                        <div className="space-y-4">
                            <FormField label="AI Dubbing Language"><select value={dubbingLang} onChange={e => setDubbingLang(e.target.value as any)} className="w-full p-2 bg-gray-700 rounded-lg text-sm border border-gray-600">{Object.values(AvailableLanguages).map(l=><option key={l} value={l}>{l}</option>)}</select></FormField>
                            <button onClick={async () => { if (editorVideo) onGenerate(MagicVideoTask.DUBBING, { videoBase64: await blobToBase64(editorVideo), language: dubbingLang, voice: dubbingVoice }); }} disabled={!editorVideo} className="w-full p-3 bg-green-600 rounded-lg font-bold hover:bg-green-500 disabled:opacity-50">Generate Dub Track</button>
                        </div>
                    )}

                    {editorTab === 'text' && (
                        <div className="space-y-4 text-center">
                            <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                                <p className="text-sm text-gray-300 mb-2">Auto-Captions</p>
                                <button onClick={async () => { if (editorVideo) onGenerate(MagicVideoTask.SUBTITLES, { videoBase64: await blobToBase64(editorVideo) }); }} disabled={!editorVideo} className="px-4 py-2 bg-blue-600 rounded font-bold text-xs hover:bg-blue-500 disabled:opacity-50">Generate & Burn-In</button>
                            </div>
                        </div>
                    )}

                    {editorTab === 'magic' && (
                        <div className="space-y-4">
                            <div className="p-3 bg-gray-700/50 rounded-lg border border-gray-600">
                                <h4 className="font-bold text-orange-400 mb-2 text-sm">Smart Repurpose</h4>
                                <textarea value={repurposePrompt} onChange={e => setRepurposePrompt(e.target.value)} className="w-full p-2 bg-gray-800 rounded text-xs mb-2 border border-gray-700" rows={2} />
                                <button onClick={async () => { if (editorVideo) onGenerate(MagicVideoTask.REPURPOSE, { videoBase64: await blobToBase64(editorVideo), prompt: repurposePrompt }); }} disabled={!editorVideo} className="w-full py-2 bg-orange-600 rounded text-sm font-bold hover:bg-orange-500 disabled:opacity-50">Generate Shorts Plan</button>
                            </div>
                            <div className="p-3 bg-gray-700/50 rounded-lg border border-gray-600">
                                <h4 className="font-bold text-cyan-400 mb-2 text-sm">Video Intelligence</h4>
                                <label className="flex items-center gap-2 text-xs mb-2 text-gray-300 cursor-pointer"><input type="checkbox" checked={intelligenceOptions.generateMetadata} onChange={e=>setIntelligenceOptions({...intelligenceOptions, generateMetadata:e.target.checked})}/> Generate Metadata & Tags</label>
                                <button onClick={async () => { if (editorVideo) onGenerate(MagicVideoTask.INTELLIGENCE, { videoBase64: await blobToBase64(editorVideo), options: intelligenceOptions }); }} disabled={!editorVideo} className="w-full py-2 bg-cyan-600 rounded text-sm font-bold hover:bg-cyan-500 disabled:opacity-50">Analyze Content</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    const renderPlannerSection = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-white mb-4">Pre-Production</h2>
            <FormField label="Project Title"><input value={plannerBrief.projectTitle} onChange={e => setPlannerBrief({...plannerBrief, projectTitle: e.target.value})} className="w-full p-2 bg-gray-700 rounded-lg" /></FormField>
            <FormField label="Key Moments"><textarea value={plannerBrief.keyMoments} onChange={e => setPlannerBrief({...plannerBrief, keyMoments: e.target.value})} rows={3} className="w-full p-2 bg-gray-700 rounded-lg" /></FormField>
            <button onClick={() => onGenerate(MagicVideoTask.PLAN, plannerBrief)} disabled={!plannerBrief.projectTitle || isSending} className="w-full p-3 bg-blue-600 rounded-lg font-bold">Generate Production Plan</button>
        </div>
    );

    return (
        <div className="flex h-full bg-gray-900 text-white relative">
            {/* Sidebar Navigation */}
            <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col overflow-y-auto custom-scrollbar">
                <div className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Create</div>
                <SidebarButton label="Cine-Magic" icon={<span>🎬</span>} isActive={activeSection === 'create' && activeTask === MagicVideoTask.MOTION_STUDIO} onClick={() => { setActiveSection('create'); setActiveTask(MagicVideoTask.MOTION_STUDIO); }} />
                <SidebarButton label="Express Gen" icon={<span>⚡</span>} isActive={activeSection === 'create' && activeTask === MagicVideoTask.EXPRESS} onClick={() => { setActiveSection('create'); setActiveTask(MagicVideoTask.EXPRESS); }} />
                <SidebarButton label="Character" icon={<span>👤</span>} isActive={activeSection === 'create' && activeTask === MagicVideoTask.CHARACTER} onClick={() => { setActiveSection('create'); setActiveTask(MagicVideoTask.CHARACTER); }} />
                <SidebarButton label="URL to Video" icon={<span>🔗</span>} isActive={activeSection === 'create' && activeTask === MagicVideoTask.URL_TO_VIDEO} onClick={() => { setActiveSection('create'); setActiveTask(MagicVideoTask.URL_TO_VIDEO); }} />
                
                <div className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider mt-2">Studio</div>
                <SidebarButton label="Pro Editor" icon={<span>✂️</span>} isActive={activeSection === 'editor'} onClick={() => setActiveSection('editor')} />
                <SidebarButton label="Automation" icon={<span>🤖</span>} isActive={activeSection === 'create' && activeTask === MagicVideoTask.WORKFLOW} onClick={() => { setActiveSection('create'); setActiveTask(MagicVideoTask.WORKFLOW); }} />
                
                <div className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider mt-2">Plan</div>
                <SidebarButton label="Planner" icon={<span>📋</span>} isActive={activeSection === 'plan'} onClick={() => setActiveSection('plan')} />
            </div>

            {/* Main Content Area */}
            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar relative">
                <div className="max-w-5xl mx-auto bg-gray-900/50 p-6 rounded-2xl border border-gray-700/50 h-full flex flex-col shadow-2xl">
                    {activeSection === 'create' && renderCreateSection()}
                    {activeSection === 'editor' && renderEditorSection()}
                    {activeSection === 'plan' && renderPlannerSection()}
                </div>
                
                {/* Result Modal - Automatically appears when generation is done */}
                {showResult && generatedVideoUrl && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6 max-w-4xl w-full shadow-2xl relative">
                            <button onClick={() => setShowResult(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white bg-gray-800 rounded-full p-2">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-4">Generation Complete!</h2>
                            <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-lg mb-4">
                                <video src={generatedVideoUrl} controls autoPlay loop className="w-full h-full object-contain" />
                            </div>
                            <div className="flex justify-end gap-3">
                                <button onClick={() => setShowResult(false)} className="px-4 py-2 text-gray-300 hover:text-white">Close</button>
                                <a href={generatedVideoUrl} download="generated_video.mp4" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                    Download Video
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                {/* Processing Overlay */}
                {isSending && (
                    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] rounded-2xl">
                        <div className="bg-gray-900 p-8 rounded-2xl border border-gray-700 shadow-2xl flex flex-col items-center animate-pulse">
                            <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                            <h3 className="text-xl font-bold text-white">Rendering Video...</h3>
                            <p className="text-sm text-gray-400 mt-2">This may take 1-2 minutes. Please wait.</p>
                        </div>
                    </div>
                )}

                <canvas ref={canvasRef} className="hidden" />
            </div>
        </div>
    );
};

export default MagicVideoStudio;
