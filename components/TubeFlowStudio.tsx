import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowLeft,
  FileText,
  Mic,
  Image as ImageIcon,
  Film,
  Calendar,
  Sparkles,
  Download,
  Copy,
  Check,
  Play,
  Square,
  Scissors,
  ShieldAlert,
  CheckSquare,
  Layers,
  Plus,
  Trash2,
  Upload,
  Sliders,
  Volume2,
} from 'lucide-react';
import { ChatMode } from '../types';
import { pcmBase64ToWavBlobUrl } from '../utils/musicAudioEngine';

interface TubeFlowStudioProps {
  onBack?: () => void;
  onNavigate?: (mode: ChatMode) => void;
}

type WorkflowStep = 'script' | 'voice' | 'visuals' | 'assemble' | 'publish';
type FormatMode = 'shorts_9_16' | 'long_16_9';
type MotionStyle = 'zoom_in' | 'pan_right' | 'pan_left' | 'static';
type CaptionTheme = 'bold_white' | 'highlight_amber' | 'clean_slate';

interface SceneVisualCard {
  id: string;
  sceneNumber: number;
  narrationExcerpt: string;
  visualPrompt: string;
  motion: MotionStyle;
  durationSec: number;
  imageUrl: string;
  sourceLabel: string;
  isGenerating?: boolean;
}

interface CaptionCue {
  id: string;
  index: number;
  startSec: number;
  endSec: number;
  text: string;
}

interface RepurposedClip {
  id: string;
  title: string;
  timeWindow: string;
  hookLine: string;
  viralityNote: string;
}

interface ScheduledUpload {
  id: string;
  title: string;
  format: FormatMode;
  publishDate: string;
  publishTime: string;
  discloseAlteredMedia: boolean;
  originalityChecked: boolean;
  status: 'Queued' | 'Ready';
}

const PRESET_NICHES = [
  'Finance & Personal Wealth',
  'Hidden History Facts',
  'AI & Tech Explainers',
  'Motivational Stoic Stories',
  'Productivity & Career Growth',
];

const SAMPLE_COMPETITOR_TRANSCRIPTS: Record<string, string> = {
  'Hidden History Facts':
    "In 1912, a tiny error on a telegraph sheet changed naval history forever. Everyone assumes the ship lacked lifeboats—but the real failure happened three hours earlier in a locked radio cabin. Watch closely at what the junior operator ignored at 9:40 PM, because three decisions in that single room explain the entire disaster.",
  'AI & Tech Explainers':
    "Stop paying fifty dollars a month for bloated software stacks when five specialized tools can run cleanly from one script. Most builders start by designing visuals first, and that single mistake slows down their entire pipeline. Here is the exact 5-step sequence top automation engineers use to ship daily content in under forty minutes.",
  'Finance & Personal Wealth':
    "Why do two people earning the exact same salary end up ten years apart financially? It has almost nothing to do with skipping coffee. The real multiplier hides inside automated cash routing on day one of every paycheck—and almost nobody sets up the third bucket.",
};

const STACK_REFERENCE_TABLE = [
  {
    step: '01',
    stage: 'Niche & Scripting',
    engine: 'TrueArtAvatar ScriptCore',
    freeTierFeature: 'Deconstructs competitor hooks, builds retention scripts & copy-paste niche prompts',
  },
  {
    step: '02',
    stage: 'AI Voiceover',
    engine: 'TrueArtAvatar VoiceTTS',
    freeTierFeature: '10,000-char monthly tracker + unlimited neural studio WAV export & pace tuning',
  },
  {
    step: '03',
    stage: 'Visuals & B-Roll',
    engine: 'TrueArtAvatar WhiskArt + StockVault',
    freeTierFeature: 'Consistent AI scene generation alongside royalty-free B-roll stock search',
  },
  {
    step: '04',
    stage: 'Video Assembly',
    engine: 'TrueArtAvatar CutLine',
    freeTierFeature: 'Watermark-free canvas timeline, zoom/pan motion, auto-captions & .srt/.webm export',
  },
  {
    step: '05',
    stage: 'Thumbnails & Schedule',
    engine: 'TrueArtAvatar ThumbCraft + ClipSplit',
    freeTierFeature: '3–4 word high-contrast PNG thumbnail maker, 9:16 clip repurposer & batch .ics scheduler',
  },
];

const VOICE_OPTIONS = [
  { id: 'Zephyr', label: 'Zephyr — Crisp Storyteller', style: 'High-retention documentary narrator' },
  { id: 'Puck', label: 'Puck — High-Energy Hooks', style: 'Punchy fast-paced short-form host' },
  { id: 'Charon', label: 'Charon — Deep Cinematic', style: 'Measured authoritative documentary voice' },
  { id: 'Kore', label: 'Kore — Clear Explainer', style: 'Friendly, articulate educational guide' },
  { id: 'Fenrir', label: 'Fenrir — Finance & Tech', style: 'Focused executive analyst cadence' },
];

const DEFAULT_SCENES: SceneVisualCard[] = [
  {
    id: 'sc-1',
    sceneNumber: 1,
    narrationExcerpt: 'Most creators waste ten hours a week doing manual edits that an automated pipeline handles cleanly.',
    visualPrompt: 'Dark studio desk with glowing dual monitors showing minimalist video timeline curves, moody cyan rim light, photorealistic',
    motion: 'zoom_in',
    durationSec: 4,
    imageUrl: '',
    sourceLabel: 'Pending Visual',
  },
  {
    id: 'sc-2',
    sceneNumber: 2,
    narrationExcerpt: 'Start by analyzing why a top competitor hook locks attention in the first three seconds.',
    visualPrompt: 'Abstract geometric waveform transforming into structured storyboard frames on dark slate glass, editorial studio photography',
    motion: 'pan_right',
    durationSec: 4,
    imageUrl: '',
    sourceLabel: 'Pending Visual',
  },
  {
    id: 'sc-3',
    sceneNumber: 3,
    narrationExcerpt: 'Pair paced voiceover audio with consistent visual scenes and crisp on-screen auto-captions.',
    visualPrompt: 'Vertical cinema frame preview with clean bold typography caption bar and subtle ambient lighting, crisp minimal aesthetic',
    motion: 'pan_left',
    durationSec: 4,
    imageUrl: '',
    sourceLabel: 'Pending Visual',
  },
];

function formatSrtTimestamp(sec: number): string {
  const whole = Math.floor(sec);
  const ms = Math.round((sec - whole) * 1000);
  const hrs = Math.floor(whole / 3600);
  const mins = Math.floor((whole % 3600) / 60);
  const secs = whole % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function buildSrtFromCues(cues: CaptionCue[]): string {
  return cues
    .map(
      (c, i) =>
        `${i + 1}\n${formatSrtTimestamp(c.startSec)} --> ${formatSrtTimestamp(c.endSec)}\n${c.text}\n`
    )
    .join('\n');
}

function splitScriptToCues(script: string, totalDurationSec: number): CaptionCue[] {
  const words = script.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0) return [];
  const chunkSize = 5;
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(' '));
  }
  const perChunk = Math.max(1.2, totalDurationSec / chunks.length);
  return chunks.map((text, idx) => ({
    id: `cue-${idx}`,
    index: idx + 1,
    startSec: Number((idx * perChunk).toFixed(2)),
    endSec: Number(((idx + 1) * perChunk).toFixed(2)),
    text,
  }));
}

function base64SpeechToUrl(base64Data: string, mimeType?: string): string {
  if (!base64Data) return '';
  if (base64Data.startsWith('UklGR') || (mimeType && mimeType.toLowerCase().includes('wav'))) {
    const bin = atob(base64Data);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
  }
  return pcmBase64ToWavBlobUrl(base64Data, 24000);
}

