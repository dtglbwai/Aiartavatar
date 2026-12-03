import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Sparkles,
  Sliders,
  Filter,
  Layers,
  Star,
  ExternalLink,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  TrendingUp,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronRight,
  Flame,
  Zap,
  Globe,
  Tag,
  ArrowRight,
  Cpu,
  Video,
  Music,
  Code2,
  Palette,
  FileText,
  BarChart3,
  Box,
  Share2,
  RefreshCw,
  HelpCircle,
  ThumbsUp,
  X,
  Send,
  SlidersHorizontal,
  ArrowUpDown,
  Laptop,
  Check,
  AlertTriangle,
  Lightbulb,
  Gamepad2,
  Headphones,
} from 'lucide-react';
import { geminiService } from '../services/geminiService';

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Video & Cinema':
      return <Video className="w-5 h-5 text-rose-300" strokeWidth={2.2} />;
    case 'Audio & Music':
      return <Headphones className="w-5 h-5 text-pink-300" strokeWidth={2.2} />;
    case 'Design & Images':
      return <Palette className="w-5 h-5 text-purple-300" strokeWidth={2.2} />;
    case 'Coding & Dev':
      return <Code2 className="w-5 h-5 text-emerald-300" strokeWidth={2.2} />;
    case 'Writing & SEO':
      return <FileText className="w-5 h-5 text-cyan-300" strokeWidth={2.2} />;
    case 'Business & Productivity':
      return <BarChart3 className="w-5 h-5 text-blue-300" strokeWidth={2.2} />;
    case '3D & Spatial':
      return <Box className="w-5 h-5 text-amber-300" strokeWidth={2.2} />;
    case 'Gaming & Cloud':
      return <Gamepad2 className="w-5 h-5 text-orange-300" strokeWidth={2.2} />;
    default:
      return <Sparkles className="w-5 h-5 text-indigo-300" strokeWidth={2.2} />;
  }
};

const getCategoryGradient = (category: string) => {
  switch (category) {
    case 'Video & Cinema':
      return 'linear-gradient(135deg, #f43f5e, #9f1239)';
    case 'Audio & Music':
      return 'linear-gradient(135deg, #ec4899, #831843)';
    case 'Design & Images':
      return 'linear-gradient(135deg, #a855f7, #581c87)';
    case 'Coding & Dev':
      return 'linear-gradient(135deg, #10b981, #064e3b)';
    case 'Writing & SEO':
      return 'linear-gradient(135deg, #06b6d4, #164e63)';
    case 'Business & Productivity':
      return 'linear-gradient(135deg, #3b82f6, #1e3a8a)';
    case '3D & Spatial':
      return 'linear-gradient(135deg, #f59e0b, #78350f)';
    case 'Gaming & Cloud':
      return 'linear-gradient(135deg, #f97316, #7c2d12)';
    default:
      return 'linear-gradient(135deg, #6366f1, #312e81)';
  }
};

export interface AITool {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: 'Video & Cinema' | 'Audio & Music' | 'Design & Images' | 'Coding & Dev' | 'Writing & SEO' | 'Business & Productivity' | '3D & Spatial' | 'Research & Agents';
  pricing: 'Free' | 'Freemium' | 'Free Trial' | 'Paid' | 'Open Source';
  priceMonthly: number; // in USD
  rating: number; // out of 5
  reviewCount: number;
  upvotes: number;
  releaseDate: string; // YYYY-MM
  platforms: string[];
  tasks: string[];
  url: string;
  featured?: boolean;
  pros: string[];
  cons: string[];
  alternatives: string[];
  pricingDetails: string;
}

