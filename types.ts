
export enum ChatRole {
  USER = 'user',
  MODEL = 'model',
  ASSISTANT = 'assistant', 
  FUNCTION = 'function',
  TOOL = 'tool', 
}

export interface AdCopy {
  headline: string;
  primaryText: string;
}

export enum AdPlatform {
  FACEBOOK_FEED = 'facebook_feed',
  INSTAGRAM_STORY = 'instagram_story',
  TIKTOK_VIDEO = 'tiktok_video',
}

export interface AdCreative {
  copy: AdCopy;
  visualUrl: string;
  logoUrl?: string;
  cta: string;
  platform: AdPlatform;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text?: string;
  images?: string[]; 
  videoUrl?: string; 
  videoOperation?: any; 
  audioBlob?: Uint8Array; 
  audioDuration?: number; 
  isTyping?: boolean; 
  transcription?: string; 
  isSpeaking?: boolean; 
  isLoading?: boolean; 
  sourceUrls?: { uri: string; title: string }[]; 
  errorMessage?: string; 
  adCreative?: AdCreative; 
  subtitleContent?: string; 
}

export enum LiveAudioState {
  IDLE = 'idle',
  REQUESTING_PERMISSION = 'requesting_permission',
  RECORDING = 'recording',
  PROCESSING = 'processing',
  PLAYING_RESPONSE = 'playing_response',
  ERROR = 'error',
}

export interface AudioDecodedData {
  buffer: AudioBuffer;
  duration: number;
}

export type LiveSessionPromise = Promise<any> | null;

// --- Consolidated TrueArtAvatar Mega-Studio Modes ---
export enum ChatMode {
  DASHBOARD = 'dashboard',
  
  // 1. Unified Video Production
  VIDEO_PRO_SUITE = 'video_pro_suite', 
  
  // 2. Unified Audio & Voice
  AUDIO_VOICE_LAB = 'audio_voice_lab',
  
  // 3. Unified Visual Design
  VISUAL_DESIGN_STUDIO = 'visual_design_studio',
  
  // 4. Unified Marketing & Growth
  GROWTH_MARKETING_MATRIX = 'growth_marketing_matrix',
  
  // 5. Unified Automation & Engineering
  AUTOMATION_ENGINEERING_LAB = 'automation_engineering_lab',
  
  // 6. Unified Specialized Content
  SOCIAL_CONTENT_FACTORY = 'social_content_factory',
  
  // 7. Unified Virtual & Spatial
  VIRTUAL_SPATIAL_REALITY = 'virtual_spatial_reality',

  // 8. AI Task Directory & Stack Matrix (There's An AI For That generic equivalent)
  AI_TOOLS_DIRECTORY = 'ai_tools_directory',

  // 9. TrueArtAvatar FPV Drone Simulator & Flight School
  FPV_SIMULATOR = 'fpv_simulator',

  // 10. TrueArtAvatar Cinematography Mastery Studio
  CINEMATOGRAPHY_MASTERY = 'cinematography_mastery',

  // 11. TrueArtAvatar Cinema Studio (OpenMontage Agentic Video Production System)
  CINEMA_STUDIO = 'cinema_studio',
  OPEN_MONTAGE_STUDIO = 'cinema_studio',

  // 12. OpenScreen GPU-Accelerated Screen Recorder & AI Demo Video Studio
  OPEN_SCREEN_STUDIO = 'open_screen_studio',

  // 13. Autonomous Viral Factory (Generic faceless video automation)
  AUTONOMOUS_VIRAL_FACTORY = 'autonomous_viral_factory',

  // 14. Autonomous AI Cooking Studio (Viral recipe video generation)
  AUTONOMOUS_COOKING_STUDIO = 'autonomous_cooking_studio',

  // 15. TrueArtAvatar Music Studio (Overchords Pro Engine - Scales, Chords, Practice Studio & Tabs)
  TRUEARTAVATAR_OVERCHORDS_STUDIO = 'trueartavatar_overchords_studio',

  // 16. Artma.io AI Art Studio & Masterpiece Gallery
  ARTMA_IO_STUDIO = 'artma_io_studio',

  // 17. TrueArtAvatar Physical Key Notches Identifier & Pin-Tumbler Simulator
  PHYSICAL_KEY_NOTCH_SIMULATOR = 'physical_key_notch_simulator',

  // 18. Pocket Voice TTS Studio (Rebranding pocket ttd to voice TTS)
  POCKET_TTS_STUDIO = 'pocket_tts_studio',

  // 19. TrueArtAvatar AI-Native Social Media Agent Team
  SOCIAL_MEDIA_AGENT_TEAM = 'social_media_agent_team',

  // 20. TrueArtAvatar Cinematic Flow (movieflow.ai counterpart)
  TRUEART_MOVIE_FLOW_STUDIO = 'trueart_movie_flow_studio',

  // 21. TrueArtAvatar Vocal Practice Studio (riyazdaily.com counterpart)
  TRUEART_VOCAL_PRACTICE_STUDIO = 'trueart_vocal_practice_studio',

  // 22. TrueArtAvatar AI Portrait & Product Photo Studio (Generic)
  TRUEART_PORTRAIT_PHOTO_STUDIO = 'trueart_portrait_photo_studio',

  // 23. TrueArtAvatar Engraving & Relief Studio (Dither, Halftone, Vector, G-Code, DXF & STL)
  ENGRAVING_IMAGE_CREATOR = 'engraving_image_creator',

  // 24. TrueArtAvatar AutoShorts Factory (Automated Script, Stock B-Roll, TTS, SRT, BGM Ducking & FFmpeg MP4)
  AUTO_SHORTS_FACTORY = 'auto_shorts_factory',

  // 25. TrueArtAvatar UltronAI (8-Step Agentic Assistant: VoiceTTS, CoreBrain, VidChannel, CalendarOps, Calls, Stocks & MemVault)
  ULTRON_AI_STUDIO = 'ultron_ai_studio',

  // 26. TrueArtAvatar TubeFlow (5-Step Free-Tier Channel Automation Chain & Monetization Guard)
  FREE_CHANNEL_AUTOMATION_STUDIO = 'free_channel_automation_studio',

