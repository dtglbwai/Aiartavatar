export type PipelineCategory =
  | 'Explainer'
  | 'Documentary'
  | 'Commercial'
  | 'Social & Podcast'
  | 'Localization'
  | 'Reference Remix';

export type AspectRatioPreset = '16:9' | '9:16' | '1:1';
export type ProviderPolicy = 'local_first' | 'balanced_neural' | 'studio_max';
export type CameraMotionType = 'ken_burns_in' | 'ken_burns_out' | 'pan_left' | 'pan_right' | 'static_punch';
export type ColorGradePreset = 'studio_neutral' | 'cinematic_teal_amber' | 'documentary_warm' | 'high_contrast_mono' | 'vibrant_social';

export interface PipelineStageGate {
  id: string;
  name: string;
  skillFile: string;
  tools: string[];
  requiresApproval: boolean;
  exitCriteria: string;
}

export interface ProductionPipelineManifest {
  id: string;
  name: string;
  category: PipelineCategory;
  defaultAspect: AspectRatioPreset;
  targetDurationSec: number;
  summary: string;
  yamlManifest: string;
  directorSkillMarkdown: string;
  stages: PipelineStageGate[];
  defaultShotCount: number;
}

export interface RegisteredToolModule {
  id: string;
  name: string;
  domain: 'Research & Archives' | 'Scripting & Direction' | 'Audio & Voice' | 'Visuals & Motion' | 'Assembly & Governance';
  contract: string;
  description: string;
  providerOptions: Array<{
    provider: string;
    tier: 'local_free' | 'open_archive' | 'server_neural';
    costPerCallUsd: number;
    speedScore: number; // 1-10
    qualityScore: number; // 1-10
  }>;
}

export interface MediaResearchAsset {
  id: string;
  source: 'Wikimedia Commons' | 'NASA Archive' | 'Internet Archive' | 'Wikipedia';
  title: string;
  imageUrl?: string;
  pageUrl: string;
  summary: string;
  license: string;
}

export interface ReferenceVideoBlueprint {
  videoId: string;
  title: string;
  channelName: string;
  durationSec: number;
  isShort: boolean;
  avgShotPaceSec: number;
  detectedHooks: string[];
  keywords: string[];
  chapters: Array<{ title: string; startSec: number }>;
  thumbnailUrl: string;
  sourceUrl: string;
}

export interface TimelineShot {
  id: string;
  index: number;
  label: string;
  durationSec: number;
  startSec: number;
  endSec: number;
  narration: string;
  onScreenHeadline: string;
  lowerThirdSub: string;
  visualQuery: string;
  imageUrl?: string;
  motion: CameraMotionType;
  colorGrade: ColorGradePreset;
  transition: 'crossfade' | 'hard_cut' | 'dip_black';
  voiceStemUrl?: string;
  bgmDuckDb: number;
}

export interface BudgetLedgerEntry {
  id: string;
  stage: string;
  toolId: string;
  provider: string;
  estimatedUsd: number;
  reservedUsd: number;
  actualUsd: number;
  status: 'estimated' | 'reserved' | 'reconciled';
}

export interface CheckpointArtifact {
  id: string;
  createdAt: string;
  pipelineId: string;
  title: string;
  aspectRatio: AspectRatioPreset;
  providerPolicy: ProviderPolicy;
  completedStageIndex: number;
  qualityGateScore: number;
  qualityNotes: string[];
  shots: TimelineShot[];
  researchAssets: MediaResearchAsset[];
  budgetTotalUsd: number;
}