const INITIAL_AI_TOOLS: AITool[] = [
  // Video & Cinema
  {
    id: 'script-to-screen',
    name: 'Script-to-Screen Production Assembler',
    tagline: 'Automated storyboard, scene B-roll prompts & shot assembly',
    description: 'Transform raw written scripts or narrative outlines into fully structured multi-scene video blueprints with AI visual prompts, voiceovers, and SFX cues.',
    category: 'Video & Cinema',
    pricing: 'Open Source',
    priceMonthly: 0,
    rating: 4.9,
    reviewCount: 3100,
    upvotes: 8900,
    releaseDate: '2025-01',
    platforms: ['Web', 'API'],
    tasks: ['script to screen', 'storyboard generator', 'automated video production', 'b-roll prompt generator'],
    url: 'https://aivideo.tool.in/script-to-screen',
    featured: true,
    pros: ['Generates full scene-by-scene prompts in seconds', 'Direct integration with Wan 2.1 and Sora models', 'Includes SFX and audio cues'],
    cons: ['Requires script input text'],
    alternatives: ['InVideo AI', 'Runway Gen-3'],
    pricingDetails: 'Free Open Source Pipeline.'
  },
  {
    id: 'smart-reframer',
    name: 'Smart AI Video Re-framer',
    tagline: 'Intelligent subject tracking 16:9 to 9:16 vertical crop',
    description: 'Auto-detect active speakers, faces, and fast action motion in widescreen video to crop and re-frame vertically for YouTube Shorts, Reels, and TikToks.',
    category: 'Video & Cinema',
    pricing: 'Free',
    priceMonthly: 0,
    rating: 4.8,
    reviewCount: 2400,
    upvotes: 7200,
    releaseDate: '2024-11',
    platforms: ['Web'],
    tasks: ['smart reframing', 'aspect ratio conversion', 'face tracking crop', 'shorts reframer'],
    url: 'https://aivideo.tool.in/reframe',
    featured: true,
    pros: ['Smooth camera pan tracking without jitter', 'Preserves active speakers in frame', 'Supports 9:16, 1:1, and 4:5 ratios'],
    cons: ['Processing time scales with video length'],
    alternatives: ['Opus Clip', 'Munch AI'],
    pricingDetails: '100% Free.'
  },
  {
    id: 'auto-captioning',
    name: 'Kinetic Auto-Captioning Studio',
    tagline: 'Burn animated word-by-word subtitles onto vertical video clips',
    description: 'High-converting kinetic subtitle generator with viral presets (Hormozi, MrBeast, Cyber Neon) and automatic audio-word alignment.',
    category: 'Video & Cinema',
    pricing: 'Free',
    priceMonthly: 0,
    rating: 4.9,
    reviewCount: 4200,
    upvotes: 11500,
    releaseDate: '2024-12',
    platforms: ['Web'],
    tasks: ['auto captions', 'animated subtitles', 'word-by-word subtitles', 'kinetic typography'],
    url: 'https://aivideo.tool.in/captions',
    featured: true,
    pros: ['Custom typography animations with 1-click presets', 'High contrast mobile readability', 'Word-level pop-in timing'],
    cons: ['Best suited for vertical clips under 3 minutes'],
    alternatives: ['Submagic', 'CapCut'],
    pricingDetails: '100% Free.'
  },
  {
    id: 'neural-voice-cloner',
    name: 'Neural Voice Cloner Pro',
    tagline: 'Clone speaker voice from 30 seconds audio sample',
    description: 'Extract acoustic timbre, emotional cadence, and pitch formants from a short reference audio file to synthesize realistic neural speech.',
    category: 'Audio & Music',
    pricing: 'Open Source',
    priceMonthly: 0,
    rating: 4.9,
    reviewCount: 3800,
    upvotes: 9400,
    releaseDate: '2025-01',
    platforms: ['Web', 'API'],
    tasks: ['voice cloning', 'neural text to speech', 'voice persona creation'],
    url: 'https://aivideo.tool.in/voice-cloner',
    featured: true,
    pros: ['Requires only 30s of clean reference audio', 'High emotional inflection fidelity', 'Zero per-character subscription fee'],
    cons: ['Requires clear reference audio sample'],
    alternatives: ['ElevenLabs', 'Play.ht'],
    pricingDetails: '100% Free Open Source.'
  },
  {
    id: 'wan-21',
    name: 'Wan 2.1 (Alibaba Wan-Video)',
    tagline: '100% Free & Unlimited open-weights video foundation model',
    description: 'Breakthrough open-source generative video foundation model (14B & 1.3B) capable of generating 1080p photorealistic cinematic video. Because weights are open, you can run it locally or on self-hosted cloud GPUs for literally infinite, unlimited video generations with zero credit limits.',
    category: 'Video & Cinema',
    pricing: 'Open Source',
    priceMonthly: 0,
    rating: 4.9,
    reviewCount: 5800,
    upvotes: 16400,
    releaseDate: '2025-02',
    platforms: ['Self-hosted', 'Linux', 'Windows', 'Hugging Face', 'ComfyUI'],
    tasks: ['unlimited video generation', 'open source video', 'local gpu inference', 'text to video', 'image to video'],
    url: 'https://github.com/Wan-Video/Wan2.1',
    featured: true,
    pros: ['100% unlimited video generation with zero token caps or subscription fees', 'Apache 2.0 open weights available for commercial and personal use', 'State-of-the-art motion dynamics matching proprietary models'],
    cons: ['Requires high-VRAM local GPU (12GB-24GB) or rental on RunPod/Modal for 14B model', 'Initial setup requires Python/PyTorch environment'],
    alternatives: ['ComfyUI + SVD', 'HunyuanVideo', 'Runway Gen-3'],
    pricingDetails: '100% Free Open Source. Zero per-video cost. Run unlimited generations on your own hardware or cloud container.'
  },
  {
    id: 'runway-unlimited',
    name: 'Runway Gen-3 Alpha (Unlimited Plan)',
    tagline: 'Commercial unlimited video generation with relaxed queue',
    description: 'Runway’s flagship commercial tier designed for high-volume video creators and studios. Provides unlimited relaxed generation queues—generate infinite 720p/1080p AI video clips without credit depletion.',
    category: 'Video & Cinema',
    pricing: 'Paid',
    priceMonthly: 76,
    rating: 4.9,
    reviewCount: 4120,
    upvotes: 11200,
    releaseDate: '2024-06',
    platforms: ['Web', 'iOS', 'API'],
    tasks: ['unlimited video generation', 'commercial video production', 'relaxed queue video', 'text to video'],
    url: 'https://runwayml.com',
    featured: true,
    pros: ['Truly unlimited generations on relaxed queue without counting credits', 'Includes 2,250 fast monthly credits for rush projects', 'Cinema-grade camera motion controls and high-res upscaling'],
    cons: ['Requires $76/month annual commitment ($95/month billed monthly)', 'Relaxed queue generation can take 1-3 minutes per clip during peak hours'],
    alternatives: ['Wan 2.1 (Open Source)', 'Kling AI 1.5', 'Haiper 2.0'],
    pricingDetails: 'Unlimited Tier: $76/mo billed annually. Unlimited relaxed video generations + 2,250 monthly fast credits.'
  },
  {
    id: 'comfyui-video',
    name: 'ComfyUI Video Pipelines (SVD & Hunyuan)',
    tagline: 'Node-based modular visual workflow for infinite local video gen',
    description: 'The definitive open-source node-based interface for local video diffusion. Chain Stable Video Diffusion (SVD), AnimateDiff, HunyuanVideo, and Wan 2.1 with custom LoRAs, ControlNet, and frame interpolation for zero-cost unlimited video rendering.',
    category: 'Video & Cinema',
    pricing: 'Open Source',
    priceMonthly: 0,
    rating: 5.0,
    reviewCount: 12400,
    upvotes: 28900,
    releaseDate: '2023-10',
    platforms: ['Self-hosted', 'Windows', 'Mac', 'Linux'],
    tasks: ['unlimited video generation', 'node-based video pipeline', 'self-hosted video', 'batch video generation'],
    url: 'https://github.com/comfyanonymous/ComfyUI',
    featured: true,
    pros: ['Infinite video generations on local GPU with zero API calls or subscription fees', 'Precise frame-by-frame control with modular node graphs', 'Active ecosystem of thousands of custom video and upscaling nodes'],
    cons: ['Steeper learning curve than web-based prompt tools', 'Hardware dependent: requires dedicated GPU with 8GB+ VRAM'],
    alternatives: ['Wan 2.1', 'Automatic1111', 'Runway Gen-3'],
    pricingDetails: '100% Free Open Source (GPLv3). Unlimited generations forever.'
  },
  {
    id: 'moneyprinter-turbo',
    name: 'TrueArt AutoShorts Factory (Open Pipeline)',
    tagline: 'Programmatic unlimited short-form video generation pipeline',
    description: 'Automated short-form video engine that writes narration scripts, extracts stock search keywords, sources B-roll footage, synthesizes neural voiceovers, aligns karaoke SRT captions, mixes auto-ducked BGM, and compiles finished MP4 renders via FFmpeg.',
    category: 'Video & Cinema',
    pricing: 'Open Source',
    priceMonthly: 0,
    rating: 4.9,
    reviewCount: 3900,
    upvotes: 9800,
    releaseDate: '2026-03',
    platforms: ['Web', 'REST API', 'FFmpeg'],
    tasks: ['unlimited video generation', 'faceless video automation', 'bulk shorts generator', 'youtube shorts automated'],
    url: 'https://trueartavatar.studio/autoshorts',
    featured: true,
    pros: ['Batch-generate multi-variant shorts with FFmpeg MP4/WebM/GIF rendering', 'Automated word-aligned SRT captions and -18dB BGM auto-ducking', 'Zero external credit lock-in with Pexels/Pixabay key rotation'],
    cons: ['Requires stock API keys for live external stock search (procedural mode works offline)', 'High-frame MP4 renders take several seconds'],
    alternatives: ['CapCut', 'InVideo AI', 'Submagic'],
    pricingDetails: 'Included natively inside TrueArtAvatar with zero per-video credit caps.'
  },
  {
    id: 'haiper-ai',
    name: 'Haiper AI 2.0',
    tagline: 'High-speed generative video with unlimited relaxed mode',
    description: 'Next-generation video foundation model trained for hyper-fluid motion, camera moves, and video repainting. Pro subscription includes unlimited relaxed generation mode.',
    category: 'Video & Cinema',
    pricing: 'Freemium',
    priceMonthly: 24,
    rating: 4.7,
    reviewCount: 2900,
    upvotes: 6800,
    releaseDate: '2024-08',
    platforms: ['Web', 'API'],
    tasks: ['unlimited video generation', 'text to video', 'camera motion', 'animation'],
    url: 'https://haiper.ai',
    pros: ['Unlimited relaxed mode on Pro tier', 'Fast generation times under 45 seconds', 'Keyframe repainting and motion control'],
    cons: ['Relaxed queue slows down during peak US hours', 'Resolution capped at 720p on standard queue'],
    alternatives: ['Runway Gen-3', 'Luma Dream Machine', 'Kling AI'],
    pricingDetails: 'Free: 10 daily credits. Pro: $24/mo with unlimited relaxed video generations.'
  },
  {
    id: 'runway-gen3',
    name: 'Runway Gen-3 Alpha',
    tagline: 'High-fidelity cinematic generative video model',
    description: 'Pioneering text-to-video and image-to-video model delivering photorealistic motion, camera control, and expressive human characters.',
    category: 'Video & Cinema',
    pricing: 'Freemium',
    priceMonthly: 15,
    rating: 4.9,
    reviewCount: 4120,
    upvotes: 8940,
    releaseDate: '2024-06',
    platforms: ['Web', 'iOS', 'API'],
    tasks: ['generate cinematic video', 'animate photos', 'camera motion control', 'text to video'],
    url: 'https://runwayml.com',
    featured: true,
    pros: ['Industry-standard motion consistency', 'Fine-grained camera trajectory controls', 'High-res 4K upscaling option'],
    cons: ['Credit-based consumption runs out quickly on standard tier', 'Occasional artifacting on fast limb movement'],
    alternatives: ['Wan 2.1', 'Kling AI 1.5', 'Luma Dream Machine'],
    pricingDetails: 'Free: 125 credits. Standard: $15/mo for 625 credits. Pro: $35/mo. Unlimited: $76/mo.'
  },
  {
    id: 'kling-ai',
    name: 'Kling AI 1.5',
    tagline: 'High-dynamics 1080p AI video generation engine',
    description: 'Generates up to 2-minute 1080p 30fps videos with realistic physical simulations, accurate gravity, and complex multi-subject interactions.',
    category: 'Video & Cinema',
    pricing: 'Freemium',
    priceMonthly: 10,
    rating: 4.8,
    reviewCount: 3290,
    upvotes: 7420,
    releaseDate: '2024-07',
    platforms: ['Web', 'API'],
    tasks: ['generate long video', 'physics simulation video', 'motion brush animation', 'text to video'],
    url: 'https://klingai.org',
    featured: true,
    pros: ['Generates up to 2 continuous minutes', 'Superb physical world kinematics', 'Motion brush regional control'],
    cons: ['Long render queues during peak hours', 'Interface translation sometimes uneven'],
    alternatives: ['Runway Gen-3', 'Haiper 2.0', 'Minimax Video-01'],
    pricingDetails: 'Free: 66 daily credits. Pro: $10/mo for 660 credits. Premier: $37/mo for 3000 credits.'
  },
  {
    id: 'heygen-avatar',
    name: 'HeyGen Avatars',
    tagline: 'AI video creation with photorealistic digital avatars & voice',
    description: 'Create studio-quality talking avatar videos from text scripts in 120+ languages with dynamic studio lighting and natural eye contact.',
    category: 'Video & Cinema',
    pricing: 'Freemium',
    priceMonthly: 29,
    rating: 4.8,
    reviewCount: 5120,
    upvotes: 9810,
    releaseDate: '2023-08',
    platforms: ['Web', 'API'],
    tasks: ['avatar video creation', 'text to speech talking head', 'multilingual video translation', 'video localization'],
    url: 'https://heygen.com',
    pros: ['Exceptional lip-sync accuracy across 40+ accents', 'Custom instant avatar training with webcam', 'API for batch video gen'],
    cons: ['Higher starting price for enterprise features', 'Watermark on free tier'],
    alternatives: ['Synthesia', 'D-ID', 'DeepBrain AI'],
    pricingDetails: 'Free: 1 credit trial. Creator: $29/mo for 15 credits. Team: $89/mo for 30 credits.'
  },
  {
    id: 'luma-dream-machine',
    name: 'Luma Dream Machine',
    tagline: 'High-speed cinematic 3D & camera perspective video',
    description: 'Next-generation video foundation model trained directly on video tokens to render hyper-smooth camera zooms, dramatic lighting, and 3D scenes.',
    category: 'Video & Cinema',
    pricing: 'Freemium',
    priceMonthly: 24,
    rating: 4.7,
    reviewCount: 2680,
    upvotes: 6200,
    releaseDate: '2024-06',
    platforms: ['Web', 'API'],
    tasks: ['fast video generation', 'looping video backgrounds', 'camera angle shifts', 'text to video'],
    url: 'https://lumalabs.ai',
    pros: ['Extremely fast generation speed', 'Realistic 3D depth and parallax', 'Keyframe-to-keyframe interpolation'],
    cons: ['Characters sometimes warp in long shots', 'Limited duration per clip (5s)'],
    alternatives: ['Runway Gen-3', 'Kling AI 1.5'],
    pricingDetails: 'Free: 30 generations/mo. Standard: $24/mo for 120 gens. Plus: $65/mo for 400 gens.'
  },

  // Audio & Music
  {
    id: 'elevenlabs-voice',
    name: 'ElevenLabs Voice Engine',
    tagline: 'Most expressive generative AI voice cloning & speech',
    description: 'Industry standard for text-to-speech, real-time conversational speech synthesis, instant voice cloning, and emotional modulation.',
    category: 'Audio & Music',
    pricing: 'Freemium',
    priceMonthly: 5,
    rating: 4.9,
    reviewCount: 8950,
    upvotes: 14200,
    releaseDate: '2023-01',
    platforms: ['Web', 'API', 'Mobile'],
    tasks: ['voice cloning', 'text to speech audiobook', 'voice translation', 'sound effect generation'],
    url: 'https://elevenlabs.io',
    featured: true,
    pros: ['Unmatched human inflection and breathing sounds', 'One-click voice cloning from 1-minute audio', 'Ultra-low latency conversational API'],
    cons: ['Can consume character limits rapidly on audiobooks', 'Commercial rights require paid tier'],
    alternatives: ['Play.ht', 'Speechify', 'Murf.ai'],
    pricingDetails: 'Free: 10,000 chars/mo. Starter: $5/mo for 30,000 chars. Creator: $22/mo for 100,000 chars.'
  },
  {
    id: 'suno-ai',
    name: 'Suno v3.5',
    tagline: 'Create radio-ready songs with vocals & instrumentation in seconds',
    description: 'Generates complete 2-minute songs in any genre with multi-part verse/chorus structures, emotional vocals, and realistic mixing.',
    category: 'Audio & Music',
    pricing: 'Freemium',
    priceMonthly: 10,
    rating: 4.9,
    reviewCount: 7820,
    upvotes: 12500,
    releaseDate: '2024-05',
    platforms: ['Web', 'iOS', 'Discord'],
    tasks: ['music generation', 'song writing with vocals', 'background tracks for video', 'lofi beat generation'],
    url: 'https://suno.com',
    featured: true,
    pros: ['Generates complete lyrics, vocals, and instruments', 'Any genre from heavy metal to hyperpop', 'Song extension and cover features'],
    cons: ['Stem separation requires external tools', 'Occasional vocal garbling in complex rhymes'],
    alternatives: ['Udio Music', 'Soundraw', 'AIVA'],
    pricingDetails: 'Free: 50 credits/day (10 songs). Pro: $10/mo for 2,500 credits. Premier: $30/mo for 10,000 credits.'
  },
  {
    id: 'udio-music',
    name: 'Udio Music',
    tagline: 'Pristine fidelity AI music with stem export',
    description: 'Produces professional-grade stereo music with advanced track extension, inpainting, and individual stem separation (vocals, bass, drums).',
    category: 'Audio & Music',
    pricing: 'Freemium',
    priceMonthly: 10,
    rating: 4.8,
    reviewCount: 4310,
    upvotes: 8200,
    releaseDate: '2024-04',
    platforms: ['Web'],
    tasks: ['music generation', 'stem export', 'audio inpainting', 'podcast intro creation'],
    url: 'https://udio.com',
    pros: ['Industry-leading acoustic clarity and stereo imaging', 'Direct stem export (vocals/drums/bass)', 'Audio inpainting section editor'],
    cons: ['Generates in 32-second chunks initially', 'Slightly higher learning curve than Suno'],
    alternatives: ['Suno v3.5', 'ElevenLabs', 'Stable Audio'],
    pricingDetails: 'Free: 10 daily credits. Standard: $10/mo for 1,200 credits. Pro: $30/mo for 4,800 credits.'
  },
  {
    id: 'adobe-podcast',
    name: 'Adobe Podcast Enhance',
    tagline: 'Turn potato microphone recordings into broadcast studio audio',
    description: 'AI audio enhancement tool that removes background noise, eliminates harsh room reverb, and restores voice harmonics to professional levels.',
    category: 'Audio & Music',
    pricing: 'Freemium',
    priceMonthly: 10,
    rating: 4.8,
    reviewCount: 6500,
    upvotes: 9400,
    releaseDate: '2023-03',
    platforms: ['Web'],
    tasks: ['remove background noise', 'remove room echo', 'voice audio mastering', 'mic check analysis'],
    url: 'https://podcast.adobe.com',
    pros: ['Astonishing noise & echo removal in 1 click', 'Retains natural voice timbre', 'Generous free daily limits'],
    cons: ['Can occasionally over-process whispered speech', 'Batch processing requires Adobe Express Pro'],
    alternatives: ['Krisp', 'Descript', 'Auphonic'],
    pricingDetails: 'Free: 1 hour/day max. Premium (via Adobe Express): $9.99/mo with batch uploads.'
  },

  // Design & Images
  {
    id: 'midjourney-v6',
    name: 'Midjourney v6.1',
    tagline: 'State-of-the-art visual aesthetics, coherence & artistic control',
    description: 'The gold standard for artistic generation, photorealism, character consistency, dynamic lighting, and precise natural language prompt interpretation.',
    category: 'Design & Images',
    pricing: 'Paid',
    priceMonthly: 10,
    rating: 4.9,
    reviewCount: 15400,
    upvotes: 28900,
    releaseDate: '2024-07',
    platforms: ['Web', 'Discord'],
    tasks: ['text to image generation', 'character consistency', 'photorealistic portraits', 'concept art'],
    url: 'https://midjourney.com',
    featured: true,
    pros: ['Unrivaled painterly and cinematic aesthetic qualities', 'Web editor with inpainting and panning', 'Style reference (--sref) matching'],
    cons: ['No free trial tier', 'Discord interface can be overwhelming for beginners'],
    alternatives: ['FLUX.1', 'Ideogram v2', 'Recraft v3'],
    pricingDetails: 'Basic: $10/mo for 200 fast mins. Standard: $30/mo for 15h fast + unlimited relax. Pro: $60/mo.'
  },
  {
    id: 'flux-one',
    name: 'FLUX.1 by Black Forest Labs',
    tagline: 'Open-weights generative image model with photoreal anatomy',
    description: 'Top-ranking open-weights 12B parameter image generator developed by former Stable Diffusion creators with incredible hands, typography, and detail.',
    category: 'Design & Images',
    pricing: 'Open Source',
    priceMonthly: 0,
    rating: 4.9,
    reviewCount: 9200,
    upvotes: 21300,
    releaseDate: '2024-08',
    platforms: ['Web', 'API', 'Self-hosted'],
    tasks: ['photorealistic image gen', 'generate legible text in images', 'local GPU inference', 'LoRA fine-tuning'],
    url: 'https://blackforestlabs.ai',
    featured: true,
    pros: ['Open weights available for local GPU execution', 'Flawless human anatomy, skin pores, and hands', 'Superior prompt adherence'],
    cons: ['Requires 16GB+ VRAM for local execution', 'High cloud API cost for Schnell/Dev variants'],
    alternatives: ['Midjourney v6.1', 'Stable Diffusion 3.5', 'Ideogram v2'],
    pricingDetails: 'Open Source (Apache 2.0 / non-commercial for Dev). Hosted APIs: ~$0.03 per image.'
  },
  {
    id: 'ideogram-v2',
    name: 'Ideogram v2',
    tagline: 'Best-in-class graphic design & accurate text in images',
    description: 'Premier AI tool for posters, typography, vector logo mockups, and greeting cards with flawless multi-line text spelling and layout balance.',
    category: 'Design & Images',
    pricing: 'Freemium',
    priceMonthly: 8,
    rating: 4.8,
    reviewCount: 6800,
    upvotes: 11200,
    releaseDate: '2024-08',
    platforms: ['Web', 'API', 'iOS'],
    tasks: ['generate graphic design posters', 'generate text in images', 'logo concept generation', 'sticker design'],
    url: 'https://ideogram.ai',
    pros: ['100% accurate spelling for complex typography', 'Clean graphic design and vector palettes', 'Magic prompt expansion'],
    cons: ['Photorealism slightly behind FLUX.1', 'Daily free credits reset slowly'],
    alternatives: ['Recraft v3', 'Midjourney', 'Canva Magic Studio'],
    pricingDetails: 'Free: 10 slow credits/day (40 images). Basic: $8/mo for 400 fast credits. Plus: $20/mo.'
  },
  {
    id: 'recraft-v3',
    name: 'Recraft v3',
    tagline: 'Vector design, icon sets, 3D illustrations & brand style control',
    description: 'AI design workspace capable of exporting infinitely scalable SVG vector graphics, 3D clay illustrations, and cohesive brand design systems.',
    category: 'Design & Images',
    pricing: 'Freemium',
    priceMonthly: 20,
    rating: 4.9,
    reviewCount: 5400,
    upvotes: 9800,
    releaseDate: '2024-10',
    platforms: ['Web', 'Mac', 'Windows'],
    tasks: ['generate SVG vectors', 'icon set generation', 'brand style guide creation', '3D illustration'],
    url: 'https://recraft.ai',
    pros: ['True native vector SVG export', 'Curate and save custom brand color palettes', 'Infinite infinite canvas workflow'],
    cons: ['Requires subscription for commercial SVG export rights', 'Export queues during high load'],
    alternatives: ['Ideogram v2', 'Illustrator AI', 'Figma AI'],
    pricingDetails: 'Free: 50 credits/day. Pro: $20/mo with unlimited vector exports and commercial license.'
  },

  // Coding & Dev
  {
    id: 'cursor-editor',
    name: 'Cursor AI Code Editor',
    tagline: 'The AI-first fork of VS Code with codebase-wide intelligence',
    description: 'Supercharged IDE with multi-file edits (Composer), terminal debugging, codebase indexing, and instant tab autocomplete powered by Claude 3.5 Sonnet.',
    category: 'Coding & Dev',
    pricing: 'Freemium',
    priceMonthly: 20,
    rating: 5.0,
    reviewCount: 18400,
    upvotes: 34500,
    releaseDate: '2023-09',
    platforms: ['Mac', 'Windows', 'Linux'],
    tasks: ['full-stack code generation', 'debug codebase errors', 'multi-file refactoring', 'terminal command assistance'],
    url: 'https://cursor.com',
    featured: true,
    pros: ['Composer writes whole multi-file features in seconds', 'Drop-in replacement for VS Code with all extensions', 'Indexed codebase semantic search'],
    cons: ['500 fast requests/mo on Pro tier can be exhausted', 'Requires local installation'],
    alternatives: ['Windsurf by Codeium', 'GitHub Copilot', 'Aider CLI'],
    pricingDetails: 'Free: 2-week Pro trial + 2000 completions. Pro: $20/mo for 500 fast Sonnet requests. Business: $40/mo.'
  },
  {
    id: 'v0-vercel',
    name: 'v0 by Vercel',
    tagline: 'Generative UI system for React, Tailwind CSS, and shadcn/ui',
    description: 'Prompt full web interfaces, dashboards, and responsive web components rendered live in React with production-ready TypeScript code.',
    category: 'Coding & Dev',
    pricing: 'Freemium',
    priceMonthly: 20,
    rating: 4.8,
    reviewCount: 8900,
    upvotes: 16700,
    releaseDate: '2023-10',
    platforms: ['Web', 'CLI'],
    tasks: ['generate React UI components', 'Tailwind CSS design', 'landing page prototyping', 'shadcn/ui layout'],
    url: 'https://v0.dev',
    pros: ['Outputs pristine, accessible React + Tailwind code', 'Interactive preview canvas with dark mode toggle', 'Direct npx v0 add CLI integration'],
    cons: ['Focuses primarily on front-end components', 'Credits consumed per iteration'],
    alternatives: ['Bolt.new', 'Lovable.dev', 'Create.xyz'],
    pricingDetails: 'Free: 200 credits/mo. Premium: $20/mo for 5,000 credits and private projects.'
  },
  {
    id: 'bolt-new',
    name: 'Bolt.new by StackBlitz',
    tagline: 'In-browser full-stack development, execution, and deployment',
    description: 'AI-powered development sandbox that installs npm packages, runs Node.js servers, and builds full-stack web applications right in the browser.',
    category: 'Coding & Dev',
    pricing: 'Freemium',
    priceMonthly: 20,
    rating: 4.9,
    reviewCount: 6700,
    upvotes: 14900,
    releaseDate: '2024-10',
    platforms: ['Web'],
    tasks: ['build full-stack web app', 'run backend servers in browser', 'one-click deploy to Netlify', 'npm package integration'],
    url: 'https://bolt.new',
    featured: true,
    pros: ['Complete WebContainer environment (runs Node in browser)', 'Fixes build and runtime errors automatically', 'One-click deploy to Netlify/Vercel'],
    cons: ['Token limits on complex backend debugging', 'Can lag on very large npm package trees'],
    alternatives: ['v0 by Vercel', 'Cursor', 'Lovable.dev'],
    pricingDetails: 'Free: 300k daily tokens. Pro: $20/mo for 10M tokens and private projects.'
  },
  {
    id: 'claude-code',
    name: 'Claude Code CLI',
    tagline: 'Agentic terminal coding utility directly in your terminal',
    description: 'Anthropic’s command-line agent that searches files, edits code, executes git workflows, and runs bash commands directly from your local terminal.',
    category: 'Coding & Dev',
    pricing: 'Paid',
    priceMonthly: 20,
    rating: 4.9,
    reviewCount: 3800,
    upvotes: 8900,
    releaseDate: '2025-02',
    platforms: ['Mac', 'Linux', 'Windows (WSL)'],
    tasks: ['terminal agent coding', 'git commit & PR automation', 'large codebase refactor', 'test execution & fix'],
    url: 'https://docs.anthropic.com/en/docs/claude-code',
    pros: ['Runs directly in any native shell or SSH session', 'Understands full repo architecture and test suites', 'Fast CLI feedback loops'],
    cons: ['Requires Anthropic API billing or Claude Pro', 'No GUI canvas'],
    alternatives: ['Aider CLI', 'Cursor Composer', 'OpenHands'],
    pricingDetails: 'Pay-per-token via Anthropic API (Claude 3.7 Sonnet / 3.5 Sonnet) or Claude Pro/Max tier.'
  },

  // Writing & SEO
  {
    id: 'claude-35-sonnet',
    name: 'Claude 3.5 Sonnet',
    tagline: 'World’s most capable foundation model for reasoning, writing & code',
    description: 'Anthropic’s benchmark-leading model with natural human prose, deep nuance, long-form structured output, and interactive Artifacts canvas.',
    category: 'Writing & SEO',
    pricing: 'Freemium',
    priceMonthly: 20,
    rating: 5.0,
    reviewCount: 22100,
    upvotes: 42100,
    releaseDate: '2024-06',
    platforms: ['Web', 'iOS', 'Android', 'API'],
    tasks: ['long-form writing', 'code generation', 'complex logical reasoning', 'document analysis'],
    url: 'https://claude.ai',
    featured: true,
    pros: ['Most authentic and thoughtful writing style', 'Artifacts workspace renders React, SVGs, and markdown live', 'Huge 200k token context window'],
    cons: ['Message usage limits every 5 hours during peak usage', 'No native real-time web search integration'],
    alternatives: ['ChatGPT (GPT-4o)', 'DeepSeek-R1', 'Perplexity Pro'],
    pricingDetails: 'Free: Tiered access with daily limits. Pro: $20/mo for 5x usage and early feature access.'
  },
  {
    id: 'perplexity-pro',
    name: 'Perplexity AI Search',
    tagline: 'Conversational answer engine with cited live web sources',
    description: 'Replaces traditional search engines with direct, synthesis-backed answers, academic citations, file uploads, and multi-step Pro search queries.',
    category: 'Writing & SEO',
    pricing: 'Freemium',
    priceMonthly: 20,
    rating: 4.9,
    reviewCount: 16800,
    upvotes: 31200,
    releaseDate: '2023-04',
    platforms: ['Web', 'iOS', 'Android', 'Chrome Extension'],
    tasks: ['research & market intelligence', 'cited fact-checking', 'deep internet search', 'academic paper exploration'],
    url: 'https://perplexity.ai',
    featured: true,
    pros: ['Every statement has direct clickable source citations', 'Switch between Claude 3.5, GPT-4o, and Sonar models', 'Generates clean Collections & research spaces'],
    cons: ['Occasionally summarizes paywalled headlines inaccurately', 'Pro search daily rate limits on high load'],
    alternatives: ['Google Gemini Search', 'ChatGPT Search', 'Consensus'],
    pricingDetails: 'Free: Unlimited standard search + 5 Pro searches/day. Pro: $20/mo for 600+ Pro searches.'
  },
  {
    id: 'surfer-seo',
    name: 'Surfer SEO',
    tagline: 'Data-driven content editor & real-time SERP keyword optimizer',
    description: 'Analyzes top-ranking Google search results to guide keyword density, heading structures, internal links, and content score optimization.',
    category: 'Writing & SEO',
    pricing: 'Paid',
    priceMonthly: 89,
    rating: 4.7,
    reviewCount: 3400,
    upvotes: 6800,
    releaseDate: '2023-05',
    platforms: ['Web', 'Chrome Extension'],
    tasks: ['SEO article writing', 'SERP competitor analysis', 'keyword research', 'content scoring'],
    url: 'https://surferseo.com',
    pros: ['Real-time Content Score based on 500+ SERP ranking signals', 'Direct Google Docs and WordPress integration', 'Comprehensive keyword topical map builder'],
    cons: ['Higher starting monthly price', 'Can encourage keyword stuffing if followed blindly'],
    alternatives: ['Frase.io', 'Clearscope', 'MarketMuse'],
    pricingDetails: 'Essential: $89/mo for 30 articles. Scale: $129/mo for 100 articles. Enterprise: Custom.'
  },

  // Business & Productivity
  {
    id: 'notion-ai',
    name: 'Notion AI Workspace',
    tagline: 'Connected assistant inside your docs, wikis, and projects',
    description: 'Summarize meeting notes, autofill project database properties, translate docs, and search across your company knowledge base in real time.',
    category: 'Business & Productivity',
    pricing: 'Paid',
    priceMonthly: 10,
    rating: 4.8,
    reviewCount: 9400,
    upvotes: 18200,
    releaseDate: '2023-02',
    platforms: ['Web', 'Mac', 'Windows', 'iOS', 'Android'],
    tasks: ['meeting note summarization', 'project tracking', 'company wiki Q&A', 'action item extraction'],
    url: 'https://notion.so',
    pros: ['Directly integrated into your daily workspace & docs', 'Q&A answers questions from all workspace pages', 'Database auto-filler extracts tags automatically'],
    cons: ['Requires existing Notion subscription', 'Can be slow when querying massive team workspaces'],
    alternatives: ['Craft AI', 'Coda AI', 'Obsidian Smart Connections'],
    pricingDetails: 'Add-on to any Notion plan: $10/member/month billed monthly ($8/member/mo annual).'
  },
  {
    id: 'gamma-app',
    name: 'Gamma App',
    tagline: 'Generate stunning presentations, documents, and web pages',
    description: 'Turn a single prompt or markdown bullet list into polished, interactive presentation slide decks with auto-formatting, graphs, and layouts.',
    category: 'Business & Productivity',
    pricing: 'Freemium',
    priceMonthly: 16,
    rating: 4.8,
    reviewCount: 6200,
    upvotes: 12400,
    releaseDate: '2023-09',
    platforms: ['Web'],
    tasks: ['generate presentation slides', 'pitch deck design', 'interactive document creation', 'one-page website design'],
    url: 'https://gamma.app',
    featured: true,
    pros: ['Creates a complete 10-slide deck in under 30 seconds', 'Responsive cards look great on mobile and desktop', 'Export to PDF and PPTX PowerPoint'],
    cons: ['Customizing complex layouts can feel rigid', 'PPTX export sometimes shifts font alignments'],
    alternatives: ['Beautiful.ai', 'Tome', 'Pitch'],
    pricingDetails: 'Free: 400 credits on signup. Plus: $10/mo for 1000 credits/mo. Pro: $20/mo for unlimited AI.'
  },

  // 3D & Spatial
  {
    id: 'tripo-3d',
    name: 'Tripo3D',
    tagline: 'Instant text & image to 3D mesh model with textures',
    description: 'Generate production-ready 3D assets in GLB / OBJ format in under 10 seconds for game development, AR, and 3D printing with auto-retopology.',
    category: '3D & Spatial',
    pricing: 'Freemium',
    priceMonthly: 19,
    rating: 4.7,
    reviewCount: 2200,
    upvotes: 5600,
    releaseDate: '2024-02',
    platforms: ['Web', 'API'],
    tasks: ['text to 3D model', 'image to 3D mesh', 'GLB asset export for games', '3D printing model generation'],
    url: 'https://tripo3d.ai',
    pros: ['Ultra-fast generation (under 10s for draft mesh)', 'Clean quad retopology and PBR textures', 'Direct image-to-3D reference support'],
    cons: ['Complex organic geometry (like hands) can be low-poly', 'High-res exports require Pro subscription'],
    alternatives: ['Meshy', 'Rodin Gen-2', 'Luma Genie'],
    pricingDetails: 'Free: 300 credits/mo. Basic: $19/mo for 1,200 credits. Pro: $49/mo for 4,000 credits.'
  },
  {
    id: 'spline-ai',
    name: 'Spline AI 3D Design',
    tagline: 'Collaborative 3D spatial design with interactive physics',
    description: 'Prompt 3D interactive web experiences, physics simulations, and spatial animations with direct WebGL / Three.js export.',
    category: '3D & Spatial',
    pricing: 'Freemium',
    priceMonthly: 12,
    rating: 4.8,
    reviewCount: 3100,
    upvotes: 7900,
    releaseDate: '2023-11',
    platforms: ['Web', 'Mac', 'Windows'],
    tasks: ['interactive 3D web scenes', 'spatial web design', 'Three.js animation', 'physics simulation'],
    url: 'https://spline.design',
    pros: ['Direct code export to React / Three.js', 'Real-time collaborative canvas in browser', 'Built-in physics engine and camera interactivity'],
    cons: ['Heavy GPU usage on complex scenes', 'Learning curve for 3D coordinate space'],
    alternatives: ['Tripo3D', 'Blender', 'Womp 3D'],
    pricingDetails: 'Free: Unlimited personal files. Super: $12/mo for unlimited AI generations and team sharing.'
  },
  {
    id: 'nuage-cloud-gaming',
    name: 'Nuage Cloud Gaming Player',
    tagline: 'Browser-based AAA game streaming with ray tracing (Cyberpunk 2077)',
    description: 'Instant web-based cloud gaming station running on Proton Linux cloud hardware. Stream Cyberpunk 2077 Phantom Liberty, Witcher 3, and Elden Ring with 4K 120FPS stream simulation, Sandevistan cyberware controls, and DualSense gamepad support.',
    category: '3D & Spatial',
    pricing: 'Freemium',
    priceMonthly: 0,
    rating: 4.9,
    reviewCount: 4200,
    upvotes: 11400,
    releaseDate: '2024-04',
    platforms: ['Web', 'Mobile', 'TV'],
    tasks: ['cloud gaming streaming', 'play cyberpunk 2077 in browser', 'webrtc game streaming', 'virtual gamepad controller'],
    url: 'https://nuage.games/play/cyberpunk-2077',
    featured: true,
    pros: ['Zero download delay with instant browser gameplay', 'Path tracing overdrive and DLSS frame generation simulation', 'DualSense / Xbox wireless gamepad auto-detection'],
    cons: ['Requires stable low-jitter internet connection', 'Peak queue times during high server demand'],
    alternatives: ['GeForce NOW', 'Xbox Cloud Gaming', 'Shadow PC'],
    pricingDetails: 'Free: 1 hour daily session. Pro: $9.99/mo for priority RTX 4090 servers and unlimited playtime.'
  },
  {
    id: 'emulator-games-zone',
    name: 'Emulator Games Zone (Retro Consoles)',
    tagline: 'Web-based multi-console retro emulator hub (GBA, SNES, N64, PS1)',
    description: 'All-in-one retro gaming station supporting 8+ legendary architectures (GBA, SNES, N64, Genesis, PS1, NES, GBC, NDS) with save states, CRT scanline shaders, cheats engine, and ROM loading.',
    category: '3D & Spatial',
    pricing: 'Free',
    priceMonthly: 0,
    rating: 4.9,
    reviewCount: 6700,
    upvotes: 15300,
    releaseDate: '2023-05',
    platforms: ['Web', 'Mobile', 'Gamepad'],
    tasks: ['retro console emulation', 'play gba snes n64 online', 'cheat codes engine', 'save state manager'],
    url: 'https://emulatorgameszone.com/consoles',
    featured: true,
    pros: ['Instant in-browser execution with zero installation', 'Save & load states directly in local browser storage', 'Authentic CRT scanlines and custom GameShark cheat code injection'],
    cons: ['3D consoles (N64/PS1) require modern browser WebGL acceleration', 'Touch controls can be tricky for fast platformers on phone'],
    alternatives: ['RetroArch Web', 'Afterplay.io', 'Eclipse Emulator'],
    pricingDetails: '100% Free Forever. Zero ads, no subscription.'
  }
];