  // 27. TrueArtAvatarS (Uniform Screenwriting Suite: Fountain, FDX, OSF, Beat Board, Stripboard & Revisions)
  TRUEARTAVATAR_SCRIPT_STUDIO = 'trueartavatar_script_studio',

  // 28. TrueArtAvatar Okapi (Localization Standards: Rainbow Pipeline, XLIFF 1.2/2.0, TMX, SRX, TBX, CheckMate QA & Tikal CLI)
  OKAPI_LOCALIZATION_STUDIO = 'okapi_localization_studio',

  // 29. TrueAvatarM (Loomtune Counterpart: AI Track Mastering, EQ Balancing, Loudness Normalization & YouTube Playlist Compilation)
  TRUEAVATARM_STUDIO = 'trueavatarm_studio',

  // 30. TrueArtAvatar VectorSVG (2048px Multimodal & Deterministic Raster-to-SVG Tracing, Semantic Layers & Optimizer)
  UNLIMITED_SVG_STUDIO = 'unlimited_svg_studio',

  // 31. TrueArtAvatar RackCAD Studio (3D Scanned Motherboard 1U/2U Rackmount Enclosure Designer & CFD Airflow)
  RACK_CAD_STUDIO = 'rack_cad_studio',

  // 32. Trueartavataryt ClipShield Pro (9-Layer Audio-Visual Fingerprint Protection & Copyright Match Bypass)
  CLIPSHIELD_STUDIO = 'clipshield_studio',

  // 33. TrueArtAvatarTVS (Multi-Cam Live Production Switcher, NDI/PTZ, Chroma Key, Instant Replay, Scoreboard, Audio Mixer & Multi-Destination Bonding)
  TRUEARTAVATARTVS_STUDIO = 'trueartavatartvs_studio',

  // 34. TrueArtAvatar CyberShield (WAF, Anti-Hacking Protection, Rate Limiter, Scrypt Admin Access & Attack Verification Lab)
  CYBER_SECURITY_STUDIO = 'cyber_security_studio',

  // 35. TrueArtAvatar ApiAnything (Turn any website into an agent-callable HTTP/MCP API with layered codecs, scrubbing & self-healing)
  API_ANYTHING_STUDIO = 'api_anything_studio',

  // 36. TrueArtAvatar CutoutAnim (2D Vector Cutout Puppet Animation Studio for Social Reels & Moral Stories)
  CUTOUT_ANIMATION_STUDIO = 'cutout_animation_studio',

  // 37. trueartavatarvdq (YouTube SEO, Keyword Research, Outliers/VPH, Daily Ideas, Thumbnail Composer, Bulk SEO, Competitors & AI Coach)
  TRUEARTAVATAR_VDQ_STUDIO = 'trueartavatar_vdq_studio',

  // --- Core Functional Modes (Used for internal routing or legacy) ---
  CHAT = 'chat',
  CODE_ASSISTANT = 'code_assistant',
  WARDROBE_STUDIO = 'wardrobe_studio',
  MODEL_EXPLORER = 'model_explorer',

  // --- Legacy Mappings (Aliased to Consolidated for compatibility) ---
  MEDIAOPS_STUDIO = 'video_pro_suite',
  VIDEO_HUB = 'video_pro_suite',
  REMOTION_FLICK_STUDIO = 'video_pro_suite',
  SPEED_RAMPING_STUDIO = 'video_pro_suite',
  COSMOS_STUDIO = 'video_pro_suite',
  AUTOAE_STUDIO = 'video_pro_suite',
  GOOGLE_FLOW_STUDIO = 'video_pro_suite',
  LATEST_AI_VIDEO_GENERATOR_STUDIO = 'video_pro_suite',
  
  VOCAL_REMOVER_STUDIO = 'audio_voice_lab',
  MUSIC_STUDIO = 'audio_voice_lab',
  VOICE_AUDIO_STUDIO = 'audio_voice_lab',
  SOUND_HUB = 'audio_voice_lab',
  ADOBE_PODCAST_STUDIO = 'audio_voice_lab',
  SONIC_LAB = 'audio_voice_lab',
  
  IMAGE_STUDIO = 'visual_design_studio',
  IMAGE_HUB = 'visual_design_studio',
  CARICATURE_STUDIO = 'visual_design_studio',
  SKETCH_TO_ANIMATION_STUDIO = 'visual_design_studio',
  CREATOR_TRIO_STUDIO = 'visual_design_studio',
  AESTHETIC_FONT_STUDIO = 'visual_design_studio',
  LOGO_HUB = 'visual_design_studio',
  STITCH_STUDIO = 'visual_design_studio',
  
  RANKCHIEF_STUDIO = 'growth_marketing_matrix',
  CAMPAIGN_AUTO_STUDIO = 'growth_marketing_matrix',
  INFLAME_AI_STUDIO = 'growth_marketing_matrix',
  AD_HUB = 'growth_marketing_matrix',
  SOCIAL_GROWTH_STUDIO = 'growth_marketing_matrix',
  
  COMMAND_LINE_STUDIO = 'automation_engineering_lab',
  PAPERCLIP_STUDIO = 'automation_engineering_lab',
  AGENT_PLATFORM_STUDIO = 'automation_engineering_lab',
  DEVPIK_STUDIO = 'automation_engineering_lab',
  ILOVEFASTTOOLS_STUDIO = 'automation_engineering_lab',
  OPAL_STUDIO = 'automation_engineering_lab',
  GEMINI_SPARK_STUDIO = 'automation_engineering_lab',
  
  YOUTUBE_AGENT_SKILLS_STUDIO = 'social_content_factory',
  MONEY_PRINTER_TURBO_STUDIO = 'social_content_factory',
  FACELESS_RECIPE_STUDIO = 'social_content_factory',
  YOUTUBE_CHANNEL_STUDIO = 'social_content_factory',
  YOUTUBE_ALGORITHM_STUDIO = 'social_content_factory',
  VIRAL_SHORTS_SERIES = 'social_content_factory',
  
  LUMISPACE_STUDIO = 'virtual_spatial_reality',
  APPLE_IPHONE_STUDIO = 'virtual_spatial_reality',