export const PIPELINE_MANIFESTS: ProductionPipelineManifest[] = [
  {
    id: 'animated_explainer',
    name: 'Animated Explainer',
    category: 'Explainer',
    defaultAspect: '16:9',
    targetDurationSec: 45,
    defaultShotCount: 6,
    summary: 'Concept-driven explainer with kinetic typography, grounded diagrams, voice narration, and auto-ducked ambient score.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: animated_explainer
  brand: trueartvidpro
  aspectRatio: "16:9"
spec:
  controlPlane: agent_orchestrator
  budgetCeilingUsd: 0.25
  stages:
    - id: research
      skill: skills/grounded_research.md
      tools: [web_search_grounding, wikipedia_summary, wikimedia_commons_fetch]
      gate: auto
    - id: script_storyboard
      skill: skills/explainer_pacing.md
      tools: [manifest_stage_loader, hook_retention_scorer, storyboard_shot_planner]
      gate: human_optional
    - id: assets_audio
      skill: skills/voice_and_ducking.md
      tools: [neural_tts_synthesizer, ken_burns_motion_rig, auto_bgm_ducker]
      gate: auto
    - id: assembly_qa
      skill: skills/master_qc.md
      tools: [ffmpeg_timeline_assembler, word_sync_caption_burner, shot_continuity_gate]
      gate: human_review`,
    directorSkillMarkdown: `# Stage Director Skill: Animated Explainer (trueartvidpro)
1. **Hook Window (0-4s)**: Open with a concrete paradox, number, or visual contrast. Never start with "Welcome back".
2. **Shot Cadence**: Keep beats between 5s and 9s so cognitive load resets at every concept shift.
3. **Typography Hierarchy**: Headline <= 6 words; lower-third reinforces the spoken claim without repeating it verbatim.
4. **Audio Ducking**: Drop background underscore by -11 dB during active voiceover segments and restore smoothly over 180 ms.`,
    stages: [
      { id: 'research', name: '01. Grounded Research & Corpus Retrieval', skillFile: 'skills/grounded_research.md', tools: ['web_search_grounding', 'wikimedia_commons_fetch'], requiresApproval: false, exitCriteria: 'Verified facts + >= 3 archival images' },
      { id: 'storyboard', name: '02. Script, Hook & Timeline Blueprint', skillFile: 'skills/explainer_pacing.md', tools: ['storyboard_shot_planner', 'hook_retention_scorer'], requiresApproval: true, exitCriteria: '6-shot timeline with <= 18 words/beat' },
      { id: 'assets', name: '03. Visuals, Motion Rig & Voice Synthesis', skillFile: 'skills/voice_and_ducking.md', tools: ['ken_burns_motion_rig', 'neural_tts_synthesizer'], requiresApproval: false, exitCriteria: 'All shots bound to media & audio' },
      { id: 'render', name: '04. FFmpeg Assembly, Loudness & QC Gate', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler', 'loudness_lufs_normalizer'], requiresApproval: false, exitCriteria: '-14 LUFS & zero dead frames' },
    ],
  },
  {
    id: 'documentary_montage',
    name: 'Documentary & Archival Montage',
    category: 'Documentary',
    defaultAspect: '16:9',
    targetDurationSec: 60,
    defaultShotCount: 7,
    summary: 'Retrieval-first documentary sourcing real media from NASA, Wikimedia Commons, and Internet Archive with slow cinematic Ken Burns pans.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: documentary_montage
  brand: trueartvidpro
  aspectRatio: "16:9"
spec:
  retrievalFirst: true
  archives: [nasa_media, wikimedia_commons, internet_archive]
  colorGrade: documentary_warm`,
    directorSkillMarkdown: `# Stage Director Skill: Documentary Montage (trueartvidpro)
- Prioritize authentic open-archive plates (NASA, Wikimedia, Archive.org) before synthetic frames.
- Apply gentle 1.0x -> 1.12x Ken Burns push or lateral archival pan to keep static plates cinematic.
- Crossfade duration: 450 ms; maintain unhurried documentary cadence (7-11s per shot).`,
    stages: [
      { id: 'research', name: '01. Archive Corpus Retrieval', skillFile: 'skills/archive_retrieval.md', tools: ['nasa_media_retriever', 'archive_org_retriever', 'wikimedia_commons_fetch'], requiresApproval: false, exitCriteria: 'High-res public domain plates fetched' },
      { id: 'storyboard', name: '02. Narrative Arc & Shot Sequencing', skillFile: 'skills/doc_narrative.md', tools: ['storyboard_shot_planner', 'timeline_sequence_compiler'], requiresApproval: true, exitCriteria: 'Chronological documentary beats locked' },
      { id: 'assets', name: '03. Archival Motion & Narration', skillFile: 'skills/doc_grade.md', tools: ['ken_burns_motion_rig', 'color_grade_lut_processor', 'neural_tts_synthesizer'], requiresApproval: false, exitCriteria: 'Documentary color grade & VO synced' },
      { id: 'render', name: '04. Master Render & Subtitles', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler', 'srt_vtt_exporter'], requiresApproval: false, exitCriteria: 'MP4/WebM + SRT verified' },
    ],
  },
  {
    id: 'cinematic_trailer',
    name: 'Cinematic Trailer & Launch Reel',
    category: 'Commercial',
    defaultAspect: '16:9',
    targetDurationSec: 32,
    defaultShotCount: 6,
    summary: 'High-impact launch trailer using rhythmic hard cuts, punchy 3-word title cards, dramatic teal-amber grading, and beat risers.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: cinematic_trailer
  brand: trueartvidpro
  aspectRatio: "16:9"
spec:
  pacing: fast_rhythmic
  colorGrade: cinematic_teal_amber`,
    directorSkillMarkdown: `# Stage Director Skill: Cinematic Trailer (trueartvidpro)
- Build three escalating acts: Intrigue (0-10s) -> Acceleration (10-22s) -> Climax Title Reveal (22-32s).
- Keep on-screen typography stark, centered, and <= 4 words per card.`,
    stages: [
      { id: 'research', name: '01. Hook Angle & Visual Moodboard', skillFile: 'skills/trailer_mood.md', tools: ['web_search_grounding', 'pexels_broll_search'], requiresApproval: false, exitCriteria: 'Visual contrast motifs ready' },
      { id: 'storyboard', name: '02. 3-Act Beat & Cut Timing', skillFile: 'skills/trailer_cuts.md', tools: ['storyboard_shot_planner', 'hook_retention_scorer'], requiresApproval: true, exitCriteria: '3-act crescendo timed' },
      { id: 'assets', name: '03. Teal-Amber LUT & Impact Voice', skillFile: 'skills/trailer_sound.md', tools: ['color_grade_lut_processor', 'ambient_bed_synth'], requiresApproval: false, exitCriteria: 'LUT & dynamic swells bound' },
      { id: 'render', name: '04. Trailer Bounce & QC', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler'], requiresApproval: false, exitCriteria: 'Clean 1080p master' },
    ],
  },
  {
    id: 'talking_head_cut',
    name: 'Talking-Head & Footage Cut',
    category: 'Social & Podcast',
    defaultAspect: '9:16',
    targetDurationSec: 38,
    defaultShotCount: 6,
    summary: 'Vertical creator edit featuring silence trimming, 108% jump-cut punch-ins, visual B-roll cutaways, and burned word captions.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: talking_head_cut
  brand: trueartvidpro
  aspectRatio: "9:16"
spec:
  silenceTrimMs: 220
  punchInScale: 1.08`,
    directorSkillMarkdown: `# Stage Director Skill: Talking-Head Edit (trueartvidpro)
- Alternate between A-roll punch-ins and visual proof cutaways every 4-6 seconds.
- Burn high-contrast 2-line captions in the lower-middle safe zone above mobile UI chrome.`,
    stages: [
      { id: 'research', name: '01. Topic Proof & B-Roll Sourcing', skillFile: 'skills/broll_match.md', tools: ['wikimedia_commons_fetch', 'pexels_broll_search'], requiresApproval: false, exitCriteria: 'B-roll cutaways collected' },
      { id: 'storyboard', name: '02. Silence Trim & Cutaway Plan', skillFile: 'skills/jump_cut.md', tools: ['audio_silence_trimmer', 'storyboard_shot_planner'], requiresApproval: true, exitCriteria: 'Zero dead air pauses' },
      { id: 'assets', name: '03. Captions & Lower-Third Cards', skillFile: 'skills/captions.md', tools: ['word_sync_caption_burner', 'lower_third_overlay_engine'], requiresApproval: false, exitCriteria: 'Captions verified in 9:16 safe zone' },
      { id: 'render', name: '04. Vertical 9:16 Master Export', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler'], requiresApproval: false, exitCriteria: '9:16 MP4/WebM ready' },
    ],
  },
  {
    id: 'screen_demo',
    name: 'Software & Product Screen Demo',
    category: 'Explainer',
    defaultAspect: '16:9',
    targetDurationSec: 45,
    defaultShotCount: 6,
    summary: 'Structured SaaS/product walkthrough with problem statement, step callouts, UI focus zooms, and launch CTA.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: screen_demo
  brand: trueartvidpro
  aspectRatio: "16:9"`,
    directorSkillMarkdown: `# Stage Director Skill: Screen Demo (trueartvidpro)
- Lead with the user outcome in shot 1 before showing settings or menus.
- Pair each workflow step with a numbered lower-third badge and concise narration.`,
    stages: [
      { id: 'research', name: '01. Feature Spec Extraction', skillFile: 'skills/product_brief.md', tools: ['manifest_stage_loader'], requiresApproval: false, exitCriteria: 'Key value props mapped' },
      { id: 'storyboard', name: '02. Step-by-Step Walkthrough Plan', skillFile: 'skills/demo_flow.md', tools: ['storyboard_shot_planner'], requiresApproval: true, exitCriteria: 'Clear problem-to-payoff arc' },
      { id: 'assets', name: '03. Callout Overlays & Voiceover', skillFile: 'skills/overlay_style.md', tools: ['lower_third_overlay_engine', 'neural_tts_synthesizer'], requiresApproval: false, exitCriteria: 'Callouts readable at 720p+' },
      { id: 'render', name: '04. Crisp 16:9 Export', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler'], requiresApproval: false, exitCriteria: 'Master rendered' },
    ],
  },
  {
    id: 'podcast_repurpose',
    name: 'Podcast Clip & Audiogram',
    category: 'Social & Podcast',
    defaultAspect: '9:16',
    targetDurationSec: 40,
    defaultShotCount: 5,
    summary: 'Convert long-form insights into punchy vertical audiograms with speaker attribution, dynamic captions, and loudness normalization.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: podcast_repurpose
  brand: trueartvidpro
  aspectRatio: "9:16"`,
    directorSkillMarkdown: `# Stage Director Skill: Podcast Repurposing (trueartvidpro)
- Open immediately on the sharpest contrarian quote; keep clip under 45 seconds.`,
    stages: [
      { id: 'research', name: '01. Quote & Hook Selection', skillFile: 'skills/clip_selector.md', tools: ['hook_retention_scorer'], requiresApproval: false, exitCriteria: 'Top retention insight isolated' },
      { id: 'storyboard', name: '02. Vertical Audiogram Layout', skillFile: 'skills/audiogram.md', tools: ['storyboard_shot_planner'], requiresApproval: true, exitCriteria: 'Speaker & caption safe zones set' },
      { id: 'assets', name: '03. Voice Polish & Waveform Captions', skillFile: 'skills/loudness.md', tools: ['loudness_lufs_normalizer', 'word_sync_caption_burner'], requiresApproval: false, exitCriteria: 'Broadcast -14 LUFS loudness' },
      { id: 'render', name: '04. Shorts Package Export', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler', 'srt_vtt_exporter'], requiresApproval: false, exitCriteria: 'Ready for Shorts/Reels' },
    ],
  },
  {
    id: 'localized_dub',
    name: 'Multi-Language Dub & Subtitle',
    category: 'Localization',
    defaultAspect: '16:9',
    targetDurationSec: 42,
    defaultShotCount: 6,
    summary: 'Adapt narration, on-screen headlines, and time-coded SRT/VTT subtitles into target languages with voice synchronization.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: localized_dub
  brand: trueartvidpro
  aspectRatio: "16:9"`,
    directorSkillMarkdown: `# Stage Director Skill: Localized Dubbing (trueartvidpro)
- Match translated syllable count within +-15% of original shot timing so visual pacing never drifts.`,
    stages: [
      { id: 'research', name: '01. Terminology & Cultural Gloss', skillFile: 'skills/lqa_glossary.md', tools: ['manifest_stage_loader'], requiresApproval: false, exitCriteria: 'Key terms locked' },
      { id: 'storyboard', name: '02. Timed Translation & Dub Script', skillFile: 'skills/dub_timing.md', tools: ['storyboard_shot_planner'], requiresApproval: true, exitCriteria: 'Syllable timing matched' },
      { id: 'assets', name: '03. Multilingual TTS & Subtitles', skillFile: 'skills/tts_dub.md', tools: ['neural_tts_synthesizer', 'srt_vtt_exporter'], requiresApproval: false, exitCriteria: 'Dub & SRT aligned' },
      { id: 'render', name: '04. Localized Master Export', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler'], requiresApproval: false, exitCriteria: 'Localized video exported' },
    ],
  },
  {
    id: 'reference_clone',
    name: 'Reference-Video Blueprint Remix',
    category: 'Reference Remix',
    defaultAspect: '9:16',
    targetDurationSec: 36,
    defaultShotCount: 6,
    summary: 'Inspect a reference YouTube video URL to reverse-engineer its hook cadence, duration, and chapters, then build a fresh original cut.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: reference_clone
  brand: trueartvidpro
  aspectRatio: "9:16"`,
    directorSkillMarkdown: `# Stage Director Skill: Reference Blueprint Remix (trueartvidpro)
- Mirror structural pacing and curiosity rhythm from the reference without copying copyrighted text or frames.`,
    stages: [
      { id: 'research', name: '01. Reference Video Deconstruction', skillFile: 'skills/ref_analyze.md', tools: ['reference_video_blueprint', 'wikimedia_commons_fetch'], requiresApproval: false, exitCriteria: 'Pacing & hook blueprint extracted' },
      { id: 'storyboard', name: '02. Original Remix Timeline', skillFile: 'skills/remix_plan.md', tools: ['storyboard_shot_planner'], requiresApproval: true, exitCriteria: '100% original script & visual slots' },
      { id: 'assets', name: '03. Original Media & Voiceover', skillFile: 'skills/voice_and_ducking.md', tools: ['ken_burns_motion_rig', 'neural_tts_synthesizer'], requiresApproval: false, exitCriteria: 'Original stems ready' },
      { id: 'render', name: '04. Export & Continuity Audit', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler', 'shot_continuity_gate'], requiresApproval: false, exitCriteria: 'Originality check passed' },
    ],
  },
  {
    id: 'product_commercial',
    name: 'Direct-Response Commercial',
    category: 'Commercial',
    defaultAspect: '9:16',
    targetDurationSec: 30,
    defaultShotCount: 5,
    summary: 'Problem -> Agitate -> Reveal -> Proof -> CTA commercial cut built for mobile conversion and crisp lower-third offers.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: product_commercial
  brand: trueartvidpro
  aspectRatio: "9:16"`,
    directorSkillMarkdown: `# Stage Director Skill: Direct-Response Commercial (trueartvidpro)
- Show the core visual pain point inside the first 2 seconds; close with one clear CTA.`,
    stages: [
      { id: 'research', name: '01. Audience Pain & Proof Research', skillFile: 'skills/ad_research.md', tools: ['web_search_grounding'], requiresApproval: false, exitCriteria: 'Angle defined' },
      { id: 'storyboard', name: '02. PAS + CTA Shot Stack', skillFile: 'skills/ad_pas.md', tools: ['storyboard_shot_planner'], requiresApproval: true, exitCriteria: '5-beat conversion arc locked' },
      { id: 'assets', name: '03. Offer Cards & Energetic VO', skillFile: 'skills/ad_polish.md', tools: ['lower_third_overlay_engine', 'neural_tts_synthesizer'], requiresApproval: false, exitCriteria: 'CTA legibility verified' },
      { id: 'render', name: '04. Ad Export', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler'], requiresApproval: false, exitCriteria: 'Ad ready for traffic' },
    ],
  },
  {
    id: 'news_briefing',
    name: 'Grounded News & Data Brief',
    category: 'Documentary',
    defaultAspect: '16:9',
    targetDurationSec: 45,
    defaultShotCount: 6,
    summary: 'Factual news explainer anchored in live Wikipedia/Wikimedia/NASA sources with headline tickers and source attribution.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: news_briefing
  brand: trueartvidpro
  aspectRatio: "16:9"`,
    directorSkillMarkdown: `# Stage Director Skill: Grounded News Brief (trueartvidpro)
- Cite source attribution cleanly in lower-third bars; keep neutral editorial tone.`,
    stages: [
      { id: 'research', name: '01. Fact & Archive Grounding', skillFile: 'skills/fact_check.md', tools: ['web_search_grounding', 'nasa_media_retriever'], requiresApproval: false, exitCriteria: 'Facts sourced' },
      { id: 'storyboard', name: '02. Headline & Brief Sequence', skillFile: 'skills/news_desk.md', tools: ['storyboard_shot_planner'], requiresApproval: true, exitCriteria: 'Neutral brief scripted' },
      { id: 'assets', name: '03. Broadcast Tickers & VO', skillFile: 'skills/broadcast_gfx.md', tools: ['lower_third_overlay_engine', 'neural_tts_synthesizer'], requiresApproval: false, exitCriteria: 'Broadcast overlays synced' },
      { id: 'render', name: '04. Master Broadcast Render', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler'], requiresApproval: false, exitCriteria: 'Final brief rendered' },
    ],
  },
  {
    id: 'kinetic_typography',
    name: 'Kinetic Typography Essay',
    category: 'Explainer',
    defaultAspect: '1:1',
    targetDurationSec: 36,
    defaultShotCount: 6,
    summary: 'Square editorial essay pairing high-contrast typography cards, stark monochrome/warm grades, and rhythmic underscore.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: kinetic_typography
  brand: trueartvidpro
  aspectRatio: "1:1"`,
    directorSkillMarkdown: `# Stage Director Skill: Kinetic Typography (trueartvidpro)
- Center high-contrast type with generous negative space; change color accent on the turning point beat.`,
    stages: [
      { id: 'research', name: '01. Thesis & Quote Extraction', skillFile: 'skills/thesis.md', tools: ['manifest_stage_loader'], requiresApproval: false, exitCriteria: 'Core thesis crystallized' },
      { id: 'storyboard', name: '02. Beat-Synced Card Sequence', skillFile: 'skills/typo_rhythm.md', tools: ['storyboard_shot_planner'], requiresApproval: true, exitCriteria: '6 card beats timed' },
      { id: 'assets', name: '03. Monochrome Grade & Synth Bed', skillFile: 'skills/typo_audio.md', tools: ['color_grade_lut_processor', 'ambient_bed_synth'], requiresApproval: false, exitCriteria: 'Audio & cards locked' },
      { id: 'render', name: '04. 1:1 Social Master Export', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler'], requiresApproval: false, exitCriteria: 'Square MP4/WebM ready' },
    ],
  },
  {
    id: 'tutorial_walkthrough',
    name: 'Step-by-Step Tutorial',
    category: 'Explainer',
    defaultAspect: '16:9',
    targetDurationSec: 54,
    defaultShotCount: 7,
    summary: 'Structured educational lesson with prerequisite overview, numbered steps, visual verification, and downloadable caption track.',
    yamlManifest: `apiVersion: trueartvidpro/v1
kind: ProductionPipeline
metadata:
  id: tutorial_walkthrough
  brand: trueartvidpro
  aspectRatio: "16:9"`,
    directorSkillMarkdown: `# Stage Director Skill: Step-by-Step Tutorial (trueartvidpro)
- Label every step explicitly (Step 1..N) in lower-thirds and end with a concise 1-sentence recap.`,
    stages: [
      { id: 'research', name: '01. Curriculum & Media Lookup', skillFile: 'skills/edu_research.md', tools: ['web_search_grounding', 'wikimedia_commons_fetch'], requiresApproval: false, exitCriteria: 'Curriculum facts checked' },
      { id: 'storyboard', name: '02. Numbered Lesson Plan', skillFile: 'skills/edu_pacing.md', tools: ['storyboard_shot_planner'], requiresApproval: true, exitCriteria: 'Clear numbered progression' },
      { id: 'assets', name: '03. Voiceover & Step Overlays', skillFile: 'skills/edu_gfx.md', tools: ['lower_third_overlay_engine', 'neural_tts_synthesizer'], requiresApproval: false, exitCriteria: 'Audio & steps synced' },
      { id: 'render', name: '04. Lesson Export & SRT', skillFile: 'skills/master_qc.md', tools: ['ffmpeg_timeline_assembler', 'srt_vtt_exporter'], requiresApproval: false, exitCriteria: 'Lesson + SRT exported' },
    ],
  },
];

export const TOOL_REGISTRY: RegisteredToolModule[] = [
  {
    id: 'web_search_grounding',
    name: 'Web & Wikipedia Grounding',
    domain: 'Research & Archives',
    contract: 'BaseTool.execute(ctx, { query })',
    description: 'Fetches factual context summaries prior to script generation to prevent hallucinations.',
    providerOptions: [
      { provider: 'Wikipedia REST API', tier: 'open_archive', costPerCallUsd: 0, speedScore: 9, qualityScore: 9 },
    ],
  },
  {
    id: 'wikimedia_commons_fetch',
    name: 'Wikimedia Commons Retriever',
    domain: 'Research & Archives',
    contract: 'BaseTool.execute(ctx, { query, limit })',
    description: 'Retrieves open-licensed high-resolution archival photography and diagrams.',
    providerOptions: [
      { provider: 'Wikimedia Commons API', tier: 'open_archive', costPerCallUsd: 0, speedScore: 8, qualityScore: 9 },
    ],
  },
  {
    id: 'nasa_media_retriever',
    name: 'NASA Open Archive Retriever',
    domain: 'Research & Archives',
    contract: 'BaseTool.execute(ctx, { query })',
    description: 'Queries the NASA Image & Video Library for public domain space, science, and Earth imagery.',
    providerOptions: [
      { provider: 'NASA Images API', tier: 'open_archive', costPerCallUsd: 0, speedScore: 8, qualityScore: 10 },
    ],
  },
  {
    id: 'archive_org_retriever',
    name: 'Internet Archive Search',
    domain: 'Research & Archives',
    contract: 'BaseTool.execute(ctx, { query })',
    description: 'Searches historical moving-image and photography collections on Archive.org.',
    providerOptions: [
      { provider: 'Archive.org AdvancedSearch', tier: 'open_archive', costPerCallUsd: 0, speedScore: 7, qualityScore: 8 },
    ],
  },
  {
    id: 'reference_video_blueprint',
    name: 'Reference Video Deconstructor',
    domain: 'Research & Archives',
    contract: 'BaseTool.execute(ctx, { youtubeUrl })',
    description: 'Inspects a public reference video URL to extract pacing cadence, duration, chapters, and hook cues.',
    providerOptions: [
      { provider: 'TrueArtVidPro Public Parser', tier: 'local_free', costPerCallUsd: 0, speedScore: 9, qualityScore: 9 },
    ],
  },
  {
    id: 'pexels_broll_search',
    name: 'Archival & Stock B-Roll Matcher',
    domain: 'Research & Archives',
    contract: 'BaseTool.execute(ctx, { shotQuery })',
    description: 'Maps each storyboard shot keyword to the highest-relevance fetched media asset.',
    providerOptions: [
      { provider: 'Local Corpus Ranker', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 8 },
    ],
  },
  {
    id: 'manifest_stage_loader',
    name: 'YAML Manifest Stage Loader',
    domain: 'Scripting & Direction',
    contract: 'BaseTool.execute(ctx, { pipelineId })',
    description: 'Parses declarative YAML stage contracts, review gates, and exit criteria.',
    providerOptions: [
      { provider: 'TrueArtVidPro Kernel', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 10 },
    ],
  },
  {
    id: 'director_skill_compiler',
    name: 'Stage-Director Markdown Compiler',
    domain: 'Scripting & Direction',
    contract: 'BaseTool.execute(ctx, { skillMarkdown })',
    description: 'Compiles human-authored Markdown stage directions into pacing and overlay rules.',
    providerOptions: [
      { provider: 'TrueArtVidPro Kernel', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 9 },
    ],
  },
  {
    id: 'storyboard_shot_planner',
    name: 'Agent Storyboard Shot Planner',
    domain: 'Scripting & Direction',
    contract: 'BaseTool.execute(ctx, { brief, pipeline, research })',
    description: 'Sequences narration beats, lower-thirds, transitions, and camera motion across timeline tracks.',
    providerOptions: [
      { provider: 'TrueArtAvatar Neural Director', tier: 'server_neural', costPerCallUsd: 0.02, speedScore: 8, qualityScore: 10 },
      { provider: 'Deterministic Beat Compiler', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 7 },
    ],
  },
  {
    id: 'hook_retention_scorer',
    name: 'Hook & Retention Cadence Scorer',
    domain: 'Scripting & Direction',
    contract: 'BaseTool.execute(ctx, { shots })',
    description: 'Audits opening 4-second hook strength, shot duration variance, and word density.',
    providerOptions: [
      { provider: 'Local Heuristics Engine', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 9 },
    ],
  },
  {
    id: 'timeline_sequence_compiler',
    name: 'Multi-Track Timeline Compiler',
    domain: 'Scripting & Direction',
    contract: 'BaseTool.execute(ctx, { shots })',
    description: 'Computes deterministic start/end timecodes and crossfade overlaps across A/V tracks.',
    providerOptions: [
      { provider: 'TrueArtVidPro Timeline Core', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 10 },
    ],
  },
  {
    id: 'neural_tts_synthesizer',
    name: 'Neural Voiceover Synthesizer',
    domain: 'Audio & Voice',
    contract: 'BaseTool.execute(ctx, { text, voiceName })',
    description: 'Generates clean studio voice narration stems per storyboard beat.',
    providerOptions: [
      { provider: 'TrueArtAvatar Neural TTS', tier: 'server_neural', costPerCallUsd: 0.015, speedScore: 8, qualityScore: 10 },
      { provider: 'Browser SpeechSynthesis', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 7 },
    ],
  },
  {
    id: 'audio_silence_trimmer',
    name: 'Silence & Pause Trimmer',
    domain: 'Audio & Voice',
    contract: 'BaseTool.execute(ctx, { thresholdDb, minMs })',
    description: 'Tightens breath gaps between sentences to preserve short-form retention.',
    providerOptions: [
      { provider: 'FFmpeg Silenceremove', tier: 'local_free', costPerCallUsd: 0, speedScore: 9, qualityScore: 9 },
    ],
  },
  {
    id: 'auto_bgm_ducker',
    name: 'Auto BGM Sidechain Ducker',
    domain: 'Audio & Voice',
    contract: 'BaseTool.execute(ctx, { duckDb })',
    description: 'Automatically attenuates background underscore (-11 dB) whenever voice narration speaks.',
    providerOptions: [
      { provider: 'WebAudio Envelope Bus', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 9 },
    ],
  },
  {
    id: 'loudness_lufs_normalizer',
    name: 'Broadcast Loudness Normalizer',
    domain: 'Audio & Voice',
    contract: 'BaseTool.execute(ctx, { targetLufs })',
    description: 'Targets -14 LUFS social/YouTube streaming loudness without peak clipping.',
    providerOptions: [
      { provider: 'WebAudio Dynamics + FFmpeg', tier: 'local_free', costPerCallUsd: 0, speedScore: 9, qualityScore: 9 },
    ],
  },
  {
    id: 'ambient_bed_synth',
    name: 'Procedural Underscore Synth',
    domain: 'Audio & Voice',
    contract: 'BaseTool.execute(ctx, { mood, durationSec })',
    description: 'Synthesizes zero-copyright warm pad & pulse underscore tuned to timeline duration.',
    providerOptions: [
      { provider: 'WebAudio PolySynth', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 8 },
    ],
  },
  {
    id: 'ken_burns_motion_rig',
    name: 'Ken Burns Camera Motion Rig',
    domain: 'Visuals & Motion',
    contract: 'BaseTool.execute(ctx, { motion, progress })',
    description: 'Applies eased sub-pixel zoom and directional pans across still plates and B-roll.',
    providerOptions: [
      { provider: 'Canvas 2D Motion Rig', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 9 },
    ],
  },
  {
    id: 'lower_third_overlay_engine',
    name: 'Lower-Third & Headline Graphics',
    domain: 'Visuals & Motion',
    contract: 'BaseTool.execute(ctx, { headline, sub })',
    description: 'Renders crisp editorial headline cards and lower-third attribution bars inside safe zones.',
    providerOptions: [
      { provider: 'TrueArtVidPro Overlay Engine', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 10 },
    ],
  },
  {
    id: 'word_sync_caption_burner',
    name: 'Dynamic Caption & Subtitle Engine',
    domain: 'Visuals & Motion',
    contract: 'BaseTool.execute(ctx, { narration, progress })',
    description: 'Draws active timed subtitle phrases aligned to shot progress and audio.',
    providerOptions: [
      { provider: 'TrueArtVidPro Subtitle Rig', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 9 },
    ],
  },
  {
    id: 'color_grade_lut_processor',
    name: 'Color Grade & Film Look LUTs',
    domain: 'Visuals & Motion',
    contract: 'BaseTool.execute(ctx, { preset })',
    description: 'Applies consistent cinematic teal-amber, warm documentary, or monochrome grading.',
    providerOptions: [
      { provider: 'Canvas Composite LUT', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 9 },
    ],
  },
  {
    id: 'shot_continuity_gate',
    name: 'Quality Gate & Continuity Auditor',
    domain: 'Assembly & Governance',
    contract: 'BaseTool.execute(ctx, { checkpoint })',
    description: 'Verifies every shot has valid duration, legible headline length, narration, and clean transitions.',
    providerOptions: [
      { provider: 'TrueArtVidPro QC Gate', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 10 },
    ],
  },
  {
    id: 'ffmpeg_timeline_assembler',
    name: 'FFmpeg MP4 & WebM Master Renderer',
    domain: 'Assembly & Governance',
    contract: 'BaseTool.execute(ctx, { webmBlob, preset })',
    description: 'Captures composited video+audio and transcodes to H.264 MP4 via server FFmpeg.',
    providerOptions: [
      { provider: 'Server FFmpeg libx264', tier: 'local_free', costPerCallUsd: 0, speedScore: 8, qualityScore: 10 },
    ],
  },
  {
    id: 'checkpoint_state_serializer',
    name: 'Deterministic Checkpoint Store',
    domain: 'Assembly & Governance',
    contract: 'BaseTool.execute(ctx, { artifact })',
    description: 'Serializes auditable JSON run checkpoints with research, manifest, and timeline state.',
    providerOptions: [
      { provider: 'Local Checkpoint JSON', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 10 },
    ],
  },
  {
    id: 'budget_ledger_reconciler',
    name: 'Provider Cost & Budget Ledger',
    domain: 'Assembly & Governance',
    contract: 'BaseTool.execute(ctx, { policy, ceiling })',
    description: 'Estimates, reserves, and reconciles per-tool costs against the creator budget ceiling.',
    providerOptions: [
      { provider: 'TrueArtVidPro Governance', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 10 },
    ],
  },
  {
    id: 'srt_vtt_exporter',
    name: 'SRT & WebVTT Subtitle Exporter',
    domain: 'Assembly & Governance',
    contract: 'BaseTool.execute(ctx, { shots })',
    description: 'Compiles frame-accurate .SRT and .VTT sidecar files from assembled timeline shots.',
    providerOptions: [
      { provider: 'TrueArtVidPro Caption Compiler', tier: 'local_free', costPerCallUsd: 0, speedScore: 10, qualityScore: 10 },
    ],
  },
];

export function recomputeShotTimings(shots: Omit<TimelineShot, 'startSec' | 'endSec' | 'index'>[] | TimelineShot[]): TimelineShot[] {
  let cursor = 0;
  return shots.map((s, idx) => {
    const dur = Math.max(2, Math.min(20, Number(s.durationSec) || 6));
    const startSec = Number(cursor.toFixed(2));
    const endSec = Number((cursor + dur).toFixed(2));
    cursor += dur;
    return {
      ...s,
      index: idx + 1,
      durationSec: dur,
      startSec,
      endSec,
    };
  });
}

export function auditTimelineQuality(shots: TimelineShot[]): { score: number; notes: string[] } {
  if (shots.length === 0) return { score: 0, notes: ['No timeline shots present.'] };
  let score = 100;
  const notes: string[] = [];

  const firstWords = shots[0].narration.trim().split(/\s+/).length;
  if (shots[0].durationSec > 7) {
    score -= 8;
    notes.push('Opening hook exceeds 7 seconds; tighten first beat for stronger retention.');
  }
  if (firstWords < 5) {
    score -= 6;
    notes.push('Opening narration is sparse; add a stronger visual hook line.');
  }
  const missingMedia = shots.filter((s) => !s.imageUrl).length;
  if (missingMedia > 0) {
    score -= Math.min(20, missingMedia * 4);
    notes.push(`${missingMedia} shot(s) using procedural dark-slate backdrops (attach archival images for visual variety).`);
  }
  const denseHeadlines = shots.filter((s) => s.onScreenHeadline.split(/\s+/).length > 8).length;
  if (denseHeadlines > 0) {
    score -= denseHeadlines * 4;
    notes.push(`${denseHeadlines} headline card(s) exceed 8 words; trim for fast reading.`);
  }
  if (notes.length === 0) {
    notes.push('All pacing, safe-zone headline length, and media continuity gates passed.');
  }
  return { score: Math.max(40, Math.min(100, score)), notes };
}

export function buildDeterministicStoryboard(params: {
  topic: string;
  pipeline: ProductionPipelineManifest;
  researchAssets: MediaResearchAsset[];
  reference?: ReferenceVideoBlueprint | null;
}): TimelineShot[] {
  const cleanTopic = (params.topic || 'How Deep Ocean Currents Shape Climate').trim();
  const count = params.pipeline.defaultShotCount || 6;
  const baseDur = Math.max(4, Math.round(params.pipeline.targetDurationSec / count));
  const motions: CameraMotionType[] = ['ken_burns_in', 'pan_right', 'ken_burns_out', 'pan_left', 'ken_burns_in', 'static_punch'];
  const grade: ColorGradePreset =
    params.pipeline.id === 'documentary_montage'
      ? 'documentary_warm'
      : params.pipeline.id === 'cinematic_trailer'
      ? 'cinematic_teal_amber'
      : params.pipeline.id === 'kinetic_typography'
      ? 'high_contrast_mono'
      : 'studio_neutral';

  const mediaUrls = params.researchAssets.map((a) => a.imageUrl).filter(Boolean) as string[];
  const summaries = params.researchAssets.map((a) => a.summary).filter(Boolean);

  const beats = [
    {
      label: '01 · Hook',
      headline: cleanTopic.split(/\s+/).slice(0, 5).join(' '),
      sub: params.reference ? `Inspired by ${params.reference.channelName} pacing` : 'Opening Thesis',
      narration: `Most people miss what actually drives ${cleanTopic}—look closely at what happens in the very first layer.`,
    },
    {
      label: '02 · Context',
      headline: 'How It Starts',
      sub: params.researchAssets[0]?.source || 'Grounded Overview',
      narration: summaries[0] ? summaries[0].slice(0, 150) : `To understand ${cleanTopic}, start with the foundational forces hidden beneath the surface.`,
    },
    {
      label: '03 · Mechanism',
      headline: 'The Core Mechanism',
      sub: 'Step-by-Step Breakdown',
      narration: `Inside the system, small shifts compound rapidly, turning subtle triggers into dramatic, measurable change.`,
    },
    {
      label: '04 · Evidence',
      headline: 'Real-World Proof',
      sub: params.researchAssets[1]?.source || 'Archival Evidence',
      narration: summaries[1] ? summaries[1].slice(0, 150) : `Real observations confirm the pattern repeats across scales, leaving unmistakable visual signatures.`,
    },
    {
      label: '05 · Turning Point',
      headline: 'Why It Matters Now',
      sub: 'Critical Shift',
      narration: `Once you recognize this pattern in ${cleanTopic}, every future development becomes easier to anticipate.`,
    },
    {
      label: '06 · Payoff & CTA',
      headline: 'The Takeaway',
      sub: 'trueartvidpro Production',
      narration: `Save this breakdown, follow for the next deep dive, and test the insight in your next project.`,
    },
    {
      label: '07 · Bonus Frame',
      headline: 'Next Chapter',
      sub: 'Further Exploration',
      narration: `Explore the full reference timeline and source archives inside the workspace.`,
    },
  ];

  const rawShots = Array.from({ length: count }).map((_, i) => {
    const b = beats[i % beats.length];
    return {
      id: `shot-${Date.now()}-${i + 1}`,
      index: i + 1,
      label: b.label,
      durationSec: i === 0 ? Math.max(4, baseDur - 1) : baseDur,
      startSec: 0,
      endSec: 0,
      narration: b.narration,
      onScreenHeadline: b.headline,
      lowerThirdSub: b.sub,
      visualQuery: `${cleanTopic} ${b.headline}`,
      imageUrl: mediaUrls.length > 0 ? mediaUrls[i % mediaUrls.length] : undefined,
      motion: motions[i % motions.length],
      colorGrade: grade,
      transition: i === 0 ? ('crossfade' as const) : i % 3 === 0 ? ('dip_black' as const) : ('crossfade' as const),
      bgmDuckDb: -11,
    };
  });

  return recomputeShotTimings(rawShots);
}

function formatSrtTime(sec: number): string {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function compileTimelineToSrt(shots: TimelineShot[]): string {
  return shots
    .map(
      (s, i) =>
        `${i + 1}\n${formatSrtTime(s.startSec)} --> ${formatSrtTime(s.endSec)}\n${s.narration.trim()}\n`
    )
    .join('\n');
}

export function compileTimelineToVtt(shots: TimelineShot[]): string {
  const body = shots
    .map(
      (s) =>
        `${formatSrtTime(s.startSec).replace(',', '.')} --> ${formatSrtTime(s.endSec).replace(',', '.')}\n${s.narration.trim()}\n`
    )
    .join('\n');
  return `WEBVTT\n\n${body}`;
}

export function buildBudgetEstimate(policy: ProviderPolicy, shotCount: number): BudgetLedgerEntry[] {
  const useNeural = policy !== 'local_first';
  return [
    {
      id: 'b-research',
      stage: '01 · Grounded Research',
      toolId: 'wikimedia_commons_fetch + nasa_media_retriever',
      provider: 'Open Archives (Free)',
      estimatedUsd: 0,
      reservedUsd: 0,
      actualUsd: 0,
      status: 'estimated',
    },
    {
      id: 'b-plan',
      stage: '02 · Agent Storyboard Plan',
      toolId: 'storyboard_shot_planner',
      provider: useNeural ? 'TrueArtAvatar Neural Director' : 'Deterministic Beat Compiler',
      estimatedUsd: useNeural ? 0.02 : 0,
      reservedUsd: useNeural ? 0.02 : 0,
      actualUsd: 0,
      status: 'estimated',
    },
    {
      id: 'b-tts',
      stage: '03 · Voiceover Stems',
      toolId: 'neural_tts_synthesizer',
      provider: policy === 'studio_max' ? 'TrueArtAvatar Neural TTS' : 'Browser SpeechSynthesis / Audio',
      estimatedUsd: policy === 'studio_max' ? Number((shotCount * 0.015).toFixed(3)) : 0,
      reservedUsd: policy === 'studio_max' ? Number((shotCount * 0.015).toFixed(3)) : 0,
      actualUsd: 0,
      status: 'estimated',
    },
    {
      id: 'b-render',
      stage: '04 · FFmpeg Assembly',
      toolId: 'ffmpeg_timeline_assembler',
      provider: 'Local Canvas + Server FFmpeg',
      estimatedUsd: 0,
      reservedUsd: 0,
      actualUsd: 0,
      status: 'estimated',
    },
  ];
}
