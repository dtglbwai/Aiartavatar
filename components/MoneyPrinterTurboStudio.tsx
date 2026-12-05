import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Film,
  Sparkles,
  Plus,
  Trash2,
  Upload,
  Download,
  Copy,
  Check,
  Mic,
  Music,
  Type,
  Layers,
  Sliders,
  Terminal,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Wand2,
  FolderOpen,
} from 'lucide-react';
import {
  AspectRatioPreset,
  AutoShortScene,
  AutoShortsConfig,
  BatchRenderJob,
  BGM_PRESET_TRACKS,
  DEFAULT_AUTOSHORTS_CONFIG,
  MediaAssetItem,
  SubtitleCue,
  VOICE_OPTIONS,
  buildDeterministicFallbackScript,
  buildSubtitlesFromScenes,
  drawAutoShortFrameToCanvas,
  generateAutoShortsToml,
  getResolutionDimensions,
  parseSrtToCues,
  serializeSubtitlesToSrt,
  splitScriptIntoScenes,
  synthesizeMasterMixWav,
} from '../utils/autoShortsEngine';

interface AutoShortsStudioProps {
  onBack?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToFacelessRecipe?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToCommandLine?: () => void;
  onNavigateToRankChief?: () => void;
}

export type AutoShortsTab =
  | 'pipeline_setup'
  | 'scenes_stock'
  | 'voice_bgm'
  | 'subtitles_srt'
  | 'batch_queue'
  | 'config_api';

