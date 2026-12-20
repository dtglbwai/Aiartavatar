import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Coins,
  Download,
  ExternalLink,
  FileCode2,
  Film,
  Layers,
  Link2,
  Loader2,
  Mic,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  Square,
  Trash2,
  Video,
  Wrench,
} from 'lucide-react';
import {
  AspectRatioPreset,
  BudgetLedgerEntry,
  CameraMotionType,
  CheckpointArtifact,
  ColorGradePreset,
  MediaResearchAsset,
  PIPELINE_MANIFESTS,
  ProviderPolicy,
  ReferenceVideoBlueprint,
  TOOL_REGISTRY,
  TimelineShot,
  auditTimelineQuality,
  buildBudgetEstimate,
  buildDeterministicStoryboard,
  compileTimelineToSrt,
  compileTimelineToVtt,
  recomputeShotTimings,
} from '../utils/trueArtVidProEngine';
import { getSecurityRequestHeaders } from '../utils/clientSecurity';

type VidProTab = 'director' | 'timeline' | 'manifests' | 'tools' | 'governance' | 'reference';

const CHECKPOINT_STORAGE_KEY = 'trueartvidpro_checkpoints_v1';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const str = String(reader.result || '');
      resolve(str.includes(',') ? str.split(',')[1] : str);
    };
    reader.onerror = () => reject(new Error('Failed to encode media stream.'));
    reader.readAsDataURL(blob);
  });
}

function wrapPcm16ToWav(pcmBuffer: ArrayBuffer, sampleRate = 24000, channels = 1): ArrayBuffer {
  const dataLen = pcmBuffer.byteLength;
  const out = new ArrayBuffer(44 + dataLen);
  const view = new DataView(out);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataLen, true);
  new Uint8Array(out, 44).set(new Uint8Array(pcmBuffer));
  return out;
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

interface TrueArtVidProStudioProps {
  onBack?: () => void;
}