  // Misc / Tool specific
  AI_SKETCHPAD = 'visual_design_studio',
  MAGIC_PHOTO_STUDIO = 'visual_design_studio',
  MAGIC_VIDEO_STUDIO = 'video_pro_suite',
  SONIC_LAB_AUDIO = 'audio_voice_lab',
  OMNI_AD_ORCHESTRATOR = 'growth_marketing_matrix',
  AUTODRAW_STUDIO = 'visual_design_studio',
  TRUE_ART_AVATAR_STUDIO = 'visual_design_studio',
  ARTISTIC_STUDIO = 'visual_design_studio',
  AI_PRESENTER = 'video_pro_suite',
  MAGIC_PHOTO = 'visual_design_studio',
  MAGIC_VIDEO = 'video_pro_suite',
  FACE_SWAP = 'visual_design_studio',
  PHOTOGRAPHY = 'visual_design_studio',
  DIRECTORS_SUITE = 'video_pro_suite',
  TYPOGRAPHY_STUDIO = 'visual_design_studio',
  ELEVENLABS = 'audio_voice_lab',
  FILM_UTILS = 'video_pro_suite',
  PHILOSOPHY_FOLKLORE = 'chat',
  MAKEUP_STYLE = 'visual_design_studio',
  SOUND_DESIGN = 'audio_voice_lab',
  CALLIGRAPHY = 'visual_design_studio',
  VFX_STUDIO = 'video_pro_suite',
  BGM_STUDIO = 'audio_voice_lab',
  DUBBING_STUDIO = 'audio_voice_lab',
  VOICEOVER_STUDIO = 'audio_voice_lab',
  SCRIPT_WRITER = 'social_content_factory',
  STORYBOARD_ARTIST = 'video_pro_suite',
  PRODUCTION_DESIGNER = 'video_pro_suite',
  FACELESS_WORKFLOW = 'social_content_factory',
  AVATAR_VIDEO = 'video_pro_suite',
  COLOR_STUDIO = 'video_pro_suite',
  AUDIENCE_GROWTH_STUDIO = 'growth_marketing_matrix',
  MONETIZATION_TRACKER = 'growth_marketing_matrix',
  REVENUE_STREAM_GENERATOR = 'growth_marketing_matrix',
  STORYSET_STUDIO = 'visual_design_studio',
  TYPING_CLUB = 'automation_engineering_lab',
  TTS_STUDIO = 'audio_voice_lab',
  VIDEO_AI_STUDIO = 'video_pro_suite',
  ROTATO_STUDIO = 'video_pro_suite',
  VIDNOZ_STUDIO = 'video_pro_suite',
  HOOK_VAULT_STUDIO = 'growth_marketing_matrix',
  WINNINGHUNTER_STUDIO = 'growth_marketing_matrix',
  REMOTE_JOBS_STUDIO = 'growth_marketing_matrix',
  AD_COPY_STUDIO = 'growth_marketing_matrix',
  IMAGE_ENHANCEMENT_STUDIO = 'visual_design_studio',
  AD_DESIGN_STUDIO = 'growth_marketing_matrix',
  MAGNIFIC_STUDIO = 'visual_design_studio',
  FRAMER_STUDIO = 'visual_design_studio',
  STOCKIMG_STUDIO = 'visual_design_studio',
  FACEBOOK_AD_LIBRARY_STUDIO = 'growth_marketing_matrix',
  FILE_UTILITY_STUDIO = 'automation_engineering_lab',
  TREND_RESEARCH_STUDIO = 'growth_marketing_matrix',
  MAGIC_ERASER_STUDIO = 'visual_design_studio',
  FRIDAY_STUDIO = 'automation_engineering_lab',
  AI_TOOLS_DIRECTORY_STUDIO = 'automation_engineering_lab',
  URL_SHORTENER_STUDIO = 'automation_engineering_lab',
  OXOLO_VIDEO_STUDIO = 'video_pro_suite',
  FREE_IMAGE_STUDIO = 'visual_design_studio',
  TYPINGMIND_STUDIO = 'automation_engineering_lab',
  WINRUNNER_STUDIO = 'automation_engineering_lab',
  LOADRUNNER_STUDIO = 'automation_engineering_lab',
  QTP_STUDIO = 'automation_engineering_lab',
  OPENUI_STUDIO = 'visual_design_studio',
  PNGMAKER_STUDIO = 'visual_design_studio',
  LORDICON_STUDIO = 'visual_design_studio',
  THESTOCKS_STUDIO = 'visual_design_studio',
  ADOBE_PODCAST_STUDIO_LEGACY = 'audio_voice_lab',
  MIXKIT_STUDIO = 'video_pro_suite',
  JITTER_STUDIO = 'video_pro_suite',
  GITHUB_STUDIO = 'automation_engineering_lab',
  DISCORD_STUDIO = 'automation_engineering_lab',
  BLYNK_ADS_STUDIO = 'growth_marketing_matrix',
  CLIPSHLIP_STUDIO = 'video_pro_suite',
  VIDEO_TEMPLATE_STUDIO = 'video_pro_suite',
  COLLABORATION_STUDIO = 'automation_engineering_lab',
  ENHANCED_AUDIO_STUDIO = 'audio_voice_lab',
  OMNI_VIDEO_STUDIO = 'video_pro_suite',
  PICS_STUDIO = 'visual_design_studio',
  POMELLI_STUDIO = 'growth_marketing_matrix',
  CODEMENDER_STUDIO = 'automation_engineering_lab',
  ALPHAEVOLVE_STUDIO = 'automation_engineering_lab',
  GEMINI_ROBOTICS_STUDIO = 'automation_engineering_lab',
  OMNI_FLASH_STUDIO = 'automation_engineering_lab',
  AMIE_STUDIO = 'automation_engineering_lab',
  GEMINI_DATA_AGENTS_STUDIO = 'automation_engineering_lab',
  VIDEO_CREATION_HUB = 'video_pro_suite',
  LOGO_HUB_LEGACY = 'visual_design_studio',
  SOUND_HUB_LEGACY = 'audio_voice_lab',
  WAN_VIDEO_STUDIO = 'video_pro_suite',
  ANIMASTER_STUDIO = 'video_pro_suite',
  SKYPER_UI_STUDIO = 'visual_design_studio',
  VENGEANCE_UI_STUDIO = 'visual_design_studio',
  APPAREL_AGENT = 'visual_design_studio',
  POSTER_AGENT = 'visual_design_studio',
  VIDEO_AGENT = 'video_pro_suite',
  KARAOKE_STUDIO = 'audio_voice_lab',
  DEEPBRAIN_STUDIO = 'video_pro_suite',
  AUDIO_STUDIO = 'audio_voice_lab',
  SORA_STUDIO = 'video_pro_suite',
  VEO_STUDIO = 'video_pro_suite',
  KLING_STUDIO = 'video_pro_suite',
  STORYFLOW_STUDIO = 'video_pro_suite',
  LTX_STUDIO = 'video_pro_suite',
  HIGSFIELD_STUDIO = 'video_pro_suite',
  AUTODESK_FLOW_STUDIO = 'video_pro_suite',
  SWITCH_X_STUDIO = 'video_pro_suite',
  PIPELINE_HUB_STUDIO = 'video_pro_suite',
  VIRTUAL_PRODUCTION_STUDIO = 'video_pro_suite',
  PRODUCTION_TRACKER_STUDIO = 'video_pro_suite',
  HARDWARE_REGISTRY = 'automation_engineering_lab',
  FORMAT_CONVERTER = 'automation_engineering_lab',
  BACKUP_STUDIO = 'automation_engineering_lab',
  PROMPT_LIBRARY = 'automation_engineering_lab',
  AD_GENERATOR_STUDIO = 'growth_marketing_matrix',
  TRIPO_AI_STUDIO = 'automation_engineering_lab',
  VIDEO_SOFT_DEV_STUDIO = 'automation_engineering_lab',
  GENIALLY_STUDIO = 'automation_engineering_lab',
  ONLINE_EARNING_HUB_STUDIO = 'growth_marketing_matrix',
  SUPER_SIMPLE_STUDIO = 'automation_engineering_lab',
  TENSET_STUDIO = 'automation_engineering_lab',
  GEMINIGEN_STUDIO = 'visual_design_studio',
  HUNYUAN_VIDEO_STUDIO = 'video_pro_suite',
  SUPER_VIDEO_HUB_STUDIO = 'video_pro_suite',
  ROXY_MIXER_STUDIO = 'audio_voice_lab',
  MEME_STUDIO = 'visual_design_studio',
  MINIMAX_STUDIO = 'video_pro_suite',
  HAILOU_STUDIO = 'video_pro_suite',
  LUMA_STUDIO = 'video_pro_suite',
  UDIO_STUDIO = 'audio_voice_lab',
  EYEMATCH_STUDIO = 'visual_design_studio',
  FACE_MATCH_STUDIO = 'visual_design_studio',
  HEYGEN_STUDIO = 'video_pro_suite',
  SYNTHESIA_STUDIO = 'video_pro_suite',
  WAN2GP_STUDIO = 'video_pro_suite',
  REVE_ADS_STUDIO = 'growth_marketing_matrix',
  FREE_VIDEO_EDITOR_HUB = 'video_pro_suite',
  PIXABAY_MEDIA_STUDIO = 'video_pro_suite',
  IDEOGRAM_STUDIO = 'visual_design_studio',
  KREA_STUDIO = 'visual_design_studio',
  NAPKIN_STUDIO = 'visual_design_studio',
  TERMINAL_STUDIO = 'automation_engineering_lab',
  CLI_STUDIO = 'automation_engineering_lab',
  INDIAN_RECIPE_STUDIO = 'social_content_factory',
  RECIPE_VIDEO_STUDIO = 'social_content_factory',
  YOUTUBE_SETTINGS = 'social_content_factory',
  YOUTUBE_ALGORITHM_STANDARDS = 'social_content_factory',
  ALGORITHM_STUDIO = 'social_content_factory',
  RANKCHIEF_SEO_STUDIO = 'growth_marketing_matrix',
  SEO_GROWTH_STUDIO = 'growth_marketing_matrix',
  MONEYPRINTER_STUDIO = 'social_content_factory',
  AUTONOMOUS_VIDEO_STUDIO = 'social_content_factory',
  NVIDIA_KIMODO_VISION_STUDIO = 'automation_engineering_lab',
  AI_VISION_STUDIO = 'automation_engineering_lab',
  PEOPLE_COUNTING_STUDIO = 'automation_engineering_lab',
  AI_VIDEO_GENERATOR_STUDIO = 'video_pro_suite',
  WAN_2_1_STUDIO = 'video_pro_suite',
  OPENSORA_STUDIO = 'video_pro_suite',
  CREATOR_PLANETX_STUDIO = 'visual_design_studio',
  ARTISTIC_DRAWING_STUDIO = 'visual_design_studio',
  SKETCH_ANIMATOR = 'visual_design_studio',
  INFLAME_STUDIO = 'growth_marketing_matrix',
  INFLAME_TOOLS = 'growth_marketing_matrix',
  OMNIROUTE_STUDIO = 'automation_engineering_lab',
  OMNI_GATEWAY_STUDIO = 'automation_engineering_lab',
  GOOGLE_FLOW_VIDEO_STUDIO = 'video_pro_suite',
  FLOW_MOTION_STUDIO = 'video_pro_suite',
  LUMISPACE_AI_STUDIO = 'virtual_spatial_reality',
  INTERIOR_DESIGN_STUDIO = 'virtual_spatial_reality',
  VIDEO_CREATION_STUDIO = 'video_pro_suite',
  SP3_RESEARCH_STUDIO = 'automation_engineering_lab',
  MAGICLIGHT_STUDIO = 'visual_design_studio',
  VECTORIZER_AI_STUDIO = 'visual_design_studio',
  TINYWOW_STUDIO = 'automation_engineering_lab',
  CLIPDROP_STUDIO = 'visual_design_studio',
  PHOTOPEA_STUDIO = 'visual_design_studio',
  LEONARDO_STUDIO = 'visual_design_studio',
  ELEVENLABS_STUDIO = 'audio_voice_lab',
  CHATGPT_STUDIO = 'chat',
  FLAIR_STUDIO = 'visual_design_studio',
  SEAART_STUDIO = 'visual_design_studio',
  FAST_TOOLS_STUDIO = 'automation_engineering_lab',
  FASTTOOLS_STUDIO = 'automation_engineering_lab',
  DEVPIK_DEVELOPER_TOOLS = 'automation_engineering_lab',
  AI_FREE_FOREVER_STUDIO = 'automation_engineering_lab',
  ATXT_CHAT_STUDIO = 'chat',
  FREEPIK_STUDIO = 'visual_design_studio',
  SCRIPT_WRITER_STUDIO = 'social_content_factory',
  INVIDEO_STUDIO = 'video_pro_suite',
  RUNWAY_STUDIO = 'video_pro_suite',
  LLAMA_VIDEO_EDITING_STUDIO = 'video_pro_suite',
  LTX_CINEMAGRAPH_STUDIO = 'video_pro_suite',
  MOSS_SOUND_EFFECT_STUDIO = 'audio_voice_lab',
  CONTENT_CREATION_STUDIO = 'social_content_factory',
  PROMPTIFY_STUDIO = 'automation_engineering_lab',
  GOOGLE_LABS_STUDIO = 'automation_engineering_lab',
  TRENDS_STUDIO = 'growth_marketing_matrix',
  PHOTOROOM_STUDIO = 'visual_design_studio',
  MAZWAI_STUDIO = 'video_pro_suite',
  GOOGLE_AI_TRAINING_STUDIO = 'automation_engineering_lab',
  FISH_AI_STUDIO = 'audio_voice_lab',
  WINGS_AI_STUDIO = 'video_pro_suite',
  IMAGEPI7_STUDIO = 'visual_design_studio',
  TOOLFK_STUDIO = 'automation_engineering_lab',
  GHOST_DOWNLOADER_STUDIO = 'automation_engineering_lab',
  PICSMAN_STUDIO = 'visual_design_studio',
  POLOTNO_STUDIO = 'visual_design_studio',
  UIZARD_STUDIO = 'visual_design_studio',
  AIFILM_STUDIO = 'video_pro_suite',
  AL6_STUDIO = 'video_pro_suite',
  VOCAL_REMOVER = 'audio_voice_lab',
  YOUTUBE_AGENT_SKILLS = 'social_content_factory',
  YOUTUBE_AGENT = 'social_content_factory',
  MEDIAOPS = 'video_pro_suite',
}

