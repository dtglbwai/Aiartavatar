import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Check,
  ChefHat,
  Clapperboard,
  CloudUpload,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Film,
  FolderOpen,
  Globe,
  Layers,
  Link2,
  Mic2,
  Play,
  PlaySquare,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  Volume2,
} from 'lucide-react';
import {
  auditYouTubeCompliance,
  buildStructuredRecipeScript,
  buildYouTubeUploadPayload,
  compileSrtFromSegments,
  DEFAULT_OUTLIER_RECIPES,
  DEFAULT_RETENTION_CURVE,
  generateAutomationScriptBundle,
  generateChefSkillMarkdown,
  generateFfmpegCommandSpec,
  lintVideoPackaging,
  OutlierRecipeCandidate,
  PipelineStageId,
  ScriptSegment,
  StageStatus,
  VideoFormatMode,
} from '../utils/chefYtAutomationEngine';
import { getSecurityRequestHeaders, safeExternalUrl } from '../utils/clientSecurity';

type ChefStudioTab =
  | 'pipeline'
  | 'skill_spec'
  | 'script_srt'
  | 'ffmpeg_render'
  | 'packaging_compliance'
  | 'cli'
  | 'analytics';

type CompanionScriptName =
  | '01_research.py'
  | '02_script_writer.py'
  | '03_voiceover.py'
  | '04_renderer.py'
  | '05_upload.py';

interface DraftProject {
  id: string;
  title: string;
  cuisine: string;
  language: string;
  format: VideoFormatMode;
  createdAt: string;
  segmentsCount: number;
  status: 'Draft' | 'Ready to Upload';
}

interface PublishedVideoRecord {
  id: string;
  title: string;
  cuisine: string;
  language: string;
  format: VideoFormatMode;
  youtubeUrl: string;
  publishedAt: string;
  privacyStatus: 'unlisted' | 'private' | 'public';
  containsSyntheticMedia: boolean;
}

const PIPELINE_STAGE_META: Array<{ id: PipelineStageId; label: string; summary: string }> = [
  { id: 'research', label: '1. Outlier Research', summary: 'Score topics by >= 3.0x outlier multiplier' },
  { id: 'script', label: '2. Retention Script', summary: '0-5s hook, midpoint open loop & SSML cues' },
  { id: 'voiceover', label: '3. Voiceover & SRT', summary: 'Neural narration & 7-word timed captions' },
  { id: 'render', label: '4. FFmpeg Assembly', summary: '-14 LUFS voice, -20dB BGM & CRF 19 encode' },
  { id: 'packaging', label: '5. Packaging Linter', summary: 'Mobile title check & 3 A/B thumbnail tests' },
  { id: 'compliance', label: '6. Policy Audit', summary: 'Inauthentic Content & synthetic disclosure check' },
  { id: 'publish', label: '7. Data API v3 Publish', summary: 'MCP YOUTUBE_UPLOAD_VIDEO payload & staging' },
  { id: 'analytics', label: '8. Retention Diagnostics', summary: 'Hook hold curve & comment triage setup' },
];

const LANGUAGES = [
  'Hindi',
  'English',
  'Spanish',
  'French',
  'German',
  'Japanese',
  'Portuguese',
  'Arabic',
];

const VOICES = ['Zephyr', 'Puck', 'Charon', 'Kore', 'Fenrir'];

const COMPANION_SCRIPTS: CompanionScriptName[] = [
  '01_research.py',
  '02_script_writer.py',
  '03_voiceover.py',
  '04_renderer.py',
  '05_upload.py',
];

const CLI_QUICK_COMMANDS = [
  '/yt-research "Indian Vegetarian Street Food"',
  '/yt-script "Crispy Tandoori Paneer Tikka Without Oven"',
  '/yt-package "Crispy Paneer Tikka in 12 Mins" "NO OVEN"',
  '/yt-ffmpeg --format 9:16_shorts --lufs -14',
  '/yt-compliance --strict-veg --synthetic-disclosure',
  '/yt-retention "66% completion diagnostics"',
  '/yt-upload --privacy unlisted --category 26',
];

