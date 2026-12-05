import React, { useState, useEffect, useRef } from 'react';
import { ChatMode } from '../types';

interface CreatorTvStudioProps {
  onBack?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToCampaignAuto?: () => void;
}

export type ActiveTab =
  | 'live_broadcast'
  | 'vod_episodes'
  | 'ai_dubbing'
  | 'music_stage'
  | 'shorts_clipper'
  | 'community_fanclub'
  | 'creator_mediakit';

export interface VodEpisode {
  id: string;
  title: string;
  category: 'Travel Vlog' | 'Music Performance' | 'Cultural Discovery' | 'Live Q&A' | 'Street Food Review';
  duration: string;
  location: string;
  countryFlag: string;
  views: string;
  likes: string;
  thumbnailGradient: string;
  description: string;
  chapters: { time: string; title: string }[];
  tags: string[];
  dubbedLanguages: string[];
}

export interface LiveChatMessage {
  id: string;
  user: string;
  avatar: string;
  message: string;
  time: string;
  badge?: 'VIP Member' | 'SuperChat' | 'Moderator' | 'First Time';
  superChatAmount?: number;
}

export interface SongTrack {
  id: string;
  title: string;
  genre: string;
  duration: string;
  key: string;
  bpm: number;
  lyrics: { timeSec: number; line: string; translation?: string }[];
  stems: {
    vocals: number;
    guitar: number;
    drums: number;
    bass: number;
    reverb: number;
  };
}

const DEFAULT_EPISODES: VodEpisode[] = [
  {
    id: 'ep-1',
    title: 'Exploring Bengaluru Night Street Food & Learning Local Kannada Phrases',
    category: 'Cultural Discovery',
    duration: '24:18',
    location: 'Bengaluru, Karnataka',
    countryFlag: '🇮🇳',
    views: '482K',
    likes: '46.2K',
    thumbnailGradient: 'from-amber-600 via-orange-700 to-indigo-950',
    description: 'Immersing in the electric night markets of VV Puram, trying freshly made crispy dosas and interacting with local street vendors in their native dialect.',
    chapters: [
      { time: '00:00', title: 'Arrival at Food Street' },
      { time: '05:12', title: 'First Bite of Benne Dosa' },
      { time: '11:45', title: 'Conversations with Market Vendors' },
      { time: '18:20', title: 'Filter Coffee Masterclass' },
      { time: '22:10', title: 'Community Live Q&A' },
    ],
    tags: ['Street Food', 'Cultural Exchange', 'Travel Vlog', 'South Asia'],
    dubbedLanguages: ['English (Original)', 'Hindi', 'German', 'Kannada', 'Spanish'],
  },
  {
    id: 'ep-2',
    title: 'Acoustic Sunset Session: Indie Folk Live Jam & Multilingual Covers',
    category: 'Music Performance',
    duration: '18:40',
    location: 'Cape Town Sunset Beach',
    countryFlag: '🇿🇦',
    views: '320K',
    likes: '39.8K',
    thumbnailGradient: 'from-pink-600 via-purple-800 to-slate-950',
    description: 'Raw acoustic guitar performance blending English folk harmonies with traditional African percussion and Hindi Cinema melody riffs.',
    chapters: [
      { time: '00:00', title: 'Sunset Intro & Tuning' },
      { time: '03:15', title: 'Track 1: Ocean Whispers (Original)' },
      { time: '08:40', title: 'Track 2: Kesariya / Golden Hour Fusion' },
      { time: '14:20', title: 'Fan Song Requests & Improvisation' },
    ],
    tags: ['Live Music', 'Acoustic Cover', 'Sunset Session', 'Vocal Stems'],
    dubbedLanguages: ['English', 'German', 'Hindi'],
  },
  {
    id: 'ep-3',
    title: 'Crossing the Alps by Train: Berlin to Munich Scenic Journey Vlog',
    category: 'Travel Vlog',
    duration: '31:05',
    location: 'Bavarian Alps, Germany',
    countryFlag: '🇩🇪',
    views: '215K',
    likes: '24.1K',
    thumbnailGradient: 'from-blue-600 via-teal-800 to-gray-950',
    description: 'Breathtaking panoramic train journey through misty alpine valleys, German castle history, and tips for solo budget travel across Europe.',
    chapters: [
      { time: '00:00', title: 'Boarding the ICE Express' },
      { time: '08:30', title: 'Mountain Pass Panorama' },
      { time: '16:00', title: 'Sampling Local Bavarian Pretzels' },
      { time: '25:40', title: 'Arrival at Historic Alpine Village' },
    ],
    tags: ['Europe Travel', 'Alps', 'Train Journey', 'Scenic 4K'],
    dubbedLanguages: ['German', 'English', 'Hindi', 'French', 'Japanese'],
  },
  {
    id: 'ep-4',
    title: 'Live Cultural Q&A: Answering Your Most Asked Travel & Music Questions',
    category: 'Live Q&A',
    duration: '45:12',
    location: 'Studio Loft',
    countryFlag: '🌍',
    views: '180K',
    likes: '19.4K',
    thumbnailGradient: 'from-emerald-600 via-indigo-900 to-black',
    description: 'Unfiltered live stream answering community questions about travel safety, learning languages, music production gear, and upcoming tour dates.',
    chapters: [
      { time: '00:00', title: 'Stream Kickoff & Warmup' },
      { time: '10:00', title: 'How I Learn New Languages Quickly' },
      { time: '22:30', title: 'Live SuperChat Shoutouts' },
      { time: '38:00', title: 'Preview of Next Travel Destination' },
    ],
    tags: ['Live Stream', 'Community', 'AMA', 'Language Learning'],
    dubbedLanguages: ['English', 'Hindi', 'German', 'Spanish'],
  },
];