// --- Generation History ---
export interface Generation {
  id: string;
  mode: string;
  prompt: string;
  createdAt: any;
  result: any;
}

export enum ImageStudioTask {
  // Basic
  GENERATE = 'generate',
  EDIT = 'edit',
  INPAINT = 'inpaint',
  UPSCALE = 'upscale',
  
  // Premium - Character & People
  CONSISTENT_CHARACTER = 'consistent_character',
  YOUR_FACE_IN_AI = 'your_face_in_ai',
  AI_CHARACTER_CREATOR = 'ai_character_creator',
  PET_PORTRAITS = 'pet_portraits',
  HUMAN_INPAINTING = 'human_inpainting',
  
  // Premium - Publishing & Media
  BOOK_COVER = 'book_cover',
  KDP_BOOK_CREATOR = 'kdp_book_creator',
  STORYBOOK_MAKER = 'storybook_maker',
  VIDEO_THUMBNAIL = 'video_thumbnail',
  
  // Premium - Merch & Fashion
  T_SHIRT_DESIGN = 't_shirt_design',
  FASHION_DESIGNER = 'fashion_designer',
  PRODUCT_MOCKUP = 'product_mockup',
  PRODUCT_INFLUENCER = 'product_influencer',
  
  // Premium - Design Assets
  SEAMLESS_PATTERN = 'seamless_pattern',
  BULK_CLIPART = 'bulk_clipart',
  COLORING_PAGES = 'coloring_pages',
  
