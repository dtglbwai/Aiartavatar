import React, { useState, useEffect, useMemo } from 'react';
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
  Search,
  Grid,
  Gauge,
  Cuboid,
  Mic2,
  Sliders,
  Cloud,
  Compass,
  Clapperboard,
  Monitor,
  ChefHat,
  KeyRound,
  Volume2,
  Users,
  ArrowLeft,
  ArrowRight,
  X,
  ShieldCheck,
  Globe,
} from 'lucide-react';

// Core Mega-Studio Consolidated Modules
import CinemaStudio from './CinemaStudio';
import TrueArtAvatarSStudio from './TrueArtAvatarSStudio';
import TrueArtMovieFlowStudio from './TrueArtMovieFlowStudio';
import OpenScreenStudio from './OpenScreenStudio';
import HyperMotionVideoStudio from './HyperMotionVideoStudio';
import MediaOpsStudio from './MediaOpsStudio';
import VibeMotionStudio from './VibeMotionStudio';
import LatestAIVideoGeneratorStudio from './LatestAIVideoGeneratorStudio';
import RemotionFlickStudio from './RemotionFlickStudio';
import SpeedRampingStudio from './SpeedRampingStudio';
import AutoAEStudio from './AutoAEStudio';
import CosmosStudio from './CosmosStudio';
import { SoraStudio, VeoStudio, KlingStudio } from './CinematicEngineStudios';
import RunwayStudio from './RunwayStudio';
import HeyGenStudio from './HeyGenStudio';
import SynthesiaStudio from './SynthesiaStudio';
import CinematographyMasteryStudio from './CinematographyMasteryStudio';
import TrueArtAvatarTvsStudio from './TrueArtAvatarTvsStudio';
import CutoutAnimationStudio from './CutoutAnimationStudio';
import TrueArtVidProStudio from './TrueArtVidProStudio';

import PocketTtsStudio from './PocketTtsStudio';
import TrueAvatarMStudio from './TrueAvatarMStudio';
import TrueArtAvatarMusicStudio from './TrueArtAvatarMusicStudio';
import TrueArtVocalPracticeStudio from './TrueArtVocalPracticeStudio';
import VocalRemoverStudio from './VocalRemoverStudio';
import AudioStudio from './AudioStudio';
import MusicComposer from './MusicComposer';
import MusicStudio from './MusicStudio';
import AdobePodcastStudio from './AdobePodcastStudio';
import KaraokeStudio from './KaraokeStudio';
import UdioStudio from './UdioStudio';
import VoiceClonerStudio from './VoiceClonerStudio';

import TrueArtPortraitPhotoStudio from './TrueArtPortraitPhotoStudio';
import { ArtmaIoStudio } from './ArtmaIoStudio';
import EngravingImageStudio from './EngravingImageStudio';
import ImageHubStudio from './ImageHubStudio';
import CaricatureStudio from './CaricatureStudio';
import DesignStudio from './CreatorView';
import AutoDrawStudio from './AutoDrawStudio';
import TrueArtAvatar from './TrueArtAvatar';
import MagnificStudio from './MagnificStudio';
import MagicEraserStudio from './MagicEraserStudio';
import UizardStudio from './UizardStudio';
import UnlimitedSvgStudio from './UnlimitedSvgStudio';

import TubeFlowStudio from './TubeFlowStudio';
import MoneyPrinterTurboStudio from './MoneyPrinterTurboStudio';
import AutonomousViralFactory from './AutonomousViralFactory';
import AutonomousCookingStudio from './AutonomousCookingStudio';
import YouTubeChannelStudio from './YouTubeChannelStudio';
import YouTubeAgentSkillsStudio from './YouTubeAgentSkillsStudio';
import YouTubeAlgorithmStudio from './YouTubeAlgorithmStudio';
import ContentCopyStudio from './ContentCopyStudio';
import ScriptToScreenStudio from './ScriptToScreenStudio';
import SmartReframingStudio from './SmartReframingStudio';
import AutoCaptionStudio from './AutoCaptionStudio';
import ClipShieldStudio from './ClipShieldStudio';
import TrueArtAvatarVdqStudio from './TrueArtAvatarVdqStudio';
import YouTubeMcpStudio from './YouTubeMcpStudio';

import SocialMediaAgentTeamStudio from './SocialMediaAgentTeamStudio';
import AdHubStudio from './AdHubStudio';
import RankChiefStudio from './RankChiefStudio';
import InflameAIStudio from './InflameAIStudio';
import CampaignAutoStudio from './CampaignAutoStudio';
import AdCreativeStudio from './AdCreativeStudio';

import UltronAIStudio from './UltronAIStudio';
import OkapiLocalizationStudio from './OkapiLocalizationStudio';
import AIToolsDirectoryStudio from './AIToolsDirectoryStudio';
import PhysicalKeyNotchSimulator from './PhysicalKeyNotchSimulator';
import CommandLineStudio from './CommandLineStudio';
import { DevPikStudio } from './DevPikStudio';
import PaperclipStudio from './PaperclipStudio';
import GithubStudio from './GithubStudio';
import FormatConverterStudio from './FormatConverterStudio';
import CleanYourTvStudio from './CleanYourTvStudio';
import OpalStudio from './OpalStudio';
import GeminiSparkStudio from './GeminiSparkStudio';
import RackMountEnclosureStudio from './RackMountEnclosureStudio';
import CyberSecurityStudio from './CyberSecurityStudio';
import ApiAnythingStudio from './ApiAnythingStudio';

