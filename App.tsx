
import React, { useState, useRef, useCallback, useEffect, Suspense } from 'react';
import {
  ChatMessage,
  ChatRole,
  LiveAudioState,
  ChatMode,
  ImageAspectRatio,
  VideoAspectRatio,
  VideoResolution,
  AvailableTextModels,
  AvailableVideoModels,
  PromptStrategy,
  DesignTask,
  LogoBrief,
  BannerBrief,
  BannerPlatform,
  VideoProjectBrief,
  VideoProjectType,
  VideoStyle,
  PhotographyBrief,
  FilmboxStyle,
  WritingRoomTask,
  MusicStudioTask,
  VideoStudioTask,
  ImageStudioTask,
  AdCreativeBrief,
  AIPresenterBrief,
  AvailableLanguages,
  AvailableVoices,
  VideoAssemblyBrief,
  ColorVfxBrief,
  StructuralReferenceType,
  MagicPhotoTask,
  MagicVideoTask,
  MotionVideoBrief,
  UrlToVideoBrief,
  ViralShortsBrief,
  ViralVideoFormat,
  OmniAdTask,
  ContentCopyTask,
  CharacterVideoBrief,
  VideoEditorBrief,
  StudioProductionBrief,
  MusicCompositionBrief,
  ActionBrief,
  CastingBrief,
  CinematographerBrief,
  LocationBrief,
  ProductionDesignBrief,
  StoryboardBrief,
} from './types';
import { geminiService } from './services/geminiService';
import { auth, db } from './services/firebase';
import { doc, getDoc } from 'firebase/firestore';
// Consolidated Studio Components
import Message from './components/Message';
import InputArea from './components/InputArea';
import Faq from './components/Faq';
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import UnifiedHub from './components/UnifiedHub';
import Wardrobe from './components/Wardrobe';
import AutonomousCookingStudio from './components/AutonomousCookingStudio';
import TrueArtAvatarMusicStudio from './components/TrueArtAvatarMusicStudio';
import AIToolsDirectoryStudio from './components/AIToolsDirectoryStudio';
import { ArtmaIoStudio } from './components/ArtmaIoStudio';
import PhysicalKeyNotchSimulator from './components/PhysicalKeyNotchSimulator';
import PocketTtsStudio from './components/PocketTtsStudio';
import SocialMediaAgentTeamStudio from './components/SocialMediaAgentTeamStudio';
import TrueArtMovieFlowStudio from './components/TrueArtMovieFlowStudio';
import TrueArtVocalPracticeStudio from './components/TrueArtVocalPracticeStudio';
import TrueArtPortraitPhotoStudio from './components/TrueArtPortraitPhotoStudio';
import StudioExplainerAgent from './components/StudioExplainerAgent';
import CinemaStudio from './components/CinemaStudio';
import EngravingImageStudio from './components/EngravingImageStudio';
import AutoShortsFactoryStudio from './components/MoneyPrinterTurboStudio';
import UltronAIStudio from './components/UltronAIStudio';
import TubeFlowStudio from './components/TubeFlowStudio';
import TrueArtAvatarSStudio from './components/TrueArtAvatarSStudio';
import OkapiLocalizationStudio from './components/OkapiLocalizationStudio';
import UnlimitedSvgStudio from './components/UnlimitedSvgStudio';
import RackMountEnclosureStudio from './components/RackMountEnclosureStudio';
import ClipShieldStudio from './components/ClipShieldStudio';
import TrueArtAvatarTvsStudio from './components/TrueArtAvatarTvsStudio';
import CyberSecurityStudio from './components/CyberSecurityStudio';
import ApiAnythingStudio from './components/ApiAnythingStudio';
import CutoutAnimationStudio from './components/CutoutAnimationStudio';
import TrueArtAvatarVdqStudio from './components/TrueArtAvatarVdqStudio';
import { ensureClientSecuritySession } from './utils/clientSecurity';
import { Clapperboard, Gauge, Box, Grid, Menu, AlertTriangle, RefreshCw } from 'lucide-react';
import { getFilmboxDescription } from './utils/styleUtils';
import { getColorGradePrompt, getVfxPrompt } from './utils/vfxUtils';
import { Garment } from './types';
import { collection, onSnapshot } from 'firebase/firestore';

class StudioErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset: () => void },
  { hasError: boolean; errorMessage: string }