const INITIAL_LIVE_CHAT: LiveChatMessage[] = [
  { id: 'c1', user: 'Aarav_Music', avatar: '🎵', message: 'The acoustic cover gave me literal chills! Loving the vibe!', time: '10:14 PM', badge: 'VIP Member' },
  { id: 'c2', user: 'Sophie_Berlin', avatar: '✈️', message: 'Greetings from Berlin! Can you sing the chorus in German next?', time: '10:15 PM', badge: 'Moderator' },
  { id: 'c3', user: 'RahulK_Dev', avatar: '🚀', message: 'Donated $50! Please try the street food in Old Delhi on your next tour!', time: '10:16 PM', badge: 'SuperChat', superChatAmount: 50 },
  { id: 'c4', user: 'MayaTravels', avatar: '🌸', message: 'Your pronunciation in Hindi is getting so natural! Keep it up!', time: '10:16 PM' },
  { id: 'c5', user: 'Carlos_R', avatar: '🎸', message: 'What guitar tuning are you using for this intro riff?', time: '10:17 PM' },
  { id: 'c6', user: 'Priya_S', avatar: '⭐', message: 'Donated $20! Big fan of your travel vlogs from South India!', time: '10:18 PM', badge: 'SuperChat', superChatAmount: 20 },
];

const SAMPLE_SONG: SongTrack = {
  id: 'song-1',
  title: 'Golden Horizon (Multilingual Acoustic Fusion)',
  genre: 'Indie Folk / World Melody',
  duration: '03:42',
  key: 'D Major',
  bpm: 104,
  lyrics: [
    { timeSec: 0, line: 'Watching the daylight fade into the sea', translation: 'समुद्र में ढलती रोशनी को देखते हुए' },
    { timeSec: 6, line: 'Every distant shore is calling out to me', translation: 'हर दूर का किनारा मुझे पुकार रहा है' },
    { timeSec: 13, line: 'Tausend Meilen weit, aber nah im Herzen', translation: 'हजारों मील दूर, फिर भी दिल के करीब' },
    { timeSec: 20, line: 'Chalo chalein naye raaston par hum safar', translation: 'चलो चलें नए रास्तों पर हमसफ़र' },
    { timeSec: 28, line: 'Where the music and the sunset meet as one', translation: 'जहाँ संगीत और सूर्यास्त एक हो जाते हैं' },
  ],
  stems: {
    vocals: 85,
    guitar: 90,
    drums: 65,
    bass: 70,
    reverb: 40,
  },
};

