import React, { useState, useEffect, useRef } from 'react';
import {
  Clapperboard,
  Sparkles,
  FileText,
  Users,
  Briefcase,
  Camera,
  Sliders,
  Globe,
  Mic,
  CheckCircle2,
  Zap,
  Film,
  Calendar,
  Play,
  Square,
  Download,
  Copy,
  Check,
  Loader2,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sun,
  Bot,
  X,
  Send,
  Volume2,
  AlertCircle,
  Award,
  Megaphone,
} from 'lucide-react';
import { pcmBase64ToWavBlobUrl } from '../utils/musicAudioEngine';
import { rasterizeCompositionFrameToPng, base64ToBlobUrl } from '../utils/deterministicVideoEngine';

export type CinemaStageId =
  | 'idea'
  | 'script'
  | 'casting'
  | 'team'
  | 'shooting'
  | 'post'
  | 'dubbing'
  | 'voiceover'
  | 'conclusion'
  | 'teaser'
  | 'trailer'
  | 'promotion'
  | 'ltx';

interface StageDefinition {
  id: CinemaStageId;
  num: string;
  label: string;
  shortLabel: string;
  phase: 'Development' | 'Pre-Prod' | 'Production' | 'Post' | 'Release';
  icon: React.ReactNode;
}

const CINEMA_STAGES: StageDefinition[] = [
  { id: 'idea', num: '01', label: 'Idea & Concept', shortLabel: 'Idea', phase: 'Development', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'script', num: '02', label: 'Script & Screenplay', shortLabel: 'Script', phase: 'Development', icon: <FileText className="w-3.5 h-3.5" /> },
  { id: 'casting', num: '03', label: 'Casting', shortLabel: 'Casting', phase: 'Pre-Prod', icon: <Users className="w-3.5 h-3.5" /> },
  { id: 'team', num: '04', label: 'Team Build Up', shortLabel: 'Team', phase: 'Pre-Prod', icon: <Briefcase className="w-3.5 h-3.5" /> },
  { id: 'shooting', num: '05', label: 'Shooting', shortLabel: 'Shooting', phase: 'Production', icon: <Camera className="w-3.5 h-3.5" /> },
  { id: 'post', num: '06', label: 'Post & Editing', shortLabel: 'Post & Edit', phase: 'Post', icon: <Sliders className="w-3.5 h-3.5" /> },
  { id: 'dubbing', num: '07', label: 'Dubbing', shortLabel: 'Dubbing', phase: 'Post', icon: <Globe className="w-3.5 h-3.5" /> },
  { id: 'voiceover', num: '08', label: 'Voiceover', shortLabel: 'Voiceover', phase: 'Post', icon: <Mic className="w-3.5 h-3.5" /> },
  { id: 'conclusion', num: '09', label: 'Conclusion Final', shortLabel: 'Conclusion', phase: 'Post', icon: <Award className="w-3.5 h-3.5" /> },
  { id: 'teaser', num: '10', label: 'Teaser', shortLabel: 'Teaser', phase: 'Release', icon: <Zap className="w-3.5 h-3.5" /> },
  { id: 'trailer', num: '11', label: 'Trailer', shortLabel: 'Trailer', phase: 'Release', icon: <Film className="w-3.5 h-3.5" /> },
  { id: 'promotion', num: '12', label: 'Promotion & Release Date', shortLabel: 'Promo & Release', phase: 'Release', icon: <Megaphone className="w-3.5 h-3.5" /> },
  { id: 'ltx', num: '13', label: 'Visual Canvas & Shot Director', shortLabel: 'Visual Canvas', phase: 'Pre-Prod', icon: <Film className="w-3.5 h-3.5" /> },
];

// Exact schemas matching /server.ts POST /api/cinema/produce
interface IdeaData {
  title: string;
  tagline: string;
  logline: string;
  synopsis: string;
  theme: string;
  targetAudience: string;
  actOne: string;
  actTwo: string;
  actThree: string;
  runtimeMinutes: number;
  toneKeywords: string[];
}

interface DialogueLine {
  character: string;
  parenthetical: string;
  line: string;
}

interface ScriptScene {
  sceneNumber: number;
  slugline: string;
  timeOfDay: string;
  location: string;
  summary: string;
  action: string;
  cameraNote: string;
  dialogue: DialogueLine[];
}

interface ScriptData {
  scriptHeader: string;
  estimatedPages: number;
  scenes: ScriptScene[];
}

interface CastRole {
  characterName: string;
  roleType: string;
  ageRange: string;
  archetype: string;
  vocalStyle: string;
  wardrobeLook: string;
  auditionLine: string;
  visualPrompt: string;
}

interface CastingData {
  castingDirectorNotes: string;
  roles: CastRole[];
}

interface CrewDepartment {
  department: string;
  roleTitle: string;
  leadResponsibility: string;
  phase: string;
  equipmentFocus: string;
  headcount: number;
}

interface TeamData {
  productionTier: string;
  estimatedShootDays: number;
  departments: CrewDepartment[];
}

interface ShootScheduleItem {
  shootDay: string;
  sceneRef: string;
  location: string;
  shotType: string;
  lensMm: string;
  cameraMove: string;
  lightingNote: string;
  propChecklist: string;
}

interface ShootingData {
  callTime: string;
  baseCampNote: string;
  lightingKelvin: number;
  lensPackage: string;
  cameraRig: string;
  lightingSetup: {
    keyAngle: string;
    keyIntensity: string;
    fillRatio: string;
    rimColor: string;
  };
  schedule: ShootScheduleItem[];
}

interface TimelineClip {
  sceneRef: string;
  assemblyOrder: number;
  cutAction: string;
  transition: string;
  colorNote: string;
  vfxTask: string;
  durationSec: number;
}

interface PostData {
  roughCutRuntime: string;
  pacingNotes: string;
  recommendedLut: string;
  soundDesignNotes: string;
  vfxShotsCount: number;
  timelineClips: TimelineClip[];
}

interface DubbingCue {
  cueId: string;
  character: string;
  timing: string;
  originalLine: string;
  dubbedLine: string;
  emotionTag: string;
}

interface DubbingData {
  sourceLanguage: string;
  targetLanguage: string;
  localizationNotes: string;
  lipSyncGuide: string;
  cues: DubbingCue[];
}

interface VoBlock {
  cueLabel: string;
  timing: string;
  directionCue: string;
  narrationText: string;
}

interface VoiceoverData {
  voStyle: string;
  recommendedVoice: string;
  tempoWpm: number;
  musicBedCue: string;
  scriptBlocks: VoBlock[];
}

interface ConclusionData {
  pictureLockStatus: string;
  directorStatement: string;
  finalClosingBeat: string;
  censorComplianceNote: string;
  endCreditsIntro: string;
  masterSpecs: {
    videoCodec: string;
    audioLoudnessLufs: string;
    aspectRatio: string;
    deliveryPackage: string;
  };
}

interface TeaserShot {
  timecode: string;
  shotDescription: string;
  superText: string;
  audioHit: string;
}

interface TeaserData {
  durationSec: number;
  hookQuestion: string;
  musicDropTime: string;
  titleRevealCard: string;
  voiceoverLine: string;
  shots: TeaserShot[];
}

interface TrailerBeat {
  actLabel: string;
  timeRange: string;
  visualCut: string;
  dialogueOrVo: string;
  sfxMusicCue: string;
}

interface TrailerData {
  durationSec: number;
  tagline: string;
  voiceoverScript: string;
  beatSheet: TrailerBeat[];
}

interface PromoMilestone {
  countdownLabel: string;
  milestoneDate: string;
  phase: string;
  campaignAction: string;
  deliverable: string;
  channel: string;
}

interface PromotionData {
  releaseDate: string;
  distributionModel: string;
  primaryMarkets: string;
  pressReleaseHeadline: string;
  pressReleaseBody: string;
  socialHooks: string[];
  milestones: PromoMilestone[];
}

interface CinemaProjectState {
  title: string;
  genre: string;
  format: string;
  logline: string;
  tone: string;
  targetLanguage: string;
  releaseDate: string;
  targetPlatform: string;
  castStatus: Record<number, 'Shortlisted' | 'Callback' | 'Locked'>;
  lockedDepartments: Record<number, boolean>;
  clipStatuses: Record<number, 'Rough' | 'Graded' | 'Locked'>;
  qaChecks: Record<string, boolean>;
  promoChecks: Record<number, boolean>;
  stages: {
    idea?: IdeaData;
    script?: ScriptData;
    casting?: CastingData;
    team?: TeamData;
    shooting?: ShootingData;
    post?: PostData;
    dubbing?: DubbingData;
    voiceover?: VoiceoverData;
    conclusion?: ConclusionData;
    teaser?: TeaserData;
    trailer?: TrailerData;
    promotion?: PromotionData;
  };
}

const STORAGE_KEY = 'trueart_cinema_project_v1';

const createDefaultProject = (): CinemaProjectState => ({
  title: 'Echoes of Tomorrow',
  genre: 'Sci-Fi Thriller',
  format: 'Feature Film',
  logline: 'A forensic audio archivist uncovers a hidden radio frequency broadcasting fractured memories 48 hours before they happen.',
  tone: 'Anamorphic neo-noir with warm tungsten practicals and crisp shadow contrast',
  targetLanguage: 'Spanish',
  releaseDate: '2027-06-18',
  targetPlatform: 'Theatrical + Global Streaming',
  castStatus: {},
  lockedDepartments: {},
  clipStatuses: {},
  qaChecks: {
    editLock: true,
    colorGrade: false,
    loudnessMix: false,
    dubSync: false,
    compliance: false,
  },
  promoChecks: {},
  stages: {},
});

const LUT_PRESETS: Record<string, { label: string; filter: string; swatch: [string, string, string]; note: string }> = {
  'Film Log': {
    label: 'Film Log Neutral',
    filter: 'contrast(0.92) saturate(0.88) brightness(1.02)',
    swatch: ['#334155', '#64748b', '#94a3b8'],
    note: 'Flat wide-latitude camera log profile preserving highlight roll-off.',
  },
  'Teal & Orange': {
    label: 'Teal & Orange Theatrical',
    filter: 'contrast(1.16) saturate(1.2) sepia(0.14) hue-rotate(-8deg)',
    swatch: ['#0e7490', '#ea580c', '#1e293b'],
    note: 'Separates skin tones in warm highlights against cool cyan shadow beds.',
  },
  'High-Contrast Noir': {
    label: 'High-Contrast Noir',
    filter: 'grayscale(0.82) contrast(1.42) brightness(0.9)',
    swatch: ['#09090b', '#52525b', '#e4e4e7'],
    note: 'Deep crushed blacks with silver-halide highlight sheen for suspense.',
  },
  'Warm Tungsten': {
    label: 'Warm Tungsten Anamorphic',
    filter: 'contrast(1.1) saturate(1.15) sepia(0.28) brightness(0.98)',
    swatch: ['#78350f', '#f59e0b', '#1c1917'],
    note: '3200K sodium/tungsten practical warmth tuned for intimate interiors.',
  },
};

