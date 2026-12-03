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
  { label: 'MediaOps Broadcast', icon: <Radio className="w-3.5 h-3.5 text-rose-400" />, mode: ChatMode.MEDIAOPS_STUDIO, color: 'hover:border-rose-400/50 hover:text-rose-200' },
  { label: 'VocalLab Pro', icon: <Music className="w-3.5 h-3.5 text-pink-400" />, mode: ChatMode.VOCAL_REMOVER_STUDIO, color: 'hover:border-pink-400/50 hover:text-pink-200' },
  { label: 'Video Agent', icon: <PlaySquare className="w-3.5 h-3.5 text-red-400" />, mode: ChatMode.YOUTUBE_AGENT_SKILLS_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
  { label: 'Free AI Hub', icon: <Sparkles className="w-3.5 h-3.5 text-emerald-400" />, mode: ChatMode.AIFREEFOREVER_STUDIO, color: 'hover:border-emerald-400/50 hover:text-emerald-200' },
  { label: 'Optical Lab', icon: <Camera className="w-3.5 h-3.5 text-teal-400" />, mode: ChatMode.DEPTH_OF_FIELD_STUDIO, color: 'hover:border-teal-400/50 hover:text-teal-200' },
  { label: 'DevSuite Pro', icon: <Code className="w-3.5 h-3.5 text-teal-400" />, mode: ChatMode.DEVPIK_STUDIO, color: 'hover:border-teal-400/50 hover:text-teal-200' },
  { label: 'FastTools', icon: <Zap className="w-3.5 h-3.5 text-blue-400" />, mode: ChatMode.ILOVEFASTTOOLS_STUDIO, color: 'hover:border-blue-400/50 hover:text-blue-200' },
  { label: 'Spatial Studio', icon: <Box className="w-3.5 h-3.5 text-amber-400" />, mode: ChatMode.LUMISPACE_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
  { label: 'Flow Motion', icon: <PlaySquare className="w-3.5 h-3.5 text-red-400" />, mode: ChatMode.GOOGLE_FLOW_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
  { label: 'Route Matrix', icon: <Globe className="w-3.5 h-3.5 text-cyan-400" />, mode: ChatMode.OMNI_ROUTE_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
  { label: 'Creator Hub', icon: <Flame className="w-3.5 h-3.5 text-orange-400" />, mode: ChatMode.INFLAME_AI_STUDIO, color: 'hover:border-orange-400/50 hover:text-orange-200' },
  { label: 'Animate Sketch', icon: <Brush className="w-3.5 h-3.5 text-purple-400" />, mode: ChatMode.SKETCH_TO_ANIMATION_STUDIO, color: 'hover:border-purple-400/50 hover:text-purple-200' },
  { label: 'VideoGen AI', icon: <Video className="w-3.5 h-3.5 text-cyan-400" />, mode: ChatMode.LATEST_AI_VIDEO_GENERATOR_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
  { label: 'Vision Engine', icon: <Eye className="w-3.5 h-3.5 text-cyan-400" />, mode: ChatMode.NVIDIA_KIMODO_VISION_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
  { label: 'AutoShorts Factory', icon: <Film className="w-3.5 h-3.5 text-emerald-400" />, mode: ChatMode.MONEY_PRINTER_TURBO_STUDIO, color: 'hover:border-emerald-400/50 hover:text-emerald-200' },
  { label: 'Enterprise SEO', icon: <TrendingUp className="w-3.5 h-3.5 text-blue-400" />, mode: ChatMode.RANKCHIEF_STUDIO, color: 'hover:border-blue-400/50 hover:text-blue-200' },
  { label: 'Device Lab', icon: <Smartphone className="w-3.5 h-3.5 text-amber-400" />, mode: ChatMode.APPLE_IPHONE_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
  { label: 'Algorithm Lab', icon: <BarChart3 className="w-3.5 h-3.5 text-red-400" />, mode: ChatMode.YOUTUBE_ALGORITHM_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
  { label: 'Channel Commander', icon: <PlaySquare className="w-3.5 h-3.5 text-red-400" />, mode: ChatMode.YOUTUBE_CHANNEL_STUDIO, color: 'hover:border-red-400/50 hover:text-red-200' },
  { label: 'CLI Terminal', icon: <Terminal className="w-3.5 h-3.5 text-cyan-400" />, mode: ChatMode.COMMAND_LINE_STUDIO, color: 'hover:border-cyan-400/50 hover:text-cyan-200' },
  { label: 'Typography Studio', icon: <Type className="w-3.5 h-3.5 text-purple-400" />, mode: ChatMode.AESTHETIC_FONT_STUDIO, color: 'hover:border-purple-400/50 hover:text-purple-200' },
  { label: 'Live TV & Vlog', icon: <Tv className="w-3.5 h-3.5 text-rose-400" />, mode: ChatMode.CREATOR_TV_STUDIO, color: 'hover:border-rose-400/50 hover:text-rose-200' },
  { label: 'Ad Campaign', icon: <Target className="w-3.5 h-3.5 text-amber-400" />, mode: ChatMode.CAMPAIGN_AUTO_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
  { label: 'Multi-Agent Swarm', icon: <Bot className="w-3.5 h-3.5 text-pink-400" />, mode: ChatMode.PAPERCLIP_STUDIO, color: 'hover:border-pink-400/50 hover:text-pink-200' },
  { label: 'Programmatic Motion', icon: <Clapperboard className="w-3.5 h-3.5 text-indigo-400" />, mode: ChatMode.REMOTION_FLICK_STUDIO, color: 'hover:border-indigo-400/50 hover:text-indigo-200' },
  { label: 'Speed Ramp Pro', icon: <Gauge className="w-3.5 h-3.5 text-purple-400" />, mode: ChatMode.SPEED_RAMPING_STUDIO, color: 'hover:border-purple-400/50 hover:text-purple-200' },
  { label: '3D Spatial Assets', icon: <Cuboid className="w-3.5 h-3.5 text-amber-400" />, mode: ChatMode.COSMOS_STUDIO, color: 'hover:border-amber-400/50 hover:text-amber-200' },
  { label: 'Voice & Audio Lab', icon: <Mic2 className="w-3.5 h-3.5 text-emerald-400" />, mode: ChatMode.VOICE_AUDIO_STUDIO, color: 'hover:border-emerald-400/50 hover:text-emerald-200' },
  { label: '4K Media Vault', icon: <Database className="w-3.5 h-3.5 text-teal-400" />, mode: ChatMode.PIXABAY_MEDIA_STUDIO, color: 'hover:border-teal-400/50 hover:text-teal-200' },
];
