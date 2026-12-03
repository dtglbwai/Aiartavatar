import React, { useState, useEffect } from 'react';
import { ChatMode } from '../types';
import {
  Video,
  Radio,
  Film,
  Zap,
  Sparkles,
  Box,
  Camera,
  Tv,
  Flame,
  Music,
  Headphones,
  Mic,
  Palette,
  Brush,
  Layers,
  Wand2,
  Image,
  Target,
  TrendingUp,
  Megaphone,
  Terminal,
  Code,
  Cpu,
  Bot,
  Smartphone,
  Gamepad2,
  PlaySquare,
  FileText,
  Database,
  Search,
  Grid,
  Gauge,
  Cuboid,
  Mic2,
  Sliders,
  Cloud,
  Compass,
  Clapperboard,
  Workflow,
  Sun,
  Monitor,
  Calendar,
  MessageSquare,
  Globe,
  ChefHat
} from 'lucide-react';
import MediaOpsStudio from './MediaOpsStudio';
import VocalRemoverStudio from './VocalRemoverStudio';
import ImageHubStudio from './ImageHubStudio';
import AdHubStudio from './AdHubStudio';
import CommandLineStudio from './CommandLineStudio';
import YouTubeChannelStudio from './YouTubeChannelStudio';
import { LumiSpaceStudio } from './LumiSpaceStudio';
import MusicComposer from './MusicComposer';
import DesignStudio from './CreatorView';
import TrueArtAvatarFPVStudio from './TrueArtAvatarFPVStudio';
import CinemaStudio from './CinemaStudio';
import OpenScreenStudio from './OpenScreenStudio';
import AutonomousViralFactory from './AutonomousViralFactory';
import AutonomousCookingStudio from './AutonomousCookingStudio';