import EmulatorGamesZoneStudio from './EmulatorGamesZoneStudio';
import NuageCloudGamingStudio from './NuageCloudGamingStudio';
import { LumiSpaceStudio } from './LumiSpaceStudio';
import AppleIPhoneStudio from './AppleIPhoneStudio';
import TrueArtAvatarFPVStudio from './TrueArtAvatarFPVStudio';

interface UnifiedHubProps {
  mode: ChatMode;
  onBack: () => void;
  onNavigate: (mode: ChatMode) => void;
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

interface HubTool {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  icon: React.ReactNode;
  accentColor: string;
  component: React.ReactNode;
}

const HUB_META: Record<string, { title: string; subtitle: string }> = {
  [ChatMode.VIDEO_PRO_SUITE]: {
    title: 'TrueArtAvatar VidPro',
    subtitle: 'Consolidated TrueArtAvatarS screenwriting suite, 12-stage cinema pipeline, storyboarding, GPU capture, VFX, and broadcast tools.',
  },
  [ChatMode.AUDIO_VOICE_LAB]: {
    title: 'TrueArtAvatar VocLab',
    subtitle: 'Consolidated neural speech synthesis, chord & fretboard theory, vocal coaching, stem splitting, and DSP mastering.',
  },
  [ChatMode.VISUAL_DESIGN_STUDIO]: {
    title: 'TrueArtAvatar DesignHub',
    subtitle: 'Consolidated identity-locked portraits, AI artwork generation, vector logos, laser/CNC CAM, and 4K upscaling.',
  },
  [ChatMode.SOCIAL_CONTENT_FACTORY]: {
    title: 'TrueArtAvatar SocialFX',
    subtitle: 'Consolidated 5-step channel automation, AutoShorts synthesis, faceless pipelines, captions, and 9:16 reframing.',
  },
  [ChatMode.GROWTH_MARKETING_MATRIX]: {
    title: 'TrueArtAvatar GrowthMX',
    subtitle: 'Consolidated multi-agent social teams, SERP SEO audits, automated campaigns, creator UGC, and ad creatives.',
  },
  [ChatMode.AUTOMATION_ENGINEERING_LAB]: {
    title: 'TrueArtAvatar AutoLab',
    subtitle: 'Consolidated UltronAI 8-step operator, Okapi XLIFF/TMX/SRX localization workbench, TaskDir, KeyCAD, TermCLI, DevKit, and FFmpeg.',
  },
  [ChatMode.VIRTUAL_SPATIAL_REALITY]: {
    title: 'TrueArtAvatar SpatialXR',
    subtitle: 'Consolidated retro console emulation, cloud gaming rigs, 3D architecture, mobile lab, and FPV flight simulation.',
  },
};

const LEGACY_MODE_REDIRECT: Partial<Record<ChatMode, { hub: ChatMode; toolId: string }>> = {
  [ChatMode.TRUEARTAVATAR_SCRIPT_STUDIO]: { hub: ChatMode.VIDEO_PRO_SUITE, toolId: 'trueartavatars' },
  [ChatMode.OPEN_SCREEN_STUDIO]: { hub: ChatMode.VIDEO_PRO_SUITE, toolId: 'opensource_screen' },
  [ChatMode.CINEMATOGRAPHY_MASTERY]: { hub: ChatMode.VIDEO_PRO_SUITE, toolId: 'cinematography' },
  [ChatMode.CINEMA_STUDIO]: { hub: ChatMode.VIDEO_PRO_SUITE, toolId: 'cinepro' },
  [ChatMode.TRUEART_MOVIE_FLOW_STUDIO]: { hub: ChatMode.VIDEO_PRO_SUITE, toolId: 'cineflow' },
  [ChatMode.TRUEARTAVATARTVS_STUDIO]: { hub: ChatMode.VIDEO_PRO_SUITE, toolId: 'trueartavatartvs' },
  [ChatMode.TRUEAVATARM_STUDIO]: { hub: ChatMode.AUDIO_VOICE_LAB, toolId: 'trueavatarm' },
  [ChatMode.POCKET_TTS_STUDIO]: { hub: ChatMode.AUDIO_VOICE_LAB, toolId: 'voicetts' },
  [ChatMode.TRUEARTAVATAR_OVERCHORDS_STUDIO]: { hub: ChatMode.AUDIO_VOICE_LAB, toolId: 'chordlab' },
  [ChatMode.TRUEART_VOCAL_PRACTICE_STUDIO]: { hub: ChatMode.AUDIO_VOICE_LAB, toolId: 'vocalcoach' },
  [ChatMode.TRUEART_PORTRAIT_PHOTO_STUDIO]: { hub: ChatMode.VISUAL_DESIGN_STUDIO, toolId: 'photopro' },
  [ChatMode.UNLIMITED_SVG_STUDIO]: { hub: ChatMode.VISUAL_DESIGN_STUDIO, toolId: 'vectorsvg' },
  [ChatMode.ARTMA_IO_STUDIO]: { hub: ChatMode.VISUAL_DESIGN_STUDIO, toolId: 'artgen' },
  [ChatMode.ENGRAVING_IMAGE_CREATOR]: { hub: ChatMode.VISUAL_DESIGN_STUDIO, toolId: 'engraving' },
  [ChatMode.AUTONOMOUS_VIRAL_FACTORY]: { hub: ChatMode.SOCIAL_CONTENT_FACTORY, toolId: 'viral_factory' },
  [ChatMode.AUTONOMOUS_COOKING_STUDIO]: { hub: ChatMode.SOCIAL_CONTENT_FACTORY, toolId: 'cooking_agent' },
  [ChatMode.AUTO_SHORTS_FACTORY]: { hub: ChatMode.SOCIAL_CONTENT_FACTORY, toolId: 'moneyprinter' },
  [ChatMode.FREE_CHANNEL_AUTOMATION_STUDIO]: { hub: ChatMode.SOCIAL_CONTENT_FACTORY, toolId: 'tubeflow' },
  [ChatMode.CLIPSHIELD_STUDIO]: { hub: ChatMode.SOCIAL_CONTENT_FACTORY, toolId: 'clipshield' },
  [ChatMode.SOCIAL_MEDIA_AGENT_TEAM]: { hub: ChatMode.GROWTH_MARKETING_MATRIX, toolId: 'agentops' },
  [ChatMode.ULTRON_AI_STUDIO]: { hub: ChatMode.AUTOMATION_ENGINEERING_LAB, toolId: 'ultronai' },
  [ChatMode.OKAPI_LOCALIZATION_STUDIO]: { hub: ChatMode.AUTOMATION_ENGINEERING_LAB, toolId: 'okapi' },
  [ChatMode.AI_TOOLS_DIRECTORY]: { hub: ChatMode.AUTOMATION_ENGINEERING_LAB, toolId: 'aitools' },
  [ChatMode.PHYSICAL_KEY_NOTCH_SIMULATOR]: { hub: ChatMode.AUTOMATION_ENGINEERING_LAB, toolId: 'keycad' },
  [ChatMode.RACK_CAD_STUDIO]: { hub: ChatMode.AUTOMATION_ENGINEERING_LAB, toolId: 'rackcad' },
  [ChatMode.CYBER_SECURITY_STUDIO]: { hub: ChatMode.AUTOMATION_ENGINEERING_LAB, toolId: 'cybershield' },
  [ChatMode.API_ANYTHING_STUDIO]: { hub: ChatMode.AUTOMATION_ENGINEERING_LAB, toolId: 'apianything' },
  [ChatMode.CUTOUT_ANIMATION_STUDIO]: { hub: ChatMode.VIDEO_PRO_SUITE, toolId: 'cutoutanim' },
  [ChatMode.TRUEARTAVATAR_VDQ_STUDIO]: { hub: ChatMode.SOCIAL_CONTENT_FACTORY, toolId: 'vdq' },
  [ChatMode.FPV_SIMULATOR]: { hub: ChatMode.VIRTUAL_SPATIAL_REALITY, toolId: 'fpv' },
};

const UnifiedHub: React.FC<UnifiedHubProps> = ({
  mode,
  onBack,
  onNavigate,
  isSending,
  onGenerateDesign,
  onMusicTask,
  onVocalFeedback,
  onContentCopyTask,
  addMessage,
  messages,
  onGenerateVideo,
}) => {
  const redirect = LEGACY_MODE_REDIRECT[mode];
  const effectiveMode = redirect?.hub ?? mode;
  const [activeSubTool, setActiveSubTool] = useState<string | null>(redirect?.toolId ?? null);
  const [toolFilter, setToolFilter] = useState<string>('');

  useEffect(() => {
    const nextRedirect = LEGACY_MODE_REDIRECT[mode];
    setActiveSubTool(nextRedirect?.toolId ?? null);
    setToolFilter('');
  }, [mode]);

  const hubTools: Record<string, HubTool[]> = {
    [ChatMode.VIDEO_PRO_SUITE]: [
      { id: 'trueartvidpro', name: 'trueartvidpro', subtitle: '12 YAML/Markdown agent video pipelines, 25 BaseTool modules, NASA/Wikimedia archive grounding, Ken Burns compositor & FFmpeg MP4 render', category: 'Agent Production', icon: <Film className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#0ea5e9', component: <TrueArtVidProStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'trueartavatars', name: 'TrueArtAvatarS', subtitle: 'Fountain, FDX XML, OSF screenplay editor, Beat Board, Index Cards, Stripboard, Revision Colors & PDF Sheet', category: 'Screenwriting', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <TrueArtAvatarSStudio onBack={() => setActiveSubTool(null)} onNavigate={onNavigate} /> },
      { id: 'trueartavatartvs', name: 'TrueArtAvatarTVS', subtitle: 'All-in-one multi-cam live switcher (16:9 & 9:16), NDI/PTZ, Chroma Key, Instant Replay, Scoreboard, 6-ch Mixer & 5-Link Bonding', category: 'Live Switcher', icon: <Radio className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#e11d48', component: <TrueArtAvatarTvsStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'cinepro', name: 'TrueArtAvatar CinePro', subtitle: '12-stage film production studio: script, cast, shoot plotter, LUT post, dubs & release', category: 'Cinema', icon: <Clapperboard className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <CinemaStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'cineflow', name: 'TrueArtAvatar CineFlow', subtitle: 'AI shot list breakdown, storyboard director & cinematic video generation', category: 'Cinema', icon: <Film className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#e11d48', component: <TrueArtMovieFlowStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'opensource_screen', name: 'TrueArtAvatar ScreenCam', subtitle: 'GPU-accelerated screen recorder, AI demo generator & watermark-free canvas', category: 'Capture', icon: <Monitor className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <OpenScreenStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'hypermotion', name: 'TrueArtAvatar HyperCodec', subtitle: 'Deterministic HTML5 clip timeline, static linter & FFmpeg MP4/WebM compiler', category: 'Render', icon: <Video className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <HyperMotionVideoStudio /> },
      { id: 'mediaops', name: 'TrueArtAvatar MediaOps', subtitle: 'Broadcast newsroom automation & multi-stage switcher', category: 'Broadcast', icon: <Radio className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#e11d48', component: <MediaOpsStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'vibemotion', name: 'TrueArtAvatar VibeKin', subtitle: 'Cinematic camera kinematics & motion synthesis', category: 'Motion', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#fb7185', component: <VibeMotionStudio onBack={() => setActiveSubTool(null)} onGenerate={onGenerateVideo as any} isSending={isSending} /> },
      { id: 'videogen', name: 'TrueArtAvatar VidGen', subtitle: 'Multi-engine cinematic text-to-video & physics generator', category: 'Generative', icon: <Film className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <LatestAIVideoGeneratorStudio onBack={() => setActiveSubTool(null)} onGenerate={onGenerateVideo as any} isSending={isSending} /> },
      { id: 'flick', name: 'TrueArtAvatar CodeVid', subtitle: 'Programmatic code-to-video motion generator', category: 'Code Video', icon: <PlaySquare className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <RemotionFlickStudio onBack={() => setActiveSubTool(null)} onNavigateToSpeedRamp={() => setActiveSubTool('speedramp')} /> },
      { id: 'speedramp', name: 'TrueArtAvatar SpeedFX', subtitle: 'Dynamic velocity curves, optical flow & keyframes', category: 'VFX', icon: <Gauge className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#a855f7', component: <SpeedRampingStudio onBack={() => setActiveSubTool(null)} onNavigateToRemotion={() => setActiveSubTool('flick')} /> },
      { id: 'autoae', name: 'TrueArtAvatar MotionAE', subtitle: 'Kinetic overlays, title templates & particle FX', category: 'Motion', icon: <Zap className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <AutoAEStudio /> },
      { id: 'cosmos', name: 'TrueArtAvatar Cosmos3D', subtitle: 'Spatial camera tracking & world-space coordinates', category: '3D Spatial', icon: <Cuboid className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <CosmosStudio /> },
      { id: 'sora', name: 'TrueArtAvatar WorldSim', subtitle: 'High-definition physical world generative video', category: 'Generative', icon: <Video className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#8b5cf6', component: <SoraStudio /> },
      { id: 'veo', name: 'TrueArtAvatar CineHD', subtitle: '1080p high-fidelity cinematic video pipeline', category: 'Generative', icon: <Tv className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#3b82f6', component: <VeoStudio /> },
      { id: 'kling', name: 'TrueArtAvatar PhysVid', subtitle: 'Up to 2-minute dynamic simulation & kinematics', category: 'Generative', icon: <Film className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <KlingStudio /> },
      { id: 'runway', name: 'TrueArtAvatar MotionFX', subtitle: 'Motion brush control & camera trajectories', category: 'VFX', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#14b8a6', component: <RunwayStudio /> },
      { id: 'heygen', name: 'TrueArtAvatar TwinCast', subtitle: 'Talking head video & 120+ language lip sync', category: 'Presenters', icon: <Camera className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <HeyGenStudio /> },
      { id: 'synthesia', name: 'TrueArtAvatar SlideCast', subtitle: 'Enterprise training & presentation presenters', category: 'Presenters', icon: <Tv className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#0ea5e9', component: <SynthesiaStudio /> },
      { id: 'cinematography', name: 'TrueArtAvatar CineCraft', subtitle: 'Lighting designer, camera rigs & technical breakdowns', category: 'Cinema', icon: <Clapperboard className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#4f46e5', component: <CinematographyMasteryStudio /> },
      { id: 'cutoutanim', name: 'TrueArtAvatar CutoutAnim', subtitle: '2D vector cutout puppet animation, bone rigging, timeline keyframing & neural voiceover sync for reels', category: 'Animation', icon: <Layers className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <CutoutAnimationStudio onBack={() => setActiveSubTool(null)} /> },
    ],
    [ChatMode.AUDIO_VOICE_LAB]: [
      { id: 'trueavatarm', name: 'TrueAvatarM Master', subtitle: 'AI track mastering, EQ balancing, YouTube loudness normalization (-14 LUFS) & seamless mix compilation', category: 'Mastering', icon: <Sliders className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <TrueAvatarMStudio onBack={() => setActiveSubTool(null)} onNavigate={onNavigate} /> },
      { id: 'voicetts', name: 'TrueArtAvatar VoiceTTS', subtitle: 'Neural multi-voice speech synthesis, speed/pitch control & saved WAV scripts', category: 'Speech', icon: <Volume2 className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <PocketTtsStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'chordlab', name: 'TrueArtAvatar ChordLab', subtitle: 'Interactive fretboard, piano, 6-track backing band, tab player & tuner', category: 'Theory & Practice', icon: <Music className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#8b5cf6', component: <TrueArtAvatarMusicStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'vocalcoach', name: 'TrueArtAvatar VocalCoach', subtitle: 'Sargam & alankar vocal drills, real-time pitch meter & daily practice streaks', category: 'Vocals', icon: <Headphones className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <TrueArtVocalPracticeStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'vocalremover', name: 'TrueArtAvatar VocSplit', subtitle: 'Isolate vocals, bass, drums & instruments with AI', category: 'Stem Split', icon: <Music className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <VocalRemoverStudio onBack={() => setActiveSubTool(null)} onNavigateToAudioStudio={() => setActiveSubTool('audiostudio')} /> },
      { id: 'audiostudio', name: 'TrueArtAvatar MasterDSP', subtitle: '10-band graphic EQ, compressor & spatial limiter', category: 'Mastering', icon: <Sliders className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#d946ef', component: <AudioStudio /> },
      { id: 'musiccomposer', name: 'TrueArtAvatar Composer', subtitle: 'Multi-genre harmonic song generator with chords', category: 'Composition', icon: <Headphones className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#8b5cf6', component: <MusicComposer onGenerate={onMusicTask as any} onVocalFeedback={onVocalFeedback as any} /> },
      { id: 'musicstudio', name: 'TrueArtAvatar TrackDAW', subtitle: 'Virtual DAW tracking & microphone input polish', category: 'DAW', icon: <Mic2 className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <MusicStudio isSending={isSending} /> },
      { id: 'adobepodcast', name: 'TrueArtAvatar PodClean', subtitle: 'Studio-grade neural voice enhancement & denoiser', category: 'Speech', icon: <Mic className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <AdobePodcastStudio /> },
      { id: 'karaoke', name: 'TrueArtAvatar KaraokeFX', subtitle: 'Synchronized lyric subtitles & instrumental track', category: 'Vocals', icon: <Music className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <KaraokeStudio /> },
      { id: 'udio', name: 'TrueArtAvatar SongGen', subtitle: 'Complete song maker: lyrics, singer vocals, BGM mixer, chorus harmony stack & WAV/MIDI/LRC export', category: 'Composition', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <UdioStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'voicecloner', name: 'TrueArtAvatar VoiceClone', subtitle: 'Clone speaker voice from 30 seconds audio sample', category: 'Speech', icon: <Mic className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#d946ef', component: <VoiceClonerStudio /> },
    ],
    [ChatMode.VISUAL_DESIGN_STUDIO]: [
      { id: 'photopro', name: 'TrueArtAvatar PhotoPro', subtitle: 'AI headshots, interactive DSLR Camera Simulator, Histogram, Exposure Triangle & Ray Optics', category: 'Photography', icon: <Camera className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <TrueArtPortraitPhotoStudio onBack={() => setActiveSubTool(null)} onNavigate={onNavigate} /> },
      { id: 'vectorsvg', name: 'TrueArtAvatar VectorSVG', subtitle: '2048px raster-to-SVG tracer, CAD/diagram modes, semantic layer tree & Bezier optimizer', category: 'Vector', icon: <Layers className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#4f46e5', component: <UnlimitedSvgStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'artgen', name: 'TrueArtAvatar ArtGen', subtitle: 'AI artwork generator, prompt enhancer, pro sketch canvas & upscaler', category: 'Generation', icon: <Palette className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#9333ea', component: <ArtmaIoStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'engraving', name: 'TrueArtAvatar EngraveCAM', subtitle: 'Laser dithering, vector halftone/crosshatch, GRBL G-code, DXF & 3D STL', category: 'CAM & Laser', icon: <Box className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <EngravingImageStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'imagehub', name: 'TrueArtAvatar ImageHub', subtitle: 'Multi-model generator, TypoGen & CanvasRT real-time', category: 'Generation', icon: <Palette className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#a855f7', component: <ImageHubStudio /> },
      { id: 'caricature', name: 'TrueArtAvatar ToonLab', subtitle: '12 world-class editorial caricature styles', category: 'Illustration', icon: <Wand2 className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#c084fc', component: <CaricatureStudio onBack={() => setActiveSubTool(null)} onGenerate={(p) => onGenerateDesign?.({ task: 'caricature', data: p })} /> },
      { id: 'creatorview', name: 'TrueArtAvatar VectorLab', subtitle: 'Node-based layout, vector logos & asset compositor', category: 'Vector', icon: <Layers className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <DesignStudio onGenerate={onGenerateDesign as any} isSending={isSending} messages={messages} /> },
      { id: 'autodraw', name: 'TrueArtAvatar SketchAI', subtitle: 'Smart sketch-to-glyph symbol recognition', category: 'Illustration', icon: <Brush className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ec4899', component: <AutoDrawStudio isSending={!!isSending} onSuggest={() => {}} onFinalize={(img) => addMessage?.({ id: Date.now().toString(), role: 'model', images: [img], text: 'Drawing refined!' })} /> },
      { id: 'trueartavatar', name: 'TrueArtAvatar PortraitAI', subtitle: 'Hyper-stylized avatar & portrait illustration', category: 'Illustration', icon: <Camera className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <TrueArtAvatar onGenerate={(p: any) => onGenerateDesign?.({ task: 'generate', data: p })} isSending={isSending} addMessage={addMessage as any} /> },
      { id: 'magnific', name: 'TrueArtAvatar UpScale4K', subtitle: 'Hallucinatory 4K detail enhancement & texture fix', category: 'Enhance', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <MagnificStudio /> },
      { id: 'magiceraser', name: 'TrueArtAvatar MaskErase', subtitle: 'Context-aware neural fill and unwanted subject wipe', category: 'Retouch', icon: <Brush className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <MagicEraserStudio /> },
      { id: 'uizard', name: 'TrueArtAvatar UIProto', subtitle: 'Screenshot to responsive mobile & web layout design', category: 'UI Design', icon: <Layers className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#3b82f6', component: <UizardStudio /> },
    ],
    [ChatMode.SOCIAL_CONTENT_FACTORY]: [
      { id: 'ytmcp', name: 'TrueArtAvatar ChannelMCP', subtitle: 'Custom MCP server, public channel video analyzer, live trending Shorts radar & next title, hook and description writer', category: 'MCP Autopilot', icon: <Bot className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ef4444', component: <YouTubeMcpStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'vdq', name: 'trueartavatarvdq', subtitle: 'Keyword research, daily ideas, outliers/VPH, SEO scorecard, bulk SEO, tag inspector, thumbnail composer, competitor tracker & AI coach', category: 'Growth & SEO', icon: <TrendingUp className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#2563eb', component: <TrueArtAvatarVdqStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'tubeflow', name: 'TrueArtAvatar TubeFlow', subtitle: '5-step free-tier channel stack: ScriptCore, VoiceTTS, WhiskArt, CutLine & ThumbCraft', category: 'Channel Stack', icon: <PlaySquare className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <TubeFlowStudio onBack={() => setActiveSubTool(null)} onNavigate={onNavigate} /> },
      { id: 'moneyprinter', name: 'TrueArtAvatar AutoShorts', subtitle: 'AI scripts, stock B-roll pool, neural TTS, SRT & FFmpeg MP4 render', category: 'Shorts Synth', icon: <Zap className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#0ea5e9', component: <MoneyPrinterTurboStudio onBack={() => setActiveSubTool(null)} onNavigateToYouTube={() => setActiveSubTool('ytchannel')} onNavigateToRankChief={() => onNavigate(ChatMode.GROWTH_MARKETING_MATRIX)} onNavigateToCommandLine={() => onNavigate(ChatMode.AUTOMATION_ENGINEERING_LAB)} /> },
      { id: 'viral_factory', name: 'TrueArtAvatar ViralGen', subtitle: '24/7 automated faceless video production, ShortsLab & thread ingestion', category: 'Faceless Auto', icon: <Flame className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f43f5e', component: <AutonomousViralFactory onBack={() => setActiveSubTool(null)} /> },
      { id: 'cooking_agent', name: 'TrueArtAvatar ChefAI', subtitle: '8-stage YouTube automation skill: outlier research, SSML/SRT scripts, FFmpeg LUFS, packaging & policy gate', category: 'Niche Agent', icon: <ChefHat className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f97316', component: <AutonomousCookingStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'ytchannel', name: 'TrueArtAvatar ChannelOps', subtitle: 'Automated video publishing, title optimizer & metadata', category: 'Channel Ops', icon: <PlaySquare className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ef4444', component: <YouTubeChannelStudio onBack={() => setActiveSubTool(null)} onNavigateToAlgorithmStandards={() => setActiveSubTool('ytalgo')} /> },
      { id: 'ytagent', name: 'TrueArtAvatar ClipAgent', subtitle: 'Ingest and repurpose long-form videos into viral clips', category: 'Repurpose', icon: <PlaySquare className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#dc2626', component: <YouTubeAgentSkillsStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'ytalgo', name: 'TrueArtAvatar AlgoLab', subtitle: 'CTR benchmarks, retention graphs & thumbnail grading', category: 'Analytics', icon: <TrendingUp className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#8b5cf6', component: <YouTubeAlgorithmStudio onBack={() => setActiveSubTool(null)} onNavigateToYouTubeStudio={() => setActiveSubTool('ytchannel')} /> },
      { id: 'contentcopy', name: 'TrueArtAvatar CopyHook', subtitle: 'Hook formulas, retention pacing & call-to-actions', category: 'Scripting', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <ContentCopyStudio onGenerate={onContentCopyTask as any} isSending={isSending} /> },
      { id: 'scripttoscreen', name: 'TrueArtAvatar Script2Vid', subtitle: 'Automated storyboard, scene B-roll prompts & assembly', category: 'Assembly', icon: <Wand2 className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#8b5cf6', component: <ScriptToScreenStudio /> },
      { id: 'smartreframer', name: 'TrueArtAvatar Reframe916', subtitle: 'Intelligent subject tracking 16:9 to 9:16 vertical crop', category: 'Repurpose', icon: <Zap className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <SmartReframingStudio /> },
      { id: 'clipshield', name: 'Trueartavataryt ClipShield', subtitle: '9-layer audio pitch shift, acoustic EQ notch, temporal noise injection & copyright match bypass', category: 'Shield', icon: <ShieldCheck className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <ClipShieldStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'autocaption', name: 'TrueArtAvatar KineticCap', subtitle: 'Burn animated word-by-word subtitles onto video clips', category: 'Captions', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <AutoCaptionStudio /> },
    ],
    [ChatMode.GROWTH_MARKETING_MATRIX]: [
      { id: 'agentops', name: 'TrueArtAvatar AgentOps', subtitle: 'Multi-agent social orchestrator, trend research, draft gate & CRM lead triage', category: 'Agent Team', icon: <Users className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#38bdf8', component: <SocialMediaAgentTeamStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'adhub', name: 'TrueArtAvatar AdsHub', subtitle: 'Unified social, short-form, and search campaign manager', category: 'Campaigns', icon: <Target className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#3b82f6', component: <AdHubStudio /> },
      { id: 'rankchief', name: 'TrueArtAvatar RankSEO', subtitle: 'Full SERP audit, competitor gap analysis & keyword matrix', category: 'SEO', icon: <TrendingUp className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#2563eb', component: <RankChiefStudio onBack={() => setActiveSubTool(null)} onNavigateToRemotion={() => onNavigate(ChatMode.VIDEO_PRO_SUITE)} /> },
      { id: 'inflame', name: 'TrueArtAvatar CreatorUGC', subtitle: 'High-converting viral hooks, briefs & creator matchmaking', category: 'Creator UGC', icon: <Flame className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f97316', component: <InflameAIStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'campaign', name: 'TrueArtAvatar CampMX', subtitle: 'Automate creative generation and A/B ad split testing', category: 'Automation', icon: <Megaphone className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#eab308', component: <CampaignAutoStudio onBack={() => setActiveSubTool(null)} onNavigateToPaperclip={() => onNavigate(ChatMode.AUTOMATION_ENGINEERING_LAB)} /> },
      { id: 'adcreative', name: 'TrueArtAvatar AdFX', subtitle: 'Dynamic display banners with high-CTR typography', category: 'Creatives', icon: <Image className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <AdCreativeStudio isSending={isSending} onGenerate={(brief) => onGenerateDesign?.({ task: 'banner', data: brief })} /> },
    ],
    [ChatMode.AUTOMATION_ENGINEERING_LAB]: [
      { id: 'apianything', name: 'TrueArtAvatar ApiAnything', subtitle: 'Turn any website into an agent-callable API with layered codecs, credential scrubbing, MCP tools, CLI & self-healing', category: 'API Bridge', icon: <Globe className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <ApiAnythingStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'cybershield', name: 'TrueArtAvatar CyberShield', subtitle: 'Active WAF, rate limiting, Origin CSRF guard, SSRF blocking, scrypt admin gate & verification lab', category: 'Cybersecurity', icon: <ShieldCheck className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <CyberSecurityStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'ultronai', name: 'TrueArtAvatar UltronAI', subtitle: '8-step autonomous operator: VoiceTTS, MemVault, VidChannel, CalendarOps & Stocks', category: 'Operator', icon: <Bot className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <UltronAIStudio onBack={() => setActiveSubTool(null)} onNavigate={onNavigate} /> },
      { id: 'okapi', name: 'TrueArtAvatar Okapi', subtitle: 'Rainbow pipeline, XLIFF 1.2/2.0, TMX 1.4b, Ratel SRX 2.0, TBX glossary, CheckMate LQA & Tikal CLI', category: 'Localization', icon: <Layers className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#0ea5e9', component: <OkapiLocalizationStudio onBack={() => setActiveSubTool(null)} onNavigate={onNavigate} /> },
      { id: 'aitools', name: 'TrueArtAvatar TaskDir', subtitle: '40+ modules, task matcher & monthly software stack budget calculator', category: 'Directory', icon: <Grid className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <AIToolsDirectoryStudio /> },
      { id: 'keycad', name: 'TrueArtAvatar KeyCAD', subtitle: 'Optical key notch caliper, pin-tumbler shear line simulator & MACS specs', category: 'Hardware CAD', icon: <KeyRound className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#38bdf8', component: <PhysicalKeyNotchSimulator onBack={() => setActiveSubTool(null)} /> },
      { id: 'rackcad', name: 'TrueArtAvatar RackCAD', subtitle: '3D scanned motherboard 1U/2U rackmount enclosure designer, CFD airflow & STEP/DXF exports', category: 'Hardware CAD', icon: <Box className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <RackMountEnclosureStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'cli', name: 'TrueArtAvatar TermCLI', subtitle: 'Direct terminal commands, scripts & system telemetry', category: 'Terminal', icon: <Terminal className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <CommandLineStudio onBack={() => setActiveSubTool(null)} onNavigateToCreatorTrio={() => onNavigate(ChatMode.SOCIAL_CONTENT_FACTORY)} /> },
      { id: 'devpik', name: 'TrueArtAvatar DevKit', subtitle: 'Regex tester, JSON formatter, base64 & token analyzers', category: 'Dev Tools', icon: <Code className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#10b981', component: <DevPikStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'paperclip', name: 'TrueArtAvatar SwarmOps', subtitle: 'Multi-agent goal decomposition & task automation', category: 'Agents', icon: <Bot className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#a855f7', component: <PaperclipStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'github', name: 'TrueArtAvatar RepoHub', subtitle: 'Branch management, commit tracking & CI/CD logs', category: 'Repositories', icon: <Code className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <GithubStudio /> },
      { id: 'format', name: 'TrueArtAvatar TranscodeMX', subtitle: 'ffprobe stream inspector, FFmpeg MP4/WebM/ProRes/GIF transcoder & trim/audio extraction', category: 'Media CLI', icon: <FileText className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <FormatConverterStudio /> },
      { id: 'cleanyourtv', name: 'TrueArtAvatar TVOps', subtitle: 'Wireless ADB debloater, StreamTV launcher, pixel repair & water eject', category: 'Device Ops', icon: <Tv className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#ef4444', component: <CleanYourTvStudio /> },
      { id: 'opal', name: 'TrueArtAvatar OpalCore', subtitle: 'Autonomous agent runtime & memory vector index', category: 'Runtime', icon: <Cpu className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#14b8a6', component: <OpalStudio /> },
      { id: 'spark', name: 'TrueArtAvatar SparkLab', subtitle: 'Sub-millisecond reasoning & context window analyzer', category: 'Reasoning', icon: <Sparkles className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#3b82f6', component: <GeminiSparkStudio /> },
    ],
    [ChatMode.VIRTUAL_SPATIAL_REALITY]: [
      { id: 'emulatorzone', name: 'TrueArtAvatar RetroEmu', subtitle: 'In-browser GBA, SNES, N64, Genesis, PS1 retro console engine', category: 'Emulation', icon: <Gamepad2 className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#f59e0b', component: <EmulatorGamesZoneStudio /> },
      { id: 'nuage', name: 'TrueArtAvatar CloudRig', subtitle: 'AAA game cloud streaming rig & path-traced telemetry simulation', category: 'Cloud Gaming', icon: <Cloud className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <NuageCloudGamingStudio /> },
      { id: 'lumispace', name: 'TrueArtAvatar Arch3D', subtitle: 'Photorealistic architectural interior & spatial rendering', category: '3D Spatial', icon: <Box className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#a855f7', component: <LumiSpaceStudio onBack={() => setActiveSubTool(null)} /> },
      { id: 'iphone', name: 'TrueArtAvatar MobLab', subtitle: 'Mobile screen inspector, simulator skin & responsive test', category: 'Mobile Sim', icon: <Smartphone className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#6366f1', component: <AppleIPhoneStudio onBack={() => setActiveSubTool(null)} onNavigateToYouTube={() => onNavigate(ChatMode.SOCIAL_CONTENT_FACTORY)} /> },
      { id: 'fpv', name: 'TrueArtAvatar FPVSim', subtitle: 'Browser-based FPV drone simulator, acro physics & flight school', category: 'Drone Sim', icon: <Compass className="w-7 h-7 text-white" strokeWidth={2.2} />, accentColor: '#06b6d4', component: <TrueArtAvatarFPVStudio /> },
    ],
  };

  const tools = useMemo(() => hubTools[effectiveMode] || [], [effectiveMode]);
  const meta = HUB_META[effectiveMode] || {
    title: `TrueArtAvatar • ${effectiveMode.replace(/_/g, ' ')}`,
    subtitle: 'Select any specialized TrueArtAvatar workspace module below.',
  };

  const filteredTools = useMemo(() => {
    const q = toolFilter.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [tools, toolFilter]);

  if (activeSubTool) {
    const tool = tools.find((t) => t.id === activeSubTool);
    if (tool?.component) {
      return (
        <div className="flex-1 flex flex-col min-h-0 h-full bg-[#050711]">
          <div className="px-4 py-2 border-b border-white/10 bg-[#080b18] flex items-center justify-between gap-3 shrink-0">
            <button
              onClick={() => setActiveSubTool(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 transition whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" />
              <span>Back to {meta.title}</span>
            </button>
            <div className="text-xs font-mono text-slate-400 truncate">
              <span className="text-slate-200 font-semibold">{tool.name}</span>
              <span className="mx-2 text-slate-600">/</span>
              <span>{tool.category}</span>
            </div>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto">{tool.component}</div>
        </div>
      );
    }
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] p-6 lg:p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto w-full">
        <header className="mb-7 pb-6 border-b border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <button
              onClick={onBack}
              className="text-slate-300 hover:text-white inline-flex items-center gap-2 transition-colors font-semibold text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" />
              <span>Back to StudioHub</span>
            </button>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={toolFilter}
                onChange={(e) => setToolFilter(e.target.value)}
                placeholder={`Filter ${tools.length} modules...`}
                className="w-full bg-[#0a0d1d] border border-white/10 rounded-lg pl-9 pr-8 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
              {toolFilter && (
                <button
                  onClick={() => setToolFilter('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Clear filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">
              {meta.title}
            </h1>
            <span className="text-xs font-mono text-indigo-300 tabular-nums">
              {filteredTools.length} / {tools.length} Modules
            </span>
          </div>
          <p className="text-slate-400 mt-1.5 text-xs sm:text-sm max-w-3xl">{meta.subtitle}</p>
        </header>

        {filteredTools.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0b0f20] p-10 text-center">
            <p className="text-sm font-semibold text-white mb-1">No modules matched "{toolFilter}"</p>
            <p className="text-xs text-slate-400 mb-4">Clear the filter to view all consolidated modules in {meta.title}.</p>
            <button
              onClick={() => setToolFilter('')}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition whitespace-nowrap shrink-0"
            >
              Show All {tools.length} Modules
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTools.map((tool) => (
              <button
                key={tool.id}
                onClick={() => setActiveSubTool(tool.id)}
                className="group relative p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#0e1227] to-[#070915] border border-white/10 hover:border-indigo-400/60 transition-all duration-300 text-left overflow-hidden shadow-xl hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-indigo-950/50 flex flex-col justify-between"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                <div className="absolute -inset-full bg-gradient-to-r from-transparent via-white/10 to-transparent -rotate-45 group-hover:translate-x-full duration-1000 transition-transform pointer-events-none" />

                <div>
                  <div className="flex items-start justify-between gap-3 mb-4 relative z-10">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300 shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${tool.accentColor}, #4f46e5)`,
                        boxShadow: `0 8px 20px -3px ${tool.accentColor}80, inset 0 1.5px 2px rgba(255,255,255,0.5)`,
                      }}
                    >
                      {tool.icon}
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 pt-1">
                      {tool.category}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white relative z-10 group-hover:text-cyan-300 transition-colors leading-tight">
                    {tool.name}
                  </h3>
                  <p className="text-slate-400 mt-1.5 text-xs relative z-10 leading-relaxed">
                    {tool.subtitle}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-indigo-400 text-xs font-semibold relative z-10 group-hover:text-cyan-300">
                  <span>Open Workspace</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UnifiedHub;