  // Premium - Advanced Tools
  STYLE_REPLICATOR = 'style_replicator',
  PERFECT_TEXT = 'perfect_text',
  CUSTOM_SCENE = 'custom_scene',
  
  // Legacy / Misc
  CARICATURE = 'caricature',
  IMAGE_TO_PROMPT = 'image_to_prompt',
  BACKGROUND_REMIX = 'background_remix',
  BACKGROUND_REMOVE = 'background_remove',
  IMAGE_EXTENDER = 'image_extender',
  PRODUCT_PHOTOGRAPHY = 'product_photography',
  SKETCH_TO_IMAGE = 'sketch_to_image',
  MAGIC_ERASER = 'magic_eraser',
  TEXT_EFFECTS = 'text_effects',
  IMAGE_VARIATION = 'image_variation',
  FACE_SWAP = 'face_swap',
  STYLE_TRANSFER = 'style_transfer',
}

export enum MagicPhotoTask {
    PORTRAIT_ANIMATION = 'portrait_animation',
    SMART_UPSCALE = 'smart_upscale',
    BABY_GENERATOR = 'baby_generator',
    FACE_SWAP = 'face_swap',
}

export enum MagicVideoTask {
    PLAN = 'plan',
    EXPRESS = 'express',
    CHARACTER = 'character',
    PRESENTER = 'presenter',
    ASSEMBLY = 'assembly',
    VFX = 'vfx',
    REPURPOSE = 'repurpose',
    DUBBING = 'dubbing',
    SUBTITLES = 'subtitles',
    STOCK = 'stock',
    MOTION_STUDIO = 'motion_studio',
    URL_TO_VIDEO = 'url_to_video',
    INTELLIGENCE = 'intelligence',
    VIDEO_EDITOR = 'video_editor',
}

export enum ContentCopyTask {
    BLOG_IDEAS = 'blog_ideas',
    BLOG_OUTLINE = 'blog_outline',
    BLOG_FULL = 'blog_full',
    SOCIAL_CAPTION = 'social_caption',
    SOCIAL_THREAD = 'social_thread',
    EMAIL_NEWSLETTER = 'email_newsletter',
    EMAIL_COLD = 'email_cold',
    FRAMEWORK_AIDA = 'framework_aida',
    FRAMEWORK_PAS = 'framework_pas',
    WEBSITE_HERO = 'website_hero',
    SEO_META = 'seo_meta'
}