const NICHE_PRESETS = [
  '5 Psychology Habits That Quietly Transform Focus',
  'Why Ancient Roman Concrete Lasted 2,000 Years',
  '3 Deep-Sea Creatures That Defy Physics',
  'Top 4 Financial Mistakes High Earners Avoid',
  'How High-Speed Maglev Trains Levitate Silently',
  'The Neuroscience of Deep Flow States',
];

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function decodePcmBase64ToFloat32(base64Str: string): Float32Array {
  const binStr = atob(base64Str);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binStr.charCodeAt(i);
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(len / 2);
  const out = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

export const AutoShortsFactoryStudio: React.FC<AutoShortsStudioProps> = ({
  onBack,
  onNavigateToYouTube,
  onNavigateToCommandLine,
  onNavigateToRankChief,
}) => {
  const [activeTab, setActiveTab] = useState<AutoShortsTab>('pipeline_setup');
  const [config, setConfig] = useState<AutoShortsConfig>(DEFAULT_AUTOSHORTS_CONFIG);

  const [mediaPool, setMediaPool] = useState<MediaAssetItem[]>([]);
  const [scenes, setScenes] = useState<AutoShortScene[]>(() =>
    splitScriptIntoScenes(DEFAULT_AUTOSHORTS_CONFIG.videoScript, DEFAULT_AUTOSHORTS_CONFIG, [], 0)
  );
  const [customSrtOverride, setCustomSrtOverride] = useState<SubtitleCue[] | null>(null);
  const [srtDraftText, setSrtDraftText] = useState<string>('');

  // Audio state
  const [voicePcmSamples, setVoicePcmSamples] = useState<Float32Array | undefined>(undefined);
  const [voiceSampleRate, setVoiceSampleRate] = useState<number>(24000);
  const [customBgmSamples, setCustomBgmSamples] = useState<Float32Array | undefined>(undefined);
  const [customAudioName, setCustomAudioName] = useState<string>('');
  const [customBgmName, setCustomBgmName] = useState<string>('');
  const [voiceStatus, setVoiceStatus] = useState<string>('');
  const [mixAudioUrl, setMixAudioUrl] = useState<string>('');

  // Render & Pipeline telemetry
  const [isScriptLoading, setIsScriptLoading] = useState(false);
  const [isMediaSearching, setIsMediaSearching] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderFormat, setRenderFormat] = useState<'mp4' | 'webm' | 'gif'>('mp4');
  const [renderedVideoUrl, setRenderedVideoUrl] = useState<string>('');
  const [renderedVideoMeta, setRenderedVideoMeta] = useState<{
    filename: string;
    sizeBytes: number;
    ffmpegCommand: string;
  } | null>(null);
  const [viewportMode, setViewportMode] = useState<'live' | 'master'>('live');
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [statusNotice, setStatusNotice] = useState<string>('');
  const [seoMeta, setSeoMeta] = useState<{
    title: string;
    description: string;
    hashtags: string[];
  }>({
    title: '5 Psychology Habits That Quietly Transform Focus',
    description: 'Research-backed routines for deep work and cognitive clarity.',
    hashtags: ['#focus', '#psychology', '#productivity', '#deepwork', '#shorts'],
  });

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Batch & REST API state
  const [batchInputTopics, setBatchInputTopics] = useState<string>(
    '3 Deep-Sea Creatures That Defy Physics\nWhy Ancient Roman Concrete Lasted 2,000 Years'
  );
  const [batchJobs, setBatchJobs] = useState<BatchRenderJob[]>([]);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [restApiResponse, setRestApiResponse] = useState<string>('');
  const [restTaskId, setRestTaskId] = useState<string>('');

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const subtitleCues = useMemo(() => {
    if (customSrtOverride && customSrtOverride.length > 0) return customSrtOverride;
    return buildSubtitlesFromScenes(scenes);
  }, [scenes, customSrtOverride]);

  const srtText = useMemo(() => serializeSubtitlesToSrt(subtitleCues), [subtitleCues]);

  useEffect(() => {
    setSrtDraftText(srtText);
  }, [srtText]);

  const totalDurationSec = useMemo(
    () => Number(Math.max(1, scenes.reduce((sum, s) => sum + s.durationSeconds, 0)).toFixed(1)),
    [scenes]
  );

  // Locate active scene & cue at elapsedSec
  const getSceneAndCueAtTime = useCallback(
    (tSec: number) => {
      let acc = 0;
      let activeScene = scenes[0];
      let sceneLocalSec = 0;
      let sceneIdx = 0;
      for (let i = 0; i < scenes.length; i++) {
        const s = scenes[i];
        if (tSec <= acc + s.durationSeconds || i === scenes.length - 1) {
          activeScene = s;
          sceneLocalSec = Math.max(0, tSec - acc);
          sceneIdx = i;
          break;
        }
        acc += s.durationSeconds;
      }
      const cue =
        subtitleCues.find((c) => tSec >= c.startSec && tSec <= c.endSec) ||
        subtitleCues[sceneIdx] ||
        null;
      return { activeScene, sceneLocalSec, sceneIdx, cue };
    },
    [scenes, subtitleCues]
  );

  // Preload scene images cleanly without blocking UI
  useEffect(() => {
    scenes.forEach((sc) => {
      if (sc.mediaUrl && !imageCacheRef.current.has(sc.mediaUrl)) {
        loadImageElement(sc.mediaUrl).then((img) => {
          if (img) imageCacheRef.current.set(sc.mediaUrl, img);
        });
      }
    });
  }, [scenes]);

  // Draw current frame whenever time or visual config updates
  const renderPreviewAtTime = useCallback(
    (tSec: number) => {
      const canvas = previewCanvasRef.current;
      if (!canvas || scenes.length === 0) return;
      const dims = getResolutionDimensions(config.videoAspect, config.videoResolution, true);
      if (canvas.width !== dims.width || canvas.height !== dims.height) {
        canvas.width = dims.width;
        canvas.height = dims.height;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const { activeScene, sceneLocalSec, cue } = getSceneAndCueAtTime(tSec);
      const cachedImg = activeScene?.mediaUrl
        ? imageCacheRef.current.get(activeScene.mediaUrl) || null
        : null;
      drawAutoShortFrameToCanvas(
        ctx,
        dims.width,
        dims.height,
        activeScene,
        cachedImg,
        tSec,
        sceneLocalSec,
        cue,
        config
      );
    },
    [scenes, config, getSceneAndCueAtTime]
  );

  useEffect(() => {
    renderPreviewAtTime(currentTime);
  }, [currentTime, renderPreviewAtTime]);

  // Real-time 30fps playback loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= totalDurationSec) {
          setIsPlaying(false);
          if (audioPlayerRef.current) {
            audioPlayerRef.current.pause();
            audioPlayerRef.current.currentTime = 0;
          }
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, totalDurationSec]);

  const appendLog = (msg: string) => {
    const ts = new Date().toLocaleTimeString([], { hour12: false });
    setPipelineLogs((prev) => [...prev.slice(-24), `[${ts}] ${msg}`]);
  };

  const updateConfig = <K extends keyof AutoShortsConfig>(key: K, value: AutoShortsConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // Stage 1: Generate AI Script & Extract Keywords
  const handleGenerateScript = async (): Promise<AutoShortScene[]> => {
    setIsScriptLoading(true);
    setStatusNotice('');
    appendLog(`Generating script & visual keywords for "${config.videoSubject}" (${config.videoLanguage})...`);
    try {
      const res = await fetch('/api/autoshorts/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          video_subject: config.videoSubject,
          video_language: config.videoLanguage,
          video_tone: config.videoTone,
          target_duration_sec: config.targetDurationSec,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      const nextScript = data.video_script || buildDeterministicFallbackScript(config.videoSubject, config.videoLanguage, config.targetDurationSec);
      updateConfig('videoScript', nextScript);
      if (data.seo_title) {
        setSeoMeta({
          title: data.seo_title,
          description: data.seo_description || '',
          hashtags: Array.isArray(data.hashtags) ? data.hashtags : [],
        });
      }
      const builtScenes = splitScriptIntoScenes(nextScript, config, mediaPool, 0).map((sc, idx) => {
        const aiScene = Array.isArray(data.scenes) ? data.scenes[idx] : undefined;
        return aiScene
          ? {
              ...sc,
              searchTerm: aiScene.searchTerm || sc.searchTerm,
              highlightedWord: (aiScene.highlightedWord || sc.highlightedWord).toUpperCase(),
            }
          : sc;
      });
      setCustomSrtOverride(null);
      setScenes(builtScenes);
      setCurrentTime(0);
      appendLog(`Script ready: ${builtScenes.length} timed scenes & search terms extracted.`);
      return builtScenes;
    } catch (err: any) {
      const fallbackScript = buildDeterministicFallbackScript(
        config.videoSubject,
        config.videoLanguage,
        config.targetDurationSec
      );
      updateConfig('videoScript', fallbackScript);
      const builtScenes = splitScriptIntoScenes(fallbackScript, config, mediaPool, 0);
      setCustomSrtOverride(null);
      setScenes(builtScenes);
      setStatusNotice(`AI service busy (${err?.message || 'fallback'}). Applied structured script splitter locally.`);
      appendLog(`Script generated locally via deterministic scene splitter (${builtScenes.length} scenes).`);
      return builtScenes;
    } finally {
      setIsScriptLoading(false);
    }
  };

  // Stage 2: Apply Custom Script & Split into Scenes
  const handleApplyCustomScript = () => {
    const nextScenes = splitScriptIntoScenes(config.videoScript, config, mediaPool, 0);
    setCustomSrtOverride(null);
    setScenes(nextScenes);
    setCurrentTime(0);
    appendLog(`Split script into ${nextScenes.length} timed scenes (${totalDurationSec}s).`);
  };

  // Stage 2B: Search Pexels / Pixabay Stock Media with Key Rotation
  const handleFetchStockMedia = async (targetScenes: AutoShortScene[] = scenes): Promise<MediaAssetItem[]> => {
    if (config.materialSource === 'procedural' || config.materialSource === 'local') {
      appendLog(`Material mode set to ${config.materialSource}. Using local/procedural backdrops.`);
      return mediaPool;
    }
    setIsMediaSearching(true);
    const queries = Array.from(new Set(targetScenes.map((s) => s.searchTerm).filter(Boolean)));
    appendLog(`Querying ${config.materialSource} for ${queries.length} visual keyword sets...`);
    try {
      const pexelsApiKeys = config.pexelsApiKeysRaw.split(',').map((s) => s.trim()).filter(Boolean);
      const pixabayApiKeys = config.pixabayApiKeysRaw.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await fetch('/api/autoshorts/search-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          queries,
          aspectRatio: config.videoAspect,
          source: config.materialSource,
          pexelsApiKeys,
          pixabayApiKeys,
        }),
      });
      const data = await res.json();
      const items: MediaAssetItem[] = Array.isArray(data.items) ? data.items : [];
      if (items.length > 0) {
        setMediaPool(items);
        const mapped = targetScenes.map((sc, i) => {
          const item =
            config.videoConcatMode === 'random'
              ? items[(i * 3 + sc.searchTerm.length) % items.length]
              : items[i % items.length];
          return {
            ...sc,
            mediaUrl: item.url,
            mediaType: item.type,
            mediaProvider: item.provider,
          };
        });
        setScenes(mapped);
        await Promise.all(
          items.slice(0, 6).map(async (item) => {
            const img = await loadImageElement(item.url);
            if (img) imageCacheRef.current.set(item.url, img);
          })
        );
        appendLog(`Fetched ${items.length} CORS-proxied stock assets via ${data.provider}.`);
        return items;
      } else {
        setStatusNotice(
          'No external StockMedia keys provided — using crisp built-in procedural motion visuals. Add your keys in Scenes & Stock to pull live stock photography.'
        );
        appendLog('Zero external stock keys configured; procedural studio canvas active.');
        return mediaPool;
      }
    } catch (err: any) {
      appendLog(`Stock search notice: ${err?.message || 'using local procedural visuals'}.`);
      return mediaPool;
    } finally {
      setIsMediaSearching(false);
    }
  };

  // Stage 2C: Upload local media image into scene or shared pool
  const handleUploadLocalMedia = (files: FileList | null, targetSceneIdx?: number) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file, fIdx) => {
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = String(reader.result || '');
        if (!dataUrl) return;
        const asset: MediaAssetItem = {
          id: `local-${Date.now()}-${fIdx}`,
          provider: 'local',
          type: 'image',
          url: dataUrl,
          previewUrl: dataUrl,
          query: file.name,
          width: 1080,
          height: 1920,
        };
        const img = await loadImageElement(dataUrl);
        if (img) imageCacheRef.current.set(dataUrl, img);
        setMediaPool((prev) => [asset, ...prev]);
        if (typeof targetSceneIdx === 'number') {
          setScenes((prev) =>
            prev.map((sc, i) =>
              i === targetSceneIdx
                ? { ...sc, mediaUrl: dataUrl, mediaType: 'image', mediaProvider: 'local' }
                : sc
            )
          );
        }
        appendLog(`Loaded local media asset "${file.name}".`);
      };
      reader.readAsDataURL(file);
    });
  };

  // Stage 3: Voice Synthesis / Audition & Custom Audio Upload + Transcription
  const handleAuditionVoice = async () => {
    const sampleText = scenes.map((s) => s.text).join(' ').slice(0, 600);
    setVoiceStatus('Synthesizing voice narration...');
    appendLog(`Auditioning voice profile ${config.voiceName} (${config.ttsProvider})...`);

    if (config.ttsProvider === 'gemini_tts') {
      try {
        const voiceObj = VOICE_OPTIONS.find((v) => v.id === config.voiceName);
        const res = await fetch('/api/gemini/generate-speech', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: sampleText,
            voiceName: voiceObj?.geminiVoice || 'Zephyr',
          }),
        });
        const data = await res.json();
        if (res.ok && data.audioBase64) {
          const samples = decodePcmBase64ToFloat32(data.audioBase64);
          setVoicePcmSamples(samples);
          setVoiceSampleRate(24000);
          setVoiceStatus(`TrueArtAvatar Neural TTS synthesized ${(samples.length / 24000).toFixed(1)}s vocal track.`);
          appendLog(`TrueArtAvatar Neural TTS audio cached (${(samples.length / 24000).toFixed(1)}s).`);
          // Play via WebAudio / mix
          const mix = synthesizeMasterMixWav(totalDurationSec, subtitleCues, config, samples, 24000, customBgmSamples);
          const url = URL.createObjectURL(new Blob([mix.wavBytes], { type: 'audio/wav' }));
          setMixAudioUrl(url);
          if (audioPlayerRef.current) {
            audioPlayerRef.current.src = url;
            audioPlayerRef.current.muted = isMuted;
            audioPlayerRef.current.play().catch(() => {});
          }
          return;
        }
        throw new Error(data.error || 'TrueArtAvatar Neural TTS unavailable');
      } catch (err: any) {
        setVoiceStatus(`TrueArtAvatar Neural TTS unavailable (${err.message}); falling back to browser neural speech.`);
      }
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(sampleText);
      utter.rate = Math.max(0.5, Math.min(2, config.voiceRate));
      utter.pitch = Math.max(0.5, Math.min(2, 1 + config.voicePitch / 100));
      utter.volume = Math.max(0, Math.min(1, config.voiceVolume / 100));
      const voices = window.speechSynthesis.getVoices();
      const langPrefix = config.videoLanguage.split('-')[0];
      const matched = voices.find((v) => v.lang.startsWith(langPrefix)) || voices[0];
      if (matched) utter.voice = matched;
      utter.onstart = () => setVoiceStatus(`Speaking live via ${matched?.name || 'System Neural Voice'}`);
      utter.onend = () => setVoiceStatus('Voice preview finished.');
      window.speechSynthesis.speak(utter);
    } else {
      setVoiceStatus('Browser speech synthesis is unsupported in this environment; upload a WAV/MP3 or use BGM mix.');
    }
  };

  const handleUploadCustomVoice = async (file: File | undefined) => {
    if (!file) return;
    setCustomAudioName(file.name);
    setVoiceStatus(`Decoding "${file.name}"...`);
    try {
      const arrayBuf = await file.arrayBuffer();
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const decoded = await audioCtx.decodeAudioData(arrayBuf.slice(0));
      const ch0 = decoded.getChannelData(0);
      setVoicePcmSamples(new Float32Array(ch0));
      setVoiceSampleRate(decoded.sampleRate);
      await audioCtx.close();
      setVoiceStatus(`Loaded "${file.name}" (${decoded.duration.toFixed(1)}s @ ${decoded.sampleRate}Hz).`);
      appendLog(`Custom vocal track "${file.name}" decoded (${decoded.duration.toFixed(1)}s).`);
    } catch (err: any) {
      setVoiceStatus(`Failed to decode audio: ${err?.message || 'unsupported file'}`);
    }
  };

  const handleTranscribeCustomVoice = async () => {
    if (!voicePcmSamples || voicePcmSamples.length === 0) {
      setVoiceStatus('Upload a custom WAV/MP3 narration file first to transcribe into SRT.');
      return;
    }
    setVoiceStatus('Transcribing uploaded voice track into SRT...');
    try {
      const mix = synthesizeMasterMixWav(
        voicePcmSamples.length / voiceSampleRate,
        [],
        { ...config, bgmMode: 'none', includeTransitionSfx: false },
        voicePcmSamples,
        voiceSampleRate
      );
      const res = await fetch('/api/autoshorts/transcribe-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64: mix.base64, mimeType: 'audio/wav' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Transcription error');
      if (data.srtText) {
        const parsedCues = parseSrtToCues(data.srtText);
        if (parsedCues.length > 0) {
          setCustomSrtOverride(parsedCues);
          setSrtDraftText(data.srtText);
          setVoiceStatus(`Aligned ${parsedCues.length} transcribed subtitle cues from audio.`);
          appendLog(`Transcribed uploaded audio into ${parsedCues.length} timed SRT blocks.`);
          return;
        }
      }
      throw new Error('No SRT blocks detected in transcription.');
    } catch (err: any) {
      setVoiceStatus(`Transcription notice: ${err?.message || 'failed'}`);
    }
  };

  const handleUploadCustomBgm = async (file: File | undefined) => {
    if (!file) return;
    setCustomBgmName(file.name);
    try {
      const arrayBuf = await file.arrayBuffer();
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const decoded = await audioCtx.decodeAudioData(arrayBuf.slice(0));
      setCustomBgmSamples(new Float32Array(decoded.getChannelData(0)));
      updateConfig('bgmMode', 'custom');
      await audioCtx.close();
      appendLog(`Loaded custom BGM "${file.name}" (${decoded.duration.toFixed(1)}s).`);
    } catch (err: any) {
      setStatusNotice(`Could not decode custom BGM: ${err?.message || 'invalid audio'}`);
    }
  };

  const buildCurrentMasterWav = () => {
    const mix = synthesizeMasterMixWav(
      totalDurationSec,
      subtitleCues,
      config,
      voicePcmSamples,
      voiceSampleRate,
      customBgmSamples
    );
    const blob = new Blob([mix.wavBytes], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    setMixAudioUrl(url);
    return { ...mix, blob, url };
  };

  // Stage 6: Real Deterministic Canvas Frame Sequence -> /api/media/render-frames FFmpeg Encoder
  const renderMasterVideo = async (
    targetFormat: 'mp4' | 'webm' | 'gif' = renderFormat,
    scenesOverride: AutoShortScene[] = scenes
  ) => {
    setIsRendering(true);
    setRenderProgress(5);
    setIsPlaying(false);
    appendLog(`Starting FFmpeg ${targetFormat.toUpperCase()} render (${config.videoAspect} @ ${config.videoResolution})...`);

    try {
      const cues = buildSubtitlesFromScenes(scenesOverride);
      const durSec = Math.max(1, scenesOverride.reduce((sum, s) => sum + s.durationSeconds, 0));

      // Step 1: Ensure every scene URL is preloaded safely
      await Promise.all(
        scenesOverride.map(async (sc) => {
          if (sc.mediaUrl && !imageCacheRef.current.has(sc.mediaUrl)) {
            const img = await loadImageElement(sc.mediaUrl);
            if (img) imageCacheRef.current.set(sc.mediaUrl, img);
          }
        })
      );

      // Step 2: Synthesize real BGM + Vocal Auto-Ducked WAV mix
      setRenderProgress(15);
      const mix = synthesizeMasterMixWav(
        durSec,
        cues,
        config,
        voicePcmSamples,
        voiceSampleRate,
        customBgmSamples
      );
      setMixAudioUrl(URL.createObjectURL(new Blob([mix.wavBytes], { type: 'audio/wav' })));

      // Step 3: Capture clean canvas frames capped smoothly within FFmpeg 600-frame limit
      const dims = getResolutionDimensions(config.videoAspect, config.videoResolution, true);
      const maxFrames = targetFormat === 'gif' ? 180 : 320;
      const renderFps = Math.max(8, Math.min(20, Math.floor(maxFrames / durSec)));
      const totalFrames = Math.max(16, Math.min(maxFrames, Math.round(durSec * renderFps)));

      const offscreen = document.createElement('canvas');
      offscreen.width = dims.width;
      offscreen.height = dims.height;
      const ctx = offscreen.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      const frames: string[] = [];
      for (let f = 0; f < totalFrames; f++) {
        const t = (f / totalFrames) * durSec;
        let acc = 0;
        let activeScene = scenesOverride[0];
        let localSec = 0;
        let sceneIdx = 0;
        for (let i = 0; i < scenesOverride.length; i++) {
          const s = scenesOverride[i];
          if (t <= acc + s.durationSeconds || i === scenesOverride.length - 1) {
            activeScene = s;
            localSec = Math.max(0, t - acc);
            sceneIdx = i;
            break;
          }
          acc += s.durationSeconds;
        }
        const cue = cues.find((c) => t >= c.startSec && t <= c.endSec) || cues[sceneIdx] || null;
        const img = activeScene.mediaUrl ? imageCacheRef.current.get(activeScene.mediaUrl) || null : null;

        drawAutoShortFrameToCanvas(ctx, dims.width, dims.height, activeScene, img, t, localSec, cue, config);
        frames.push(offscreen.toDataURL('image/png'));

        if (f % 12 === 0) {
          setRenderProgress(15 + Math.round((f / totalFrames) * 55));
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      setRenderProgress(75);
      appendLog(`Captured ${frames.length} composite frames (${renderFps} fps). Encoding via server FFmpeg...`);

      const cleanName = config.videoSubject
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .slice(0, 36) || 'trueart_autoshort';

      const res = await fetch('/api/media/render-frames', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frames,
          fps: renderFps,
          width: dims.width,
          height: dims.height,
          format: targetFormat,
          crf: 20,
          preset: 'fast',
          audioBase64: mix.base64,
          filename: cleanName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'FFmpeg encode error');

      const rawBytes = atob(data.videoBase64);
      const byteArr = new Uint8Array(rawBytes.length);
      for (let i = 0; i < rawBytes.length; i++) byteArr[i] = rawBytes.charCodeAt(i);
      const videoBlob = new Blob([byteArr], { type: data.mimeType || 'video/mp4' });
      const blobUrl = URL.createObjectURL(videoBlob);

      setRenderedVideoUrl(blobUrl);
      setRenderedVideoMeta({
        filename: data.filename,
        sizeBytes: data.sizeBytes,
        ffmpegCommand: data.ffmpegCommand,
      });
      setViewportMode('master');
      setRenderProgress(100);
      appendLog(
        `Render complete: ${data.filename} (${(data.sizeBytes / 1024).toFixed(1)} KB, ${data.durationSec}s).`
      );
      return blobUrl;
    } catch (err: any) {
      setStatusNotice(`Video render failed: ${err?.message || 'Unknown error'}`);
      appendLog(`Render error: ${err?.message || 'Unknown error'}`);
      return null;
    } finally {
      setIsRendering(false);
    }
  };

  // End-to-End One-Click Pipeline Runner
  const handleRunFullPipeline = async () => {
    setPipelineLogs([]);
    appendLog('Initializing TrueArtAvatar AutoShorts full synthesis pipeline...');
    const activeScenes =
      config.scriptMode === 'ai_prompt' ? await handleGenerateScript() : splitScriptIntoScenes(config.videoScript, config, mediaPool, 0);
    if (config.scriptMode === 'custom_script') setScenes(activeScenes);
    await handleFetchStockMedia(activeScenes);
    const outUrl = await renderMasterVideo(renderFormat, activeScenes);
    if (outUrl) {
      setCurrentTime(0);
    }
  };

  // Stage 5: Enqueue & Run Batch Variants
  const handleEnqueueVariants = () => {
    const lines = batchInputTopics
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const topicsToQueue = lines.length > 0 ? lines : [config.videoSubject];
    const newJobs: BatchRenderJob[] = [];
    topicsToQueue.forEach((t) => {
      for (let v = 1; v <= Math.max(1, Math.min(5, config.videoCount)); v++) {
        newJobs.push({
          id: `AS-${Math.floor(1000 + Math.random() * 9000)}`,
          variantIndex: v,
          topic: t,
          aspectRatio: config.videoAspect,
          voiceName: config.voiceName,
          status: 'queued',
          progress: 0,
          durationSec: config.targetDurationSec,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          scenesCount: 0,
        });
      }
    });
    setBatchJobs((prev) => [...newJobs, ...prev]);
    appendLog(`Queued ${newJobs.length} render task(s) across ${config.nThreads} worker thread budget.`);
  };

  const handleRunBatchQueue = async () => {
    const queued = batchJobs.filter((j) => j.status === 'queued' || j.status === 'failed');
    if (queued.length === 0 || isBatchRunning) return;
    setIsBatchRunning(true);

    for (const job of queued) {
      setBatchJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, status: 'processing', progress: 20 } : j))
      );
      try {
        const script = buildDeterministicFallbackScript(
          job.topic,
          config.videoLanguage,
          job.durationSec
        );
        const variantScenes = splitScriptIntoScenes(
          script,
          { ...config, videoSubject: job.topic },
          mediaPool,
          job.variantIndex
        );
        const cues = buildSubtitlesFromScenes(variantScenes);
        const srt = serializeSubtitlesToSrt(cues);
        const dur = variantScenes.reduce((sum, s) => sum + s.durationSeconds, 0);
        const mix = synthesizeMasterMixWav(dur, cues, config);
        const audioUrl = URL.createObjectURL(new Blob([mix.wavBytes], { type: 'audio/wav' }));

        setBatchJobs((prev) =>
          prev.map((j) =>
            j.id === job.id
              ? {
                  ...j,
                  status: 'completed',
                  progress: 100,
                  durationSec: Number(dur.toFixed(1)),
                  scenesCount: variantScenes.length,
                  srtText: srt,
                  audioUrl,
                }
              : j
          )
        );
      } catch (err: any) {
        setBatchJobs((prev) =>
          prev.map((j) =>
            j.id === job.id
              ? { ...j, status: 'failed', progress: 0, error: err?.message || 'Error' }
              : j
          )
        );
      }
    }
    setIsBatchRunning(false);
  };

  // Stage 6: Test Live REST API v1 Endpoint
  const handleTestRestApiSubmit = async () => {
    const payload = {
      video_subject: config.videoSubject,
      video_script: config.videoScript,
      video_terms: scenes.map((s) => s.searchTerm),
      video_aspect: config.videoAspect,
      video_concat_mode: config.videoConcatMode,
      video_transition_mode: config.videoTransitionMode,
      video_clip_duration: config.videoClipDuration,
      video_count: config.videoCount,
      voice_name: config.voiceName,
      voice_rate: config.voiceRate,
      bgm_type: config.bgmMode,
      bgm_volume: config.bgmVolume,
      subtitle_enabled: config.subtitleEnabled,
      subtitle_position: config.subtitlePosition,
      n_threads: config.nThreads,
    };
    const res = await fetch('/api/autoshorts/v1/videos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data?.data?.task_id) setRestTaskId(data.data.task_id);
    setRestApiResponse(JSON.stringify(data, null, 2));
  };

  const handleFetchRestTask = async () => {
    if (!restTaskId) return;
    const res = await fetch(`/api/autoshorts/v1/tasks/${encodeURIComponent(restTaskId)}`);
    const data = await res.json();
    setRestApiResponse(JSON.stringify(data, null, 2));
  };

  const activeInfo = getSceneAndCueAtTime(currentTime);
  const tomlPreview = useMemo(() => generateAutoShortsToml(config, scenes), [config, scenes]);

  const tabs: { id: AutoShortsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'pipeline_setup', label: '01. Pipeline Setup', icon: <Wand2 className="w-3.5 h-3.5" /> },
    { id: 'scenes_stock', label: '02. Scenes & Stock', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'voice_bgm', label: '03. Voice & BGM Mix', icon: <Mic className="w-3.5 h-3.5" /> },
    { id: 'subtitles_srt', label: '04. Captions & SRT', icon: <Type className="w-3.5 h-3.5" /> },
    { id: 'batch_queue', label: '05. Batch & Queue', icon: <Film className="w-3.5 h-3.5" /> },
    { id: 'config_api', label: '06. Config & API', icon: <Terminal className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#090b10] text-slate-100 overflow-hidden font-sans">
      <audio ref={audioPlayerRef} className="hidden" />

      {/* Top Workspace Header */}
      <header className="border-b border-slate-800 bg-[#0d1119] px-5 py-3 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition"
              title="Back to Studio Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
              <span>TrueArtAvatar Studio</span>
              <span aria-hidden="true">/</span>
              <span className="text-sky-400">AutoShorts Factory</span>
              <span aria-hidden="true">·</span>
              <span>{scenes.length} Scenes</span>
              <span aria-hidden="true">·</span>
              <span>{totalDurationSec}s Total</span>
            </div>
            <h1 className="text-base font-semibold text-white truncate">
              Automated Topic-to-Short Video & Subtitle Synthesis
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onNavigateToYouTube && (
            <button
              onClick={onNavigateToYouTube}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300 hover:text-white transition"
            >
              Channel Commander
            </button>
          )}
          {onNavigateToRankChief && (
            <button
              onClick={onNavigateToRankChief}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300 hover:text-white transition"
            >
              SEO Audit
            </button>
          )}
          {onNavigateToCommandLine && (
            <button
              onClick={onNavigateToCommandLine}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300 hover:text-white transition"
            >
              CLI Shell
            </button>
          )}
        </div>
      </header>

      {/* Segmented Navigation Bar */}
      <nav className="border-b border-slate-800 bg-[#0b0e15] px-5 py-2 flex items-center justify-between gap-4 overflow-x-auto scrollbar-none shrink-0">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/90 border border-slate-800">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
          <span>{config.videoAspect}</span>
          <span>·</span>
          <span>{config.videoResolution}</span>
          <span>·</span>
          <span>{config.videoTransitionMode}</span>
          <span>·</span>
          <span>{config.nThreads} Threads</span>
        </div>
      </nav>

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* LEFT COLUMN: Configuration & Production Controls (7 Cols) */}
        <div className="lg:col-span-7 overflow-y-auto p-6 space-y-6 border-b lg:border-b-0 lg:border-r border-slate-800">
          {statusNotice && (
            <div className="px-4 py-3 rounded-lg bg-amber-950/40 border border-amber-800/60 text-xs text-amber-200 flex items-center justify-between gap-3">
              <span>{statusNotice}</span>
              <button
                onClick={() => setStatusNotice('')}
                className="text-amber-300 hover:text-white font-medium shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* TAB 01: PIPELINE SETUP */}
          {activeTab === 'pipeline_setup' && (
            <div className="space-y-6">
              <div className="space-y-4 pb-6 border-b border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">01. Topic & Narration Script</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Generate a spoken narration script with stock keyword queries or paste your own custom script.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
                    <button
                      onClick={() => updateConfig('scriptMode', 'ai_prompt')}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                        config.scriptMode === 'ai_prompt' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      AI Topic Generator
                    </button>
                    <button
                      onClick={() => updateConfig('scriptMode', 'custom_script')}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                        config.scriptMode === 'custom_script' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Custom Script
                    </button>
                  </div>
                </div>

                {config.scriptMode === 'ai_prompt' ? (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={config.videoSubject}
                        onChange={(e) => updateConfig('videoSubject', e.target.value)}
                        placeholder="Enter video subject or thesis..."
                        className="flex-1 bg-[#0f131c] border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
                      />
                      <button
                        onClick={handleGenerateScript}
                        disabled={isScriptLoading}
                        className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50"
                      >
                        {isScriptLoading ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                        )}
                        <span>{isScriptLoading ? 'Writing Script...' : 'Generate Script'}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {NICHE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          onClick={() => updateConfig('videoSubject', preset)}
                          className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 hover:text-white transition text-left"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-medium text-slate-300">Active Narration Script (One Sentence Per Scene)</label>
                    <button
                      onClick={handleApplyCustomScript}
                      className="text-sky-400 hover:text-sky-300 font-medium transition"
                    >
                      Split Script Into Scenes
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    value={config.videoScript}
                    onChange={(e) => updateConfig('videoScript', e.target.value)}
                    className="w-full bg-[#0f131c] border border-slate-800 rounded-lg p-3 text-xs text-slate-200 font-mono leading-relaxed focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Assembly & Formatting Parameters */}
              <div className="space-y-4 pb-6 border-b border-slate-800">
                <h2 className="text-sm font-semibold text-white">02. Video Framing, Assembly & Concurrency</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Aspect Ratio</label>
                    <select
                      value={config.videoAspect}
                      onChange={(e) => updateConfig('videoAspect', e.target.value as AspectRatioPreset)}
                      className="w-full bg-[#0f131c] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                    >
                      <option value="9:16">9:16 Vertical (Shorts)</option>
                      <option value="16:9">16:9 Landscape</option>
                      <option value="1:1">1:1 Square</option>
                      <option value="4:5">4:5 Portrait Feed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Resolution</label>
                    <select
                      value={config.videoResolution}
                      onChange={(e) => updateConfig('videoResolution', e.target.value as '720p' | '1080p')}
                      className="w-full bg-[#0f131c] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                    >
                      <option value="1080p">1080p HD</option>
                      <option value="720p">720p Fast</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Concatenation</label>
                    <select
                      value={config.videoConcatMode}
                      onChange={(e) => updateConfig('videoConcatMode', e.target.value as any)}
                      className="w-full bg-[#0f131c] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                    >
                      <option value="random">Random Shuffle</option>
                      <option value="sequential">Sequential Order</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Transition Mode</label>
                    <select
                      value={config.videoTransitionMode}
                      onChange={(e) => updateConfig('videoTransitionMode', e.target.value as any)}
                      className="w-full bg-[#0f131c] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                    >
                      <option value="Shuffle">Shuffle Transitions</option>
                      <option value="ZoomIn">ZoomIn</option>
                      <option value="ZoomOut">ZoomOut</option>
                      <option value="FadeIn">FadeIn</option>
                      <option value="FadeOut">FadeOut</option>
                      <option value="SlideIn">SlideIn</option>
                      <option value="SlideOut">SlideOut</option>
                      <option value="None">None (Hard Cut)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Clip Max Duration (s)</label>
                    <input
                      type="number"
                      min={2}
                      max={15}
                      step={0.5}
                      value={config.videoClipDuration}
                      onChange={(e) => updateConfig('videoClipDuration', Number(e.target.value) || 4)}
                      className="w-full bg-[#0f131c] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Language</label>
                    <select
                      value={config.videoLanguage}
                      onChange={(e) => updateConfig('videoLanguage', e.target.value)}
                      className="w-full bg-[#0f131c] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                    >
                      <option value="en-US">English (en-US)</option>
                      <option value="hi-IN">Hindi (hi-IN)</option>
                      <option value="es-ES">Spanish (es-ES)</option>
                      <option value="fr-FR">French (fr-FR)</option>
                      <option value="ja-JP">Japanese (ja-JP)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Batch Variants</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={config.videoCount}
                      onChange={(e) => updateConfig('videoCount', Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                      className="w-full bg-[#0f131c] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Render Threads</label>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={config.nThreads}
                      onChange={(e) => updateConfig('nThreads', Math.max(1, Math.min(8, Number(e.target.value) || 4)))}
                      className="w-full bg-[#0f131c] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>
              </div>

              {/* Primary Execution Controls */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleRunFullPipeline}
                    disabled={isRendering || isScriptLoading}
                    className="flex-1 min-w-[220px] py-3 px-5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isRendering ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span className="font-mono tabular-nums">Rendering Video ({renderProgress}%)</span>
                      </>
                    ) : (
                      <>
                        <Film className="w-4 h-4" />
                        <span>Run Full Pipeline & Render {renderFormat.toUpperCase()}</span>
                      </>
                    )}
                  </button>

                  <select
                    value={renderFormat}
                    onChange={(e) => setRenderFormat(e.target.value as any)}
                    className="bg-[#0f131c] border border-slate-800 rounded-lg px-3 py-3 text-xs font-mono text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="mp4">MP4 (H.264 + AAC)</option>
                    <option value="webm">WebM (VP9 + Opus)</option>
                    <option value="gif">GIF (Animated)</option>
                  </select>
                </div>

                {/* SEO & Metadata Summary */}
                <div className="p-4 rounded-lg bg-[#0f131c] border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">Generated Publishing Metadata</span>
                    <button
                      onClick={() =>
                        handleCopy(
                          `${seoMeta.title}\n\n${seoMeta.description}\n\n${seoMeta.hashtags.join(' ')}`,
                          'seo_meta'
                        )
                      }
                      className="text-sky-400 hover:text-sky-300 flex items-center gap-1"
                    >
                      {copiedKey === 'seo_meta' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === 'seo_meta' ? 'Copied' : 'Copy Metadata'}</span>
                    </button>
                  </div>
                  <div className="text-sm font-medium text-white">{seoMeta.title}</div>
                  <p className="text-xs text-slate-400">{seoMeta.description}</p>
                  <div className="text-xs text-sky-400 font-mono">{seoMeta.hashtags.join(' ')}</div>
                </div>

                {pipelineLogs.length > 0 && (
                  <div className="p-4 rounded-lg bg-[#06080d] border border-slate-800 space-y-2">
                    <div className="text-xs font-medium text-slate-300">Pipeline Execution Log</div>
                    <div className="max-h-36 overflow-y-auto space-y-1 font-mono text-[11px] text-slate-400">
                      {pipelineLogs.map((entry, idx) => (
                        <div key={idx}>{entry}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 02: SCENES & STOCK MEDIA */}
          {activeTab === 'scenes_stock' && (
            <div className="space-y-6">
              <div className="p-4 rounded-lg bg-[#0f131c] border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Stock Media Sourcing & Local Pool</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Query TrueArtAvatar StockMedia A or B with automatic key rotation, upload custom clips, or render with procedural motion.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white cursor-pointer flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Pool Images</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => handleUploadLocalMedia(e.target.files)}
                      />
                    </label>
                    <button
                      onClick={() => handleFetchStockMedia(scenes)}
                      disabled={isMediaSearching}
                      className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isMediaSearching ? 'animate-spin' : ''}`} />
                      <span>Fetch Stock Assets</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Material Provider</label>
                    <select
                      value={config.materialSource}
                      onChange={(e) => updateConfig('materialSource', e.target.value as any)}
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                    >
                      <option value="pexels_pixabay">TrueArtAvatar StockMedia Dual Pool</option>
                      <option value="pexels">StockMedia Stream A Only</option>
                      <option value="pixabay">StockMedia Stream B Only</option>
                      <option value="local">Local Uploaded Pool</option>
                      <option value="procedural">Procedural Motion Backdrop</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">StockMedia Stream A Keys (comma-separated)</label>
                    <input
                      type="password"
                      value={config.pexelsApiKeysRaw}
                      onChange={(e) => updateConfig('pexelsApiKeysRaw', e.target.value)}
                      placeholder="Optional key1, key2..."
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">StockMedia Stream B Keys (comma-separated)</label>
                    <input
                      type="password"
                      value={config.pixabayApiKeysRaw}
                      onChange={(e) => updateConfig('pixabayApiKeysRaw', e.target.value)}
                      placeholder="Optional key1, key2..."
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Scene Breakdown ({scenes.length})</h3>
                <button
                  onClick={() =>
                    setScenes((prev) => [
                      ...prev,
                      {
                        id: `scene-custom-${Date.now()}`,
                        order: prev.length + 1,
                        text: 'Follow for the next deep-dive breakdown.',
                        searchTerm: 'modern studio workspace',
                        mediaUrl: '',
                        mediaType: 'procedural',
                        mediaProvider: 'procedural',
                        durationSeconds: 3.5,
                        transition: 'ZoomIn',
                        accentHex: '#38bdf8',
                        highlightedWord: 'FOLLOW',
                      },
                    ])
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Scene</span>
                </button>
              </div>

              <div className="space-y-3">
                {scenes.map((scene, idx) => (
                  <div
                    key={scene.id}
                    className={`p-4 rounded-lg border transition ${
                      activeInfo.sceneIdx === idx
                        ? 'bg-[#121826] border-sky-500/70'
                        : 'bg-[#0f131c] border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Scene Visual Slot */}
                      <div className="w-24 h-24 rounded-md overflow-hidden bg-slate-950 border border-slate-800 shrink-0 relative flex items-center justify-center">
                        {scene.mediaUrl ? (
                          <img src={scene.mediaUrl} alt={scene.searchTerm} className="w-full h-full object-cover" />
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center text-[10px] font-mono text-slate-300 text-center p-1"
                            style={{
                              background: `radial-gradient(circle, ${scene.accentHex}55, #090b10)`,
                            }}
                          >
                            Procedural
                          </div>
                        )}
                        <label
                          className="absolute bottom-1 right-1 p-1 rounded bg-black/75 text-white cursor-pointer hover:bg-sky-600 transition"
                          title="Replace Scene Visual"
                        >
                          <FolderOpen className="w-3 h-3" />
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleUploadLocalMedia(e.target.files, idx)}
                          />
                        </label>
                      </div>

                      {/* Scene Inputs */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono tabular-nums text-slate-400">
                            Scene {idx + 1} · {scene.durationSeconds.toFixed(1)}s · {scene.mediaProvider}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              disabled={idx === 0}
                              onClick={() => {
                                if (idx === 0) return;
                                const copy = [...scenes];
                                [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                setScenes(copy);
                              }}
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 disabled:opacity-30"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              disabled={idx === scenes.length - 1}
                              onClick={() => {
                                if (idx === scenes.length - 1) return;
                                const copy = [...scenes];
                                [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                                setScenes(copy);
                              }}
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 disabled:opacity-30"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              disabled={scenes.length <= 1}
                              onClick={() => setScenes(scenes.filter((_, i) => i !== idx))}
                              className="p-1 rounded hover:bg-red-950/60 text-slate-400 hover:text-red-400 disabled:opacity-30"
                              title="Delete Scene"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          value={scene.text}
                          onChange={(e) => {
                            const updated = [...scenes];
                            updated[idx] = { ...updated[idx], text: e.target.value };
                            setCustomSrtOverride(null);
                            setScenes(updated);
                          }}
                          className="w-full bg-[#090b10] border border-slate-800 rounded-md px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={scene.searchTerm}
                            onChange={(e) => {
                              const updated = [...scenes];
                              updated[idx] = { ...updated[idx], searchTerm: e.target.value };
                              setScenes(updated);
                            }}
                            placeholder="Stock search keywords"
                            className="bg-[#090b10] border border-slate-800 rounded-md px-2.5 py-1 text-xs font-mono text-sky-300 focus:outline-none focus:border-sky-500"
                          />
                          <select
                            value={scene.transition}
                            onChange={(e) => {
                              const updated = [...scenes];
                              updated[idx] = { ...updated[idx], transition: e.target.value as any };
                              setScenes(updated);
                            }}
                            className="bg-[#090b10] border border-slate-800 rounded-md px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-sky-500"
                          >
                            <option value="ZoomIn">ZoomIn</option>
                            <option value="ZoomOut">ZoomOut</option>
                            <option value="FadeIn">FadeIn</option>
                            <option value="FadeOut">FadeOut</option>
                            <option value="SlideIn">SlideIn</option>
                            <option value="SlideOut">SlideOut</option>
                            <option value="None">None</option>
                          </select>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-400">Dur:</span>
                            <input
                              type="number"
                              min={1.5}
                              max={20}
                              step={0.5}
                              value={scene.durationSeconds}
                              onChange={(e) => {
                                const updated = [...scenes];
                                updated[idx] = {
                                  ...updated[idx],
                                  durationSeconds: Math.max(1.5, Number(e.target.value) || 3),
                                };
                                setCustomSrtOverride(null);
                                setScenes(updated);
                              }}
                              className="w-full bg-[#090b10] border border-slate-800 rounded-md px-2 py-1 text-xs font-mono tabular-nums text-white"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 03: VOICE & BGM MIXER */}
          {activeTab === 'voice_bgm' && (
            <div className="space-y-6">
              {/* TTS Engine */}
              <div className="p-5 rounded-lg bg-[#0f131c] border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Neural Voiceover Engine</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Choose multi-language neural voice profiles, adjust speech pacing, or upload a recorded narration track.
                    </p>
                  </div>
                  <button
                    onClick={handleAuditionVoice}
                    className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Audition Voice</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Synthesis Engine</label>
                    <select
                      value={config.ttsProvider}
                      onChange={(e) => updateConfig('ttsProvider', e.target.value as any)}
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                    >
                      <option value="browser_neural">Browser Neural Speech Synthesis</option>
                      <option value="gemini_tts">TrueArtAvatar Neural Audio TTS</option>
                      <option value="custom_audio">Custom Uploaded Audio Track</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Voice Actor Profile</label>
                    <select
                      value={config.voiceName}
                      onChange={(e) => updateConfig('voiceName', e.target.value)}
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                    >
                      {VOICE_OPTIONS.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Rate</span>
                      <span className="font-mono tabular-nums text-white">{config.voiceRate.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min={0.75}
                      max={1.5}
                      step={0.05}
                      value={config.voiceRate}
                      onChange={(e) => updateConfig('voiceRate', parseFloat(e.target.value))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Pitch Shift</span>
                      <span className="font-mono tabular-nums text-white">{config.voicePitch}%</span>
                    </div>
                    <input
                      type="range"
                      min={-25}
                      max={25}
                      step={5}
                      value={config.voicePitch}
                      onChange={(e) => updateConfig('voicePitch', parseInt(e.target.value, 10))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Voice Volume</span>
                      <span className="font-mono tabular-nums text-white">{config.voiceVolume}%</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={120}
                      step={5}
                      value={config.voiceVolume}
                      onChange={(e) => updateConfig('voiceVolume', parseInt(e.target.value, 10))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                </div>

                {/* Custom Audio & Speech Transcription */}
                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white cursor-pointer flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{customAudioName || 'Upload Custom Narration (WAV/MP3)'}</span>
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) => handleUploadCustomVoice(e.target.files?.[0])}
                      />
                    </label>
                    <button
                      onClick={handleTranscribeCustomVoice}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-500 text-xs font-medium text-sky-300"
                    >
                      Transcribe Audio to SRT
                    </button>
                  </div>
                  {voiceStatus && <span className="text-xs text-slate-400">{voiceStatus}</span>}
                </div>
              </div>

              {/* Background Music & Vocal Auto-Ducking */}
              <div className="p-5 rounded-lg bg-[#0f131c] border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Background Music & Auto-Ducking</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Synthesizes procedural royalty-free music stems or custom BGM mixed with vocal ducking into 16-bit WAV.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const built = buildCurrentMasterWav();
                        if (audioPlayerRef.current) {
                          audioPlayerRef.current.src = built.url;
                          audioPlayerRef.current.muted = isMuted;
                          audioPlayerRef.current.play().catch(() => {});
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white flex items-center gap-1.5"
                    >
                      <Music className="w-3.5 h-3.5 text-sky-400" />
                      <span>Preview Mix</span>
                    </button>
                    <button
                      onClick={() => {
                        const built = buildCurrentMasterWav();
                        downloadBlob(built.blob, 'autoshorts_master_mix.wav');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download WAV</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">BGM Source Mode</label>
                    <select
                      value={config.bgmMode}
                      onChange={(e) => updateConfig('bgmMode', e.target.value as any)}
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="preset">Selected Studio Preset</option>
                      <option value="random">Random Preset Track</option>
                      <option value="custom">Custom Uploaded Track</option>
                      <option value="none">Disabled (No Music)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">BGM Level</span>
                      <span className="font-mono tabular-nums text-white">{Math.round(config.bgmVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.6}
                      step={0.02}
                      value={config.bgmVolume}
                      onChange={(e) => updateConfig('bgmVolume', parseFloat(e.target.value))}
                      className="w-full accent-sky-500 mt-1.5"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Speech Auto-Ducking</span>
                      <span className="font-mono tabular-nums text-sky-400">{config.autoDuckingDb} dB</span>
                    </div>
                    <input
                      type="range"
                      min={-24}
                      max={-6}
                      step={2}
                      value={config.autoDuckingDb}
                      onChange={(e) => updateConfig('autoDuckingDb', parseInt(e.target.value, 10))}
                      className="w-full accent-sky-500 mt-1.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {BGM_PRESET_TRACKS.map((track) => (
                    <button
                      key={track.id}
                      onClick={() => {
                        updateConfig('bgmPresetId', track.id);
                        if (config.bgmMode === 'none') updateConfig('bgmMode', 'preset');
                      }}
                      className={`p-3 rounded-lg border text-left transition flex items-center justify-between ${
                        config.bgmPresetId === track.id && config.bgmMode !== 'none'
                          ? 'bg-sky-950/35 border-sky-500 text-white'
                          : 'bg-[#090b10] border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-medium">{track.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                          {track.genre} · {track.bpm} BPM
                        </div>
                      </div>
                      {config.bgmPresetId === track.id && config.bgmMode !== 'none' && (
                        <Check className="w-4 h-4 text-sky-400 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
                  <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white cursor-pointer flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{customBgmName || 'Upload Custom BGM (MP3/WAV)'}</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => handleUploadCustomBgm(e.target.files?.[0])}
                    />
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.includeTransitionSfx}
                      onChange={(e) => updateConfig('includeTransitionSfx', e.target.checked)}
                      className="accent-sky-500"
                    />
                    <span>Include soft transition cut accents</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 04: CAPTIONS & SRT */}
          {activeTab === 'subtitles_srt' && (
            <div className="space-y-6">
              <div className="p-5 rounded-lg bg-[#0f131c] border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Kinetic Subtitle Burner & Typography</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Customize font family, position, active word highlight color, stroke width, and raw SRT cue timing.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.subtitleEnabled}
                      onChange={(e) => updateConfig('subtitleEnabled', e.target.checked)}
                      className="accent-sky-500"
                    />
                    <span>Burn Subtitles</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Alignment Provider</label>
                    <select
                      value={config.subtitleProvider}
                      onChange={(e) => updateConfig('subtitleProvider', e.target.value as any)}
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="whisper_aligned">Speech-Aligned (Word-Level)</option>
                      <option value="edge_timestamps">Sentence TTS Offsets</option>
                      <option value="disabled">No Subtitles</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Kinetic Style</label>
                    <select
                      value={config.subtitleAnimation}
                      onChange={(e) => updateConfig('subtitleAnimation', e.target.value as any)}
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="karaoke_glow">Karaoke Active Highlight</option>
                      <option value="pop_bounce">Pop Bounce Emphasis</option>
                      <option value="classic_box">High-Contrast Backdrop Box</option>
                      <option value="bold_outline">Clean Bold Outline</option>
                      <option value="typewriter">Progressive Word Reveal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Font Family</label>
                    <select
                      value={config.fontName}
                      onChange={(e) => updateConfig('fontName', e.target.value)}
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="Montserrat">Montserrat</option>
                      <option value="Oswald">Oswald</option>
                      <option value="Bebas Neue">Bebas Neue</option>
                      <option value="DM Sans">DM Sans</option>
                      <option value="Impact">Impact</option>
                      <option value="JetBrains Mono">JetBrains Mono</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Screen Position</label>
                    <select
                      value={config.subtitlePosition}
                      onChange={(e) => updateConfig('subtitlePosition', e.target.value as any)}
                      className="w-full bg-[#090b10] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="bottom">Bottom Third</option>
                      <option value="center">Center Stage</option>
                      <option value="top">Top Third</option>
                      <option value="custom">Custom Y-Offset (%)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Font Size</span>
                      <span className="font-mono tabular-nums text-white">{config.fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={24}
                      max={84}
                      step={2}
                      value={config.fontSize}
                      onChange={(e) => updateConfig('fontSize', parseInt(e.target.value, 10))}
                      className="w-full accent-sky-500 mt-1.5"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Stroke Width</span>
                      <span className="font-mono tabular-nums text-white">{config.strokeWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.5}
                      value={config.strokeWidth}
                      onChange={(e) => updateConfig('strokeWidth', parseFloat(e.target.value))}
                      className="w-full accent-sky-500 mt-1.5"
                    />
                  </div>
                </div>

                {config.subtitlePosition === 'custom' && (
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Custom Vertical Anchor</span>
                      <span className="font-mono tabular-nums text-sky-400">{config.customPositionPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={88}
                      value={config.customPositionPct}
                      onChange={(e) => updateConfig('customPositionPct', parseInt(e.target.value, 10))}
                      className="w-full accent-sky-500"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#090b10] border border-slate-800">
                    <span className="text-xs text-slate-300">Text Color</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.textForeColor}
                        onChange={(e) => updateConfig('textForeColor', e.target.value)}
                        className="w-7 h-7 bg-transparent border-0 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono text-slate-400">{config.textForeColor}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#090b10] border border-slate-800">
                    <span className="text-xs text-slate-300">Active Highlight</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.highlightColor}
                        onChange={(e) => updateConfig('highlightColor', e.target.value)}
                        className="w-7 h-7 bg-transparent border-0 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono text-slate-400">{config.highlightColor}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#090b10] border border-slate-800">
                    <span className="text-xs text-slate-300">Stroke Outline</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.strokeColor}
                        onChange={(e) => updateConfig('strokeColor', e.target.value)}
                        className="w-7 h-7 bg-transparent border-0 cursor-pointer"
                      />
                      <span className="text-[11px] font-mono text-slate-400">{config.strokeColor}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SRT Editor */}
              <div className="p-5 rounded-lg bg-[#0f131c] border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">Timed SRT Subtitle Script</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const parsed = parseSrtToCues(srtDraftText);
                        if (parsed.length > 0) {
                          setCustomSrtOverride(parsed);
                          appendLog(`Applied manual SRT timing (${parsed.length} cues).`);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white"
                    >
                      Apply SRT Timing
                    </button>
                    <button
                      onClick={() => downloadBlob(new Blob([srtText], { type: 'text/plain' }), 'captions.srt')}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export .srt</span>
                    </button>
                  </div>
                </div>
                <textarea
                  rows={8}
                  value={srtDraftText}
                  onChange={(e) => setSrtDraftText(e.target.value)}
                  className="w-full bg-[#090b10] border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-300 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
          )}

          {/* TAB 05: BATCH & MULTI-VARIANT QUEUE */}
          {activeTab === 'batch_queue' && (
            <div className="space-y-6">
              <div className="p-5 rounded-lg bg-[#0f131c] border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Multi-Variant & Bulk Topic Queue</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Queue multiple subjects and spawn {config.videoCount} edit variant(s) per topic with distinct B-roll shuffle seeds.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleEnqueueVariants}
                      className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Enqueue Topics</span>
                    </button>
                    <button
                      onClick={handleRunBatchQueue}
                      disabled={isBatchRunning}
                      className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      {isBatchRunning ? 'Processing Queue...' : 'Execute Queued Jobs'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Batch Subjects (One Topic Per Line)</label>
                  <textarea
                    rows={3}
                    value={batchInputTopics}
                    onChange={(e) => setBatchInputTopics(e.target.value)}
                    className="w-full bg-[#090b10] border border-slate-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              {batchJobs.length === 0 ? (
                <div className="p-8 rounded-lg bg-[#0f131c] border border-slate-800 text-center space-y-2">
                  <div className="text-sm font-medium text-slate-300">Batch Queue Empty</div>
                  <p className="text-xs text-slate-400">
                    Add one or more topics above and click Enqueue Topics to generate multi-variant WAV mixes and SRT scripts.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {batchJobs.map((job) => (
                    <div
                      key={job.id}
                      className="p-4 rounded-lg bg-[#0f131c] border border-slate-800 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-400">
                          <span className="text-sky-400">{job.id}</span>
                          <span>·</span>
                          <span>Variant #{job.variantIndex}</span>
                          <span>·</span>
                          <span>{job.aspectRatio}</span>
                          <span>·</span>
                          <span>{job.durationSec}s</span>
                        </div>
                        <div className="text-sm font-medium text-white truncate">{job.topic}</div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-mono ${
                            job.status === 'completed'
                              ? 'text-emerald-400'
                              : job.status === 'processing'
                              ? 'text-sky-400'
                              : job.status === 'failed'
                              ? 'text-red-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {job.status} ({job.progress}%)
                        </span>
                        {job.status === 'completed' && job.srtText && (
                          <button
                            onClick={() => downloadBlob(new Blob([job.srtText!], { type: 'text/plain' }), `${job.id}.srt`)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-white"
                          >
                            SRT
                          </button>
                        )}
                        {job.status === 'completed' && job.audioUrl && (
                          <a
                            href={job.audioUrl}
                            download={`${job.id}_mix.wav`}
                            className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-xs text-white"
                          >
                            WAV
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 06: CONFIG TOML & REST API V1 */}
          {activeTab === 'config_api' && (
            <div className="space-y-6">
              <div className="p-5 rounded-lg bg-[#0f131c] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-white">AutoShorts Configuration (`autoshorts.config.toml`)</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Live TOML specification reflecting your active scene, voice, subtitle, and StockMedia pool settings.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(tomlPreview, 'toml')}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white flex items-center gap-1"
                    >
                      {copiedKey === 'toml' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'toml' ? 'Copied' : 'Copy TOML'}</span>
                    </button>
                    <button
                      onClick={() => downloadBlob(new Blob([tomlPreview], { type: 'text/plain' }), 'autoshorts.config.toml')}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                    >
                      Download .toml
                    </button>
                  </div>
                </div>
                <pre className="p-4 rounded-lg bg-[#06080d] border border-slate-800 text-xs font-mono text-sky-300 overflow-x-auto leading-relaxed">
                  {tomlPreview}
                </pre>
              </div>

              <div className="p-5 rounded-lg bg-[#0f131c] border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Programmatic REST Task API (`/api/autoshorts/v1/videos`)</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Submit and poll headless JSON task payloads against the Express server endpoint.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleTestRestApiSubmit}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                    >
                      POST /v1/videos
                    </button>
                    {restTaskId && (
                      <button
                        onClick={handleFetchRestTask}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white"
                      >
                        GET /v1/tasks/{restTaskId}
                      </button>
                    )}
                  </div>
                </div>
                {restApiResponse && (
                  <pre className="p-4 rounded-lg bg-[#06080d] border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto">
                    {restApiResponse}
                  </pre>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Dominant Synthesizer Monitor & Exports (5 Cols) */}
        <div className="lg:col-span-5 bg-[#07090e] p-6 flex flex-col items-center justify-between gap-4 overflow-y-auto">
          <div className="w-full flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
              <button
                onClick={() => setViewportMode('live')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                  viewportMode === 'live' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Live Compositor
              </button>
              <button
                onClick={() => setViewportMode('master')}
                disabled={!renderedVideoUrl}
                className={`px-3 py-1 rounded-md text-xs font-medium transition disabled:opacity-40 ${
                  viewportMode === 'master' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Rendered Master
              </button>
            </div>

            <div className="text-xs font-mono tabular-nums text-slate-400">
              Scene {activeInfo.sceneIdx + 1}/{scenes.length} · {currentTime.toFixed(1)}s / {totalDurationSec}s
            </div>
          </div>

          {/* Monitor Canvas / Rendered Video Frame */}
          <div className="flex-1 w-full flex items-center justify-center min-h-[260px]">
            <div
              className={`relative rounded-xl bg-black border border-slate-800 overflow-hidden shadow-2xl flex items-center justify-center ${
                config.videoAspect === '9:16'
                  ? 'h-[430px] aspect-[9/16]'
                  : config.videoAspect === '4:5'
                  ? 'h-[410px] aspect-[4/5]'
                  : config.videoAspect === '16:9'
                  ? 'w-full max-w-[460px] aspect-[16/9]'
                  : 'h-[360px] aspect-square'
              }`}
            >
              {viewportMode === 'master' && renderedVideoUrl ? (
                renderFormat === 'gif' ? (
                  <img src={renderedVideoUrl} alt="Rendered GIF" className="w-full h-full object-contain" />
                ) : (
                  <video
                    src={renderedVideoUrl}
                    controls
                    autoPlay
                    loop
                    className="w-full h-full object-contain"
                  />
                )
              ) : (
                <canvas
                  ref={previewCanvasRef}
                  className="w-full h-full object-contain block"
                />
              )}
            </div>
          </div>

          {/* Scrubber & Playback Transport */}
          <div className="w-full max-w-[460px] space-y-3">
            <div className="space-y-1.5">
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  setCurrentTime(pct * totalDurationSec);
                }}
                className="w-full h-2 rounded-full bg-slate-800 cursor-pointer overflow-hidden relative"
              >
                <div
                  className="h-full bg-sky-500 transition-all"
                  style={{ width: `${(currentTime / (totalDurationSec || 1)) * 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      const next = !isPlaying;
                      setIsPlaying(next);
                      if (next && mixAudioUrl && audioPlayerRef.current) {
                        audioPlayerRef.current.src = mixAudioUrl;
                        audioPlayerRef.current.currentTime = currentTime;
                        audioPlayerRef.current.muted = isMuted;
                        audioPlayerRef.current.play().catch(() => {});
                      } else if (!next && audioPlayerRef.current) {
                        audioPlayerRef.current.pause();
                      }
                    }}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition"
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentTime(0);
                      if (audioPlayerRef.current) {
                        audioPlayerRef.current.pause();
                        audioPlayerRef.current.currentTime = 0;
                      }
                    }}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                    title="Restart"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      const nextMuted = !isMuted;
                      setIsMuted(nextMuted);
                      if (audioPlayerRef.current) audioPlayerRef.current.muted = nextMuted;
                    }}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                <div className="text-xs font-mono tabular-nums text-slate-400">
                  Transition: <span className="text-slate-200">{activeInfo.activeScene?.transition}</span>
                </div>
              </div>
            </div>

            {/* Direct Master Exports */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => renderMasterVideo(renderFormat)}
                disabled={isRendering}
                className="py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Film className="w-3.5 h-3.5" />
                <span>{isRendering ? `${renderProgress}%` : `Render ${renderFormat.toUpperCase()}`}</span>
              </button>

              {renderedVideoUrl && renderedVideoMeta ? (
                <a
                  href={renderedVideoUrl}
                  download={renderedVideoMeta.filename}
                  className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save Master</span>
                </a>
              ) : (
                <button
                  onClick={() => {
                    const built = buildCurrentMasterWav();
                    downloadBlob(built.blob, 'autoshorts_mix.wav');
                  }}
                  className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition flex items-center justify-center gap-1.5"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Export WAV</span>
                </button>
              )}

              <button
                onClick={() => downloadBlob(new Blob([srtText], { type: 'text/plain' }), 'captions.srt')}
                className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export SRT</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const MoneyPrinterTurboStudio = AutoShortsFactoryStudio;
export default AutoShortsFactoryStudio;