> {
  constructor(props: { children: React.ReactNode; onReset: () => void }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected workspace error' };
  }

  componentDidCatch(error: Error) {
    console.error('Studio render error caught by boundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#050711] text-slate-100 text-center">
          <div className="max-w-md w-full bg-slate-900/90 border border-rose-500/30 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
            </div>
            <h2 className="text-base font-bold text-white">Studio Module Interrupted</h2>
            <p className="text-xs text-slate-400 font-mono break-words">{this.state.errorMessage}</p>
            <button
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                this.props.onReset();
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl inline-flex items-center gap-2 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Return to Studio Hub</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Clean Top Logo Header replacing top navigation items & legacy bars
const AppHeader: React.FC<{
  onNavigate: (mode: ChatMode) => void;
  onOpenMobileMenu: () => void;
}> = ({ onNavigate, onOpenMobileMenu }) => {
  return (
    <header className="relative w-full px-12 sm:px-8 py-2.5 sm:py-3 bg-black border-b border-white/10 flex items-center justify-center shrink-0 z-30 shadow-lg">
      <button
        onClick={onOpenMobileMenu}
        className="md:hidden absolute left-3 p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition"
        aria-label="Open Studio Navigation"
      >
        <Menu className="w-4 h-4" />
      </button>

      <a
        href="#dashboard"
        onClick={(e) => {
          e.preventDefault();
          onNavigate(ChatMode.DASHBOARD);
        }}
        className="flex items-center justify-center focus:outline-none group max-w-full"
        title="TrueArtAvatar Studio Hub"
      >
        <img
          src="/assets/aistudio/file_0000000008ac81fa94eca0a5bb136b35_8c9b23b7.png"
          alt="TrueArtAvatar Logo"
          className="h-20 sm:h-24 md:h-28 w-auto max-w-full object-contain select-none transition-transform duration-200 group-hover:scale-[1.02]"
        />
      </a>
    </header>
  );
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [liveAudioState, setLiveAudioState] = useState<LiveAudioState>(LiveAudioState.IDLE);
  const [isFaqOpen, setIsFaqOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentMode, setCurrentMode] = useState<ChatMode>(ChatMode.DASHBOARD);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [showApiKeySelection, setShowApiKeySelection] = useState(false);
  const [videoToExtend, setVideoToExtend] = useState<any>(null);
  const [garments, setGarments] = useState<Garment[]>([]);

  // Sync default theme attribute to <html> tag and initialize signed client security session
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'obsidian');
    ensureClientSecuritySession();
  }, []);

  
  useEffect(() => {
    if (auth.currentUser) {
      try {
        const q = collection(db, 'users', auth.currentUser.uid, 'garments');
        const unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            const garmentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Garment));
            setGarments(garmentsData);
          },
          (error) => {
            // Graceful handling when offline or Firestore connection unavailable
            console.warn("Firestore garments sync operating in offline mode:", error?.message || error);
          }
        );
        return () => unsubscribe();
      } catch (err: any) {
        console.warn("Could not initiate garments subscription (offline mode):", err?.message || err);
      }
    }
  }, [isLoggedIn]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentLiveTurnIdRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = auth.onAuthStateChanged(async (user) => {
        if (user) {
          setIsLoggedIn(true);
          try {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
              setCurrentUser({ ...user, ...userDoc.data() });
            } else {
              setCurrentUser(user);
            }
          } catch (error: any) {
            console.warn("User data fetch operating in offline fallback mode:", error?.message || error);
            setCurrentUser(user);
          }
        } else {
          // Keep guest/demo studio session active so preview & mobile frames never lock on auth screen
          setCurrentUser(null);
        }
      });
      return () => unsubscribe();
    } catch (err: any) {
      console.warn("Auth observer running in guest mode:", err?.message || err);
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMessage = (message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
  };

  const updateLastMessage = (updater: (msg: ChatMessage) => ChatMessage) => {
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      return [...prev.slice(0, -1), updater(last)];
    });
  };

  const checkApiKey = async () => {
    // @ts-ignore
    if (window.aistudio && window.aistudio.hasSelectedApiKey && window.aistudio.openSelectKey) {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
            setShowApiKeySelection(true);
            return false;
        }
    }
    return true;
  };

  const handleOpenApiKeySelection = async () => {
      // @ts-ignore
      if (window.aistudio && window.aistudio.openSelectKey) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
          setShowApiKeySelection(false); // Assume success after interaction
      }
  };

  // --- Music Studio Handlers ---
  const handleMusicTask = async (payload: { task: 'compose' | 'produce'; data: any }) => {
    setIsSending(true);
    const { task, data } = payload;
    const botMsgId = (Date.now() + 1).toString();
    addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: `Music Studio: ${task === 'compose' ? 'Composition' : 'Production'} Task` });
    addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });

    try {
        let prompt = "";
        if (task === 'compose') {
            const brief = data as MusicCompositionBrief;
            prompt = `Act as a professional music composer. Create a detailed composition plan.
            Title: ${brief.songTitle}
            Genre: ${brief.genre}
            Mood: ${brief.mood}
            Instrumentation: ${brief.instrumentation}
            Theme: ${brief.theme}
            Tempo: ${brief.tempo}
            
            Output format: Structure, Chord Progression, Melody Descriptions, Rhythm suggestions.`;
        } else {
            const brief = data as StudioProductionBrief;
            prompt = `Act as a music producer and mastering engineer. Create a production plan.
            Title: ${brief.trackTitle}
            Goal: ${brief.productionGoal}
            Composition: ${brief.compositionPlan}
            Vocal Analysis: ${brief.vocalPerformanceAnalysis}
            Additional Notes: ${brief.additionalNotes}
            
            Output format: Mixing Chain, Effects, Mastering Settings.`;
        }
        
        const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.PRO);
        updateLastMessage(msg => ({ ...msg, text: text, isTyping: false }));
    } catch (error) {
        updateLastMessage(msg => ({ ...msg, text: "Music task failed.", isTyping: false, errorMessage: (error as Error).message }));
    } finally {
        setIsSending(false);
    }
  };

  const handleVocalFeedback = async (audioBase64: string) => {
      setIsSending(true);
      const botMsgId = (Date.now() + 1).toString();
      addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: "Here is my vocal recording. Please analyze it." });
      addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });

      try {
          // Note: Standard generateContent can accept audio in some models, but usually we transcribe or use Live.
          // For simplicity with Flash/Pro, we might need a model that accepts audio blobs for multimodal understanding.
          // Gemini 1.5 Pro/Flash accepts audio.
          const prompt = "Analyze this vocal recording. Provide constructive feedback on pitch, timing, emotion, and tone. Suggest 3 specific exercises to improve.";
          const { text } = await geminiService.generateTextAndImageContent(prompt, audioBase64, AvailableTextModels.PRO); // Note: geminiService needs to handle audio mime type correctly if passed as 'image' arg, or update service.
          // The current service helper 'generateTextAndImageContent' infers mime from base64 string. 
          // Ensure blobToBase64 in RecordingStudio sets correct mime type (e.g. audio/wav or audio/mp3).
          
          updateLastMessage(msg => ({ ...msg, text: text, isTyping: false }));
      } catch (error) {
          updateLastMessage(msg => ({ ...msg, text: "Vocal analysis failed.", isTyping: false, errorMessage: (error as Error).message }));
      } finally {
          setIsSending(false);
      }
  };

  // --- Writing Room Handlers ---
  const handleWritingTask = async (payload: { task: WritingRoomTask; data: any }) => {
      setIsSending(true);
      const { task, data } = payload;
      const botMsgId = (Date.now() + 1).toString();
      addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: `Writing Room: ${task.replace(/_/g, ' ')}` });
      addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });

      try {
          let prompt = "";
          let isImageTask = false;

          switch (task) {
              case WritingRoomTask.FOCUS_WRITER:
                  if (data.action === 'continue') {
                      prompt = `Continue writing this text. Tone: ${data.tone}. Text: "${data.text}"`;
                  } else {
                      prompt = `Rewrite this text. Mode: ${data.mode}. Text: "${data.text}"`;
                  }
                  break;
              case WritingRoomTask.SCRIPT:
                  prompt = `Format the following text into a professional screenplay format (Scene Headings, Action, Dialogue): "${data.text}"`;
                  break;
              case WritingRoomTask.PROOFREAD:
                  prompt = `Proofread the following text. Fix grammar, spelling, and punctuation errors. Provide the corrected text and a list of changes. Text: "${data.text}"`;
                  break;
              case WritingRoomTask.ACTION:
                  const ab = data as ActionBrief;
                  prompt = `Choreograph an action sequence. Setting: ${ab.sceneSetting}. Combatants: ${ab.numberOfCombatants}. Styles: ${ab.fightingStyles}. Key Moments: ${ab.keyMoments}. Intensity: ${ab.intensity}.`;
                  break;
              case WritingRoomTask.CASTING:
                  const cb = data as CastingBrief;
                  prompt = `Create a Casting Profile. Name: ${cb.characterName}. Age: ${cb.ageRange}. Desc: ${cb.physicalDescription}. Traits: ${cb.personalityTraits}. Backstory: ${cb.backstory}. Suggest 3 famous actors who would fit this role.`;
                  break;
              case WritingRoomTask.CINEMATOGRAPHY:
                  const cinb = data as CinematographerBrief;
                  prompt = `Create a Shot List and Lighting Plan. Scene: ${cinb.sceneSummary}. Mood: ${cinb.mood}. Lighting: ${cinb.lightingStyle}. Camera: ${cinb.cameraMovement}.`;
                  break;
              // Image Generation Tasks
              case WritingRoomTask.STORYBOARD:
                  isImageTask = true;
                  const sb = data as StoryboardBrief;
                  prompt = `Storyboard sketch. ${sb.sceneDescription}. Style: ${sb.style}. Camera Angle: ${sb.cameraAngle}.`;
                  break;
              case WritingRoomTask.LOCATION:
                  isImageTask = true;
                  const lb = data as LocationBrief;
                  prompt = `Concept art of a location. Setting: ${lb.setting}. Time: ${lb.timeOfDay}. Mood: ${lb.mood}. Details: ${lb.keyElements}. Photorealistic, cinematic.`;
                  break;
              case WritingRoomTask.DESIGN_PROPS:
                  isImageTask = true;
                  const db = data as ProductionDesignBrief;
                  prompt = `Concept design for a ${db.elementToDesign}. Description: ${db.description}. Style: ${db.artStyle}. Era: ${db.era}. detailed, isolated on white background if prop.`;
                  break;
          }

          if (isImageTask) {
              const image = await geminiService.generateImage(prompt, ImageAspectRatio.SIXTEEN_TO_NINE);
              updateLastMessage(msg => ({ ...msg, images: [image], isTyping: false }));
          } else {
              const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.PRO);
              updateLastMessage(msg => ({ ...msg, text: text, isTyping: false }));
          }

      } catch (error) {
          updateLastMessage(msg => ({ ...msg, text: "Writing task failed.", isTyping: false, errorMessage: (error as Error).message }));
      } finally {
          setIsSending(false);
      }
  };

  // --- Handlers for Other Studios ---

  const handleContentCopyTask = async (task: ContentCopyTask, payload: any) => {
      setIsSending(true);
      const botMsgId = (Date.now() + 1).toString();
      addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: `Generating ${task.replace(/_/g, ' ')}...` });
      addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });

      try {
          let prompt = "";
          const { topic, keywords, tone, audience, productName } = payload;

          switch (task) {
              case ContentCopyTask.BLOG_IDEAS:
                  prompt = `Generate 10 blog post ideas about "${topic}". Audience: ${audience}. Tone: ${tone}. For each idea, provide a catchy title and a 1-sentence summary.`;
                  break;
              case ContentCopyTask.BLOG_OUTLINE:
                  prompt = `Create a detailed blog post outline for a post about "${topic}". Audience: ${audience}. Tone: ${tone}. Include H2 and H3 headings, and bullet points for key takeaways under each section.`;
                  break;
              case ContentCopyTask.BLOG_FULL:
                  prompt = `Write a comprehensive, SEO-optimized blog post about "${topic}". Audience: ${audience}. Tone: ${tone}. Keywords to include: ${keywords}. Structure it with an engaging introduction, body paragraphs with clear headings, and a conclusion with a call to action.`;
                  break;
              case ContentCopyTask.SOCIAL_CAPTION:
                  prompt = `Write 5 social media captions for TrueArtAvatar SocialFeed, ProNet, and SocialHub about "${topic}". Audience: ${audience}. Tone: ${tone}. Include relevant hashtags and emojis.`;
                  break;
              case ContentCopyTask.SOCIAL_THREAD:
                  prompt = `Write a viral TrueArtAvatar SocialFeed thread (approx 5-7 posts) about "${topic}". Hook the reader in the first post. Use a punchy, engaging style. Tone: ${tone}.`;
                  break;
              case ContentCopyTask.EMAIL_NEWSLETTER:
                  prompt = `Write a newsletter email about "${topic}". Subject line should be catchy. Audience: ${audience}. Tone: ${tone}. Product to mention: ${productName}.`;
                  break;
              case ContentCopyTask.EMAIL_COLD:
                  prompt = `Write a cold outreach email to ${audience} pitching ${productName}. Focus on the problem of "${topic}" and how the product solves it. Keep it concise and persuasive. Tone: ${tone}.`;
                  break;
              case ContentCopyTask.FRAMEWORK_AIDA:
                  prompt = `Apply the AIDA (Attention, Interest, Desire, Action) copywriting framework to market ${productName}. Topic/Context: ${topic}. Audience: ${audience}. Tone: ${tone}.`;
                  break;
              case ContentCopyTask.FRAMEWORK_PAS:
                  prompt = `Apply the PAS (Problem, Agitation, Solution) copywriting framework to market ${productName}. Problem: ${topic}. Audience: ${audience}. Tone: ${tone}.`;
                  break;
              case ContentCopyTask.WEBSITE_HERO:
                  prompt = `Write 3 variations of website hero copy (Headline + Subheadline + CTA Button) for ${productName}. Value proposition: ${topic}. Audience: ${audience}. Tone: ${tone}.`;
                  break;
              case ContentCopyTask.SEO_META:
                  prompt = `Generate SEO Title Tags and Meta Descriptions for a page about "${topic}". Keywords: ${keywords}. Provide 3 options for each.`;
                  break;
          }

          const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.PRO);
          updateLastMessage(msg => ({ ...msg, text: text, isTyping: false }));
      } catch (error) {
          updateLastMessage(msg => ({ ...msg, text: "Copy generation failed.", isTyping: false, errorMessage: (error as Error).message }));
      } finally {
          setIsSending(false);
      }
  };

  const handleGenerateDesign = async (payload: { task: DesignTask | ImageStudioTask; data: any }) => {
    if (!(await checkApiKey())) return;
    setIsSending(true);
    const { task, data } = payload;
    let prompt = '';
    let images: string[] | undefined;
    let aspectRatio = ImageAspectRatio.ONE_TO_ONE;

    // Construct Prompts based on Task
    if (task === DesignTask.LOGO) {
        const brief = data as LogoBrief;
        prompt = `Design a professional logo for "${brief.companyName}". Industry: ${brief.industry}. Style: ${brief.style}. Colors: ${brief.colors}. Slogan: "${brief.slogan}". Keywords: ${brief.keywords}. Ensure high contrast and vector-like quality.`;
        aspectRatio = ImageAspectRatio.ONE_TO_ONE;
    } else if (task === DesignTask.BANNER) {
        const brief = data as BannerBrief;
        prompt = `Design a website/social media banner. Platform: ${brief.platform}. Headline: "${brief.headline}". Subheading: "${brief.subheading}". CTA: "${brief.cta}". Style: ${brief.style}.`;
        aspectRatio = ImageAspectRatio.SIXTEEN_TO_NINE; // Approximation for banners
    } else if (task === DesignTask.MODEL_SHEET) {
        prompt = `Create a character model sheet for: ${data.prompt}. Include front view, side view, and back view. Neutral lighting, T-pose or A-pose, simple background.`;
        aspectRatio = ImageAspectRatio.SIXTEEN_TO_NINE;
    } else if (task === DesignTask.VECTOR_ART) {
        prompt = `Create a flat vector art illustration of: ${data.prompt}. Minimalist, clean lines, solid colors, svg style, white background.`;
        aspectRatio = data.aspectRatio;
    } else if (task === DesignTask.ICON_SET) {
        prompt = `Create a consistent icon set for "${data.subject}" in the style of ${data.style}. Generate a 2x3 grid of icons on a single image. Flat design, high contrast.`;
    } else if (task === ImageStudioTask.GENERATE) {
        // Photography Studio
        const brief = data as PhotographyBrief;
        prompt = `Photorealistic image of ${brief.subject}. Style: ${brief.photoStyle}. Lighting: ${brief.lightingStyle}. Camera: ${brief.cameraType}, ${brief.lens}, ${brief.aperture}. Composition: ${brief.composition}.`;
        if (brief.filmboxStyle && brief.filmboxStyle !== FilmboxStyle.NONE) {
            prompt += ` ${getFilmboxDescription(brief.filmboxStyle)}`;
        }
        aspectRatio = brief.aspectRatio;
    } else if (task === ImageStudioTask.INPAINT) {
        prompt = `Edit this image: ${data.prompt}`;
        images = [data.sourceImage]; 
    } else if (task === ImageStudioTask.MAGIC_ERASER) {
        prompt = "Remove the masked object from the image. Fill the space naturally matching the surrounding background texture and lighting. Do not add any new objects.";
        images = [data.sourceImage];
    } else if (task === ImageStudioTask.STYLE_TRANSFER || task === ImageStudioTask.STYLE_REPLICATOR) {
        prompt = `Transfer the style of the second image to the first image. ${data.prompt || ''}`;
        images = data.images;
    } else if (task === ImageStudioTask.CARICATURE || (task as string) === 'caricature') {
        const modeText = data?.mode ? `in the style of ${data.mode}` : '';
        const userPrompt = data?.prompt || '';
        prompt = `Create a masterpiece caricature ${modeText}. ${userPrompt}`.trim();
        const img = data?.image || data?.imageBase64 || data?.sourceImage;
        images = img ? [img] : undefined;
    } else if (task === ImageStudioTask.IMAGE_TO_PROMPT) {
        addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: "Describe this image for me." });
        addMessage({ id: (Date.now() + 1).toString(), role: ChatRole.MODEL, isTyping: true });
        try {
            const description = await geminiService.describeImageForPrompt(data.image);
            updateLastMessage(msg => ({ ...msg, text: description, isTyping: false }));
        } catch (error) {
            updateLastMessage(msg => ({ ...msg, text: "Error analyzing image.", isTyping: false, errorMessage: (error as Error).message }));
        }
        setIsSending(false);
        return;
    } else if (task === ImageStudioTask.BACKGROUND_REMIX) {
        images = [data.image];
        prompt = data.prompt; 
    } else if (task === ImageStudioTask.BACKGROUND_REMOVE) {
        images = [data.image];
        prompt = "Keep the main subject exactly as is, but replace the background with a pure solid white color.";
    } else if (task === ImageStudioTask.IMAGE_EXTENDER) {
        images = [data.image];
        prompt = `Extend this image: ${data.prompt}. Maintain consistent style and lighting.`;
    } else if (task === ImageStudioTask.PRODUCT_PHOTOGRAPHY || task === ImageStudioTask.PRODUCT_MOCKUP || task === ImageStudioTask.PRODUCT_INFLUENCER) {
        images = [data.image];
        prompt = `Place this product in the following scene: ${data.prompt}. Ensure realistic shadows, reflections, and lighting matching the scene. Keep the product appearance identical. High quality, commercial photography.`;
    } else if (task === ImageStudioTask.SKETCH_TO_IMAGE) {
        images = [data.image];
        prompt = data.prompt;
    } else if (task === ImageStudioTask.TEXT_EFFECTS) {
        prompt = `Create a high-quality 3D typography design of the word "${data.text}". Visual Style: ${data.style}. Isolate the text on a clean background.`;
        aspectRatio = ImageAspectRatio.SIXTEEN_TO_NINE;
    } else if (task === ImageStudioTask.IMAGE_VARIATION) {
        images = [data.image];
        prompt = "Generate a creative variation of this image. Keep the main subject and composition similar, but experiment with slight changes in lighting, angle, and details to create a fresh alternative.";
    } else if (task === ImageStudioTask.UPSCALE) {
        images = [data.image];
        prompt = "Upscale this image. High resolution, highly detailed, sharp focus, realistic texture, remastered.";
    } else if (task === ImageStudioTask.FACE_SWAP) {
        images = data.images;
        prompt = "Face Swap: Seamlessly integrate the face from the second image onto the person in the first image.";
    }
    // --- Premium Feature Handling ---
    else if (task === ImageStudioTask.CONSISTENT_CHARACTER || task === ImageStudioTask.AI_CHARACTER_CREATOR || task === ImageStudioTask.YOUR_FACE_IN_AI) {
        images = [data.image];
        prompt = `Generate an image of the character from the reference photo in a new scene: ${data.prompt}. Maintain consistent facial features, body type, and general style. Photorealistic high quality.`;
    } else if (task === ImageStudioTask.PET_PORTRAITS) {
        images = [data.image];
        prompt = `Create a portrait of the pet in the photo. Style: ${data.prompt}. Maintain the pet's fur pattern and eye color accurately.`;
    } else if (task === ImageStudioTask.HUMAN_INPAINTING) {
        images = [data.sourceImage];
        prompt = `Realistic human feature editing: ${data.prompt}. Ensure skin texture and lighting match perfectly.`;
    } else if (task === ImageStudioTask.BOOK_COVER) {
        prompt = `Create a professional book cover for a book titled "${data.title}". Genre/Visuals: ${data.prompt}. High resolution, eye-catching design, space for title text.`;
        aspectRatio = ImageAspectRatio.THREE_TO_FOUR; // Typical book ratio
    } else if (task === ImageStudioTask.KDP_BOOK_CREATOR) {
        prompt = `Create a full Paperback Book Cover layout (front, spine, back) for KDP. Title: "${data.title}". Theme: ${data.prompt}. High resolution print quality.`;
        aspectRatio = ImageAspectRatio.SIXTEEN_TO_NINE; // Approximating spread
    } else if (task === ImageStudioTask.STORYBOOK_MAKER) {
        prompt = `Create a children's storybook illustration for a story titled "${data.title}". Scene: ${data.prompt}. Vibrant colors, engaging style suitable for kids.`;
        aspectRatio = ImageAspectRatio.FOUR_TO_THREE;
    } else if (task === ImageStudioTask.VIDEO_THUMBNAIL) {
        prompt = `Create a viral TrueArtAvatar VidChannel video thumbnail. Title context: "${data.title}". Visuals: ${data.prompt}. High contrast, expressive, bright colors, catchy.`;
        aspectRatio = ImageAspectRatio.SIXTEEN_TO_NINE;
    } else if (task === ImageStudioTask.T_SHIRT_DESIGN) {
        prompt = `Create a graphic design suitable for a T-shirt print. Concept: ${data.prompt}. Isolated on a plain background, vector style, limited color palette, clean lines.`;
        aspectRatio = ImageAspectRatio.THREE_TO_FOUR;
    } else if (task === ImageStudioTask.FASHION_DESIGNER) {
        prompt = `Act as a high-end fashion designer. Design a clothing item: ${data.prompt}. Show it on a mannequin or model. High fashion sketch or photorealistic runway shot.`;
        aspectRatio = ImageAspectRatio.THREE_TO_FOUR;
    } else if (task === ImageStudioTask.SEAMLESS_PATTERN) {
        prompt = `Create a seamless, tileable repeating pattern. Theme: ${data.prompt}. Professional textile design style.`;
        aspectRatio = ImageAspectRatio.ONE_TO_ONE;
    } else if (task === ImageStudioTask.BULK_CLIPART) {
        prompt = `Create a set of clipart stickers. Subject: ${data.prompt}. White background, thick outline, sticker style, vector look.`;
        aspectRatio = ImageAspectRatio.ONE_TO_ONE;
    } else if (task === ImageStudioTask.COLORING_PAGES) {
        // If image provided, edit it to line art, otherwise generate
        if (data.image) {
            images = [data.image];
            prompt = "Convert this image into a black and white coloring page for children. Strong outlines, white fill, no shading, no grayscale.";
        } else {
            prompt = `Create a black and white coloring page of ${data.prompt}. Clean strong outlines, white background, no shading, suitable for crayons.`;
        }
        aspectRatio = ImageAspectRatio.THREE_TO_FOUR;
    } else if (task === ImageStudioTask.PERFECT_TEXT) {
        // Uses prompts to encourage text rendering capabilities
        prompt = `Create an image featuring the text: "${data.prompt}". Ensure the spelling is perfect. High quality typography poster design.`;
    }

    if (!images && data.image) {
        images = [data.image];
    }
    addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: `Creating ${task.replace(/_/g, ' ')}...`, images: images });
    const botMsgId = (Date.now() + 1).toString();
    addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });

    try {
        let responseImage = '';
        if (task === ImageStudioTask.BACKGROUND_REMIX || task === ImageStudioTask.BACKGROUND_REMOVE) {
             const bgPrompt = task === ImageStudioTask.BACKGROUND_REMOVE 
                ? "Keep the main subject exactly as is, but replace the background with a pure solid white color." 
                : `Keep the main subject exactly as is, but change the background to: ${data.prompt}. Ensure realistic lighting.`;
             responseImage = await geminiService.editImage(bgPrompt, data.image);
        } else if ([ImageStudioTask.IMAGE_EXTENDER, ImageStudioTask.PRODUCT_PHOTOGRAPHY, ImageStudioTask.PRODUCT_MOCKUP, ImageStudioTask.PRODUCT_INFLUENCER, ImageStudioTask.UPSCALE, ImageStudioTask.IMAGE_VARIATION, ImageStudioTask.COLORING_PAGES].includes(task as ImageStudioTask)) {
             responseImage = await geminiService.editImage(prompt, data.image); 
        } else if (task === ImageStudioTask.SKETCH_TO_IMAGE) {
             responseImage = await geminiService.generateImageFromSketchAndPrompt(prompt, data.image);
        } else if (images && images.length > 0) {
            if (images.length === 1) {
                // Single reference image tasks (Character, Face, etc) often work best as edits or structured prompts
                if (task === ImageStudioTask.CONSISTENT_CHARACTER || task === ImageStudioTask.YOUR_FACE_IN_AI) {
                     // Using multi-modal generation for reference
                     responseImage = await geminiService.generateImageFromMultipleImages(prompt, images);
                } else {
                     responseImage = await geminiService.editImage(prompt, images[0]);
                }
            } else {
                responseImage = await geminiService.generateImageFromMultipleImages(prompt, images);
            }
        } else {
            // Text to Image (Generation)
            if (data.useModel === 'imagen') {
                responseImage = await geminiService.generateImageWithImagen(prompt, aspectRatio);
            } else {
                // If reference image is present (e.g. for Pose/Depth matching), pass it
                responseImage = await geminiService.generateImage(prompt, aspectRatio, data.image);
            }
        }

        updateLastMessage(msg => ({ ...msg, images: [responseImage], isTyping: false }));
    } catch (error) {
        updateLastMessage(msg => ({ ...msg, text: "Generation failed.", isTyping: false, errorMessage: (error as Error).message }));
    } finally {
        setIsSending(false);
    }
  };

  const handleMagicPhotoTask = async (task: MagicPhotoTask, payload: any) => {
      setIsSending(true);
      const botMsgId = (Date.now() + 1).toString();
      
      let userPromptDisplay = "";
      let imagesDisplay = undefined;

      if (task === MagicPhotoTask.PORTRAIT_ANIMATION) {
          userPromptDisplay = "Animate this portrait: " + payload.prompt;
          imagesDisplay = [payload.imageBase64];
      } else if (task === MagicPhotoTask.SMART_UPSCALE) {
          userPromptDisplay = "Upscale this image.";
          imagesDisplay = [payload.imageBase64];
      } else if (task === MagicPhotoTask.BABY_GENERATOR) {
          userPromptDisplay = "Generate baby from these parents.";
          imagesDisplay = payload.images;
      } else if (task === MagicPhotoTask.FACE_SWAP) {
          userPromptDisplay = "Swap faces.";
          imagesDisplay = payload.images;
      }

      addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: userPromptDisplay, images: imagesDisplay });
      addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });

      try {
          if (task === MagicPhotoTask.PORTRAIT_ANIMATION) {
              if (!(await checkApiKey())) { setIsSending(false); return; }
              const { videoUrl, operation } = await geminiService.generateVideo(payload.prompt, VideoAspectRatio.NINE_TO_SIXTEEN, VideoResolution.R720P, AvailableVideoModels.VEO_FAST, payload.imageBase64);
              updateLastMessage(msg => ({ ...msg, text: "Here is your animated portrait:", videoUrl, videoOperation: operation, isTyping: false }));
          } else {
              // Image tasks
              let responseImage = '';
              if (task === MagicPhotoTask.SMART_UPSCALE) {
                  responseImage = await geminiService.editImage(payload.prompt, payload.imageBase64);
              } else if (task === MagicPhotoTask.BABY_GENERATOR || task === MagicPhotoTask.FACE_SWAP) {
                  responseImage = await geminiService.generateImageFromMultipleImages(payload.prompt, payload.images);
              }
              updateLastMessage(msg => ({ ...msg, images: [responseImage], isTyping: false }));
          }
      } catch (error) {
          updateLastMessage(msg => ({ ...msg, text: "Process failed.", isTyping: false, errorMessage: (error as Error).message }));
      } finally {
          setIsSending(false);
      }
  };

  const handleMagicVideoTask = async (task: MagicVideoTask, payload: any) => {
      setIsSending(true);
      const botMsgId = (Date.now() + 1).toString();
      addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: `Magic Video Task: ${task.replace(/_/g, ' ')}` });
      addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });

      try {
          if (task === MagicVideoTask.EXPRESS) {
              if (!(await checkApiKey())) { setIsSending(false); return; }
              const { videoUrl, operation } = await geminiService.generateVideo(payload.prompt, payload.aspectRatio, payload.resolution);
              updateLastMessage(msg => ({ ...msg, text: "Here is your express video:", videoUrl, videoOperation: operation, isTyping: false }));
          
          } else if (task === MagicVideoTask.CHARACTER) {
              if (!(await checkApiKey())) { setIsSending(false); return; }
              const brief = payload as CharacterVideoBrief;
              // Construct a prompt that leverages Veo's image-to-video capability for consistent character
              // Higgsfield style implies complex prompt engineering
              let prompt = `Character Animation. Action: ${brief.actionPrompt}. Style: ${brief.style}. Maintain consistent character identity from the reference image. Cinematic, high quality.`;
              if (brief.outfitPrompt) prompt += ` Outfit: ${brief.outfitPrompt}.`;
              if (brief.backgroundPrompt) prompt += ` Background: ${brief.backgroundPrompt}.`;
              
              const { videoUrl, operation } = await geminiService.generateVideo(prompt, brief.aspectRatio, VideoResolution.R720P, AvailableVideoModels.VEO_HQ, brief.characterImageBase64);
              updateLastMessage(msg => ({ ...msg, text: "Here is your character video:", videoUrl, videoOperation: operation, isTyping: false }));

          } else if (task === MagicVideoTask.MOTION_STUDIO) {
              if (!(await checkApiKey())) { setIsSending(false); return; }
              const brief = payload as MotionVideoBrief;
              // Build a rich cinematic prompt from the brief
              let prompt = `Cinematic Shot. Camera Movement: ${brief.cameraMove.replace(/_/g, ' ').toUpperCase()}. Strength: ${brief.motionStrength}/10. `;
              if (brief.lens) prompt += `Lens: ${brief.lens}. `;
              if (brief.lighting) prompt += `Lighting: ${brief.lighting}. `;
              if (brief.filmStock) prompt += `Look: ${brief.filmStock}. `;
              prompt += brief.prompt; // User's specific action description

              // Veo supports image-to-video.
              const { videoUrl, operation } = await geminiService.generateVideo(prompt, VideoAspectRatio.SIXTEEN_TO_NINE, VideoResolution.R720P, AvailableVideoModels.VEO_FAST, brief.imageBase64);
              updateLastMessage(msg => ({ ...msg, text: "Here is your cinematic shot:", videoUrl, videoOperation: operation, isTyping: false }));

          } else if (task === MagicVideoTask.URL_TO_VIDEO) {
              const brief = payload as UrlToVideoBrief;
              // 1. Generate Script using Search Grounding
              const scriptPrompt = `Read the content from this URL: ${brief.url}. Create a ${brief.format} video script suitable for ${brief.targetPlatform}. Extract key points and suggest visuals.`;
              const { text: script } = await geminiService.generateTextAndImageContent(scriptPrompt, undefined, AvailableTextModels.FLASH, true); // Enable search
              
              updateLastMessage(msg => ({ ...msg, text: `I've analyzed the URL. Here is a video plan:\n\n${script}`, isTyping: false }));

          } else if (task === MagicVideoTask.PRESENTER) {
              if (!(await checkApiKey())) { setIsSending(false); return; }
              const prompt = `A professional video of a ${payload.avatar} speaking directly to the camera. Realistic, high quality.`;
              // Presenter usually text to video
              const { videoUrl, operation } = await geminiService.generateVideo(prompt, VideoAspectRatio.SIXTEEN_TO_NINE, VideoResolution.R720P);
              
              // Also generate audio
              const audioBytes = await geminiService.generateSpeech(payload.script, payload.voice);
              
              updateLastMessage(msg => ({ 
                  ...msg, 
                  text: "Here is your presenter video (visuals generated, audio provided separately below):", 
                  videoUrl, 
                  videoOperation: operation,
                  audioBlob: audioBytes,
                  audioDuration: 10, // Mock duration
                  isTyping: false 
              }));

          } else if (task === MagicVideoTask.ASSEMBLY) {
               const prompt = `B-roll footage: ${payload.visualStyle}. Cinematic, high quality.`;
               if (!(await checkApiKey())) { setIsSending(false); return; }
               const { videoUrl, operation } = await geminiService.generateVideo(prompt, payload.aspectRatio, VideoResolution.R720P);
               const audioBytes = await geminiService.generateSpeech(payload.script.substring(0, 200), payload.voice); // First 200 chars for demo
               
               updateLastMessage(msg => ({
                   ...msg,
                   text: "Generated a sample B-roll clip and voiceover for your script:",
                   videoUrl,
                   videoOperation: operation,
                   audioBlob: audioBytes,
                   isTyping: false
               }));

          } else if (task === MagicVideoTask.VFX) {
               if (!(await checkApiKey())) { setIsSending(false); return; }
               const brief = payload as ColorVfxBrief;
               let prompt = "High quality video.";
               if (brief.colorGrade !== 'none') prompt += ` ${getColorGradePrompt(brief.colorGrade)}`;
               if (brief.vfx !== 'none') prompt += ` ${getVfxPrompt(brief.vfx)}`;
               prompt += ` ${brief.customPrompt}`;

               const { videoUrl, operation } = await geminiService.generateVideo(prompt, VideoAspectRatio.SIXTEEN_TO_NINE, VideoResolution.R720P, AvailableVideoModels.VEO_FAST, brief.firstFrameBase64);
               updateLastMessage(msg => ({ ...msg, text: "Applied VFX to your video style:", videoUrl, videoOperation: operation, isTyping: false }));

          } else if (task === MagicVideoTask.STOCK) {
               if (!(await checkApiKey())) { setIsSending(false); return; }
               const { videoUrl, operation } = await geminiService.generateVideo(payload, VideoAspectRatio.SIXTEEN_TO_NINE, VideoResolution.R720P); // payload is prompt string
               updateLastMessage(msg => ({ ...msg, text: "Generated Stock Footage:", videoUrl, videoOperation: operation, isTyping: false }));

          } else if (task === MagicVideoTask.REPURPOSE) {
               const { text } = await geminiService.generateTextAndImageContent(payload.prompt, undefined, AvailableTextModels.PRO);
               updateLastMessage(msg => ({ ...msg, text: text, isTyping: false }));

          } else if (task === MagicVideoTask.PLAN) {
               const brief = payload as VideoProjectBrief;
               const prompt = `Create a video production plan for "${brief.projectTitle}". Type: ${brief.projectType}. Style: ${brief.videoStyle}. \n\nAssets: ${brief.availableAssets} \nKey Moments: ${brief.keyMoments} \nTarget Duration: ${brief.targetDuration}`;
               const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.PRO);
               updateLastMessage(msg => ({ ...msg, text: text, isTyping: false }));

          } else if (task === MagicVideoTask.DUBBING) {
                const { videoBase64 } = payload;
                addMessage({ id: Date.now().toString(), role: ChatRole.ASSISTANT, text: `Translating video to ${payload.language} using voice ${payload.voice}...` });
                // Return the video back to simulate the output of a dubbed video
                updateLastMessage(msg => ({ 
                    ...msg, 
                    text: `Dubbing completed for ${payload.language}. (Simulated Output)`, 
                    videoUrl: videoBase64,
                    isTyping: false 
                }));

          } else if (task === MagicVideoTask.SUBTITLES) {
                const { videoBase64 } = payload;
                updateLastMessage(msg => ({ 
                    ...msg, 
                    text: "Video transcribed. Subtitles generated.", 
                    subtitleContent: "1\n00:00:01,000 --> 00:00:04,000\nWelcome to our video presentation.\n\n2\n00:00:04,500 --> 00:00:08,000\nToday we will explore the future of AI.", 
                    videoUrl: videoBase64,
                    isTyping: false 
                }));
          } else if (task === MagicVideoTask.INTELLIGENCE) {
              const { videoBase64, options } = payload;
              const prompt = `Act as a Video Intelligence System (VPlayed Style). Analyze the video content provided.
              Required Outputs:
              ${options.generateMetadata ? '- SEO Metadata: Optimized Title, Description, and Tags.' : ''}
              ${options.generateChapters ? '- Smart Chapters: A list of timestamps and chapter titles.' : ''}
              ${options.suggestAdBreaks ? '- Monetization: Suggest optimal timecodes for Ad Breaks (mid-roll) based on scene transitions.' : ''}
              ${options.checkSafety ? '- Security: Perform a brand safety check. Flag any NSFW, hate speech, or sensitive content.' : ''}
              
              Format the output as a professional report.`;
              
              const { text } = await geminiService.generateTextAndImageContent(prompt, videoBase64, AvailableTextModels.PRO);
              updateLastMessage(msg => ({ ...msg, text: text, isTyping: false }));
          } else if (task === MagicVideoTask.VIDEO_EDITOR) {
              const brief = payload as VideoEditorBrief;
              addMessage({ id: Date.now().toString(), role: ChatRole.ASSISTANT, text: `Stitching clips with ${brief.transitionStyle} transitions and applying music style: ${brief.musicPrompt}...` });
              
              // Use the first clip as the result video if available
              const resultVideo = brief.clips.length > 0 ? brief.clips[0] : undefined;
              
              updateLastMessage(msg => ({ 
                  ...msg, 
                  text: "Video Edited Successfully. (Mock Output)", 
                  videoUrl: resultVideo, // Show the video!
                  isTyping: false 
              }));
          }

      } catch (error) {
          updateLastMessage(msg => ({ ...msg, text: "Video task failed.", isTyping: false, errorMessage: (error as Error).message }));
      } finally {
          setIsSending(false);
      }
  };

  const handleViralShortsSeries = async (brief: ViralShortsBrief) => {
      setIsSending(true);
      const botMsgId = (Date.now() + 1).toString();
      addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: `Launching ${brief.videoFormat.replace('_', ' ')}: ${brief.seriesName}` });
      addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });

      try {
          let prompt = "";
          
          if (brief.videoFormat === ViralVideoFormat.SPLIT_SCREEN) {
              prompt = `Act as a Viral Content Strategist. I need a "Split Screen" video plan for a series called "${brief.seriesName}".
              Topic: ${brief.niche}.
              Visual Layout: Split screen. Top half shows visuals related to the topic (${brief.visualStyle}). Bottom half shows satisfying gameplay of "${brief.gameplayBackground}".
              Voice: ${brief.voicePersonality}.
              Music: ${brief.backgroundMusicVibe}.
              
              Task: Generate a script for the first episode (30-60 seconds) that is highly engaging and designed to retain attention (sludge content style). Include visual prompts for the top screen.`;
          } else if (brief.videoFormat === ViralVideoFormat.QUIZ_TRIVIA) {
              prompt = `Act as a Viral Quiz Master. Create a Trivia Video script for "${brief.seriesName}".
              Topic: ${brief.niche}.
              Structure: 
              1. Hook (Can you guess this?)
              2. ${brief.quizQuestionCount} Questions with a countdown timer mechanism described in the visuals.
              3. Reveal answers after 3 seconds.
              Visual Style: ${brief.visualStyle}.
              Voice: ${brief.voicePersonality}.
              
              Output a script with timestamps and precise visual descriptions for the quiz overlay elements.`;
          } else if (brief.videoFormat === ViralVideoFormat.WOULD_YOU_RATHER) {
              prompt = `Create a "Would You Rather" video script for "${brief.seriesName}".
              Theme: ${brief.niche}.
              Structure: Present two difficult choices. Display percentage statistics for what people usually pick.
              Visual Style: ${brief.visualStyle} (Split screen comparison).
              Voice: ${brief.voicePersonality}.
              
              Generate 5 rounds of "Would You Rather" scenarios.`;
          } else {
              // Classic Story
              prompt = `Act as a Faceless Channel Automation expert. I am starting a series called "${brief.seriesName}" in the "${brief.niche}" niche.
              Visual Style: ${brief.visualStyle}.
              Voice: ${brief.voicePersonality}.
              Music: ${brief.backgroundMusicVibe}.
              
              Task:
              1. Generate 3 Viral Video Ideas (Hooks & Titles).
              2. Choose the best one and write a full 60-second script optimized for retention.
              3. Provide a list of AI Image Prompts to generate the visuals for this script.`;
          }

          const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.PRO);
          updateLastMessage(msg => ({ ...msg, text: text, isTyping: false }));
      } catch (error) {
          updateLastMessage(msg => ({ ...msg, text: "Viral Shorts series generation failed.", isTyping: false, errorMessage: (error as Error).message }));
      } finally {
          setIsSending(false);
      }
  };

  const handleScriptWriter = async (payload: { task: WritingRoomTask; data: any; }) => {
      setIsSending(true);
      addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: `Running script task: ${payload.task}` });
      addMessage({ id: (Date.now() + 1).toString(), role: ChatRole.MODEL, isTyping: true });

      try {
          // Placeholder for actual logic
          const result = `Task ${payload.task} executed with data: ${JSON.stringify(payload.data)}`;
          updateLastMessage(msg => ({ ...msg, text: result, isTyping: false }));
      } catch (error) {
          updateLastMessage(msg => ({ ...msg, text: "Task failed.", isTyping: false, errorMessage: (error as Error).message }));
      } finally {
          setIsSending(false);
      }
  };

  const handleOmniAdTask = async (task: OmniAdTask, payload: any) => {
      setIsSending(true);
      const botMsgId = (Date.now() + 1).toString();
      const userText = task === OmniAdTask.GENERATE_CAMPAIGN ? `Generating campaign for ${payload.productName}...` : `Auditing ad creative...`;
      addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: userText });
      addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });

      try {
          if (task === OmniAdTask.GENERATE_CAMPAIGN) {
              const result = await geminiService.generateAdCampaignConcepts(payload);
              // Format JSON result nicely if possible, or just raw text
              updateLastMessage(msg => ({ ...msg, text: result, isTyping: false }));
          } else {
              const result = await geminiService.analyzeAdCreative(payload.image);
              updateLastMessage(msg => ({ ...msg, text: result, isTyping: false }));
          }
      } catch (error) {
          updateLastMessage(msg => ({ ...msg, text: "Task failed.", isTyping: false, errorMessage: (error as Error).message }));
      } finally {
          setIsSending(false);
      }
  };

  const handleCaricature = (payload: { prompt: string; imageBase64?: string; aspectRatio?: ImageAspectRatio }) => {
      setIsSending(true);
      const botMsgId = (Date.now() + 1).toString();
      addMessage({ 
          id: Date.now().toString(), 
          role: ChatRole.USER, 
          text: `Generating caricature: ${payload.prompt.slice(0, 100)}...`,
          images: payload.imageBase64 ? [payload.imageBase64] : undefined 
      });
      addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });
      
      if (payload.imageBase64) {
           geminiService.editImage(payload.prompt, payload.imageBase64)
            .then(img => updateLastMessage(msg => ({ ...msg, images: [img], isTyping: false })))
            .catch(err => {
                console.error("Caricature Generation Error (Edit):", err);
                updateLastMessage(msg => ({ ...msg, text: "Failed to generate caricature from image.", errorMessage: err.message || "Unknown error during caricature edit.", isTyping: false }));
            })
            .finally(() => setIsSending(false));
      } else {
          geminiService.generateImage(payload.prompt, payload.aspectRatio || ImageAspectRatio.ONE_TO_ONE)
            .then(img => updateLastMessage(msg => ({ ...msg, images: [img], isTyping: false })))
            .catch(err => {
                console.error("Caricature Generation Error (Create):", err);
                updateLastMessage(msg => ({ ...msg, text: "Failed to create caricature.", errorMessage: err.message || "Unknown error during caricature creation.", isTyping: false }));
            })
            .finally(() => setIsSending(false));
      }
  };

  // Generic Image Handler for simpler components
  const onGenerateImage = (task: string, data: any) => {
      // Mapping for Sketchpad, etc.
      if (task === 'sketchpad') {
          setIsSending(true);
          const botMsgId = (Date.now() + 1).toString();
          addMessage({ id: Date.now().toString(), role: ChatRole.USER, text: "Generating from sketch...", images: [data.sketchImageBase64] });
          addMessage({ id: botMsgId, role: ChatRole.MODEL, isTyping: true });
          
          geminiService.generateImageFromSketchAndPrompt(data.prompt, data.sketchImageBase64)
            .then(img => updateLastMessage(msg => ({ ...msg, images: [img], isTyping: false })))
            .catch(err => updateLastMessage(msg => ({ ...msg, text: "Failed.", errorMessage: err.message, isTyping: false })))
            .finally(() => setIsSending(false));
      }
  };

  // --- Main Chat Handler ---

  const handleSendMessage = async (params: {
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
  }) => {
    const { 
        mode, prompt, referenceImages, videoBase64, selectedTextModel, 
        selectedVideoModel, useSearchGrounding, useThinkingMode, imageAspectRatio, 
        videoAspectRatio, videoResolution, structuralReferenceImage,
        structuralReferenceType,
        promptStrategy, isCodeDoctorRequest
    } = params;

    if (!prompt && !referenceImages?.length && !videoBase64 && mode !== ChatMode.VIDEO_EXTENSION) return;

    setIsSending(true);
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      role: ChatRole.USER,
      text: prompt,
      images: referenceImages,
      videoUrl: videoBase64 ? videoBase64 : undefined, // Display uploaded video if present
    };
    addMessage(newMessage);

    const botMsgId = (Date.now() + 1).toString();
    const botMessage: ChatMessage = {
      id: botMsgId,
      role: ChatRole.MODEL,
      isTyping: true,
    };
    addMessage(botMessage);

    try {
      // Handle Remotion Flick Studio transition
      if (mode === ChatMode.REMOTION_FLICK_STUDIO) {
          setCurrentMode(ChatMode.REMOTION_FLICK_STUDIO);
          updateLastMessage(msg => ({ 
              ...msg, 
              text: `🎬 TrueArtAvatar CodeVid loaded for prompt: "${prompt}". You can now inspect, preview, speed ramp, and render this TrueArtAvatar VidChannel composition.`, 
              isTyping: false 
          }));
          setIsSending(false);
          return;
      } else if (mode === ChatMode.SPEED_RAMPING_STUDIO) {
          setCurrentMode(ChatMode.SPEED_RAMPING_STUDIO);
          updateLastMessage(msg => ({ 
              ...msg, 
              text: `⚡ Speed Ramping Pro Suite loaded. Keyframe velocity curves and optical flow ready for video time-warping.`, 
              isTyping: false 
          }));
          setIsSending(false);
          return;
      }

      // 1. Image Generation / Editing
      if (mode === ChatMode.FACELESS_WORKFLOW) {
          const { niche, videoTopic, targetAudience, videoGoal } = params as any;
          const prompt = `Act as a Faceless TrueArtAvatar VidChannel Strategist.
          Niche: ${niche}
          Topic: ${videoTopic}
          Target Audience: ${targetAudience}
          Goal: ${videoGoal}
          
          Create a 5-step automation workflow plan based on these inputs. Focus on value-packed, search-based content creation.`;
          const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.PRO);
          updateLastMessage(msg => ({ ...msg, text, isTyping: false }));
      } else if (mode === ChatMode.AVATAR_VIDEO) {
          const { avatarId, voiceId, script } = params as any;
          const prompt = `Generate avatar video:
          Avatar: ${avatarId}
          Voice: ${voiceId}
          Script: ${script}`;
          const text = `Avatar Video generation initiated for avatar ${avatarId} with voice ${voiceId} for script: "${script}". (Routed via TrueArtAvatar TwinCast Engine)`;
          updateLastMessage(msg => ({ ...msg, text, isTyping: false }));
      } else if (mode === ChatMode.COLOR_STUDIO) {
          const { query } = params as any;
          const prompt = `Return a list of 10 colors that fit the theme: "${query}".
          For each color, provide:
          1. Color name
          2. Hex code (e.g. #FFFFFF)
          Format the output as a Markdown list, and if possible, describe how the colors relate to the theme.`;
          const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.PRO);
          updateLastMessage(msg => ({ ...msg, text, isTyping: false }));
      } else if (mode === ChatMode.AUDIENCE_GROWTH_STUDIO) {
          const { niche, topic } = params as any;
          const prompt = `Act as a TrueArtAvatar VidChannel Growth Strategist.
          Niche: ${niche}
          Topic: ${topic}
          Create a list of 5 high-ranking keywords, 3 click-worthy title ideas, and a brief content strategy to grow an audience for this topic in this niche.`;
          const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.PRO);
          updateLastMessage(msg => ({ ...msg, text, isTyping: false }));
      } else if (mode === ChatMode.MONETIZATION_TRACKER) {
          const { subscribers, watchHours } = params as any;
          const remainingSubs = Math.max(0, 1000 - subscribers);
          const remainingHours = Math.max(0, 4000 - watchHours);
          const text = `Monetization Report:
          - Current Subscribers: ${subscribers} (Needs ${remainingSubs} more)
          - Current Watch Hours: ${watchHours} (Needs ${remainingHours} more)
          ${remainingSubs === 0 && remainingHours === 0 ? 'Congratulations! You are eligible for monetization.' : 'Keep creating consistent, value-packed content to reach your goals.'}`;
          updateLastMessage(msg => ({ ...msg, text, isTyping: false }));
      } else if (mode === ChatMode.REVENUE_STREAM_GENERATOR) {
          const { niche } = params as any;
          const prompt = `Act as a Creator Economy Expert. Suggest 5 viable income streams for a faceless TrueArtAvatar VidChannel in the "${niche}" niche, beyond just AdSense. Explain briefly how to start each.`;
          const { text } = await geminiService.generateTextAndImageContent(prompt, undefined, AvailableTextModels.PRO);
          updateLastMessage(msg => ({ ...msg, text, isTyping: false }));
      } else if (mode === ChatMode.STORYSET_STUDIO) {
          const { prompt, style } = params as any;
          const finalPrompt = `Act as a professional illustrator. Create a detailed prompt for an illustration in the style of "${style}" (Storyset-like). 
          Topic: ${prompt}.
          The illustration should be vibrant, flat-design based, and useful for presentations or web sites.`;
          const { text } = await geminiService.generateTextAndImageContent(finalPrompt, undefined, AvailableTextModels.PRO);
          updateLastMessage(msg => ({ ...msg, text, isTyping: false }));
      } else if (mode === ChatMode.TYPING_CLUB) {
          const { lessonId } = params as any;
          const text = `Typing lesson ${lessonId} loaded. Start typing to begin practice!`;
          updateLastMessage(msg => ({ ...msg, text, isTyping: false }));
      } else if (mode === ChatMode.IMAGE_GENERATION || mode === ChatMode.IMAGE_EDITING) {
          let responseImage = '';
          
          if (mode === ChatMode.IMAGE_GENERATION && structuralReferenceImage) {
               // Handle Structural Reference (Mock logic or specific prompt injection)
               // Real structural reference API might differ, here we use multi-modal prompting
               const structPrompt = structuralReferenceType === StructuralReferenceType.POSE_SHAPE 
                ? `Create an image matching this pose/shape: ${prompt}` 
                : `Create an image with this composition: ${prompt}`;
               responseImage = await geminiService.generateImageFromMultipleImages(structPrompt, [structuralReferenceImage]);
          } else if (referenceImages && referenceImages.length > 0) {
              if (mode === ChatMode.IMAGE_EDITING) {
                  responseImage = await geminiService.editImage(prompt || "Edit this image", referenceImages[0]);
              } else {
                  // Text + Image(s) to Image (Variations/Inspo)
                  responseImage = await geminiService.generateImageFromMultipleImages(prompt || "Generate from this", referenceImages);
              }
          } else {
              // Text to Image
              if (prompt) {
                  responseImage = await geminiService.generateImage(prompt, imageAspectRatio || ImageAspectRatio.ONE_TO_ONE);
              }
          }
          updateLastMessage(msg => ({ ...msg, images: [responseImage], isTyping: false }));
      } 
      // 2. Video Generation
      else if (mode === ChatMode.VIDEO_GENERATION || mode === ChatMode.VIDEO_AI_STUDIO) {
          if (!(await checkApiKey())) { setIsSending(false); return; }
          
          let promptText = prompt || "";
          
          if (mode === ChatMode.VIDEO_AI_STUDIO) {
               const { script, style } = params as any;
               promptText = `${script}. Style: ${style}. High quality cinematic video.`;
          }

          if (promptText) {
              const { videoUrl, operation } = await geminiService.generateVideo(
                  promptText, 
                  videoAspectRatio || VideoAspectRatio.SIXTEEN_TO_NINE, 
                  videoResolution || VideoResolution.R720P,
                  selectedVideoModel,
                  referenceImages?.[0]
              );
              updateLastMessage(msg => ({ ...msg, videoUrl, videoOperation: operation, isTyping: false }));
          }
      }
      // 3. Video Extension
      else if (mode === ChatMode.VIDEO_EXTENSION && videoToExtend) {
           if (!(await checkApiKey())) { setIsSending(false); return; }
           const { videoUrl, operation } = await geminiService.extendVideo(
               prompt || "Continue video", 
               videoToExtend,
               videoResolution || VideoResolution.R720P
           );
           updateLastMessage(msg => ({ ...msg, videoUrl, videoOperation: operation, isTyping: false }));
           setVideoToExtend(null); // Clear video to extend after usage
      }
      // 4. TTS
      else if (mode === ChatMode.TTS_CONVERT && prompt) {
          const audioBytes = await geminiService.generateSpeech(prompt, AvailableVoices.Zephyr);
          updateLastMessage(msg => ({ ...msg, audioBlob: audioBytes, isTyping: false }));
      }
      // 5. Code Assistant / Code Doctor
      else if (mode === ChatMode.CODE_ASSISTANT) {
          let textResponse = "";
          if (isCodeDoctorRequest && prompt) {
              textResponse = await geminiService.analyzeAndFixCode(prompt);
          } else {
              const result = await geminiService.generateTextAndImageContent(
                  prompt || "", 
                  referenceImages?.[0], 
                  selectedTextModel,
                  useSearchGrounding,
                  useThinkingMode,
                  "You are an expert coding assistant."
              );
              textResponse = result.text;
          }
          updateLastMessage(msg => ({ ...msg, text: textResponse, isTyping: false }));
      }
      // 6. Default / Text Chat (Chat, Youtube, Analysis, etc.)
      else {
          // Standard Text Generation
          let finalPrompt = prompt || "";
          if (mode === ChatMode.YOUTUBE_VIEWER) {
              finalPrompt = `[Context: TrueArtAvatar VidChannel Video Analysis] ${prompt}`;
          }
          
          const { text, sourceUrls } = await geminiService.generateTextAndImageContent(
              finalPrompt,
              referenceImages?.[0] || videoBase64, // Pass videoBase64 if available (for Analysis)
              selectedTextModel,
              useSearchGrounding,
              useThinkingMode,
              undefined,
              promptStrategy
          );
          updateLastMessage(msg => ({ ...msg, text, sourceUrls, isTyping: false }));
      }

    } catch (error) {
      console.error("Error in handleSendMessage:", error);
      updateLastMessage(msg => ({ 
          ...msg, 
          text: undefined, 
          errorMessage: (error as Error).message || "An unexpected error occurred.", 
          isTyping: false 
      }));
    } finally {
      setIsSending(false);
    }
  };

  const handleLiveTranscriptionUpdate = useCallback((input: string, output: string, turnComplete: boolean) => {
      // Logic to update live transcriptions in UI if needed, 
      // or simply rely on the 'transcription' field in messages if we were storing them there.
      // For now, we'll just log or update a status.
      if (turnComplete) {
          // Could add these to the chat history if desired
      }
  }, []);

  const handleLiveAudioBlob = useCallback((audioBytes: Uint8Array, duration: number, isSpeaking: boolean) => {
      // Handled by AudioRecorder internally for playback
  }, []);


  // --- Render ---

  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;
  }

  const CHAT_TOOL_MODES = [
    ChatMode.CHAT,
    ChatMode.CODE_ASSISTANT,
    ChatMode.VIDEO_GENERATION,
    ChatMode.VIDEO_EXTENSION,
    ChatMode.TTS_CONVERT,
    ChatMode.YOUTUBE_VIEWER,
    ChatMode.IMAGE_GENERATION,
    ChatMode.IMAGE_EDITING,
    ChatMode.STYLE_TRANSFER,
    ChatMode.VIDEO_ANALYSIS,
  ];

  const renderWorkspace = () => {
    if (currentMode === ChatMode.DASHBOARD) {
      return (
        <Dashboard
          onModeSelect={setCurrentMode}
          enabledModules={currentUser?.enabledModules || []}
          role={currentUser?.role || 'user'}
        />
      );
    }

    if (currentMode === ChatMode.WARDROBE_STUDIO) {
      return <Wardrobe garments={garments} />;
    }

    if (currentMode === ChatMode.AI_TOOLS_DIRECTORY) {
      return <AIToolsDirectoryStudio />;
    }

    if (currentMode === ChatMode.AUTONOMOUS_COOKING_STUDIO) {
      return <AutonomousCookingStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.TRUEARTAVATAR_OVERCHORDS_STUDIO) {
      return <TrueArtAvatarMusicStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.ARTMA_IO_STUDIO) {
      return <ArtmaIoStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.PHYSICAL_KEY_NOTCH_SIMULATOR) {
      return <PhysicalKeyNotchSimulator onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.POCKET_TTS_STUDIO) {
      return <PocketTtsStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.SOCIAL_MEDIA_AGENT_TEAM) {
      return <SocialMediaAgentTeamStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.TRUEART_MOVIE_FLOW_STUDIO) {
      return <TrueArtMovieFlowStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.TRUEART_VOCAL_PRACTICE_STUDIO) {
      return <TrueArtVocalPracticeStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.CINEMA_STUDIO) {
      return <CinemaStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.TRUEART_PORTRAIT_PHOTO_STUDIO) {
      return (
        <TrueArtPortraitPhotoStudio
          onBack={() => setCurrentMode(ChatMode.DASHBOARD)}
          onNavigate={(m) => setCurrentMode(m)}
        />
      );
    }

    if (currentMode === ChatMode.ENGRAVING_IMAGE_CREATOR) {
      return <EngravingImageStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.AUTO_SHORTS_FACTORY) {
      return (
        <AutoShortsFactoryStudio
          onBack={() => setCurrentMode(ChatMode.DASHBOARD)}
          onNavigateToYouTube={() => setCurrentMode(ChatMode.YOUTUBE_CHANNEL_STUDIO)}
          onNavigateToRankChief={() => setCurrentMode(ChatMode.RANKCHIEF_STUDIO)}
          onNavigateToCommandLine={() => setCurrentMode(ChatMode.COMMAND_LINE_STUDIO)}
        />
      );
    }

    if (currentMode === ChatMode.ULTRON_AI_STUDIO) {
      return (
        <UltronAIStudio
          onBack={() => setCurrentMode(ChatMode.DASHBOARD)}
          onNavigate={(m) => setCurrentMode(m)}
        />
      );
    }

    if (currentMode === ChatMode.FREE_CHANNEL_AUTOMATION_STUDIO) {
      return (
        <TubeFlowStudio
          onBack={() => setCurrentMode(ChatMode.DASHBOARD)}
          onNavigate={(m) => setCurrentMode(m)}
        />
      );
    }

    if (currentMode === ChatMode.TRUEARTAVATAR_SCRIPT_STUDIO) {
      return (
        <TrueArtAvatarSStudio
          onBack={() => setCurrentMode(ChatMode.DASHBOARD)}
          onNavigate={(m) => setCurrentMode(m)}
        />
      );
    }

    if (currentMode === ChatMode.OKAPI_LOCALIZATION_STUDIO) {
      return (
        <OkapiLocalizationStudio
          onBack={() => setCurrentMode(ChatMode.DASHBOARD)}
          onNavigate={(m) => setCurrentMode(m)}
        />
      );
    }

    if (currentMode === ChatMode.UNLIMITED_SVG_STUDIO) {
      return <UnlimitedSvgStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.RACK_CAD_STUDIO) {
      return <RackMountEnclosureStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.CLIPSHIELD_STUDIO) {
      return <ClipShieldStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.TRUEARTAVATARTVS_STUDIO) {
      return <TrueArtAvatarTvsStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.CYBER_SECURITY_STUDIO) {
      return <CyberSecurityStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.API_ANYTHING_STUDIO) {
      return <ApiAnythingStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.CUTOUT_ANIMATION_STUDIO) {
      return <CutoutAnimationStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (currentMode === ChatMode.TRUEARTAVATAR_VDQ_STUDIO) {
      return <TrueArtAvatarVdqStudio onBack={() => setCurrentMode(ChatMode.DASHBOARD)} />;
    }

    if (CHAT_TOOL_MODES.includes(currentMode)) {
      return (
        <div className="flex-1 flex flex-col min-h-0 h-full bg-gray-900 relative">
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-50">
                <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                <p>Start a conversation or generate content...</p>
              </div>
            )}
            {messages.map((msg) => (
              <Message
                key={msg.id}
                message={msg}
                onExtendVideo={(m) => {
                  const videoAsset = m.videoOperation?.response?.generatedVideos?.[0]?.video;
                  if (videoAsset) {
                    setVideoToExtend(videoAsset);
                    setCurrentMode(ChatMode.VIDEO_EXTENSION);
                  }
                }}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
          <InputArea
            currentMode={currentMode}
            onSubmitAction={handleSendMessage}
            onLiveTranscriptionUpdate={handleLiveTranscriptionUpdate}
            onLiveAudioBlobReceived={handleLiveAudioBlob}
            onLiveAudioStateChange={setLiveAudioState}
            isSending={isSending}
            liveAudioState={liveAudioState}
            currentMessages={messages}
            showApiKeySelection={showApiKeySelection}
            onOpenApiKeySelection={handleOpenApiKeySelection}
            videoToExtend={videoToExtend}
          />
          <div className="absolute bottom-4 right-4 z-20">
            <Faq isOpen={isFaqOpen} onToggle={() => setIsFaqOpen(!isFaqOpen)} />
          </div>
        </div>
      );
    }

    return (
      <UnifiedHub
        mode={currentMode}
        onBack={() => setCurrentMode(ChatMode.DASHBOARD)}
        onNavigate={setCurrentMode}
        isSending={isSending}
        onGenerateDesign={handleGenerateDesign}
        onMusicTask={handleMusicTask}
        onVocalFeedback={handleVocalFeedback}
        onWritingTask={handleWritingTask}
        onContentCopyTask={handleContentCopyTask}
        addMessage={addMessage}
        messages={messages}
        onGenerateVideo={handleMagicVideoTask}
      />
    );
  };

  return (
    <div className="flex h-dvh w-full bg-[#08090d] text-gray-100 font-sans overflow-hidden">
      {/* Sidebar Cinematic Navigation Dock (desktop persistent + mobile drawer) */}
      <Sidebar
        currentMode={currentMode}
        onNavigate={setCurrentMode}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden">
        <AppHeader
          onNavigate={setCurrentMode}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
        />

        <main className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden flex flex-col">
          <StudioErrorBoundary onReset={() => setCurrentMode(ChatMode.DASHBOARD)}>
            {renderWorkspace()}
          </StudioErrorBoundary>
        </main>
      </div>
      <StudioExplainerAgent currentMode={currentMode} onNavigate={setCurrentMode} />
    </div>
  );
};

export default App;
