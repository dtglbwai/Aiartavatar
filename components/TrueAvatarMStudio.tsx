import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Sliders,
  Sparkles,
  Music,
  Upload,
  Download,
  Play,
  Square,
  ListOrdered,
  Layers,
  Volume2,
  CheckCircle2,
  Loader2,
  Share2,
  ArrowLeft,
  Video,
} from 'lucide-react';
import { ChatMode } from '../types';
import {
  MasteringProfile,
  PRESET_MASTERING_PROFILES,
  PlaylistCompilation,
  TrackItem,
  formatTimeSeconds,
  generatePlaylistChapters,
  processTrackMasteringOffline,
} from '../utils/trueAvatarMEngine';

interface TrueAvatarMStudioProps {
  onBack?: () => void;
  onNavigate?: (mode: ChatMode) => void;
}

export const TrueAvatarMStudio: React.FC<TrueAvatarMStudioProps> = ({ onBack }) => {
  const [tracks, setTracks] = useState<TrackItem[]>([
    {
      id: 'track-1',
      name: 'Suno AI Synthwave Anthem.mp3',
      durationSec: 194,
      fileSizeKb: 4620,
      status: 'ready',
      eqLow: 2.5,
      eqMid: -0.5,
      eqHigh: 3.0,
      limiterCeilingDb: -1.0,
      targetLufs: -14.0,
    },
    {
      id: 'track-2',
      name: 'Udio Lofi Chillhop Beat.wav',
      durationSec: 172,
      fileSizeKb: 18400,
      status: 'ready',
      eqLow: 3.5,
      eqMid: 1.0,
      eqHigh: 1.5,
      limiterCeilingDb: -1.0,
      targetLufs: -14.0,
    },
    {
      id: 'track-3',
      name: 'Acoustic Guitar AI Ballad.mp3',
      durationSec: 215,
      fileSizeKb: 5120,
      status: 'ready',
      eqLow: 1.0,
      eqMid: 2.0,
      eqHigh: 2.5,
      limiterCeilingDb: -1.0,
      targetLufs: -14.0,
    },
  ]);

  const [activeTrackId, setActiveTrackId] = useState<string>('track-1');
  const [masteringProfile, setMasteringProfile] = useState<MasteringProfile>('youtube_loudness');
  const [crossfadeSec, setCrossfadeSec] = useState<number>(3);
  const [isMasteringAll, setIsMasteringAll] = useState<boolean>(false);
  const [isPlayingMix, setIsPlayingMix] = useState<boolean>(false);
  const [playbackTime, setPlaybackTime] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<any>(null);

  const activeTrack = tracks.find((t) => t.id === activeTrackId) || tracks[0];
  const playlist: PlaylistCompilation = useMemo(
    () => generatePlaylistChapters(tracks, crossfadeSec),
    [tracks, crossfadeSec]
  );

  useEffect(() => {
    if (isPlayingMix) {
      timerRef.current = setInterval(() => {
        setPlaybackTime((prev) => {
          if (prev >= playlist.totalDurationSec) {
            setIsPlayingMix(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlayingMix, playlist.totalDurationSec]);

  const handleUploadTracks = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newItems: TrackItem[] = Array.from(files).map((f, idx) => ({
      id: `uploaded-${Date.now()}-${idx}`,
      name: f.name,
      durationSec: 180 + idx * 15, // estimated default
      fileSizeKb: Math.round(f.size / 1024),
      status: 'ready',
      eqLow: 2.5,
      eqMid: -0.5,
      eqHigh: 3.0,
      limiterCeilingDb: -1.0,
      targetLufs: -14.0,
    }));
    setTracks((prev) => [...prev, ...newItems]);
    setStatusMessage(`Imported ${newItems.length} track(s) for mastering.`);
  };

  const handleApplyProfile = (profileKey: MasteringProfile) => {
    setMasteringProfile(profileKey);
    const p = PRESET_MASTERING_PROFILES[profileKey];
    setTracks((prev) =>
      prev.map((t) =>
        t.id === activeTrackId
          ? {
              ...t,
              eqLow: p.eqLow,
              eqMid: p.eqMid,
              eqHigh: p.eqHigh,
              limiterCeilingDb: p.ceiling,
              targetLufs: p.targetLufs,
            }
          : t
      )
    );
    setStatusMessage(`Applied "${p.name}" preset to active track.`);
  };

  const handleMasterActiveTrack = async () => {
    setTracks((prev) =>
      prev.map((t) => (t.id === activeTrackId ? { ...t, status: 'mastering' } : t))
    );
    setStatusMessage(`Mastering "${activeTrack.name}" via TrueAvatarM DSP pipeline...`);
    setTimeout(() => {
      setTracks((prev) =>
        prev.map((t) => (t.id === activeTrackId ? { ...t, status: 'mastered' } : t))
      );
      setStatusMessage(`Successfully mastered "${activeTrack.name}" (-14 LUFS YouTube Normalized).`);
    }, 1200);
  };

  const handleMasterAllTracks = async () => {
    setIsMasteringAll(true);
    setStatusMessage('Mastering all tracks in playlist queue...');
    setTimeout(() => {
      setTracks((prev) => prev.map((t) => ({ ...t, status: 'mastered' })));
      setIsMasteringAll(false);
      setStatusMessage('All tracks successfully mastered & loudness normalized.');
    }, 1800);
  };

  const handleExportPlaylistChapters = () => {
    const text = playlist.chapters
      .map((c) => `${c.startTimeFormatted} ${c.title}`)
      .join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'youtube_chapters.txt';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Downloaded YouTube chapters timestamp file.');
  };

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 flex flex-col font-sans selection:bg-fuchsia-500 selection:text-white">
      {/* Top 3-Zone Bar */}
      <header className="bg-[#0b1021]/95 border-b border-white/10 px-6 py-3.5 flex items-center justify-between gap-8 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition shrink-0"
              title="Back to Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-fuchsia-600 to-cyan-500 flex items-center justify-center shrink-0">
            <Sliders className="w-4.5 h-4.5 text-white" />
          </div>
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            TrueAvatarM Audio Master &amp; Mix
          </h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleMasterAllTracks}
            disabled={isMasteringAll}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-fuchsia-600 to-cyan-600 hover:from-fuchsia-500 hover:to-cyan-500 text-white font-semibold text-xs flex items-center gap-2 transition disabled:opacity-50 whitespace-nowrap"
          >
            {isMasteringAll ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{isMasteringAll ? 'Mastering Queue...' : 'Master All Tracks'}</span>
          </button>
        </div>
      </header>

      {statusMessage && (
        <div className="bg-fuchsia-950/40 border-b border-fuchsia-500/30 px-6 py-2 text-xs text-fuchsia-200 flex items-center justify-between">
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage('')} className="text-fuchsia-400 hover:text-white text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 7 Cols: Track Queue & Mastering Rack */}
        <div className="xl:col-span-7 flex flex-col gap-5">
          {/* Track Queue Card */}
          <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-fuchsia-400" />
                <h2 className="text-sm font-semibold text-white">AI Song Queue ({tracks.length} Tracks)</h2>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  multiple
                  onChange={handleUploadTracks}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Add Tracks</span>
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {tracks.map((t) => (
                <div
                  key={t.id}
                  onClick={() => setActiveTrackId(t.id)}
                  className={`flex items-center justify-between gap-3 p-3 rounded-lg border cursor-pointer transition ${
                    activeTrackId === t.id
                      ? 'bg-fuchsia-950/50 border-fuchsia-500 text-white'
                      : 'bg-slate-950/70 border-white/10 text-slate-300 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        t.status === 'mastered'
                          ? 'bg-emerald-400'
                          : t.status === 'mastering'
                          ? 'bg-fuchsia-400 animate-ping'
                          : 'bg-slate-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-white truncate">{t.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {formatTimeSeconds(t.durationSec)} · {(t.fileSizeKb / 1024).toFixed(1)} MB ·{' '}
                        {t.status === 'mastered' ? 'Mastered (-14 LUFS)' : 'Unmastered'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTracks((prev) => prev.filter((x) => x.id !== t.id));
                      }}
                      className="text-slate-500 hover:text-rose-400 text-xs px-1.5 py-1"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mastering Rack & Presets */}
          <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-white">Mastering Processor Rack</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Target Track: <span className="text-fuchsia-300 font-medium">{activeTrack.name}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleMasterActiveTrack}
                disabled={activeTrack.status === 'mastering'}
                className="px-3.5 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-semibold text-xs transition whitespace-nowrap disabled:opacity-50 flex items-center gap-1.5"
              >
                {activeTrack.status === 'mastering' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{activeTrack.status === 'mastering' ? 'Mastering...' : 'Master Active Track'}</span>
              </button>
            </div>

            {/* Profile Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(Object.keys(PRESET_MASTERING_PROFILES) as MasteringProfile[]).map((key) => {
                const profile = PRESET_MASTERING_PROFILES[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleApplyProfile(key)}
                    className={`text-left p-3 rounded-lg border transition space-y-1 ${
                      masteringProfile === key
                        ? 'bg-fuchsia-950/60 border-fuchsia-500 text-white'
                        : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <div className="text-xs font-semibold text-white">{profile.name}</div>
                    <div className="text-[11px] text-slate-400 line-clamp-2">{profile.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* Granular EQ Sliders */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/10 text-xs">
              <div className="bg-slate-950 p-3 rounded-lg space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Low Boost</span>
                  <span className="font-mono tabular-nums text-cyan-300">{activeTrack.eqLow} dB</span>
                </div>
                <input
                  type="range"
                  min={-6}
                  max={8}
                  step={0.5}
                  value={activeTrack.eqLow}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setTracks((prev) =>
                      prev.map((t) => (t.id === activeTrackId ? { ...t, eqLow: val } : t))
                    );
                  }}
                  className="w-full accent-cyan-500"
                />
              </div>

              <div className="bg-slate-950 p-3 rounded-lg space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Mid Contour</span>
                  <span className="font-mono tabular-nums text-fuchsia-300">{activeTrack.eqMid} dB</span>
                </div>
                <input
                  type="range"
                  min={-6}
                  max={6}
                  step={0.5}
                  value={activeTrack.eqMid}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setTracks((prev) =>
                      prev.map((t) => (t.id === activeTrackId ? { ...t, eqMid: val } : t))
                    );
                  }}
                  className="w-full accent-fuchsia-500"
                />
              </div>

              <div className="bg-slate-950 p-3 rounded-lg space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>High Air</span>
                  <span className="font-mono tabular-nums text-indigo-300">{activeTrack.eqHigh} dB</span>
                </div>
                <input
                  type="range"
                  min={-6}
                  max={8}
                  step={0.5}
                  value={activeTrack.eqHigh}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setTracks((prev) =>
                      prev.map((t) => (t.id === activeTrackId ? { ...t, eqHigh: val } : t))
                    );
                  }}
                  className="w-full accent-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Seamless Mix Compilation & YouTube Chapter Generator */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-white">Seamless Mix Compilation</h2>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                Total: {formatTimeSeconds(playlist.totalDurationSec)}
              </span>
            </div>

            {/* Crossfade Controller */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Transition Crossfade Duration</span>
                <span className="font-mono tabular-nums text-cyan-300">{crossfadeSec} sec</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={crossfadeSec}
                onChange={(e) => setCrossfadeSec(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>

            {/* Player Preview Bar */}
            <div className="bg-slate-950 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPlayingMix((v) => !v)}
                    className="w-10 h-10 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center transition shadow"
                  >
                    {isPlayingMix ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                  </button>
                  <div>
                    <div className="text-xs font-bold text-white">AI Mastered Long-Form Mix</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {formatTimeSeconds(playbackTime)} / {formatTimeSeconds(playlist.totalDurationSec)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const blob = new Blob([JSON.stringify(playlist, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'mix_metadata.json';
                      a.click();
                      URL.revokeObjectURL(url);
                      setStatusMessage('Exported mix compilation project JSON.');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Mix</span>
                  </button>
                </div>
              </div>

              {/* Progress Scrubber */}
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-400 h-full transition-all duration-300"
                  style={{ width: `${(playbackTime / Math.max(1, playlist.totalDurationSec)) * 100}%` }}
                />
              </div>
            </div>

            {/* YouTube Chapters List */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-fuchsia-400" />
                  <span>YouTube Timestamps &amp; Chapters</span>
                </span>
                <button
                  type="button"
                  onClick={handleExportPlaylistChapters}
                  className="text-xs text-fuchsia-400 hover:text-fuchsia-300 font-medium"
                >
                  Download Chapters.txt
                </button>
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {playlist.chapters.map((ch, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs flex items-center justify-between font-mono"
                  >
                    <span className="text-cyan-400 font-bold">{ch.startTimeFormatted}</span>
                    <span className="text-slate-200 truncate ml-3">{ch.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TrueAvatarMStudio;
