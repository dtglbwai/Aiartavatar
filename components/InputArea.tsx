





import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import AudioRecorder from './AudioRecorder';
import CameraModal from './CameraModal'; // Import the new CameraModal component
import {
  ChatMessage,
  LiveAudioState,
  ChatMode,
  ImageAspectRatio,
  VideoAspectRatio,
  VideoResolution,
  AvailableTextModels,
  AvailableVideoModels,
  PromptStrategy,
  PresetStyle,
  FilmboxStyle,
  StructuralReferenceType,
} from '../types';
import { blobToBase64 } from '../utils/fileUtils';
import { getFilmboxDescription, getStyleDescription } from '../utils/styleUtils';
import {
  DEFAULT_IMAGE_ASPECT_RATIO,
  DEFAULT_VIDEO_ASPECT_RATIO,
  DEFAULT_VIDEO_RESOLUTION,
  DEFAULT_VIDEO_MODEL,
} from '../constants';

interface InputAreaProps {
  currentMode: ChatMode;
  onSubmitAction: (params: {
    mode: ChatMode;
    prompt?: string;
    referenceImages?: string[];
    structuralReferenceImage?: string;
    structuralReferenceType?: StructuralReferenceType;
    videoBase64?: string;
    selectedTextModel?: AvailableTextModels;
    selectedVideoModel?: AvailableVideoModels;
    useSearchGrounding?: boolean;
    useThinkingMode?: boolean;
    imageAspectRatio?: ImageAspectRatio;
    videoAspectRatio?: VideoAspectRatio;
    videoResolution?: VideoResolution;
    videoToExtend?: any;
    promptStrategy?: PromptStrategy;
    isCodeDoctorRequest?: boolean;
  }) => void;
  onLiveTranscriptionUpdate: (
    newInputTranscription: string,
    newOutputTranscription: string,
    turnComplete: boolean,
  ) => void;
  onLiveAudioBlobReceived: (audioBytes: Uint8Array, duration: number, isSpeaking: boolean) => void;
  onLiveAudioStateChange: (state: LiveAudioState) => void;
  isSending: boolean;
  liveAudioState: LiveAudioState;
  currentMessages: ChatMessage[];
  showApiKeySelection: boolean;
  onOpenApiKeySelection: () => void;
  videoToExtend?: any;
  submitTrigger?: number; // New prop for global submit
}