export const CreatorTvStudio: React.FC<CreatorTvStudioProps> = ({
  onBack,
  onNavigateToRemotion,
  onNavigateToCampaignAuto,
}) => {
  // Navigation
  const [activeTab, setActiveTab] = useState<ActiveTab>('live_broadcast');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Live Broadcast State
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);
  const [activeCameraAngle, setActiveCameraAngle] = useState<'main' | 'travel_cam' | 'stage_mic' | 'split_screen'>('main');
  const [liveViewers, setLiveViewers] = useState(14820);
  const [liveLikes, setLiveLikes] = useState(9840);
  const [chatMessages, setChatMessages] = useState<LiveChatMessage[]>(INITIAL_LIVE_CHAT);
  const [chatInput, setChatInput] = useState('');
  const [activePoll, setActivePoll] = useState({
    question: 'Which country should be the next full vlog series?',
    options: [
      { text: '🇮🇳 India (Rajasthan & Kerala)', votes: 6420, percent: 54 },
      { text: '🇯🇵 Japan (Kyoto & Hokkaido)', votes: 3120, percent: 26 },
      { text: '🇿🇦 South Africa (Garden Route)', votes: 2340, percent: 20 },
    ],
    totalVotes: 11880,
    userVoted: false,
  });

  // Soundboard Trigger
  const [activeSfx, setActiveSfx] = useState<string | null>(null);

  // VOD Catalog State
  const [selectedEpisode, setSelectedEpisode] = useState<VodEpisode>(DEFAULT_EPISODES[0]);
  const [isPlayingVod, setIsPlayingVod] = useState(false);
  const [vodProgress, setVodProgress] = useState(25);
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Multilingual Dubbing State
  const [sourceLanguage, setSourceLanguage] = useState('English');
  const [targetLanguages, setTargetLanguages] = useState<string[]>(['Hindi', 'German', 'Spanish']);
  const [isDubbingProcessing, setIsDubbingProcessing] = useState(false);
  const [dubbingProgress, setDubbingProgress] = useState(0);
  const [activeDubbedPreview, setActiveDubbedPreview] = useState('Hindi');
  const [subtitleStyle, setSubtitleStyle] = useState<'hormozi' | 'cinematic' | 'karaoke' | 'minimal'>('karaoke');

  // Music & Stem Mixer State
  const [songTrack, setSongTrack] = useState<SongTrack>(SAMPLE_SONG);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [musicProgressSec, setMusicProgressSec] = useState(0);
  const [isPitchCorrectionOn, setIsPitchCorrectionOn] = useState(true);
  const musicIntervalRef = useRef<any>(null);

  // Auto-Shorts Clipper State
  const [isClippingActive, setIsClippingActive] = useState(false);
  const [clippedShorts, setClippedShorts] = useState<
    { id: string; title: string; duration: string; viralScore: number; hookText: string }[]
  >([
    { id: 's1', title: 'Reacting to Spicy Street Dosa (Viral Moment)', duration: '0:34', viralScore: 98, hookText: 'I did not expect this spice level at all!' },
    { id: 's2', title: 'Singing in Hindi for the First Time (Crowd Reaction)', duration: '0:45', viralScore: 96, hookText: 'The local market crowd started singing along!' },
    { id: 's3', title: 'Sunset Acoustic Riff on Cape Town Beach', duration: '0:28', viralScore: 92, hookText: 'When the ocean waves match your guitar tempo.' },
  ]);

  // Live Chat simulation ticker
  useEffect(() => {
    if (!isLiveStreaming) return;
    const interval = setInterval(() => {
      const randomNames = ['Aarav_Delhi', 'Emma_Cologne', 'Liam_Cape', 'Kenji_Tokyo', 'Pooja_Blr', 'Lucas_Madrid'];
      const randomMessages = [
        'Awesome energy today! 🙌',
        'Loving the live travel storytelling!',
        'The audio mix is sounding super crisp!',
        'Can you play the acoustic chorus once more? 🎸',
        'Watching from Frankfurt with my friends!',
        'Super excited for the upcoming video release! 🚀',
      ];
      const randomEmojis = ['❤️', '🔥', '👏', '✨', '🌍', '🎸'];

      const newMsg: LiveChatMessage = {
        id: 'msg-' + Date.now(),
        user: randomNames[Math.floor(Math.random() * randomNames.length)],
        avatar: randomEmojis[Math.floor(Math.random() * randomEmojis.length)],
        message: randomMessages[Math.floor(Math.random() * randomMessages.length)],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setChatMessages((prev) => [...prev.slice(-30), newMsg]);
      setLiveLikes((prev) => prev + Math.floor(Math.random() * 5) + 1);
    }, 4000);

    return () => clearInterval(interval);
  }, [isLiveStreaming]);

  // Music progress timer
  useEffect(() => {
    if (isPlayingMusic) {
      musicIntervalRef.current = setInterval(() => {
        setMusicProgressSec((prev) => (prev >= 35 ? 0 : prev + 1));
      }, 1000);
    } else {
      if (musicIntervalRef.current) clearInterval(musicIntervalRef.current);
    }
    return () => {
      if (musicIntervalRef.current) clearInterval(musicIntervalRef.current);
    };
  }, [isPlayingMusic]);

  // Handle Send Chat
  const handleSendChat = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: LiveChatMessage = {
      id: 'my-msg-' + Date.now(),
      user: 'You (Creator Host)',
      avatar: '👑',
      message: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      badge: 'Moderator',
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
  };

  // Trigger Soundboard Effect
  const handleTriggerSfx = (name: string) => {
    setActiveSfx(name);
    setTimeout(() => setActiveSfx(null), 1500);
  };

  // Run AI Dubbing Engine
  const handleStartDubbing = async () => {
    setIsDubbingProcessing(true);
    setDubbingProgress(15);
    await new Promise((r) => setTimeout(r, 800));
    setDubbingProgress(45);
    await new Promise((r) => setTimeout(r, 900));
    setDubbingProgress(80);
    await new Promise((r) => setTimeout(r, 700));
    setDubbingProgress(100);
    setIsDubbingProcessing(false);
  };

  // Run Auto-Clipper
  const handleGenerateShortsClips = async () => {
    setIsClippingActive(true);
    await new Promise((r) => setTimeout(r, 1600));
    const newShort = {
      id: 's-' + Date.now(),
      title: `Highlight Clip #${clippedShorts.length + 1}: Live Interaction Peak`,
      duration: '0:32',
      viralScore: 95,
      hookText: 'You will not believe what happened next on live stream!',
    };
    setClippedShorts((prev) => [newShort, ...prev]);
    setIsClippingActive(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#06080e] text-gray-100 overflow-hidden font-sans selection:bg-rose-500 selection:text-white">
      {/* ============================================================ */}
      {/* TOP HEADER / BROADCAST STATUS BAR */}
      {/* ============================================================ */}
      <header className="border-b border-gray-800/80 bg-[#090c15] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Studio Hub"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-rose-500 via-pink-600 to-indigo-600 text-white shadow-lg shadow-rose-500/25">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-rose-400">
                  TRUEARTAVATAR CREATORTV & VLOGGING STUDIO
                </span>
                <span className="flex items-center gap-1 px-2 py-0.2 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-bold animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  LIVE BROADCAST ON AIR
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Interactive Live Stream, Multilingual Dubbing & Acoustic Stage</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Live Stream Telemetry & Quick Suite Links */}
        <div className="flex items-center gap-3">
          <div className="bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-1.5 flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 text-rose-400 font-mono font-bold">
              <span>👥</span>
              <span>{liveViewers.toLocaleString()} Watching</span>
            </div>
            <div className="w-px h-5 bg-gray-800" />
            <div className="flex items-center gap-1.5 text-pink-400 font-mono font-bold">
              <span>❤️</span>
              <span>{liveLikes.toLocaleString()} Likes</span>
            </div>
            <div className="w-px h-5 bg-gray-800" />
            <div className="flex items-center gap-1.5 text-amber-400 font-mono font-bold">
              <span>⚡</span>
              <span>4K 60fps HDR</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            {onNavigateToRemotion && (
              <button
                onClick={onNavigateToRemotion}
                className="px-2.5 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-500/60 text-xs font-semibold text-gray-300 hover:text-indigo-300 transition flex items-center gap-1.5"
              >
                <span>🎬</span> TrueArtAvatar CodeVid
              </button>
            )}
            {onNavigateToCampaignAuto && (
              <button
                onClick={onNavigateToCampaignAuto}
                className="px-2.5 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-rose-500/60 text-xs font-semibold text-gray-300 hover:text-rose-300 transition flex items-center gap-1.5"
              >
                <span>⚡</span> Campaign Auto-Pilot
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* MAIN STUDIO NAVIGATION TABS */}
      {/* ============================================================ */}
      <nav className="bg-[#090b14] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'live_broadcast', label: '🔴 Live Broadcast & Control Room', badge: 'On Air' },
            { id: 'vod_episodes', label: `📺 Episodic VOD Catalog (${DEFAULT_EPISODES.length})` },
            { id: 'ai_dubbing', label: '🌍 Multilingual AI Dubbing', badge: '10+ Langs' },
            { id: 'music_stage', label: '🎵 Music Stage & Stems Mixer' },
            { id: 'shorts_clipper', label: '✂️ Auto-Shorts & Reels Factory' },
            { id: 'community_fanclub', label: '⭐ Fan Club & SuperChats' },
            { id: 'creator_mediakit', label: '📊 Media Kit & Brand Deals' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md shadow-rose-500/25'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-extrabold uppercase">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-gray-400 hidden sm:block">
          Broadcast Stream: <span className="text-emerald-400">RTMP + HLS Ultra-Low Latency (48ms)</span>
        </div>
      </nav>

      {/* ============================================================ */}
      {/* MAIN STUDIO WORKSPACE BODY */}
      {/* ============================================================ */}
      <main className="flex-1 overflow-y-auto p-6">
        {statusMessage && (
          <div className="max-w-7xl mx-auto mb-4 flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs font-mono">
            <span>{statusMessage}</span>
            <button onClick={() => setStatusMessage(null)} className="text-emerald-300 hover:text-white font-bold">Dismiss</button>
          </div>
        )}
        {/* ============================================================ */}
        {/* TAB 1: LIVE BROADCAST & CONTROL ROOM */}
        {/* ============================================================ */}
        {activeTab === 'live_broadcast' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: 16:9 4K Live Broadcast Monitor */}
              <div className="lg:col-span-8 space-y-4">
                {/* 16:9 Video Canvas */}
                <div className="relative aspect-video w-full bg-black rounded-3xl border-2 border-gray-800 shadow-2xl overflow-hidden flex flex-col justify-between p-4 select-none">
                  {/* Dynamic Camera Background View */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-tr ${
                      activeCameraAngle === 'main'
                        ? 'from-rose-950 via-purple-950 to-black'
                        : activeCameraAngle === 'travel_cam'
                        ? 'from-amber-950 via-orange-950 to-black'
                        : activeCameraAngle === 'stage_mic'
                        ? 'from-blue-950 via-indigo-950 to-black'
                        : 'from-emerald-950 via-slate-900 to-black'
                    } opacity-90`}
                  />

                  {/* Grid Lines Overlay */}
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff10_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

                  {/* Top Live Video HUD */}
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white font-mono text-[10px] font-black uppercase flex items-center gap-1.5 shadow-lg shadow-rose-600/50">
                        <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                        LIVE 4K
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-gray-300">
                        Cam: {activeCameraAngle.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-amber-300">
                        📍 Bengaluru Night Market & Studio Jam
                      </span>
                    </div>
                  </div>

                  {/* SFX Pop Alert */}
                  {activeSfx && (
                    <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                      <div className="px-6 py-3 rounded-2xl bg-rose-600/90 text-white font-black text-xl uppercase tracking-widest shadow-2xl animate-bounce border-2 border-white/40">
                        🔊 {activeSfx}
                      </div>
                    </div>
                  )}

                  {/* Live Stream Center Visualizer / Host Stage */}
                  <div className="relative z-10 text-center space-y-2 my-auto">
                    <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-black/75 border border-rose-500/40 backdrop-blur-md shadow-2xl">
                      <span className="text-2xl animate-pulse">🎙️</span>
                      <div className="text-left">
                        <div className="text-xs font-bold text-white">Live Acoustic & Cultural Jam</div>
                        <div className="text-[10px] font-mono text-rose-300">
                          Now Performing: "Golden Horizon" (Multilingual Live Cover)
                        </div>
                      </div>
                    </div>

                    {/* Interactive Subtitle Strip */}
                    <div className="max-w-md mx-auto px-4 py-1.5 rounded-xl bg-black/80 border border-yellow-500/30 text-yellow-300 font-bold text-xs">
                      "Chalo chalein naye raaston par hum safar... 🎶"
                    </div>
                  </div>

                  {/* Bottom Stream Controls Bar */}
                  <div className="relative z-10 bg-black/70 backdrop-blur-md rounded-2xl p-2.5 border border-white/10 flex flex-wrap items-center justify-between gap-2">
                    {/* Camera Angle Switcher */}
                    <div className="flex items-center gap-1.5">
                      {[
                        { id: 'main', label: 'Cam 1 (Main Studio)' },
                        { id: 'travel_cam', label: 'Cam 2 (Travel POV)' },
                        { id: 'stage_mic', label: 'Cam 3 (Stage Mic)' },
                        { id: 'split_screen', label: 'Split (Co-Host)' },
                      ].map((cam) => (
                        <button
                          key={cam.id}
                          onClick={() => setActiveCameraAngle(cam.id as any)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                            activeCameraAngle === cam.id
                              ? 'bg-rose-600 text-white'
                              : 'bg-gray-900 text-gray-400 hover:text-white'
                          }`}
                        >
                          {cam.label}
                        </button>
                      ))}
                    </div>

                    {/* Broadcast Toggle */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsLiveStreaming(!isLiveStreaming)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                          isLiveStreaming
                            ? 'bg-rose-600 hover:bg-rose-500 text-white'
                            : 'bg-gray-800 text-gray-300'
                        }`}
                      >
                        <span>{isLiveStreaming ? '⏹ Stop Stream' : '▶ Start Stream'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Soundboard & Quick Audience Interaction Triggers */}
                <div className="bg-[#0b0e18] rounded-2xl border border-gray-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span>🎛️ Live Stream Soundboard & Triggers</span>
                    </h3>
                    <span className="text-[10px] text-gray-500 font-mono">Instant Audio Drops to Stream</span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {[
                      { name: 'Airhorn 📢', effect: 'AIRHORN BLAST' },
                      { name: 'Applause 👏', effect: 'MASSIVE APPLAUSE' },
                      { name: 'Cheering 🎉', effect: 'CROWD CHEER' },
                      { name: 'Acoustic Guitar 🎸', effect: 'GUITAR STRUM' },
                      { name: 'Rimshot 🥁', effect: 'BA-DUM TSS' },
                      { name: 'Laugh Track 😂', effect: 'CROWD LAUGH' },
                    ].map((sfx, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleTriggerSfx(sfx.effect)}
                        className="p-2.5 rounded-xl bg-gray-950 border border-gray-800 hover:border-rose-500/50 hover:bg-rose-950/30 text-xs font-bold text-gray-200 transition text-center active:scale-95"
                      >
                        {sfx.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Interactive Audience Poll */}
                <div className="bg-[#0b0e18] rounded-2xl border border-gray-800 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider">
                        📊 Active Audience Poll
                      </span>
                      <h4 className="text-xs font-bold text-white mt-0.5">{activePoll.question}</h4>
                    </div>
                    <span className="text-[11px] font-mono text-gray-400">
                      {activePoll.totalVotes.toLocaleString()} Votes
                    </span>
                  </div>

                  <div className="space-y-2">
                    {activePoll.options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          if (!activePoll.userVoted) {
                            setActivePoll({
                              ...activePoll,
                              userVoted: true,
                              totalVotes: activePoll.totalVotes + 1,
                              options: activePoll.options.map((o, idx) =>
                                idx === i
                                  ? { ...o, votes: o.votes + 1, percent: Math.round(((o.votes + 1) / (activePoll.totalVotes + 1)) * 100) }
                                  : o
                              ),
                            });
                          }
                        }}
                        disabled={activePoll.userVoted}
                        className="w-full text-left p-2.5 rounded-xl bg-gray-950 border border-gray-800 hover:border-gray-700 transition relative overflow-hidden group"
                      >
                        <div
                          className="absolute inset-0 bg-rose-600/15 transition-all duration-300"
                          style={{ width: `${opt.percent}%` }}
                        />
                        <div className="relative z-10 flex items-center justify-between text-xs">
                          <span className="font-bold text-gray-200">{opt.text}</span>
                          <span className="font-mono font-bold text-rose-400">{opt.percent}%</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Live Chat & SuperChats Box */}
              <div className="lg:col-span-4 flex flex-col h-[650px] bg-[#0b0e18] rounded-3xl border border-gray-800 overflow-hidden shadow-2xl">
                {/* Chat Header */}
                <div className="p-3.5 border-b border-gray-800 bg-gray-950/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-xs font-bold text-white">Live Stream Chat</span>
                  </div>
                  <span className="text-[10px] font-mono text-gray-400">Slow Mode: 3s</span>
                </div>

                {/* SuperChat Pinned Banner */}
                <div className="p-2.5 bg-gradient-to-r from-amber-900/60 via-amber-800/40 to-yellow-900/60 border-b border-amber-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-lg">⭐</span>
                    <div>
                      <div className="font-bold text-amber-200">Top SuperChat ($50)</div>
                      <div className="text-[10px] text-gray-300">RahulK_Dev: "Old Delhi street food tour!"</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                    PINNED
                  </span>
                </div>

                {/* Scrollable Message Feed */}
                <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-2 rounded-xl text-xs flex flex-col gap-0.5 ${
                        msg.superChatAmount
                          ? 'bg-amber-950/40 border border-amber-500/40'
                          : msg.badge === 'Moderator'
                          ? 'bg-rose-950/40 border border-rose-500/30'
                          : 'bg-gray-950 border border-gray-850'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span>{msg.avatar}</span>
                          <span className="font-bold text-gray-200">{msg.user}</span>
                          {msg.badge && (
                            <span
                              className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                msg.badge === 'SuperChat'
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                  : msg.badge === 'Moderator'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                  : 'bg-indigo-500/20 text-indigo-300'
                              }`}
                            >
                              {msg.superChatAmount ? `$${msg.superChatAmount} SuperChat` : msg.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500 font-mono">{msg.time}</span>
                      </div>
                      <p className="text-gray-300 leading-snug pl-5">{msg.message}</p>
                    </div>
                  ))}
                </div>

                {/* Chat Input Bar */}
                <form onSubmit={handleSendChat} className="p-3 border-t border-gray-800 bg-gray-950 flex items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Send a message to live stream..."
                    className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-500"
                  />
                  <button
                    type="submit"
                    className="p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition shadow-md"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: EPISODIC VOD CATALOG & INTERACTIVE MAP */}
        {/* ============================================================ */}
        {activeTab === 'vod_episodes' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header & Category Filters */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>Episodic VOD Channel Catalog</span>
                  <span className="text-xs font-mono font-normal text-rose-400">
                    (4K HDR Travel Vlogs, Music Sessions & Culture)
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  Interactive multi-episode player with chapter bookmarks, location geotags, and multilingual dubs.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search episodes, countries, songs..."
                  className="bg-gray-950 border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {/* Selected Episode Featured Player Box */}
            <div className="bg-[#0b0e18] rounded-3xl border border-gray-800 p-6 shadow-2xl space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Simulated VOD Player Preview */}
                <div className="lg:col-span-7 aspect-video w-full bg-black rounded-2xl border border-gray-800 relative overflow-hidden flex flex-col justify-between p-4 shadow-xl">
                  <div className={`absolute inset-0 bg-gradient-to-br ${selectedEpisode.thumbnailGradient} opacity-85`} />
                  <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

                  {/* Top HUD */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-bold font-mono text-amber-300">
                      {selectedEpisode.countryFlag} {selectedEpisode.location}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-rose-600 text-white font-mono text-[10px] font-bold">
                      {selectedEpisode.duration}
                    </span>
                  </div>

                  {/* Center Big Play Button */}
                  <div className="relative z-10 text-center my-auto">
                    <button
                      onClick={() => setIsPlayingVod(!isPlayingVod)}
                      className="w-14 h-14 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white flex items-center justify-center text-xl shadow-2xl transition transform hover:scale-110 mx-auto"
                    >
                      {isPlayingVod ? '⏸' : '▶'}
                    </button>
                  </div>

                  {/* Bottom Progress Bar & Dubbed Languages */}
                  <div className="relative z-10 space-y-1.5">
                    <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500 rounded-full" style={{ width: `${vodProgress}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-gray-300 font-mono">
                      <span>Available Dubs: {selectedEpisode.dubbedLanguages.join(', ')}</span>
                      <span>4K Ultra HD</span>
                    </div>
                  </div>
                </div>

                {/* Right: Metadata & Chapters */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold uppercase">
                      {selectedEpisode.category}
                    </span>
                    <span className="text-xs text-gray-400 font-mono">
                      👁️ {selectedEpisode.views} views • 👍 {selectedEpisode.likes} likes
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white leading-tight">{selectedEpisode.title}</h3>
                  <p className="text-xs text-gray-300 leading-relaxed">{selectedEpisode.description}</p>

                  {/* Chapters List */}
                  <div className="space-y-1.5 pt-2">
                    <div className="text-[10px] font-mono uppercase font-bold text-gray-400">Episode Chapters</div>
                    <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                      {selectedEpisode.chapters.map((ch, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between p-1.5 rounded-lg bg-gray-950 border border-gray-850 text-xs hover:border-rose-500/40 transition cursor-pointer"
                        >
                          <span className="text-gray-200">{ch.title}</span>
                          <span className="text-rose-400 font-mono font-bold text-[10px]">{ch.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Catalog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {DEFAULT_EPISODES.map((ep) => (
                <div
                  key={ep.id}
                  onClick={() => setSelectedEpisode(ep)}
                  className={`p-3.5 rounded-2xl bg-[#0b0e18] border transition cursor-pointer flex flex-col justify-between group ${
                    selectedEpisode.id === ep.id
                      ? 'border-rose-500 shadow-lg shadow-rose-500/20'
                      : 'border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className={`aspect-video rounded-xl bg-gradient-to-br ${ep.thumbnailGradient} relative overflow-hidden mb-3 p-2 flex flex-col justify-between`}>
                    <span className="self-start px-2 py-0.5 rounded bg-black/60 text-[10px] font-mono text-white">
                      {ep.countryFlag} {ep.location}
                    </span>
                    <span className="self-end px-2 py-0.5 rounded bg-black/70 text-[10px] font-mono text-rose-300">
                      {ep.duration}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase text-rose-400">{ep.category}</span>
                    <h4 className="text-xs font-bold text-white line-clamp-2 group-hover:text-rose-300 transition">
                      {ep.title}
                    </h4>
                    <div className="text-[10px] text-gray-500 font-mono">
                      {ep.views} views • {ep.likes} likes
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: MULTILINGUAL AI DUBBING & CULTURAL VOICE LAB */}
        {/* ============================================================ */}
        {activeTab === 'ai_dubbing' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-gradient-to-br from-[#0e1220] via-[#0f1426] to-[#090b14] rounded-3xl border border-rose-500/30 p-6 md:p-8 shadow-2xl space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 font-mono text-xs font-bold border border-rose-500/30">
                    🌍 Zero-Loss Cultural Dubbing Engine
                  </span>
                  <span className="text-xs text-gray-400 font-mono">Preserves Original Vocal Timbre & Emotion</span>
                </div>
                <h2 className="text-2xl font-black text-white">
                  Automated Multilingual Voice & Subtitle Translation
                </h2>
                <p className="text-xs text-gray-300 mt-1">
                  Translate travel vlogs, live podcasts, and music performances into 10+ global languages with automated lip-sync preservation and localized idioms.
                </p>
              </div>

              {/* Language Selection Config */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                    Source Audio Language
                  </label>
                  <select
                    value={sourceLanguage}
                    onChange={(e) => setSourceLanguage(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="English">🇬🇧 English (Original Master Track)</option>
                    <option value="German">🇩🇪 German (Native Dialect)</option>
                    <option value="Hindi">🇮🇳 Hindi (Modern Standard)</option>
                    <option value="Spanish">🇪🇸 Spanish (Latin / Castilian)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
                    Target Dubbing Languages (Multi-Select)
                  </label>
                  <div className="flex flex-wrap gap-1.5 p-2 bg-gray-950 border border-gray-800 rounded-xl">
                    {['Hindi', 'German', 'Spanish', 'Japanese', 'French', 'Portuguese', 'Tamil', 'Kannada'].map((lang) => {
                      const isSelected = targetLanguages.includes(lang);
                      return (
                        <button
                          key={lang}
                          onClick={() => {
                            if (isSelected) {
                              setTargetLanguages(targetLanguages.filter((l) => l !== lang));
                            } else {
                              setTargetLanguages([...targetLanguages, lang]);
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                            isSelected
                              ? 'bg-rose-600 text-white shadow-md'
                              : 'bg-gray-900 text-gray-400 hover:text-white'
                          }`}
                        >
                          {lang}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Subtitle Style Config */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                  Animated Subtitle Preset
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'karaoke', label: '🎤 Karaoke Word Glow', desc: 'Real-time highlight as lyrics are sung' },
                    { id: 'hormozi', label: '⚡ Kinetic Yellow Bold', desc: 'High-retention pop-in words' },
                    { id: 'cinematic', label: '🎬 Cinematic Serif', desc: 'Elegant movie-style subtitle bar' },
                    { id: 'minimal', label: '⚪ Minimalist Pill', desc: 'Clean translucent background badges' },
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setSubtitleStyle(preset.id as any)}
                      className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                        subtitleStyle === preset.id
                          ? 'bg-rose-950/40 border-rose-500 text-white'
                          : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <span className="text-xs font-bold text-white">{preset.label}</span>
                      <span className="text-[10px] text-gray-500 mt-1">{preset.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Processing Progress */}
              {isDubbingProcessing && (
                <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 space-y-2 animate-pulse">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-rose-300 font-bold">Synthesizing Neural Vocal Clones & Lip-Sync Alignment...</span>
                    <span className="text-white font-bold">{dubbingProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full transition-all duration-300"
                      style={{ width: `${dubbingProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={handleStartDubbing}
                disabled={isDubbingProcessing || targetLanguages.length === 0}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 via-pink-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-rose-500/25 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isDubbingProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing Multilingual Audio Tracks...</span>
                  </>
                ) : (
                  <>
                    <span>🌍</span>
                    <span>Generate AI Dubbed Tracks for {targetLanguages.length} Languages</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: MUSIC STAGE & STEMS MIXER */}
        {/* ============================================================ */}
        {activeTab === 'music_stage' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="bg-[#0b0e18] rounded-3xl border border-gray-800 p-6 shadow-2xl space-y-6">
              {/* Top Track Info & Playback */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsPlayingMusic(!isPlayingMusic)}
                    className="w-12 h-12 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center text-xl shadow-lg transition transform hover:scale-105"
                  >
                    {isPlayingMusic ? '⏸' : '▶'}
                  </button>
                  <div>
                    <h3 className="text-base font-bold text-white">{songTrack.title}</h3>
                    <div className="text-xs text-gray-400 font-mono">
                      Genre: {songTrack.genre} • Key: <strong className="text-amber-400">{songTrack.key}</strong> • Tempo: <strong className="text-rose-400">{songTrack.bpm} BPM</strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPitchCorrectionOn(!isPitchCorrectionOn)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
                      isPitchCorrectionOn
                        ? 'bg-rose-950/50 border-rose-500 text-rose-300'
                        : 'bg-gray-900 border-gray-800 text-gray-400'
                    }`}
                  >
                    <span>✨ Autotune & Pitch Sync:</span>
                    <span>{isPitchCorrectionOn ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              </div>

              {/* Multi-Track Stem Faders */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center justify-between">
                  <span>🎚️ Multi-Track Stem Balance (Live Studio Console)</span>
                  <span className="text-[10px] text-gray-500 font-mono">Real-Time DSP Mixer</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {[
                    { id: 'vocals', label: 'Lead Vocals 🎙️', val: songTrack.stems.vocals, color: 'accent-rose-500' },
                    { id: 'guitar', label: 'Acoustic Guitar 🎸', val: songTrack.stems.guitar, color: 'accent-amber-500' },
                    { id: 'drums', label: 'Drums / Beat 🥁', val: songTrack.stems.drums, color: 'accent-indigo-500' },
                    { id: 'bass', label: 'Sub Bass 🔊', val: songTrack.stems.bass, color: 'accent-emerald-500' },
                    { id: 'reverb', label: 'Hall Reverb 🌌', val: songTrack.stems.reverb, color: 'accent-purple-500' },
                  ].map((stem) => (
                    <div key={stem.id} className="p-3.5 rounded-2xl bg-gray-950 border border-gray-850 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-gray-300">{stem.label}</span>
                        <span className="font-mono text-rose-400 font-bold">{stem.val}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={stem.val}
                        onChange={(e) =>
                          setSongTrack({
                            ...songTrack,
                            stems: { ...songTrack.stems, [stem.id]: Number(e.target.value) },
                          })
                        }
                        className={`w-full ${stem.color} cursor-pointer`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Real-Time Scrolling Karaoke Lyrics Visualizer */}
              <div className="p-4 rounded-2xl bg-gray-950 border border-gray-800 space-y-3">
                <div className="text-[10px] font-mono uppercase font-bold text-gray-400">
                  Karaoke Lyrics Stage (Live Sync)
                </div>
                <div className="space-y-2">
                  {songTrack.lyrics.map((lyric, idx) => {
                    const isActive = musicProgressSec >= lyric.timeSec && musicProgressSec < lyric.timeSec + 7;
                    return (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl transition ${
                          isActive
                            ? 'bg-rose-950/60 border border-rose-500/50 scale-[1.01]'
                            : 'bg-transparent text-gray-400'
                        }`}
                      >
                        <div className={`text-sm font-bold ${isActive ? 'text-rose-300' : 'text-gray-300'}`}>
                          {lyric.line}
                        </div>
                        {lyric.translation && (
                          <div className="text-xs text-yellow-400/90 font-mono mt-0.5">
                            {lyric.translation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: AUTO-SHORTS & REELS FACTORY */}
        {/* ============================================================ */}
        {activeTab === 'shorts_clipper' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>AI Highlight Auto-Clipper (Shorts & Reels)</span>
                  <span className="text-xs font-mono font-normal text-rose-400">
                    (9:16 Vertical Face-Tracking & Captions)
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  Automatically extracts the highest-retention moments from your travel livestreams and vlogs.
                </p>
              </div>

              <button
                onClick={handleGenerateShortsClips}
                disabled={isClippingActive}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-bold shadow-lg transition flex items-center gap-2"
              >
                {isClippingActive ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing Stream Peaks...</span>
                  </>
                ) : (
                  <>
                    <span>⚡</span>
                    <span>Extract New Viral Highlight</span>
                  </>
                )}
              </button>
            </div>

            {/* Clips Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {clippedShorts.map((clip) => (
                <div
                  key={clip.id}
                  className="bg-[#0b0e18] rounded-3xl border border-gray-800 p-4 space-y-3 flex flex-col justify-between shadow-xl"
                >
                  <div className="aspect-[9/16] w-full bg-black rounded-2xl border border-gray-800 relative overflow-hidden p-3 flex flex-col justify-between">
                    <div className="absolute inset-0 bg-gradient-to-b from-rose-950 via-purple-950 to-black opacity-80" />
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-mono text-[9px] font-bold">
                        🔥 Viral Score: {clip.viralScore}/100
                      </span>
                      <span className="px-2 py-0.5 rounded bg-black/70 text-[9px] font-mono text-gray-300">
                        {clip.duration}
                      </span>
                    </div>

                    <div className="relative z-10 text-center my-auto px-2">
                      <div className="p-2 rounded-xl bg-black/80 border border-yellow-500/40 text-yellow-300 font-bold text-xs">
                        "{clip.hookText}"
                      </div>
                    </div>

                    <div className="relative z-10 text-center">
                      <span className="text-[10px] text-gray-400 font-mono">TrueArtAvatar CodeVid 60fps Rendered</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-white line-clamp-1">{clip.title}</h4>
                    <p className="text-[10px] text-gray-400 font-mono">Format: 9:16 Vertical Video</p>
                  </div>

                  <button
                    onClick={() => setStatusMessage(`Exporting ${clip.title} to TrueArtAvatar Vertical Shorts & Reels.`)}
                    className="w-full py-2 rounded-xl bg-gray-900 hover:bg-rose-900/60 border border-gray-800 text-xs font-bold text-white transition flex items-center justify-center gap-1.5"
                  >
                    <span>📤</span> 1-Click Publish
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 6: FAN CLUB, COMMUNITY & SUPERCHATS */}
        {/* ============================================================ */}
        {activeTab === 'community_fanclub' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { tier: 'Backstage Crew', price: '$4.99/mo', perks: ['Member badge in live chat', 'Exclusive behind-the-scenes travel clips', 'VIP Community role'] },
                { tier: 'VIP Producer', price: '$14.99/mo', perks: ['Vote on next travel destinations', 'Unreleased acoustic audio stems', 'Priority live stream Q&A', 'Merch discounts 20%'], isPopular: true },
                { tier: 'Superfan Inner Circle', price: '$49.99/mo', perks: ['Monthly 1-on-1 video call', 'Personal video greeting', 'Executive producer credit in vlog intros', 'Free merchandise package'] },
              ].map((tier, idx) => (
                <div
                  key={idx}
                  className={`p-6 rounded-3xl border flex flex-col justify-between space-y-4 shadow-xl ${
                    tier.isPopular
                      ? 'bg-gradient-to-b from-rose-950/40 via-purple-950/30 to-black border-rose-500'
                      : 'bg-[#0b0e18] border-gray-800'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-black text-white">{tier.tier}</h3>
                      {tier.isPopular && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-600 text-[10px] font-bold text-white">
                          MOST POPULAR
                        </span>
                      )}
                    </div>
                    <div className="text-2xl font-black text-rose-400 font-mono">{tier.price}</div>
                    <ul className="space-y-2 pt-2">
                      {tier.perks.map((p, i) => (
                        <li key={i} className="text-xs text-gray-300 flex items-center gap-2">
                          <span className="text-rose-400">✓</span> {p}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => setStatusMessage(`Subscribed to ${tier.tier} membership.`)}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition ${
                      tier.isPopular
                        ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30'
                        : 'bg-gray-900 hover:bg-gray-800 text-gray-300'
                    }`}
                  >
                    Join Membership
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 7: CREATOR MEDIA KIT & BRAND SPONSORSHIPS */}
        {/* ============================================================ */}
        {activeTab === 'creator_mediakit' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-[#0b0e18] rounded-3xl border border-gray-800 p-6 md:p-8 shadow-2xl space-y-6">
              <div>
                <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider">
                  📊 Real-Time Creator Analytics & Sponsorship Kit
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Verified Global Audience & Engagement Metrics
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-gray-950 border border-gray-850 text-center">
                  <div className="text-2xl font-black text-white font-mono">1.2M+</div>
                  <div className="text-[10px] uppercase font-bold text-gray-400 mt-1">Cross-Platform Reach</div>
                </div>
                <div className="p-4 rounded-2xl bg-gray-950 border border-gray-850 text-center">
                  <div className="text-2xl font-black text-rose-400 font-mono">8.4%</div>
                  <div className="text-[10px] uppercase font-bold text-gray-400 mt-1">Avg. Engagement Rate</div>
                </div>
                <div className="p-4 rounded-2xl bg-gray-950 border border-gray-850 text-center">
                  <div className="text-2xl font-black text-amber-400 font-mono">18-34</div>
                  <div className="text-[10px] uppercase font-bold text-gray-400 mt-1">Primary Demographic</div>
                </div>
                <div className="p-4 rounded-2xl bg-gray-950 border border-gray-850 text-center">
                  <div className="text-2xl font-black text-emerald-400 font-mono">68%</div>
                  <div className="text-[10px] uppercase font-bold text-gray-400 mt-1">International Audience</div>
                </div>
              </div>

              {/* Geographic Breakdown */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                  Top Audience Geographies
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { country: '🇮🇳 India', pct: '48%', desc: 'Bengaluru, Mumbai, Delhi' },
                    { country: '🇩🇪 Germany', pct: '24%', desc: 'Berlin, Munich, Hamburg' },
                    { country: '🇿🇦 South Africa', pct: '14%', desc: 'Cape Town, Johannesburg' },
                  ].map((geo, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-gray-950 border border-gray-850 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-white">{geo.country}</div>
                        <div className="text-[10px] text-gray-500">{geo.desc}</div>
                      </div>
                      <span className="text-sm font-black text-rose-400 font-mono">{geo.pct}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Sponsor Booking */}
              <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-white">Brand Sponsorship Inquiries</h4>
                  <p className="text-[11px] text-gray-300">
                    Integration packages for travel gear, music gear, software, and beverage brands.
                  </p>
                </div>
                <button
                  onClick={() => setStatusMessage('Media Kit PDF and rate sheet queued for download.')}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg transition whitespace-nowrap"
                >
                  📄 Download Media Kit PDF
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CreatorTvStudio;