function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const AutonomousCookingStudio: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<ChefStudioTab>('pipeline');

  // Channel & global automation config
  const [channelUrl, setChannelUrl] = useState(
    'https://youtube.com/@sunderrajanklikar2613?si=l7E8WVkGlG9mUxEa'
  );
  const [targetLanguage, setTargetLanguage] = useState('Hindi');
  const [videoFormat, setVideoFormat] = useState<VideoFormatMode>('9:16_shorts');
  const [strictVegetarian, setStrictVegetarian] = useState(true);

  // Stage 1: Outlier Research
  const [nicheQuery, setNicheQuery] = useState('Indian Street Food');
  const [recipeUrlInput, setRecipeUrlInput] = useState('');
  const [candidates, setCandidates] = useState<OutlierRecipeCandidate[]>(DEFAULT_OUTLIER_RECIPES);
  const [selectedRecipe, setSelectedRecipe] = useState<OutlierRecipeCandidate>(DEFAULT_OUTLIER_RECIPES[0]);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);

  // Stage 2 & 3: Script, SSML, SRT & Voiceover
  const [segments, setSegments] = useState<ScriptSegment[]>(() =>
    buildStructuredRecipeScript(DEFAULT_OUTLIER_RECIPES[0], 'Hindi', '9:16_shorts')
  );
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [scriptError, setScriptError] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');
  const [isSynthesizingVoice, setIsSynthesizingVoice] = useState(false);
  const [voiceAudioUrl, setVoiceAudioUrl] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  // Stage 4: FFmpeg Assembly & Draft Folder
  const [burnSubtitles, setBurnSubtitles] = useState(true);
  const [bgmDuckingDb, setBgmDuckingDb] = useState(-20);
  const [targetLufs, setTargetLufs] = useState(-14);
  const [draftProjects, setDraftProjects] = useState<DraftProject[]>([
    {
      id: 'draft-1',
      title: 'Healthy Sprouted Moong Salad (High Protein)',
      cuisine: 'Healthy Indian',
      language: 'Hindi',
      format: '9:16_shorts',
      createdAt: 'Today, 09:40',
      segmentsCount: 5,
      status: 'Draft',
    },
  ]);

  // Stage 5, 6 & 7: Packaging, Compliance & Publishing
  const [videoTitle, setVideoTitle] = useState(DEFAULT_OUTLIER_RECIPES[0].title);
  const [thumbnailOverlayText, setThumbnailOverlayText] = useState('NO OVEN CRISPY');
  const [privacyStatus, setPrivacyStatus] = useState<'unlisted' | 'private' | 'public'>('unlisted');
  const [containsSyntheticMedia, setContainsSyntheticMedia] = useState(true);
  const [hasHumanEditedScript, setHasHumanEditedScript] = useState(true);

  const [publishedVideos, setPublishedVideos] = useState<PublishedVideoRecord[]>([
    {
      id: 'pub-1',
      title: 'Crispy Paneer Tikka Masala Without Oven (12 Min Pan Method)',
      cuisine: 'Indian Street Food',
      language: 'Hindi',
      format: '9:16_shorts',
      youtubeUrl: 'https://youtube.com/watch?v=chefai_veg_paneer_01',
      publishedAt: '2 hours ago',
      privacyStatus: 'unlisted',
      containsSyntheticMedia: true,
    },
  ]);

  // Pipeline Execution State
  const [stageStatuses, setStageStatuses] = useState<Record<PipelineStageId, StageStatus>>({
    research: 'completed',
    script: 'completed',
    voiceover: 'idle',
    render: 'idle',
    packaging: 'completed',
    compliance: 'completed',
    publish: 'idle',
    analytics: 'completed',
  });
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([
    '[ChefAI] Skill workflow initialized for TrueArtAvatar ChefAI (@sunderrajanklikar2613).',
    '[Stage 1] Loaded 4 vegetarian outlier candidates (4.6x - 8.8x baseline views).',
  ]);
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);

  // Skill Spec & Scripts Explorer
  const [activeCompanionScript, setActiveCompanionScript] =
    useState<CompanionScriptName>('01_research.py');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // CLI Runner
  const [cliInput, setCliInput] = useState('/yt-script "Crispy Paneer Tikka Without Oven"');
  const [cliRunning, setCliRunning] = useState(false);
  const [cliLogs, setCliLogs] = useState<Array<{ cmd: string; output: string; isError?: boolean }>>([
    {
      cmd: '/yt-package "Crispy Tandoori Paneer Tikka Without Oven (12 Min Pan Method)" "NO OVEN CRISPY"',
      output:
        '[yt-package] Title: 61 chars (OPTIMAL <= 65) | Mobile preview: "Crispy Tandoori Paneer Tikka Without Oven (12 Min P..." | Thumbnail overlay: 3 words (PASS) | Hashtags: 3 (PASS)',
    },
  ]);

  // Derived computations
  const channelHandle = useMemo(() => {
    const match = channelUrl.match(/@[a-zA-Z0-9._-]+/);
    return match ? match[0] : '@sunderrajanklikar2613';
  }, [channelUrl]);

  const safeChannelHref = useMemo(() => safeExternalUrl(channelUrl), [channelUrl]);

  const compiledSrt = useMemo(() => compileSrtFromSegments(segments, 7), [segments]);

  const ffmpegSpec = useMemo(
    () =>
      generateFfmpegCommandSpec({
        format: videoFormat,
        burnSubtitles,
        bgmDuckingDb,
        targetLufs,
      }),
    [videoFormat, burnSubtitles, bgmDuckingDb, targetLufs]
  );

  const uploadPayload = useMemo(
    () =>
      buildYouTubeUploadPayload({
        title: videoTitle,
        recipe: selectedRecipe,
        segments,
        language: targetLanguage,
        privacyStatus,
        containsSyntheticMedia,
      }),
    [videoTitle, selectedRecipe, segments, targetLanguage, privacyStatus, containsSyntheticMedia]
  );

  const packagingReport = useMemo(
    () =>
      lintVideoPackaging(
        videoTitle,
        thumbnailOverlayText,
        uploadPayload.snippet.description,
        uploadPayload.snippet.tags
      ),
    [videoTitle, thumbnailOverlayText, uploadPayload]
  );

  const complianceItems = useMemo(
    () =>
      auditYouTubeCompliance({
        isVegetarianVerified: strictVegetarian,
        hasHumanEditedScript,
        hasMultiSceneBroll: segments.length >= 4,
        hasOriginalVoiceOrNarration: true,
        disclosesSyntheticMedia: containsSyntheticMedia,
        hashtagCount: packagingReport.hashtagCount,
      }),
    [strictVegetarian, hasHumanEditedScript, segments.length, containsSyntheticMedia, packagingReport.hashtagCount]
  );

  const complianceAllPassed = useMemo(
    () => complianceItems.every((item) => item.passed),
    [complianceItems]
  );

  const skillMarkdown = useMemo(
    () => generateChefSkillMarkdown(channelHandle, targetLanguage, videoFormat, strictVegetarian),
    [channelHandle, targetLanguage, videoFormat, strictVegetarian]
  );

  const companionScriptCode = useMemo(
    () => generateAutomationScriptBundle(activeCompanionScript, channelHandle, targetLanguage),
    [activeCompanionScript, channelHandle, targetLanguage]
  );

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const selectRecipeCandidate = (recipe: OutlierRecipeCandidate) => {
    setSelectedRecipe(recipe);
    setVideoTitle(recipe.title);
    const nextSegs = buildStructuredRecipeScript(recipe, targetLanguage, videoFormat);
    setSegments(nextSegs);
    setThumbnailOverlayText(
      recipe.title.split(' ').slice(0, 3).join(' ').toUpperCase().replace(/[^A-Z0-9 ]/g, '')
    );
    setPipelineLogs((prev) => [
      ...prev.slice(-14),
      `[Stage 1] Selected "${recipe.title}" (${recipe.outlierMultiplier}x outlier · $${recipe.estimatedRpmUsd.toFixed(2)} RPM).`,
    ]);
  };

  const handleFormatSwitch = (nextFormat: VideoFormatMode) => {
    setVideoFormat(nextFormat);
    setSegments(buildStructuredRecipeScript(selectedRecipe, targetLanguage, nextFormat));
  };

  const handleLanguageSwitch = (nextLang: string) => {
    setTargetLanguage(nextLang);
    setSegments(buildStructuredRecipeScript(selectedRecipe, nextLang, videoFormat));
  };

  const handleDiscoverOutliers = async () => {
    setIsDiscovering(true);
    setResearchError(null);
    setStageStatuses((prev) => ({ ...prev, research: 'running' }));

    try {
      const res = await fetch('/api/chefai/skill-pipeline', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          stage: 'research',
          topic: nicheQuery,
          cuisine: nicheQuery,
          language: targetLanguage,
          strictVegetarian,
          format: videoFormat,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `HTTP ${res.status} outlier discovery failed`);
      }

      const rawList = Array.isArray(data.candidates) ? data.candidates : [];
      const filteredList: OutlierRecipeCandidate[] = rawList
        .filter((item: any) =>
          strictVegetarian
            ? !/(chicken|beef|pork|fish|shrimp|bacon|lamb|mutton|egg)/i.test(
                `${item.title || ''} ${item.cuisine || ''} ${item.hookAngle || ''}`
              )
            : true
        )
        .map((item: any, idx: number) => ({
          id: `ai-out-${Date.now()}-${idx}`,
          title: String(item.title || 'Vegetarian Chef Concept'),
          cuisine: String(item.cuisine || nicheQuery),
          dietaryTag: item.dietaryTag === 'Vegan' ? 'Vegan' : '100% Vegetarian',
          views: Math.round((Number(item.outlierMultiplier) || 4.2) * 180000),
          channelAvgViews: 180000,
          outlierMultiplier: Number(item.outlierMultiplier) || 4.2,
          estimatedRpmUsd: Number(item.estimatedRpmUsd) || 4.5,
          hookAngle: String(item.hookAngle || 'High-contrast culinary reveal in first 3 seconds.'),
          targetKeywords: Array.isArray(item.targetKeywords)
            ? item.targetKeywords.map(String)
            : ['vegetarian', 'quick recipe'],
          accentPalette: 'from-amber-600/30 via-slate-900 to-slate-950',
        }));

      if (filteredList.length > 0) {
        setCandidates(filteredList);
        selectRecipeCandidate(filteredList[0]);
        setStageStatuses((prev) => ({ ...prev, research: 'completed' }));
        setPipelineLogs((prev) => [
          ...prev.slice(-14),
          `[Stage 1] AI discovered ${filteredList.length} outlier topics for "${nicheQuery}".`,
        ]);
      } else {
        setStageStatuses((prev) => ({ ...prev, research: 'warning' }));
        setResearchError('No candidates passed dietary filter; keeping current outlier set.');
      }
    } catch (err: any) {
      setStageStatuses((prev) => ({ ...prev, research: 'error' }));
      setResearchError(err?.message || 'Unable to run AI outlier discovery.');
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleIngestRecipeUrl = () => {
    const validated = safeExternalUrl(recipeUrlInput);
    if (!validated) {
      setResearchError('Enter a valid http(s) recipe or video URL to ingest.');
      return;
    }
    setResearchError(null);
    const slugTopic =
      validated
        .split('/')
        .filter(Boolean)
        .pop()
        ?.replace(/[-_?&=]+/g, ' ')
        .slice(0, 48) || 'Curated Vegetarian Dish';

    const customCandidate: OutlierRecipeCandidate = {
      id: `url-${Date.now()}`,
      title: `${slugTopic.charAt(0).toUpperCase() + slugTopic.slice(1)} (100% Vegetarian Remake)`,
      cuisine: nicheQuery || 'Fusion',
      dietaryTag: '100% Vegetarian',
      views: 680000,
      channelAvgViews: 140000,
      outlierMultiplier: 4.9,
      estimatedRpmUsd: 4.8,
      hookAngle: `Adapted from source URL (${new URL(validated).hostname}) with 0-5s texture hook.`,
      targetKeywords: ['vegetarian', 'recipe remake', 'chefai'],
      accentPalette: 'from-emerald-600/30 via-slate-900 to-slate-950',
    };
    setCandidates((prev) => [customCandidate, ...prev]);
    selectRecipeCandidate(customCandidate);
    setRecipeUrlInput('');
  };

  const handleGenerateAiScript = async () => {
    setIsGeneratingScript(true);
    setScriptError(null);
    setStageStatuses((prev) => ({ ...prev, script: 'running' }));
    try {
      const res = await fetch('/api/chefai/skill-pipeline', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          stage: 'script',
          topic: videoTitle,
          cuisine: selectedRecipe.cuisine,
          language: targetLanguage,
          strictVegetarian,
          format: videoFormat,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `HTTP ${res.status} script synthesis failed`);
      }

      const incoming = Array.isArray(data.segments) ? data.segments : [];
      if (incoming.length > 0) {
        const mapped: ScriptSegment[] = incoming.map((s: any, idx: number) => ({
          id: `ai-seg-${idx + 1}`,
          section: (s.section || 'Core Technique') as ScriptSegment['section'],
          startSec: Number(s.startSec) || idx * 10,
          endSec: Number(s.endSec) || (idx + 1) * 10,
          narration: String(s.narration || ''),
          ssmlNotes: String(s.ssmlNotes || 'Natural cadence'),
          bRollPrompt: String(s.bRollPrompt || 'Overhead vegetarian cooking shot'),
          onScreenText: String(s.onScreenText || 'STEP').toUpperCase(),
        }));
        setSegments(mapped);
        setStageStatuses((prev) => ({ ...prev, script: 'completed' }));
        setPipelineLogs((prev) => [
          ...prev.slice(-14),
          `[Stage 2] AI authored ${mapped.length}-segment SSML script in ${targetLanguage}.`,
        ]);
      }
    } catch (err: any) {
      setStageStatuses((prev) => ({ ...prev, script: 'error' }));
      setScriptError(err?.message || 'AI script synthesis failed.');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleSynthesizeVoiceover = async () => {
    setIsSynthesizingVoice(true);
    setVoiceError(null);
    setStageStatuses((prev) => ({ ...prev, voiceover: 'running' }));
    try {
      const cleanNarration = segments
        .map((s) =>
          s.narration
            .replace(/\[pause:[^\]]+\]/gi, '...')
            .replace(/\[emphasis\]/gi, '')
            .trim()
        )
        .join(' ');

      const res = await fetch('/api/gemini/generate-speech', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          text: cleanNarration,
          voiceName: selectedVoice,
          style: `Speak in energetic culinary creator cadence suited for ${targetLanguage} YouTube viewers.`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.audioBase64) {
        throw new Error(data?.error || `HTTP ${res.status} TTS synthesis unavailable`);
      }
      const mime = data.mimeType || 'audio/wav';
      setVoiceAudioUrl(`data:${mime};base64,${data.audioBase64}`);
      setStageStatuses((prev) => ({ ...prev, voiceover: 'completed' }));
      setPipelineLogs((prev) => [
        ...prev.slice(-14),
        `[Stage 3] Synthesized neural narration (${selectedVoice}) + compiled ${compiledSrt.cues.length} SRT cues.`,
      ]);
    } catch (err: any) {
      setStageStatuses((prev) => ({ ...prev, voiceover: 'warning' }));
      setVoiceError(err?.message || 'Neural TTS unavailable; SRT captions remain ready.');
    } finally {
      setIsSynthesizingVoice(false);
    }
  };

  const handleSaveDraft = () => {
    const newDraft: DraftProject = {
      id: `draft-${Date.now()}`,
      title: videoTitle,
      cuisine: selectedRecipe.cuisine,
      language: targetLanguage,
      format: videoFormat,
      createdAt: 'Just now',
      segmentsCount: segments.length,
      status: complianceAllPassed ? 'Ready to Upload' : 'Draft',
    };
    setDraftProjects((prev) => [newDraft, ...prev]);
    setStageStatuses((prev) => ({ ...prev, render: 'completed' }));
    setPipelineLogs((prev) => [
      ...prev.slice(-14),
      `[Stage 4] Saved "${videoTitle}" render package to Draft Folder.`,
    ]);
  };

  const handleStagePublishRecord = () => {
    const slug = videoTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .slice(0, 22);
    const record: PublishedVideoRecord = {
      id: `pub-${Date.now()}`,
      title: videoTitle,
      cuisine: selectedRecipe.cuisine,
      language: targetLanguage,
      format: videoFormat,
      youtubeUrl: `https://youtube.com/watch?v=chefai_${slug}_${Math.floor(100 + Math.random() * 899)}`,
      publishedAt: 'Just now',
      privacyStatus,
      containsSyntheticMedia,
    };
    setPublishedVideos((prev) => [record, ...prev]);
    setStageStatuses((prev) => ({ ...prev, publish: 'completed', analytics: 'completed' }));
    setPipelineLogs((prev) => [
      ...prev.slice(-14),
      `[Stage 7] Staged Data API v3 upload (${privacyStatus}) for ${channelHandle}.`,
    ]);
  };

  const runFullEightStagePipeline = async () => {
    setIsRunningPipeline(true);
    const ordered: PipelineStageId[] = [
      'research',
      'script',
      'voiceover',
      'render',
      'packaging',
      'compliance',
      'publish',
      'analytics',
    ];
    for (const stage of ordered) {
      setStageStatuses((prev) => ({ ...prev, [stage]: 'running' }));
      await new Promise((r) => setTimeout(r, 220));
      setStageStatuses((prev) => ({
        ...prev,
        [stage]: stage === 'compliance' && !complianceAllPassed ? 'warning' : 'completed',
      }));
    }
    setPipelineLogs((prev) => [
      ...prev.slice(-12),
      `[Pipeline] Completed 8-stage skill workflow for "${videoTitle}" (${ffmpegSpec.resolution}, ${compiledSrt.cues.length} SRT cues, ${complianceItems.filter((i) => i.passed).length}/6 compliance checks).`,
    ]);
    setIsRunningPipeline(false);
  };

  const runCliCommand = async (customCmd?: string) => {
    const cmd = (customCmd ?? cliInput).trim();
    if (!cmd) return;
    setCliInput(cmd);
    setCliRunning(true);
    try {
      const res = await fetch('/api/chefai/skill-pipeline', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          stage: 'cli',
          command: cmd,
          topic: videoTitle,
          cuisine: selectedRecipe.cuisine,
          language: targetLanguage,
          strictVegetarian,
          format: videoFormat,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `HTTP ${res.status} skill CLI execution failed`);
      }
      setCliLogs((prev) => [
        { cmd, output: String(data.output || 'Command completed.') },
        ...prev,
      ]);
    } catch (err: any) {
      setCliLogs((prev) => [
        {
          cmd,
          output: err?.message || 'Unable to execute CLI command.',
          isError: true,
        },
        ...prev,
      ]);
    } finally {
      setCliRunning(false);
    }
  };

  const updateSegmentField = (
    id: string,
    field: keyof ScriptSegment,
    value: string | number
  ) => {
    setSegments((prev) =>
      prev.map((seg) => (seg.id === id ? { ...seg, [field]: value } : seg))
    );
  };

  const renderStatusIndicator = (status: StageStatus) => {
    if (status === 'completed') {
      return <span className="text-[11px] font-mono font-semibold text-emerald-400">DONE</span>;
    }
    if (status === 'running') {
      return <span className="text-[11px] font-mono font-semibold text-amber-400">RUNNING</span>;
    }
    if (status === 'warning') {
      return <span className="text-[11px] font-mono font-semibold text-amber-300">REVIEW</span>;
    }
    if (status === 'error') {
      return <span className="text-[11px] font-mono font-semibold text-rose-400">ERROR</span>;
    }
    return <span className="text-[11px] font-mono text-slate-500">READY</span>;
  };

  return (
    <div className="h-full flex flex-col bg-[#0d0f13] text-slate-100 overflow-hidden select-none">
      {/* Top Studio Header */}
      <header className="shrink-0 border-b border-slate-800/90 bg-[#12151c] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg border border-slate-800 bg-[#181c26] hover:bg-slate-800 text-slate-300 transition-colors"
              title="Back to TrueArtAvatar SocialFX"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center shrink-0">
            <ChefHat className="w-5 h-5 text-amber-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>TrueArtAvatar SocialFX</span>
              <span>/</span>
              <span className="text-amber-400 font-medium">YouTube Automation Skill</span>
            </div>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white truncate">
              TrueArtAvatar ChefAI Studio
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {safeChannelHref && (
            <a
              href={safeChannelHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-[#161a23] hover:border-slate-700 text-xs text-slate-300 font-mono transition-colors"
            >
              <PlaySquare className="w-3.5 h-3.5 text-rose-400" />
              <span>{channelHandle}</span>
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </a>
          )}

          <select
            value={targetLanguage}
            onChange={(e) => handleLanguageSwitch(e.target.value)}
            aria-label="Target Narration Language"
            className="px-2.5 py-1.5 rounded-lg border border-slate-800 bg-[#161a23] text-xs font-medium text-slate-200 focus:outline-none focus:border-amber-500"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <button
            onClick={() => setStrictVegetarian((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              strictVegetarian
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-800 bg-[#161a23] text-slate-400'
            }`}
          >
            {strictVegetarian ? '100% Vegetarian Guard: ON' : 'Dietary Guard: OFF'}
          </button>

          <button
            onClick={runFullEightStagePipeline}
            disabled={isRunningPipeline}
            className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isRunningPipeline ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{isRunningPipeline ? 'Running 8 Stages...' : 'Run 8-Stage Pipeline'}</span>
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="shrink-0 border-b border-slate-800/80 bg-[#101319] px-5 flex items-center gap-1 overflow-x-auto">
        {[
          { id: 'pipeline', label: 'Pipeline (8 Stages)', icon: Layers },
          { id: 'skill_spec', label: 'Skill Spec (SKILL.md)', icon: FileCode2 },
          { id: 'script_srt', label: 'Script & SRT', icon: FileText },
          { id: 'ffmpeg_render', label: 'FFmpeg & Drafts', icon: Clapperboard },
          { id: 'packaging_compliance', label: 'Packaging & Compliance', icon: ShieldCheck },
          { id: 'cli', label: 'Skills CLI (/yt-*)', icon: Terminal },
          { id: 'analytics', label: 'Retention & Published', icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ChefStudioTab)}
              className={`px-3.5 py-2.5 text-xs font-medium border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                isActive
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Workspace Body */}
      <div className="flex-1 overflow-y-auto p-5">
        {/* TAB 1: 8-STAGE PIPELINE */}
        {activeTab === 'pipeline' && (
          <div className="max-w-7xl mx-auto grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Left Column: Stage Sequence + Research Selector */}
            <div className="xl:col-span-7 space-y-5">
              {/* Stage Progress Grid */}
              <section className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      YouTube Automation Workflow Stages
                    </h2>
                    <p className="text-xs text-slate-400">
                      Sequential SOP verification gates from outlier discovery to retention analytics.
                    </p>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-400">
                    {ffmpegSpec.resolution} · {compiledSrt.cues.length} cues ·{' '}
                    {complianceItems.filter((c) => c.passed).length}/6 gates
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PIPELINE_STAGE_META.map((stage) => {
                    const status = stageStatuses[stage.id];
                    return (
                      <div
                        key={stage.id}
                        className="rounded-lg border border-slate-800 bg-[#101319] px-3 py-2.5 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-100 truncate">
                            {stage.label}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">{stage.summary}</div>
                        </div>
                        {renderStatusIndicator(status)}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Stage 1: Outlier Discovery Controls */}
              <section className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Stage 1: Outlier Recipe Research (&gt;= 3.0x Baseline)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Ranks concepts by outlier multiplier and estimated culinary ad RPM.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleFormatSwitch('9:16_shorts')}
                      className={`px-2.5 py-1 rounded border text-xs font-mono ${
                        videoFormat === '9:16_shorts'
                          ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                          : 'border-slate-800 bg-[#101319] text-slate-400'
                      }`}
                    >
                      9:16 Shorts
                    </button>
                    <button
                      onClick={() => handleFormatSwitch('16:9_longform')}
                      className={`px-2.5 py-1 rounded border text-xs font-mono ${
                        videoFormat === '16:9_longform'
                          ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                          : 'border-slate-800 bg-[#101319] text-slate-400'
                      }`}
                    >
                      16:9 Feature
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={nicheQuery}
                    onChange={(e) => setNicheQuery(e.target.value)}
                    placeholder="Target culinary niche (e.g. Indian Street Food, High-Protein Vegan)..."
                    className="flex-1 rounded-lg border border-slate-800 bg-[#0d0f13] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    onClick={handleDiscoverOutliers}
                    disabled={isDiscovering}
                    className="px-3.5 py-2 rounded-lg border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {isDiscovering ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Search className="w-3.5 h-3.5" />
                    )}
                    <span>Discover Outliers</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={recipeUrlInput}
                    onChange={(e) => setRecipeUrlInput(e.target.value)}
                    placeholder="Or paste existing recipe / video URL to ingest into vegetarian template..."
                    className="flex-1 rounded-lg border border-slate-800 bg-[#0d0f13] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    onClick={handleIngestRecipeUrl}
                    className="px-3.5 py-2 rounded-lg border border-slate-700 bg-[#181c26] hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Ingest URL</span>
                  </button>
                </div>

                {researchError && (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{researchError}</span>
                  </div>
                )}

                <div className="space-y-2">
                  {candidates.map((item) => {
                    const active = selectedRecipe.id === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => selectRecipeCandidate(item)}
                        className={`w-full text-left rounded-lg border p-3 transition-colors ${
                          active
                            ? 'border-amber-500/60 bg-amber-500/10'
                            : 'border-slate-800 bg-[#101319] hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white">{item.title}</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {item.cuisine} · {item.dietaryTag} · {item.hookAngle}
                            </div>
                          </div>
                          <div className="shrink-0 text-right font-mono tabular-nums">
                            <div className="text-xs font-semibold text-amber-400">
                              {item.outlierMultiplier.toFixed(1)}x outlier
                            </div>
                            <div className="text-[11px] text-slate-400">
                              ${item.estimatedRpmUsd.toFixed(2)} RPM
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right Column: Live Video Composition Preview & Trace */}
            <div className="xl:col-span-5 space-y-5">
              <section className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">
                    Live Frame & Caption Composition
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {ffmpegSpec.resolution}
                  </span>
                </div>

                {/* Aspect-Accurate Composition Viewport (SVG / CSS, zero external stock URLs) */}
                <div className="flex justify-center bg-[#090b0f] rounded-lg border border-slate-800/80 p-4">
                  <div
                    className={`relative overflow-hidden rounded-lg border border-slate-700/80 bg-gradient-to-br ${selectedRecipe.accentPalette} flex flex-col justify-between p-4 ${
                      videoFormat === '9:16_shorts'
                        ? 'w-[220px] h-[390px]'
                        : 'w-full max-w-[440px] aspect-video'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-300">
                      <span>{selectedRecipe.dietaryTag.toUpperCase()}</span>
                      <span>{targetLanguage.toUpperCase()}</span>
                    </div>

                    <div className="my-auto text-center space-y-2">
                      <div className="mx-auto w-12 h-12 rounded-full border border-amber-400/40 bg-amber-500/15 flex items-center justify-center">
                        <ChefHat className="w-6 h-6 text-amber-300" />
                      </div>
                      <div className="text-lg font-extrabold tracking-tight text-white drop-shadow">
                        {thumbnailOverlayText || '12 MIN METHOD'}
                      </div>
                      <p className="text-[11px] text-slate-200 line-clamp-2 px-1">
                        {segments[0]?.bRollPrompt}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="rounded bg-black/75 border border-white/15 px-2.5 py-1.5 text-center text-[11px] font-semibold text-amber-200">
                        {compiledSrt.cues[0]?.text || 'Stop steaming soggy edges...'}
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>{targetLufs} LUFS</span>
                        <span>BGM {bgmDuckingDb}dB</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Telemetry Metrics */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="rounded-lg border border-slate-800 bg-[#101319] p-2.5">
                    <div className="text-[11px] text-slate-400">Title Length</div>
                    <div className="text-sm font-mono tabular-nums font-semibold text-white">
                      {packagingReport.titleLength}/65
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#101319] p-2.5">
                    <div className="text-[11px] text-slate-400">SRT Cues</div>
                    <div className="text-sm font-mono tabular-nums font-semibold text-white">
                      {compiledSrt.cues.length}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#101319] p-2.5">
                    <div className="text-[11px] text-slate-400">Compliance</div>
                    <div
                      className={`text-sm font-mono tabular-nums font-semibold ${
                        complianceAllPassed ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {complianceItems.filter((c) => c.passed).length}/6
                    </div>
                  </div>
                </div>
              </section>

              {/* Execution Trace Log */}
              <section className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Skill Execution Trace
                  </h2>
                  <button
                    onClick={() => handleCopy('trace', pipelineLogs.join('\n'))}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedKey === 'trace' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>Copy</span>
                  </button>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#090b0f] p-3 font-mono text-[11px] text-slate-300 space-y-1 max-h-48 overflow-y-auto">
                  {pipelineLogs.map((line, i) => (
                    <div key={i} className="leading-relaxed">
                      {line}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* TAB 2: SKILL SPEC (SKILL.MD & COMPANION SCRIPTS) */}
        {activeTab === 'skill_spec' && (
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-6 rounded-xl border border-slate-800/90 bg-[#14171f] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    TrueArtAvatar ChefAI SKILL.md
                  </h2>
                  <p className="text-xs text-slate-400">
                    YAML frontmatter, MCP tools, dependencies & 8-stage SOP specification.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy('skillmd', skillMarkdown)}
                    className="px-2.5 py-1.5 rounded border border-slate-700 bg-[#181c26] hover:bg-slate-800 text-xs flex items-center gap-1"
                  >
                    {copiedKey === 'skillmd' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>Copy</span>
                  </button>
                  <button
                    onClick={() => downloadTextFile('SKILL.md', skillMarkdown, 'text/markdown')}
                    className="px-2.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export SKILL.md</span>
                  </button>
                </div>
              </div>
              <pre className="flex-1 rounded-lg border border-slate-800 bg-[#090b0f] p-3.5 font-mono text-xs text-slate-200 overflow-auto max-h-[540px] whitespace-pre-wrap">
                {skillMarkdown}
              </pre>
            </section>

            <section className="lg:col-span-6 rounded-xl border border-slate-800/90 bg-[#14171f] p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Companion Automation Scripts Bundle
                  </h2>
                  <p className="text-xs text-slate-400">
                    Modular Python pipeline stages mapped to TrueArtAvatar ChefAI endpoints.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(activeCompanionScript, companionScriptCode)}
                    className="px-2.5 py-1.5 rounded border border-slate-700 bg-[#181c26] hover:bg-slate-800 text-xs flex items-center gap-1"
                  >
                    {copiedKey === activeCompanionScript ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>Copy</span>
                  </button>
                  <button
                    onClick={() =>
                      downloadTextFile(activeCompanionScript, companionScriptCode, 'text/x-python')
                    }
                    className="px-2.5 py-1.5 rounded border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-semibold text-xs flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download {activeCompanionScript}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {COMPANION_SCRIPTS.map((name) => (
                  <button
                    key={name}
                    onClick={() => setActiveCompanionScript(name)}
                    className={`px-2.5 py-1 rounded border text-xs font-mono ${
                      activeCompanionScript === name
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                        : 'border-slate-800 bg-[#101319] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>

              <pre className="flex-1 rounded-lg border border-slate-800 bg-[#090b0f] p-3.5 font-mono text-xs text-emerald-300/90 overflow-auto max-h-[480px] whitespace-pre">
                {companionScriptCode}
              </pre>
            </section>
          </div>
        )}

        {/* TAB 3: SCRIPT & SRT */}
        {activeTab === 'script_srt' && (
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Stage 2: Retention-Paced Script & SSML Editor
                  </h2>
                  <p className="text-xs text-slate-400">
                    0-5s cold open + midpoint open loop + [pause]/[emphasis] voice cues.
                  </p>
                </div>
                <button
                  onClick={handleGenerateAiScript}
                  disabled={isGeneratingScript}
                  className="px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-semibold flex items-center gap-1.5"
                >
                  {isGeneratingScript ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Regenerate with ChefAI</span>
                </button>
              </div>

              {scriptError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{scriptError}</span>
                </div>
              )}

              <div className="space-y-3">
                {segments.map((seg) => (
                  <div
                    key={seg.id}
                    className="rounded-lg border border-slate-800 bg-[#101319] p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-amber-300">{seg.section}</span>
                      <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-400">
                        <span>
                          {seg.startSec}s – {seg.endSec}s
                        </span>
                        <span>·</span>
                        <span>{seg.onScreenText}</span>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={seg.narration}
                      onChange={(e) => updateSegmentField(seg.id, 'narration', e.target.value)}
                      className="w-full rounded border border-slate-800 bg-[#090b0f] px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400">
                      <div>
                        <span className="text-slate-500">SSML Pacing:</span> {seg.ssmlNotes}
                      </div>
                      <div>
                        <span className="text-slate-500">B-Roll:</span> {seg.bRollPrompt}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Right: Stage 3 Neural Voiceover & Compiled .SRT */}
            <section className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Stage 3: Neural Voiceover Synthesis
                    </h2>
                    <p className="text-xs text-slate-400">
                      Generates real audio via server TTS endpoint.
                    </p>
                  </div>
                  <Mic2 className="w-4 h-4 text-amber-400" />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedVoice}
                    onChange={(e) => setSelectedVoice(e.target.value)}
                    aria-label="TTS Voice"
                    className="flex-1 rounded-lg border border-slate-800 bg-[#0d0f13] px-3 py-2 text-xs text-slate-100"
                  >
                    {VOICES.map((v) => (
                      <option key={v} value={v}>
                        Voice: {v}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleSynthesizeVoiceover}
                    disabled={isSynthesizingVoice}
                    className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
                  >
                    {isSynthesizingVoice ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>Synthesize Voice</span>
                  </button>
                </div>

                {voiceError && (
                  <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                    {voiceError}
                  </div>
                )}

                {voiceAudioUrl && (
                  <audio controls src={voiceAudioUrl} className="w-full h-9" />
                )}
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Word-Timed Subtitles (.SRT)
                    </h2>
                    <p className="text-xs text-slate-400 font-mono tabular-nums">
                      {compiledSrt.cues.length} cues · Max 7 words/cue
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy('srt', compiledSrt.srtText)}
                      className="px-2.5 py-1 rounded border border-slate-700 bg-[#181c26] text-xs flex items-center gap-1"
                    >
                      {copiedKey === 'srt' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copy</span>
                    </button>
                    <button
                      onClick={() => downloadTextFile('captions.srt', compiledSrt.srtText)}
                      className="px-2.5 py-1 rounded border border-amber-500/40 bg-amber-500/15 text-amber-300 text-xs font-semibold flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>.SRT</span>
                    </button>
                  </div>
                </div>
                <pre className="rounded-lg border border-slate-800 bg-[#090b0f] p-3 font-mono text-[11px] text-slate-300 max-h-72 overflow-y-auto whitespace-pre-wrap">
                  {compiledSrt.srtText}
                </pre>
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: FFMPEG & DRAFTS */}
        {activeTab === 'ffmpeg_render' && (
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Stage 4: Multi-Track FFmpeg Mastering Graph
                  </h2>
                  <p className="text-xs text-slate-400">
                    EBU R128 loudness normalization, BGM attenuation & subtitle burn-in filtergraph.
                  </p>
                </div>
                <Sliders className="w-4 h-4 text-amber-400" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-lg border border-slate-800 bg-[#101319] p-3 space-y-1.5">
                  <div className="text-xs text-slate-400">Target Geometry</div>
                  <select
                    value={videoFormat}
                    onChange={(e) => handleFormatSwitch(e.target.value as VideoFormatMode)}
                    className="w-full rounded border border-slate-700 bg-[#090b0f] px-2.5 py-1.5 text-xs font-mono text-white"
                  >
                    <option value="9:16_shorts">1080x1920 (9:16 Shorts)</option>
                    <option value="16:9_longform">1920x1080 (16:9 Widescreen)</option>
                  </select>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#101319] p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">BGM Ducking</span>
                    <span className="font-mono tabular-nums text-amber-300">{bgmDuckingDb} dB</span>
                  </div>
                  <input
                    type="range"
                    min={-28}
                    max={-12}
                    step={1}
                    value={bgmDuckingDb}
                    onChange={(e) => setBgmDuckingDb(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#101319] p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Voice Loudness</span>
                    <span className="font-mono tabular-nums text-amber-300">{targetLufs} LUFS</span>
                  </div>
                  <select
                    value={targetLufs}
                    onChange={(e) => setTargetLufs(Number(e.target.value))}
                    className="w-full rounded border border-slate-700 bg-[#090b0f] px-2.5 py-1.5 text-xs font-mono text-white"
                  >
                    <option value={-14}>-14 LUFS (YouTube Standard)</option>
                    <option value={-16}>-16 LUFS (Mobile Podcast)</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={burnSubtitles}
                  onChange={(e) => setBurnSubtitles(e.target.checked)}
                  className="accent-amber-500"
                />
                <span>Hard-burn styled .SRT captions directly into video frames</span>
              </label>

              <div className="space-y-1.5">
                {ffmpegSpec.filterGraphSummary.map((line, i) => (
                  <div
                    key={i}
                    className="rounded border border-slate-800 bg-[#101319] px-3 py-2 text-xs text-slate-300"
                  >
                    {line}
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">
                    Compiled FFmpeg Command
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy('ffmpeg', ffmpegSpec.command)}
                      className="px-2.5 py-1 rounded border border-slate-700 bg-[#181c26] text-xs flex items-center gap-1"
                    >
                      {copiedKey === 'ffmpeg' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copy Command</span>
                    </button>
                    <button
                      onClick={handleSaveDraft}
                      className="px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save to Draft Folder</span>
                    </button>
                  </div>
                </div>
                <pre className="rounded-lg border border-slate-800 bg-[#090b0f] p-3 font-mono text-xs text-cyan-300/90 overflow-x-auto">
                  {ffmpegSpec.command}
                </pre>
              </div>
            </section>

            {/* Right: Draft Folder */}
            <section className="lg:col-span-5 rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">Draft Project Folder</h2>
                  <p className="text-xs text-slate-400">
                    Queued culinary renders ready for packaging audit.
                  </p>
                </div>
                <FolderOpen className="w-4 h-4 text-amber-400" />
              </div>

              <div className="space-y-2.5">
                {draftProjects.map((draft) => (
                  <div
                    key={draft.id}
                    className="rounded-lg border border-slate-800 bg-[#101319] p-3 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-semibold text-white">{draft.title}</div>
                      <span className="text-[11px] font-mono text-amber-300 shrink-0">
                        {draft.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {draft.cuisine} · {draft.language} · {draft.format} · {draft.segmentsCount}{' '}
                      scenes · {draft.createdAt}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 5: PACKAGING & COMPLIANCE */}
        {activeTab === 'packaging_compliance' && (
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Packaging Linter + A/B Variants */}
            <section className="lg:col-span-6 rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Stage 5: CTR Packaging Linter & A/B Variants
                </h2>
                <p className="text-xs text-slate-400">
                  Enforces &lt;= 65 char titles, 52-char mobile framing, and 2–4 word thumbnail hooks.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-300">Video Title</span>
                    <span
                      className={`font-mono tabular-nums ${
                        packagingReport.titleStatus === 'optimal'
                          ? 'text-emerald-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {packagingReport.titleLength} chars ({packagingReport.titleStatus})
                    </span>
                  </div>
                  <input
                    type="text"
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0d0f13] px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="text-[11px] text-slate-400 mt-1">
                    Mobile preview:{' '}
                    <span className="text-slate-200">{packagingReport.mobileTruncatedPreview}</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-300">Thumbnail Text Overlay (2-4 words)</span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {packagingReport.thumbnailTextWordCount} words
                    </span>
                  </div>
                  <input
                    type="text"
                    value={thumbnailOverlayText}
                    onChange={(e) => setThumbnailOverlayText(e.target.value.toUpperCase())}
                    className="w-full rounded-lg border border-slate-800 bg-[#0d0f13] px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {packagingReport.warnings.length > 0 && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 space-y-1">
                  {packagingReport.warnings.map((w, idx) => (
                    <div key={idx} className="text-xs text-amber-200">
                      • {w}
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-300">
                  3 A/B Title & Thumbnail Hypotheses
                </div>
                {packagingReport.abVariants.map((variant) => (
                  <div
                    key={variant.label}
                    className="rounded-lg border border-slate-800 bg-[#101319] p-3 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="text-[11px] font-mono text-amber-400">{variant.label}</div>
                      <div className="text-xs font-semibold text-white mt-0.5">{variant.title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Overlay: <span className="font-mono text-slate-200">{variant.thumbnailText}</span> ·{' '}
                        {variant.angle}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setVideoTitle(variant.title);
                        setThumbnailOverlayText(variant.thumbnailText);
                      }}
                      className="shrink-0 px-2.5 py-1 rounded border border-slate-700 bg-[#181c26] hover:bg-slate-800 text-xs text-slate-200"
                    >
                      Apply
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Right: Compliance Audit + Data API v3 Publish */}
            <section className="lg:col-span-6 space-y-4">
              <div className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Stage 6: YouTube Inauthentic Content Policy Gate
                    </h2>
                    <p className="text-xs text-slate-400">
                      Ensures transformative commentary, audio safety, and synthetic disclosure.
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      complianceAllPassed ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {complianceAllPassed ? 'ALL PASSED' : 'ACTION NEEDED'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-slate-300 py-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={containsSyntheticMedia}
                      onChange={(e) => setContainsSyntheticMedia(e.target.checked)}
                      className="accent-amber-500"
                    />
                    <span>Disclose containsSyntheticMedia</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasHumanEditedScript}
                      onChange={(e) => setHasHumanEditedScript(e.target.checked)}
                      className="accent-amber-500"
                    />
                    <span>Human-reviewed creative script</span>
                  </label>
                </div>

                <div className="space-y-2">
                  {complianceItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-800 bg-[#101319] px-3 py-2 flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-medium text-white">{item.rule}</div>
                        <div className="text-[11px] text-slate-400">{item.detail}</div>
                      </div>
                      <span
                        className={`text-[11px] font-mono font-semibold shrink-0 ${
                          item.passed ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {item.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Stage 7: Data API v3 & MCP Upload Payload
                    </h2>
                    <p className="text-xs text-slate-400">
                      Tool: {uploadPayload.mcpTool} -&gt; {uploadPayload.followUpTool}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={privacyStatus}
                      onChange={(e) =>
                        setPrivacyStatus(e.target.value as 'unlisted' | 'private' | 'public')
                      }
                      className="rounded border border-slate-700 bg-[#0d0f13] px-2.5 py-1.5 text-xs font-mono text-white"
                    >
                      <option value="unlisted">unlisted (recommended)</option>
                      <option value="private">private</option>
                      <option value="public">public</option>
                    </select>
                    <button
                      onClick={handleStagePublishRecord}
                      className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
                    >
                      <CloudUpload className="w-3.5 h-3.5" />
                      <span>Stage Publish</span>
                    </button>
                  </div>
                </div>
                <pre className="rounded-lg border border-slate-800 bg-[#090b0f] p-3 font-mono text-[11px] text-slate-300 max-h-52 overflow-auto">
                  {JSON.stringify(uploadPayload, null, 2)}
                </pre>
              </div>
            </section>
          </div>
        )}

        {/* TAB 6: SKILLS CLI */}
        {activeTab === 'cli' && (
          <div className="max-w-5xl mx-auto rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  TrueArtAvatar ChefAI Slash-Command Runner
                </h2>
                <p className="text-xs text-slate-400">
                  Run /yt-research, /yt-script, /yt-package, /yt-ffmpeg, /yt-compliance, /yt-retention, or /yt-upload.
                </p>
              </div>
              <Terminal className="w-4 h-4 text-amber-400" />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CLI_QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => runCliCommand(cmd)}
                  disabled={cliRunning}
                  className="px-2.5 py-1 rounded border border-slate-800 bg-[#101319] hover:border-amber-500/40 text-[11px] font-mono text-slate-300 hover:text-amber-300 transition-colors"
                >
                  {cmd.split(' ')[0]}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCliCommand();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                placeholder="/yt-script ..."
                className="flex-1 rounded-lg border border-slate-800 bg-[#090b0f] px-3 py-2 font-mono text-xs text-slate-100 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                disabled={cliRunning}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
              >
                {cliRunning ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Code2 className="w-3.5 h-3.5" />
                )}
                <span>Execute</span>
              </button>
            </form>

            <div className="space-y-3 max-h-[460px] overflow-y-auto">
              {cliLogs.map((entry, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg border p-3 font-mono text-xs ${
                    entry.isError
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                      : 'border-slate-800 bg-[#090b0f] text-slate-200'
                  }`}
                >
                  <div className="text-amber-400 mb-1.5">$ {entry.cmd}</div>
                  <div className="whitespace-pre-wrap text-[11px] leading-relaxed">
                    {entry.output}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: RETENTION & PUBLISHED */}
        {activeTab === 'analytics' && (
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Retention Curve */}
            <section className="lg:col-span-6 rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Stage 8: Audience Retention Curve & Drop-Off Diagnostics
                </h2>
                <p className="text-xs text-slate-400">
                  Evaluates 0-5s visual hook retention and midpoint open-loop stability.
                </p>
              </div>

              <div className="space-y-3">
                {DEFAULT_RETENTION_CURVE.map((point) => (
                  <div
                    key={point.timestamp}
                    className="rounded-lg border border-slate-800 bg-[#101319] p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{point.label}</span>
                      <span className="font-mono tabular-nums text-amber-400">
                        {point.audiencePercent}% retained
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-amber-500"
                        style={{ width: `${point.audiencePercent}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-400">{point.diagnostic}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Channel Binding & Published History */}
            <section className="lg:col-span-6 space-y-4">
              <div className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Target YouTube Channel Binding
                    </h2>
                    <p className="text-xs text-slate-400">
                      Synchronized with SKILL.md channel_target & Data API v3 upload queue.
                    </p>
                  </div>
                  <Globe className="w-4 h-4 text-amber-400" />
                </div>
                <input
                  type="url"
                  value={channelUrl}
                  onChange={(e) => setChannelUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-[#090b0f] px-3 py-2 font-mono text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#14171f] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">
                    Staged & Published Video Records
                  </h2>
                  <Film className="w-4 h-4 text-amber-400" />
                </div>

                <div className="space-y-2.5">
                  {publishedVideos.map((vid) => (
                    <div
                      key={vid.id}
                      className="rounded-lg border border-slate-800 bg-[#101319] p-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{vid.title}</div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {vid.cuisine} · {vid.language} · {vid.format} · {vid.privacyStatus} ·{' '}
                          {vid.publishedAt}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate mt-0.5">
                          {vid.youtubeUrl}
                        </div>
                      </div>
                      <button
                        onClick={() => handleCopy(vid.id, vid.youtubeUrl)}
                        className="shrink-0 px-2.5 py-1 rounded border border-slate-700 bg-[#181c26] hover:bg-slate-800 text-xs flex items-center gap-1"
                      >
                        {copiedKey === vid.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Copy URL</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default AutonomousCookingStudio;