export interface MotionVideoBrief {
    imageBase64: string;
    prompt: string;
    cameraMove: 'pan_left' | 'pan_right' | 'tilt_up' | 'tilt_down' | 'zoom_in' | 'zoom_out' | 'roll_cw' | 'roll_ccw' | 'truck_left' | 'truck_right' | 'pedestal_up' | 'pedestal_down' | 'static';
    motionStrength: number; // 1-10
    lens?: string;
    lighting?: string;
    filmStock?: string;
    fps?: 24 | 30 | 60;
}

export interface CharacterVideoBrief {
    characterImageBase64: string;
    actionPrompt: string;
    aspectRatio: VideoAspectRatio;
    style: string;
    backgroundPrompt?: string; // New field for environment
    outfitPrompt?: string;     // New field for clothing
    avatarId?: string;         // HeyGen integration
    voiceId?: string;          // HeyGen integration
}

export interface VideoEditorBrief {
    clips: string[]; // List of video URLs/Base64 to stitch
    musicPrompt: string;
    transitionStyle: 'cut' | 'fade' | 'zoom';
}

export interface UrlToVideoBrief {
    url: string;
    format: 'summary' | 'teaser' | 'educational';
    targetPlatform: string;
}

export enum OmniAdTask {
    GENERATE_CAMPAIGN = 'generate_campaign',
    AUDIT_CREATIVE = 'audit_creative',
}

export interface OmniAdBrief {
    productName: string;
    websiteUrl: string;
    targetAudience: string;
    valueProposition: string;
}

export enum ViralVideoFormat {
    CLASSIC_STORY = 'classic_story',
    SPLIT_SCREEN = 'split_screen',
    QUIZ_TRIVIA = 'quiz_trivia',
    WOULD_YOU_RATHER = 'would_you_rather',
}

export interface ViralShortsBrief {
    seriesName: string;
    niche: string;
    videoFormat: ViralVideoFormat;
    visualStyle: string;
    voicePersonality: string;
    backgroundMusicVibe: string;
    // Vyrlme specific fields
    gameplayBackground?: 'minecraft_parkour' | 'gta_ramps' | 'subway_surfers' | 'satisfying_sand' | 'none';
    quizQuestionCount?: number;
}

export enum DesignTask {
  MODEL_SHEET = 'model_sheet',
  LOGO = 'logo',
  BANNER = 'banner',
  VECTOR_ART = 'vector_art',
  ICON_SET = 'icon_set',
}

export enum VideoStudioTask {
  GENERATE = 'generate',
  ANALYZE = 'analyze',
  PLAN = 'plan',
}

export enum MusicStudioTask {
  COMPOSE = 'compose',
  RECORD = 'record',
  PRODUCE = 'produce',
}

export enum WritingRoomTask {
  FOCUS_WRITER = 'focus_writer',
  AGENCY = 'agency',
  SCRIPT = 'script',
  STORYBOARD = 'storyboard',
  CASTING = 'casting',
  LOCATION = 'location',
  DESIGN_PROPS = 'design_props',
  CINEMATOGRAPHY = 'cinematography',
  ACTION = 'action',
  PROOFREAD = 'proofread',
}

export enum ImageAspectRatio {
  ONE_TO_ONE = '1:1',
  THREE_TO_FOUR = '3:4',
  FOUR_TO_THREE = '4:3',
  NINE_TO_SIXTEEN = '9:16',
  SIXTEEN_TO_NINE = '16:9',
}

export enum VideoAspectRatio {
  NINE_TO_SIXTEEN = '9:16',
  SIXTEEN_TO_NINE = '16:9',
}

export enum VideoResolution {
  R720P = '720p',
  R1080P = '1080p',
}

export enum AvailableTextModels {
  FLASH = 'gemini-4-hydrogen',
  PRO = 'gemini-4-hydrogen',
  FLASH_LITE = 'gemini-3.1-flash-lite',
}

export enum AvailableImageModels {
  GEMINI_FLASH = 'gemini-3.1-flash-lite-image',
  IMAGEN = 'imagen-4.0-generate-001',
}

export enum AvailableVideoModels {
  VEO_FAST = 'veo-3.1-fast-generate-preview',
  VEO_HQ = 'veo-3.1-generate-preview',
}

export enum PromptStrategy {
  GEMINI_DEFAULT = 'gemini_default',
  AI_CRITIC = 'ai_critic',
}

export enum PresetStyle {
  GHIBLI = 'ghibli',
  CARTOON = 'cartoon',
  WATERCOLOR = 'watercolor',
  OIL_PAINTING = 'oil_painting',
  SKETCH = 'sketch',
  PIXEL_ART = 'pixel_art',
  VINTAGE_PHOTO = 'vintage_photo',
  ARTISTIC_PORTRAIT = 'artistic_portrait',
}

export enum FilmboxStyle {
  NONE = 'none',
  TEAL_ORANGE = 'teal_orange',
  VINTAGE_80S = 'vintage_80s',
  NOIR = 'noir',
  TECHNICOLOR = 'technicolor',
  FADED_MATTE = 'faded_matte',
  CINEMATIC_NEON = 'cinematic_neon',
  VAPORWAVE = 'vaporwave',
  LOFI_AESTHETIC = 'lofi_aesthetic',
  GLITCH_ART = 'glitch_art',
  NEGATIVE_TO_COLOR = 'negative_to_color',
  BW_RESTORATION = 'bw_restoration',
  NIKON_NEUTRAL_CINEMA = 'nikon_neutral_cinema',
  NIKON_VIVID_BLOCKBUSTER = 'nikon_vivid_blockbuster',
  NIKON_PORTRAIT_DRAMA = 'nikon_portrait_drama',
  NIKON_LANDSCAPE_EPIC = 'nikon_landscape_epic',
  NIKON_Z_LOG = 'nikon_z_log',
}

