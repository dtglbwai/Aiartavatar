import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Check,
  Download,
  FileAudio,
  FileText,
  Layers,
  Loader2,
  Mic,
  Music2,
  Play,
  Sliders,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import {
  ChorusHarmonyMode,
  DEFAULT_SONG_PROJECT,
  FullSongProject,
  SINGER_PROFILES,
  SONG_GENRE_PRESETS,
  SongSectionInput,
  buildArrangementFromProject,
  compileLrcLyrics,
  decodeBase64ToArrayBuffer,
  getSectionTimings,
  renderFullSongMasterWav,
} from '../utils/fullSongEngine';
import {
  DEFAULT_MASTERING_DSP,
  DEFAULT_MIXER_STATE,
  DrumPatternStyle,
  InstrumentTimbre,
  MixerTrackState,
  MusicSequencerEngine,
  exportCompositionToMidiBlob,
  renderCompositionToWavBlob,
} from '../utils/musicAudioEngine';
import { getSecurityRequestHeaders } from '../utils/clientSecurity';

type StudioTab = 'lyrics' | 'singer' | 'bgm' | 'master' | 'saved';

interface SavedDraft {
  id: string;
  savedAt: string;
  project: FullSongProject;
  mixer: MixerTrackState;
}

const STORAGE_KEY = 'trueartavatar_songgen_drafts_v1';

const KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'Am', 'Dm', 'Em', 'Bm', 'F#m'];
const LANGUAGES = ['English', 'Hindi', 'Tamil', 'Spanish', 'French', 'Japanese', 'Korean'];
const TIMBRES: Array<{ value: InstrumentTimbre; label: string }> = [
  { value: 'piano', label: 'Grand Piano' },
  { value: 'rhodes', label: 'Warm Rhodes' },
  { value: 'pad', label: 'Synth Pad' },
  { value: 'pluck', label: 'Acoustic Pluck' },
  { value: 'strings', label: 'Cinema Strings' },
];
const DRUM_STYLES: Array<{ value: DrumPatternStyle; label: string }> = [
  { value: 'four-on-floor', label: 'Four-on-Floor Pop' },
  { value: 'rock', label: 'Rock Backbeat' },
  { value: 'boom-bap', label: 'Boom-Bap' },
  { value: 'lofi', label: 'Lo-Fi Swing' },
  { value: 'halftime', label: 'Half-Time Ballad' },
  { value: 'cinematic', label: 'Cinematic Pulse' },
  { value: 'none', label: 'No Drums' },
];
const HARMONY_MODES: Array<{ value: ChorusHarmonyMode; label: string; desc: string }> = [
  { value: 'unison_double', label: 'Unison Double', desc: 'Wide L/R doubled chorus voices (±12 cents)' },
  { value: 'triad_choir', label: 'Triad Choir', desc: '3-part stacked +4/+7 harmony spread across stereo field' },
  { value: 'octave_stack', label: 'Octave Stack', desc: 'Sub-octave anchor (-12) paired with shimmering upper octave (+12)' },
  { value: 'call_response', label: 'Call & Response', desc: 'Delayed stereo echo choir answering the lead hook' },
];

const SECTION_COLORS: Record<string, string> = {
  Intro: '#64748b',
  'Verse 1': '#3b82f6',
  'Pre-Chorus': '#06b6d4',
  Chorus: '#f59e0b',
  'Verse 2': '#6366f1',
  Bridge: '#a855f7',
  'Final Chorus': '#f97316',
  Outro: '#475569',
};