function downloadFile(content: string | Blob, filename: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const TubeFlowStudio: React.FC<TubeFlowStudioProps> = ({ onBack, onNavigate }) => {
  const [activeStep, setActiveStep] = useState<WorkflowStep>('script');
  const [niche, setNiche] = useState<string>('AI & Tech Explainers');
  const [customNiche, setCustomNiche] = useState<string>('');
  const [formatMode, setFormatMode] = useState<FormatMode>('shorts_9_16');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Step 1: Competitor Analysis & Retention Script
  const [competitorTranscript, setCompetitorTranscript] = useState<string>(
    SAMPLE_COMPETITOR_TRANSCRIPTS['AI & Tech Explainers']
  );
  const [topicAngle, setTopicAngle] = useState<string>(
    '5-Step Free AI Faceless Channel Stack That Runs Without Paid Subscriptions'
  );
  const [hookAnalysis, setHookAnalysis] = useState<string>('');
  const [scriptText, setScriptText] = useState<string>(
    'Most creators spend thousands before publishing ten videos, yet the fastest faceless channels chain five zero-cost tools together in one disciplined sequence. First, deconstruct why top hooks lock attention in three seconds—then write an original narrative instead of recycling generic clips. Next, generate paced narration audio, pair dynamic scene visuals with subtle motion, burn clean auto-captions, and finish with a bold three-word thumbnail. Follow every step cleanly and stay compliant on altered media disclosures from day one.'
  );
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);

  // Step 2: Voiceover & Free Allowance Meter
  const [selectedVoice, setSelectedVoice] = useState<string>('Zephyr');
  const [voiceSpeed, setVoiceSpeed] = useState<number>(1.0);
  const [voiceAudioUrl, setVoiceAudioUrl] = useState<string>('');
  const [isGeneratingVoice, setIsGeneratingVoice] = useState<boolean>(false);
  const [monthlyCharsUsed, setMonthlyCharsUsed] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('trueart_tubeflow_chars_used') || '1240');
    } catch {
      return 1240;
    }
  });

  // Step 3: Scene Visuals & B-Roll
  const [scenes, setScenes] = useState<SceneVisualCard[]>(DEFAULT_SCENES);
  const [isFetchingBroll, setIsFetchingBroll] = useState<boolean>(false);

  // Step 4: Auto-Caption Assembly Canvas & Video Recorder
  const [captionTheme, setCaptionTheme] = useState<CaptionTheme>('highlight_amber');
  const [cues, setCues] = useState<CaptionCue[]>(() => splitScriptToCues(scriptText, 12));
  const [isPlayingPreview, setIsPlayingPreview] = useState<boolean>(false);
  const [isRecordingWebm, setIsRecordingWebm] = useState<boolean>(false);
  const [recordedWebmUrl, setRecordedWebmUrl] = useState<string>('');
  const [previewTimeSec, setPreviewTimeSec] = useState<number>(0);

  // Step 5: Thumbnail, Repurposer, Batch Scheduler & Policy Compliance
  const [thumbHeadline, setThumbHeadline] = useState<string>('ZERO COST STACK');
  const [thumbPrompt, setThumbPrompt] = useState<string>(
    'Dramatic studio desk setup with glowing cyan holo display and camera rig, dark moody high-contrast backdrop, clean left-aligned negative space for bold title text'
  );
  const [thumbBgUrl, setThumbBgUrl] = useState<string>('');
  const [isGeneratingThumb, setIsGeneratingThumb] = useState<boolean>(false);
  const [thumbAccent, setThumbAccent] = useState<string>('#F59E0B');

  const [longVideoTranscript, setLongVideoTranscript] = useState<string>(
    '00:00 Most beginners pick the wrong niche because they chase views before retention. 02:15 When you analyze competitor transcripts first, look for the exact curiosity gap between seconds three and seven. 05:40 Never publish raw text-to-speech over static images—use zoom motion and original commentary so monetization stays safe.'
  );
  const [repurposedClips, setRepurposedClips] = useState<RepurposedClip[]>([
    {
      id: 'clip-1',
      title: 'Why 90% Pick the Wrong Channel Niche',
      timeWindow: '00:00 – 00:42',
      hookLine: 'Most beginners pick the wrong niche because they chase views before retention.',
      viralityNote: 'Strong contrarian opener; crop 9:16 centered with amber keyword captions.',
    },
    {
      id: 'clip-2',
      title: 'The 3-to-7 Second Curiosity Gap Rule',
      timeWindow: '02:15 – 03:02',
      hookLine: 'Look for the exact curiosity gap between seconds three and seven.',
      viralityNote: 'Actionable framework segment suitable for standalone Short.',
    },
  ]);
  const [isRepurposing, setIsRepurposing] = useState<boolean>(false);

  // Monetization Compliance & Batch Schedule
  const [checkOriginalCommentary, setCheckOriginalCommentary] = useState<boolean>(true);
  const [checkNoRawSlideshow, setCheckNoRawSlideshow] = useState<boolean>(true);
  const [discloseAlteredMedia, setDiscloseAlteredMedia] = useState<boolean>(false);
  const [scheduleList, setScheduleList] = useState<ScheduledUpload[]>([
    {
      id: 'sch-1',
      title: '5-Step Free AI Channel Automation Workflow',
      format: 'shorts_9_16',
      publishDate: '2026-12-06',
      publishTime: '18:00',
      discloseAlteredMedia: true,
      originalityChecked: true,
      status: 'Ready',
    },
    {
      id: 'sch-2',
      title: 'How Top Faceless Channels Structure 3-Second Hooks',
      format: 'long_16_9',
      publishDate: '2026-12-08',
      publishTime: '17:30',
      discloseAlteredMedia: false,
      originalityChecked: true,
      status: 'Queued',
    },
  ]);
  const [newSchedTitle, setNewSchedTitle] = useState<string>('');
  const [newSchedDate, setNewSchedDate] = useState<string>('2026-12-10');
  const [newSchedTime, setNewSchedTime] = useState<string>('18:00');

  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const assemblyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<Record<string, HTMLImageElement>>({});
  const animRafRef = useRef<number>(0);

  const effectiveNiche = customNiche.trim() || niche;
  const totalTimelineSec = useMemo(
    () => Math.max(4, scenes.reduce((acc, s) => acc + Math.max(2, s.durationSec), 0)),
    [scenes]
  );

  // Persist char counter
  useEffect(() => {
    try {
      localStorage.setItem('trueart_tubeflow_chars_used', String(monthlyCharsUsed));
    } catch {
      // ignore
    }
  }, [monthlyCharsUsed]);

  // Re-sync captions whenever script or total scene duration changes
  useEffect(() => {
    setCues(splitScriptToCues(scriptText, totalTimelineSec));
  }, [scriptText, totalTimelineSec]);

  // Load scene images cleanly for Canvas assembly
  useEffect(() => {
    scenes.forEach((sc) => {
      if (sc.imageUrl && !loadedImagesRef.current[sc.imageUrl]) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = sc.imageUrl;
        img.onload = () => {
          loadedImagesRef.current[sc.imageUrl] = img;
        };
      }
    });
  }, [scenes]);

  // Tailored Copy-Paste Prompt Templates based on current niche & format
  const tailoredCopyPrompts = useMemo(() => {
    const isShorts = formatMode === 'shorts_9_16';
    const lengthNote = isShorts
      ? '45-second high-velocity Vertical Short (approx 115 words, punchy hook in first 2.5 seconds)'
      : '8-minute Long-Form explainer (approx 1,200 words with pattern interrupts every 45 seconds)';

    return {
      scriptPrompt: `Role: Faceless Channel Retention Strategist.
Niche: ${effectiveNiche}
Format: ${lengthNote}
Task: Analyze the pasted competitor transcript's opening hook, tension loop, and pacing structure. Then write a 100% ORIGINAL script for topic "${topicAngle}"—do not copy phrases verbatim or make a flat slideshow script. Include [SCENE X] visual image prompts for every beat.`,
      visualPrompt: `Generate cohesive ${isShorts ? '9:16 vertical' : '16:9 widescreen'} studio visuals for niche "${effectiveNiche}". Maintain a unified color palette (deep slate obsidian backgrounds, warm amber rim highlights, crisp subject depth of field) so all scenes look part of one continuous series.`,
      thumbnailPrompt: `Create a high-contrast ${isShorts ? '9:16 cover' : '16:9 thumbnail'} backdrop for "${topicAngle}" with uncluttered focal space on the left for bold 3-4 word display text ("${thumbHeadline}"). Strong subject separation, zero cluttered tiny text.`,
    };
  }, [effectiveNiche, formatMode, topicAngle, thumbHeadline]);

  const copyToClipboard = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // clipboard blocked cleanly
    }
  };

  // Step 1: Deconstruct Competitor Transcript & Generate Original Script + Scenes
  const handleAnalyzeAndWriteScript = async () => {
    if (!topicAngle.trim()) return;
    setIsGeneratingScript(true);
    setErrorMsg(null);
    try {
      const prompt = `You are TrueArtAvatar ScriptCore, a retention-focused channel strategist.
Niche: ${effectiveNiche}
Format: ${formatMode === 'shorts_9_16' ? 'Vertical Short (40-55 sec, ~110 words)' : 'Long-Form Video (structured chapters, ~240 word featured narration + scenes)'}
Topic: ${topicAngle}
Competitor Reference Transcript to deconstruct:
"""
${competitorTranscript}
"""

Deliver strictly valid JSON with keys:
{
  "hookAnalysis": "2-3 concise sentences explaining the competitor hook, tension cadence, and how to surpass it cleanly without copying.",
  "originalScript": "Full original spoken narration script ready for neural TTS (no stage brackets inside spoken lines).",
  "thumbnailHeadline": "3 TO 4 WORD BOLD HEADLINE",
  "scenes": [
    {
      "sceneNumber": 1,
      "narrationExcerpt": "1 sentence matched to this visual",
      "visualPrompt": "detailed photorealistic scene prompt matching ${formatMode === 'shorts_9_16' ? '9:16 vertical' : '16:9 widescreen'} framing",
      "motion": "zoom_in",
      "durationSec": 4
    }
  ]
}
Provide 4 to 5 scenes. Output JSON only.`;

      const res = await fetch('/api/gemini/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, useSearchGrounding: false }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'Script generation failed.');

      const rawText = String(data.text || '').trim();
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.hookAnalysis) setHookAnalysis(parsed.hookAnalysis);
        if (parsed.originalScript) setScriptText(parsed.originalScript);
        if (parsed.thumbnailHeadline) setThumbHeadline(String(parsed.thumbnailHeadline).toUpperCase());
        if (Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
          setScenes(
            parsed.scenes.map((sc: any, idx: number) => ({
              id: `sc-${Date.now()}-${idx}`,
              sceneNumber: sc.sceneNumber || idx + 1,
              narrationExcerpt: String(sc.narrationExcerpt || ''),
              visualPrompt: String(sc.visualPrompt || 'Minimal studio background visual'),
              motion: (['zoom_in', 'pan_right', 'pan_left', 'static'].includes(sc.motion)
                ? sc.motion
                : 'zoom_in') as MotionStyle,
              durationSec: Math.max(3, Math.min(10, Number(sc.durationSec) || 4)),
              imageUrl: '',
              sourceLabel: 'Prompt Ready',
            }))
          );
        }
      } else {
        setScriptText(rawText);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to generate script.');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  // Step 2: Generate Neural Voiceover
  const handleGenerateVoiceover = async () => {
    if (!scriptText.trim()) return;
    setIsGeneratingVoice(true);
    setErrorMsg(null);
    try {
      const voiceMeta = VOICE_OPTIONS.find((v) => v.id === selectedVoice) || VOICE_OPTIONS[0];
      const textToSpeak = scriptText.trim().slice(0, 1200);
      const res = await fetch('/api/gemini/generate-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak,
          voiceName: voiceMeta.id,
          style: voiceMeta.style,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.audioBase64) throw new Error(data.error || 'Voiceover synthesis failed.');

      const wavUrl = base64SpeechToUrl(data.audioBase64, data.mimeType);
      setVoiceAudioUrl(wavUrl);
      setMonthlyCharsUsed((prev) => prev + textToSpeak.length);

      if (voiceAudioRef.current) {
        voiceAudioRef.current.src = wavUrl;
        voiceAudioRef.current.playbackRate = voiceSpeed;
        voiceAudioRef.current.play().catch(() => {
          // wait for user playback click if autoplay restricted
        });
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to synthesize voiceover.');
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  // Step 3: Generate Individual Scene AI Visual
  const handleGenerateSceneVisual = async (sceneId: string) => {
    const target = scenes.find((s) => s.id === sceneId);
    if (!target) return;

    setScenes((prev) => prev.map((s) => (s.id === sceneId ? { ...s, isGenerating: true } : s)));
    setErrorMsg(null);
    try {
      const aspectRatio = formatMode === 'shorts_9_16' ? '9:16' : '16:9';
      const res = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `${target.visualPrompt}. Cohesive cinematic framing, zero embedded text, crisp editorial contrast.`,
          aspectRatio,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.imageUrl) throw new Error(data.error || 'Visual generation failed.');
      setScenes((prev) =>
        prev.map((s) =>
          s.id === sceneId
            ? { ...s, imageUrl: data.imageUrl, sourceLabel: 'WhiskArt AI', isGenerating: false }
            : s
        )
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to generate scene visual.');
      setScenes((prev) => prev.map((s) => (s.id === sceneId ? { ...s, isGenerating: false } : s)));
    }
  };

  // Step 3: Batch Search B-Roll Stock Pool
  const handleFetchBrollPool = async () => {
    setIsFetchingBroll(true);
    setErrorMsg(null);
    try {
      const queries = scenes.map((s) => s.visualPrompt.split(',')[0].slice(0, 48));
      const res = await fetch('/api/autoshorts/search-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          queries,
          aspectRatio: formatMode === 'shorts_9_16' ? '9:16' : '16:9',
          source: 'pexels_pixabay',
        }),
      });
      const data = await res.json();
      const results: any[] = Array.isArray(data.results) ? data.results : [];
      if (results.length > 0) {
        setScenes((prev) =>
          prev.map((sc, idx) => {
            if (sc.imageUrl) return sc;
            const media = results[idx % results.length];
            return {
              ...sc,
              imageUrl: media?.url || media?.previewUrl || sc.imageUrl,
              sourceLabel: media?.provider ? `StockVault (${media.provider})` : 'StockVault',
            };
          })
        );
      } else {
        setErrorMsg('Stock pool returned zero clips; use Generate AI Visual or upload local frames.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Stock B-roll search failed.');
    } finally {
      setIsFetchingBroll(false);
    }
  };

  const handleUploadSceneFrame = (sceneId: string, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      setScenes((prev) =>
        prev.map((s) => (s.id === sceneId ? { ...s, imageUrl: dataUrl, sourceLabel: 'Uploaded Frame' } : s))
      );
    };
    reader.readAsDataURL(file);
  };

  // Step 4: Render Live Assembly Canvas Frame
  const drawAssemblyFrame = (timeSec: number) => {
    const canvas = assemblyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#070A12';
    ctx.fillRect(0, 0, w, h);

    // Locate active scene at timeSec
    let cursor = 0;
    let activeScene = scenes[0];
    let localProgress = 0;
    for (const sc of scenes) {
      const dur = Math.max(2, sc.durationSec);
      if (timeSec >= cursor && timeSec <= cursor + dur) {
        activeScene = sc;
        localProgress = (timeSec - cursor) / dur;
        break;
      }
      cursor += dur;
    }

    if (activeScene) {
      const img = activeScene.imageUrl ? loadedImagesRef.current[activeScene.imageUrl] : null;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        let scale = 1.04;
        let offsetX = 0;
        if (activeScene.motion === 'zoom_in') {
          scale = 1.0 + localProgress * 0.12;
        } else if (activeScene.motion === 'pan_right') {
          scale = 1.12;
          offsetX = (localProgress - 0.5) * -w * 0.06;
        } else if (activeScene.motion === 'pan_left') {
          scale = 1.12;
          offsetX = (localProgress - 0.5) * w * 0.06;
        }

        const imgAspect = img.naturalWidth / img.naturalHeight;
        const canvasAspect = w / h;
        let drawW = w * scale;
        let drawH = h * scale;
        if (imgAspect > canvasAspect) {
          drawH = h * scale;
          drawW = drawH * imgAspect;
        } else {
          drawW = w * scale;
          drawH = drawW / imgAspect;
        }
        ctx.drawImage(img, (w - drawW) / 2 + offsetX, (h - drawH) / 2, drawW, drawH);
        ctx.restore();
      } else {
        // Clean procedural visual slate fallback
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#0F172A');
        grad.addColorStop(1, '#1E293B');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 18px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`SCENE ${String(activeScene.sceneNumber).padStart(2, '0')} (${activeScene.motion.toUpperCase()})`, w / 2, h * 0.36);
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(activeScene.narrationExcerpt.slice(0, 56), w / 2, h * 0.44);
      }

      // Subtle bottom scrim for auto-caption contrast
      const scrim = ctx.createLinearGradient(0, h * 0.62, 0, h);
      scrim.addColorStop(0, 'rgba(0,0,0,0)');
      scrim.addColorStop(1, 'rgba(0,0,0,0.84)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);
    }

    // Draw Auto-Caption overlay
    const activeCue = cues.find((c) => timeSec >= c.startSec && timeSec <= c.endSec) || cues[0];
    if (activeCue) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontSize = formatMode === 'shorts_9_16' ? 28 : 30;
      ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;

      const textY = formatMode === 'shorts_9_16' ? h * 0.78 : h * 0.85;
      const line = activeCue.text.toUpperCase();
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(0,0,0,0.92)';
      ctx.strokeText(line, w / 2, textY, w * 0.88);
      ctx.fillStyle =
        captionTheme === 'highlight_amber'
          ? '#FBBF24'
          : captionTheme === 'clean_slate'
          ? '#E2E8F0'
          : '#FFFFFF';
      ctx.fillText(line, w / 2, textY, w * 0.88);
      ctx.restore();
    }
  };

  useEffect(() => {
    if (activeStep === 'assemble' && !isPlayingPreview) {
      drawAssemblyFrame(previewTimeSec);
    }
  });

  const stopAssemblyPlayback = () => {
    cancelAnimationFrame(animRafRef.current);
    setIsPlayingPreview(false);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
    }
  };

  const startAssemblyPlayback = (recordWebm = false) => {
    stopAssemblyPlayback();
    setIsPlayingPreview(true);
    setPreviewTimeSec(0);

    if (voiceAudioRef.current && voiceAudioUrl) {
      voiceAudioRef.current.currentTime = 0;
      voiceAudioRef.current.playbackRate = voiceSpeed;
      voiceAudioRef.current.play().catch(() => {});
    }

    const canvas = assemblyCanvasRef.current;
    let recorder: MediaRecorder | null = null;
    const chunks: BlobPart[] = [];

    if (recordWebm && canvas && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = canvas.captureStream(30);
        recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          setRecordedWebmUrl(url);
          setIsRecordingWebm(false);
        };
        setIsRecordingWebm(true);
        recorder.start();
      } catch {
        setIsRecordingWebm(false);
      }
    }

    const startTs = performance.now();
    const tick = (now: number) => {
      const elapsedSec = (now - startTs) / 1000;
      if (elapsedSec >= totalTimelineSec) {
        drawAssemblyFrame(totalTimelineSec - 0.05);
        setPreviewTimeSec(totalTimelineSec);
        setIsPlayingPreview(false);
        if (recorder && recorder.state === 'recording') recorder.stop();
        if (voiceAudioRef.current) voiceAudioRef.current.pause();
        return;
      }
      setPreviewTimeSec(Number(elapsedSec.toFixed(1)));
      drawAssemblyFrame(elapsedSec);
      animRafRef.current = requestAnimationFrame(tick);
    };
    animRafRef.current = requestAnimationFrame(tick);
  };

  // Step 5: Draw High-Contrast Thumbnail Canvas
  useEffect(() => {
    const canvas = thumbCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const renderThumb = (bgImg?: HTMLImageElement) => {
      ctx.fillStyle = '#090D19';
      ctx.fillRect(0, 0, w, h);

      if (bgImg) {
        const imgAspect = bgImg.naturalWidth / bgImg.naturalHeight;
        const canvasAspect = w / h;
        let dw = w;
        let dh = h;
        if (imgAspect > canvasAspect) {
          dh = h;
          dw = dh * imgAspect;
        } else {
          dw = w;
          dh = dw / imgAspect;
        }
        ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#0F172A');
        g.addColorStop(0.6, '#1E1B4B');
        g.addColorStop(1, '#020617');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // Strong directional dark gradient scrim for crisp readable text
      const scrim = ctx.createLinearGradient(0, 0, w * 0.85, 0);
      scrim.addColorStop(0, 'rgba(3,7,18,0.88)');
      scrim.addColorStop(1, 'rgba(3,7,18,0.18)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, w, h);

      // Bold 3-to-4 word text
      const words = thumbHeadline.trim().toUpperCase().split(/\s+/).slice(0, 5);
      const mid = Math.ceil(words.length / 2);
      const line1 = words.slice(0, mid).join(' ');
      const line2 = words.slice(mid).join(' ');

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '900 74px "Plus Jakarta Sans", sans-serif';
      ctx.lineWidth = 10;
      ctx.strokeStyle = 'rgba(0,0,0,0.95)';

      if (line1) {
        ctx.strokeText(line1, 48, h * 0.41, w - 96);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(line1, 48, h * 0.41, w - 96);
      }
      if (line2) {
        ctx.strokeText(line2, 48, h * 0.59, w - 96);
        ctx.fillStyle = thumbAccent;
        ctx.fillText(line2, 48, h * 0.59, w - 96);
      }
    };

    if (thumbBgUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = thumbBgUrl;
      img.onload = () => renderThumb(img);
    } else {
      renderThumb();
    }
  }, [thumbBgUrl, thumbHeadline, thumbAccent, activeStep]);

  const handleGenerateThumbnailBg = async () => {
    setIsGeneratingThumb(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `${thumbPrompt}. Photorealistic editorial lighting, zero embedded text or letters.`,
          aspectRatio: '16:9',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.imageUrl) throw new Error(data.error || 'Thumbnail backdrop failed.');
      setThumbBgUrl(data.imageUrl);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to generate thumbnail background.');
    } finally {
      setIsGeneratingThumb(false);
    }
  };

  const handleDownloadThumbnailPng = () => {
    const canvas = thumbCanvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadFile(blob, `trueartavatar-thumbnail-${Date.now()}.png`, 'image/png');
    }, 'image/png');
  };

  // Step 5 Optional: Repurpose Long Video into Shorts Clips
  const handleRepurposeToShorts = async () => {
    if (!longVideoTranscript.trim()) return;
    setIsRepurposing(true);
    setErrorMsg(null);
    try {
      const prompt = `Extract 3 high-retention vertical Short segments from this long-form transcript. Return JSON array only:
[{"title":"short clip title","timeWindow":"MM:SS - MM:SS","hookLine":"exact opening hook sentence","viralityNote":"crop & caption focus"}].
Transcript:
${longVideoTranscript}`;
      const res = await fetch('/api/gemini/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      const match = String(data.text || '').match(/\[[\s\S]*\]/);
      if (match) {
        const arr = JSON.parse(match[0]);
        setRepurposedClips(
          arr.map((c: any, idx: number) => ({
            id: `clip-${Date.now()}-${idx}`,
            title: String(c.title || 'Viral Short Segment'),
            timeWindow: String(c.timeWindow || '00:00 – 00:45'),
            hookLine: String(c.hookLine || ''),
            viralityNote: String(c.viralityNote || '9:16 center crop + bold amber auto-captions'),
          }))
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to extract Shorts clips.');
    } finally {
      setIsRepurposing(false);
    }
  };

  const handleAddScheduledUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newSchedTitle.trim() || topicAngle;
    const item: ScheduledUpload = {
      id: `sch-${Date.now()}`,
      title,
      format: formatMode,
      publishDate: newSchedDate,
      publishTime: newSchedTime,
      discloseAlteredMedia,
      originalityChecked: checkOriginalCommentary && checkNoRawSlideshow,
      status: checkOriginalCommentary && checkNoRawSlideshow ? 'Ready' : 'Queued',
    };
    setScheduleList((prev) => [item, ...prev]);
    setNewSchedTitle('');
  };

  const handleExportScheduleIcs = () => {
    const events = scheduleList
      .map((item) => {
        const dt = `${item.publishDate.replace(/-/g, '')}T${item.publishTime.replace(':', '')}00`;
        return [
          'BEGIN:VEVENT',
          `UID:${item.id}@trueartavatar.tubeflow`,
          `DTSTAMP:${dt}Z`,
          `DTSTART:${dt}`,
          `DTEND:${dt}`,
          `SUMMARY:Publish [${item.format === 'shorts_9_16' ? 'SHORTS' : 'LONG'}]: ${item.title}`,
          `DESCRIPTION:Altered Media Disclosure: ${item.discloseAlteredMedia ? 'REQUIRED' : 'No'} | Originality Guard: ${item.originalityChecked ? 'Passed' : 'Pending'}`,
          'END:VEVENT',
        ].join('\r\n');
      })
      .join('\r\n');

    const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//TrueArtAvatar//TubeFlow Batch Scheduler//EN\r\n${events}\r\nEND:VCALENDAR`;
    downloadFile(ics, 'trueartavatar-batch-publish-schedule.ics', 'text/calendar;charset=utf-8');
  };

  const charBudgetPct = Math.min(100, Math.round((monthlyCharsUsed / 10000) * 100));

  return (
    <div className="flex-1 flex flex-col min-h-full bg-[#080B14] text-slate-100">
      <audio ref={voiceAudioRef} className="hidden" />

      {/* Top Bar — 3-Zone Enterprise Contract */}
      <header className="border-b border-slate-800 bg-[#0B1020] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>StudioHub</span>
            </button>
          )}
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5 truncate">
              <span>TrueArtAvatar SocialFX</span>
              <span aria-hidden="true">/</span>
              <span className="text-cyan-400 font-semibold">TubeFlow 5-Step Chain</span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
              TrueArtAvatar TubeFlow • Free-Tier Faceless Channel Automation Stack
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex rounded-lg border border-slate-700 bg-[#080B14] p-0.5">
            <button
              onClick={() => setFormatMode('shorts_9_16')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition ${
                formatMode === 'shorts_9_16' ? 'bg-cyan-600 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Shorts 9:16
            </button>
            <button
              onClick={() => setFormatMode('long_16_9')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition ${
                formatMode === 'long_16_9' ? 'bg-cyan-600 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Long-Form 16:9
            </button>
          </div>
          {onNavigate && (
            <button
              onClick={() => onNavigate(ChatMode.AUTO_SHORTS_FACTORY)}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:border-cyan-500/50 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 transition"
            >
              AutoShorts FFmpeg
            </button>
          )}
        </div>
      </header>

      {/* 5-Step Production Navigation Strip */}
      <nav className="border-b border-slate-800 bg-[#0A0E1C] px-4 sm:px-6 flex items-center justify-between gap-4 overflow-x-auto scrollbar-none shrink-0">
        <div className="flex items-center gap-1.5 py-2">
          {[
            { id: 'script' as WorkflowStep, num: '01', label: 'Niche & Scripting', icon: <FileText className="w-3.5 h-3.5" /> },
            { id: 'voice' as WorkflowStep, num: '02', label: 'Neural Voiceover', icon: <Mic className="w-3.5 h-3.5" /> },
            { id: 'visuals' as WorkflowStep, num: '03', label: 'Visuals & B-Roll', icon: <ImageIcon className="w-3.5 h-3.5" /> },
            { id: 'assemble' as WorkflowStep, num: '04', label: 'Assemble & Auto-Captions', icon: <Film className="w-3.5 h-3.5" /> },
            { id: 'publish' as WorkflowStep, num: '05', label: 'Thumbnails, Clips & Rules', icon: <Calendar className="w-3.5 h-3.5" /> },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveStep(s.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition border ${
                activeStep === s.id
                  ? 'bg-slate-800 border-cyan-500/50 text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <span className="font-mono text-[11px] text-cyan-400 tabular-nums">{s.num}</span>
              {s.icon}
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4 text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
          <span>Niche: <strong className="text-slate-200">{effectiveNiche}</strong></span>
          <span>Scenes: <strong className="text-cyan-300">{scenes.length}</strong></span>
          <span>Voice Quota: <strong className="text-emerald-400">{monthlyCharsUsed.toLocaleString()}/10,000</strong></span>
        </div>
      </nav>

      {errorMsg && (
        <div className="mx-4 sm:mx-6 mt-3 px-4 py-2.5 rounded-lg border border-rose-500/40 bg-rose-950/40 text-xs text-rose-200 flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="text-rose-300 hover:text-white font-mono text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* ================================================================= */}
          {/* STEP 01: NICHE, COMPETITOR DECONSTRUCTOR & RETENTION SCRIPT       */}
          {/* ================================================================= */}
          {activeStep === 'script' && (
            <div className="space-y-5">
              {/* Target Niche Selector + Stack Table */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <section className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Channel Target & Competitor Deconstructor</h2>
                    <span className="text-[11px] font-mono text-cyan-400">ScriptCore</span>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] font-semibold text-slate-300">Select Faceless Niche</label>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_NICHES.map((item) => (
                        <button
                          key={item}
                          onClick={() => {
                            setNiche(item);
                            setCustomNiche('');
                            if (SAMPLE_COMPETITOR_TRANSCRIPTS[item]) {
                              setCompetitorTranscript(SAMPLE_COMPETITOR_TRANSCRIPTS[item]);
                            }
                          }}
                          className={`px-2.5 py-1 rounded border text-[11px] font-semibold transition ${
                            niche === item && !customNiche
                              ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200'
                              : 'border-slate-700 bg-[#080B14] text-slate-400 hover:text-white'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={customNiche}
                      onChange={(e) => setCustomNiche(e.target.value)}
                      placeholder="Or enter any custom niche (e.g. Cybersecurity Case Studies)..."
                      className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">Episode Topic / Angle</label>
                    <input
                      type="text"
                      value={topicAngle}
                      onChange={(e) => setTopicAngle(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Paste Top Competitor Transcript (Hook & Pacing Analysis)
                    </label>
                    <textarea
                      rows={4}
                      value={competitorTranscript}
                      onChange={(e) => setCompetitorTranscript(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#080B14] p-3 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <button
                    onClick={handleAnalyzeAndWriteScript}
                    disabled={isGeneratingScript}
                    className="w-full px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-slate-950 flex items-center justify-center gap-2 transition"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isGeneratingScript ? 'Analyzing Hook & Writing Original Script...' : 'Analyze Competitor & Generate Script + Scenes'}</span>
                  </button>
                </section>

                <section className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h2 className="text-sm font-bold text-white">Original Retention Script & Hook Analysis</h2>
                      <p className="text-xs text-slate-400">
                        Generated cleanly to avoid reused-content flags while matching top pacing patterns.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveStep('voice')}
                      className="px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/30 text-xs font-semibold text-cyan-200 whitespace-nowrap"
                    >
                      Next: Voiceover →
                    </button>
                  </div>

                  {hookAnalysis && (
                    <div className="rounded-lg border border-slate-800 bg-[#090D19] p-3 text-xs text-amber-200/90 leading-relaxed">
                      <strong className="text-amber-300 font-mono uppercase text-[11px] block mb-1">
                        Competitor Hook & Pacing Breakdown
                      </strong>
                      {hookAnalysis}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-300">
                        Narration Script ({scriptText.trim().split(/\s+/).filter(Boolean).length} words · {scriptText.length} chars)
                      </label>
                      <button
                        onClick={() => copyToClipboard('script', scriptText)}
                        className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1"
                      >
                        {copiedKey === 'script' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedKey === 'script' ? 'Copied' : 'Copy Script'}</span>
                      </button>
                    </div>
                    <textarea
                      rows={6}
                      value={scriptText}
                      onChange={(e) => setScriptText(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#080B14] p-3 text-xs sm:text-sm text-white leading-relaxed focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  {/* Tailored Copy-Paste Prompt Kit */}
                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <div className="text-xs font-bold text-slate-200">
                      Tailored Copy-Paste Prompts ({effectiveNiche} · {formatMode === 'shorts_9_16' ? 'Shorts 9:16' : 'Long-Form 16:9'})
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      {[
                        { key: 'p_script', title: '1. Script & Hook Prompt', text: tailoredCopyPrompts.scriptPrompt },
                        { key: 'p_visual', title: '2. Scene Visual Prompt', text: tailoredCopyPrompts.visualPrompt },
                        { key: 'p_thumb', title: '3. Thumbnail Text Prompt', text: tailoredCopyPrompts.thumbnailPrompt },
                      ].map((p) => (
                        <div key={p.key} className="rounded-lg border border-slate-800 bg-[#090D19] p-3 flex flex-col justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-semibold text-cyan-300 mb-1">{p.title}</div>
                            <p className="text-[11px] text-slate-400 line-clamp-3 leading-snug">{p.text}</p>
                          </div>
                          <button
                            onClick={() => copyToClipboard(p.key, p.text)}
                            className="w-full py-1 rounded border border-slate-700 hover:border-cyan-500/50 text-[11px] font-semibold text-slate-200 flex items-center justify-center gap-1"
                          >
                            {copiedKey === p.key ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedKey === p.key ? 'Copied' : 'Copy Prompt'}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </div>

              {/* Free Automation Stack Reference Matrix */}
              <section className="rounded-xl border border-slate-800 bg-[#0E1424] overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-800 bg-[#0B1020] flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    The 5-Step Free AI Automation Stack Architecture
                  </h3>
                  <span className="text-[11px] font-mono text-emerald-400">ZERO WATERMARK PIPELINE</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-[#0A0E1C]">
                        <th className="py-2.5 px-4">Step</th>
                        <th className="py-2.5 px-4">Production Stage</th>
                        <th className="py-2.5 px-4">TrueArtAvatar Module</th>
                        <th className="py-2.5 px-4">Key Free-Tier Capabilities</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-xs">
                      {STACK_REFERENCE_TABLE.map((row) => (
                        <tr key={row.step} className="hover:bg-slate-900/50">
                          <td className="py-2.5 px-4 font-mono tabular-nums text-cyan-400 font-bold">{row.step}</td>
                          <td className="py-2.5 px-4 font-semibold text-white">{row.stage}</td>
                          <td className="py-2.5 px-4 font-mono text-slate-200">{row.engine}</td>
                          <td className="py-2.5 px-4 text-slate-400">{row.freeTierFeature}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ================================================================= */}
          {/* STEP 02: REALISTIC NEURAL VOICEOVER GENERATOR                     */}
          {/* ================================================================= */}
          {activeStep === 'voice' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <section className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">TrueArtAvatar VoiceTTS Configuration</h2>
                  <span className="text-[11px] font-mono text-cyan-400">24kHz WAV</span>
                </div>

                {/* Monthly Free-Tier 10,000 Char Meter */}
                <div className="rounded-lg border border-slate-800 bg-[#090D19] p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className="text-slate-400">Free-Tier Monthly Meter (10,000 chars)</span>
                    <span className="text-emerald-400">{monthlyCharsUsed.toLocaleString()} used ({charBudgetPct}%)</span>
                  </div>
                  <div className="h-2 rounded bg-slate-800 overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${charBudgetPct}%` }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-300">Select Neural Voice</label>
                  {VOICE_OPTIONS.map((v) => (
                    <label
                      key={v.id}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border cursor-pointer transition ${
                        selectedVoice === v.id
                          ? 'border-cyan-500/60 bg-cyan-950/30 text-white'
                          : 'border-slate-800 bg-[#090D19] text-slate-300'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold">{v.label}</div>
                        <div className="text-[11px] text-slate-400">{v.style}</div>
                      </div>
                      <input
                        type="radio"
                        name="tubeflow-voice"
                        checked={selectedVoice === v.id}
                        onChange={() => setSelectedVoice(v.id)}
                        className="accent-cyan-500"
                      />
                    </label>
                  ))}
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-mono tabular-nums mb-1">
                    <span className="text-slate-400">Playback Pacing Speed</span>
                    <span className="text-cyan-300">{voiceSpeed.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.85}
                    max={1.25}
                    step={0.05}
                    value={voiceSpeed}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setVoiceSpeed(val);
                      if (voiceAudioRef.current) voiceAudioRef.current.playbackRate = val;
                    }}
                    className="w-full accent-cyan-500"
                  />
                </div>

                <button
                  onClick={handleGenerateVoiceover}
                  disabled={isGeneratingVoice || !scriptText.trim()}
                  className="w-full px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-slate-950 flex items-center justify-center gap-2 transition"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{isGeneratingVoice ? 'Synthesizing Narration WAV...' : 'Generate Realistic Voiceover'}</span>
                </button>
              </section>

              <section className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0E1424] p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-white">Voiceover Script & Clean Audio Export</h3>
                      <p className="text-xs text-slate-400">
                        Adjust phrasing or add pauses with commas before synthesizing your clean audio track.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveStep('visuals')}
                      className="px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/30 text-xs font-semibold text-cyan-200 whitespace-nowrap"
                    >
                      Next: Visuals & B-Roll →
                    </button>
                  </div>

                  <textarea
                    rows={8}
                    value={scriptText}
                    onChange={(e) => setScriptText(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#080B14] p-3.5 text-xs sm:text-sm text-white leading-relaxed focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#090D19] p-4 flex flex-wrap items-center justify-between gap-3">
                  {voiceAudioUrl ? (
                    <>
                      <audio controls src={voiceAudioUrl} className="h-9 flex-1 min-w-[220px]" />
                      <a
                        href={voiceAudioUrl}
                        download={`trueartavatar-voiceover-${selectedVoice.toLowerCase()}.wav`}
                        className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-slate-950 flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download WAV</span>
                      </a>
                    </>
                  ) : (
                    <div className="w-full text-center py-2 text-xs text-slate-400">
                      Click "Generate Realistic Voiceover" on the left to produce and download your WAV narration track.
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* ================================================================= */}
          {/* STEP 03: CONSISTENT AI VISUALS & B-ROLL SOURCING                 */}
          {/* ================================================================= */}
          {activeStep === 'visuals' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-800 bg-[#0E1424] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-white">Scene-by-Scene Visuals & Stock B-Roll</h2>
                  <p className="text-xs text-slate-400">
                    Generate consistent AI scene artwork via WhiskArt, pull free stock footage via StockVault, or upload custom frames.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleFetchBrollPool}
                    disabled={isFetchingBroll}
                    className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:border-cyan-500/50 text-xs font-semibold text-slate-200 whitespace-nowrap transition"
                  >
                    {isFetchingBroll ? 'Searching StockVault...' : 'Auto-Fill Missing Scenes with Stock B-Roll'}
                  </button>
                  <button
                    onClick={() =>
                      setScenes((prev) => [
                        ...prev,
                        {
                          id: `sc-${Date.now()}`,
                          sceneNumber: prev.length + 1,
                          narrationExcerpt: 'New story beat or cutaway visual',
                          visualPrompt: 'Modern creator studio desk with soft key lighting, photorealistic',
                          motion: 'zoom_in',
                          durationSec: 4,
                          imageUrl: '',
                          sourceLabel: 'New Scene',
                        },
                      ])
                    }
                    className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-xs font-semibold text-white flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Scene</span>
                  </button>
                  <button
                    onClick={() => setActiveStep('assemble')}
                    className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-slate-950 whitespace-nowrap"
                  >
                    Next: Assemble & Captions →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {scenes.map((scene, idx) => (
                  <div key={scene.id} className="rounded-xl border border-slate-800 bg-[#0E1424] overflow-hidden flex flex-col">
                    <div className="relative bg-[#070A12] aspect-video flex items-center justify-center border-b border-slate-800 overflow-hidden">
                      {scene.imageUrl ? (
                        <img
                          src={scene.imageUrl}
                          alt={`Scene ${scene.sceneNumber}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center p-4">
                          <ImageIcon className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                          <span className="text-[11px] font-mono text-slate-500">
                            SCENE {String(idx + 1).padStart(2, '0')} · {scene.sourceLabel}
                          </span>
                        </div>
                      )}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 border border-slate-700 text-[10px] font-mono text-cyan-300 tabular-nums">
                        SCENE {String(idx + 1).padStart(2, '0')} · {scene.durationSec}s
                      </span>
                    </div>

                    <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={scene.visualPrompt}
                          onChange={(e) =>
                            setScenes((prev) =>
                              prev.map((s) => (s.id === scene.id ? { ...s, visualPrompt: e.target.value } : s))
                            )
                          }
                          className="w-full rounded-lg border border-slate-700 bg-[#080B14] p-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={scene.motion}
                            onChange={(e) =>
                              setScenes((prev) =>
                                prev.map((s) =>
                                  s.id === scene.id ? { ...s, motion: e.target.value as MotionStyle } : s
                                )
                              )
                            }
                            className="rounded-lg border border-slate-700 bg-[#080B14] px-2 py-1.5 text-[11px] text-white"
                          >
                            <option value="zoom_in">Zoom In</option>
                            <option value="pan_right">Slow Pan Right</option>
                            <option value="pan_left">Slow Pan Left</option>
                            <option value="static">Static Hold</option>
                          </select>
                          <input
                            type="number"
                            min={2}
                            max={15}
                            value={scene.durationSec}
                            onChange={(e) =>
                              setScenes((prev) =>
                                prev.map((s) =>
                                  s.id === scene.id
                                    ? { ...s, durationSec: Math.max(2, Number(e.target.value) || 4) }
                                    : s
                                )
                              )
                            }
                            className="rounded-lg border border-slate-700 bg-[#080B14] px-2 py-1.5 text-[11px] font-mono tabular-nums text-white"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          onClick={() => handleGenerateSceneVisual(scene.id)}
                          disabled={scene.isGenerating}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-[11px] font-bold text-slate-950 whitespace-nowrap transition"
                        >
                          {scene.isGenerating ? 'Rendering...' : 'Generate AI Scene'}
                        </button>
                        <label className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:border-slate-500 text-[11px] text-slate-300 cursor-pointer flex items-center gap-1">
                          <Upload className="w-3 h-3" />
                          <span>File</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleUploadSceneFrame(scene.id, e.target.files?.[0])}
                          />
                        </label>
                        {scenes.length > 1 && (
                          <button
                            onClick={() => setScenes((prev) => prev.filter((s) => s.id !== scene.id))}
                            className="p-1.5 text-slate-500 hover:text-rose-400"
                            title="Delete scene"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* STEP 04: WATERMARK-FREE TIMELINE ASSEMBLY & AUTO-CAPTIONS         */}
          {/* ================================================================= */}
          {activeStep === 'assemble' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left 7 cols: Live Assembly Viewport */}
              <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white">TrueArtAvatar CutLine • Watermark-Free Assembler</h2>
                    <p className="text-xs text-slate-400 font-mono tabular-nums">
                      Playhead: {previewTimeSec.toFixed(1)}s / {totalTimelineSec.toFixed(1)}s · {formatMode === 'shorts_9_16' ? '540x960 (9:16)' : '960x540 (16:9)'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => (isPlayingPreview ? stopAssemblyPlayback() : startAssemblyPlayback(false))}
                      className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-slate-950 flex items-center gap-1.5 whitespace-nowrap"
                    >
                      {isPlayingPreview ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlayingPreview ? 'Stop Preview' : 'Play Assembly'}</span>
                    </button>
                    <button
                      onClick={() => startAssemblyPlayback(true)}
                      disabled={isRecordingWebm}
                      className="px-3 py-1.5 rounded-lg border border-emerald-500/50 bg-emerald-950/40 hover:bg-emerald-900/50 text-xs font-semibold text-emerald-200 whitespace-nowrap"
                    >
                      {isRecordingWebm ? 'Rendering WebM...' : 'Record Clean WebM'}
                    </button>
                  </div>
                </div>

                <div className="flex justify-center bg-[#060810] border border-slate-800 rounded-xl p-4">
                  <canvas
                    ref={assemblyCanvasRef}
                    width={formatMode === 'shorts_9_16' ? 405 : 768}
                    height={formatMode === 'shorts_9_16' ? 720 : 432}
                    className={`rounded-lg border border-slate-700 bg-black ${
                      formatMode === 'shorts_9_16' ? 'max-h-[430px] w-auto' : 'w-full max-w-[680px] h-auto'
                    }`}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-xs text-slate-300">Auto-Caption Style:</span>
                    <select
                      value={captionTheme}
                      onChange={(e) => setCaptionTheme(e.target.value as CaptionTheme)}
                      className="rounded-lg border border-slate-700 bg-[#080B14] px-2.5 py-1 text-xs text-white"
                    >
                      <option value="highlight_amber">Bold Amber Pop</option>
                      <option value="bold_white">Bold White Classic</option>
                      <option value="clean_slate">Clean Minimal Slate</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadFile(buildSrtFromCues(cues), 'trueartavatar-captions.srt')}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export .SRT</span>
                    </button>
                    {recordedWebmUrl && (
                      <a
                        href={recordedWebmUrl}
                        download="trueartavatar-cutline-export.webm"
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-bold text-slate-950 flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download WebM</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Right 5 cols: Editable Auto-Captions Cue List */}
              <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0E1424] flex flex-col overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 bg-[#0B1020] flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Auto-Captions Timeline ({cues.length} Cues)</h3>
                  <button
                    onClick={() => setActiveStep('publish')}
                    className="px-2.5 py-1 rounded border border-cyan-500/40 bg-cyan-950/30 text-[11px] font-semibold text-cyan-200"
                  >
                    Next: Thumbnail & Publish →
                  </button>
                </div>
                <div className="divide-y divide-slate-800 max-h-[500px] overflow-y-auto custom-scrollbar">
                  {cues.map((cue) => (
                    <div key={cue.id} className="p-3 flex items-center gap-2.5">
                      <span className="text-[11px] font-mono tabular-nums text-cyan-400 w-24 shrink-0">
                        {cue.startSec.toFixed(1)}s–{cue.endSec.toFixed(1)}s
                      </span>
                      <input
                        type="text"
                        value={cue.text}
                        onChange={(e) =>
                          setCues((prev) =>
                            prev.map((x) => (x.id === cue.id ? { ...x, text: e.target.value } : x))
                          )
                        }
                        className="flex-1 rounded border border-slate-700 bg-[#080B14] px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* STEP 05: THUMBNAIL DESIGNER, SHORTS REPURPOSER, SCHEDULE & RULES */}
          {/* ================================================================= */}
          {activeStep === 'publish' && (
            <div className="space-y-6">
              {/* Row 1: Thumbnail Designer + Monetization Rules Compliance */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <section className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white">TrueArtAvatar ThumbCraft • High-Contrast Designer</h2>
                      <p className="text-xs text-slate-400">Combine AI backdrop + bold 3–4 word hook text & download PNG.</p>
                    </div>
                    <button
                      onClick={handleDownloadThumbnailPng}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-slate-950 flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PNG</span>
                    </button>
                  </div>

                  <div className="bg-[#060810] border border-slate-800 rounded-xl p-3 flex justify-center">
                    <canvas
                      ref={thumbCanvasRef}
                      width={960}
                      height={540}
                      className="w-full max-w-[640px] h-auto rounded-lg border border-slate-700"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Bold 3–4 Word Headline</label>
                      <input
                        type="text"
                        value={thumbHeadline}
                        onChange={(e) => setThumbHeadline(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-1.5 text-xs font-bold text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Highlight Color</label>
                      <select
                        value={thumbAccent}
                        onChange={(e) => setThumbAccent(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value="#F59E0B">Amber Gold</option>
                        <option value="#22D3EE">Electric Cyan</option>
                        <option value="#10B981">Signal Green</option>
                        <option value="#F43F5E">Crimson Red</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={thumbPrompt}
                      onChange={(e) => setThumbPrompt(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-700 bg-[#080B14] px-3 py-1.5 text-xs text-slate-200"
                    />
                    <button
                      onClick={handleGenerateThumbnailBg}
                      disabled={isGeneratingThumb}
                      className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-slate-950 whitespace-nowrap"
                    >
                      {isGeneratingThumb ? 'Generating...' : 'Generate AI Backdrop'}
                    </button>
                  </div>
                </section>

                {/* Monetization Policy Guard + Batch Scheduler */}
                <section className="lg:col-span-5 space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm font-bold text-white">Channel Monetization Compliance Guard</h3>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Verify originality and altered-media declarations before adding episodes to your batch upload queue.
                    </p>

                    <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-800 bg-[#090D19] cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={checkOriginalCommentary}
                        onChange={(e) => setCheckOriginalCommentary(e.target.checked)}
                        className="mt-0.5 accent-emerald-500"
                      />
                      <span>
                        <strong className="text-white block">No Reused / Verbatim Spam Content</strong>
                        <span className="text-slate-400 text-[11px]">Script adds original narrative, analysis, and custom editing—no raw copied threads.</span>
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-800 bg-[#090D19] cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={checkNoRawSlideshow}
                        onChange={(e) => setCheckNoRawSlideshow(e.target.checked)}
                        className="mt-0.5 accent-emerald-500"
                      />
                      <span>
                        <strong className="text-white block">Dynamic Motion & Value-Add Pacing</strong>
                        <span className="text-slate-400 text-[11px]">Scenes include zoom/pan camera motion and synced auto-captions (not a flat static slideshow).</span>
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-amber-500/30 bg-amber-950/20 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={discloseAlteredMedia}
                        onChange={(e) => setDiscloseAlteredMedia(e.target.checked)}
                        className="mt-0.5 accent-amber-500"
                      />
                      <span>
                        <strong className="text-amber-200 block">Disclose Altered or Synthetic Content</strong>
                        <span className="text-slate-300 text-[11px]">Enable when video depicts realistic AI-generated visuals or synthetic voices mimicking real-looking events.</span>
                      </span>
                    </label>
                  </div>

                  {/* Batch Publishing Queue */}
                  <div className="rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">Batch Publishing Schedule</h3>
                      <button
                        onClick={handleExportScheduleIcs}
                        className="px-2.5 py-1 rounded border border-cyan-500/40 bg-cyan-950/30 text-[11px] font-semibold text-cyan-200"
                      >
                        Export .ics Batch
                      </button>
                    </div>
                    <form onSubmit={handleAddScheduledUpload} className="space-y-2">
                      <input
                        type="text"
                        value={newSchedTitle}
                        onChange={(e) => setNewSchedTitle(e.target.value)}
                        placeholder={topicAngle}
                        className="w-full rounded-lg border border-slate-700 bg-[#080B14] px-3 py-1.5 text-xs text-white"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="date"
                          value={newSchedDate}
                          onChange={(e) => setNewSchedDate(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#080B14] px-2 py-1 text-xs font-mono text-white"
                        />
                        <input
                          type="time"
                          value={newSchedTime}
                          onChange={(e) => setNewSchedTime(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#080B14] px-2 py-1 text-xs font-mono text-white"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-slate-950"
                        >
                          Queue Upload
                        </button>
                      </div>
                    </form>
                    <div className="divide-y divide-slate-800 max-h-40 overflow-y-auto custom-scrollbar">
                      {scheduleList.map((item) => (
                        <div key={item.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">{item.title}</div>
                            <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                              {item.publishDate} · {item.publishTime} · {item.discloseAlteredMedia ? 'Altered Disclosure ON' : 'Standard Media'}
                            </div>
                          </div>
                          <span className={`font-mono text-[11px] shrink-0 ${item.originalityChecked ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {item.originalityChecked ? 'COMPLIANT' : 'REVIEW'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </div>

              {/* Row 2: Optional Long-Form to Viral Shorts Repurposer */}
              <section className="rounded-xl border border-slate-800 bg-[#0E1424] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Scissors className="w-4 h-4 text-cyan-400" />
                      <span>Optional · TrueArtAvatar ClipSplit (Long-Form to Watermark-Free 9:16 Shorts Repurposer)</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Paste any long-form video transcript to extract self-contained vertical Shorts segments with 9:16 crop & caption cues.
                    </p>
                  </div>
                  <button
                    onClick={handleRepurposeToShorts}
                    disabled={isRepurposing}
                    className="px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-900/40 text-xs font-semibold text-cyan-200 whitespace-nowrap"
                  >
                    {isRepurposing ? 'Extracting Clips...' : 'Extract Viral 9:16 Clips'}
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <textarea
                    rows={4}
                    value={longVideoTranscript}
                    onChange={(e) => setLongVideoTranscript(e.target.value)}
                    className="lg:col-span-5 rounded-lg border border-slate-700 bg-[#080B14] p-3 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-cyan-500"
                  />
                  <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {repurposedClips.map((clip) => (
                      <div key={clip.id} className="rounded-lg border border-slate-800 bg-[#090D19] p-3.5 flex flex-col justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400 tabular-nums">
                            <span>{clip.timeWindow}</span>
                            <span>9:16 NO WATERMARK</span>
                          </div>
                          <div className="text-xs font-bold text-white">{clip.title}</div>
                          <div className="text-[11px] text-slate-300">"{clip.hookLine}"</div>
                          <div className="text-[11px] text-slate-400">{clip.viralityNote}</div>
                        </div>
                        <button
                          onClick={() => {
                            setScriptText(clip.hookLine);
                            setFormatMode('shorts_9_16');
                            setActiveStep('assemble');
                          }}
                          className="w-full py-1.5 rounded border border-slate-700 hover:border-cyan-500/50 text-[11px] font-semibold text-slate-200"
                        >
                          Load Clip into CutLine Assembler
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
    </div>
  );
};

export default TubeFlowStudio;