export enum StructuralReferenceType {
  POSE_SHAPE = 'pose_shape',
  COMPOSITION = 'composition',
}

// Brief Interfaces
export interface AdCreativeBrief {
  productName: string;
  productDescription: string;
  targetAudience: string;
  toneOfVoice: ToneOfVoice;
  platform: AdPlatform;
  brandLogo?: string;
  brandColors: { primary: string; secondary: string };
  visualPrompt: string;
  ctaText: string;
}

export enum ToneOfVoice {
  PROFESSIONAL = 'Professional',
  PLAYFUL = 'Playful',
  URGENT = 'Urgent',
  LUXURY = 'Luxury',
  FRIENDLY = 'Friendly',
}

// Creator Business Tasks (Beacon inspired)
export enum CreatorBusinessTask {
    STRATEGY = 'strategy',
    MEDIA_KIT = 'media_kit',
    SPONSORSHIP = 'sponsorship',
}

export interface MediaKitBrief {
    creatorName: string;
    niche: string;
    platforms: string;
    audienceDemographics: string;
    keyAchievements: string;
}

export interface SponsorshipBrief {
    brandName: string;
    productName: string;
    campaignAngle: string;
    deliverables: string;
}

export interface SocialGrowthBrief {
    contentUrl: string;
    objective: CampaignObjective;
    targetAudience: string;
    budget: number;
}

export enum CampaignObjective {
    BRAND_AWARENESS = 'Brand Awareness',
    TRAFFIC = 'Traffic',
    LEAD_GENERATION = 'Lead Generation',
    SALES = 'Sales',
}

export interface SocialGrowthStrategy {
    overallSummary: string;
    platformStrategies: PlatformStrategy[];
}

export interface PlatformStrategy {
    platform: string;
    rationale: string;
    suggestedActions: GrowthAction[];
}

export interface GrowthAction {
    title: string;
    description: string;
    price: number;
    unit: string;
}

export interface LogoBrief {
  companyName: string;
  slogan: string;
  industry: string;
  style: string;
  colors: string;
  keywords: string;
}

export interface BannerBrief {
  headline: string;
  subheading: string;
  cta: string;
  platform: BannerPlatform;
  style: string;
}

export enum BannerPlatform {
  WEBSITE_HERO = 'website_hero',
  INSTAGRAM_STORY = 'instagram_story',
  FACEBOOK_COVER = 'facebook_cover',
  LINKEDIN_BANNER = 'linkedin_banner',
}

export interface PhotographyBrief {
  subject: string;
  photoStyle: PhotoStyle;
  aspectRatio: ImageAspectRatio;
  cameraType: string;
  lens: string;
  aperture: string;
  shutterSpeed: string;
  iso: string;
  whiteBalance: string;
  lightingStyle: LightingStyle;
  composition: CompositionStyle;
  filmStock: string;
  filmboxStyle: FilmboxStyle;
  // Beginner 4 Sliders 🎚️
  exposure: number; // -2 to +2 (brighter default +0.5)
  contrast: number; // -2 to +2 (a little +0.4)
  temperature: number; // -2 to +2 (less orange default -0.5)
  vibrance: number; // -2 to +2 (more color default +0.6)
}

export enum PhotoStyle {
  PORTRAIT = 'Portrait',
  LANDSCAPE = 'Landscape',
  MACRO = 'Macro',
  STREET = 'Street',
  PRODUCT = 'Product',
  FASHION = 'Fashion',
  ARCHITECTURAL = 'Architectural',
  DOCUMENTARY = 'Documentary',
}

export enum LightingStyle {
  NATURAL_LIGHT = 'Natural Light',
  STUDIO_SOFTBOX = 'Studio Softbox',
  HARD_LIGHT = 'Hard Light',
  REMBRANDT = 'Rembrandt',
  CINEMATIC_TEAL_ORANGE = 'Cinematic Teal & Orange',
  NEON_CYBERPUNK = 'Neon Cyberpunk',
  GOLDEN_HOUR = 'Golden Hour',
  BLUE_HOUR = 'Blue Hour',
}

export enum CompositionStyle {
  RULE_OF_THIRDS = 'Rule of Thirds',
  CENTERED = 'Centered',
  LEADING_LINES = 'Leading Lines',
  NEGATIVE_SPACE = 'Negative Space',
  SYMMETRY = 'Symmetry',
  FRAME_WITHIN_FRAME = 'Frame Within Frame',
}

export interface VideoProjectBrief {
  projectTitle: string;
  projectType: VideoProjectType;
  videoStyle: VideoStyle;
  availableAssets: string;
  keyMoments: string;
  targetDuration: string;
  additionalNotes: string;
  bgmNotes: string;
  bgsNotes: string;
  sfxNotes: string;
  dubbingInstructions: string;
  vfxNotes: string;
  mogrtsNotes: string;
}

export enum VideoProjectType {
  EVENT_HIGHLIGHT = 'event_highlight',
  VLOG_EPISODE = 'vlog_episode',
  PRODUCT_COMMERCIAL = 'product_commercial',
  SHORT_FILM = 'short_film',
  DOCUMENTARY = 'documentary',
  MUSIC_VIDEO = 'music_video',
  TUTORIAL = 'tutorial',
}

export enum VideoStyle {
  CINEMATIC = 'cinematic',
  FAST_PACED = 'fast_paced',
  MINIMALIST = 'minimalist',
  RETRO_VHS = 'retro_vhs',
  DOCUMENTARY = 'documentary',
  HIGH_ENERGY = 'high_energy',
}

export interface MusicCompositionBrief {
  songTitle: string;
  genre: MusicGenre;
  mood: MusicMood;
  instrumentation: string;
  tempo: string;
  theme: string;
}

export enum MusicGenre {
  POP = 'Pop',
  ROCK = 'Rock',
  HIP_HOP = 'Hip Hop',
  EDM = 'EDM',
  JAZZ = 'Jazz',
  CLASSICAL = 'Classical',
  LOFI = 'Lo-Fi',
  AMBIENT = 'Ambient',
  CINEMATIC_SCORE = 'Cinematic Score',
}

