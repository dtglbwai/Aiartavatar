import React from 'react';
import { ChatMode } from '../types';
import {
  Radio,
  Music,
  PlaySquare,
  Sparkles,
  Camera,
  Code,
  Zap,
  Box,
  Globe,
  Flame,
  Brush,
  Video,
  Eye,
  Film,
  TrendingUp,
  Smartphone,
  BarChart3,
  Terminal,
  Type,
  Tv,
  Target,
  Bot,
  Clapperboard,
  Gauge,
  Cuboid,
  Mic2,
  Database,
} from 'lucide-react';

export interface LegacyPipelineItem {
  label: string;
  mode: ChatMode;
  color: string;
  icon: React.ReactNode;
}

export const LEGACY_PIPELINES: LegacyPipelineItem[] = [
  { label: 'TrueArtAvatar MediaOps', icon: <Radio className="w-3.5 h-3.5 text-rose-400" />, mode: ChatMode.MEDIAOPS_STUDIO, color: 'hover:border-rose-400/50 hover:text-rose-200' },
  { label: 'TrueArtAvatar VocSplit', icon: <Music className="w-3.5 h-3.5 text-pink-400" />, mode: ChatMode.VOCAL_REMOVER_STUDIO, color: 'hover:border-pink-400/50 hover:text-pink-200' },
  { label: 'TrueArtAvatar ClipAgent', icon: <PlaySquare className="w-3.5 h-3.5 text-red-400" />, mode: ChatMode.YOUTUBE_AGENT_SKILLS_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
  { label: 'TrueArtAvatar FreeHub', icon: <Sparkles className="w-3.5 h-3.5 text-emerald-400" />, mode: ChatMode.AIFREEFOREVER_STUDIO, color: 'hover:border-emerald-400/50 hover:text-emerald-200' },
  { label: 'TrueArtAvatar OpticLab', icon: <Camera className="w-3.5 h-3.5 text-teal-400" />, mode: ChatMode.DEPTH_OF_FIELD_STUDIO, color: 'hover:border-teal-400/50 hover:text-teal-200' },
  { label: 'TrueArtAvatar DevKit', icon: <Code className="w-3.5 h-3.5 text-teal-400" />, mode: ChatMode.DEVPIK_STUDIO, color: 'hover:border-teal-400/50 hover:text-teal-200' },
  { label: 'TrueArtAvatar FastUtil', icon: <Zap className="w-3.5 h-3.5 text-blue-400" />, mode: ChatMode.ILOVEFASTTOOLS_STUDIO, color: 'hover:border-blue-400/50 hover:text-blue-200' },
  { label: 'TrueArtAvatar Arch3D', icon: <Box className="w-3.5 h-3.5 text-amber-400" />, mode: ChatMode.LUMISPACE_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
  { label: 'TrueArtAvatar FlowVid', icon: <PlaySquare className="w-3.5 h-3.5 text-red-400" />, mode: ChatMode.GOOGLE_FLOW_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
  { label: 'TrueArtAvatar RouteMX', icon: <Globe className="w-3.5 h-3.5 text-cyan-400" />, mode: ChatMode.OMNI_ROUTE_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
  { label: 'TrueArtAvatar CreatorUGC', icon: <Flame className="w-3.5 h-3.5 text-orange-400" />, mode: ChatMode.INFLAME_AI_STUDIO, color: 'hover:border-orange-400/50 hover:text-orange-200' },
  { label: 'TrueArtAvatar SketchAnim', icon: <Brush className="w-3.5 h-3.5 text-purple-400" />, mode: ChatMode.SKETCH_TO_ANIMATION_STUDIO, color: 'hover:border-purple-400/50 hover:text-purple-200' },
  { label: 'TrueArtAvatar VidGen', icon: <Video className="w-3.5 h-3.5 text-cyan-400" />, mode: ChatMode.LATEST_AI_VIDEO_GENERATOR_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
  { label: 'TrueArtAvatar VisionCV', icon: <Eye className="w-3.5 h-3.5 text-cyan-400" />, mode: ChatMode.NVIDIA_KIMODO_VISION_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
  { label: 'TrueArtAvatar AutoShorts', icon: <Film className="w-3.5 h-3.5 text-emerald-400" />, mode: ChatMode.MONEY_PRINTER_TURBO_STUDIO, color: 'hover:border-emerald-400/50 hover:text-emerald-200' },
  { label: 'TrueArtAvatar RankSEO', icon: <TrendingUp className="w-3.5 h-3.5 text-blue-400" />, mode: ChatMode.RANKCHIEF_STUDIO, color: 'hover:border-blue-400/50 hover:text-blue-200' },
  { label: 'TrueArtAvatar MobLab', icon: <Smartphone className="w-3.5 h-3.5 text-amber-400" />, mode: ChatMode.APPLE_IPHONE_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
  { label: 'TrueArtAvatar AlgoLab', icon: <BarChart3 className="w-3.5 h-3.5 text-red-400" />, mode: ChatMode.YOUTUBE_ALGORITHM_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
  { label: 'TrueArtAvatar ChannelOps', icon: <PlaySquare className="w-3.5 h-3.5 text-red-400" />, mode: ChatMode.YOUTUBE_CHANNEL_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
  { label: 'TrueArtAvatar TermCLI', icon: <Terminal className="w-3.5 h-3.5 text-cyan-400" />, mode: ChatMode.COMMAND_LINE_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
  { label: 'TrueArtAvatar TypeFX', icon: <Type className="w-3.5 h-3.5 text-purple-400" />, mode: ChatMode.AESTHETIC_FONT_STUDIO, color: 'hover:border-purple-400/50 hover:text-purple-200' },
  { label: 'TrueArtAvatar LiveTV', icon: <Tv className="w-3.5 h-3.5 text-rose-400" />, mode: ChatMode.CREATOR_TV_STUDIO, color: 'hover:border-rose-400/50 hover:text-rose-200' },
  { label: 'TrueArtAvatar CampMX', icon: <Target className="w-3.5 h-3.5 text-amber-400" />, mode: ChatMode.CAMPAIGN_AUTO_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
  { label: 'TrueArtAvatar SwarmOps', icon: <Bot className="w-3.5 h-3.5 text-pink-400" />, mode: ChatMode.PAPERCLIP_STUDIO, color: 'hover:border-pink-400/50 hover:text-pink-200' },
  { label: 'TrueArtAvatar CodeVid', icon: <Clapperboard className="w-3.5 h-3.5 text-indigo-400" />, mode: ChatMode.REMOTION_FLICK_STUDIO, color: 'hover:border-indigo-400/50 hover:text-indigo-200' },
  { label: 'TrueArtAvatar SpeedFX', icon: <Gauge className="w-3.5 h-3.5 text-purple-400" />, mode: ChatMode.SPEED_RAMPING_STUDIO, color: 'hover:border-purple-400/50 hover:text-purple-200' },
  { label: 'TrueArtAvatar Cosmos3D', icon: <Cuboid className="w-3.5 h-3.5 text-amber-400" />, mode: ChatMode.COSMOS_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
  { label: 'TrueArtAvatar VoiceLab', icon: <Mic2 className="w-3.5 h-3.5 text-emerald-400" />, mode: ChatMode.VOICE_AUDIO_STUDIO, color: 'hover:border-emerald-400/50 hover:text-emerald-200' },
  { label: 'TrueArtAvatar StockVault', icon: <Database className="w-3.5 h-3.5 text-teal-400" />, mode: ChatMode.PIXABAY_MEDIA_STUDIO, color: 'hover:border-teal-400/50 hover:text-teal-200' },
];