// Unified Studio Imports
import WritingRoom from './ScriptWriter';
import ContentCopyStudio from './ContentCopyStudio';
import AdCreativeStudio from './AdCreativeStudio';
import SocialGrowthStudio from './SocialGrowthStudio';
import { SoraStudio, VeoStudio, KlingStudio } from './CinematicEngineStudios';
import { StoryflowStudio, LtxStudio, HigsfieldStudio } from './PreProductionStudios';
import { AutodeskFlowStudio, SwitchXStudio } from './VFXStudios';
import { PipelineHubStudio, VirtualProductionStudio, ProductionTrackerStudio } from './CinemaStudioSuite';
import AutoDrawStudio from './AutoDrawStudio';
import TrueArtAvatar from './TrueArtAvatar';
import FacelessWorkflow from './FacelessWorkflow';
import AvatarVideoStudio from './AvatarVideoStudio';
import ColorStudio from './ColorStudio';
import AudienceGrowthStudio from './AudienceGrowthStudio';
import MonetizationTracker from './MonetizationTracker';
import RevenueStreamGenerator from './RevenueStreamGenerator';
import StorysetStudio from './StorysetStudio';
import TypingClubStudio from './TypingClubStudio';
import TtsStudio from './TtsStudio';
import VideoAiStudio from './VideoAiStudio';
import MusicStudio from './MusicStudio';
import RotatoStudio from './RotatoStudio';
import VidnozStudio from './VidnozStudio';
import HookVaultStudio from './HookVaultStudio';
import ApparelAgent from './ApparelAgent';
import PosterAgent from './PosterAgent';
import VideoAgent from './VideoAgent';
import KaraokeStudio from './KaraokeStudio';
import DeepBrainStudio from './DeepBrainStudio';
import HardwareRegistryStudio from './HardwareRegistryStudio';
import FormatConverterStudio from './FormatConverterStudio';
import BackupStudio from './BackupStudio';
import PromptLibraryStudio from './PromptLibraryStudio';
import AdGeneratorStudio from './AdGeneratorStudio';
import TripoAiStudio from './TripoAiStudio';
import VideoSoftDevStudio from './VideoSoftDevStudio';
import GeniallyStudio from './GeniallyStudio';
import VideoCreationHub from './VideoCreationHub';
import OnlineEarningHub from './OnlineEarningHub';
import SuperSimpleStudio from './SuperSimpleStudio';
import TensetStudio from './TensetStudio';
import SuperVideoHub from './SuperVideoHub';
import RoxyMixerStudio from './RoxyMixerStudio';
import MemeStudio from './MemeStudio';
import MinimaxStudio from './MinimaxStudio';
import HailouStudio from './HailouStudio';
import LumaStudio from './LumaStudio';
import UdioStudio from './UdioStudio';
import EyeMatchStudio from './EyeMatchStudio';
import FaceMatchStudio from './FaceMatchStudio';
import HeyGenStudio from './HeyGenStudio';
import SynthesiaStudio from './SynthesiaStudio';
import Wan2GPStudio from './Wan2GPStudio';
import ReveAdsStudio from './ReveAdsStudio';
import FreeVideoEditorHubStudio from './FreeVideoEditorHubStudio';
import CosmosStudio from './CosmosStudio';
import PixabayMediaStudio from './PixabayMediaStudio';
import AutoAEStudio from './AutoAEStudio';
import WinningHunterStudio from './WinningHunterStudio';
import RemoteJobsStudio from './RemoteJobsStudio';
import AdCopyStudio from './AdCopyStudio';
import ImageEnhancementStudio from './ImageEnhancementStudio';
import AdDesignStudio from './AdDesignStudio';
import MagnificStudio from './MagnificStudio';
import FramerStudio from './FramerStudio';
import StockImgStudio from './StockImgStudio';
import FacebookAdLibraryStudio from './FacebookAdLibraryStudio';
import FileUtilityStudio from './FileUtilityStudio';
import TrendResearchStudio from './TrendResearchStudio';
import MagicEraserStudio from './MagicEraserStudio';
import FridayStudio from './FridayStudio';
import AIToolsDirectoryStudio from './AIToolsDirectoryStudio';
import UrlShortenerStudio from './UrlShortenerStudio';
import OxoloStudio from './OxoloStudio';
import FreeImageStudio from './FreeImageStudio';
import TypingMindStudio from './TypingMindStudio';
import WinRunnerStudio from './WinRunnerStudio';
import LoadRunnerStudio from './LoadRunnerStudio';
import QTPStudio from './QTPStudio';
import OpenUIStudio from './OpenUIStudio';
import PngMakerStudio from './PngMakerStudio';
import TheStocksStudio from './TheStocksStudio';
import AdobePodcastStudio from './AdobePodcastStudio';
import MixkitStudio from './MixkitStudio';
import JitterStudio from './JitterStudio';
import GithubStudio from './GithubStudio';
import InVideoStudio from './InVideoStudio';
import RunwayStudio from './RunwayStudio';
import LlamaVideoEditingStudio from './LlamaVideoEditingStudio';
import LTXCinemagraphStudio from './LTXCinemagraphStudio';
import MossSoundEffectStudio from './MossSoundEffectStudio';
import ContentCreationStudio from './ContentCreationStudio';
import PromptifyStudio from './PromptifyStudio';
import GoogleLabsStudio from './GoogleLabsStudio';
import TrendsStudio from './TrendsStudio';
import PhotoroomStudio from './PhotoroomStudio';
import MazwaiStudio from './MazwaiStudio';
import GoogleAITrainingStudio from './GoogleAITrainingStudio';
import FishAIStudio from './FishAIStudio';
import WingsAIStudio from './WingsAIStudio';
import ImagePi7Studio from './ImagePi7Studio';
import ToolFKStudio from './ToolFKStudio';
import GhostDownloaderStudio from './GhostDownloaderStudio';
import PicsManStudio from './PicsManStudio';
import PolotnoStudio from './PolotnoStudio';
import UizardStudio from './UizardStudio';
import MagicLightStudio from './MagicLightStudio';
import Sp3ResearchStudio from './Sp3ResearchStudio';
import VideoCreationStudio from './VideoCreationStudio';
import PaperclipStudio from './PaperclipStudio';
import CampaignAutoStudio from './CampaignAutoStudio';
import CreatorTvStudio from './CreatorTvStudio';
import AestheticFontStudio from './AestheticFontStudio';
import CreatorTrioStudio from './CreatorTrioStudio';
import FacelessRecipeStudio from './FacelessRecipeStudio';
import YouTubeAlgorithmStudio from './YouTubeAlgorithmStudio';
import InflameAIStudio from './InflameAIStudio';
import CleanYourTvStudio from './CleanYourTvStudio';
import NuageCloudGamingStudio from './NuageCloudGamingStudio';
import EmulatorGamesZoneStudio from './EmulatorGamesZoneStudio';
import HyperMotionVideoStudio from './HyperMotionVideoStudio';
import OmniRouteStudio from './OmniRouteStudio';
import GoogleFlowStudio from './GoogleFlowStudio';
import FlairStudio from './FlairStudio';
import OmniVideoStudio from './OmniVideoStudio';
import PicsStudio from './PicsStudio';
import VoiceAudioStudio from './VoiceAudioStudio';
import PomelliStudio from './PomelliStudio';
import StitchStudio from './StitchStudio';
import OpalStudio from './OpalStudio';
import GeminiSparkStudio from './GeminiSparkStudio';
import CodeMenderStudio from './CodeMenderStudio';
import AlphaEvolveStudio from './AlphaEvolveStudio';
import AgentPlatformStudio from './AgentPlatformStudio';
import GeminiRoboticsStudio from './GeminiRoboticsStudio';
import OmniFlashStudio from './OmniFlashStudio';
import AmieStudio from './AmieStudio';
import GeminiDataAgentsStudio from './GeminiDataAgentsStudio';
import LogoHubStudio from './LogoHubStudio';
import SoundHubStudio from './SoundHubStudio';
import LatestAIVideoGeneratorStudio from './LatestAIVideoGeneratorStudio';
import RemotionFlickStudio from './RemotionFlickStudio';
import SpeedRampingStudio from './SpeedRampingStudio';
import RankChiefStudio from './RankChiefStudio';
import { DevPikStudio } from './DevPikStudio';
import YouTubeAgentSkillsStudio from './YouTubeAgentSkillsStudio';
import MoneyPrinterTurboStudio from './MoneyPrinterTurboStudio';
import ViralShortsSeries from './ViralShortsSeries';
import AppleIPhoneStudio from './AppleIPhoneStudio';
import AudioStudio from './AudioStudio';
import VibeMotionStudio from './VibeMotionStudio';
import CaricatureStudio from './CaricatureStudio';
import ScriptToScreenStudio from './ScriptToScreenStudio';
import SmartReframingStudio from './SmartReframingStudio';
import AutoCaptionStudio from './AutoCaptionStudio';
import VoiceClonerStudio from './VoiceClonerStudio';
import CinematographyMasteryStudio from './CinematographyMasteryStudio';
import EngravingImageStudio from './EngravingImageStudio';