const VOICE_PERSONAS = ['Charon', 'Zephyr', 'Kore', 'Fenrir', 'Puck'];
const DUB_LANGUAGES = ['Spanish', 'Hindi', 'Japanese', 'French', 'German', 'Korean', 'Portuguese', 'Arabic'];

export interface CinemaStudioProps {
  onBack?: () => void;
  initialStage?: CinemaStageId;
}

export const CinemaStudio: React.FC<CinemaStudioProps> = ({ onBack, initialStage = 'idea' }) => {
  const [project, setProject] = useState<CinemaProjectState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...createDefaultProject(), ...parsed, stages: { ...(parsed.stages || {}) } };
      }
    } catch {
      // ignore storage errors
    }
    return createDefaultProject();
  });

  const [activeStage, setActiveStage] = useState<CinemaStageId>(initialStage);
  const [generatingStage, setGeneratingStage] = useState<CinemaStageId | null>(null);
  const [isAutoBuilding, setIsAutoBuilding] = useState(false);
  const [autoBuildProgress, setAutoBuildProgress] = useState<string | null>(null);
  const [stageError, setStageError] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  // Stage-specific interactive state
  const [keyLightAngle, setKeyLightAngle] = useState<number>(42);
  const [kelvinTemp, setKelvinTemp] = useState<number>(4400);
  const [focalLength, setFocalLength] = useState<number>(50);
  const [selectedLut, setSelectedLut] = useState<string>('Teal & Orange');
  const [activeTrailerBeatIdx, setActiveTrailerBeatIdx] = useState<number>(0);

  // LTX Visual Canvas & Shot Director state
  const [ltxSceneDesc, setLtxSceneDesc] = useState('A tense cybernetic archivist intercepting a glowing quantum audio transmission.');
  const [ltxCharacterLock, setLtxCharacterLock] = useState('Lead archivist in worn canvas coat, neon amber lighting');
  const [ltxCameraMotion, setLtxCameraMotion] = useState('Dolly In with subtle Pan Left');
  const [ltxfocal, setLtxFocal] = useState('50mm anamorphic');
  const [ltxLighting, setLtxLighting] = useState('Teal & Orange Cyberpunk Noir');
  const [ltxAspect, setLtxAspect] = useState('2.39:1 Cinemascope');
  const [ltxResult, setLtxResult] = useState<any>(null);
  const [isLtxBusy, setIsLtxBusy] = useState(false);

  const handleGenerateLtxShots = async () => {
    setIsLtxBusy(true);
    setStageError(null);
    try {
      const res = await fetch('/api/cinema/ltx-shot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneDescription: ltxSceneDesc,
          characterLock: ltxCharacterLock,
          cameraMotion: ltxCameraMotion,
          focalLength: ltxfocal,
          lightingStyle: ltxLighting,
          aspectRatio: ltxAspect,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to generate Visual Canvas shot sequence.');
      setLtxResult(data);
    } catch (err: any) {
      setStageError(err?.message || 'Visual Canvas generation failed.');
    } finally {
      setIsLtxBusy(false);
    }
  };

  // TTS & Audio Playback state
  const [selectedVoice, setSelectedVoice] = useState<string>('Charon');
  const [ttsBusyId, setTtsBusyId] = useState<string | null>(null);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});

  // Stage 09 FFmpeg Credits & Title Slate Video Render state
  const [isRenderingCredits, setIsRenderingCredits] = useState(false);
  const [creditsRenderProgress, setCreditsRenderProgress] = useState<string | null>(null);
  const [creditsVideoResult, setCreditsVideoResult] = useState<{
    url: string;
    filename: string;
    sizeBytes: number;
    ffmpegCommand: string;
  } | null>(null);

  const escapeXmlText = (val: string) =>
    String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const handleRenderCreditsVideo = async () => {
    const conclusionData = project.stages.conclusion;
    if (!conclusionData || isRenderingCredits) return;

    setIsRenderingCredits(true);
    setStageError(null);
    setCreditsRenderProgress('Preparing deterministic credits sequence...');

    try {
      const castRows = (project.stages.casting?.roles || [])
        .slice(0, 6)
        .map(
          (r) =>
            `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-size:16px;">
              <span style="color:#cbd5e1;">${escapeXmlText(r.characterName)}</span>
              <span style="color:#f8fafc;font-weight:700;">${escapeXmlText(r.roleType)}</span>
            </div>`
        )
        .join('');

      const unitRows = (project.stages.team?.departments || [])
        .slice(0, 6)
        .map(
          (d) =>
            `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-size:16px;">
              <span style="color:#cbd5e1;">${escapeXmlText(d.department)}</span>
              <span style="color:#f8fafc;font-weight:700;">${escapeXmlText(d.roleTitle)}</span>
            </div>`
        )
        .join('');

      const creditsHtml = `
        <div class="viewport" style="width:100%;height:100%;position:relative;background:#050711;color:#f8fafc;font-family:sans-serif;overflow:hidden;">
          <div class="clip" data-start="0" data-duration="2" data-transition="fade" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:60px;background:radial-gradient(circle at center,#1e1b4b 0%,#050711 75%);">
            <div style="font-size:15px;letter-spacing:0.28em;text-transform:uppercase;color:#fb7185;font-weight:700;margin-bottom:14px;">${escapeXmlText(project.genre)} · ${escapeXmlText(project.format)}</div>
            <div style="font-size:58px;font-weight:900;letter-spacing:0.06em;line-height:1.1;">${escapeXmlText(project.title.toUpperCase())}</div>
            <div style="font-size:18px;color:#94a3b8;max-width:780px;margin-top:18px;line-height:1.5;">${escapeXmlText(conclusionData.endCreditsIntro)}</div>
          </div>

          <div class="clip" data-start="2" data-duration="2" data-transition="fade" style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:64px 96px;background:#060913;">
            <div style="font-size:13px;letter-spacing:0.24em;text-transform:uppercase;color:#38bdf8;font-weight:700;margin-bottom:18px;">Official Cast &amp; Production Units</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:42px;">
              <div>
                <div style="font-size:18px;font-weight:800;color:#fbbf24;margin-bottom:10px;">Principal Cast</div>
                ${castRows || '<div style="color:#64748b;font-size:15px;">Cast unit locked</div>'}
              </div>
              <div>
                <div style="font-size:18px;font-weight:800;color:#fbbf24;margin-bottom:10px;">Crew Units</div>
                ${unitRows || '<div style="color:#64748b;font-size:15px;">Crew unit locked</div>'}
              </div>
            </div>
          </div>

          <div class="clip" data-start="4" data-duration="2" data-transition="fade" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:60px;background:#050711;">
            <div style="font-size:14px;letter-spacing:0.22em;text-transform:uppercase;color:#34d399;font-weight:700;margin-bottom:12px;">TrueArtAvatar Cinema Master · ${escapeXmlText(conclusionData.masterSpecs.aspectRatio)}</div>
            <div style="font-size:36px;font-weight:900;color:#ffffff;margin-bottom:14px;">Release: ${escapeXmlText(project.releaseDate)}</div>
            <div style="font-size:16px;color:#94a3b8;max-width:740px;line-height:1.5;">"${escapeXmlText(conclusionData.directorStatement)}"</div>
          </div>
        </div>
      `;

      const fps = 12;
      const durationSec = 6;
      const totalFrames = fps * durationSec;
      const framesBase64: string[] = [];

      for (let i = 0; i < totalFrames; i++) {
        const tSec = i / fps;
        setCreditsRenderProgress(`Rasterizing frame ${i + 1}/${totalFrames} (t=${tSec.toFixed(2)}s)...`);
        const pngDataUrl = await rasterizeCompositionFrameToPng(
          creditsHtml,
          tSec,
          durationSec,
          1280,
          720,
          project.title
        );
        framesBase64.push(pngDataUrl);
      }

      setCreditsRenderProgress('Compiling MP4 via server-side FFmpeg (libx264)...');
      const safeName = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'cinema-master';
      const res = await fetch('/api/media/render-frames', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          framesBase64,
          fps,
          format: 'mp4',
          crf: 20,
          preset: 'fast',
          filename: `${safeName}-credits-master`,
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        throw new Error(out?.error || 'FFmpeg credits compilation failed.');
      }

      const url = base64ToBlobUrl(out.videoBase64, out.mimeType);
      setCreditsVideoResult({
        url,
        filename: out.filename,
        sizeBytes: out.sizeBytes,
        ffmpegCommand: out.ffmpegCommand,
      });
      setCreditsRenderProgress(null);
    } catch (err: any) {
      setStageError(err?.message || 'Unable to render Stage 09 credits MP4.');
      setCreditsRenderProgress(null);
    } finally {
      setIsRenderingCredits(false);
    }
  };

  // Live Mic Recording Booth (Stage 08 Voiceover)
  const [isRecordingVo, setIsRecordingVo] = useState(false);
  const [recordedVoUrl, setRecordedVoUrl] = useState<string | null>(null);
  const [recordingSec, setRecordingSec] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  // Director Drawer
  const [isDirectorOpen, setIsDirectorOpen] = useState(false);
  const [directorInput, setDirectorInput] = useState('');
  const [isDirectorBusy, setIsDirectorBusy] = useState(false);
  const [directorMessages, setDirectorMessages] = useState<{ role: 'user' | 'director'; text: string }[]>([
    {
      role: 'director',
      text: 'TrueArt AI Film Director online. Ask me to tighten scenes, refine lighting ratios, rework your trailer pacing, or plan release deliverables.',
    },
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      // ignore quota
    }
  }, [project]);

  useEffect(() => {
    if (project.stages.shooting?.lightingKelvin) {
      setKelvinTemp(project.stages.shooting.lightingKelvin);
    }
  }, [project.stages.shooting?.lightingKelvin]);

  useEffect(() => {
    if (project.stages.post?.recommendedLut && LUT_PRESETS[project.stages.post.recommendedLut]) {
      setSelectedLut(project.stages.post.recommendedLut);
    }
  }, [project.stages.post?.recommendedLut]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
    };
  }, []);

  const flashNotice = (label: string) => {
    setCopiedNotice(label);
    setTimeout(() => setCopiedNotice(null), 2200);
  };

  const completedCount = CINEMA_STAGES.filter((s) => Boolean(project.stages[s.id])).length;
  const activeIndex = CINEMA_STAGES.findIndex((s) => s.id === activeStage);

  const buildContextPayload = (proj: CinemaProjectState) => ({
    title: proj.title,
    genre: proj.genre,
    format: proj.format,
    logline: proj.stages.idea?.logline || proj.logline,
    tone: proj.tone,
    targetLanguage: proj.targetLanguage,
    releaseDate: proj.releaseDate,
    targetPlatform: proj.targetPlatform,
    scriptSummary: proj.stages.script
      ? proj.stages.script.scenes.map((s) => `Sc.${s.sceneNumber} ${s.slugline}: ${s.summary}`).join(' | ')
      : 'Not yet drafted',
    castSummary: proj.stages.casting
      ? proj.stages.casting.roles.map((r) => `${r.characterName} (${r.roleType})`).join(', ')
      : 'Not yet locked',
    crewSummary: proj.stages.team
      ? `${proj.stages.team.productionTier}, ${proj.stages.team.estimatedShootDays} shoot days, ${proj.stages.team.departments.reduce((a, d) => a + (d.headcount || 0), 0)} crew`
      : 'Standard film unit',
    conclusionNotes: proj.stages.conclusion?.directorStatement || 'Strong emotional resolution into release campaign',
  });

  const generateStage = async (
    stageId: CinemaStageId,
    projectOverride?: CinemaProjectState
  ): Promise<CinemaProjectState | null> => {
    const targetProject = projectOverride || project;
    setGeneratingStage(stageId);
    setStageError(null);
    try {
      const res = await fetch('/api/cinema/produce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stage: stageId,
          project: buildContextPayload(targetProject),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Failed to generate ${stageId} stage.`);
      }

      const nextProject: CinemaProjectState = {
        ...targetProject,
        title: stageId === 'idea' && data.title ? data.title : targetProject.title,
        logline: stageId === 'idea' && data.logline ? data.logline : targetProject.logline,
        stages: {
          ...targetProject.stages,
          [stageId]: data,
        },
      };
      setProject(nextProject);
      return nextProject;
    } catch (err: any) {
      setStageError(err?.message || 'Unable to generate stage deliverable.');
      return null;
    } finally {
      setGeneratingStage(null);
    }
  };

  const handleAutoBuildAll = async () => {
    if (isAutoBuilding || generatingStage) return;
    setIsAutoBuilding(true);
    setStageError(null);
    let workingProject = project;

    try {
      for (let i = 0; i < CINEMA_STAGES.length; i++) {
        const stageDef = CINEMA_STAGES[i];
        setActiveStage(stageDef.id);
        setAutoBuildProgress(`Building ${stageDef.num}/12 · ${stageDef.label}...`);
        const updated = await generateStage(stageDef.id, workingProject);
        if (!updated) {
          break;
        }
        workingProject = updated;
      }
    } finally {
      setIsAutoBuilding(false);
      setAutoBuildProgress(null);
    }
  };

  const synthesizeSpeech = async (keyId: string, text: string, voiceOverride?: string) => {
    if (!text.trim() || ttsBusyId) return;
    setTtsBusyId(keyId);
    setStageError(null);
    try {
      const res = await fetch('/api/gemini/generate-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceName: voiceOverride || selectedVoice,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.audioBase64) {
        throw new Error(data?.error || 'Speech synthesis returned empty audio.');
      }
      const wavUrl = pcmBase64ToWavBlobUrl(data.audioBase64, 24000);
      setAudioUrls((prev) => ({ ...prev, [keyId]: wavUrl }));
    } catch (err: any) {
      setStageError(err?.message || 'Speech synthesis failed.');
    } finally {
      setTtsBusyId(null);
    }
  };

  const startVoRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
        setRecordedVoUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecordingVo(true);
      setRecordingSec(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordingSec((s) => s + 1);
      }, 1000);
    } catch (err: any) {
      setStageError(err?.message || 'Microphone access was denied or unavailable.');
    }
  };

  const stopVoRecording = () => {
    if (mediaRecorderRef.current && isRecordingVo) {
      mediaRecorderRef.current.stop();
      setIsRecordingVo(false);
      if (recordTimerRef.current) {
        window.clearInterval(recordTimerRef.current);
        recordTimerRef.current = null;
      }
    }
  };

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    flashNotice(label);
  };

  const downloadTextFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportFullProductionBible = () => {
    const s = project.stages;
    const lines: string[] = [
      '============================================================',
      `TRUEARTAVATAR CINEMA STUDIO — PRODUCTION BIBLE`,
      `Title: ${project.title}`,
      `Genre: ${project.genre} | Format: ${project.format}`,
      `Target Release Date: ${project.releaseDate} | Distribution: ${project.targetPlatform}`,
      `Logline: ${project.logline}`,
      '============================================================',
      '',
    ];

    if (s.idea) {
      lines.push('01. IDEA & CONCEPT', `Tagline: ${s.idea.tagline}`, `Theme: ${s.idea.theme}`, `Synopsis: ${s.idea.synopsis}`, `Act I: ${s.idea.actOne}`, `Act II: ${s.idea.actTwo}`, `Act III: ${s.idea.actThree}`, '');
    }
    if (s.script) {
      lines.push('02. SCREENPLAY SCENES', `${s.script.scriptHeader} (~${s.script.estimatedPages} pages)`);
      s.script.scenes.forEach((sc) => {
        lines.push(`\nSCENE ${sc.sceneNumber} — ${sc.slugline}`, `Action: ${sc.action}`, `Camera: ${sc.cameraNote}`);
        sc.dialogue.forEach((d) => lines.push(`  ${d.character}${d.parenthetical ? ` (${d.parenthetical})` : ''}: ${d.line}`));
      });
      lines.push('');
    }
    if (s.casting) {
      lines.push('03. CASTING ROSTER', s.casting.castingDirectorNotes);
      s.casting.roles.forEach((r) => lines.push(`- ${r.characterName} [${r.roleType}, ${r.ageRange}]: ${r.archetype} | Audition: "${r.auditionLine}"`));
      lines.push('');
    }
    if (s.team) {
      lines.push('04. TEAM & CREW UNIT', `Tier: ${s.team.productionTier} | Shoot Days: ${s.team.estimatedShootDays}`);
      s.team.departments.forEach((d) => lines.push(`- ${d.department} (${d.headcount}): ${d.roleTitle} — ${d.leadResponsibility}`));
      lines.push('');
    }
    if (s.shooting) {
      lines.push('05. SHOOTING CALL SHEET', `Call Time: ${s.shooting.callTime} | Rig: ${s.shooting.cameraRig} | Lenses: ${s.shooting.lensPackage}`);
      s.shooting.schedule.forEach((sh) => lines.push(`- ${sh.shootDay} ${sh.sceneRef} (${sh.location}): ${sh.shotType}, ${sh.lensMm}, ${sh.cameraMove}`));
      lines.push('');
    }
    if (s.post) {
      lines.push('06. POST-PRODUCTION & EDITING', `Rough Cut: ${s.post.roughCutRuntime} | LUT: ${s.post.recommendedLut} | VFX Shots: ${s.post.vfxShotsCount}`, s.post.pacingNotes);
      s.post.timelineClips.forEach((c) => lines.push(`- #${c.assemblyOrder} ${c.sceneRef} (${c.durationSec}s): ${c.cutAction} [${c.transition}]`));
      lines.push('');
    }
    if (s.dubbing) {
      lines.push(`07. DUBBING (${s.dubbing.sourceLanguage} -> ${s.dubbing.targetLanguage})`, s.dubbing.localizationNotes);
      s.dubbing.cues.forEach((c) => lines.push(`- [${c.timing}] ${c.character}: "${c.originalLine}" -> "${c.dubbedLine}"`));
      lines.push('');
    }
    if (s.voiceover) {
      lines.push('08. VOICEOVER NARRATION', `Style: ${s.voiceover.voStyle} | Voice: ${s.voiceover.recommendedVoice} | ${s.voiceover.tempoWpm} WPM`);
      s.voiceover.scriptBlocks.forEach((b) => lines.push(`- [${b.timing}] ${b.cueLabel}: ${b.narrationText}`));
      lines.push('');
    }
    if (s.conclusion) {
      lines.push('09. CONCLUSION & FINAL MASTER', `Status: ${s.conclusion.pictureLockStatus}`, `Director Statement: ${s.conclusion.directorStatement}`, `Specs: ${s.conclusion.masterSpecs.videoCodec} | ${s.conclusion.masterSpecs.audioLoudnessLufs}`, '');
    }
    if (s.teaser) {
      lines.push('10. TEASER CUT (30s)', `Hook: ${s.teaser.hookQuestion} | Drop: ${s.teaser.musicDropTime}`, `VO: ${s.teaser.voiceoverLine}`);
      s.teaser.shots.forEach((sh) => lines.push(`- [${sh.timecode}] ${sh.shotDescription} | Super: ${sh.superText}`));
      lines.push('');
    }
    if (s.trailer) {
      lines.push('11. THEATRICAL TRAILER (120s)', `Tagline: ${s.trailer.tagline}`, `VO Script: ${s.trailer.voiceoverScript}`);
      s.trailer.beatSheet.forEach((b) => lines.push(`- ${b.actLabel} (${b.timeRange}): ${b.visualCut} | SFX: ${b.sfxMusicCue}`));
      lines.push('');
    }
    if (s.promotion) {
      lines.push('12. PROMOTION CAMPAIGN & RELEASE DATE', `Release Date: ${s.promotion.releaseDate} (${s.promotion.distributionModel})`, `Headline: ${s.promotion.pressReleaseHeadline}`, s.promotion.pressReleaseBody);
      s.promotion.milestones.forEach((m) => lines.push(`- ${m.countdownLabel} (${m.milestoneDate}) [${m.channel}]: ${m.campaignAction}`));
    }

    const safeSlug = (project.title || 'cinema-project').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadTextFile(`${safeSlug}-production-bible.txt`, lines.join('\n'));
    flashNotice('Production Bible downloaded');
  };

  const handleDirectorChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directorInput.trim() || isDirectorBusy) return;
    const promptText = directorInput.trim();
    setDirectorInput('');
    setDirectorMessages((prev) => [...prev, { role: 'user', text: promptText }]);
    setIsDirectorBusy(true);

    try {
      const stageMeta = CINEMA_STAGES[activeIndex];
      const contextPrompt = `You are the TrueArt AI Film Director guiding a filmmaker through Stage ${stageMeta.num} (${stageMeta.label}) of their film "${project.title}" (${project.genre}, ${project.format}, target release ${project.releaseDate}). Logline: ${project.logline}. User question: ${promptText}. Provide crisp, actionable film-school and production advice with zero third-party tool branding.`;
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: contextPrompt,
          model: 'gemini-3.1-flash-lite',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Director chat error');
      setDirectorMessages((prev) => [...prev, { role: 'director', text: data.text || 'Ready for the next production beat.' }]);
    } catch (err: any) {
      setDirectorMessages((prev) => [
        ...prev,
        { role: 'director', text: `Error reaching AI Director: ${err?.message || 'Service unavailable.'}` },
      ]);
    } finally {
      setIsDirectorBusy(false);
    }
  };

  // Days until release calculation
  const getDaysUntilRelease = () => {
    const target = new Date(`${project.releaseDate}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const daysRemaining = getDaysUntilRelease();

  // Render active stage panel
  const renderStageBody = () => {
    const isBusy = generatingStage === activeStage;
    const currentStageMeta = CINEMA_STAGES[activeIndex];

    const EmptyStageBanner = ({ subtitle }: { subtitle: string }) => (
      <div className="bg-[#0b101e] border border-white/10 rounded-xl p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
          {currentStageMeta.icon}
        </div>
        <div className="max-w-lg mx-auto space-y-1.5">
          <h3 className="text-base font-bold text-white">
            Stage {currentStageMeta.num}: {currentStageMeta.label}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">{subtitle}</p>
        </div>
        <button
          onClick={() => generateStage(activeStage)}
          disabled={isBusy || isAutoBuilding}
          className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg inline-flex items-center gap-2 transition"
        >
          {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{isBusy ? 'Generating Stage...' : `Generate ${currentStageMeta.label}`}</span>
        </button>
      </div>
    );

    // 01. IDEA & CONCEPT
    if (activeStage === 'idea') {
      const data = project.stages.idea;
      return (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-white">Stage 01 · Idea & Concept Greenlight</h2>
                <p className="text-xs text-slate-400">Define your premise, tone, format, and generate a three-act narrative blueprint.</p>
              </div>
              <button
                onClick={() => generateStage('idea')}
                disabled={isBusy || isAutoBuilding}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg inline-flex items-center gap-2 transition"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{data ? 'Regenerate Concept' : 'Generate Concept'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Film Title</label>
                <input
                  value={project.title}
                  onChange={(e) => setProject((p) => ({ ...p, title: e.target.value }))}
                  className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-rose-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Genre</label>
                <input
                  value={project.genre}
                  onChange={(e) => setProject((p) => ({ ...p, genre: e.target.value }))}
                  className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-rose-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Format</label>
                <select
                  value={project.format}
                  onChange={(e) => setProject((p) => ({ ...p, format: e.target.value }))}
                  className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-rose-500 outline-none"
                >
                  <option value="Feature Film">Feature Film</option>
                  <option value="Short Film">Short Film</option>
                  <option value="Limited Series Pilot">Limited Series Pilot</option>
                  <option value="Documentary Feature">Documentary Feature</option>
                  <option value="Commercial Brand Film">Commercial Brand Film</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Core Story Idea / Logline</label>
              <textarea
                rows={2}
                value={project.logline}
                onChange={(e) => setProject((p) => ({ ...p, logline: e.target.value }))}
                className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-rose-500 outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Visual Tone & Aesthetic Direction</label>
              <input
                value={project.tone}
                onChange={(e) => setProject((p) => ({ ...p, tone: e.target.value }))}
                className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-rose-500 outline-none"
              />
            </div>
          </div>

          {data ? (
            <div className="bg-[#0b101e] border border-white/10 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-rose-400">Greenlight Concept Package</span>
                  <h3 className="text-xl font-black text-white mt-0.5">{data.title}</h3>
                  <p className="text-xs italic text-amber-300 mt-1">"{data.tagline}"</p>
                </div>
                <div className="flex items-center gap-4 text-right tabular-nums">
                  <div>
                    <span className="block text-[10px] text-slate-400 uppercase">Runtime</span>
                    <span className="text-sm font-bold text-white">{data.runtimeMinutes} min</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 uppercase">Target Audience</span>
                    <span className="text-xs font-semibold text-slate-200">{data.targetAudience}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#060913] border border-white/5 rounded-lg p-3.5 space-y-1">
                  <span className="text-[11px] font-bold text-slate-300">Synopsis</span>
                  <p className="text-slate-400 leading-relaxed">{data.synopsis}</p>
                </div>
                <div className="bg-[#060913] border border-white/5 rounded-lg p-3.5 space-y-2">
                  <span className="text-[11px] font-bold text-slate-300">Central Theme</span>
                  <p className="text-slate-400 leading-relaxed">{data.theme}</p>
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {data.toneKeywords.map((kw, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[11px] text-slate-300">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {[
                  { label: 'Act I · Setup', text: data.actOne },
                  { label: 'Act II · Escalation', text: data.actTwo },
                  { label: 'Act III · Resolution', text: data.actThree },
                ].map((act) => (
                  <div key={act.label} className="bg-[#060913] border border-white/5 rounded-lg p-3.5 space-y-1">
                    <span className="text-[11px] font-mono font-bold text-rose-400">{act.label}</span>
                    <p className="text-slate-300 leading-relaxed">{act.text}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyStageBanner subtitle="Synthesize a complete three-act treatment, logline refinement, audience profile, and runtime target directly from your film brief." />
          )}
        </div>
      );
    }

    // 02. SCRIPT & SCREENPLAY
    if (activeStage === 'script') {
      const data = project.stages.script;
      const updateSceneAction = (idx: number, action: string) => {
        if (!data) return;
        const scenes = data.scenes.map((s, i) => (i === idx ? { ...s, action } : s));
        setProject((p) => ({ ...p, stages: { ...p.stages, script: { ...data, scenes } } }));
      };

      const exportScript = () => {
        if (!data) return;
        const out = [
          data.scriptHeader,
          `TITLE: ${project.title.toUpperCase()}`,
          `ESTIMATED PAGES: ${data.estimatedPages}`,
          '',
          ...data.scenes.flatMap((sc) => [
            `${sc.sceneNumber}. ${sc.slugline}`,
            '',
            sc.action,
            '',
            ...sc.dialogue.flatMap((d) => [
              `          ${d.character.toUpperCase()}`,
              d.parenthetical ? `       (${d.parenthetical})` : '',
              `    ${d.line}`,
              '',
            ]),
            `[CAMERA NOTE: ${sc.cameraNote}]`,
            '------------------------------------------------------------',
          ]),
        ].join('\n');
        downloadTextFile(`${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-screenplay.txt`, out);
      };

      return !data ? (
        <EmptyStageBanner subtitle="Draft 5 key screenplay scenes with standard INT./EXT. sluglines, camera direction notes, and editable character dialogue." />
      ) : (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">{data.scriptHeader}</h2>
              <p className="text-xs text-slate-400 tabular-nums">{data.scenes.length} Key Scenes · Est. {data.estimatedPages} Script Pages</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={exportScript}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 rounded-lg inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Screenplay (.txt)</span>
              </button>
              <button
                onClick={() => generateStage('script')}
                disabled={isBusy || isAutoBuilding}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Redraft Scenes</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {data.scenes.map((sc, idx) => (
              <div key={sc.sceneNumber} className="bg-[#0b101e] border border-white/10 rounded-xl p-5 font-mono text-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <span className="font-bold text-amber-300">
                    SCENE {String(sc.sceneNumber).padStart(2, '0')} · {sc.slugline}
                  </span>
                  <span className="text-[11px] text-slate-400 font-sans">
                    {sc.location} · {sc.timeOfDay}
                  </span>
                </div>
                <p className="text-slate-400 font-sans text-xs">{sc.summary}</p>
                <div>
                  <label className="block text-[10px] font-sans uppercase tracking-wider text-slate-500 mb-1">Action Lines (Editable)</label>
                  <textarea
                    rows={2}
                    value={sc.action}
                    onChange={(e) => updateSceneAction(idx, e.target.value)}
                    className="w-full bg-[#060913] border border-white/10 rounded-lg p-2.5 text-xs text-slate-100 outline-none focus:border-rose-500"
                  />
                </div>
                <div className="space-y-2 max-w-2xl mx-auto py-1">
                  {sc.dialogue.map((d, dIdx) => (
                    <div key={dIdx} className="text-center space-y-0.5">
                      <div className="font-bold text-white tracking-wide">{d.character.toUpperCase()}</div>
                      {d.parenthetical && <div className="text-[11px] text-slate-400">({d.parenthetical})</div>}
                      <div className="text-slate-200 font-sans">{d.line}</div>
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded-lg px-3 py-1.5 font-sans">
                  Camera Direction: {sc.cameraNote}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 03. CASTING
    if (activeStage === 'casting') {
      const data = project.stages.casting;
      return !data ? (
        <EmptyStageBanner subtitle="Break down principal and supporting character specs, wardrobe looks, audition lines, and synthesize audible voice reads." />
      ) : (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 03 · Casting Roster & Audition Reads</h2>
              <p className="text-xs text-slate-400">{data.castingDirectorNotes}</p>
            </div>
            <button
              onClick={() => generateStage('casting')}
              disabled={isBusy || isAutoBuilding}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
            >
              {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Regenerate Breakdown</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.roles.map((role, idx) => {
              const status = project.castStatus[idx] || 'Shortlisted';
              const audioKey = `cast-${idx}`;
              return (
                <div key={idx} className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white">{role.characterName}</h3>
                      <p className="text-[11px] text-slate-400">
                        {role.roleType} · Age {role.ageRange} · {role.archetype}
                      </p>
                    </div>
                    <select
                      value={status}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          castStatus: { ...p.castStatus, [idx]: e.target.value as any },
                        }))
                      }
                      className="bg-[#060913] border border-white/10 rounded px-2 py-1 text-[11px] font-semibold text-emerald-300 outline-none"
                    >
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Callback">Callback</option>
                      <option value="Locked">Locked Cast</option>
                    </select>
                  </div>

                  <div className="text-xs space-y-1 text-slate-300">
                    <div><span className="text-slate-500">Vocal Style:</span> {role.vocalStyle}</div>
                    <div><span className="text-slate-500">Wardrobe Look:</span> {role.wardrobeLook}</div>
                  </div>

                  <div className="bg-[#060913] border border-white/5 rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Audition Side</span>
                      <button
                        onClick={() =>
                          synthesizeSpeech(
                            audioKey,
                            role.auditionLine,
                            VOICE_PERSONAS[idx % VOICE_PERSONAS.length]
                          )
                        }
                        disabled={ttsBusyId === audioKey}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold rounded inline-flex items-center gap-1"
                      >
                        {ttsBusyId === audioKey ? <Loader2 className="w-3 h-3 animate-spin" /> : <Volume2 className="w-3 h-3" />}
                        <span>Hear Audition</span>
                      </button>
                    </div>
                    <p className="text-xs italic text-slate-200">"{role.auditionLine}"</p>
                    {audioUrls[audioKey] && (
                      <audio controls src={audioUrls[audioKey]} className="w-full h-8 mt-1" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // 04. TEAM BUILD UP
    if (activeStage === 'team') {
      const data = project.stages.team;
      const totalCrew = data ? data.departments.reduce((acc, d) => acc + (d.headcount || 0), 0) : 0;
      return !data ? (
        <EmptyStageBanner subtitle="Assemble your 8 core film departments, headcounts, lead roles, and gear allocation before stepping onto set." />
      ) : (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 04 · Crew & Department Build Up</h2>
              <p className="text-xs text-slate-400 tabular-nums">
                {data.productionTier} · Est. {data.estimatedShootDays} Shoot Days · {totalCrew} Total Unit Members
              </p>
            </div>
            <button
              onClick={() => generateStage('team')}
              disabled={isBusy || isAutoBuilding}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
            >
              {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Rebalance Unit</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.departments.map((dept, idx) => {
              const isLocked = Boolean(project.lockedDepartments[idx]);
              return (
                <div key={idx} className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono text-rose-400">{dept.phase}</span>
                      <h3 className="text-sm font-bold text-white">{dept.department}</h3>
                      <p className="text-xs text-slate-300 font-medium">{dept.roleTitle}</p>
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="text-xs font-bold text-white block">{dept.headcount} crew</span>
                      <button
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            lockedDepartments: { ...p.lockedDepartments, [idx]: !isLocked },
                          }))
                        }
                        className={`mt-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          isLocked
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {isLocked ? 'Hired' : 'Mark Hired'}
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">{dept.leadResponsibility}</p>
                  <div className="text-[11px] text-slate-300 bg-[#060913] border border-white/5 rounded px-2.5 py-1.5">
                    Gear Focus: {dept.equipmentFocus}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // 05. SHOOTING (with Interactive Lighting & Camera Plotter SVG + Call Sheet)
    if (activeStage === 'shooting') {
      const data = project.stages.shooting;
      const rad = (keyLightAngle * Math.PI) / 180;
      const keyX = 160 + Math.cos(rad) * 85;
      const keyY = 120 + Math.sin(rad) * 85;
      const fillX = 160 - Math.cos(rad) * 75;
      const fillY = 120 + Math.sin(rad) * 45;
      const kelvinColor =
        kelvinTemp < 3600 ? '#f59e0b' : kelvinTemp < 5000 ? '#fde68a' : '#7dd3fc';

      const copyCallSheet = () => {
        if (!data) return;
        const lines = [
          `CALL SHEET — ${project.title}`,
          `Call Time: ${data.callTime} | Rig: ${data.cameraRig} | Lenses: ${data.lensPackage}`,
          `Base Camp: ${data.baseCampNote}`,
          ...data.schedule.map(
            (s) => `${s.shootDay} | ${s.sceneRef} | ${s.location} | ${s.shotType} (${s.lensMm}) | ${s.cameraMove} | Props: ${s.propChecklist}`
          ),
        ].join('\n');
        copyText(lines, 'Call sheet copied');
      };

      return !data ? (
        <EmptyStageBanner subtitle="Build the on-set Call Sheet, lens/camera rig specs, 3-point lighting schematic, and shoot day shot schedule." />
      ) : (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 05 · Principal Photography & Camera/Lighting Plot</h2>
              <p className="text-xs text-slate-400">
                Call Time <span className="text-white font-semibold tabular-nums">{data.callTime}</span> · {data.cameraRig} · {data.lensPackage}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={copyCallSheet}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 rounded-lg inline-flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Call Sheet</span>
              </button>
              <button
                onClick={() => generateStage('shooting')}
                disabled={isBusy || isAutoBuilding}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Rebuild Schedule</span>
              </button>
            </div>
          </div>

          {/* Interactive Camera & 3-Point Lighting Plotter */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2 bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Interactive On-Set Plotter</span>
                </span>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {focalLength}mm · {kelvinTemp}K
                </span>
              </div>

              <svg viewBox="0 0 320 220" className="w-full h-48 bg-[#060913] border border-white/10 rounded-lg">
                {/* Grid */}
                <line x1="160" y1="10" x2="160" y2="210" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                <line x1="10" y1="120" x2="310" y2="120" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                {/* Camera FOV cone */}
                <polygon
                  points={`160,192 ${160 - Math.max(18, 120 - focalLength * 0.7)},105 ${160 + Math.max(18, 120 - focalLength * 0.7)},105`}
                  fill="rgba(99,102,241,0.14)"
                />
                {/* Rim Light */}
                <circle cx="160" cy="36" r="9" fill="#38bdf8" />
                <text x="160" y="21" textAnchor="middle" fill="#7dd3fc" fontSize="9">RIM</text>
                {/* Key Light */}
                <line x1={keyX} y1={keyY} x2="160" y2="120" stroke={kelvinColor} strokeOpacity="0.45" strokeWidth="2" />
                <circle cx={keyX} cy={keyY} r="10" fill={kelvinColor} />
                <text x={keyX} y={keyY - 13} textAnchor="middle" fill={kelvinColor} fontSize="9">KEY</text>
                {/* Fill Light */}
                <line x1={fillX} y1={fillY} x2="160" y2="120" stroke="#94a3b8" strokeOpacity="0.35" strokeDasharray="3 2" />
                <circle cx={fillX} cy={fillY} r="8" fill="#64748b" />
                <text x={fillX} y={fillY - 12} textAnchor="middle" fill="#94a3b8" fontSize="9">FILL</text>
                {/* Subject */}
                <circle cx="160" cy="120" r="14" fill="#1e293b" stroke="#f43f5e" strokeWidth="2" />
                <text x="160" y="123" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">TALENT</text>
                {/* Camera */}
                <rect x="148" y="186" width="24" height="16" rx="3" fill="#6366f1" />
                <text x="160" y="213" textAnchor="middle" fill="#a5b4fc" fontSize="9">CAM ({focalLength}mm)</text>
              </svg>

              <div className="space-y-2 text-[11px]">
                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Key Light Angle</span>
                    <span className="tabular-nums text-white">{keyLightAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min={-75}
                    max={85}
                    value={keyLightAngle}
                    onChange={(e) => setKeyLightAngle(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-slate-400">
                    <span>Color Temp (Kelvin)</span>
                    <span className="tabular-nums text-white">{kelvinTemp}K</span>
                  </div>
                  <input
                    type="range"
                    min={2700}
                    max={6500}
                    step={100}
                    value={kelvinTemp}
                    onChange={(e) => setKelvinTemp(Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </div>
                <div className="flex items-center justify-between gap-1 pt-1">
                  {[24, 35, 50, 85, 135].map((mm) => (
                    <button
                      key={mm}
                      onClick={() => setFocalLength(mm)}
                      className={`flex-1 py-1 rounded text-[11px] font-mono border ${
                        focalLength === mm
                          ? 'bg-indigo-600 border-indigo-400 text-white'
                          : 'bg-[#060913] border-white/10 text-slate-400'
                      }`}
                    >
                      {mm}mm
                    </button>
                  ))}
                </div>
              </div>
              <div className="text-[11px] text-slate-400 bg-[#060913] border border-white/5 rounded-lg p-2.5 space-y-1">
                <div>AI Spec: {data.lightingSetup.keyAngle} · Ratio {data.lightingSetup.fillRatio}</div>
                <div>Rim Color: {data.lightingSetup.rimColor} · {data.baseCampNote}</div>
              </div>
            </div>

            {/* Shot Schedule Table */}
            <div className="lg:col-span-3 bg-[#0b101e] border border-white/10 rounded-xl p-4 overflow-x-auto">
              <h3 className="text-xs font-bold text-white mb-3">Shooting Schedule & Shot List</h3>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] text-slate-400">
                    <th className="py-2 pr-3">Day</th>
                    <th className="py-2 pr-3">Scene</th>
                    <th className="py-2 pr-3">Shot / Lens</th>
                    <th className="py-2 pr-3">Camera & Lighting</th>
                    <th className="py-2">Props</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.schedule.map((sh, i) => (
                    <tr key={i} className="align-top">
                      <td className="py-2.5 pr-3 font-mono text-rose-400 whitespace-nowrap">{sh.shootDay}</td>
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-white">{sh.sceneRef}</div>
                        <div className="text-[11px] text-slate-400">{sh.location}</div>
                      </td>
                      <td className="py-2.5 pr-3 tabular-nums">
                        <div className="text-slate-200">{sh.shotType}</div>
                        <div className="text-[11px] text-indigo-300">{sh.lensMm}</div>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300">
                        <div>{sh.cameraMove}</div>
                        <div className="text-[11px] text-slate-400">{sh.lightingNote}</div>
                      </td>
                      <td className="py-2.5 text-[11px] text-slate-400">{sh.propChecklist}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );
    }

    // 06. POST-PRODUCTION & EDITING
    if (activeStage === 'post') {
      const data = project.stages.post;
      const activeLut = LUT_PRESETS[selectedLut] || LUT_PRESETS['Teal & Orange'];

      return !data ? (
        <EmptyStageBanner subtitle="Assemble your rough-cut edit decision list (EDL), test live film LUT color grades, and track VFX shots." />
      ) : (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 06 · Post-Production, Editorial & LUT Grading</h2>
              <p className="text-xs text-slate-400 tabular-nums">
                Rough Cut {data.roughCutRuntime} · Recommended LUT: {data.recommendedLut} · {data.vfxShotsCount} VFX Shots
              </p>
            </div>
            <button
              onClick={() => generateStage('post')}
              disabled={isBusy || isAutoBuilding}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
            >
              {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Rebuild Timeline</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Live Color Grade Monitor */}
            <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-3">
              <span className="text-xs font-bold text-white block">Color Grade Monitor ({activeLut.label})</span>
              <div className="relative aspect-video rounded-lg overflow-hidden border border-white/10 bg-slate-950">
                <div
                  className="w-full h-full flex flex-col justify-between p-4"
                  style={{
                    filter: activeLut.filter,
                    background:
                      'radial-gradient(circle at 30% 35%, #f97316 0%, #0f172a 55%, #020617 100%)',
                  }}
                >
                  <div className="flex justify-between text-[10px] font-mono text-white/80">
                    <span>REC709 · 24.00 FPS</span>
                    <span>{activeLut.label.toUpperCase()}</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">{project.title}</div>
                    <div className="text-[11px] text-amber-200/90">{project.tone}</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {Object.keys(LUT_PRESETS).map((lutKey) => (
                  <button
                    key={lutKey}
                    onClick={() => setSelectedLut(lutKey)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border text-left transition ${
                      selectedLut === lutKey
                        ? 'bg-rose-600/20 border-rose-500 text-white'
                        : 'bg-[#060913] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lutKey}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">{activeLut.note}</p>
              <div className="text-[11px] text-slate-300 bg-[#060913] border border-white/5 rounded-lg p-2.5 space-y-1">
                <div><span className="text-slate-500">Pacing:</span> {data.pacingNotes}</div>
                <div><span className="text-slate-500">Sound:</span> {data.soundDesignNotes}</div>
              </div>
            </div>

            {/* EDL Assembly Clips */}
            <div className="lg:col-span-2 bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-white">Timeline Edit Decision List (EDL)</h3>
              <div className="space-y-2">
                {data.timelineClips.map((clip, idx) => {
                  const st = project.clipStatuses[idx] || 'Rough';
                  return (
                    <div key={idx} className="bg-[#060913] border border-white/10 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-rose-400 font-bold">#{clip.assemblyOrder}</span>
                          <span className="font-bold text-white">{clip.sceneRef}</span>
                          <span className="text-[11px] font-mono text-slate-400 tabular-nums">{clip.durationSec}s · {clip.transition}</span>
                        </div>
                        <p className="text-slate-300">{clip.cutAction}</p>
                        <div className="text-[11px] text-slate-400">
                          Color: {clip.colorNote} · VFX: {clip.vfxTask}
                        </div>
                      </div>
                      <select
                        value={st}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            clipStatuses: { ...p.clipStatuses, [idx]: e.target.value as any },
                          }))
                        }
                        className="bg-[#0b101e] border border-white/10 rounded px-2.5 py-1 text-[11px] text-slate-200 outline-none"
                      >
                        <option value="Rough">Rough Cut</option>
                        <option value="Graded">Graded</option>
                        <option value="Locked">Locked</option>
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 07. DUBBING
    if (activeStage === 'dubbing') {
      const data = project.stages.dubbing;
      return (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 07 · Multilingual Dubbing & Lip-Sync Localization</h2>
              <p className="text-xs text-slate-400">Translate key dialogue lines preserving syllable pacing and synthesize neural WAV dub cues.</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={project.targetLanguage}
                onChange={(e) => setProject((p) => ({ ...p, targetLanguage: e.target.value }))}
                className="bg-[#060913] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
              >
                {DUB_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
              <button
                onClick={() => generateStage('dubbing')}
                disabled={isBusy || isAutoBuilding}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{data ? `Re-Dub (${project.targetLanguage})` : `Generate ${project.targetLanguage} Dub`}</span>
              </button>
            </div>
          </div>

          {!data ? (
            <EmptyStageBanner subtitle={`Translate and syllable-align dialogue cues into ${project.targetLanguage} with instant WAV audio synthesis per cue.`} />
          ) : (
            <div className="space-y-3">
              <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 font-semibold block">Localization Notes ({data.sourceLanguage} → {data.targetLanguage})</span>
                  <p className="text-slate-300 mt-1">{data.localizationNotes}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">Lip-Sync Guidance</span>
                  <p className="text-slate-300 mt-1">{data.lipSyncGuide}</p>
                </div>
              </div>

              {data.cues.map((cue, idx) => {
                const audioKey = `dub-${idx}`;
                return (
                  <div key={cue.cueId} className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-rose-400 font-bold">{cue.cueId}</span>
                        <span className="font-bold text-white">{cue.character}</span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">{cue.timing}</span>
                        <span className="text-[11px] text-amber-300">[{cue.emotionTag}]</span>
                      </div>
                      <button
                        onClick={() => synthesizeSpeech(audioKey, cue.dubbedLine)}
                        disabled={ttsBusyId === audioKey}
                        className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold rounded inline-flex items-center gap-1.5"
                      >
                        {ttsBusyId === audioKey ? <Loader2 className="w-3 h-3 animate-spin" /> : <Volume2 className="w-3 h-3" />}
                        <span>Synthesize Dub WAV</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                        <span className="text-[10px] uppercase text-slate-500 block">Original ({data.sourceLanguage})</span>
                        <p className="text-slate-300 mt-0.5">{cue.originalLine}</p>
                      </div>
                      <div className="bg-[#060913] border border-indigo-500/20 rounded-lg p-2.5">
                        <span className="text-[10px] uppercase text-indigo-400 block">Dubbed ({data.targetLanguage})</span>
                        <p className="text-white mt-0.5 font-medium">{cue.dubbedLine}</p>
                      </div>
                    </div>
                    {audioUrls[audioKey] && (
                      <div className="flex items-center gap-2 pt-1">
                        <audio controls src={audioUrls[audioKey]} className="flex-1 h-8" />
                        <a
                          href={audioUrls[audioKey]}
                          download={`${cue.cueId}-${data.targetLanguage}.wav`}
                          className="px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-[11px] text-slate-200 inline-flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          <span>WAV</span>
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // 08. VOICEOVER
    if (activeStage === 'voiceover') {
      const data = project.stages.voiceover;
      const fullVoText = data ? data.scriptBlocks.map((b) => b.narrationText).join(' ') : '';

      return (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 08 · Voiceover & Narration Booth</h2>
              <p className="text-xs text-slate-400">Generate narration blocks, synthesize studio WAV voiceovers, or record your own live microphone take.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="bg-[#060913] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
              >
                {VOICE_PERSONAS.map((v) => (
                  <option key={v} value={v}>Voice: {v}</option>
                ))}
              </select>
              <button
                onClick={() => generateStage('voiceover')}
                disabled={isBusy || isAutoBuilding}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{data ? 'Regenerate VO Script' : 'Generate VO Script'}</span>
              </button>
            </div>
          </div>

          {/* Live Microphone Recording Booth */}
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-rose-400" />
                <span>Live Director Mic Narration Booth</span>
              </span>
              <p className="text-[11px] text-slate-400 tabular-nums">
                {isRecordingVo ? `Recording live narration... ${recordingSec}s` : 'Record your own voiceover pass directly in the browser.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!isRecordingVo ? (
                <button
                  onClick={startVoRecording}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Record Mic VO</span>
                </button>
              ) : (
                <button
                  onClick={stopVoRecording}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop ({recordingSec}s)</span>
                </button>
              )}
              {recordedVoUrl && (
                <>
                  <audio controls src={recordedVoUrl} className="h-8" />
                  <a
                    href={recordedVoUrl}
                    download={`${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-mic-vo.webm`}
                    className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs text-slate-200 inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </>
              )}
            </div>
          </div>

          {!data ? (
            <EmptyStageBanner subtitle="Write timed voiceover narration blocks with vocal direction cues and one-click TrueArtAvatar Neural Audio synthesis." />
          ) : (
            <div className="space-y-3">
              <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="font-bold text-white">Style: {data.voStyle} · {data.tempoWpm} WPM</div>
                  <div className="text-slate-400">Recommended Voice: {data.recommendedVoice} · Music Bed: {data.musicBedCue}</div>
                </div>
                <button
                  onClick={() => synthesizeSpeech('vo-full', fullVoText)}
                  disabled={ttsBusyId === 'vo-full'}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
                >
                  {ttsBusyId === 'vo-full' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>Synthesize Full VO Master WAV</span>
                </button>
              </div>

              {audioUrls['vo-full'] && (
                <div className="bg-[#0b101e] border border-indigo-500/30 rounded-xl p-3 flex items-center gap-3">
                  <audio controls src={audioUrls['vo-full']} className="flex-1 h-9" />
                  <a
                    href={audioUrls['vo-full']}
                    download={`${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-voiceover-master.wav`}
                    className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download WAV</span>
                  </a>
                </div>
              )}

              {data.scriptBlocks.map((blk, idx) => {
                const audioKey = `vo-${idx}`;
                return (
                  <div key={idx} className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-rose-400 font-bold mr-2">{blk.timing}</span>
                        <span className="font-bold text-white">{blk.cueLabel}</span>
                        <span className="text-slate-400 ml-2">({blk.directionCue})</span>
                      </div>
                      <button
                        onClick={() => synthesizeSpeech(audioKey, blk.narrationText)}
                        disabled={ttsBusyId === audioKey}
                        className="px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 rounded inline-flex items-center gap-1"
                      >
                        {ttsBusyId === audioKey ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                        <span>Play Block</span>
                      </button>
                    </div>
                    <p className="text-slate-200 leading-relaxed">{blk.narrationText}</p>
                    {audioUrls[audioKey] && <audio controls src={audioUrls[audioKey]} className="w-full h-8" />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // 09. CONCLUSION & FINAL MASTER
    if (activeStage === 'conclusion') {
      const data = project.stages.conclusion;
      const qaItems = [
        { id: 'editLock', label: 'Picture Lock Final Cut Verified (No Missing Frames)' },
        { id: 'colorGrade', label: 'Final Color Grade & LUT Pass Delivered (Rec.709 / HDR)' },
        { id: 'loudnessMix', label: 'Master Audio Loudness Compliance (-14 / -24 LUFS)' },
        { id: 'dubSync', label: `Multilingual Dubbing & Subtitles Synced (${project.targetLanguage})` },
        { id: 'compliance', label: 'Music Licensing, Credits & Legal Clearance Approved' },
      ];

      return !data ? (
        <EmptyStageBanner subtitle="Complete Picture Lock sign-off, Director's Statement, automated Cast + Crew End Credits roll, and Master DCP/Streaming Specs." />
      ) : (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 09 · Conclusion, Picture Lock & Final Master</h2>
              <p className="text-xs text-emerald-300 font-medium">{data.pictureLockStatus}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleRenderCreditsVideo}
                disabled={isRenderingCredits || isBusy || isAutoBuilding}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
              >
                {isRenderingCredits ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Film className="w-3.5 h-3.5" />}
                <span>{isRenderingCredits ? 'Encoding MP4...' : 'Render Title & Credits MP4 (FFmpeg)'}</span>
              </button>
              <button
                onClick={exportFullProductionBible}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 rounded-lg inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Full Production Bible</span>
              </button>
              <button
                onClick={() => generateStage('conclusion')}
                disabled={isBusy || isAutoBuilding}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Refresh Conclusion</span>
              </button>
            </div>
          </div>

          {creditsRenderProgress && (
            <div className="bg-[#0b101e] border border-indigo-500/30 rounded-xl px-4 py-3 text-xs text-indigo-200 flex items-center gap-2 font-mono">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400 shrink-0" />
              <span>{creditsRenderProgress}</span>
            </div>
          )}

          {creditsVideoResult && (
            <div className="bg-[#0b101e] border border-emerald-500/30 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-white">FFmpeg Credits &amp; Title Master Ready</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {(creditsVideoResult.sizeBytes / 1024).toFixed(1)} KB
                  </span>
                </div>
                <a
                  href={creditsVideoResult.url}
                  download={creditsVideoResult.filename}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download {creditsVideoResult.filename}</span>
                </a>
              </div>
              <video controls src={creditsVideoResult.url} className="w-full max-h-72 rounded-lg bg-black border border-white/10" />
              <div className="text-[11px] font-mono text-slate-400 bg-[#060913] border border-white/5 rounded px-3 py-2 break-all">
                {creditsVideoResult.ffmpegCommand}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-white">Director Statement & Final Closing Beat</h3>
              <p className="text-slate-300 leading-relaxed">{data.directorStatement}</p>
              <div className="bg-[#060913] border border-white/5 rounded-lg p-3">
                <span className="text-[10px] uppercase text-slate-500 block">Final Closing Beat</span>
                <p className="text-slate-200 mt-1">{data.finalClosingBeat}</p>
              </div>
              <div className="bg-[#060913] border border-white/5 rounded-lg p-3">
                <span className="text-[10px] uppercase text-slate-500 block">Compliance & Clearance</span>
                <p className="text-slate-300 mt-1">{data.censorComplianceNote}</p>
              </div>
            </div>

            <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-white">Picture Lock QA Sign-Off</h3>
              <div className="space-y-2">
                {qaItems.map((item) => {
                  const checked = Boolean(project.qaChecks[item.id]);
                  return (
                    <label
                      key={item.id}
                      className="flex items-center gap-2.5 bg-[#060913] border border-white/5 rounded-lg px-3 py-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            qaChecks: { ...p.qaChecks, [item.id]: e.target.checked },
                          }))
                        }
                        className="accent-emerald-500"
                      />
                      <span className={checked ? 'text-white' : 'text-slate-400'}>{item.label}</span>
                    </label>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                  <span className="text-[10px] text-slate-500 block">Video Codec</span>
                  <span className="text-slate-200 font-mono">{data.masterSpecs.videoCodec}</span>
                </div>
                <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                  <span className="text-[10px] text-slate-500 block">Audio Loudness</span>
                  <span className="text-slate-200 font-mono">{data.masterSpecs.audioLoudnessLufs}</span>
                </div>
                <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                  <span className="text-[10px] text-slate-500 block">Aspect Ratio</span>
                  <span className="text-slate-200 font-mono">{data.masterSpecs.aspectRatio}</span>
                </div>
                <div className="bg-[#060913] border border-white/5 rounded-lg p-2.5">
                  <span className="text-[10px] text-slate-500 block">Delivery Package</span>
                  <span className="text-slate-200">{data.masterSpecs.deliveryPackage}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Assembled End Credits Roll */}
          <div className="bg-[#060913] border border-white/10 rounded-xl p-6 text-center space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400">Official End Credits Crawl</span>
            <h4 className="text-base font-black text-white">{project.title.toUpperCase()}</h4>
            <p className="text-xs text-slate-400 max-w-xl mx-auto">{data.endCreditsIntro}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto pt-2 text-xs text-left">
              <div>
                <div className="font-bold text-slate-300 border-b border-white/10 pb-1 mb-1.5">Principal Cast</div>
                {project.stages.casting?.roles?.length ? (
                  project.stages.casting.roles.map((r, i) => (
                    <div key={i} className="flex justify-between py-0.5 text-slate-400">
                      <span>{r.characterName}</span>
                      <span className="text-slate-200">{r.roleType}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-slate-500">Generate Stage 03 Casting to auto-populate cast credits.</div>
                )}
              </div>
              <div>
                <div className="font-bold text-slate-300 border-b border-white/10 pb-1 mb-1.5">Production Units</div>
                {project.stages.team?.departments?.length ? (
                  project.stages.team.departments.map((d, i) => (
                    <div key={i} className="flex justify-between py-0.5 text-slate-400">
                      <span>{d.department}</span>
                      <span className="text-slate-200">{d.roleTitle}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-slate-500">Generate Stage 04 Team Build Up to auto-populate crew credits.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 10. TEASER (30s)
    if (activeStage === 'teaser') {
      const data = project.stages.teaser;
      return !data ? (
        <EmptyStageBanner subtitle="Craft a 30-second high-intrigue teaser cut with hook question, music drop timestamp, rapid shots, and audible teaser VO." />
      ) : (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 10 · {data.durationSec}s First-Look Teaser Cut</h2>
              <p className="text-xs text-amber-300">Hook: "{data.hookQuestion}" · Music Drop @ {data.musicDropTime}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => synthesizeSpeech('teaser-vo', data.voiceoverLine)}
                disabled={ttsBusyId === 'teaser-vo'}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                {ttsBusyId === 'teaser-vo' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>Play Teaser VO</span>
              </button>
              <button
                onClick={() => generateStage('teaser')}
                disabled={isBusy || isAutoBuilding}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Recut Teaser</span>
              </button>
            </div>
          </div>

          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-white">Title Reveal Card: {data.titleRevealCard}</span>
              <span className="text-slate-400">VO Read: "{data.voiceoverLine}"</span>
            </div>
            {audioUrls['teaser-vo'] && <audio controls src={audioUrls['teaser-vo']} className="w-full h-8 pt-1" />}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {data.shots.map((sh, i) => (
              <div key={i} className="bg-[#0b101e] border border-white/10 rounded-xl p-3.5 space-y-2 text-xs">
                <span className="font-mono text-rose-400 font-bold block tabular-nums">{sh.timecode}</span>
                <p className="text-slate-200 leading-relaxed">{sh.shotDescription}</p>
                <div className="bg-[#060913] border border-white/5 rounded px-2 py-1 text-[11px] font-bold text-amber-300">
                  "{sh.superText}"
                </div>
                <div className="text-[11px] text-cyan-300">Audio Hit: {sh.audioHit}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 11. TRAILER (120s 3-Act Theatrical)
    if (activeStage === 'trailer') {
      const data = project.stages.trailer;
      const currentBeat = data?.beatSheet?.[activeTrailerBeatIdx] || data?.beatSheet?.[0];

      return !data ? (
        <EmptyStageBanner subtitle="Construct a 120-second 3-act theatrical trailer beat sheet with full narrator voiceover script and climax title card." />
      ) : (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 11 · {data.durationSec}s Official Theatrical Trailer</h2>
              <p className="text-xs text-slate-300">Tagline: "{data.tagline}"</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => synthesizeSpeech('trailer-vo', data.voiceoverScript)}
                disabled={ttsBusyId === 'trailer-vo'}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                {ttsBusyId === 'trailer-vo' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>Synthesize Trailer VO</span>
              </button>
              <button
                onClick={() => generateStage('trailer')}
                disabled={isBusy || isAutoBuilding}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Rework Trailer</span>
              </button>
            </div>
          </div>

          {/* Interactive Trailer Storyboard Player */}
          {currentBeat && (
            <div className="bg-[#060913] border border-white/10 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-rose-400 font-bold">{currentBeat.actLabel} · {currentBeat.timeRange}</span>
                <span className="text-[11px] text-cyan-300">SFX / Score: {currentBeat.sfxMusicCue}</span>
              </div>
              <div className="text-base font-bold text-white">{currentBeat.visualCut}</div>
              <div className="text-xs italic text-amber-200">"{currentBeat.dialogueOrVo}"</div>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {data.beatSheet.map((b, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveTrailerBeatIdx(i)}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono border transition ${
                      activeTrailerBeatIdx === i
                        ? 'bg-rose-600 border-rose-400 text-white'
                        : 'bg-[#0b101e] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {b.timeRange}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-2 text-xs">
            <span className="font-bold text-white block">Full Trailer Narration Script</span>
            <p className="text-slate-300 leading-relaxed">{data.voiceoverScript}</p>
            {audioUrls['trailer-vo'] && <audio controls src={audioUrls['trailer-vo']} className="w-full h-8 mt-2" />}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.beatSheet.map((beat, idx) => (
              <div key={idx} className="bg-[#0b101e] border border-white/10 rounded-xl p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-rose-400 font-bold">{beat.actLabel}</span>
                  <span className="text-slate-400 tabular-nums">{beat.timeRange}</span>
                </div>
                <p className="text-white font-medium">{beat.visualCut}</p>
                <p className="text-slate-400 italic">"{beat.dialogueOrVo}"</p>
                <div className="text-[11px] text-indigo-300">{beat.sfxMusicCue}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 13. VISUAL CANVAS & SHOT DIRECTOR (LTX)
    if (activeStage === 'ltx') {
      return (
        <div className="space-y-4">
          <div className="bg-[#0b101e] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-white">Stage 13 · Visual Canvas &amp; Shot Director (Cinema Engine)</h2>
                <p className="text-xs text-slate-400">Design shot-by-shot visual storyboards with camera trajectories, character consistency anchors, and multi-angle decomposition.</p>
              </div>
              <button
                onClick={handleGenerateLtxShots}
                disabled={isLtxBusy}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg inline-flex items-center gap-2 transition"
              >
                {isLtxBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{isLtxBusy ? 'Directing Shots...' : 'Generate Shot Sequence'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Scene Narrative & Action</label>
                <textarea
                  rows={2}
                  value={ltxSceneDesc}
                  onChange={(e) => setLtxSceneDesc(e.target.value)}
                  className="w-full bg-[#060913] border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Character Consistency Anchor</label>
                <input
                  value={ltxCharacterLock}
                  onChange={(e) => setLtxCharacterLock(e.target.value)}
                  className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Camera Motion Trajectory</label>
                <input
                  value={ltxCameraMotion}
                  onChange={(e) => setLtxCameraMotion(e.target.value)}
                  className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Lens / Focal Length</label>
                <input
                  value={ltxfocal}
                  onChange={(e) => setLtxFocal(e.target.value)}
                  className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-rose-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Lighting Mood & Aspect Ratio</label>
                <div className="flex gap-2">
                  <input
                    value={ltxLighting}
                    onChange={(e) => setLtxLighting(e.target.value)}
                    className="flex-1 bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-rose-500"
                  />
                  <select
                    value={ltxAspect}
                    onChange={(e) => setLtxAspect(e.target.value)}
                    className="bg-[#060913] border border-white/10 rounded-lg px-2 py-2 text-xs text-white outline-none"
                  >
                    <option value="2.39:1 Cinemascope">2.39:1</option>
                    <option value="16:9 Widescreen">16:9</option>
                    <option value="9:16 Vertical">9:16</option>
                    <option value="1:1 Square">1:1</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {ltxResult && (
            <div className="bg-[#0b101e] border border-white/10 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-white">Storyboard Sequence: {ltxResult.sceneTitle}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ltxResult.shotSequence?.map((shot: any) => (
                  <div key={shot.shotNumber} className="bg-[#060913] border border-white/10 rounded-xl p-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-rose-400">Shot #{shot.shotNumber} · {shot.angleType}</span>
                      <span className="px-2 py-0.5 rounded bg-indigo-600/20 text-indigo-300 font-mono text-[10px]">{shot.cameraMovement}</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed"><span className="text-slate-500 font-semibold">Prompt:</span> {shot.visualPrompt}</p>
                    <div className="text-[11px] text-amber-300"><span className="text-slate-500 font-semibold">Lighting:</span> {shot.lightingMood}</div>
                    <div className="text-[11px] text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded p-2">
                      Keyframe Action: {shot.keyframeAction}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    // 12. PROMOTION CAMPAIGN & LAST RELEASE DATE
    const data = project.stages.promotion;
    return (
      <div className="space-y-4">
        <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Stage 12 · Promotion Campaign & Last Release Date</h2>
              <p className="text-xs text-slate-400">
                Lock your worldwide premiere date, track countdown campaign milestones, press copy, and distribution strategy.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {daysRemaining !== null && (
                <div className="px-3 py-1.5 bg-[#060913] border border-emerald-500/30 rounded-lg text-right tabular-nums">
                  <span className="block text-[10px] text-slate-400 uppercase">Countdown</span>
                  <span className="text-xs font-black text-emerald-300">
                    {daysRemaining >= 0 ? `T-${daysRemaining} Days` : `Released ${Math.abs(daysRemaining)}d ago`}
                  </span>
                </div>
              )}
              <button
                onClick={() => generateStage('promotion')}
                disabled={isBusy || isAutoBuilding}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{data ? 'Regenerate Rollout Plan' : 'Generate Launch Campaign'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Last / Target Premiere Release Date</label>
              <input
                type="date"
                value={project.releaseDate}
                onChange={(e) => setProject((p) => ({ ...p, releaseDate: e.target.value }))}
                className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-rose-500 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Distribution & Release Model</label>
              <select
                value={project.targetPlatform}
                onChange={(e) => setProject((p) => ({ ...p, targetPlatform: e.target.value }))}
                className="w-full bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-rose-500"
              >
                <option value="Theatrical + Global Streaming">Theatrical + Global Streaming</option>
                <option value="Worldwide IMAX & Theatrical Exclusive">Worldwide IMAX & Theatrical Exclusive</option>
                <option value="Festival Circuit -> Streaming Premiere">Festival Circuit → Streaming Premiere</option>
                <option value="Direct Global Streaming Premiere">Direct Global Streaming Premiere</option>
                <option value="Day-and-Date Cinema + Digital VOD">Day-and-Date Cinema + Digital VOD</option>
              </select>
            </div>
          </div>
        </div>

        {!data ? (
          <EmptyStageBanner subtitle="Generate a full countdown rollout calendar from T-90 Teaser Drop to Premiere Release Day, complete with Press Release and Social Hooks." />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
              <div className="lg:col-span-2 bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-rose-400">Official Press Release</span>
                    <h3 className="text-sm font-bold text-white mt-0.5">{data.pressReleaseHeadline}</h3>
                  </div>
                  <button
                    onClick={() => copyText(`${data.pressReleaseHeadline}\n\n${data.pressReleaseBody}`, 'Press release copied')}
                    className="px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-[11px] text-slate-200 inline-flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy PR</span>
                  </button>
                </div>
                <p className="text-slate-300 leading-relaxed whitespace-pre-line">{data.pressReleaseBody}</p>
                <div className="text-[11px] text-slate-400">
                  Markets: {data.primaryMarkets} · Distribution: {data.distributionModel}
                </div>
              </div>

              <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-2.5">
                <span className="text-xs font-bold text-white block">Campaign Social Hooks</span>
                <div className="space-y-2">
                  {data.socialHooks.map((hook, i) => (
                    <div key={i} className="bg-[#060913] border border-white/5 rounded-lg p-2.5 flex items-start justify-between gap-2">
                      <span className="text-slate-200">{hook}</span>
                      <button
                        onClick={() => copyText(hook, 'Social hook copied')}
                        className="text-slate-400 hover:text-white shrink-0"
                        title="Copy hook"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[#0b101e] border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-white">Countdown Rollout Milestones → Release Date ({data.releaseDate})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {data.milestones.map((m, idx) => {
                  const done = Boolean(project.promoChecks[idx]);
                  return (
                    <div key={idx} className="bg-[#060913] border border-white/10 rounded-lg p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-rose-400 font-bold">{m.countdownLabel}</span>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] text-slate-300">
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={(e) =>
                              setProject((p) => ({
                                ...p,
                                promoChecks: { ...p.promoChecks, [idx]: e.target.checked },
                              }))
                            }
                            className="accent-emerald-500"
                          />
                          <span>{done ? 'Shipped' : 'Scheduled'}</span>
                        </label>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {m.milestoneDate} · {m.channel}
                      </div>
                      <div className="font-bold text-white">{m.phase}</div>
                      <p className="text-slate-300">{m.campaignAction}</p>
                      <div className="text-[11px] text-emerald-300">Deliverable: {m.deliverable}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 h-full bg-[#050711] text-slate-100 overflow-hidden relative">
      {/* Studio Top Bar */}
      <header className="shrink-0 bg-[#080c17] border-b border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition"
              title="Back to Studio Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-lg bg-rose-600 flex items-center justify-center shrink-0">
            <Clapperboard className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-black text-white truncate">{project.title || 'TrueArtAvatar Cinema Studio'}</h1>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                {completedCount}/12 stages ready
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {project.genre} · {project.format} · Release Date:{' '}
              <span className="text-slate-200 font-mono tabular-nums">{project.releaseDate}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {copiedNotice && (
            <span className="text-[11px] text-emerald-300 font-semibold inline-flex items-center gap-1 px-2">
              <Check className="w-3.5 h-3.5" />
              {copiedNotice}
            </span>
          )}
          {autoBuildProgress && (
            <span className="text-[11px] font-mono text-amber-300 px-2">{autoBuildProgress}</span>
          )}
          <button
            onClick={handleAutoBuildAll}
            disabled={isAutoBuilding || Boolean(generatingStage)}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 transition"
          >
            {isAutoBuilding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{isAutoBuilding ? 'Auto-Building Movie...' : 'Auto-Build All 12 Stages'}</span>
          </button>
          <button
            onClick={exportFullProductionBible}
            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Bible</span>
          </button>
          <button
            onClick={() => setIsDirectorOpen((o) => !o)}
            className={`px-3 py-1.5 border text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition ${
              isDirectorOpen
                ? 'bg-indigo-600 border-indigo-400 text-white'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI Director</span>
          </button>
          <button
            onClick={() => {
              setProject(createDefaultProject());
              setActiveStage('idea');
              flashNotice('Project reset');
            }}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition"
            title="Reset Project"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* 12-Stage Horizontal Chronological Stepper */}
      <nav className="shrink-0 bg-[#070a14] border-b border-white/10 px-4 py-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 min-w-max">
          {CINEMA_STAGES.map((st) => {
            const isActive = activeStage === st.id;
            const isDone = Boolean(project.stages[st.id]);
            return (
              <button
                key={st.id}
                onClick={() => setActiveStage(st.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition whitespace-nowrap ${
                  isActive
                    ? 'bg-rose-600 border-rose-400 text-white'
                    : isDone
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/20'
                    : 'bg-[#0b101e] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <span className="font-mono text-[10px] opacity-80">{st.num}</span>
                {st.icon}
                <span>{st.shortLabel}</span>
                {isDone && !isActive && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Stage Canvas */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-6">
        <div className="max-w-6xl mx-auto space-y-4 pb-8">
          {stageError && (
            <div className="bg-rose-500/10 border border-rose-500/40 text-rose-200 rounded-xl px-4 py-3 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{stageError}</span>
              </div>
              <button onClick={() => setStageError(null)} className="text-rose-300 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {renderStageBody()}

          {/* Stage Footer Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <button
              onClick={() => activeIndex > 0 && setActiveStage(CINEMA_STAGES[activeIndex - 1].id)}
              disabled={activeIndex <= 0}
              className="px-3.5 py-2 bg-[#0b101e] hover:bg-white/5 disabled:opacity-40 border border-white/10 rounded-lg text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{activeIndex > 0 ? `Prev: ${CINEMA_STAGES[activeIndex - 1].shortLabel}` : 'Start'}</span>
            </button>

            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              Stage {CINEMA_STAGES[activeIndex].num} of 12 · {CINEMA_STAGES[activeIndex].phase}
            </span>

            <button
              onClick={() =>
                activeIndex < CINEMA_STAGES.length - 1 &&
                setActiveStage(CINEMA_STAGES[activeIndex + 1].id)
              }
              disabled={activeIndex >= CINEMA_STAGES.length - 1}
              className="px-3.5 py-2 bg-[#0b101e] hover:bg-white/5 disabled:opacity-40 border border-white/10 rounded-lg text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
            >
              <span>
                {activeIndex < CINEMA_STAGES.length - 1
                  ? `Next: ${CINEMA_STAGES[activeIndex + 1].shortLabel}`
                  : 'Premiere Ready'}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide-Over AI Film Director Drawer */}
      {isDirectorOpen && (
        <aside className="absolute top-0 right-0 bottom-0 w-full max-w-sm bg-[#080c18] border-l border-white/10 z-30 flex flex-col shadow-2xl">
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-white">TrueArt AI Film Director</span>
            </div>
            <button onClick={() => setIsDirectorOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {directorMessages.map((msg, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600/20 border border-indigo-500/30 text-white ml-6'
                    : 'bg-[#0d1324] border border-white/10 text-slate-200 mr-4'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {isDirectorBusy && (
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Consulting production bible...</span>
              </div>
            )}
          </div>

          <form onSubmit={handleDirectorChat} className="p-3 border-t border-white/10 flex items-center gap-2">
            <input
              value={directorInput}
              onChange={(e) => setDirectorInput(e.target.value)}
              placeholder={`Ask about ${CINEMA_STAGES[activeIndex].shortLabel}...`}
              className="flex-1 bg-[#060913] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={isDirectorBusy || !directorInput.trim()}
              className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </div>
  );
};

export default CinemaStudio;