function formatTime(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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

function safeFileSlug(name: string): string {
  return (name || 'trueartavatar-song')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'song';
}

interface UdioStudioProps {
  onBack?: () => void;
}

const UdioStudio: React.FC<UdioStudioProps> = ({ onBack }) => {
  const [tab, setTab] = useState<StudioTab>('lyrics');
  const [project, setProject] = useState<FullSongProject>(DEFAULT_SONG_PROJECT);
  const [mixer, setMixer] = useState<MixerTrackState>({ ...DEFAULT_MIXER_STATE });

  // Lyrics generator controls
  const [lyricTheme, setLyricTheme] = useState('Chasing city lights after midnight toward a hopeful dawn');
  const [lyricMood, setLyricMood] = useState('Uplifting & Anthemic');
  const [isWritingLyrics, setIsWritingLyrics] = useState(false);
  const [lyricError, setLyricError] = useState<string | null>(null);
  const [lyricNotice, setLyricNotice] = useState<string | null>(null);

  // Vocal synthesis state
  const vocalBuffersRef = useRef<Record<string, AudioBuffer>>({});
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [readyVocalIds, setReadyVocalIds] = useState<string[]>([]);
  const [synthSectionId, setSynthSectionId] = useState<string | null>(null);
  const [isBatchSynth, setIsBatchSynth] = useState(false);
  const [vocalError, setVocalError] = useState<string | null>(null);
  const [vocalNotice, setVocalNotice] = useState<string | null>(null);

  // Rendered audio & downloads
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [renderMeta, setRenderMeta] = useState<{ durationSec: number; mixedVocalCount: number } | null>(null);
  const [masterWavBlob, setMasterWavBlob] = useState<Blob | null>(null);
  const [bgmWavBlob, setBgmWavBlob] = useState<Blob | null>(null);
  const [masterWavUrl, setMasterWavUrl] = useState<string | null>(null);
  const [bgmWavUrl, setBgmWavUrl] = useState<string | null>(null);

  // Playback & teleprompter
  const masterAudioRef = useRef<HTMLAudioElement | null>(null);
  const sequencerRef = useRef<MusicSequencerEngine | null>(null);
  const [isPlayingMaster, setIsPlayingMaster] = useState(false);
  const [isPreviewingLive, setIsPreviewingLive] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0);
  const [activeLiveSectionIdx, setActiveLiveSectionIdx] = useState(0);
  const lastSpokenSecRef = useRef<number>(-1);

  // Saved drafts
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const timings = useMemo(() => getSectionTimings(project), [project]);
  const totalDurationSec = useMemo(
    () => timings[timings.length - 1]?.endSec || 0,
    [timings]
  );
  const activeSinger = useMemo(
    () => SINGER_PROFILES.find((s) => s.id === project.singerId) || SINGER_PROFILES[0],
    [project.singerId]
  );
  const activePreset = useMemo(
    () => SONG_GENRE_PRESETS.find((p) => p.id === project.presetId) || SONG_GENRE_PRESETS[0],
    [project.presetId]
  );
  const currentTeleprompterSection = useMemo(() => {
    if (isPreviewingLive) return timings[activeLiveSectionIdx] || timings[0];
    const hit = timings.find((t) => playheadSec >= t.startSec && playheadSec < t.endSec);
    return hit || timings[0];
  }, [isPreviewingLive, activeLiveSectionIdx, playheadSec, timings]);

  useEffect(() => {
    sequencerRef.current = new MusicSequencerEngine();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setDrafts(parsed);
      }
    } catch {
      // Ignore corrupt localStorage
    }
    return () => {
      sequencerRef.current?.dispose();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Revoke object URLs on replacement/unmount
  useEffect(() => {
    return () => {
      if (masterWavUrl) URL.revokeObjectURL(masterWavUrl);
    };
  }, [masterWavUrl]);

  useEffect(() => {
    return () => {
      if (bgmWavUrl) URL.revokeObjectURL(bgmWavUrl);
    };
  }, [bgmWavUrl]);

  // Keep live sequencer mixer synced
  useEffect(() => {
    sequencerRef.current?.updateMixer({ ...mixer, timbre: project.timbre });
  }, [mixer, project.timbre]);

  const getDecodeContext = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    return audioCtxRef.current;
  };

  const stopAllPlayback = () => {
    if (masterAudioRef.current) {
      masterAudioRef.current.pause();
    }
    setIsPlayingMaster(false);
    sequencerRef.current?.stop();
    setIsPreviewingLive(false);
    lastSpokenSecRef.current = -1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const applyPreset = (presetId: string) => {
    const preset = SONG_GENRE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setProject((prev) => ({
      ...prev,
      presetId: preset.id,
      key: preset.key,
      scale: preset.scale,
      bpm: preset.bpm,
      timbre: preset.timbre,
      drumStyle: preset.drumStyle,
    }));
    setMixer((prev) => ({ ...prev, timbre: preset.timbre }));
  };

  const updateSection = (id: string, patch: Partial<SongSectionInput>) => {
    setProject((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const handleWriteLyrics = async () => {
    setLyricError(null);
    setLyricNotice(null);
    setIsWritingLyrics(true);
    try {
      const res = await fetch('/api/song/generate-lyrics', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          theme: lyricTheme.trim() || project.title,
          genre: activePreset.label,
          language: project.language,
          singerTone: activeSinger.tone,
          mood: lyricMood,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.lyrics) {
        throw new Error(data?.error || `Lyric generation failed (HTTP ${res.status}).`);
      }
      const l = data.lyrics;
      setProject((prev) => ({
        ...prev,
        title: typeof l.title === 'string' && l.title.trim() ? l.title.trim() : prev.title,
        chorusLeadLyrics: typeof l.chorus === 'string' && l.chorus.trim() ? l.chorus.trim() : prev.chorusLeadLyrics,
        sections: prev.sections.map((sec) => {
          if (sec.role === 'Verse 1' && l.verse1) return { ...sec, lyrics: String(l.verse1).trim() };
          if (sec.role === 'Pre-Chorus' && l.preChorus) return { ...sec, lyrics: String(l.preChorus).trim() };
          if ((sec.role === 'Chorus' || sec.role === 'Final Chorus') && l.chorus) {
            return { ...sec, lyrics: String(l.chorus).trim() };
          }
          if (sec.role === 'Verse 2' && l.verse2) return { ...sec, lyrics: String(l.verse2).trim() };
          if (sec.role === 'Bridge' && l.bridge) return { ...sec, lyrics: String(l.bridge).trim() };
          if (sec.role === 'Outro' && l.outro) return { ...sec, lyrics: String(l.outro).trim() };
          return sec;
        }),
      }));
      // Clear cached stems since lyrics changed
      vocalBuffersRef.current = {};
      setReadyVocalIds([]);
      setLyricNotice('Full song lyrics written and synced into all sections including Chorus.');
    } catch (err: any) {
      setLyricError(err?.message || 'Unable to generate lyrics right now.');
    } finally {
      setIsWritingLyrics(false);
    }
  };

  const synthesizeSectionVocal = async (section: SongSectionInput): Promise<boolean> => {
    const rawLyrics =
      section.role === 'Chorus' || section.role === 'Final Chorus'
        ? project.chorusLeadLyrics
        : section.lyrics;
    const cleanText = rawLyrics.replace(/\([^)]*\)/g, '').trim();
    if (!cleanText) return false;

    setSynthSectionId(section.id);
    setVocalError(null);
    try {
      const res = await fetch('/api/song/synthesize-vocals', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          text: cleanText,
          voiceName: activeSinger.voiceName,
          stylePrompt: activeSinger.stylePrompt,
          sectionRole: section.role,
          language: project.language,
          bpm: project.bpm,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.audioBase64) {
        throw new Error(data?.error || `Vocal synthesis failed for ${section.role} (HTTP ${res.status}).`);
      }

      const rawBuf = decodeBase64ToArrayBuffer(data.audioBase64);
      const mime = String(data.mimeType || 'audio/wav').toLowerCase();
      const ctx = getDecodeContext();
      let decoded: AudioBuffer;
      try {
        decoded = await ctx.decodeAudioData(rawBuf.slice(0));
      } catch {
        const rateMatch = mime.match(/rate=(\d+)/);
        const sr = rateMatch ? Number(rateMatch[1]) : 24000;
        const wavBuf = wrapPcm16ToWav(rawBuf, sr, 1);
        decoded = await ctx.decodeAudioData(wavBuf);
      }

      vocalBuffersRef.current[section.id] = decoded;
      setReadyVocalIds(Object.keys(vocalBuffersRef.current));
      setVocalNotice(`Synthesized ${section.role} stem with ${activeSinger.name}.`);
      return true;
    } catch (err: any) {
      setVocalError(err?.message || `Failed to synthesize ${section.role}.`);
      return false;
    } finally {
      setSynthSectionId(null);
    }
  };

  const handleBatchSynthesize = async () => {
    setIsBatchSynth(true);
    setVocalError(null);
    setVocalNotice(null);
    let okCount = 0;
    try {
      const targetSections = project.sections.filter((s) => {
        const txt = (s.role === 'Chorus' || s.role === 'Final Chorus' ? project.chorusLeadLyrics : s.lyrics)
          .replace(/\([^)]*\)/g, '')
          .trim();
        return txt.length > 0;
      });
      for (const sec of targetSections) {
        const ok = await synthesizeSectionVocal(sec);
        if (!ok) break;
        okCount++;
      }
      if (okCount > 0) {
        setVocalNotice(`Synthesized ${okCount} neural vocal stem${okCount === 1 ? '' : 's'} ready for full-song bounce.`);
      }
    } finally {
      setIsBatchSynth(false);
    }
  };

  const speakPreviewLine = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const clean = text.replace(/\([^)]*\)/g, '').replace(/\n+/g, '. ').trim();
    if (!clean) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = Math.max(0.75, Math.min(1.25, project.bpm / 118));
    const semitones = activeSinger.pitchShiftSemitones + project.vocalPitchShift;
    utter.pitch = Math.max(0.5, Math.min(1.8, 1 + semitones * 0.08));
    window.speechSynthesis.speak(utter);
  };

  const handlePlayVocalStem = async (sectionId: string) => {
    const buf = vocalBuffersRef.current[sectionId];
    if (!buf) return;
    const ctx = getDecodeContext();
    if (ctx.state === 'suspended') await ctx.resume();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = Math.pow(2, project.vocalPitchShift / 12);
    src.connect(ctx.destination);
    src.start(0);
  };

  const handleRenderFullSong = async () => {
    stopAllPlayback();
    setRenderError(null);
    setIsRendering(true);
    try {
      const syncedMixer: MixerTrackState = { ...mixer, timbre: project.timbre };
      const result = await renderFullSongMasterWav({
        project,
        mixerState: syncedMixer,
        vocalBuffersBySectionId: vocalBuffersRef.current,
      });
      setMasterWavBlob(result.masterWavBlob);
      setBgmWavBlob(result.bgmWavBlob);
      setMasterWavUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(result.masterWavBlob);
      });
      setBgmWavUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(result.bgmWavBlob);
      });
      setRenderMeta({ durationSec: result.durationSec, mixedVocalCount: result.mixedVocalCount });
      setTab('master');
    } catch (err: any) {
      setRenderError(err?.message || 'Unable to bounce full-song stereo WAV.');
    } finally {
      setIsRendering(false);
    }
  };

  const handleToggleMasterPlayback = async () => {
    if (!masterWavUrl || !masterAudioRef.current) return;
    if (isPlayingMaster) {
      masterAudioRef.current.pause();
      setIsPlayingMaster(false);
    } else {
      sequencerRef.current?.stop();
      setIsPreviewingLive(false);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      try {
        await masterAudioRef.current.play();
        setIsPlayingMaster(true);
      } catch (err: any) {
        setRenderError(err?.message || 'Browser blocked audio playback.');
      }
    }
  };

  const handleToggleLivePreview = async (startIdx = 0) => {
    if (!sequencerRef.current) return;
    if (isPreviewingLive) {
      stopAllPlayback();
      return;
    }
    if (masterAudioRef.current) masterAudioRef.current.pause();
    setIsPlayingMaster(false);

    const arrangement = buildArrangementFromProject(project);
    const dsp = { ...DEFAULT_MASTERING_DSP, reverbMix: project.reverbMix, masterGain: 0.9 };
    setIsPreviewingLive(true);
    setActiveLiveSectionIdx(startIdx);
    lastSpokenSecRef.current = -1;

    await sequencerRef.current.play(
      arrangement,
      { ...mixer, timbre: project.timbre },
      dsp,
      (secIdx) => {
        setActiveLiveSectionIdx(secIdx);
        if (lastSpokenSecRef.current !== secIdx) {
          lastSpokenSecRef.current = secIdx;
          const timing = timings[secIdx];
          if (timing) {
            setPlayheadSec(timing.startSec);
            speakPreviewLine(timing.lyrics);
          }
        }
      },
      () => {
        setIsPreviewingLive(false);
        lastSpokenSecRef.current = -1;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      },
      startIdx
    );
  };

  const handleJumpToSection = (idx: number) => {
    const t = timings[idx];
    if (!t) return;
    setPlayheadSec(t.startSec);
    setActiveLiveSectionIdx(idx);
    if (masterAudioRef.current && masterWavUrl) {
      masterAudioRef.current.currentTime = t.startSec;
    }
    if (isPreviewingLive && sequencerRef.current) {
      sequencerRef.current.jumpToSection(idx);
      lastSpokenSecRef.current = idx;
      speakPreviewLine(t.lyrics);
    }
  };

  const handleDownloadBgmOnly = async () => {
    const slug = safeFileSlug(project.title);
    if (bgmWavBlob) {
      triggerDownload(bgmWavBlob, `${slug}-bgm-instrumental.wav`);
      return;
    }
    setIsRendering(true);
    try {
      const arrangement = buildArrangementFromProject(project);
      const blob = await renderCompositionToWavBlob(
        arrangement,
        { ...mixer, timbre: project.timbre },
        { ...DEFAULT_MASTERING_DSP, reverbMix: project.reverbMix }
      );
      setBgmWavBlob(blob);
      triggerDownload(blob, `${slug}-bgm-instrumental.wav`);
    } catch (err: any) {
      setRenderError(err?.message || 'Unable to export BGM stem.');
    } finally {
      setIsRendering(false);
    }
  };

  const handleDownloadMidi = () => {
    const arrangement = buildArrangementFromProject(project);
    const blob = exportCompositionToMidiBlob(arrangement);
    triggerDownload(blob, `${safeFileSlug(project.title)}.mid`);
  };

  const handleDownloadLrc = () => {
    const lrc = compileLrcLyrics(project);
    const blob = new Blob([lrc], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, `${safeFileSlug(project.title)}.lrc`);
  };

  const handleSaveDraft = () => {
    const entry: SavedDraft = {
      id: `draft-${Date.now()}`,
      savedAt: new Date().toISOString(),
      project: { ...project, sections: project.sections.map((s) => ({ ...s })) },
      mixer: { ...mixer },
    };
    const next = [entry, ...drafts].slice(0, 20);
    setDrafts(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaveToast('Saved locally');
      window.setTimeout(() => setSaveToast(null), 2200);
    } catch {
      setRenderError('Local storage is full; delete older saved songs first.');
    }
  };

  const handleLoadDraft = (draft: SavedDraft) => {
    stopAllPlayback();
    setProject(draft.project);
    setMixer(draft.mixer);
    vocalBuffersRef.current = {};
    setReadyVocalIds([]);
    setMasterWavBlob(null);
    setBgmWavBlob(null);
    setMasterWavUrl(null);
    setBgmWavUrl(null);
    setRenderMeta(null);
    setTab('lyrics');
  };

  const handleDeleteDraft = (id: string) => {
    const next = drafts.filter((d) => d.id !== id);
    setDrafts(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const navItems: Array<{ id: StudioTab; label: string; icon: React.ReactNode }> = [
    { id: 'lyrics', label: 'Lyrics & Structure', icon: <FileText className="w-4 h-4" /> },
    { id: 'singer', label: 'Singer & Chorus', icon: <Mic className="w-4 h-4" /> },
    { id: 'bgm', label: 'BGM & Mixer', icon: <Sliders className="w-4 h-4" /> },
    { id: 'master', label: 'Master & Export', icon: <FileAudio className="w-4 h-4" /> },
    { id: 'saved', label: `Saved (${drafts.length})`, icon: <Bookmark className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#090b10] text-slate-100 flex flex-col">
      {/* Hidden audio element for rendered WAV master */}
      {masterWavUrl && (
        <audio
          ref={masterAudioRef}
          src={masterWavUrl}
          onTimeUpdate={(e) => setPlayheadSec(e.currentTarget.currentTime)}
          onEnded={() => {
            setIsPlayingMaster(false);
            setPlayheadSec(0);
          }}
        />
      )}

      {/* Top Transport Header */}
      <header className="border-b border-slate-800/80 bg-[#0d1017] px-4 sm:px-6 py-4">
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
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold tracking-wide uppercase">
                <Music2 className="w-3.5 h-3.5" />
                TrueArtAvatar SongGen
                <span className="text-slate-600">·</span>
                <span className="font-mono tabular-nums text-slate-400 normal-case font-normal">
                  {project.bpm} BPM · {project.key} {project.scale} · {formatTime(totalDurationSec)}
                </span>
              </div>
              <div className="mt-1 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <input
                  type="text"
                  value={project.title}
                  onChange={(e) => setProject((p) => ({ ...p, title: e.target.value }))}
                  className="bg-transparent text-lg sm:text-xl font-bold text-white border-b border-transparent focus:border-amber-500 focus:outline-none min-w-0 sm:w-64"
                  aria-label="Song title"
                />
                <input
                  type="text"
                  value={project.artistName}
                  onChange={(e) => setProject((p) => ({ ...p, artistName: e.target.value }))}
                  className="bg-transparent text-xs text-slate-400 border-b border-transparent focus:border-slate-600 focus:outline-none sm:w-44"
                  aria-label="Artist name"
                  placeholder="Artist / Channel"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={project.presetId}
              onChange={(e) => applyPreset(e.target.value)}
              className="bg-[#141923] border border-slate-700 text-xs text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500"
              aria-label="Genre preset"
            >
              {SONG_GENRE_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            <select
              value={project.language}
              onChange={(e) => setProject((p) => ({ ...p, language: e.target.value }))}
              className="bg-[#141923] border border-slate-700 text-xs text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500"
              aria-label="Song language"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSaveDraft}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-[#141923] border border-slate-700 hover:border-slate-500 rounded-lg transition-colors"
            >
              {saveToast ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Bookmark className="w-3.5 h-3.5" />}
              {saveToast || 'Save Draft'}
            </button>

            <button
              type="button"
              onClick={handleRenderFullSong}
              disabled={isRendering}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-60 rounded-lg transition-colors"
            >
              {isRendering ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {isRendering ? 'Rendering WAV...' : 'Render Full Song (.WAV)'}
            </button>
          </div>
        </div>

        {/* Workspace Tab Bar */}
        <nav className="max-w-7xl mx-auto mt-4 flex items-center gap-1 overflow-x-auto border-t border-slate-800/80 pt-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                tab === item.id
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
          <div className="ml-auto hidden md:flex items-center gap-3 text-xs text-slate-500 font-mono tabular-nums pl-4">
            <span>Vocals: {readyVocalIds.length}/{project.sections.length}</span>
            <span>·</span>
            <span>Harmony: {project.chorusHarmony.replace('_', ' ')}</span>
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {renderError && (
          <div className="flex items-start gap-2.5 p-3.5 bg-red-950/50 border border-red-800/80 rounded-lg text-xs text-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span>{renderError}</span>
          </div>
        )}

        {/* TAB 1: LYRICS & STRUCTURE */}
        {tab === 'lyrics' && (
          <div className="space-y-6">
            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                <div className="flex-1 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">
                    AI Song Lyrics Theme & Storyline
                  </label>
                  <input
                    type="text"
                    value={lyricTheme}
                    onChange={(e) => setLyricTheme(e.target.value)}
                    placeholder="Describe the story, emotions, and hook for your song..."
                    className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="sm:w-48 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 block">Mood</label>
                  <input
                    type="text"
                    value={lyricMood}
                    onChange={(e) => setLyricMood(e.target.value)}
                    className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleWriteLyrics}
                  disabled={isWritingLyrics}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  {isWritingLyrics ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                  {isWritingLyrics ? 'Writing...' : 'Write Full Lyrics'}
                </button>
              </div>
              {lyricError && (
                <div className="flex items-start gap-2 text-xs text-red-300 bg-red-950/40 border border-red-900 rounded-lg p-3">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{lyricError} You can also type or edit every section manually below.</span>
                </div>
              )}
              {lyricNotice && (
                <div className="text-xs text-emerald-300">{lyricNotice}</div>
              )}
            </section>

            {/* Section Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {project.sections.map((sec, idx) => {
                const isChorus = sec.role === 'Chorus' || sec.role === 'Final Chorus';
                const hasVocal = readyVocalIds.includes(sec.id);
                const timing = timings[idx];
                const isSynth = synthSectionId === sec.id;
                const displayLyrics = isChorus ? project.chorusLeadLyrics : sec.lyrics;

                return (
                  <article
                    key={sec.id}
                    className="bg-[#0f131c] border border-slate-800 rounded-xl p-4 space-y-3"
                    style={{ borderTopWidth: 2, borderTopColor: SECTION_COLORS[sec.role] || '#f59e0b' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white">{sec.role}</h3>
                          <span className="text-xs font-mono tabular-nums text-slate-400">
                            {formatTime(timing.startSec)}–{formatTime(timing.endSec)}
                          </span>
                          {hasVocal && (
                            <span className="text-xs font-medium text-emerald-400">· Stem Ready</span>
                          )}
                        </div>
                        {isChorus && (
                          <p className="text-[11px] text-amber-300/80 mt-0.5">
                            Synced with shared Chorus Lead Lyrics ({project.chorusRepeats}×)
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={sec.bars}
                          onChange={(e) => updateSection(sec.id, { bars: Number(e.target.value) })}
                          className="bg-[#151a26] border border-slate-700 text-xs font-mono tabular-nums text-slate-200 rounded px-2 py-1"
                          aria-label={`${sec.role} bars`}
                        >
                          <option value={2}>2 bars</option>
                          <option value={4}>4 bars</option>
                          <option value={8}>8 bars</option>
                          <option value={12}>12 bars</option>
                          <option value={16}>16 bars</option>
                        </select>
                      </div>
                    </div>

                    <textarea
                      value={displayLyrics}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (isChorus) {
                          setProject((prev) => ({
                            ...prev,
                            chorusLeadLyrics: val,
                            sections: prev.sections.map((s) =>
                              s.role === 'Chorus' || s.role === 'Final Chorus'
                                ? { ...s, lyrics: val }
                                : s
                            ),
                          }));
                        } else {
                          updateSection(sec.id, { lyrics: val });
                        }
                      }}
                      rows={isChorus ? 4 : 3}
                      className="w-full bg-[#141925] border border-slate-800 focus:border-amber-500/70 rounded-lg p-3 text-sm text-slate-100 leading-relaxed focus:outline-none resize-y"
                      placeholder={`Write ${sec.role} lyrics...`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <label className="flex items-center gap-2">
                          <span>Energy</span>
                          <input
                            type="range"
                            min={0.25}
                            max={1}
                            step={0.05}
                            value={sec.energy}
                            onChange={(e) => updateSection(sec.id, { energy: Number(e.target.value) })}
                            className="w-20 accent-amber-400"
                          />
                          <span className="font-mono tabular-nums text-slate-300">
                            {Math.round(sec.energy * 100)}%
                          </span>
                        </label>

                        <label className="flex items-center gap-1.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={sec.includeChorusStack}
                            onChange={(e) => updateSection(sec.id, { includeChorusStack: e.target.checked })}
                            className="accent-amber-400"
                          />
                          <span>Chorus Stack</span>
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            hasVocal ? handlePlayVocalStem(sec.id) : speakPreviewLine(displayLyrics)
                          }
                          className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-200 border border-slate-700 hover:border-slate-500 rounded-md transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          {hasVocal ? 'Play Stem' : 'Preview'}
                        </button>
                        <button
                          type="button"
                          onClick={() => synthesizeSectionVocal(sec)}
                          disabled={isSynth || isBatchSynth}
                          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-amber-300 border border-amber-500/40 hover:bg-amber-500/10 disabled:opacity-50 rounded-md transition-colors"
                        >
                          {isSynth ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Mic className="w-3.5 h-3.5" />
                          )}
                          {isSynth ? 'Singing...' : hasVocal ? 'Re-Sing' : 'Synthesize Vocal'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: SINGER & CHORUS */}
        {tab === 'singer' && (
          <div className="space-y-6">
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">Lead Singer Voice Profile</h2>
                  <p className="text-xs text-slate-400">
                    Choose a neural vocalist and generate time-aligned stems for every lyric section.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleBatchSynthesize}
                  disabled={isBatchSynth || synthSectionId !== null}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {isBatchSynth ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
                  {isBatchSynth ? 'Synthesizing All...' : 'Generate All Section Vocals'}
                </button>
              </div>

              {vocalError && (
                <div className="flex items-start gap-2.5 p-3.5 bg-red-950/50 border border-red-800/80 rounded-lg text-xs text-red-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{vocalError} Local Browser Preview & full BGM + WAV bounce remain available offline.</span>
                </div>
              )}
              {vocalNotice && (
                <div className="text-xs text-emerald-300">{vocalNotice}</div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {SINGER_PROFILES.map((singer) => {
                  const selected = singer.id === project.singerId;
                  return (
                    <button
                      key={singer.id}
                      type="button"
                      onClick={() => setProject((p) => ({ ...p, singerId: singer.id }))}
                      className={`text-left p-4 rounded-xl border transition-colors space-y-1.5 ${
                        selected
                          ? 'bg-amber-500/10 border-amber-400'
                          : 'bg-[#0f131c] border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">{singer.name}</span>
                        <span className="text-xs font-mono text-amber-300">{singer.range}</span>
                      </div>
                      <p className="text-xs text-slate-300">{singer.tone}</p>
                      <p className="text-[11px] text-slate-500">Voice: {singer.voiceName}</p>
                    </button>
                  );
                })}
              </div>

              <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">Singer Pitch Shift</span>
                    <span className="font-mono tabular-nums text-amber-300">
                      {project.vocalPitchShift > 0 ? `+${project.vocalPitchShift}` : project.vocalPitchShift} semitones
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-4}
                    max={4}
                    step={1}
                    value={project.vocalPitchShift}
                    onChange={(e) => setProject((p) => ({ ...p, vocalPitchShift: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>
                <div className="text-xs text-slate-400 sm:w-64">
                  Active stems ready:{' '}
                  <span className="font-mono tabular-nums text-white">
                    {readyVocalIds.length} / {project.sections.length}
                  </span>
                </div>
              </div>
            </section>

            {/* Dedicated Chorus Stacker */}
            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  <h2 className="text-base font-bold text-white">Chorus Hook & Harmony Stacker</h2>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Chorus Repeats:</span>
                  {([1, 2] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setProject((p) => ({ ...p, chorusRepeats: cnt }))}
                      className={`px-3 py-1 rounded border font-mono tabular-nums transition-colors ${
                        project.chorusRepeats === cnt
                          ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                          : 'bg-[#151a26] text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {cnt}×
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 block">
                  Shared Chorus Lead Lyrics (applied to Chorus & Final Chorus)
                </label>
                <textarea
                  value={project.chorusLeadLyrics}
                  onChange={(e) => {
                    const val = e.target.value;
                    setProject((p) => ({
                      ...p,
                      chorusLeadLyrics: val,
                      sections: p.sections.map((s) =>
                        s.role === 'Chorus' || s.role === 'Final Chorus'
                          ? { ...s, lyrics: val }
                          : s
                      ),
                    }));
                  }}
                  rows={4}
                  className="w-full bg-[#141925] border border-slate-700 focus:border-amber-500 rounded-lg p-3.5 text-sm text-white leading-relaxed focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {HARMONY_MODES.map((m) => {
                  const active = project.chorusHarmony === m.value;
                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setProject((p) => ({ ...p, chorusHarmony: m.value }))}
                      className={`text-left p-3.5 rounded-lg border transition-colors space-y-1 ${
                        active
                          ? 'bg-amber-500/10 border-amber-400'
                          : 'bg-[#141925] border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{m.label}</div>
                      <p className="text-[11px] text-slate-400 leading-snug">{m.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: BGM & MIXER */}
        {tab === 'bgm' && (
          <div className="space-y-6">
            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">BGM Arranger</h2>
                  <p className="text-xs text-slate-400">
                    Verse chords: {activePreset.verseChords.join(' – ')} · Chorus chords: {activePreset.chorusChords.join(' – ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleLivePreview(0)}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg transition-colors"
                >
                  {isPreviewingLive ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPreviewingLive ? 'Stop BGM Preview' : 'Audition BGM Groove'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <label className="space-y-1.5 text-xs">
                  <span className="text-slate-300 font-medium block">Key</span>
                  <select
                    value={project.key}
                    onChange={(e) => setProject((p) => ({ ...p, key: e.target.value }))}
                    className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    {KEYS.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-xs">
                  <span className="text-slate-300 font-medium block">Scale</span>
                  <select
                    value={project.scale}
                    onChange={(e) => setProject((p) => ({ ...p, scale: e.target.value as 'Major' | 'Minor' }))}
                    className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="Major">Major</option>
                    <option value="Minor">Minor</option>
                  </select>
                </label>

                <label className="space-y-1.5 text-xs">
                  <span className="text-slate-300 font-medium block">Instrument Timbre</span>
                  <select
                    value={project.timbre}
                    onChange={(e) => {
                      const t = e.target.value as InstrumentTimbre;
                      setProject((p) => ({ ...p, timbre: t }));
                      setMixer((m) => ({ ...m, timbre: t }));
                    }}
                    className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    {TIMBRES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-xs">
                  <span className="text-slate-300 font-medium block">Drum Groove</span>
                  <select
                    value={project.drumStyle}
                    onChange={(e) => setProject((p) => ({ ...p, drumStyle: e.target.value as DrumPatternStyle }))}
                    className="w-full bg-[#151a26] border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    {DRUM_STYLES.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-300 font-medium">Tempo</span>
                    <span className="font-mono tabular-nums text-amber-300">{project.bpm} BPM</span>
                  </div>
                  <input
                    type="range"
                    min={70}
                    max={160}
                    step={1}
                    value={project.bpm}
                    onChange={(e) => setProject((p) => ({ ...p, bpm: Number(e.target.value) }))}
                    className="w-full accent-amber-400 mt-2"
                  />
                </label>
              </div>
            </section>

            {/* Stereo Console Mixer */}
            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-5">
              <h2 className="text-base font-bold text-white">6-Bus Stereo Mixer & Mastering</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'Lead Singer', val: project.leadVocalVolume, set: (v: number) => setProject((p) => ({ ...p, leadVocalVolume: v })), max: 1.3 },
                  { label: 'Chorus Harmonies', val: project.chorusVolume, set: (v: number) => setProject((p) => ({ ...p, chorusVolume: v })), max: 1.2 },
                  { label: 'BGM Master Bus', val: project.bgmVolume, set: (v: number) => setProject((p) => ({ ...p, bgmVolume: v })), max: 1.2 },
                ].map((ch) => (
                  <div key={ch.label} className="bg-[#141925] border border-slate-800 rounded-lg p-3.5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-white">{ch.label}</span>
                      <span className="font-mono tabular-nums text-amber-300">{Math.round(ch.val * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={ch.max}
                      step={0.02}
                      value={ch.val}
                      onChange={(e) => ch.set(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </div>
                ))}

                {[
                  {
                    label: 'Chords Bus',
                    vol: mixer.chordsVolume,
                    muted: mixer.chordsMuted,
                    onVol: (v: number) => setMixer((m) => ({ ...m, chordsVolume: v })),
                    onMute: () => setMixer((m) => ({ ...m, chordsMuted: !m.chordsMuted })),
                  },
                  {
                    label: 'Melody Bus',
                    vol: mixer.melodyVolume,
                    muted: mixer.melodyMuted,
                    onVol: (v: number) => setMixer((m) => ({ ...m, melodyVolume: v })),
                    onMute: () => setMixer((m) => ({ ...m, melodyMuted: !m.melodyMuted })),
                  },
                  {
                    label: 'Bass Bus',
                    vol: mixer.bassVolume,
                    muted: mixer.bassMuted,
                    onVol: (v: number) => setMixer((m) => ({ ...m, bassVolume: v })),
                    onMute: () => setMixer((m) => ({ ...m, bassMuted: !m.bassMuted })),
                  },
                  {
                    label: 'Drums Bus',
                    vol: mixer.drumsVolume,
                    muted: mixer.drumsMuted,
                    onVol: (v: number) => setMixer((m) => ({ ...m, drumsVolume: v })),
                    onMute: () => setMixer((m) => ({ ...m, drumsMuted: !m.drumsMuted })),
                  },
                ].map((bus) => (
                  <div key={bus.label} className="bg-[#141925] border border-slate-800 rounded-lg p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-100">{bus.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono tabular-nums text-slate-400">{Math.round(bus.vol * 100)}%</span>
                        <button
                          type="button"
                          onClick={bus.onMute}
                          className={`p-1 rounded border ${
                            bus.muted
                              ? 'border-red-500/60 text-red-400 bg-red-950/40'
                              : 'border-slate-700 text-slate-400 hover:text-white'
                          }`}
                          aria-label={bus.muted ? `Unmute ${bus.label}` : `Mute ${bus.label}`}
                        >
                          {bus.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1.2}
                      step={0.02}
                      value={bus.vol}
                      onChange={(e) => bus.onVol(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                ))}

                <div className="bg-[#141925] border border-slate-800 rounded-lg p-3.5 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-white">Auto BGM Ducking</span>
                    <span className="font-mono tabular-nums text-amber-300">{project.bgmDuckingDb} dB</span>
                  </div>
                  <input
                    type="range"
                    min={-9}
                    max={0}
                    step={0.5}
                    value={project.bgmDuckingDb}
                    onChange={(e) => setProject((p) => ({ ...p, bgmDuckingDb: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div className="bg-[#141925] border border-slate-800 rounded-lg p-3.5 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-white">Master Reverb Send</span>
                    <span className="font-mono tabular-nums text-amber-300">{Math.round(project.reverbMix * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.6}
                    step={0.02}
                    value={project.reverbMix}
                    onChange={(e) => setProject((p) => ({ ...p, reverbMix: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: MASTER & EXPORT */}
        {tab === 'master' && (
          <div className="space-y-6">
            {/* Arrangement Timeline Bar */}
            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">Song Arrangement Timeline</h2>
                  <p className="text-xs text-slate-400 font-mono tabular-nums">
                    {formatTime(playheadSec)} / {formatTime(renderMeta?.durationSec || totalDurationSec)}
                    {renderMeta
                      ? ` · Mixed ${renderMeta.mixedVocalCount} neural vocal stem${renderMeta.mixedVocalCount === 1 ? '' : 's'}`
                      : ' · Click any section to jump'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleLivePreview(0)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-100 bg-[#151a26] border border-slate-600 hover:border-slate-400 rounded-lg transition-colors"
                  >
                    {isPreviewingLive ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {isPreviewingLive ? 'Stop Preview' : 'Instant Vocal + BGM Preview'}
                  </button>

                  {masterWavUrl && (
                    <button
                      type="button"
                      onClick={handleToggleMasterPlayback}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors"
                    >
                      {isPlayingMaster ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isPlayingMaster ? 'Stop Master WAV' : 'Play Full Master'}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex w-full h-14 rounded-lg overflow-hidden border border-slate-800 bg-[#0b0e15]">
                {timings.map((t, idx) => {
                  const pct = totalDurationSec > 0 ? (t.durationSec / totalDurationSec) * 100 : 12.5;
                  const isActive = currentTeleprompterSection?.sectionId === t.sectionId;
                  return (
                    <button
                      key={t.sectionId}
                      type="button"
                      onClick={() => handleJumpToSection(idx)}
                      style={{
                        width: `${pct}%`,
                        backgroundColor: `${SECTION_COLORS[t.role] || '#f59e0b'}${isActive ? 'cc' : '55'}`,
                      }}
                      className={`h-full border-r border-slate-950 px-1.5 text-left flex flex-col justify-center overflow-hidden transition-opacity hover:opacity-95 ${
                        isActive ? 'ring-1 ring-inset ring-white/70' : ''
                      }`}
                    >
                      <span className="text-[11px] font-bold text-white truncate">{t.role}</span>
                      <span className="text-[10px] font-mono tabular-nums text-white/80">
                        {formatTime(t.startSec)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Live Lyric Teleprompter */}
            <section className="bg-[#0f131c] border border-slate-800 rounded-xl p-6 text-center space-y-2">
              <div className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
                {currentTeleprompterSection?.role || 'Lyric Teleprompter'}
                {currentTeleprompterSection?.includeChorusStack ? ' · Chorus Stack Active' : ''}
              </div>
              <pre className="whitespace-pre-wrap font-sans text-lg sm:text-xl font-semibold text-white leading-relaxed max-w-2xl mx-auto">
                {currentTeleprompterSection?.lyrics || ''}
              </pre>
            </section>

            {/* Export Actions */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <button
                type="button"
                onClick={() =>
                  masterWavBlob
                    ? triggerDownload(masterWavBlob, `${safeFileSlug(project.title)}-full-master.wav`)
                    : handleRenderFullSong()
                }
                disabled={isRendering}
                className="flex flex-col items-start gap-1 p-4 bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 rounded-xl transition-colors text-left"
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Download className="w-4 h-4" />
                  Full Song Master (.WAV)
                </div>
                <span className="text-xs text-slate-900/80">
                  {masterWavBlob ? 'Ready · Stereo master with BGM, vocals & chorus' : 'Click to render & bounce stereo WAV'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadBgmOnly}
                disabled={isRendering}
                className="flex flex-col items-start gap-1 p-4 bg-[#0f131c] hover:bg-[#161b28] border border-slate-700 text-white rounded-xl transition-colors text-left"
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  <FileAudio className="w-4 h-4 text-sky-400" />
                  Instrumental BGM (.WAV)
                </div>
                <span className="text-xs text-slate-400">Karaoke / backing track without vocals</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadMidi}
                className="flex flex-col items-start gap-1 p-4 bg-[#0f131c] hover:bg-[#161b28] border border-slate-700 text-white rounded-xl transition-colors text-left"
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Music2 className="w-4 h-4 text-purple-400" />
                  MIDI Arrangement (.MID)
                </div>
                <span className="text-xs text-slate-400">Chords, melody & bass for any DAW</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadLrc}
                className="flex flex-col items-start gap-1 p-4 bg-[#0f131c] hover:bg-[#161b28] border border-slate-700 text-white rounded-xl transition-colors text-left"
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  Synced Lyrics (.LRC)
                </div>
                <span className="text-xs text-slate-400">Time-stamped karaoke subtitle lines</span>
              </button>
            </section>
          </div>
        )}

        {/* TAB 5: SAVED SONGS */}
        {tab === 'saved' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Saved Song Projects</h2>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-300 border border-amber-500/40 hover:bg-amber-500/10 rounded-lg transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5" />
                Save Current Project
              </button>
            </div>

            {drafts.length === 0 ? (
              <div className="bg-[#0f131c] border border-slate-800 rounded-xl p-10 text-center text-sm text-slate-400">
                No saved drafts yet. Click Save Draft in the header to store your song locally.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {drafts.map((d) => (
                  <div
                    key={d.id}
                    className="bg-[#0f131c] border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{d.project.title}</h3>
                      <p className="text-xs text-slate-400 font-mono tabular-nums">
                        {d.project.bpm} BPM · {d.project.key} {d.project.scale} · {d.project.language}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Saved {new Date(d.savedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadDraft(d)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDraft(d.id)}
                        className="p-1.5 text-slate-400 hover:text-red-400 border border-slate-700 rounded-lg"
                        aria-label={`Delete ${d.project.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default UdioStudio;