export enum MusicMood {
  HAPPY_UPBEAT = 'Happy / Upbeat',
  SAD_MELANCHOLIC = 'Sad / Melancholic',
  TENSE_SUSPENSEFUL = 'Tense / Suspenseful',
  RELAXED_CHILL = 'Relaxed / Chill',
  EPIC_HEROIC = 'Epic / Heroic',
  ROMANTIC = 'Romantic',
  DARK_MYSTERIOUS = 'Dark / Mysterious',
}

export interface StudioProductionBrief {
  trackTitle: string;
  productionGoal: ProductionGoal;
  compositionPlan: string;
  vocalPerformanceAnalysis: string;
  additionalNotes: string;
}

export enum ProductionGoal {
  RADIO_READY_POP = 'Radio-Ready Pop Hit',
  UNDERGROUND_HIP_HOP = 'Gritty Underground Hip Hop',
  LOFI_STUDY_BEATS = 'Smooth Lo-Fi Study Beats',
  CINEMATIC_TRAILER = 'Epic Cinematic Trailer',
  ACOUSTIC_LIVE_SESSION = 'Intimate Acoustic Live Session',
}

export interface ActionBrief {
  sceneSetting: string;
  numberOfCombatants: string;
  fightingStyles: string;
  keyMoments: string;
  intensity: string;
}

export interface CastingBrief {
  characterName: string;
  ageRange: string;
  gender: string;
  physicalDescription: string;
  personalityTraits: string;
  backstory: string;
}

export interface CinematographerBrief {
  sceneSummary: string;
  mood: string;
  lightingStyle: string;
  cameraMovement: string;
}

export interface LocationBrief {
  setting: string;
  timeOfDay: string;
  mood: string;
  keyElements: string;
}

export interface ProductionDesignBrief {
  elementToDesign: DesignElement;
  description: string;
  artStyle: string;
  era: string;
}

export enum DesignElement {
  SET = 'set',
  PROP = 'prop',
  COSTUME = 'costume',
  VEHICLE = 'vehicle',
}

export interface StoryboardBrief {
  sceneDescription: string;
  numberOfPanels: number;
  cameraAngle: string;
  style: string;
}

export interface FacelessWorkflowBrief {
    niche: string;
    videoTopic: string;
    targetAudience: string;
    videoGoal: 'educational' | 'entertainment' | 'promotional';
}

export interface AvatarVideoBrief {
    avatarId: string;
    voiceId: string;
    script: string;
}

export interface ColorBrief {
    query: string;
}

export interface AudienceBrief {
    niche: string;
    topic: string;
}

export interface MonetizationBrief {
    subscribers: number;
    watchHours: number;
}

export interface RevenueBrief {
    niche: string;
    existingIncomeStreams: string[];
}

export interface StorysetBrief {
    prompt: string;
    style: string;
}

export interface TypingBrief {
    lessonId: string;
}

export interface TtsBrief {
    text: string;
    voice: string;
}

export interface VideoAiBrief {
    script: string;
    style: string;
}

export interface ToolSettings {
  tool: ToolType;
  color: string;
  brushSize: number;
}

export enum ToolType {
  BRUSH = 'brush',
  ERASER = 'eraser',
}

export interface DesignerAsset {
  id: string;
  name: string;
  type: 'vector' | 'photo' | 'icon' | 'card_design' | 'theme' | 'craft_art';
  thumbnailUrl: string;
  prompt: string;
  tags: string[];
}

export interface DesignerTheme {
  id: string;
  name: string;
  colors: string[];
  fontFamily: string;
  vibe: string;
  previewImage: string;
}

export interface MotionPrompt {
  id: string;
  prompt: string;
  aspectRatio: string;
  resolution: string;
  videoUrl?: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface Avatar {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
}

export interface AIPresenterBrief {
  avatar: string;
  script: string;
  voice: AvailableVoices;
}

export enum AvailableVoices {
  Puck = 'Puck',
  Charon = 'Charon',
  Kore = 'Kore',
  Fenrir = 'Fenrir',
  Zephyr = 'Zephyr',
}

export enum AvailableLanguages {
  ENGLISH = 'English',
  HINDI = 'Hindi',
  SPANISH = 'Spanish',
  FRENCH = 'French',
  GERMAN = 'German',
  JAPANESE = 'Japanese',
  CHINESE = 'Chinese',
}

export interface VideoAssemblyBrief {
    script: string;
    language: AvailableLanguages;
    voice: AvailableVoices;
    visualStyle: string;
    aspectRatio: ImageAspectRatio;
}

export enum ColorGradePreset {
    NONE = 'none',
    VINTAGE_FILM = 'vintage_film',
    CYBERPUNK_NEON = 'cyberpunk_neon',
    GOLDEN_HOUR_GLOW = 'golden_hour_glow',
    NOIR_BW = 'noir_bw',
    DREAMY_PASTEL = 'dreamy_pastel',
    VIBRANT_TRAVEL = 'vibrant_travel',
}

export enum VfxPreset {
    NONE = 'none',
    FALLING_SNOW = 'falling_snow',
    VHS_GLITCH = 'vhs_glitch',
    GHOSTLY_TRAIL = 'ghostly_trail',
    SPARKLE_MAGIC = 'sparkle_magic',
    FIRE_EMBER = 'fire_ember',
    RAINY_WINDOW = 'rainy_window',
}

export interface ColorVfxBrief {
    videoBase64: string;
    firstFrameBase64: string;
    colorGrade: ColorGradePreset;
    vfx: VfxPreset;
    customPrompt: string;
}

export interface Garment {
  id: string;
  name: string;
  brand?: string;
  model?: string;
  type: 'watch' | 'shirt' | 'pants' | 'dress' | 'shoes' | 'accessory' | 'other';
  color: string;
  imageUrl: string;
  tags: string[];
  lastWorn?: Date;
  specs?: string; // Movement, material, etc.
  diaryEntries?: { date: Date; note: string }[];
}

export interface AppConnections {
  gemini: boolean;
  elevenlabs: boolean;
  runway: boolean;
}

export type StudioThemeMode = 'obsidian' | 'midnight' | 'slate' | 'charcoal';