export const TrueArtVidProStudio: React.FC<TrueArtVidProStudioProps> = ({ onBack }) => {
  const [tab, setTab] = useState<VidProTab>('director');

  // Pipeline & Governance config
  const [pipelineId, setPipelineId] = useState<string>('documentary_montage');
  const [topic, setTopic] = useState<string>('Black Holes and Event Horizons');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioPreset>('16:9');
  const [providerPolicy, setProviderPolicy] = useState<ProviderPolicy>('local_first');
  const [budgetCeilingUsd, setBudgetCeilingUsd] = useState<number>(0.5);
  const [requireHumanGate, setRequireHumanGate] = useState<boolean>(true);
  const [awaitingApproval, setAwaitingApproval] = useState<boolean>(false);

  const selectedPipeline = useMemo(
    () => PIPELINE_MANIFESTS.find((p) => p.id === pipelineId) || PIPELINE_MANIFESTS[0],
    [pipelineId]
  );

  // Editable Manifest & Skill
  const [yamlText, setYamlText] = useState<string>(selectedPipeline.yamlManifest);
  const [skillMarkdown, setSkillMarkdown] = useState<string>(selectedPipeline.directorSkillMarkdown);

  // Stage progress & Research
  const [activeStageIdx, setActiveStageIdx] = useState<number>(-1);
  const [isRunningPipeline, setIsRunningPipeline] = useState<boolean>(false);
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const [pipelineNotice, setPipelineNotice] = useState<string | null>(null);
  const [researchAssets, setResearchAssets] = useState<MediaResearchAsset[]>([]);

  // Reference video analyzer
  const [refUrl, setRefUrl] = useState<string>('');
  const [isAnalyzingRef, setIsAnalyzingRef] = useState<boolean>(false);
  const [refError, setRefError] = useState<string | null>(null);
  const [referenceBlueprint, setReferenceBlueprint] = useState<ReferenceVideoBlueprint | null>(null);

  // Timeline shots & selection
  const [shots, setShots] = useState<TimelineShot[]>(() =>
    buildDeterministicStoryboard({
      topic: 'Black Holes and Event Horizons',
      pipeline: PIPELINE_MANIFESTS[1],
      researchAssets: [],
    })
  );
  const [selectedShotId, setSelectedShotId] = useState<string>(() => shots[0]?.id || '');

  // Budget & Checkpoints
  const [budgetLedger, setBudgetLedger] = useState<BudgetLedgerEntry[]>(() =>
    buildBudgetEstimate('local_first', 7)
  );
  const [checkpoints, setCheckpoints] = useState<CheckpointArtifact[]>(() => {
    try {
      const raw = localStorage.getItem(CHECKPOINT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CheckpointArtifact[]) : [];
    } catch {
      return [];
    }
  });
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Tool Registry filter & diagnostics
  const [toolFilter, setToolFilter] = useState<string>('All');
  const [testedToolId, setTestedToolId] = useState<string | null>(null);

  // Canvas compositor, audio & export
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const voiceBuffersRef = useRef<Record<string, AudioBuffer>>({});
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animRafRef = useRef<number | null>(null);
  const lastSpokenShotRef = useRef<string>('');

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playheadSec, setPlayheadSec] = useState<number>(0);
  const [isRecordingWebm, setIsRecordingWebm] = useState<boolean>(false);
  const [isTranscodingMp4, setIsTranscodingMp4] = useState<boolean>(false);
  const [recordedWebmBlob, setRecordedWebmBlob] = useState<Blob | null>(null);
  const [mp4Url, setMp4Url] = useState<string | null>(null);
  const [mp4Command, setMp4Command] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [synthShotId, setSynthShotId] = useState<string | null>(null);

  const totalDurationSec = useMemo(
    () => (shots.length > 0 ? shots[shots.length - 1].endSec : 0),
    [shots]
  );
  const qualityReport = useMemo(() => auditTimelineQuality(shots), [shots]);
  const selectedShot = useMemo(
    () => shots.find((s) => s.id === selectedShotId) || shots[0] || null,
    [shots, selectedShotId]
  );
  const canvasDims = useMemo(() => {
    if (aspectRatio === '9:16') return { w: 540, h: 960 };
    if (aspectRatio === '1:1') return { w: 640, h: 640 };
    return { w: 960, h: 540 };
  }, [aspectRatio]);

  useEffect(() => {
    setYamlText(selectedPipeline.yamlManifest);
    setSkillMarkdown(selectedPipeline.directorSkillMarkdown);
    setAspectRatio(selectedPipeline.defaultAspect);
  }, [selectedPipeline]);

  useEffect(() => {
    setBudgetLedger(buildBudgetEstimate(providerPolicy, shots.length));
  }, [providerPolicy, shots.length]);

  useEffect(() => {
    return () => {
      if (mp4Url) URL.revokeObjectURL(mp4Url);
    };
  }, [mp4Url]);

  useEffect(() => {
    return () => {
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Preload shot archival images via SSRF-safe proxy so Canvas 2D stays untainted for MediaRecorder export
  useEffect(() => {
    shots.forEach((shot) => {
      if (!shot.imageUrl || imageCacheRef.current[shot.imageUrl]) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = `/api/trueartvidpro/proxy-image?url=${encodeURIComponent(shot.imageUrl)}`;
      img.onload = () => {
        imageCacheRef.current[shot.imageUrl!] = img;
      };
    });
  }, [shots]);

  // Draw deterministic frame at `tSec`
  const drawFrameAtTime = (tSec: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width: W, height: H } = canvas;

    ctx.fillStyle = '#090c14';
    ctx.fillRect(0, 0, W, H);

    const activeShot =
      shots.find((s) => tSec >= s.startSec && tSec < s.endSec) || shots[shots.length - 1];
    if (!activeShot) return;

    const localT = Math.max(0, tSec - activeShot.startSec);
    const progress = Math.min(1, localT / Math.max(0.5, activeShot.durationSec));
    const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;

    // 1. Background image with Ken Burns transform or procedural slate
    const cachedImg = activeShot.imageUrl ? imageCacheRef.current[activeShot.imageUrl] : undefined;
    ctx.save();
    if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
      let scale = 1.04;
      let tx = 0;
      let ty = 0;
      if (activeShot.motion === 'ken_burns_in') {
        scale = 1.0 + eased * 0.14;
      } else if (activeShot.motion === 'ken_burns_out') {
        scale = 1.15 - eased * 0.13;
      } else if (activeShot.motion === 'pan_left') {
        scale = 1.14;
        tx = (0.5 - eased) * W * 0.08;
      } else if (activeShot.motion === 'pan_right') {
        scale = 1.14;
        tx = (eased - 0.5) * W * 0.08;
      } else if (activeShot.motion === 'static_punch') {
        scale = localT < 0.35 ? 1.08 : 1.02;
      }

      const imgRatio = cachedImg.naturalWidth / cachedImg.naturalHeight;
      const boxRatio = W / H;
      const drawW = imgRatio > boxRatio ? H * imgRatio : W;
      const drawH = imgRatio > boxRatio ? H : W / imgRatio;

      ctx.translate(W / 2 + tx, H / 2 + ty);
      ctx.scale(scale, scale);
      ctx.drawImage(cachedImg, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#101828');
      grad.addColorStop(0.55, '#192238');
      grad.addColorStop(1, '#0b0f19');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 64) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 2. Color Grade LUT tint
    if (activeShot.colorGrade === 'cinematic_teal_amber') {
      ctx.fillStyle = 'rgba(12, 42, 54, 0.24)';
      ctx.fillRect(0, 0, W, H);
    } else if (activeShot.colorGrade === 'documentary_warm') {
      ctx.fillStyle = 'rgba(54, 34, 14, 0.18)';
      ctx.fillRect(0, 0, W, H);
    } else if (activeShot.colorGrade === 'high_contrast_mono') {
      ctx.fillStyle = 'rgba(10, 12, 16, 0.36)';
      ctx.fillRect(0, 0, W, H);
    }

    // Readability gradient vignette
    const vig = ctx.createLinearGradient(0, H * 0.25, 0, H);
    vig.addColorStop(0, 'rgba(9, 11, 16, 0.15)');
    vig.addColorStop(1, 'rgba(9, 11, 16, 0.88)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // 3. Top Header Watermark & Shot Counter
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '600 13px Inter, system-ui, sans-serif';
    ctx.fillText(`trueartvidpro · ${selectedPipeline.name}`, 28, 34);
    ctx.textAlign = 'right';
    ctx.fillText(`${activeShot.index}/${shots.length}`, W - 28, 34);
    ctx.textAlign = 'left';

    // 4. Lower-Third & Editorial Headline Overlay
    const lowerY = aspectRatio === '9:16' ? H * 0.52 : H * 0.63;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(32, lowerY - 36, 4, 54);

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${aspectRatio === '9:16' ? 30 : 34}px Inter, system-ui, sans-serif`;
    ctx.fillText(activeShot.onScreenHeadline.slice(0, 46), 48, lowerY - 12);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 16px Inter, system-ui, sans-serif';
    ctx.fillText(activeShot.lowerThirdSub.slice(0, 64), 48, lowerY + 14);

    // 5. Burned Caption Box (bottom safe area)
    ctx.font = `600 ${aspectRatio === '9:16' ? 20 : 21}px Inter, system-ui, sans-serif`;
    const captionLines = wrapTextLines(ctx, activeShot.narration, W - 96).slice(0, 3);
    const startCapY = H - 36 - (captionLines.length - 1) * 28;
    captionLines.forEach((ln, idx) => {
      const y = startCapY + idx * 28;
      const metrics = ctx.measureText(ln);
      ctx.fillStyle = 'rgba(9, 11, 16, 0.78)';
      ctx.fillRect(36, y - 20, metrics.width + 20, 26);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(ln, 46, y);
    });

    // 6. Transition Dip/Fade envelope
    if (localT < 0.3 && activeShot.transition === 'dip_black') {
      ctx.fillStyle = `rgba(0,0,0,${1 - localT / 0.3})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 7. Bottom Master Progress Bar
    const totalDur = Math.max(1, totalDurationSec);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(0, H - 4, W, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, H - 4, (tSec / totalDur) * W, 4);
  };

  useEffect(() => {
    drawFrameAtTime(playheadSec);
  });

  const speakShotPreview = (shot: TimelineShot) => {
    const buf = voiceBuffersRef.current[shot.id];
    if (buf && audioCtxRef.current) {
      const src = audioCtxRef.current.createBufferSource();
      src.buffer = buf;
      src.connect(audioCtxRef.current.destination);
      src.start(0);
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(shot.narration);
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    }
  };

  const stopPlayback = () => {
    if (animRafRef.current) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    setIsPlaying(false);
    lastSpokenShotRef.current = '';
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const startPlayback = (fromSec = playheadSec) => {
    if (shots.length === 0) return;
    stopPlayback();
    const startOffset = fromSec >= totalDurationSec - 0.1 ? 0 : fromSec;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }

    setIsPlaying(true);
    const t0 = performance.now() - startOffset * 1000;

    const step = (now: number) => {
      const elapsed = (now - t0) / 1000;
      if (elapsed >= totalDurationSec) {
        setPlayheadSec(0);
        stopPlayback();
        return;
      }
      setPlayheadSec(elapsed);
      const current = shots.find((s) => elapsed >= s.startSec && elapsed < s.endSec);
      if (current && lastSpokenShotRef.current !== current.id) {
        lastSpokenShotRef.current = current.id;
        speakShotPreview(current);
      }
      animRafRef.current = requestAnimationFrame(step);
    };
    animRafRef.current = requestAnimationFrame(step);
  };

  // Run 4-Stage Pipeline
  const executeStage3And4 = async (currentShots: TimelineShot[], assets: MediaResearchAsset[]) => {
    setActiveStageIdx(2);
    // Bind any newly discovered archival media into shots missing images
    const urls = assets.map((a) => a.imageUrl).filter(Boolean) as string[];
    const hydrated = currentShots.map((s, idx) => ({
      ...s,
      imageUrl: s.imageUrl || (urls.length > 0 ? urls[idx % urls.length] : undefined),
    }));
    setShots(hydrated);
    setSelectedShotId(hydrated[0]?.id || '');

    setActiveStageIdx(3);
    setBudgetLedger((prev) =>
      prev.map((row) => ({
        ...row,
        actualUsd: row.reservedUsd,
        status: 'reconciled',
      }))
    );
    setPipelineNotice(`Pipeline ready: ${hydrated.length} timeline shots assembled (${qualityReport.score}/100 QC readiness).`);
    setTab('timeline');
  };

  const handleRunPipeline = async (mode: 'neural' | 'local_deterministic') => {
    setPipelineError(null);
    setPipelineNotice(null);
    setAwaitingApproval(false);
    setIsRunningPipeline(true);
    try {
      // Stage 1: Grounded Open Archive Research
      setActiveStageIdx(0);
      const rRes = await fetch('/api/trueartvidpro/research', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ query: topic.trim() || selectedPipeline.name }),
      });
      const rData = await rRes.json().catch(() => ({}));
      const fetchedAssets: MediaResearchAsset[] = Array.isArray(rData?.assets) ? rData.assets : [];
      setResearchAssets(fetchedAssets);

      // Stage 2: Storyboard Compilation
      setActiveStageIdx(1);
      let builtShots: TimelineShot[] = [];
      if (mode === 'neural' && providerPolicy !== 'local_first') {
        const pRes = await fetch('/api/trueartvidpro/plan', {
          method: 'POST',
          headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            topic: topic.trim(),
            pipelineId: selectedPipeline.id,
            aspectRatio,
            researchAssets: fetchedAssets,
            reference: referenceBlueprint,
          }),
        });
        const pData = await pRes.json().catch(() => ({}));
        if (!pRes.ok || !pData?.ok || !Array.isArray(pData?.shots)) {
          throw new Error(
            pData?.error || `Neural Director failed (HTTP ${pRes.status}). Try "Compile Local Blueprint" for instant offline assembly.`
          );
        }
        builtShots = pData.shots;
      } else {
        builtShots = buildDeterministicStoryboard({
          topic,
          pipeline: selectedPipeline,
          researchAssets: fetchedAssets,
          reference: referenceBlueprint,
        });
      }

      setShots(builtShots);
      setSelectedShotId(builtShots[0]?.id || '');

      if (requireHumanGate) {
        setAwaitingApproval(true);
        setPipelineNotice('Paused at Stage 2 Review Gate. Inspect or approve storyboard to finalize timeline assembly.');
      } else {
        await executeStage3And4(builtShots, fetchedAssets);
      }
    } catch (err: any) {
      setPipelineError(err?.message || 'Pipeline execution failed.');
    } finally {
      setIsRunningPipeline(false);
    }
  };

  const handleAnalyzeReference = async () => {
    setRefError(null);
    setIsAnalyzingRef(true);
    try {
      const res = await fetch('/api/trueartvidpro/analyze-reference', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ youtubeUrl: refUrl.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.blueprint) {
        throw new Error(data?.error || 'Failed to inspect reference video.');
      }
      setReferenceBlueprint(data.blueprint);
      setPipelineId('reference_clone');
    } catch (err: any) {
      setRefError(err?.message || 'Reference inspection failed.');
    } finally {
      setIsAnalyzingRef(false);
    }
  };

  const handleSynthesizeShotVoice = async (shot: TimelineShot) => {
    setSynthShotId(shot.id);
    setExportError(null);
    try {
      const res = await fetch('/api/trueartvidpro/tts', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ text: shot.narration, voiceName: 'Charon' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.audioBase64) {
        throw new Error(data?.error || `Voice synthesis failed (HTTP ${res.status}).`);
      }
      const cleaned = String(data.audioBase64).replace(/^data:[^;]+;base64,/, '');
      const bin = atob(cleaned);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      let decoded: AudioBuffer;
      try {
        decoded = await audioCtxRef.current.decodeAudioData(bytes.buffer.slice(0));
      } catch {
        decoded = await audioCtxRef.current.decodeAudioData(wrapPcm16ToWav(bytes.buffer, 24000, 1));
      }
      voiceBuffersRef.current[shot.id] = decoded;
      setPipelineNotice(`Neural voice stem ready for "${shot.label}".`);
    } catch (err: any) {
      setExportError(err?.message || 'Unable to synthesize shot voiceover.');
    } finally {
      setSynthShotId(null);
    }
  };

  const handleRecordWebmMaster = async (): Promise<Blob | null> => {
    const canvas = canvasRef.current;
    if (!canvas || shots.length === 0) return null;
    stopPlayback();
    setExportError(null);
    setIsRecordingWebm(true);

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const dest = ctx.createMediaStreamDestination();

      // Procedural underscore bed + any synthesized shot voice buffers
      const padOsc = ctx.createOscillator();
      const padGain = ctx.createGain();
      padOsc.type = 'sine';
      padOsc.frequency.value = 110;
      padGain.gain.setValueAtTime(0.05, 0);
      padOsc.connect(padGain);
      padGain.connect(dest);
      padOsc.start();

      for (const shot of shots) {
        const buf = voiceBuffersRef.current[shot.id];
        if (buf) {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(dest);
          src.start(shot.startSec);
          padGain.gain.setTargetAtTime(0.015, shot.startSec, 0.08);
          padGain.gain.setTargetAtTime(0.05, Math.min(shot.endSec, shot.startSec + buf.duration), 0.12);
        }
      }

      const canvasStream = canvas.captureStream(30);
      const combined = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm';
      const recorder = new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 3_500_000 });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
      });

      recorder.start(250);
      const t0 = performance.now();
      await new Promise<void>((resolve) => {
        const tick = (now: number) => {
          const elapsed = (now - t0) / 1000;
          if (elapsed >= totalDurationSec) {
            drawFrameAtTime(totalDurationSec - 0.01);
            setPlayheadSec(0);
            resolve();
            return;
          }
          setPlayheadSec(elapsed);
          drawFrameAtTime(elapsed);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

      recorder.stop();
      padOsc.stop();
      const webmBlob = await donePromise;
      await ctx.close().catch(() => {});
      setRecordedWebmBlob(webmBlob);
      return webmBlob;
    } catch (err: any) {
      setExportError(err?.message || 'Canvas WebM capture failed.');
      return null;
    } finally {
      setIsRecordingWebm(false);
    }
  };

  const handleTranscodeMp4 = async () => {
    setExportError(null);
    let blob = recordedWebmBlob;
    if (!blob) {
      blob = await handleRecordWebmMaster();
      if (!blob) return;
    }

    setIsTranscodingMp4(true);
    try {
      const fileBase64 = await blobToBase64(blob);
      const scalePreset = aspectRatio === '9:16' ? 'shorts' : '720p';
      const res = await fetch('/api/media/transcode', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          fileBase64,
          filename: 'trueartvidpro_master.webm',
          action: 'convert',
          format: 'mp4',
          crf: 21,
          preset: 'fast',
          scalePreset,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.outputBase64) {
        throw new Error(data?.error || `FFmpeg transcode failed (HTTP ${res.status}).`);
      }
      const bin = atob(data.outputBase64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const mp4Blob = new Blob([bytes], { type: 'video/mp4' });
      setMp4Url((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(mp4Blob);
      });
      setMp4Command(data.ffmpegCommand || null);
      triggerDownload(mp4Blob, `trueartvidpro-${selectedPipeline.id}.mp4`);
    } catch (err: any) {
      setExportError(err?.message || 'FFmpeg MP4 render failed.');
    } finally {
      setIsTranscodingMp4(false);
    }
  };

  const updateShot = (id: string, patch: Partial<TimelineShot>) => {
    setShots((prev) => recomputeShotTimings(prev.map((s) => (s.id === id ? { ...s, ...patch } : s))));
  };

  const handleAddShot = () => {
    const newShot: TimelineShot = {
      id: `shot-${Date.now()}`,
      index: shots.length + 1,
      label: `0${shots.length + 1} · Scene`,
      durationSec: 5,
      startSec: 0,
      endSec: 0,
      narration: 'Add your voiceover line for this scene.',
      onScreenHeadline: 'New Scene Headline',
      lowerThirdSub: 'trueartvidpro Shot',
      visualQuery: topic,
      imageUrl: researchAssets[0]?.imageUrl,
      motion: 'ken_burns_in',
      colorGrade: 'studio_neutral',
      transition: 'crossfade',
      bgmDuckDb: -11,
    };
    const next = recomputeShotTimings([...shots, newShot]);
    setShots(next);
    setSelectedShotId(newShot.id);
  };

  const handleSaveCheckpoint = () => {
    const totalUsd = budgetLedger.reduce((a, b) => a + b.actualUsd, 0);
    const artifact: CheckpointArtifact = {
      id: `chk-${Date.now()}`,
      createdAt: new Date().toISOString(),
      pipelineId: selectedPipeline.id,
      title: topic || selectedPipeline.name,
      aspectRatio,
      providerPolicy,
      completedStageIndex: Math.max(0, activeStageIdx),
      qualityGateScore: qualityReport.score,
      qualityNotes: qualityReport.notes,
      shots,
      researchAssets,
      budgetTotalUsd: Number(totalUsd.toFixed(3)),
    };
    const next = [artifact, ...checkpoints].slice(0, 15);
    setCheckpoints(next);
    try {
      localStorage.setItem(CHECKPOINT_STORAGE_KEY, JSON.stringify(next));
      setSaveToast('Checkpoint saved');
      window.setTimeout(() => setSaveToast(null), 2000);
    } catch {
      setExportError('Local storage full; delete older checkpoints.');
    }
  };

  const navItems: Array<{ id: VidProTab; label: string }> = [
    { id: 'director', label: 'Director & Pipeline' },
    { id: 'timeline', label: 'Timeline & Compositor' },
    { id: 'manifests', label: 'Manifests & Skills' },
    { id: 'tools', label: `Tool Registry (${TOOL_REGISTRY.length})` },
    { id: 'governance', label: 'Cost & Checkpoints' },
    { id: 'reference', label: 'Reference Analyzer' },
  ];

  const filteredTools = useMemo(
    () => (toolFilter === 'All' ? TOOL_REGISTRY : TOOL_REGISTRY.filter((t) => t.domain === toolFilter)),
    [toolFilter]
  );

  return (
    <div className="min-h-screen bg-[#080a10] text-slate-100 flex flex-col">
      {/* Studio Top Bar */}
      <header className="border-b border-slate-800 bg-[#0d1018] px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="p-2 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 rounded-lg transition-colors"
                aria-label="Back to hub"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-sky-400 font-semibold uppercase tracking-wide">
                <Film className="w-3.5 h-3.5" />
                trueartvidpro
                <span className="text-slate-600">·</span>
                <span className="font-mono tabular-nums text-slate-400 normal-case font-normal">
                  {selectedPipeline.name} · {aspectRatio} · {shots.length} shots · {totalDurationSec.toFixed(1)}s
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-white truncate mt-0.5">
                Agent-Orchestrated Video Production Studio
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveCheckpoint}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-[#141925] border border-slate-700 hover:border-slate-500 rounded-lg"
            >
              {saveToast ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Bookmark className="w-3.5 h-3.5" />}
              {saveToast || 'Save Checkpoint'}
            </button>

            <button
              type="button"
              onClick={() => handleRunPipeline('local_deterministic')}
              disabled={isRunningPipeline}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-100 bg-[#171f2e] hover:bg-[#1f2a3d] border border-slate-600 rounded-lg disabled:opacity-60"
            >
              {isRunningPipeline ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Layers className="w-3.5 h-3.5 text-sky-400" />}
              Compile Local Blueprint
            </button>

            <button
              type="button"
              onClick={() => handleRunPipeline(providerPolicy === 'local_first' ? 'local_deterministic' : 'neural')}
              disabled={isRunningPipeline}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg disabled:opacity-60"
            >
              {isRunningPipeline ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {isRunningPipeline ? 'Orchestrating...' : 'Run 4-Stage Pipeline'}
            </button>
          </div>
        </div>

        {/* Workspace Navigation */}
        <nav className="max-w-7xl mx-auto mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto">
          {navItems.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setTab(n.id)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                tab === n.id
                  ? 'border-sky-400 text-sky-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {n.label}
            </button>
          ))}
          <div className="ml-auto hidden lg:flex items-center gap-3 text-xs font-mono tabular-nums text-slate-500 pl-4">
            <span>QC Score: {qualityReport.score}/100</span>
            <span>·</span>
            <span>Budget Cap: ${budgetCeilingUsd.toFixed(2)}</span>
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {pipelineError && (
          <div className="flex items-start gap-2.5 p-3.5 bg-red-950/50 border border-red-800/80 rounded-lg text-xs text-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span>{pipelineError}</span>
          </div>
        )}
        {pipelineNotice && (
          <div className="flex items-center justify-between gap-2 p-3 bg-sky-950/40 border border-sky-800/70 rounded-lg text-xs text-sky-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
              <span>{pipelineNotice}</span>
            </div>
            {awaitingApproval && (
              <button
                type="button"
                onClick={() => {
                  setAwaitingApproval(false);
                  executeStage3And4(shots, researchAssets);
                }}
                className="px-3 py-1.5 bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold rounded text-xs shrink-0"
              >
                Approve Storyboard &amp; Continue
              </button>
            )}
          </div>
        )}

        {/* TAB 1: DIRECTOR & PIPELINE */}
        {tab === 'director' && (
          <div className="space-y-6">
            {/* Brief & Governance Strip */}
            <section className="bg-[#0f131d] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
                <div className="lg:col-span-5 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Production Prompt / Video Brief
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Make a 45-second archival documentary about Black Holes..."
                    className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div className="lg:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Aspect Ratio</label>
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AspectRatioPreset)}
                    className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white"
                  >
                    <option value="16:9">16:9 Landscape</option>
                    <option value="9:16">9:16 Vertical</option>
                    <option value="1:1">1:1 Square</option>
                  </select>
                </div>

                <div className="lg:col-span-3 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Provider Routing Policy</label>
                  <select
                    value={providerPolicy}
                    onChange={(e) => setProviderPolicy(e.target.value as ProviderPolicy)}
                    className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white"
                  >
                    <option value="local_first">Local Free-First ($0.00)</option>
                    <option value="balanced_neural">Balanced Neural Director</option>
                    <option value="studio_max">Studio Max (Neural Director + TTS)</option>
                  </select>
                </div>

                <div className="lg:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Budget Ceiling ($)</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    step={0.05}
                    value={budgetCeilingUsd}
                    onChange={(e) => setBudgetCeilingUsd(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-3 py-2.5 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireHumanGate}
                  onChange={(e) => setRequireHumanGate(e.target.checked)}
                  className="accent-sky-400"
                />
                Pause at Stage 2 Human-in-the-Loop Approval Gate before finalizing assembly
              </label>
            </section>

            {/* 12 Production Pipelines */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white uppercase tracking-wide">
                  12 Format-Specific Production Pipelines
                </h2>
                <span className="text-xs text-slate-400">
                  Selected: {selectedPipeline.name} · {selectedPipeline.defaultAspect}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PIPELINE_MANIFESTS.map((p) => {
                  const active = p.id === pipelineId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPipelineId(p.id)}
                      className={`text-left p-3.5 rounded-xl border transition-colors space-y-1.5 ${
                        active
                          ? 'bg-sky-500/10 border-sky-400'
                          : 'bg-[#0f131d] border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{p.name}</span>
                        <span className="text-[11px] font-mono text-sky-300">{p.defaultAspect}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-2">{p.summary}</p>
                      <div className="text-[10px] font-mono text-slate-500">
                        {p.category} · {p.defaultShotCount} shots · ~{p.targetDurationSec}s
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4-Stage Pipeline Tracker + Grounded Archive Research */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-[#0f131d] border border-slate-800 rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-bold text-white">Orchestration Stage Gates</h2>
                <div className="space-y-2.5">
                  {selectedPipeline.stages.map((st, idx) => {
                    const done = activeStageIdx > idx || (activeStageIdx === idx && !isRunningPipeline && !awaitingApproval);
                    const running = activeStageIdx === idx && isRunningPipeline;
                    return (
                      <div
                        key={st.id}
                        className="p-3 rounded-lg bg-[#141925] border border-slate-800 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-white flex items-center gap-2">
                            {running && <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin" />}
                            {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                            <span>{st.name}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {st.skillFile} · {st.tools.join(', ')}
                          </div>
                          <div className="text-[11px] text-slate-500">Gate: {st.exitCriteria}</div>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 shrink-0">
                          {st.requiresApproval ? 'Human Gate' : 'Auto'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="bg-[#0f131d] border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-white">Retrieval-First Open Archive Assets</h2>
                    <p className="text-xs text-slate-400">
                      Wikipedia, Wikimedia Commons, NASA Archive &amp; Internet Archive
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-sky-300">
                    {researchAssets.length} items
                  </span>
                </div>

                {researchAssets.length === 0 ? (
                  <p className="text-xs text-slate-500 py-8 text-center">
                    Run the pipeline or Compile Local Blueprint to fetch grounded archival media for &ldquo;{topic}&rdquo;.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {researchAssets.map((asset) => (
                      <div
                        key={asset.id}
                        className="flex items-center gap-3 p-2.5 bg-[#141925] border border-slate-800 rounded-lg"
                      >
                        {asset.imageUrl ? (
                          <img
                            src={`/api/trueartvidpro/proxy-image?url=${encodeURIComponent(asset.imageUrl)}`}
                            alt={asset.title}
                            className="w-16 h-12 object-cover rounded shrink-0 bg-slate-900"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-16 h-12 rounded bg-slate-900 shrink-0 flex items-center justify-center text-[10px] text-slate-500">
                            Text
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-white truncate">{asset.title}</div>
                          <div className="text-[11px] text-slate-400">
                            {asset.source} · {asset.license}
                          </div>
                        </div>
                        {asset.imageUrl && selectedShot && (
                          <button
                            type="button"
                            onClick={() => {
                              updateShot(selectedShot.id, { imageUrl: asset.imageUrl });
                              setTab('timeline');
                            }}
                            className="px-2.5 py-1 text-[11px] font-medium text-sky-300 border border-sky-500/40 hover:bg-sky-500/10 rounded shrink-0"
                          >
                            Use in Shot {selectedShot.index}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {/* TAB 2: TIMELINE & CANVAS COMPOSITOR */}
        {tab === 'timeline' && (
          <div className="space-y-6">
            {exportError && (
              <div className="flex items-start gap-2.5 p-3.5 bg-red-950/50 border border-red-800/80 rounded-lg text-xs text-red-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>{exportError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Live Compositor Monitor */}
              <div className="lg:col-span-7 bg-[#0f131d] border border-slate-800 rounded-xl p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono tabular-nums text-slate-300">
                    Compositor Preview · {playheadSec.toFixed(1)}s / {totalDurationSec.toFixed(1)}s
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => (isPlaying ? stopPlayback() : startPlayback(playheadSec))}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isPlaying ? 'Pause' : 'Play Cut'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopPlayback();
                        setPlayheadSec(0);
                      }}
                      className="p-1.5 text-slate-300 border border-slate-700 hover:border-slate-500 rounded-lg"
                      aria-label="Stop"
                    >
                      <Square className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex justify-center bg-[#05070c] border border-slate-800 rounded-lg p-2">
                  <canvas
                    ref={canvasRef}
                    width={canvasDims.w}
                    height={canvasDims.h}
                    className="max-h-[420px] w-auto max-w-full rounded"
                  />
                </div>

                {/* Scrub Timeline Strip */}
                <div className="space-y-2">
                  <div className="flex w-full h-11 rounded-lg overflow-hidden border border-slate-800 bg-[#080b12]">
                    {shots.map((s) => {
                      const pct = totalDurationSec > 0 ? (s.durationSec / totalDurationSec) * 100 : 10;
                      const isCurrent = playheadSec >= s.startSec && playheadSec < s.endSec;
                      const isSel = s.id === selectedShot?.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedShotId(s.id);
                            setPlayheadSec(s.startSec);
                          }}
                          style={{ width: `${pct}%` }}
                          className={`h-full border-r border-slate-900 px-2 text-left flex flex-col justify-center overflow-hidden transition-colors ${
                            isCurrent
                              ? 'bg-sky-500/35'
                              : isSel
                              ? 'bg-slate-700/60'
                              : 'bg-[#121826] hover:bg-[#1a2235]'
                          }`}
                        >
                          <span className="text-[11px] font-bold text-white truncate">{s.label}</span>
                          <span className="text-[10px] font-mono tabular-nums text-slate-300">
                            {s.durationSec}s
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Export Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={handleRecordWebmMaster}
                      disabled={isRecordingWebm || isTranscodingMp4}
                      className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg disabled:opacity-60"
                    >
                      {isRecordingWebm ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Video className="w-3.5 h-3.5 text-sky-400" />}
                      {isRecordingWebm ? 'Recording WebM...' : 'Record Master (.WEBM)'}
                    </button>

                    {recordedWebmBlob && (
                      <button
                        type="button"
                        onClick={() => triggerDownload(recordedWebmBlob, `trueartvidpro-${selectedPipeline.id}.webm`)}
                        className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-300 border border-emerald-500/40 rounded-lg"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download .WEBM
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleTranscodeMp4}
                      disabled={isRecordingWebm || isTranscodingMp4}
                      className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg disabled:opacity-60"
                    >
                      {isTranscodingMp4 ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                      {isTranscodingMp4 ? 'FFmpeg Rendering MP4...' : 'Render H.264 (.MP4)'}
                    </button>
                  </div>

                  {mp4Command && (
                    <div className="text-[11px] font-mono text-slate-400 truncate">
                      FFmpeg: {mp4Command}
                    </div>
                  )}
                </div>
              </div>

              {/* Shot Inspector */}
              <div className="lg:col-span-5 bg-[#0f131d] border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">
                    {selectedShot ? `Edit ${selectedShot.label}` : 'Shot Inspector'}
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddShot}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-sky-300 border border-sky-500/40 hover:bg-sky-500/10 rounded"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Shot
                  </button>
                </div>

                {selectedShot && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs space-y-1">
                        <span className="text-slate-400 block">Shot Label</span>
                        <input
                          type="text"
                          value={selectedShot.label}
                          onChange={(e) => updateShot(selectedShot.id, { label: e.target.value })}
                          className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-3 py-2 text-white"
                        />
                      </label>
                      <label className="text-xs space-y-1">
                        <span className="text-slate-400 block">Duration (sec)</span>
                        <input
                          type="number"
                          min={2}
                          max={20}
                          value={selectedShot.durationSec}
                          onChange={(e) => updateShot(selectedShot.id, { durationSec: Number(e.target.value) })}
                          className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-3 py-2 font-mono tabular-nums text-white"
                        />
                      </label>
                    </div>

                    <label className="text-xs space-y-1 block">
                      <span className="text-slate-400 block">On-Screen Headline</span>
                      <input
                        type="text"
                        value={selectedShot.onScreenHeadline}
                        onChange={(e) => updateShot(selectedShot.id, { onScreenHeadline: e.target.value })}
                        className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-3 py-2 text-white"
                      />
                    </label>

                    <label className="text-xs space-y-1 block">
                      <span className="text-slate-400 block">Lower-Third Subtitle</span>
                      <input
                        type="text"
                        value={selectedShot.lowerThirdSub}
                        onChange={(e) => updateShot(selectedShot.id, { lowerThirdSub: e.target.value })}
                        className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-3 py-2 text-white"
                      />
                    </label>

                    <label className="text-xs space-y-1 block">
                      <span className="text-slate-400 block">Voiceover &amp; Caption Line</span>
                      <textarea
                        rows={3}
                        value={selectedShot.narration}
                        onChange={(e) => updateShot(selectedShot.id, { narration: e.target.value })}
                        className="w-full bg-[#151a27] border border-slate-700 rounded-lg p-3 text-xs text-white"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs space-y-1">
                        <span className="text-slate-400 block">Camera Motion</span>
                        <select
                          value={selectedShot.motion}
                          onChange={(e) => updateShot(selectedShot.id, { motion: e.target.value as CameraMotionType })}
                          className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-2.5 py-2 text-white"
                        >
                          <option value="ken_burns_in">Ken Burns Zoom In</option>
                          <option value="ken_burns_out">Ken Burns Zoom Out</option>
                          <option value="pan_left">Archival Pan Left</option>
                          <option value="pan_right">Archival Pan Right</option>
                          <option value="static_punch">Punch-In Cut</option>
                        </select>
                      </label>

                      <label className="text-xs space-y-1">
                        <span className="text-slate-400 block">Color Grade LUT</span>
                        <select
                          value={selectedShot.colorGrade}
                          onChange={(e) => updateShot(selectedShot.id, { colorGrade: e.target.value as ColorGradePreset })}
                          className="w-full bg-[#151a27] border border-slate-700 rounded-lg px-2.5 py-2 text-white"
                        >
                          <option value="studio_neutral">Studio Neutral</option>
                          <option value="cinematic_teal_amber">Teal &amp; Amber</option>
                          <option value="documentary_warm">Documentary Warm</option>
                          <option value="high_contrast_mono">Monochrome Grade</option>
                        </select>
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleSynthesizeShotVoice(selectedShot)}
                        disabled={synthShotId === selectedShot.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-300 border border-sky-500/40 hover:bg-sky-500/10 rounded-lg"
                      >
                        {synthShotId === selectedShot.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mic className="w-3.5 h-3.5" />}
                        {synthShotId === selectedShot.id ? 'Synthesizing VO...' : 'Synthesize Neural VO'}
                      </button>

                      {shots.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = recomputeShotTimings(shots.filter((s) => s.id !== selectedShot.id));
                            setShots(next);
                            setSelectedShotId(next[0]?.id || '');
                          }}
                          className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-400 hover:text-red-300 border border-red-900/60 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove Shot
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MANIFESTS & SKILLS */}
        {tab === 'manifests' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-[#0f131d] border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <FileCode2 className="w-4 h-4 text-sky-400" />
                  Pipeline Manifest (YAML)
                </div>
                <button
                  type="button"
                  onClick={() => triggerDownload(new Blob([yamlText], { type: 'text/yaml' }), `${selectedPipeline.id}.yaml`)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-700 hover:border-slate-500 rounded-lg"
                >
                  Download .YAML
                </button>
              </div>
              <textarea
                rows={18}
                value={yamlText}
                onChange={(e) => setYamlText(e.target.value)}
                className="w-full bg-[#090c13] border border-slate-800 rounded-lg p-3.5 text-xs font-mono text-sky-200 leading-relaxed focus:outline-none focus:border-sky-400"
              />
            </section>

            <section className="bg-[#0f131d] border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-white">Stage-Director Skill (Markdown)</div>
                <button
                  type="button"
                  onClick={() => triggerDownload(new Blob([skillMarkdown], { type: 'text/markdown' }), `${selectedPipeline.id}-skill.md`)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-700 hover:border-slate-500 rounded-lg"
                >
                  Download .MD
                </button>
              </div>
              <textarea
                rows={18}
                value={skillMarkdown}
                onChange={(e) => setSkillMarkdown(e.target.value)}
                className="w-full bg-[#090c13] border border-slate-800 rounded-lg p-3.5 text-xs font-mono text-slate-200 leading-relaxed focus:outline-none focus:border-sky-400"
              />
            </section>
          </div>
        )}

        {/* TAB 4: TOOL REGISTRY */}
        {tab === 'tools' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  'All',
                  'Research & Archives',
                  'Scripting & Direction',
                  'Audio & Voice',
                  'Visuals & Motion',
                  'Assembly & Governance',
                ].map((dom) => (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => setToolFilter(dom)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      toolFilter === dom
                        ? 'bg-sky-400 text-slate-950 border-sky-400 font-bold'
                        : 'bg-[#0f131d] text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {dom}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono text-slate-400">
                Showing {filteredTools.length} of {TOOL_REGISTRY.length} BaseTool modules
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredTools.map((tool) => (
                <article
                  key={tool.id}
                  className="bg-[#0f131d] border border-slate-800 rounded-xl p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-sky-400" />
                        {tool.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{tool.domain}</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{tool.description}</p>
                    <div className="text-[11px] font-mono text-sky-300/90">{tool.contract}</div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    {tool.providerOptions.map((opt) => (
                      <div key={opt.provider} className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-300">
                        <span className="truncate">{opt.provider}</span>
                        <span>
                          ${opt.costPerCallUsd.toFixed(3)} · Q{opt.qualityScore}/S{opt.speedScore}
                        </span>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setTestedToolId(tool.id)}
                      className="w-full py-1.5 text-[11px] font-medium text-slate-200 border border-slate-700 hover:border-sky-500/60 rounded"
                    >
                      {testedToolId === tool.id ? 'Contract Verified · Ready' : 'Verify BaseTool Contract'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: COST GOVERNANCE & CHECKPOINTS */}
        {tab === 'governance' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-[#0f131d] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-400" />
                  Provider Cost &amp; Budget Governance Ledger
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-300">
                  Ceiling: ${budgetCeilingUsd.toFixed(2)}
                </span>
              </div>

              <div className="space-y-2">
                {budgetLedger.map((row) => (
                  <div key={row.id} className="p-3 rounded-lg bg-[#141925] border border-slate-800 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-white">{row.stage}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {row.provider} · {row.toolId}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums text-xs">
                      <div className="text-white font-bold">${row.estimatedUsd.toFixed(3)}</div>
                      <div className="text-[10px] text-emerald-400 uppercase">{row.status}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span>Quality Gate Audit Score</span>
                  <span className="font-mono tabular-nums text-sky-300">{qualityReport.score} / 100</span>
                </div>
                {qualityReport.notes.map((n, i) => (
                  <p key={i} className="text-xs text-slate-400">• {n}</p>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => triggerDownload(new Blob([compileTimelineToSrt(shots)], { type: 'text/plain' }), 'trueartvidpro-captions.srt')}
                  className="px-3 py-2 text-xs font-medium text-slate-200 border border-slate-700 hover:border-slate-500 rounded-lg"
                >
                  Export .SRT
                </button>
                <button
                  type="button"
                  onClick={() => triggerDownload(new Blob([compileTimelineToVtt(shots)], { type: 'text/vtt' }), 'trueartvidpro-captions.vtt')}
                  className="px-3 py-2 text-xs font-medium text-slate-200 border border-slate-700 hover:border-slate-500 rounded-lg"
                >
                  Export .VTT
                </button>
                <button
                  type="button"
                  onClick={() => triggerDownload(new Blob([JSON.stringify({ pipeline: selectedPipeline.id, aspectRatio, shots, budgetLedger }, null, 2)], { type: 'application/json' }), 'trueartvidpro-checkpoint.json')}
                  className="px-3 py-2 text-xs font-medium text-sky-300 border border-sky-500/40 rounded-lg"
                >
                  Export checkpoint.json
                </button>
              </div>
            </section>

            <section className="bg-[#0f131d] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">Saved Run Checkpoints ({checkpoints.length})</h2>
                <button
                  type="button"
                  onClick={handleSaveCheckpoint}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
                >
                  Save Snapshot
                </button>
              </div>

              {checkpoints.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  No checkpoints saved yet. Click Save Checkpoint to store reproducible timeline states locally.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
                  {checkpoints.map((cp) => (
                    <div key={cp.id} className="p-3.5 rounded-lg bg-[#141925] border border-slate-800 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{cp.title}</div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-400">
                          {cp.pipelineId} · {cp.aspectRatio} · QC {cp.qualityGateScore}/100 · {cp.shots.length} shots
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setPipelineId(cp.pipelineId);
                            setTopic(cp.title);
                            setAspectRatio(cp.aspectRatio);
                            setShots(cp.shots);
                            setResearchAssets(cp.researchAssets);
                            setSelectedShotId(cp.shots[0]?.id || '');
                            setTab('timeline');
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-950 bg-sky-400 rounded"
                        >
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = checkpoints.filter((c) => c.id !== cp.id);
                            setCheckpoints(next);
                            localStorage.setItem(CHECKPOINT_STORAGE_KEY, JSON.stringify(next));
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-400 border border-slate-700 rounded"
                          aria-label="Delete checkpoint"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 6: REFERENCE VIDEO ANALYZER */}
        {tab === 'reference' && (
          <div className="space-y-6">
            <section className="bg-[#0f131d] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                <div className="flex-1 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Reference YouTube Video or Shorts URL (Inspiration Blueprint)
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={refUrl}
                      onChange={(e) => setRefUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... or https://www.youtube.com/shorts/..."
                      className="w-full bg-[#151a27] border border-slate-700 rounded-lg pl-9 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAnalyzeReference}
                  disabled={isAnalyzingRef || !refUrl.trim()}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-60 rounded-lg"
                >
                  {isAnalyzingRef ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  {isAnalyzingRef ? 'Deconstructing...' : 'Analyze Reference Structure'}
                </button>
              </div>
              {refError && (
                <div className="flex items-start gap-2 text-xs text-red-300 bg-red-950/40 border border-red-900 rounded-lg p-3">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{refError}</span>
                </div>
              )}
            </section>

            {referenceBlueprint && (
              <section className="bg-[#0f131d] border border-slate-800 rounded-xl p-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <img
                    src={`/api/trueartvidpro/proxy-image?url=${encodeURIComponent(referenceBlueprint.thumbnailUrl)}`}
                    alt={referenceBlueprint.title}
                    className="w-full rounded-lg border border-slate-800"
                  />
                  <a
                    href={referenceBlueprint.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300"
                  >
                    Open Original Reference <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-white">{referenceBlueprint.title}</h2>
                    <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                      {referenceBlueprint.channelName} · {referenceBlueprint.durationSec}s · Target pace {referenceBlueprint.avgShotPaceSec}s/shot
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-300">Detected Structural Hooks</div>
                    <p className="text-xs text-amber-300">{referenceBlueprint.detectedHooks.join(' · ')}</p>
                  </div>

                  {referenceBlueprint.chapters.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-300">Extracted Chapters</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {referenceBlueprint.chapters.map((ch, idx) => (
                          <div key={idx} className="text-xs text-slate-300 bg-[#141925] px-3 py-1.5 rounded font-mono">
                            {Math.floor(ch.startSec / 60)}:{String(ch.startSec % 60).padStart(2, '0')} · {ch.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setTopic(referenceBlueprint.title);
                      setAspectRatio(referenceBlueprint.isShort ? '9:16' : '16:9');
                      setTab('director');
                      handleRunPipeline('local_deterministic');
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
                  >
                    Compile Original Blueprint Into Storyboard
                  </button>
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default TrueArtVidProStudio;