interface UnifiedHubProps {
  mode: ChatMode;
  onBack: () => void;
  onNavigate: (mode: ChatMode) => void;
  // Handlers from App.tsx
  isSending?: boolean;
  onGenerateDesign?: (payload: any) => void;
  onMusicTask?: (payload: any) => void;
  onVocalFeedback?: (audio: string) => void;
  onWritingTask?: (payload: any) => void;
  onContentCopyTask?: (task: any, payload: any) => void;
  addMessage?: (msg: any) => void;
  messages: any[];
  onGenerateVideo?: (task: any, payload: any) => void;
}

const UnifiedHub: React.FC<UnifiedHubProps> = ({ 
  mode, 
  onBack, 
  onNavigate,
  isSending,
  onGenerateDesign,
  onMusicTask,
  onVocalFeedback,
  onWritingTask,
  onContentCopyTask,
  addMessage,
  messages,
  onGenerateVideo
}) => {
  const [activeSubTool, setActiveSubTool] = useState<string | null>(null);

  useEffect(() => {
    setActiveSubTool(null);
  }, [mode]);

  // Define tools for each Mega-Hub with rich graphical Lucide icons
  const hubTools: Record<string, { id: string; name: string; subtitle: string; icon: React.ReactNode; accentColor: string; component: React.ReactNode }[]> = {
    [ChatMode.VIDEO_PRO_SUITE]: [
      { id: 'hypermotion', name: 'HyperMotion Codec Suite', subtitle: 'Deterministic HTML5 clip timeline, static linter & FFmpeg MP4/WebM compiler', icon: <Video className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <HyperMotionVideoStudio /> },
      { id: 'mediaops', name: 'MediaOps Broadcast', subtitle: 'Broadcast newsroom automation & multi-stage switcher', icon: <Radio className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#e11d48', component: <MediaOpsStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'vibemotion', name: 'VibeMotion Pro', subtitle: 'Cinematic camera kinematics & motion synthesis', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#fb7185', component: <VibeMotionStudio onBack={() => setActiveSubTool(null)} onGenerate={onGenerateVideo as any} isSending={isSending} /> },
      { id: 'videogen', name: 'AI Video Gen Hub', subtitle: 'Wan 2.1, Kling, Sora, Veo multi-engine generator', icon: <Film className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <LatestAIVideoGeneratorStudio onBack={() => setActiveSubTool(null)} onGenerate={onGenerateVideo as any} isSending={isSending} /> },
      { id: 'flick', name: 'Flick Motion', subtitle: 'Remotion /flick programmatic video generator', icon: <PlaySquare className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <RemotionFlickStudio onBack={() => setActiveSubTool(null)} onNavigateToSpeedRamp={() => setActiveSubTool('speedramp')} /> },
      { id: 'speedramp', name: 'Speed Ramp Pro', subtitle: 'Dynamic velocity curves, optical flow & keyframes', icon: <Gauge className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#a855f7', component: <SpeedRampingStudio onBack={() => setActiveSubTool(null)} onNavigateToRemotion={() => setActiveSubTool('flick')} /> },
      { id: 'autoae', name: 'Motion Graphics FX', subtitle: 'After Effects style kinetic overlays & particle FX', icon: <Zap className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <AutoAEStudio /> },
      { id: 'cosmos', name: 'Cosmos 3D Lab', subtitle: 'Spatial camera tracking & world-space coordinates', icon: <Cuboid className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <CosmosStudio /> },
      { id: 'sora', name: 'Sora Cinematic', subtitle: 'High-definition physical world generative video', icon: <Video className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#8b5cf6', component: <SoraStudio /> },
      { id: 'veo', name: 'Veo 3.1 HQ Engine', subtitle: 'Google DeepMind 1080p cinematic video pipeline', icon: <Tv className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#3b82f6', component: <VeoStudio /> },
      { id: 'kling', name: 'Kling AI 1.5', subtitle: 'Up to 2-minute dynamic simulation & physics', icon: <Film className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <KlingStudio /> },
      { id: 'runway', name: 'Runway Gen-3', subtitle: 'Motion brush control & camera trajectories', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#14b8a6', component: <RunwayStudio /> },
      { id: 'heygen', name: 'HeyGen Avatars', subtitle: 'Talking head video & 120+ language lip sync', icon: <Camera className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <HeyGenStudio /> },
      { id: 'synthesia', name: 'Synthesia Studio', subtitle: 'Enterprise training & presentation presenters', icon: <Tv className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#0ea5e9', component: <SynthesiaStudio /> },
      { id: 'cinematography', name: 'Cinematography Mastery', subtitle: 'Lighting designer, camera rigs & technical breakdowns', icon: <Clapperboard className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#4f46e5', component: <CinematographyMasteryStudio /> },
      { id: 'opensource_screen', name: 'OpenScreen Recording Studio', subtitle: 'GPU-accelerated screen recorder, AI demo generator & canvas editor', icon: <Monitor className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <OpenScreenStudio /> },
    ],
    [ChatMode.AUDIO_VOICE_LAB]: [
      { id: 'vocalremover', name: 'VocalLab Stem Splitter', subtitle: 'Isolate vocals, bass, drums & instruments with AI', icon: <Music className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <VocalRemoverStudio onBack={() => setActiveSubTool(null)} onNavigateToAudioStudio={() => setActiveSubTool('audiostudio')} /> },
      { id: 'audiostudio', name: 'Audio Mastering Studio', subtitle: '10-band graphic EQ, compressor & spatial limiter', icon: <Sliders className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#d946ef', component: <AudioStudio /> },
      { id: 'musiccomposer', name: 'AI Music Composer', subtitle: 'Multi-genre harmonic song generator with chords', icon: <Headphones className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#8b5cf6', component: <MusicComposer onGenerate={onMusicTask as any} onVocalFeedback={onVocalFeedback as any} /> },
      { id: 'musicstudio', name: 'Multi-Track Recording', subtitle: 'Virtual DAW tracking & microphone input polish', icon: <Mic2 className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <MusicStudio isSending={isSending} /> },
      { id: 'adobepodcast', name: 'Voice Polish & De-Echo', subtitle: 'Studio-grade neural voice enhancement & denoiser', icon: <Mic className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <AdobePodcastStudio /> },
      { id: 'karaoke', name: 'Karaoke Maker', subtitle: 'Synchronized lyric subtitles & instrumental track', icon: <Music className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <KaraokeStudio /> },
      { id: 'udio', name: 'High-Fidelity Song Synthesis', subtitle: 'Full-length vocal song synthesis with verses & drop', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <UdioStudio /> },
      { id: 'voicecloner', name: 'Neural Voice Cloner', subtitle: 'Clone speaker voice from 30 seconds audio sample', icon: <Mic className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#d946ef', component: <VoiceClonerStudio /> },
    ],
    [ChatMode.VISUAL_DESIGN_STUDIO]: [
      { id: 'imagehub', name: 'Visual DesignHub', subtitle: 'Multi-model generator, Ideogram v2 & Krea real-time', icon: <Palette className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#a855f7', component: <ImageHubStudio /> },
      { id: 'caricature', name: 'Caricature Master Studio', subtitle: '12 world-class editorial styles (RK Laxman, Manjul)', icon: <Wand2 className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#c084fc', component: <CaricatureStudio onBack={() => setActiveSubTool(null)} onGenerate={(p) => onGenerateDesign?.({ task: 'caricature', data: p })} /> },
      { id: 'creatorview', name: 'Vector Studio Canvas', subtitle: 'Node-based layout, vector logos & asset compositor', icon: <Layers className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <DesignStudio onGenerate={onGenerateDesign as any} isSending={isSending} messages={messages} /> },
      { id: 'autodraw', name: 'AutoDraw AI Assistant', subtitle: 'Smart sketch-to-glyph symbol recognition', icon: <Brush className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <AutoDrawStudio isSending={isSending} onFinalize={(img) => addMessage?.({ id: Date.now().toString(), role: 'model', images: [img], text: 'Drawing refined!' })} /> },
      { id: 'trueartavatar', name: 'TrueArt Avatar Gen', subtitle: 'Hyper-stylized avatar & portrait illustration', icon: <Camera className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <TrueArtAvatar onGenerate={(p: any) => onGenerateDesign?.({ task: 'generate', data: p })} isSending={isSending} addMessage={addMessage as any} /> },
      { id: 'magnific', name: 'Magnific Super Upscaler', subtitle: 'Hallucinatory 4K detail enhancement & texture fix', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <MagnificStudio /> },
      { id: 'magiceraser', name: 'Object & Mask Eraser', subtitle: 'Context-aware neural fill and unwanted subject wipe', icon: <Brush className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <MagicEraserStudio /> },
      { id: 'uizard', name: 'UI & Wireframe Prototyper', subtitle: 'Screenshot to responsive mobile & web layout design', icon: <Layers className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#3b82f6', component: <UizardStudio /> },
      { id: 'engraving', name: 'Engraving & Relief Studio', subtitle: 'Laser dithering, vector halftone/crosshatch, GRBL G-code, DXF & 3D STL', icon: <Layers className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <EngravingImageStudio onBack={() => setActiveSubTool(null)} /> },
    ],
    [ChatMode.GROWTH_MARKETING_MATRIX]: [
      { id: 'adhub', name: 'Omni Ads Hub', subtitle: 'Unified Meta, TikTok, and Google campaign manager', icon: <Target className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#3b82f6', component: <AdHubStudio /> },
      { id: 'rankchief', name: 'RankChief Enterprise SEO', subtitle: 'Full SERP audit, competitor gap analysis & keyword matrix', icon: <TrendingUp className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#2563eb', component: <RankChiefStudio onBack={() => setActiveSubTool(null)} onNavigateToRemotion={() => setActiveSubTool('flick')} /> },
      { id: 'inflame', name: 'Creator UGC Growth Hub', subtitle: 'High-converting viral hooks, briefs & creator matchmaking', icon: <Flame className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f97316', component: <InflameAIStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'campaign', name: 'Auto Campaign Engine', subtitle: 'Automate creative generation and A/B ad split testing', icon: <Megaphone className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#eab308', component: <CampaignAutoStudio onBack={() => setActiveSubTool(null)} onNavigateToPaperclip={() => setActiveSubTool('paperclip')} /> },
      { id: 'adcreative', name: 'Ad Creative Studio', subtitle: 'Dynamic display banners with high-CTR typography', icon: <Image className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <AdCreativeStudio isSending={isSending} onGenerate={(brief) => onGenerateDesign?.({ task: 'banner', data: brief })} /> },
    ],
    [ChatMode.AUTOMATION_ENGINEERING_LAB]: [
      { id: 'cli', name: 'CLI Terminal Emulator', subtitle: 'Direct terminal commands, scripts & system telemetry', icon: <Terminal className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <CommandLineStudio onBack={() => setActiveSubTool(null)} onNavigateToCreatorTrio={() => setActiveSubTool('creatortrio')} /> },
      { id: 'devpik', name: 'DevSuite Utilities', subtitle: 'Regex tester, JSON formatter, base64 & token analyzers', icon: <Code className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <DevPikStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'paperclip', name: 'Agent Orchestrator', subtitle: 'Multi-agent goal decomposition & task automation', icon: <Bot className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#a855f7', component: <PaperclipStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'github', name: 'Git Repository Hub', subtitle: 'Branch management, commit tracking & CI/CD logs', icon: <Code className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <GithubStudio /> },
      { id: 'format', name: 'File Conversion Matrix', subtitle: 'ffprobe stream inspector, FFmpeg MP4/WebM/ProRes/GIF transcoder & trim/speed/audio extraction', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <FormatConverterStudio /> },
      { id: 'cleanyourtv', name: 'Clean Your TV (Wireless ADB)', subtitle: 'Debloater, Apple TV launcher, pixel repair & water eject', icon: <Tv className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ef4444', component: <CleanYourTvStudio /> },
      { id: 'aitools', name: 'OmniAI Task Directory', subtitle: '40+ models, task matcher & monthly software stack budget', icon: <Grid className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <AIToolsDirectoryStudio /> },
      { id: 'opal', name: 'Opal Intelligence', subtitle: 'Autonomous agent runtime & memory vector index', icon: <Cpu className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#14b8a6', component: <OpalStudio /> },
      { id: 'spark', name: 'Gemini Spark Lab', subtitle: 'Sub-millisecond reasoning & context window analyzer', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#3b82f6', component: <GeminiSparkStudio /> },
      { id: 'engraving_cam', name: 'Engraving CAM & G-Code', subtitle: 'DPI-calibrated PNG, millimeter SVG/DXF, GRBL .nc & relief STL export', icon: <Cpu className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <EngravingImageStudio onBack={() => setActiveSubTool(null)} /> },
    ],
    [ChatMode.SOCIAL_CONTENT_FACTORY]: [
      { id: 'ytchannel', name: 'Channel Commander', subtitle: 'Automated video publishing, title optimizer & metadata', icon: <PlaySquare className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ef4444', component: <YouTubeChannelStudio onBack={() => setActiveSubTool(null)} onNavigateToAlgorithmStandards={() => setActiveSubTool('ytalgo')} /> },
      { id: 'ytagent', name: 'YouTube Video Agent', subtitle: 'Ingest and repurpose long-form videos into viral clips', icon: <PlaySquare className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#dc2626', component: <YouTubeAgentSkillsStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'moneyprinter', name: 'AutoShorts Factory', subtitle: 'AI scripts, Pexels/Pixabay stock, neural TTS, SRT & FFmpeg MP4 render', icon: <Zap className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <MoneyPrinterTurboStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'faceless', name: 'Faceless Recipe Studio', subtitle: 'Automated cooking scripts, step animations & overlays', icon: <Layers className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <FacelessRecipeStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'ytalgo', name: 'Algorithm Standards Lab', subtitle: 'CTR benchmarks, retention graphs & thumbnail grading', icon: <TrendingUp className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#8b5cf6', component: <YouTubeAlgorithmStudio onBack={() => setActiveSubTool(null)} onNavigateToYouTubeStudio={() => setActiveSubTool('ytchannel')} /> },
      { id: 'contentcopy', name: 'Viral Copy & Scripting', subtitle: 'Hook formulas, retention pacing & call-to-actions', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <ContentCopyStudio onGenerate={onContentCopyTask as any} isSending={isSending} /> },
      { id: 'viralshorts', name: 'Viral Shorts Studio', subtitle: 'Kinetic captioning, sound effects & vertical pacing', icon: <Flame className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <ViralShortsSeries onGenerate={() => {}} isSending={isSending} /> },
      { id: 'scripttoscreen', name: 'Script-to-Screen Assembler', subtitle: 'Automated storyboard, scene B-roll prompts & assembly', icon: <Wand2 className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#8b5cf6', component: <ScriptToScreenStudio /> },
      { id: 'smartreframer', name: 'Smart AI Video Re-framer', subtitle: 'Intelligent subject tracking 16:9 to 9:16 vertical crop', icon: <Zap className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <SmartReframingStudio /> },
      { id: 'autocaption', name: 'Kinetic Auto-Captioning', subtitle: 'Burn animated word-by-word subtitles onto video clips', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <AutoCaptionStudio /> },
      { id: 'viral_factory', name: 'Autonomous Viral Factory', subtitle: '24/7 automated faceless video production pipeline', icon: <Flame className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <AutonomousViralFactory onBack={() => setActiveSubTool(null)} /> },
      { id: 'cooking_agent', name: 'Autonomous Cooking Agent', subtitle: 'AI agent discovery of viral recipes with multi-language & YouTube', icon: <ChefHat className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f97316', component: <AutonomousCookingStudio onBack={() => setActiveSubTool(null)} /> },
    ],
    [ChatMode.VIRTUAL_SPATIAL_REALITY]: [
      { id: 'emulatorzone', name: 'Emulator Games Zone', subtitle: 'In-browser GBA, SNES, N64, Genesis, PS1 retro console engine', icon: <Gamepad2 className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <EmulatorGamesZoneStudio /> },
      { id: 'nuage', name: 'Nuage Cloud Gaming', subtitle: 'Cyberpunk 2077 instant play via Proton Linux cloud rig', icon: <Cloud className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <NuageCloudGamingStudio /> },
      { id: 'lumispace', name: 'LumiSpace 3D Studio', subtitle: 'Photorealistic architectural interior & spatial rendering', icon: <Box className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#a855f7', component: <LumiSpaceStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'iphone', name: 'Virtual iPhone Lab', subtitle: 'Mobile screen inspector, simulator skin & responsive test', icon: <Smartphone className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <AppleIPhoneStudio onBack={() => setActiveSubTool(null)} onNavigateToYouTube={() => setActiveSubTool('ytchannel')} /> },
      { id: 'fpv', name: 'TrueArtAvatar FPV', subtitle: 'Browser-based FPV drone simulator, acro physics & flight school', icon: <Compass className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <TrueArtAvatarFPVStudio /> },
    ],
    [ChatMode.CINEMA_STUDIO]: [
      { id: 'idea', name: 'Idea to Script & Casting', subtitle: 'Stages 01–04: Greenlight concept, screenplay, auditions & crew unit', icon: <Workflow className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <CinemaStudio initialStage="idea" /> },
      { id: 'shooting', name: 'Shooting & Lighting Plotter', subtitle: 'Stage 05: On-set call sheet, camera focal lengths & 3-point lighting', icon: <Sun className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#fbbf24', component: <CinemaStudio initialStage="shooting" /> },
      { id: 'post', name: 'Post-Production & LUTs', subtitle: 'Stage 06: Rough cut EDL, live LUT color monitor & VFX tracker', icon: <Camera className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <CinemaStudio initialStage="post" /> },
      { id: 'dubbing', name: 'Dubbing & Voiceover Booth', subtitle: 'Stages 07–08: Multilingual WAV dubs, neural VO & mic recording', icon: <Cpu className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <CinemaStudio initialStage="dubbing" /> },
      { id: 'conclusion', name: 'Conclusion & Final Master', subtitle: 'Stage 09: Picture lock checklist, rolling credits FFmpeg MP4 render & Production Bible', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#a855f7', component: <CinemaStudio initialStage="conclusion" /> },
      { id: 'promotion', name: 'Teaser, Trailer & Release Date', subtitle: 'Stages 10–12: 30s teaser, 120s trailer & premiere rollout countdown', icon: <Bot className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <CinemaStudio initialStage="promotion" /> },
    ],
    [ChatMode.CINEMATOGRAPHY_MASTERY]: [
      { id: 'cinematography_main', name: 'Cinematography Mastery', subtitle: 'Pro filmmaking technical breakdowns & lighting studio', icon: <Clapperboard className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#4f46e5', component: <CinematographyMasteryStudio /> },
      { id: 'lighting_designer', name: 'Lighting Designer', subtitle: 'Interactive 3-point and cinematic light plotter', icon: <Sun className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#fbbf24', component: <CinematographyMasteryStudio /> },
      { id: 'camera_sim', name: 'Camera Rig Simulator', subtitle: 'Kinematic movement & focal length visualizer', icon: <Camera className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <CinematographyMasteryStudio /> },
    ],
    [ChatMode.OPEN_SCREEN_STUDIO]: [
      { id: 'opensource_screen', name: 'OpenScreen Recording Studio', subtitle: 'GPU-accelerated screen recorder, AI demo generator & canvas editor', icon: <Monitor className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <OpenScreenStudio /> },
    ],
    [ChatMode.AUTONOMOUS_VIRAL_FACTORY]: [
      { id: 'script_engine', name: 'AI Story & Script Engine', subtitle: 'Convert niche ideas or Reddit threads into viral scripts', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <AutonomousViralFactory initialTab="create" onBack={() => setActiveSubTool(null)} /> },
      { id: 'visual_engine', name: 'Video Background Engine', subtitle: 'Gameplay loops, satisfying visuals & AI scene generation', icon: <Image className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#fb7185', component: <AutonomousViralFactory initialTab="visuals" onBack={() => setActiveSubTool(null)} /> },
      { id: 'voice_studio', name: 'Neural Voice & Narrator', subtitle: '120+ hyper-realistic voices with emotional inflection', icon: <Music className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <AutonomousViralFactory initialTab="voice" onBack={() => setActiveSubTool(null)} /> },
      { id: 'social_scheduler', name: '24/7 Social Scheduler', subtitle: 'Automated hands-free publishing for TikTok, Reels & Shorts', icon: <Calendar className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <AutonomousViralFactory initialTab="scheduler" onBack={() => setActiveSubTool(null)} /> },
      { id: 'reddit_importer', name: 'Reddit Story Importer', subtitle: 'Fetch popular threads and real-life stories automatically', icon: <MessageSquare className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <AutonomousViralFactory initialTab="create" onBack={() => setActiveSubTool(null)} /> },
      { id: 'video_to_shorts', name: 'Video to Shorts', subtitle: 'Convert long-form videos into viral vertical clips', icon: <Video className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <AutonomousViralFactory initialTab="create" onBack={() => setActiveSubTool(null)} /> },
      { id: 'article_to_video', name: 'Article to Video', subtitle: 'Turn blog posts and news articles into engaging videos', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <AutonomousViralFactory initialTab="create" onBack={() => setActiveSubTool(null)} /> },
      { id: 'website_to_video', name: 'Website to Video', subtitle: 'Generate promotional videos from any URL', icon: <Globe className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#3b82f6', component: <AutonomousViralFactory initialTab="create" onBack={() => setActiveSubTool(null)} /> },
      { id: 'viral_tools_matrix', name: '100+ Integrated Tools', subtitle: 'Stems, captions, color grades & social automators', icon: <Zap className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <AutonomousViralFactory initialTab="tools" onBack={() => setActiveSubTool(null)} /> },
    ],
  };

  const tools = hubTools[mode] || [];

  if (activeSubTool) {
    const tool = tools.find(t => t.id === activeSubTool);
    if (tool?.component) {
      return (
        <div className="flex-1 flex flex-col min-h-0 h-full overflow-y-auto bg-[#050711]">
          {tool.component}
        </div>
      );
    }
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] p-6 lg:p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto w-full">
        <header className="mb-8">
          <button onClick={onBack} className="text-gray-400 hover:text-white mb-4 flex items-center gap-2 transition-colors font-semibold text-xs bg-gray-900/80 px-3 py-1.5 rounded-xl border border-gray-800">
            <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl lg:text-4xl font-black text-white tracking-tight capitalize">
              {mode.replace(/_/g, ' ')}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold">
              {tools.length} Pipelines
            </span>
          </div>
          <p className="text-gray-400 mt-1.5 text-xs sm:text-sm">Select any specialized production workspace below to launch its interface.</p>
        </header>

        {/* 3D Graphical Icon Tiles for Sub-tools */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tools.map(tool => (
            <button
              key={tool.id}
              onClick={() => setActiveSubTool(tool.id)}
              className="group relative p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#0e1227] to-[#070915] border border-white/10 hover:border-indigo-400/60 transition-all duration-300 text-left overflow-hidden shadow-xl hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-indigo-950/50 flex flex-col justify-between"
            >
              {/* Sheen highlight */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <div className="absolute -inset-full bg-gradient-to-r from-transparent via-white/10 to-transparent -rotate-45 group-hover:translate-x-full duration-1000 transition-transform pointer-events-none" />

              <div>
                {/* Graphical 3D Icon Emblem */}
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-4 relative z-10 shadow-lg group-hover:scale-110 transition-transform duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${tool.accentColor}, #4f46e5)`,
                    boxShadow: `0 8px 20px -3px ${tool.accentColor}80, inset 0 1.5px 2px rgba(255,255,255,0.5)`,
                  }}
                >
                  {tool.icon}
                </div>

                <h3 className="text-lg font-black text-white relative z-10 group-hover:text-cyan-300 transition-colors leading-tight">
                  {tool.name}
                </h3>
                <p className="text-slate-400 mt-1.5 text-xs relative z-10 leading-relaxed font-normal">
                  {tool.subtitle}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-indigo-400 text-xs font-bold uppercase tracking-wider relative z-10 group-hover:text-cyan-300">
                <span>Launch Workspace</span> 
                <svg className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UnifiedHub;