const InputArea: React.FC<InputAreaProps> = ({
  currentMode,
  onSubmitAction,
  onLiveTranscriptionUpdate,
  onLiveAudioBlobReceived,
  onLiveAudioStateChange,
  isSending,
  liveAudioState,
  showApiKeySelection,
  onOpenApiKeySelection,
  videoToExtend,
  submitTrigger,
}) => {
  const [prompt, setPrompt] = useState('');
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [styleImageUrl, setStyleImageUrl] = useState('');
  const [styleImageError, setStyleImageError] = useState('');
  const [isFetchingStyleImage, setIsFetchingStyleImage] = useState(false);
  const [activeStyleTab, setActiveStyleTab] = useState<'preset' | 'transfer'>('preset');


  // Advanced settings state
  const [selectedTextModel, setSelectedTextModel] = useState<AvailableTextModels>(AvailableTextModels.FLASH);
  const [selectedVideoModel, setSelectedVideoModel] = useState<AvailableVideoModels>(DEFAULT_VIDEO_MODEL);
  const [useSearchGrounding, setUseSearchGrounding] = useState(false);
  const [useThinkingMode, setUseThinkingMode] = useState(false);
  const [usePerformanceMode, setUsePerformanceMode] = useState(false);
  const [imageAspectRatio, setImageAspectRatio] = useState<ImageAspectRatio>(DEFAULT_IMAGE_ASPECT_RATIO);
  const [videoAspectRatio, setVideoAspectRatio] = useState<VideoAspectRatio>(DEFAULT_VIDEO_ASPECT_RATIO);
  const [videoResolution, setVideoResolution] = useState<VideoResolution>(DEFAULT_VIDEO_RESOLUTION);
  const [promptStrategy, setPromptStrategy] = useState<PromptStrategy>(PromptStrategy.GEMINI_DEFAULT);
  const [presetStyle, setPresetStyle] = useState<PresetStyle | null>(null);
  const [filmboxStyle, setFilmboxStyle] = useState<FilmboxStyle>(FilmboxStyle.NONE);
  const [structuralReferenceImage, setStructuralReferenceImage] = useState<string | null>(null);
  const [structuralReferenceType, setStructuralReferenceType] = useState<StructuralReferenceType>(StructuralReferenceType.POSE_SHAPE);


  const fileInputRef = useRef<HTMLInputElement>(null);
  const structRefFileInputRef = useRef<HTMLInputElement>(null);

  const isSubmitDisabled = useMemo(() => {
    if (isSending || liveAudioState !== LiveAudioState.IDLE) return true;
    if (currentMode === ChatMode.STYLE_TRANSFER) {
      if (activeStyleTab === 'preset') {
        // Must have a style, and either a prompt or an image
        return !presetStyle || (!prompt.trim() && referenceImages.length === 0);
      }
      if (activeStyleTab === 'transfer') {
        // Must have at least a content image
        return referenceImages.length < 1;
      }
    }
    return !prompt.trim() && referenceImages.length === 0 && !videoFile && currentMode !== ChatMode.VIDEO_EXTENSION;
  }, [isSending, liveAudioState, prompt, referenceImages, videoFile, currentMode, activeStyleTab, presetStyle]);

  const placeholderText = useMemo(() => {
    switch (currentMode) {
      case ChatMode.CHAT: return 'Type a message or upload an image... (Cmd+Enter to send)';
      case ChatMode.CODE_ASSISTANT: return 'Ask a coding question... (Cmd+Enter to send)';
      case ChatMode.IMAGE_GENERATION: return 'Describe the image you want to create... (Cmd+Enter)';
      case ChatMode.IMAGE_EDITING: return 'Describe the edits for the uploaded image... (Cmd+Enter)';
      case ChatMode.STYLE_TRANSFER: return 'Describe your artistic vision... (Cmd+Enter)';
      case ChatMode.VIDEO_GENERATION: return 'Describe the video you want to generate... (Cmd+Enter)';
      case ChatMode.VIDEO_ANALYSIS: return 'Ask a question about the uploaded video... (Cmd+Enter)';
      case ChatMode.VIDEO_EXTENSION: return 'Describe what should happen next... (Cmd+Enter)';
      case ChatMode.TTS_CONVERT: return 'Enter text to convert to speech... (Cmd+Enter)';
      case ChatMode.YOUTUBE_VIEWER: return 'Discuss the TrueArtAvatar VidChannel video... (Cmd+Enter)';
      default: return 'Enter your prompt... (Cmd+Enter to send)';
    }
  }, [currentMode]);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    if (currentMode === ChatMode.VIDEO_ANALYSIS) {
      setVideoFile(files[0]);
    } else {
      const base64Promises = [...files].map(file => blobToBase64(file));
      const base64Strings = await Promise.all(base64Promises);
      setReferenceImages(prev => [...prev, ...base64Strings]);
    }
  }, [currentMode]);

  const handleStructRefFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const base64 = await blobToBase64(file);
      setStructuralReferenceImage(base64);
    }
  }, []);

  const handleSubmit = useCallback(async (e?: React.FormEvent, isCodeDoctorRequest = false) => {
    if (e) e.preventDefault();
    if (isCodeDoctorRequest) {
      if (!prompt.trim() || isSending) return;
    } else {
      if (isSubmitDisabled) return;
    }

    let promptWithEffects = prompt;
    if ([ChatMode.IMAGE_GENERATION, ChatMode.IMAGE_EDITING, ChatMode.STYLE_TRANSFER, ChatMode.VIDEO_GENERATION, ChatMode.VIDEO_EXTENSION].includes(currentMode) && filmboxStyle !== FilmboxStyle.NONE) {
        promptWithEffects = `${prompt} ${getFilmboxDescription(filmboxStyle)}`;
    }

    let targetMode = currentMode;
    const trimmedPrompt = promptWithEffects.trim();
    if (trimmedPrompt.startsWith('/flick') || trimmedPrompt.startsWith('/remotion')) {
      targetMode = ChatMode.REMOTION_FLICK_STUDIO;
    } else if (trimmedPrompt.startsWith('/speedramp')) {
      targetMode = ChatMode.SPEED_RAMPING_STUDIO;
    } else if (trimmedPrompt.startsWith('/paperclip') || trimmedPrompt.startsWith('/agent') || trimmedPrompt.startsWith('/orchestrate') || trimmedPrompt.startsWith('/org')) {
      targetMode = ChatMode.PAPERCLIP_STUDIO;
    } else if (trimmedPrompt.startsWith('/ads') || trimmedPrompt.startsWith('/campaign') || trimmedPrompt.startsWith('/adcreative') || trimmedPrompt.startsWith('/blynk')) {
      targetMode = ChatMode.CAMPAIGN_AUTO_STUDIO;
    } else if (trimmedPrompt.startsWith('/tv') || trimmedPrompt.startsWith('/stream') || trimmedPrompt.startsWith('/vlog') || trimmedPrompt.startsWith('/live') || trimmedPrompt.startsWith('/creator') || trimmedPrompt.startsWith('/lizlaz')) {
      targetMode = ChatMode.CREATOR_TV_STUDIO;
    } else if (trimmedPrompt.startsWith('/font') || trimmedPrompt.startsWith('/typography') || trimmedPrompt.startsWith('/type') || trimmedPrompt.startsWith('/aesthetic')) {
      targetMode = ChatMode.AESTHETIC_FONT_STUDIO;
    } else if (trimmedPrompt.startsWith('/ideogram') || trimmedPrompt.startsWith('/krea') || trimmedPrompt.startsWith('/napkin') || trimmedPrompt.startsWith('/trio') || trimmedPrompt.startsWith('/techvora') || trimmedPrompt.startsWith('/hacks') || trimmedPrompt.startsWith('/creatorstack')) {
      targetMode = ChatMode.CREATOR_TRIO_STUDIO;
    } else if (trimmedPrompt.startsWith('/cli') || trimmedPrompt.startsWith('/terminal') || trimmedPrompt.startsWith('/cmd') || trimmedPrompt.startsWith('/command') || trimmedPrompt.startsWith('/bash') || trimmedPrompt.startsWith('/shell')) {
      targetMode = ChatMode.COMMAND_LINE_STUDIO;
    } else if (trimmedPrompt.startsWith('/recipe') || trimmedPrompt.startsWith('/recipes') || trimmedPrompt.startsWith('/indian') || trimmedPrompt.startsWith('/food') || trimmedPrompt.startsWith('/faceless') || trimmedPrompt.startsWith('/cooking') || trimmedPrompt.startsWith('/biryani') || trimmedPrompt.startsWith('/chef')) {
      targetMode = ChatMode.FACELESS_RECIPE_STUDIO;
    } else if (trimmedPrompt.startsWith('/youtube') || trimmedPrompt.startsWith('/yt') || trimmedPrompt.startsWith('/channel') || trimmedPrompt.startsWith('/publish') || trimmedPrompt.startsWith('/subscriber')) {
      targetMode = ChatMode.YOUTUBE_CHANNEL_STUDIO;
    } else if (trimmedPrompt.startsWith('/rankchief') || trimmedPrompt.startsWith('/seo') || trimmedPrompt.startsWith('/audit') || trimmedPrompt.startsWith('/keyword') || trimmedPrompt.startsWith('/keywords') || trimmedPrompt.startsWith('/backlink') || trimmedPrompt.startsWith('/backlinks') || trimmedPrompt.startsWith('/serp') || trimmedPrompt.startsWith('/localseo') || trimmedPrompt.startsWith('/ppc')) {
      targetMode = ChatMode.RANKCHIEF_STUDIO;
    } else if (trimmedPrompt.startsWith('/moneyprinter') || trimmedPrompt.startsWith('/mpt') || trimmedPrompt.startsWith('/turbo') || trimmedPrompt.startsWith('/money') || trimmedPrompt.startsWith('/shortsvideo') || trimmedPrompt.startsWith('/autoshorts') || trimmedPrompt.startsWith('/facelessvideo')) {
      targetMode = ChatMode.AUTO_SHORTS_FACTORY;
    } else if (trimmedPrompt.startsWith('/vision') || trimmedPrompt.startsWith('/kimodo') || trimmedPrompt.startsWith('/nvidia') || trimmedPrompt.startsWith('/footfall') || trimmedPrompt.startsWith('/peoplecount') || trimmedPrompt.startsWith('/counting') || trimmedPrompt.startsWith('/cctv') || trimmedPrompt.startsWith('/yolo') || trimmedPrompt.startsWith('/cv')) {
      targetMode = ChatMode.NVIDIA_KIMODO_VISION_STUDIO;
    } else if (trimmedPrompt.startsWith('/aivideo') || trimmedPrompt.startsWith('/videogen') || trimmedPrompt.startsWith('/wan') || trimmedPrompt.startsWith('/wan2') || trimmedPrompt.startsWith('/hunyuan') || trimmedPrompt.startsWith('/opensora') || trimmedPrompt.startsWith('/sora') || trimmedPrompt.startsWith('/ltx') || trimmedPrompt.startsWith('/cogvideo') || trimmedPrompt.startsWith('/dit') || trimmedPrompt.startsWith('/t2v') || trimmedPrompt.startsWith('/i2v')) {
      targetMode = ChatMode.LATEST_AI_VIDEO_GENERATOR_STUDIO;
    } else if (trimmedPrompt.startsWith('/sketch') || trimmedPrompt.startsWith('/draw') || trimmedPrompt.startsWith('/sketchtoanimation') || trimmedPrompt.startsWith('/creatorplanetx') || trimmedPrompt.startsWith('/cpx') || trimmedPrompt.startsWith('/artisticdrawing') || trimmedPrompt.startsWith('/drawtoanimate') || trimmedPrompt.startsWith('/sketchtoart') || trimmedPrompt.startsWith('/scribble')) {
      targetMode = ChatMode.SKETCH_TO_ANIMATION_STUDIO;
    }

    if (currentMode === ChatMode.STYLE_TRANSFER && activeStyleTab === 'preset') {
        const finalPrompt = `${promptWithEffects} ${getStyleDescription(presetStyle!)}`;
        onSubmitAction({
            mode: ChatMode.IMAGE_GENERATION,
            prompt: finalPrompt,
            referenceImages: referenceImages,
            imageAspectRatio: imageAspectRatio,
        });
    } else {
        let videoBase64;
        if (videoFile) {
            videoBase64 = await blobToBase64(videoFile);
        }

        onSubmitAction({
          mode: targetMode,
          prompt: promptWithEffects,
          referenceImages,
          structuralReferenceImage,
          structuralReferenceType,
          videoBase64,
          selectedTextModel: usePerformanceMode ? AvailableTextModels.FLASH_LITE : selectedTextModel,
          selectedVideoModel,
          useSearchGrounding,
          useThinkingMode,
          imageAspectRatio,
          videoAspectRatio,
          videoResolution,
          videoToExtend,
          promptStrategy,
          isCodeDoctorRequest,
        });
    }


    setPrompt('');
    setReferenceImages([]);
    setStructuralReferenceImage(null);
    setVideoFile(null);
    setPresetStyle(null);
    setFilmboxStyle(FilmboxStyle.NONE);
  }, [
    isSubmitDisabled, onSubmitAction, currentMode, prompt, referenceImages, videoFile,
    selectedTextModel, selectedVideoModel, useSearchGrounding, useThinkingMode, imageAspectRatio,
    videoAspectRatio, videoResolution, videoToExtend, presetStyle, promptStrategy, activeStyleTab,
    filmboxStyle, structuralReferenceImage, structuralReferenceType, usePerformanceMode, isSending
  ]);

  // Effect to trigger submit from parent
  useEffect(() => {
    if (submitTrigger && submitTrigger > 0) {
      handleSubmit();
    }
  }, [submitTrigger]);


  useEffect(() => {
    // Clear state when mode changes
    setPrompt('');
    setReferenceImages([]);
    setStructuralReferenceImage(null);
    setVideoFile(null);
    setShowAdvanced(false);
    setPresetStyle(null);
    setActiveStyleTab('preset');
    setFilmboxStyle(FilmboxStyle.NONE);
  }, [currentMode]);

  const handleFetchStyleImage = async () => {
    if (!styleImageUrl) return;
    setIsFetchingStyleImage(true);
    setStyleImageError('');
    try {
        const response = await fetch(`https://cors-anywhere.herokuapp.com/${styleImageUrl}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const blob = await response.blob();
        const base64 = await blobToBase64(blob);
        setReferenceImages(prev => [prev[0], base64]); // Assumes content image is at index 0
    } catch (e) {
        console.error("Failed to fetch image from URL:", e);
        let errorMessage = "Failed to fetch image. The website may have blocked the request (CORS policy).";
        if (e instanceof Error) {
            errorMessage += ` Details: ${e.message}`;
        }
        errorMessage += " Please try downloading the image and uploading it manually.";
        setStyleImageError(errorMessage);
    } finally {
        setIsFetchingStyleImage(false);
    }
  };


  const renderAdvancedSettings = () => (
    <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm bg-gray-800">
      {currentMode === ChatMode.CHAT && (
        <>
          <div className="flex flex-col space-y-2">
            <label htmlFor="text-model" className="font-semibold">Text Model</label>
            <select id="text-model" value={usePerformanceMode ? AvailableTextModels.FLASH_LITE : selectedTextModel} onChange={e => setSelectedTextModel(e.target.value as AvailableTextModels)} className="bg-gray-700 p-2 rounded-md disabled:opacity-50 disabled:cursor-not-allowed" disabled={usePerformanceMode}>
              {Object.values(AvailableTextModels).map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="flex flex-col space-y-2">
            <label htmlFor="prompt-strategy" className="font-semibold">AI Prompt Persona</label>
            <select id="prompt-strategy" value={promptStrategy} onChange={e => setPromptStrategy(e.target.value as PromptStrategy)} className="bg-gray-700 p-2 rounded-md">
              {Object.entries(PromptStrategy).map(([key, value]) => <option key={value} value={value}>{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <input type="checkbox" id="search-grounding" checked={useSearchGrounding} onChange={e => setUseSearchGrounding(e.target.checked)} className="form-checkbox h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded" />
            <label htmlFor="search-grounding">Use Web Search Grounding</label>
          </div>
          {selectedTextModel === AvailableTextModels.PRO && !usePerformanceMode && (
            <div className="flex items-center space-x-2">
              <input type="checkbox" id="thinking-mode" checked={useThinkingMode} onChange={e => setUseThinkingMode(e.target.checked)} className="form-checkbox h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded" />
              <label htmlFor="thinking-mode">Enable Thinking Mode</label>
            </div>
          )}
           <div className="flex items-center space-x-2">
              <input type="checkbox" id="performance-mode" checked={usePerformanceMode} onChange={e => setUsePerformanceMode(e.target.checked)} className="form-checkbox h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded" />
              <label htmlFor="performance-mode">Performance Mode (Uses Flash Lite)</label>
            </div>
        </>
      )}
      {(currentMode === ChatMode.IMAGE_GENERATION || currentMode === ChatMode.IMAGE_EDITING || currentMode === ChatMode.STYLE_TRANSFER) && (
        <>
            <div className="flex flex-col space-y-2">
              <label htmlFor="aspect-ratio" className="font-semibold">Aspect Ratio</label>
              <select id="aspect-ratio" value={imageAspectRatio} onChange={e => setImageAspectRatio(e.target.value as ImageAspectRatio)} className="bg-gray-700 p-2 rounded-md">
                {Object.values(ImageAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="flex flex-col space-y-2 col-span-2">
                <label className="font-semibold">Filmbox Effects</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.values(FilmboxStyle).map(style => (
                        <button key={style} type="button" onClick={() => setFilmboxStyle(style)} className={`p-2 rounded-md text-xs transition-colors ${filmboxStyle === style ? 'bg-blue-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`}>
                           {style === FilmboxStyle.NONE ? 'None' : style.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </button>
                    ))}
                </div>
            </div>
            {currentMode === ChatMode.IMAGE_GENERATION && (
                <div className="col-span-2 mt-2 border-t border-gray-600 pt-3">
                    <label className="font-semibold block mb-2">Structural Reference</label>
                    <div className="flex items-center gap-4">
                        <button onClick={() => structRefFileInputRef.current?.click()} className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 text-sm">
                            {structuralReferenceImage ? 'Change Image' : 'Upload Image'}
                        </button>
                         {structuralReferenceImage && (
                            <div className="flex items-center gap-2">
                                 <img src={structuralReferenceImage} alt="Reference" className="h-10 w-10 object-cover rounded-md" />
                                 <div className="flex flex-col">
                                    <label className="flex items-center gap-2 text-xs">
                                        <input type="radio" value={StructuralReferenceType.POSE_SHAPE} checked={structuralReferenceType === StructuralReferenceType.POSE_SHAPE} onChange={e => setStructuralReferenceType(e.target.value as StructuralReferenceType)} />
                                        Pose & Shape
                                    </label>
                                     <label className="flex items-center gap-2 text-xs">
                                        <input type="radio" value={StructuralReferenceType.COMPOSITION} checked={structuralReferenceType === StructuralReferenceType.COMPOSITION} onChange={e => setStructuralReferenceType(e.target.value as StructuralReferenceType)} />
                                        Composition
                                    </label>
                                 </div>
                                 <button onClick={() => setStructuralReferenceImage(null)} className="text-red-400 hover:text-red-600 text-xs">&times; remove</button>
                            </div>
                         )}
                    </div>
                </div>
            )}
        </>
      )}
      {(currentMode === ChatMode.VIDEO_GENERATION || currentMode === ChatMode.VIDEO_EXTENSION) && (
        <>
          <div className="flex flex-col space-y-2">
            <label htmlFor="video-model" className="font-semibold">Video Model</label>
            <select id="video-model" value={selectedVideoModel} onChange={e => setSelectedVideoModel(e.target.value as AvailableVideoModels)} className="bg-gray-700 p-2 rounded-md">
              {Object.values(AvailableVideoModels).map(m => <option key={m} value={m}>{m.replace(/_/g, ' ').replace('veo', 'TrueArtAvatar Motion').replace('hq', 'HQ')}</option>)}
            </select>
          </div>
          <div className="flex flex-col space-y-2">
            <label htmlFor="video-aspect-ratio" className="font-semibold">Aspect Ratio</label>
            <select id="video-aspect-ratio" value={videoAspectRatio} onChange={e => setVideoAspectRatio(e.target.value as VideoAspectRatio)} className="bg-gray-700 p-2 rounded-md">
              {Object.values(VideoAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex flex-col space-y-2">
            <label htmlFor="video-resolution" className="font-semibold">Resolution</label>
            <select id="video-resolution" value={videoResolution} onChange={e => setVideoResolution(e.target.value as VideoResolution)} className="bg-gray-700 p-2 rounded-md">
              {Object.values(VideoResolution).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex flex-col space-y-2 col-span-2">
                <label className="font-semibold">Filmbox Effects</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.values(FilmboxStyle).map(style => (
                        <button key={style} type="button" onClick={() => setFilmboxStyle(style)} className={`p-2 rounded-md text-xs transition-colors ${filmboxStyle === style ? 'bg-blue-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`}>
                           {style === FilmboxStyle.NONE ? 'None' : style.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </button>
                    ))}
                </div>
            </div>
        </>
      )}
    </div>
  );

  const renderStyleStudio = () => (
    <div className="bg-gray-800 rounded-lg">
        <div className="flex border-b border-gray-700">
            <button onClick={() => setActiveStyleTab('preset')} className={`flex-1 p-3 text-sm font-semibold ${activeStyleTab === 'preset' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-700/50'}`}>Preset Styles</button>
            <button onClick={() => setActiveStyleTab('transfer')} className={`flex-1 p-3 text-sm font-semibold ${activeStyleTab === 'transfer' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-700/50'}`}>Style Transfer</button>
        </div>
        <div className="p-4 space-y-4">
            {activeStyleTab === 'preset' ? (
                <>
                    <button 
                        onClick={() => fileInputRef.current?.click()} 
                        className="w-full p-3 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 text-sm flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        Upload Image (Optional)
                    </button>
                    <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe your image or modifications..." className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-none" rows={2} />
                    <div>
                         <label className="font-semibold block mb-2 text-sm">Select a Style</label>
                         <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                             {Object.values(PresetStyle).map(style => (
                                 <button key={style} onClick={() => setPresetStyle(style)} className={`p-2 rounded-md text-xs transition-colors ${presetStyle === style ? 'bg-blue-600 text-white' : 'bg-gray-600 hover:bg-gray-500'}`}>
                                     {style.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                 </button>
                             ))}
                         </div>
                    </div>
                    {referenceImages.length === 0 && (
                        <div className="flex flex-col space-y-2">
                            <label htmlFor="aspect-ratio" className="font-semibold text-sm">Aspect Ratio</label>
                            <select id="aspect-ratio" value={imageAspectRatio} onChange={e => setImageAspectRatio(e.target.value as ImageAspectRatio)} className="bg-gray-700 p-2 rounded-md text-sm">
                                {Object.values(ImageAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                    )}
                </>
            ) : (
                <>
                    <p className="text-sm text-gray-400">Upload a content image (required) and a style image (optional, or provide a URL).</p>
                    <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Optionally, describe the desired style changes..." className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-none" rows={2} />
                     <div>
                        <label htmlFor="style-url" className="font-semibold block mb-2 text-sm">Style Image URL (Optional)</label>
                        <div className="flex gap-2">
                            <input type="url" id="style-url" value={styleImageUrl} onChange={e => setStyleImageUrl(e.target.value)} placeholder="Paste image URL..." className="flex-grow bg-gray-700 p-2 rounded-md text-sm" />
                            <button onClick={handleFetchStyleImage} disabled={isFetchingStyleImage} className="px-4 py-2 bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-600 text-sm">
                                {isFetchingStyleImage ? 'Fetching...' : 'Fetch'}
                            </button>
                        </div>
                        {styleImageError && <p className="text-red-400 text-xs mt-1">{styleImageError}</p>}
                    </div>
                </>
            )}
        </div>
    </div>
  );

  return (
    <div className="p-4 bg-gray-900">
      {showApiKeySelection && (
        <div className="p-2 mb-2 bg-yellow-900 text-yellow-200 text-sm rounded-md flex justify-between items-center">
          <span>Video generation requires an API key.</span>
          <button onClick={onOpenApiKeySelection} className="px-3 py-1 bg-yellow-700 hover:bg-yellow-600 rounded-md">Select Key</button>
        </div>
      )}

      {referenceImages.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {referenceImages.map((img, index) => (
            <div key={index} className="relative">
              <img src={img} alt={`Reference ${index}`} className="h-20 w-20 object-cover rounded-md" />
              <button
                onClick={() => setReferenceImages(prev => prev.filter((_, i) => i !== index))}
                className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}

      {currentMode === ChatMode.STYLE_TRANSFER ? renderStyleStudio() : (
        <form onSubmit={(e) => handleSubmit(e)}>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !isSending) handleSubmit(e); }}
            placeholder={placeholderText}
            className="w-full bg-gray-700 text-gray-100 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={1}
            disabled={isSending || liveAudioState !== LiveAudioState.IDLE}
          />
        </form>
      )}

      <div className="flex justify-between items-center mt-2">
        <div className="flex items-center space-x-2">
          {![ChatMode.AD_CREATIVE_STUDIO, ChatMode.STYLE_TRANSFER].includes(currentMode) && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors"
              title={currentMode === ChatMode.VIDEO_ANALYSIS ? 'Upload Video' : 'Upload Image'}
              disabled={isSending || liveAudioState !== LiveAudioState.IDLE}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            </button>
          )}
           {/* General upload button for modes that need it, like Style Transfer */}
          {currentMode === ChatMode.STYLE_TRANSFER && activeStyleTab === 'transfer' && (
             <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors"
              title="Upload Content/Style Images"
              disabled={isSending || liveAudioState !== LiveAudioState.IDLE}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            </button>
          )}
          
          {[ChatMode.IMAGE_EDITING, ChatMode.IMAGE_GENERATION, ChatMode.STYLE_TRANSFER].includes(currentMode) && (
            <button
              onClick={() => setShowCamera(true)}
              className="p-2 rounded-full bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors"
              title="Open Camera"
              disabled={isSending || liveAudioState !== LiveAudioState.IDLE}
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </button>
          )}

          {[ChatMode.CHAT, ChatMode.CODE_ASSISTANT, ChatMode.IMAGE_GENERATION, ChatMode.IMAGE_EDITING, ChatMode.STYLE_TRANSFER, ChatMode.VIDEO_GENERATION, ChatMode.VIDEO_EXTENSION].includes(currentMode) && (
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`p-2 rounded-full transition-colors ${showAdvanced ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
              title="Advanced Settings"
              disabled={isSending || liveAudioState !== LiveAudioState.IDLE}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            </button>
          )}

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            multiple={currentMode !== ChatMode.VIDEO_ANALYSIS}
            accept={currentMode === ChatMode.VIDEO_ANALYSIS ? "video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp,image/gif"}
          />
           <input
            type="file"
            ref={structRefFileInputRef}
            onChange={handleStructRefFileChange}
            className="hidden"
            accept="image/*"
          />
        </div>
        <div className="flex items-center space-x-2">
           {currentMode === ChatMode.CHAT && (
            <AudioRecorder
                onTranscriptionUpdate={onLiveTranscriptionUpdate}
                onAudioBlobReceived={onLiveAudioBlobReceived}
                onStateChange={onLiveAudioStateChange}
                currentMessages={[]}
            />
          )}
          {currentMode === ChatMode.CODE_ASSISTANT && (
            <button
              type="button"
              onClick={() => handleSubmit(undefined, true)}
              disabled={isSending || !prompt.trim()}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center gap-2"
              title="Analyze and fix the code in the text area"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M12 6V3m0 18v-3M5.636 5.636l-1.414-1.414M19.778 5.636l-1.414 1.414M5.636 19.778l-1.414 1.414M19.778 19.778l-1.414-1.414"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              Code Doctor
            </button>
          )}
          <button
            onClick={() => handleSubmit()}
            disabled={isSubmitDisabled}
            className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center"
            title="Send (Cmd+Enter)"
          >
            {isSending ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sending...
              </>
            ) : 'Send'}
          </button>
        </div>
      </div>

      {showAdvanced && renderAdvancedSettings()}

      {showCamera && (
        <CameraModal 
            onCapture={(img) => {
                setReferenceImages(prev => [...prev, img]);
                setShowCamera(false);
            }}
            onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
};

export default InputArea;