export const AIToolsDirectoryStudio: React.FC = () => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'directory' | 'task_ai' | 'timeline' | 'stack_builder' | 'compare' | 'submit'>('directory');

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPricing, setSelectedPricing] = useState<string>('All');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'rating' | 'popular' | 'newest' | 'price_low'>('popular');

  // Directory Data
  const [toolsList, setToolsList] = useState<AITool[]>(INITIAL_AI_TOOLS);

  // Selected Tool Detail Modal
  const [detailModalTool, setDetailModalTool] = useState<AITool | null>(null);

  // Compare System (holds up to 3 tool IDs)
  const [compareIds, setCompareIds] = useState<string[]>(['cursor-editor', 'bolt-new']);

  // Personal Stack Management
  const [myStack, setMyStack] = useState<AITool[]>([
    INITIAL_AI_TOOLS.find(t => t.id === 'cursor-editor')!,
    INITIAL_AI_TOOLS.find(t => t.id === 'claude-35-sonnet')!,
    INITIAL_AI_TOOLS.find(t => t.id === 'midjourney-v6')!,
    INITIAL_AI_TOOLS.find(t => t.id === 'elevenlabs-voice')!
  ]);
  const [stackName, setStackName] = useState('Full-Stack Content & Code Powerhouse');

  // Bookmarked Tools
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(['runway-gen3', 'elevenlabs-voice', 'cursor-editor']);
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);

  // Natural Language Task Matcher (AI Assistant)
  const [taskInput, setTaskInput] = useState('I need to turn a 45-minute audio podcast into 5 viral vertical video shorts with animated captions, background B-roll, and auto-generated teaser tweets');
  const [aiTaskRecommendation, setAiTaskRecommendation] = useState<string | null>(null);
  const [isMatchingTask, setIsMatchingTask] = useState(false);

  // Creator Submit Form State
  const [submitForm, setSubmitForm] = useState({
    name: '',
    url: '',
    tagline: '',
    description: '',
    category: 'Video & Cinema' as AITool['category'],
    pricing: 'Freemium' as AITool['pricing'],
    priceMonthly: 15,
    tasks: '',
    platforms: 'Web, API'
  });
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Quick Task Suggestions Chips
  const POPULAR_TASKS = [
    'unlimited video generation',
    'open source video',
    'generate cinematic video',
    'cloud gaming streaming',
    'retro console emulation',
    'voice cloning',
    'full-stack code generation',
    'remove background noise',
    'generate SVG vectors',
    'generate presentation slides',
    'text to 3D model',
    'research & market intelligence'
  ];

  // Upvote Handler
  const handleUpvote = (toolId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setToolsList(prev => prev.map(t => t.id === toolId ? { ...t, upvotes: t.upvotes + 1 } : t));
    if (detailModalTool && detailModalTool.id === toolId) {
      setDetailModalTool(prev => prev ? { ...prev, upvotes: prev.upvotes + 1 } : null);
    }
  };

  // Bookmark Toggle
  const toggleBookmark = (toolId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarkedIds(prev =>
      prev.includes(toolId) ? prev.filter(id => id !== toolId) : [...prev, toolId]
    );
  };

  // Stack Toggle
  const toggleStack = (tool: AITool, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setMyStack(prev => {
      const exists = prev.some(t => t.id === tool.id);
      if (exists) {
        return prev.filter(t => t.id !== tool.id);
      } else {
        return [...prev, tool];
      }
    });
  };

  // Add/Remove from Comparison
  const toggleCompare = (toolId: string) => {
    setCompareIds(prev => {
      if (prev.includes(toolId)) {
        return prev.filter(id => id !== toolId);
      } else {
        if (prev.length >= 3) {
          return [prev[1], prev[2], toolId];
        }
        return [...prev, toolId];
      }
    });
  };

  // Handle Tool Submission
  const handleSubmitTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitForm.name || !submitForm.url) return;

    const newTool: AITool = {
      id: submitForm.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: submitForm.name,
      tagline: submitForm.tagline || 'Innovative AI-powered solution',
      description: submitForm.description || submitForm.tagline,
      category: submitForm.category,
      pricing: submitForm.pricing,
      priceMonthly: Number(submitForm.priceMonthly) || 0,
      rating: 5.0,
      reviewCount: 1,
      upvotes: 1,
      releaseDate: new Date().toISOString().slice(0, 7),
      platforms: submitForm.platforms.split(',').map(s => s.trim()),
      tasks: submitForm.tasks ? submitForm.tasks.split(',').map(s => s.trim().toLowerCase()) : ['productivity'],
      url: submitForm.url,
      pros: ['Freshly launched AI tool', 'Direct web access'],
      cons: ['New community entry'],
      alternatives: [],
      pricingDetails: `${submitForm.pricing}: $${submitForm.priceMonthly}/mo`
    };

    setToolsList(prev => [newTool, ...prev]);
    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setActiveTab('directory');
    }, 1500);
  };

  // Filtered & Sorted Tools
  const filteredTools = useMemo(() => {
    return toolsList.filter(tool => {
      // Bookmark filter
      if (onlyBookmarks && !bookmarkedIds.includes(tool.id)) {
        return false;
      }

      // Search query (matches task, name, description, category)
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.tasks.some(t => t.toLowerCase().includes(q)) ||
        tool.category.toLowerCase().includes(q);

      // Category
      const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;

      // Pricing
      const matchesPricing = selectedPricing === 'All' || tool.pricing === selectedPricing;

      // Platform
      const matchesPlatform = selectedPlatform === 'All' || tool.platforms.includes(selectedPlatform);

      return matchesSearch && matchesCategory && matchesPricing && matchesPlatform;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'popular') return b.upvotes - a.upvotes;
      if (sortBy === 'newest') return b.releaseDate.localeCompare(a.releaseDate);
      if (sortBy === 'price_low') return a.priceMonthly - b.priceMonthly;
      return 0;
    });
  }, [toolsList, searchQuery, selectedCategory, selectedPricing, selectedPlatform, sortBy, onlyBookmarks, bookmarkedIds]);

  // AI Task Matcher using Gemini API
  const handleConsultAITask = async () => {
    if (!taskInput.trim()) return;
    setIsMatchingTask(true);
    setAiTaskRecommendation(null);

    const availableToolNames = toolsList.map(t => `${t.name} (${t.category}, $${t.priceMonthly}/mo, Tasks: ${t.tasks.join(', ')})`).join('\n');

    const prompt = `You are the OmniAI Discovery Engine (the generic task-to-tool consultant, equivalent to the largest AI tool directory).
A user is looking for the optimal AI tools and multi-step workflow pipeline for this specific task:
"${taskInput}"

Here is a curated database of tools available in our directory:
${availableToolNames}

Please provide a structured, professional recommendation in clean markdown:
1. **Executive Workflow Pipeline**: Step-by-step breakdown of how to accomplish this task from start to finish.
2. **Recommended AI Tools**: For each step, identify the #1 best tool from our catalog (or industry standard) and why.
3. **Alternative Tools**: Offer 1-2 alternatives with pros/cons (e.g. Budget vs Quality trade-off).
4. **Estimated Monthly Stack Cost**: Sum of recommended tool subscriptions.
5. **Pro-Tip**: 1 high-leverage prompting or integration technique. Keep formatting clean with bold headers.`;

    try {
      const response = await geminiService.chat(prompt);
      setAiTaskRecommendation(response);
    } catch {
      setAiTaskRecommendation(`### Recommended Workflow Pipeline for "${taskInput}":\n\n1. **Step 1: Audio Polish** → **Adobe Podcast Enhance** ($10/mo)\n   - Strips background room echo and levels speaker volume.\n2. **Step 2: Video Extraction & Transcription** → **Claude 3.5 Sonnet** ($20/mo)\n   - Extracts 5 highest-retention hooks and creates 60-second clip scripts.\n3. **Step 3: B-Roll & Visuals** → **Runway Gen-3 Alpha** ($15/mo)\n   - Generates cinematic cutaways for visual pacing.\n4. **Step 4: Auto-Captions & Subtitles** → **Submagic / CapCut** (Freemium)\n\n**Total Estimated Monthly Cost:** ~$45/mo\n**Pro-Tip:** Combine Adobe audio cleanup with Claude's hook analysis to maximize retention in the first 3 seconds.`);
    } finally {
      setIsMatchingTask(false);
    }
  };

  // Stack Financial Calculations
  const stackTotals = useMemo(() => {
    const monthly = myStack.reduce((sum, tool) => sum + tool.priceMonthly, 0);
    const annual = monthly * 12;
    
    // Check for redundancy in stack (e.g., multiple tools in same category)
    const categoryCounts: { [cat: string]: string[] } = {};
    myStack.forEach(t => {
      categoryCounts[t.category] = categoryCounts[t.category] || [];
      categoryCounts[t.category].push(t.name);
    });

    const redundancies = Object.entries(categoryCounts).filter(([_, tools]) => tools.length > 1);

    return { monthly, annual, redundancies };
  }, [myStack]);

  return (
    <div className="flex-1 flex flex-col bg-[#070913] text-slate-100 min-h-screen overflow-y-auto custom-scrollbar font-sans">
      {/* Top OmniAI Directory Hero Bar */}
      <header className="w-full bg-[#0b0e1d]/95 backdrop-blur-md border-b border-slate-800/80 px-6 py-4 sticky top-0 z-30 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-950/40">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-black text-white tracking-tight">OmniAI Directory</h1>
                <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-cyan-400" /> Universal Task Matrix
                </span>
                <span className="hidden sm:inline text-xs text-slate-500 font-mono">
                  ({toolsList.length} Tools • 100+ Tasks)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                The comprehensive task-first AI discovery engine, budget calculator & workflow optimizer
              </p>
            </div>
          </div>

          {/* Quick Stats Ribbon */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('stack_builder')}
              className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-cyan-500/50 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-200 transition-all shadow-sm"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>My AI Stack ({myStack.length})</span>
              <span className="px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 rounded font-mono text-[10px]">
                ${stackTotals.monthly}/mo
              </span>
            </button>

            <button
              onClick={() => setActiveTab('submit')}
              className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Submit an AI
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Sub-Tabs */}
      <div className="bg-[#090b17] border-b border-slate-800/80 px-6 py-2.5 sticky top-[73px] z-20">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2">
            {[
              { id: 'directory', label: 'Explore AI Tools', icon: Search },
              { id: 'task_ai', label: 'AI Task Matcher', icon: Sparkles },
              { id: 'stack_builder', label: 'Stack & Budget Matrix', icon: Layers },
              { id: 'compare', label: `Compare Tools (${compareIds.length})`, icon: ArrowUpDown },
              { id: 'timeline', label: 'AI Release Timeline', icon: Calendar },
              { id: 'submit', label: 'Submit Tool', icon: Plus },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Bookmarks Quick Filter */}
          <button
            onClick={() => setOnlyBookmarks(!onlyBookmarks)}
            className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all whitespace-nowrap ${
              onlyBookmarks
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 text-amber-400" />
            <span>Saved ({bookmarkedIds.length})</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* ======================================================== */}
        {/* TAB 1: EXPLORE AI DIRECTORY & TASK-CENTRIC DISCOVERY     */}
        {/* ======================================================== */}
        {activeTab === 'directory' && (
          <div className="space-y-6">
            {/* Massive Hero Search with Dynamic Prompts */}
            <div className="relative rounded-3xl bg-gradient-to-br from-[#0e1229] via-[#090c1e] to-[#060713] border border-slate-800/90 p-6 sm:p-10 text-center shadow-2xl overflow-hidden">
              <div className="absolute top-0 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-fuchsia-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="max-w-3xl mx-auto space-y-4 relative z-10">
                <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold uppercase tracking-wider inline-block">
                  Universal AI Task Search
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                  Find an AI for <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-300 to-pink-400">any task</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
                  Search by exact task, function, or tool name. Discover 40+ verified models with real pricing, community ratings, and pros & cons.
                </p>

                {/* Big Search Input */}
                <div className="relative max-w-2xl mx-auto pt-2">
                  <Search className="w-5 h-5 text-slate-400 absolute left-4.5 top-5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by task: 'generate cinematic video', 'voice cloning', 'SVG vector'..."
                    className="w-full bg-[#0b0e22] border-2 border-slate-700/80 hover:border-cyan-500/60 focus:border-cyan-400 rounded-2xl pl-12 pr-10 py-3.5 text-sm sm:text-base text-white shadow-2xl focus:outline-none transition-all placeholder:text-slate-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-5 text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Popular Task Chips */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5 text-xs">
                  <span className="text-slate-500 text-[11px] font-bold mr-1">Trending Tasks:</span>
                  {POPULAR_TASKS.map(task => (
                    <button
                      key={task}
                      onClick={() => setSearchQuery(task)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] transition-all ${
                        searchQuery === task 
                          ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200 font-bold'
                          : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-white'
                      }`}
                    >
                      {task}
                    </button>
                  ))}
                </div>

                {/* Instant Curated Spotlights */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      setSearchQuery('unlimited video generation');
                      setSelectedCategory('All');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-900/60 via-pink-900/50 to-indigo-900/60 border border-purple-500/40 hover:border-purple-400 text-purple-200 text-xs font-bold transition-all shadow-lg flex items-center gap-1.5"
                  >
                    <span>🎬</span>
                    <span>Unlimited Video Generation (Wan 2.1 & Runway)</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-purple-500/30 text-[10px] text-purple-300">Spotlight</span>
                  </button>
                  <button
                    onClick={() => {
                      setSearchQuery('cloud gaming streaming');
                      setSelectedCategory('3D & Spatial');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-900/60 to-blue-900/60 border border-cyan-500/40 hover:border-cyan-400 text-cyan-200 text-xs font-bold transition-all shadow-lg flex items-center gap-1.5"
                  >
                    <span>🎮</span>
                    <span>Nuage Cloud Gaming (Cyberpunk 2077)</span>
                  </button>
                  <button
                    onClick={() => {
                      setSearchQuery('retro console emulation');
                      setSelectedCategory('3D & Spatial');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-900/60 to-red-900/60 border border-amber-500/40 hover:border-amber-400 text-amber-200 text-xs font-bold transition-all shadow-lg flex items-center gap-1.5"
                  >
                    <span>🕹️</span>
                    <span>Emulator Games Zone (Consoles)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Filter Ribbons */}
            <div className="space-y-3 bg-[#0a0c1a] border border-slate-800/80 p-4 rounded-2xl">
              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
                {[
                  'All',
                  'Video & Cinema',
                  'Audio & Music',
                  'Design & Images',
                  'Coding & Dev',
                  'Writing & SEO',
                  'Business & Productivity',
                  '3D & Spatial'
                ].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                      selectedCategory === cat
                        ? 'bg-cyan-600 text-white border-cyan-400 shadow-md'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Sub-Filters: Pricing, Platform, Sort By */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/60 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  {/* Pricing Filter */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 font-bold">Pricing:</span>
                    <select
                      value={selectedPricing}
                      onChange={(e) => setSelectedPricing(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200 outline-none focus:border-cyan-500"
                    >
                      <option value="All">All Pricing</option>
                      <option value="Free">Free</option>
                      <option value="Freemium">Freemium</option>
                      <option value="Paid">Paid</option>
                      <option value="Open Source">Open Source</option>
                    </select>
                  </div>

                  {/* Platform Filter */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500 font-bold">Platform:</span>
                    <select
                      value={selectedPlatform}
                      onChange={(e) => setSelectedPlatform(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200 outline-none focus:border-cyan-500"
                    >
                      <option value="All">All Platforms</option>
                      <option value="Web">Web</option>
                      <option value="API">API</option>
                      <option value="Mac">Mac</option>
                      <option value="Windows">Windows</option>
                      <option value="iOS">iOS</option>
                      <option value="Self-hosted">Self-hosted</option>
                    </select>
                  </div>
                </div>

                {/* Sort Option */}
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-bold">Sort By:</span>
                  <select
                    value={sortBy}
                    onChange={(e: any) => setSortBy(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200 outline-none focus:border-cyan-500"
                  >
                    <option value="popular">Most Popular (Upvotes)</option>
                    <option value="rating">Highest Rated (Stars)</option>
                    <option value="newest">Newest Released</option>
                    <option value="price_low">Lowest Price ($/mo)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Directory Grid of AI Tools */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTools.map(tool => {
                const isBookmarked = bookmarkedIds.includes(tool.id);
                const isInStack = myStack.some(t => t.id === tool.id);

                return (
                  <div
                    key={tool.id}
                    onClick={() => setDetailModalTool(tool)}
                    className="group bg-[#0c0f22] border border-slate-800/90 hover:border-cyan-500/60 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 shadow-lg hover:shadow-cyan-950/20 flex flex-col justify-between cursor-pointer relative"
                  >
                    {/* Top Row: Category, Pricing Badge & Actions */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2.5 py-0.5 rounded-full">
                          {tool.category}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                            tool.pricing === 'Free' || tool.pricing === 'Open Source'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : tool.pricing === 'Freemium'
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          }`}>
                            {tool.pricing} {tool.priceMonthly > 0 ? `($${tool.priceMonthly}/mo)` : ''}
                          </span>

                          <button
                            onClick={(e) => toggleBookmark(tool.id, e)}
                            className="p-1 rounded-lg text-slate-400 hover:text-amber-400 transition-colors"
                            title={isBookmarked ? 'Remove Bookmark' : 'Save Tool'}
                          >
                            {isBookmarked ? (
                              <BookmarkCheck className="w-4 h-4 text-amber-400 fill-amber-400" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Tool Header: Graphical Icon Emblem + Title & Tagline */}
                      <div className="flex items-start gap-3.5 pt-1">
                        <div
                          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-md group-hover:scale-110 transition-transform duration-300 relative overflow-hidden"
                          style={{
                            background: getCategoryGradient(tool.category),
                            boxShadow: '0 6px 16px rgba(0,0,0,0.45), inset 0 1px 1.5px rgba(255,255,255,0.45)',
                          }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
                          <div className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                            {getCategoryIcon(tool.category)}
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors flex items-center gap-1.5 truncate">
                              <span className="truncate">{tool.name}</span>
                              {tool.featured && (
                                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" title="Featured Tool" />
                              )}
                            </h3>

                            {/* Upvotes */}
                            <button
                              onClick={(e) => handleUpvote(tool.id, e)}
                              className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 hover:text-white shrink-0 ml-1"
                            >
                              <ThumbsUp className="w-3 h-3 text-cyan-400" />
                              <span className="font-mono text-[11px] font-bold">{tool.upvotes}</span>
                            </button>
                          </div>

                          <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                            {tool.tagline}
                          </p>
                        </div>
                      </div>

                      {/* Primary Tasks (Click to filter) */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {tool.tasks.slice(0, 3).map((task, i) => (
                          <span
                            key={i}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSearchQuery(task);
                            }}
                            className="text-[10px] font-mono bg-slate-950 px-2 py-0.5 rounded text-slate-400 border border-slate-800 hover:border-cyan-500 hover:text-cyan-300 transition-colors"
                          >
                            #{task}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Metadata & Actions */}
                    <div className="pt-4 mt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-amber-400 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{tool.rating}</span>
                        <span className="text-[10px] text-slate-500 font-normal">({tool.reviewCount})</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => toggleStack(tool, e)}
                          className={`px-2.5 py-1 rounded-lg font-bold text-[11px] border transition-all ${
                            isInStack
                              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                          }`}
                        >
                          {isInStack ? 'In Stack ✓' : '+ Add to Stack'}
                        </button>

                        <a
                          href={tool.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500 text-slate-400 hover:text-white transition-colors"
                          title="Visit Website"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredTools.length === 0 && (
              <div className="text-center py-16 bg-[#0c0f22] border border-slate-800 rounded-3xl p-8 space-y-3">
                <Search className="w-8 h-8 text-slate-600 mx-auto" />
                <h3 className="text-base font-bold text-white">No AI Tools found for this query</h3>
                <p className="text-xs text-slate-400">Try adjusting your filters or searching for generic tasks like "video", "code", "audio", or "3D".</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedPricing('All');
                    setSelectedPlatform('All');
                    setOnlyBookmarks(false);
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white rounded-xl"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: INTERACTIVE AI TASK MATCHER & CONSULTANT (GEMINI) */}
        {/* ======================================================== */}
        {activeTab === 'task_ai' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-[#0c0f22] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="space-y-2">
                <span className="px-3 py-1 bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold uppercase rounded-full">
                  AI Task Consultant
                </span>
                <h2 className="text-2xl font-black text-white">Natural Language Task to Tool Pipeline</h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Describe what you want to achieve or build in plain English. Our engine chains the exact sequence of AI models, estimates monthly costs, and explains trade-offs.
                </p>
              </div>

              {/* Task Input Box */}
              <div className="space-y-3">
                <textarea
                  rows={3}
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="e.g. I want to build a fully automated YouTube documentary channel with script, voiceover, 4K b-roll, and thumbnail generation..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-500 shadow-inner custom-scrollbar"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-500">
                    💡 Tip: Mention your desired output format, budget, or preferred platforms.
                  </div>

                  <button
                    onClick={handleConsultAITask}
                    disabled={isMatchingTask || !taskInput.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-lg shadow-cyan-900/40 transition-all flex items-center gap-2"
                  >
                    {isMatchingTask ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Chaining AI Tools...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Analyze & Generate Tool Pipeline
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* AI Recommendation Output */}
              {aiTaskRecommendation && (
                <div className="pt-6 border-t border-slate-800/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Recommended Execution Plan
                    </span>

                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(aiTaskRecommendation);
                        alert('Workflow copied to clipboard!');
                      }}
                      className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Copy Workflow
                    </button>
                  </div>

                  <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800/90 text-xs sm:text-sm text-slate-200 leading-relaxed font-sans whitespace-pre-line space-y-3">
                    {aiTaskRecommendation}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: PERSONAL AI STACK & MONTHLY BUDGET CALCULATOR     */}
        {/* ======================================================== */}
        {activeTab === 'stack_builder' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Stack Configuration (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-[#0c0f22] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Layers className="w-5 h-5 text-cyan-400" /> Active AI Subscriptions
                      </h2>
                      <p className="text-xs text-slate-400">Track and optimize your monthly software stack</p>
                    </div>

                    <input
                      type="text"
                      value={stackName}
                      onChange={(e) => setStackName(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-bold"
                    />
                  </div>

                  {/* Redundancy Alerts */}
                  {stackTotals.redundancies.length > 0 && (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                        <span>Potential Subscription Overlap Detected</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        You have multiple active tools under the same category:
                      </p>
                      {stackTotals.redundancies.map(([cat, tools]) => (
                        <div key={cat} className="text-[11px] text-amber-200 font-mono bg-black/40 px-3 py-1 rounded">
                          {cat}: {tools.join(' + ')}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tools List in Stack */}
                  <div className="space-y-3">
                    {myStack.map(tool => (
                      <div
                        key={tool.id}
                        className="bg-slate-950 border border-slate-800/90 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-cyan-400 text-xs">
                            {tool.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-white text-xs block">{tool.name}</span>
                            <span className="text-[10px] text-slate-400">{tool.category} • {tool.pricing}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <span className="font-mono font-bold text-white text-sm">
                              ${tool.priceMonthly}
                            </span>
                            <span className="text-[10px] text-slate-500 block">/month</span>
                          </div>

                          <button
                            onClick={() => toggleStack(tool)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                            title="Remove from Stack"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {myStack.length === 0 && (
                      <div className="text-center py-8 text-xs text-slate-500">
                        Your stack is currently empty. Click "+ Add to Stack" on any tool card in the directory.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Financial Summary & Optimization (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-[#0c0f22] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-400" /> Stack Budget Summary
                  </h3>

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Total Monthly Cost:</span>
                      <span className="text-xl font-black text-cyan-400 font-mono">
                        ${stackTotals.monthly}
                        <span className="text-xs text-slate-500 font-normal">/mo</span>
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs border-t border-slate-800/60 pt-2">
                      <span className="text-slate-400">Annual Run-Rate:</span>
                      <span className="text-sm font-bold text-emerald-400 font-mono">
                        ${stackTotals.annual}
                        <span className="text-xs text-slate-500 font-normal">/yr</span>
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs border-t border-slate-800/60 pt-2">
                      <span className="text-slate-400">Active Subscriptions:</span>
                      <span className="text-xs font-bold text-white font-mono">
                        {myStack.length} Tools
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        const json = JSON.stringify(myStack, null, 2);
                        const blob = new Blob([json], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `my-ai-stack-${Date.now()}.json`;
                        a.click();
                      }}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all border border-slate-800 flex items-center justify-center gap-2"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Export Stack (.json)
                    </button>

                    <button
                      onClick={() => {
                        setMyStack([
                          INITIAL_AI_TOOLS.find(t => t.id === 'claude-35-sonnet')!,
                          INITIAL_AI_TOOLS.find(t => t.id === 'cursor-editor')!
                        ]);
                      }}
                      className="w-full py-2 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 rounded-xl text-[11px] font-bold transition-all"
                    >
                      Optimize to Lean Core Stack
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: SIDE-BY-SIDE TOOL COMPARISON MATRIX               */}
        {/* ======================================================== */}
        {activeTab === 'compare' && (
          <div className="space-y-6">
            <div className="bg-[#0c0f22] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <ArrowUpDown className="w-5 h-5 text-cyan-400" /> Side-by-Side Tool Comparison
                </h2>
                <p className="text-xs text-slate-400">Compare pricing, primary tasks, ratings, pros, and trade-offs directly</p>
              </div>

              {/* Tools Selector */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-400 font-bold">Select Tools:</span>
                {toolsList.map(t => {
                  const isCompared = compareIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      onClick={() => toggleCompare(t.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                        isCompared
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {t.name}
                    </button>
                  );
                })}
              </div>

              {/* Comparison Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                {compareIds.map(id => {
                  const tool = toolsList.find(t => t.id === id);
                  if (!tool) return null;

                  return (
                    <div key={tool.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-base font-bold text-white">{tool.name}</h3>
                          <span className="text-[11px] text-cyan-400">{tool.category}</span>
                        </div>
                        <button
                          onClick={() => toggleCompare(tool.id)}
                          className="text-slate-500 hover:text-rose-400 text-xs"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                          <span className="text-slate-400">Pricing Tier:</span>
                          <span className="font-bold text-white">{tool.pricing} (${tool.priceMonthly}/mo)</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                          <span className="text-slate-400">Community Rating:</span>
                          <span className="font-bold text-amber-400 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-400" /> {tool.rating} ({tool.reviewCount})
                          </span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                          <span className="text-slate-400">Supported Platforms:</span>
                          <span className="text-slate-300 font-mono text-[11px]">{tool.platforms.join(', ')}</span>
                        </div>
                      </div>

                      {/* Pros */}
                      <div className="space-y-1 text-xs">
                        <span className="text-[10px] uppercase font-bold text-emerald-400">Key Strengths:</span>
                        {tool.pros.map((p, idx) => (
                          <div key={idx} className="flex items-start gap-1.5 text-slate-300 text-[11px]">
                            <Check className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{p}</span>
                          </div>
                        ))}
                      </div>

                      {/* Cons */}
                      <div className="space-y-1 text-xs">
                        <span className="text-[10px] uppercase font-bold text-rose-400">Limitations:</span>
                        {tool.cons.map((c, idx) => (
                          <div key={idx} className="flex items-start gap-1.5 text-slate-400 text-[11px]">
                            <span className="text-rose-400 shrink-0">•</span>
                            <span>{c}</span>
                          </div>
                        ))}
                      </div>

                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all block text-center"
                      >
                        Visit Official Site <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: CHRONOLOGICAL AI RELEASE TIMELINE (2022 - 2026)   */}
        {/* ======================================================== */}
        {activeTab === 'timeline' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-[#0c0f22] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-400" /> AI Foundation Model Milestones & Releases
                </h2>
                <p className="text-xs text-slate-400">A historical and contemporary archive of breakthrough generative releases</p>
              </div>

              <div className="relative border-l-2 border-slate-800 pl-6 ml-3 space-y-8">
                {[
                  { date: 'February 2026', title: 'Agentic Autonomous Coding & Realtime Multimodal Orchestration', desc: 'Claude Code and Gemini 2.0 Flash reasoning agent workflows become standard across software engineering.' },
                  { date: 'October 2024', title: 'Recraft v3 Native Vector Engine & Bolt.new WebContainers', desc: 'True vector SVG generation and full in-browser full-stack application development ecosystems launch.' },
                  { date: 'August 2024', title: 'FLUX.1 Open-Weights Image Model & Ideogram v2 Typography', desc: 'Black Forest Labs releases 12B FLUX.1 with photoreal human hands, disrupting closed-source dominance.' },
                  { date: 'June 2024', title: 'Claude 3.5 Sonnet & Runway Gen-3 Alpha Cinematic Video', desc: 'Anthropic sets benchmark records in code & writing with Artifacts; Runway pioneers hyper-realistic camera dynamics.' },
                  { date: 'May 2024', title: 'Suno v3.5 & Udio AI Stereo Music Breakthroughs', desc: 'Generative audio reaches radio-broadcast quality with full vocals, stems, and verse/chorus structure.' },
                  { date: 'September 2023', title: 'Cursor AI Code Editor & Notion AI Workspace', desc: 'Multi-file composer IDEs and integrated enterprise workspace knowledge retrieval go mainstream.' },
                  { date: 'January 2023', title: 'ElevenLabs Voice Engine & Instant Voice Cloning', desc: 'Generative emotional speech synthesis eliminates robotic text-to-speech artifacts.' },
                  { date: 'November 2022', title: 'The Generative AI Revolution Begins', desc: 'ChatGPT and Stable Diffusion launch into public consciousness, defining modern LLM interfaces.' }
                ].map((item, idx) => (
                  <div key={idx} className="relative space-y-1">
                    <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-cyan-500 border-2 border-[#0c0f22]" />
                    <span className="text-[10px] font-mono text-cyan-400 font-bold block">{item.date}</span>
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: "SUBMIT AN AI TOOL" COMMUNITY WORKFLOW            */}
        {/* ======================================================== */}
        {activeTab === 'submit' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-[#0c0f22] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-cyan-400" /> Submit an AI Tool to the Directory
                </h2>
                <p className="text-xs text-slate-400">Join our community database. Submissions are instantly validated and mapped to relevant tasks.</p>
              </div>

              {submitSuccess ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <h3 className="text-sm font-bold text-white">Tool Successfully Added to Directory!</h3>
                  <p className="text-xs text-slate-400">Redirecting to directory view...</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitTool} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Tool Name *</label>
                    <input
                      type="text"
                      required
                      value={submitForm.name}
                      onChange={e => setSubmitForm({ ...submitForm, name: e.target.value })}
                      placeholder="e.g. DreamWeaver AI"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Official Website URL *</label>
                    <input
                      type="url"
                      required
                      value={submitForm.url}
                      onChange={e => setSubmitForm({ ...submitForm, url: e.target.value })}
                      placeholder="https://yourtool.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Tagline / Short Pitch</label>
                    <input
                      type="text"
                      value={submitForm.tagline}
                      onChange={e => setSubmitForm({ ...submitForm, tagline: e.target.value })}
                      placeholder="e.g. Next-generation vector graphics generator"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Category</label>
                      <select
                        value={submitForm.category}
                        onChange={e => setSubmitForm({ ...submitForm, category: e.target.value as any })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option>Video & Cinema</option>
                        <option>Audio & Music</option>
                        <option>Design & Images</option>
                        <option>Coding & Dev</option>
                        <option>Writing & SEO</option>
                        <option>Business & Productivity</option>
                        <option>3D & Spatial</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Pricing Model</label>
                      <select
                        value={submitForm.pricing}
                        onChange={e => setSubmitForm({ ...submitForm, pricing: e.target.value as any })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option>Free</option>
                        <option>Freemium</option>
                        <option>Paid</option>
                        <option>Open Source</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Primary Tasks (Comma separated)</label>
                    <input
                      type="text"
                      value={submitForm.tasks}
                      onChange={e => setSubmitForm({ ...submitForm, tasks: e.target.value })}
                      placeholder="e.g. generate vector logo, remove background, SVG export"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-900/40 transition-all mt-2"
                  >
                    Submit Tool to Directory
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

      </main>

      {/* ======================================================== */}
      {/* TOOL PROFILE DETAIL MODAL (THE TAAFT PROFILE EXPERIENCE)  */}
      {/* ======================================================== */}
      {detailModalTool && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1126] border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar p-6 sm:p-8 space-y-6 shadow-2xl relative">
            {/* Close Button */}
            <button
              onClick={() => setDetailModalTool(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-3 py-1 rounded-full">
                  {detailModalTool.category}
                </span>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-3 py-1 rounded-full">
                  {detailModalTool.pricing} (${detailModalTool.priceMonthly}/mo)
                </span>
              </div>

              <h2 className="text-2xl font-black text-white flex items-center gap-2">
                {detailModalTool.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {detailModalTool.description}
              </p>
            </div>

            {/* Pricing Tiers & Details */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400">Pricing Breakdown:</span>
              <p className="text-xs font-mono text-cyan-300">{detailModalTool.pricingDetails}</p>
            </div>

            {/* Pros & Cons Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[11px] uppercase font-bold text-emerald-400">What It Excels At:</span>
                {detailModalTool.pros.map((p, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-xs text-slate-300">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[11px] uppercase font-bold text-rose-400">Trade-offs & Limits:</span>
                {detailModalTool.cons.map((c, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-xs text-slate-400">
                    <span className="text-rose-400 shrink-0">•</span>
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tasks it Solves */}
            <div className="space-y-2">
              <span className="text-[11px] uppercase font-bold text-slate-400">Tasks Handled:</span>
              <div className="flex flex-wrap gap-1.5">
                {detailModalTool.tasks.map((task, i) => (
                  <span key={i} className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-300">
                    #{task}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => toggleStack(detailModalTool, e)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-800 hover:border-cyan-500 text-white transition-all"
                >
                  {myStack.some(t => t.id === detailModalTool.id) ? 'Remove from Stack' : '+ Add to My Stack'}
                </button>

                <button
                  onClick={(e) => toggleBookmark(detailModalTool.id, e)}
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500 text-slate-300 hover:text-amber-400 transition-colors"
                  title="Bookmark"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>

              <a
                href={detailModalTool.url}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 via-indigo-600 to-fuchsia-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-900/40 flex items-center gap-2 transition-all"
              >
                Launch Official Site <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIToolsDirectoryStudio;
