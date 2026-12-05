import React, { useState, useEffect, useRef } from 'react';
import { ChatMode } from '../types';

interface GoogleFlowStudioProps {
  onBack?: () => void;
  onNavigateToAIVideo?: () => void;
  onNavigateToMoneyPrinter?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToOmniRoute?: () => void;
  onNavigateToInflame?: () => void;
}

type FlowTab =
  | 'motion_studio'
  | 'script_storyboard'
  | 'prompt_generator'
  | 'visual_metaphors'
  | 'face_subject_fx'
  | 'kinetic_typography'
  | 'export_center';

interface StoryboardScene {
  id: string;
  timeRange: string;
  startSec: number;
  endSec: number;
  speechText: string;
  keywordHighlight: string;
  faceTransform: 'isolated_cutout_left' | 'zoomed_center_2x' | 'pill_avatar_corner' | 'replaced_by_3d_chart' | 'whip_zoom_in';
  motionGraphicType: 'exploding_metric_counter' | 'connected_ai_nodes' | 'rising_growth_chart' | 'notification_cascade' | 'cracking_hourglass' | 'apple_keynote_card';
  metaphorDescription: string;
  cameraMovement: 'push_in_fast' | 'slow_drift_parallax' | 'dynamic_whip_pan' | '3d_tilt_perspective';
  accentColor: string;
}

const DEFAULT_SCRIPT = `Most creators spend 20 hours editing one talking-head video.
Here is the exact framework that scaled our retention to 84%.
First, kill the static camera. Zoom in 1.5x every single sentence.
Second, replace boring B-roll with kinetic charts and exploding keywords in bold red.
Third, synchronize every word to animated visual metaphors.
When you mention 10x revenue, show the dynamic graph explode.
Result? A 30-second video that feels like a Studio Keynote commercial.`;

const PRESET_TALKING_HEADS = [
  {
    id: 'tech_founder',
    name: 'Tech Founder (Alex)',
    role: 'AI / SaaS Creator',
    avatar: '👨‍💼',
    bg: 'from-amber-900/30 to-black',
    duration: '0:30',
  },
  {
    id: 'finance_analyst',
    name: 'Finance Lead (Elena)',
    role: 'Growth & Metrics',
    avatar: '👩‍💼',
    bg: 'from-blue-900/30 to-black',
    duration: '0:28',
  },
  {
    id: 'content_creator',
    name: 'Viral Marketer (Marcus)',
    role: 'Short-Form Specialist',
    avatar: '🧑‍💻',
    bg: 'from-red-900/30 to-black',
    duration: '0:32',
  },
  {
    id: 'ecommerce_scale',
    name: 'E-com Strategist (Sophia)',
    role: 'Direct Response UGC',
    avatar: '👩‍🔬',
    bg: 'from-purple-900/30 to-black',
    duration: '0:25',
  },
];

export const GoogleFlowStudio: React.FC<GoogleFlowStudioProps> = ({
  onBack,
  onNavigateToAIVideo,
  onNavigateToMoneyPrinter,
  onNavigateToYouTube,
  onNavigateToOmniRoute,
  onNavigateToInflame,
}) => {
  const [activeTab, setActiveTab] = useState<FlowTab>('motion_studio');

  // Video Player & Motion Canvas State
  const [selectedFootage, setSelectedFootage] = useState(PRESET_TALKING_HEADS[0]);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0.0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [colorPalette, setColorPalette] = useState<'apple_beige_red' | 'cyber_dark_crimson' | 'minimal_monochrome' | 'kinetic_sunset'>('apple_beige_red');

  // Layer Toggles
  const [showFaceCutout, setShowFaceCutout] = useState(true);
  const [showKineticText, setShowKineticText] = useState(true);
  const [showVisualMetaphors, setShowVisualMetaphors] = useState(true);
  const [showRedKeywords, setShowRedKeywords] = useState(true);
  const [showMotionBlur, setShowMotionBlur] = useState(true);

  // Script & Storyboard State
  const [rawScript, setRawScript] = useState(DEFAULT_SCRIPT);
  const [storyboardScenes, setStoryboardScenes] = useState<StoryboardScene[]>([]);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Parse Script into Timecoded Motion Scenes
  useEffect(() => {
    const lines = rawScript
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const totalSeconds = 28;
    const durationPerScene = totalSeconds / (lines.length || 1);

    const parsed: StoryboardScene[] = lines.map((line, idx) => {
      const start = Number((idx * durationPerScene).toFixed(1));
      const end = Number(((idx + 1) * durationPerScene).toFixed(1));

      // Extract high-impact keyword
      let keyword = 'RETENTION';
      if (line.toLowerCase().includes('20 hours')) keyword = '20 HOURS';
      else if (line.toLowerCase().includes('84%')) keyword = '84% RETENTION';
      else if (line.toLowerCase().includes('zoom in')) keyword = 'ZOOM 1.5X';
      else if (line.toLowerCase().includes('kinetic')) keyword = 'KINETIC GRAPHS';
      else if (line.toLowerCase().includes('metaphors')) keyword = 'VISUAL METAPHORS';
      else if (line.toLowerCase().includes('10x')) keyword = '10X REVENUE';
      else if (line.toLowerCase().includes('keynote')) keyword = 'STUDIO KEYNOTE';

      const faceTransforms: StoryboardScene['faceTransform'][] = [
        'zoomed_center_2x',
        'isolated_cutout_left',
        'whip_zoom_in',
        'pill_avatar_corner',
        'replaced_by_3d_chart',
        'isolated_cutout_left',
        'zoomed_center_2x',
      ];

      const motionTypes: StoryboardScene['motionGraphicType'][] = [
        'cracking_hourglass',
        'exploding_metric_counter',
        'apple_keynote_card',
        'rising_growth_chart',
        'connected_ai_nodes',
        'rising_growth_chart',
        'notification_cascade',
      ];

      const cameras: StoryboardScene['cameraMovement'][] = [
        'push_in_fast',
        '3d_tilt_perspective',
        'dynamic_whip_pan',
        'slow_drift_parallax',
        'push_in_fast',
        '3d_tilt_perspective',
        'slow_drift_parallax',
      ];

      return {
        id: `scene-${idx + 1}`,
        timeRange: `${start}s - ${end}s`,
        startSec: start,
        endSec: end,
        speechText: line,
        keywordHighlight: keyword,
        faceTransform: faceTransforms[idx % faceTransforms.length],
        motionGraphicType: motionTypes[idx % motionTypes.length],
        metaphorDescription: `Dynamic animated visual translation of "${line}" with explosive red typography and Studio Keynote motion design.`,
        cameraMovement: cameras[idx % cameras.length],
        accentColor: '#EF4444',
      };
    });

    setStoryboardScenes(parsed);
  }, [rawScript]);

  // Video Animation Timer Loop
  useEffect(() => {
    let animationFrame: number;
    if (isPlaying) {
      const interval = setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + 0.1 * playbackSpeed;
          if (next >= 28.0) {
            return 0.0;
          }
          return Number(next.toFixed(1));
        });
      }, 100);

      return () => clearInterval(interval);
    }
  }, [isPlaying, playbackSpeed]);

  // Update active scene based on time
  useEffect(() => {
    if (storyboardScenes.length === 0) return;
    const currentScene = storyboardScenes.findIndex(
      (s) => currentTime >= s.startSec && currentTime < s.endSec
    );
    if (currentScene !== -1 && currentScene !== activeSceneIndex) {
      setActiveSceneIndex(currentScene);
    }
  }, [currentTime, storyboardScenes, activeSceneIndex]);

  // Generated Google Flow / Omni Master Prompt
  const generatedOmniPrompt = `Transform my uploaded talking-head video into a premium viral short-form motion graphics video.
Do not preserve the original talking-head style. Use my footage only as the source material and aggressively enhance it with cinematic motion graphics, kinetic typography, visual effects, object animations, and topic-related generated visuals.

STYLE:
- Modern viral AI/business creator content.
- Premium motion design.
- Fast-paced editing.
- High-retention vertical Reels and Shorts style (9:16 aspect ratio).
- Studio Keynote quality animations.
- Clean beige, black, white, and red color palette (#F5F0EB, #111111, #FFFFFF, #EF4444).
- Smooth motion blur and professional transitions.

FACE & SUBJECT:
- You may zoom, crop, reposition, isolate, mask, stylize, or temporarily replace my talking-head footage when necessary.
- Use my footage as a storytelling element, not as the primary visual throughout the video.
- Create dynamic scene changes every 0.5–1.5 seconds.

MOTION GRAPHICS:
- Large animated typography synchronized to speech.
- Important keywords explode onto screen.
- Words animate individually.
- Floating icons and visual symbols related to the narration.
- Dynamic arrows, charts, graphs, UI elements, data flows, notifications, counters, statistics, and infographic elements.
- Create depth using layered animation and parallax movement.
- Add subtle camera pushes and cinematic movement.

VISUAL STORYTELLING:
- Convert spoken concepts into visual metaphors.
- Generate custom motion graphics instead of relying primarily on stock footage.
- Whenever a concept is mentioned, instantly visualize it with animated graphics.
- Prioritize motion graphics over B-roll.

EDITING RHYTHM:
- No static moments.
- New visual element every few frames.
- Every sentence must trigger a new animation sequence.
- Frequent zoom transitions, object transitions, typography transitions, and graphical transformations.

TEXT:
- Bold modern sans-serif typography.
- Large readable captions.
- Highlight important words using red accent colors.
- Motion graphics and captions should feel integrated as one system.

CAMERA & EFFECTS:
- Cinematic zoom-ins.
- Motion-tracked graphics.
- Dynamic object reveals.
- Speed ramps where appropriate.
- Smooth professional transitions.
- Premium lighting effects and shadows.

VOICEOVER SCRIPT TIMECODED STORYBOARD:
${storyboardScenes
  .map(
    (scene, idx) => `[SCENE ${idx + 1} | ${scene.timeRange}]
• Narration: "${scene.speechText}"
• Highlight Keyword: [${scene.keywordHighlight}] in Red Accent (#EF4444)
• Subject Isolation: ${scene.faceTransform.replace(/_/g, ' ')}
• Motion Graphics: ${scene.motionGraphicType.replace(/_/g, ' ')} (${scene.metaphorDescription})
• Camera Dynamic: ${scene.cameraMovement.replace(/_/g, ' ')} with motion blur`
  )
  .join('\n\n')}

GOAL:
Make the final result feel like a highly produced viral motion-design commercial rather than a standard talking-head video. Motion graphics should be the dominant visual language, with my footage serving as raw material that is transformed into an engaging animated experience.`;

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(generatedOmniPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  const activeScene = storyboardScenes[activeSceneIndex] || storyboardScenes[0];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#08090d] text-gray-100 overflow-hidden font-sans selection:bg-red-500 selection:text-white">
      {/* Top Header - Google Flow Video Editing Studio */}
      <header className="border-b border-gray-800 bg-[#0d0e15] px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-2xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Dashboard"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-3">
            {/* 3D Embossed Google Flow Icon */}
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-red-600 via-stone-800 to-amber-100 flex items-center justify-center text-white shadow-[0_8px_20px_rgba(239,68,68,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.6)] border-t border-white/40">
              <span className="text-xl filter drop-shadow">⚡</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-black tracking-wider uppercase bg-gradient-to-r from-red-500 via-amber-200 to-stone-300 bg-clip-text text-transparent">
                  TRUEARTAVATAR FLOWVID • TALKING-HEAD TO VIRAL MOTION GRAPHICS
                </span>
                <span className="px-2 py-0.2 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                  STUDIO KEYNOTE MOTION • RED KEYWORD ACCENTS
                </span>
              </div>
              <h1 className="text-sm font-black text-white flex items-center gap-2">
                <span>Transform Talking-Head Raw Footage into Premium High-Retention Motion Graphics</span>
              </h1>
            </div>
          </div>
        </div>

        {/* Global Hub Navigation Links */}
        <div className="flex items-center gap-2">
          {onNavigateToOmniRoute && (
            <button
              onClick={onNavigateToOmniRoute}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>🔀</span> TrueArtAvatar RouteMX
            </button>
          )}
          {onNavigateToInflame && (
            <button
              onClick={onNavigateToInflame}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-orange-500/60 text-xs font-semibold text-gray-300 hover:text-orange-300 transition flex items-center gap-1.5"
            >
              <span>🔥</span> TrueArtAvatar CreatorUGC
            </button>
          )}
          {onNavigateToAIVideo && (
            <button
              onClick={onNavigateToAIVideo}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-red-500/60 text-xs font-semibold text-gray-300 hover:text-red-300 transition flex items-center gap-1.5"
            >
              <span>🎬</span> TrueArtAvatar VidGen
            </button>
          )}
        </div>
      </header>

      {/* Main Suite Tab Navigation */}
      <nav className="bg-[#0a0b12] border-b border-gray-800 px-6 py-2 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'motion_studio', label: '1️⃣ Interactive Motion Canvas & Player', badge: 'Live 60fps' },
            { id: 'script_storyboard', label: '2️⃣ Script-to-Motion Storyboard', badge: 'Auto-Timecoded' },
            { id: 'prompt_generator', label: '3️⃣ TrueArtAvatar FlowVid Prompt Engine', badge: '1-Click Copy' },
            { id: 'visual_metaphors', label: '4️⃣ Concept-to-Visual Metaphors', badge: 'No Stock Video' },
            { id: 'face_subject_fx', label: '5️⃣ Face Cutouts & Zoom Disruptions', badge: '0.5s Changes' },
            { id: 'kinetic_typography', label: '6️⃣ Kinetic Red Accent Typography', badge: 'Word Explosion' },
            { id: 'export_center', label: '7️⃣ Render, NLE Timeline XML & Video Export', badge: '4K Ready' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as FlowTab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-red-600 via-rose-700 to-amber-700 text-white shadow-md shadow-red-500/30 ring-1 ring-white/20'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-black uppercase">
                {tab.badge}
              </span>
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-red-400 hidden xl:flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          <span>Rhythm: 0.5s–1.5s Dynamic Scene Transitions</span>
        </div>
      </nav>

      {/* Main Workspace Area */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: INTERACTIVE MOTION CANVAS & PLAYER                    */}
        {/* ============================================================ */}
        {activeTab === 'motion_studio' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Interactive Video Preview (9:16 Canvas) */}
              <div className="lg:col-span-7 flex flex-col items-center justify-center bg-gray-950/80 p-6 rounded-3xl border border-gray-800 shadow-2xl space-y-4">
                <div className="w-full flex items-center justify-between text-xs font-mono text-gray-400">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/40 text-[10px] font-bold">
                      FLOW PREVIEW • SCENE {activeSceneIndex + 1}/{storyboardScenes.length || 1}
                    </span>
                    <span>{currentTime}s / 28.0s</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {(['9:16', '1:1', '16:9'] as const).map((ratio) => (
                      <button
                        key={ratio}
                        onClick={() => setAspectRatio(ratio)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-mono transition ${
                          aspectRatio === ratio
                            ? 'bg-red-600 text-white font-bold'
                            : 'bg-gray-900 text-gray-400 hover:text-white'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulated 9:16 Flow Player Screen */}
                <div
                  className={`relative overflow-hidden rounded-3xl border-2 border-stone-700/80 shadow-2xl transition-all ${
                    aspectRatio === '9:16'
                      ? 'w-[320px] h-[570px]'
                      : aspectRatio === '1:1'
                      ? 'w-[420px] h-[420px]'
                      : 'w-[560px] h-[315px]'
                  } ${
                    colorPalette === 'apple_beige_red'
                      ? 'bg-[#F5F0EB]'
                      : colorPalette === 'cyber_dark_crimson'
                      ? 'bg-[#0f1015]'
                      : 'bg-neutral-900'
                  }`}
                >
                  {/* Subtle Grid & Keynote Lighting Effect */}
                  <div className="absolute inset-0 bg-[radial-gradient(#d1c7bd_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

                  {/* Background 3D Animated Flow Graphics */}
                  {showVisualMetaphors && (
                    <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none">
                      {/* Top Header Pill in Video */}
                      <div className="flex items-center justify-between pt-4">
                        <div className="px-3 py-1 rounded-full bg-black/80 text-white font-mono text-[10px] font-bold shadow-lg backdrop-blur-md flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                          <span>CREATOR ACCELERATOR</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-red-600/90 text-white flex items-center justify-center font-bold text-xs shadow-lg">
                          ⚡
                        </div>
                      </div>

                      {/* Middle Dynamic Metaphor Simulation depending on Scene */}
                      <div className="my-auto flex flex-col items-center text-center space-y-3 z-10">
                        {activeScene?.motionGraphicType === 'rising_growth_chart' && (
                          <div className="w-full bg-black/85 p-4 rounded-2xl border border-white/10 text-white shadow-2xl transform hover:scale-105 transition">
                            <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-2">
                              <span>METRIC OVERLAY</span>
                              <span className="text-emerald-400 font-bold">+940% SURGE</span>
                            </div>
                            <div className="flex items-end gap-2 h-20 px-2 justify-center">
                              <div className="w-6 bg-gray-700 h-8 rounded-t" />
                              <div className="w-6 bg-gray-600 h-12 rounded-t" />
                              <div className="w-6 bg-gray-500 h-14 rounded-t" />
                              <div className="w-8 bg-gradient-to-t from-red-600 to-rose-400 h-20 rounded-t shadow-[0_0_15px_rgba(239,68,68,0.8)] animate-pulse" />
                            </div>
                          </div>
                        )}

                        {activeScene?.motionGraphicType === 'exploding_metric_counter' && (
                          <div className="bg-red-600 text-white p-4 rounded-2xl font-black text-2xl tracking-tight shadow-[0_10px_30px_rgba(239,68,68,0.5)] transform -rotate-2 animate-bounce">
                            84% RETENTION 🔥
                            <div className="text-[10px] font-mono font-medium tracking-normal text-red-100 mt-1">
                              AVERAGE WATCH TIME: 29.4s
                            </div>
                          </div>
                        )}

                        {activeScene?.motionGraphicType === 'connected_ai_nodes' && (
                          <div className="bg-black/90 p-4 rounded-2xl border border-red-500/40 text-white shadow-2xl flex items-center justify-around gap-2">
                            <div className="p-2 rounded-xl bg-gray-800 text-center">
                              <span className="text-xl">🎙️</span>
                              <div className="text-[9px] font-mono mt-1">Audio Track</div>
                            </div>
                            <span className="text-red-500 font-bold text-lg">➔</span>
                            <div className="p-2 rounded-xl bg-red-600 text-center font-bold">
                              <span className="text-xl">⚡</span>
                              <div className="text-[9px] font-mono mt-1">TrueArtAvatar FlowVid</div>
                            </div>
                            <span className="text-red-500 font-bold text-lg">➔</span>
                            <div className="p-2 rounded-xl bg-gray-800 text-center">
                              <span className="text-xl">📈</span>
                              <div className="text-[9px] font-mono mt-1">Viral Video</div>
                            </div>
                          </div>
                        )}

                        {activeScene?.motionGraphicType === 'cracking_hourglass' && (
                          <div className="bg-black/90 p-4 rounded-2xl border border-white/10 text-white shadow-2xl text-center space-y-1">
                            <span className="text-3xl animate-spin">⏳</span>
                            <div className="text-sm font-black text-red-400">20 HOURS SAVED</div>
                            <p className="text-[10px] text-gray-400">Automated Motion Design Pipeline</p>
                          </div>
                        )}

                        {activeScene?.motionGraphicType === 'apple_keynote_card' && (
                          <div className="bg-[#111111] p-4 rounded-2xl text-white shadow-2xl border border-white/10 text-left w-full space-y-2">
                            <span className="px-2 py-0.5 rounded bg-red-500 text-white text-[9px] font-bold font-mono">
                              KEYNOTE STANDARD
                            </span>
                            <h4 className="text-xs font-black">Zero Static Moments</h4>
                            <p className="text-[10px] text-gray-300 leading-relaxed">
                              Aggressive 0.5s–1.5s scene disruption keeping thumb-stop rates at 94%.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Bottom Kinetic Captions Overlay */}
                      {showKineticText && (
                        <div className="bg-black/90 p-3.5 rounded-2xl backdrop-blur-md border border-white/10 text-center shadow-2xl">
                          <p className="text-xs font-black text-white leading-snug">
                            {activeScene?.speechText.split(' ').map((word, wIdx) => {
                              const isHighlight =
                                activeScene?.keywordHighlight &&
                                activeScene.keywordHighlight
                                  .toLowerCase()
                                  .includes(word.toLowerCase().replace(/[^a-z0-9]/g, ''));

                              return (
                                <span
                                  key={wIdx}
                                  className={`inline-block mx-0.5 transition-transform ${
                                    isHighlight && showRedKeywords
                                      ? 'text-red-500 bg-red-950/80 px-1.5 py-0.5 rounded-md font-black text-sm scale-110 shadow-md ring-1 ring-red-500/50'
                                      : 'text-white'
                                  }`}
                                >
                                  {word}
                                </span>
                              );
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Isolated Talking Head Overlay Cutout */}
                  {showFaceCutout && (
                    <div
                      className={`absolute transition-all duration-500 ${
                        activeScene?.faceTransform === 'pill_avatar_corner'
                          ? 'bottom-20 right-4 w-20 h-20 rounded-full border-2 border-red-500 shadow-2xl'
                          : activeScene?.faceTransform === 'zoomed_center_2x'
                          ? 'bottom-0 left-1/2 -translate-x-1/2 w-48 h-56'
                          : activeScene?.faceTransform === 'isolated_cutout_left'
                          ? 'bottom-0 left-2 w-36 h-52'
                          : 'bottom-4 left-4 w-24 h-24 rounded-2xl border-2 border-red-500'
                      }`}
                    >
                      <div className="w-full h-full rounded-2xl bg-gradient-to-t from-black via-gray-900 to-transparent flex flex-col items-center justify-center text-4xl shadow-inner relative overflow-hidden group">
                        <span className="filter drop-shadow-lg">{selectedFootage.avatar}</span>
                        <div className="absolute bottom-1 bg-black/70 px-2 py-0.5 rounded text-[8px] font-mono text-gray-300">
                          {selectedFootage.name} (Isolated)
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Video Playback Scrubber & Controls */}
                <div className="w-full space-y-3 pt-2">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className={`px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg transition active:scale-95 ${
                        isPlaying
                          ? 'bg-amber-600 hover:bg-amber-500 text-white'
                          : 'bg-red-600 hover:bg-red-500 text-white shadow-red-500/30'
                      }`}
                    >
                      <span>{isPlaying ? '⏸ Pause' : '▶ Play Flow Video'}</span>
                    </button>

                    <button
                      onClick={() => setCurrentTime(0.0)}
                      className="p-2 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-400 hover:text-white text-xs font-mono"
                      title="Rewind to Start"
                    >
                      ↺ 0:00
                    </button>

                    <input
                      type="range"
                      min="0"
                      max="28.0"
                      step="0.1"
                      value={currentTime}
                      onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
                      className="flex-1 accent-red-500 cursor-pointer h-2 bg-gray-800 rounded-lg"
                    />

                    <span className="text-xs font-mono text-gray-400 min-w-[50px]">
                      {currentTime}s
                    </span>

                    {/* Speed Controls */}
                    <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-xl border border-gray-800 text-[10px] font-mono">
                      {[1.0, 1.5, 2.0].map((s) => (
                        <button
                          key={s}
                          onClick={() => setPlaybackSpeed(s)}
                          className={`px-1.5 py-0.5 rounded ${
                            playbackSpeed === s ? 'bg-red-600 text-white font-bold' : 'text-gray-400'
                          }`}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Style Palette & Studio Controls */}
              <div className="lg:col-span-5 space-y-6">
                {/* Source Footage Selector */}
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">
                      1. Upload / Select Raw Talking-Head Footage
                    </span>
                    <span className="text-[10px] text-red-400 font-mono">Source Material</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {PRESET_TALKING_HEADS.map((head) => (
                      <div
                        key={head.id}
                        onClick={() => setSelectedFootage(head)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                          selectedFootage.id === head.id
                            ? 'border-red-500 bg-red-950/30 text-white ring-1 ring-red-500/50'
                            : 'border-gray-800 bg-gray-950 text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        <span className="text-2xl">{head.avatar}</span>
                        <div className="overflow-hidden">
                          <h4 className="text-xs font-bold text-white truncate">{head.name}</h4>
                          <span className="text-[9px] text-gray-400 block font-mono">{head.role}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <label className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-gray-950 border border-dashed border-gray-700 hover:border-red-500 cursor-pointer text-xs text-gray-400 hover:text-white transition">
                      <span>📁 Drag & Drop Custom Talking-Head MP4/MOV</span>
                      <input type="file" accept="video/*" className="hidden" />
                    </label>
                  </div>
                </div>

                {/* Color Palette Archetype */}
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-xl space-y-3">
                  <span className="text-[10px] font-mono font-bold text-gray-400 uppercase block">
                    2. Color Palette & Motion Design Style
                  </span>

                  <div className="grid grid-cols-2 gap-2">
                    {[
                      {
                        id: 'apple_beige_red',
                        label: 'Studio Keynote (#F5F0EB & #EF4444)',
                        colors: ['bg-[#F5F0EB]', 'bg-[#111111]', 'bg-[#EF4444]'],
                      },
                      {
                        id: 'cyber_dark_crimson',
                        label: 'High-Retention Dark & Red Glow',
                        colors: ['bg-[#0f1015]', 'bg-[#EF4444]', 'bg-[#FFFFFF]'],
                      },
                      {
                        id: 'minimal_monochrome',
                        label: 'Minimalist Titanium Monochrome',
                        colors: ['bg-[#1c1d24]', 'bg-[#e2e8f0]', 'bg-[#94a3b8]'],
                      },
                      {
                        id: 'kinetic_sunset',
                        label: 'Vibrant Sunset & Gold Creator',
                        colors: ['bg-[#0a0a0f]', 'bg-[#f59e0b]', 'bg-[#ec4899]'],
                      },
                    ].map((p) => (
                      <div
                        key={p.id}
                        onClick={() => setColorPalette(p.id as any)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                          colorPalette === p.id
                            ? 'border-red-500 bg-red-950/20 text-white'
                            : 'border-gray-800 bg-gray-950 text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {p.colors.map((c, i) => (
                            <span key={i} className={`w-3.5 h-3.5 rounded-full ${c} border border-white/20`} />
                          ))}
                        </div>
                        <span className="text-[11px] font-bold block">{p.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Layer Visibility & AI Enhancers */}
                <div className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-xl space-y-3">
                  <span className="text-[10px] font-mono font-bold text-gray-400 uppercase block">
                    3. Flow Multi-Layer Composition Toggles
                  </span>

                  <div className="space-y-2 text-xs font-mono">
                    {[
                      { label: 'Talking-Head Mask & Background Cutout', state: showFaceCutout, set: setShowFaceCutout },
                      { label: 'Kinetic Word-by-Word Typography', state: showKineticText, set: setShowKineticText },
                      { label: 'Bold Red Accent Keyword Explosions', state: showRedKeywords, set: setShowRedKeywords },
                      { label: 'Topic-Related Visual Metaphors & Charts', state: showVisualMetaphors, set: setShowVisualMetaphors },
                      { label: 'Cinematic Motion Blur & Zoom Ramping', state: showMotionBlur, set: setShowMotionBlur },
                    ].map((toggle, idx) => (
                      <div
                        key={idx}
                        onClick={() => toggle.set(!toggle.state)}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-gray-950 border border-gray-800 cursor-pointer hover:border-gray-700"
                      >
                        <span className="text-gray-300">{toggle.label}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            toggle.state ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'bg-gray-800 text-gray-500'
                          }`}
                        >
                          {toggle.state ? 'ACTIVE' : 'OFF'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: SCRIPT-TO-MOTION STORYBOARD BUILDER                   */}
        {/* ============================================================ */}
        {activeTab === 'script_storyboard' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-red-950/60 via-stone-900 to-amber-950/50 border border-red-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-mono font-bold">
                  DYNAMIC SCRIPT PARSER & STORYBOARD ENGINE
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Voiceover Script ➔ Second-by-Second Kinetic Storyboard 📝
                </h2>
                <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                  Paste your voiceover script. The engine breaks down every sentence into precise 0.5s–1.5s visual cues, kinetic red typography triggers, and Studio Keynote motion graphics.
                </p>
              </div>

              <button
                onClick={handleCopyPrompt}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-500/30 transition flex items-center gap-1.5"
              >
                <span>{copiedPrompt ? '✓ Copied Full Prompt!' : '📋 Copy Master Prompt'}</span>
              </button>
            </div>

            {/* Script Input Box */}
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-2xl space-y-3">
              <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">
                Paste Voiceover Script (1 sentence per line for optimal pacing):
              </span>
              <textarea
                value={rawScript}
                onChange={(e) => setRawScript(e.target.value)}
                rows={6}
                className="w-full bg-gray-950 border border-gray-800 rounded-2xl p-4 text-xs font-mono text-gray-100 focus:outline-none focus:border-red-500 transition leading-relaxed"
                placeholder="Enter your script here..."
              />
            </div>

            {/* Generated Timecoded Scenes List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                Parsed Kinetic Scene Sequence ({storyboardScenes.length} Segments):
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {storyboardScenes.map((scene, idx) => (
                  <div
                    key={scene.id}
                    className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 hover:border-red-500/50 transition-all shadow-xl space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 font-mono text-[10px] font-bold">
                        SCENE {idx + 1} • {scene.timeRange}
                      </span>
                      <span className="text-[10px] font-mono text-gray-400">
                        Camera: {scene.cameraMovement.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-white font-medium bg-gray-950 p-3 rounded-xl border border-gray-800">
                      "{scene.speechText}"
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                      <div className="p-2 rounded-lg bg-gray-950 border border-gray-800">
                        <span className="text-gray-500 block text-[9px]">EXPLODING KEYWORD</span>
                        <span className="text-red-400 font-bold">{scene.keywordHighlight}</span>
                      </div>

                      <div className="p-2 rounded-lg bg-gray-950 border border-gray-800">
                        <span className="text-gray-500 block text-[9px]">FACE SUBJECT FX</span>
                        <span className="text-amber-300 truncate block">
                          {scene.faceTransform.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="text-[11px] text-gray-400 bg-black/40 p-2.5 rounded-xl border border-white/5">
                      <strong className="text-gray-300">Motion Graphic:</strong>{' '}
                      {scene.metaphorDescription}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: OMNI / GOOGLE FLOW PROMPT ENGINE                       */}
        {/* ============================================================ */}
        {activeTab === 'prompt_generator' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-800">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-mono font-bold">
                    TRUEARTAVATAR FLOWVID SPECIFICATION FORMAT
                  </span>
                  <h2 className="text-xl font-black text-white mt-1">
                    Universal TrueArtAvatar FlowVid Motion Editing Prompt ⚡
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Ready to feed directly into TrueArtAvatar FlowVid, GenVid, CineVid, or OmniVid.
                  </p>
                </div>

                <button
                  onClick={handleCopyPrompt}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold text-xs shadow-xl shadow-red-500/30 transition active:scale-95 flex items-center gap-2 whitespace-nowrap"
                >
                  <span>{copiedPrompt ? '✓ Copied to Clipboard!' : '📋 Copy Complete Master Prompt'}</span>
                </button>
              </div>

              {/* Code/Prompt Display Box */}
              <div className="relative">
                <pre className="w-full bg-gray-950 border border-gray-800 rounded-2xl p-5 text-xs font-mono text-gray-300 overflow-x-auto leading-relaxed whitespace-pre-wrap selection:bg-red-500">
                  {generatedOmniPrompt}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: CONCEPT-TO-VISUAL METAPHORS                            */}
        {/* ============================================================ */}
        {activeTab === 'visual_metaphors' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-r from-stone-900 via-red-950/40 to-neutral-900 border border-red-500/30 shadow-2xl">
              <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-mono font-bold">
                VISUAL STORYTELLING RULE
              </span>
              <h2 className="text-xl font-black text-white mt-1">
                Zero Generic B-Roll • 100% Topic-Related Motion Metaphors 📊
              </h2>
              <p className="text-xs text-gray-300 mt-1 max-w-2xl">
                The TrueArtAvatar FlowVid standard strictly replaces generic stock video clips with custom animated UI elements, exploding stat tickers, and interactive kinetic diagrams.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  concept: 'Revenue / Financial Growth',
                  graphic: 'Exploding Bar Chart & Counter',
                  desc: 'Dynamic bar heights surging upwards with a glowing red multiplier badge (+940%).',
                  icon: '📈',
                },
                {
                  concept: 'Wasted Time / Friction',
                  graphic: 'Cracking Glass Hourglass',
                  desc: 'Animated 3D hourglass with time accelerating and shattering into zero-latency particles.',
                  icon: '⏳',
                },
                {
                  concept: 'AI Agents & Automation',
                  graphic: 'Interconnected Neural Mesh',
                  desc: 'Floating glowing nodes routing data packets between creator audio and automated video renderers.',
                  icon: '🧠',
                },
                {
                  concept: 'Social Proof / Viral Views',
                  graphic: 'Notification Cascade UI',
                  desc: 'Keynote-styled push notification cards stacking in real-time with verified follower badges.',
                  icon: '🔔',
                },
                {
                  concept: 'Step-by-Step Framework',
                  graphic: '3D Tiered Blueprint Layers',
                  desc: 'Layered glass isometric cards sliding into perspective as the speaker lists key points.',
                  icon: '🏗️',
                },
                {
                  concept: 'Call-To-Action / Flash Offer',
                  graphic: 'Pulsing Magnet & Swipe Cue',
                  desc: 'High-contrast red pill button with subtle spring dynamics and directional velocity arrows.',
                  icon: '🧲',
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-[10px] font-mono text-red-400 font-bold">METAPHOR {idx + 1}</span>
                  </div>
                  <h3 className="text-sm font-black text-white">{item.concept}</h3>
                  <div className="p-2.5 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-amber-300">
                    ➔ {item.graphic}
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: FACE CUTOUTS & ZOOM DISRUPTIONS                        */}
        {/* ============================================================ */}
        {activeTab === 'face_subject_fx' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-2xl space-y-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-mono font-bold">
                  SUBJECT MANIPULATION ENGINE
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Face Isolation, 1.2x–2.5x Zoom Punch & Rapid Scene Disruption 👤
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Never leave a talking head centered statically for more than 1.5 seconds. Reframe, crop, mask into corner pills, or replace with 3D charts.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                  {
                    title: '1. Dynamic Left Cutout',
                    desc: 'Background removed, subject isolated on left 35% of frame, leaving 65% for kinetic graphics.',
                    icon: '⬅️',
                    trigger: 'Triggered during data explanations',
                  },
                  {
                    title: '2. 1.8x Whip Zoom Punch',
                    desc: 'Instant punch-in on speaker eyes/expression when delivering a counter-intuitive hook.',
                    icon: '🔍',
                    trigger: 'Triggered on punchlines & questions',
                  },
                  {
                    title: '3. Floating Corner Pill',
                    desc: 'Talking head shrinks into a floating circular PIP avatar while main screen shows full-frame charts.',
                    icon: '🔘',
                    trigger: 'Triggered during multi-step walkthroughs',
                  },
                  {
                    title: '4. Total Metaphor Replacement',
                    desc: 'Subject temporarily fades out completely for 1.0s while an explosive kinetic graphic takes over.',
                    icon: '💥',
                    trigger: 'Triggered on high-intensity keywords',
                  },
                ].map((fx, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-3xl bg-gray-950 border border-gray-800 space-y-2 text-xs"
                  >
                    <span className="text-2xl">{fx.icon}</span>
                    <h3 className="font-bold text-white text-sm">{fx.title}</h3>
                    <p className="text-gray-400 leading-relaxed">{fx.desc}</p>
                    <span className="text-[10px] font-mono text-red-400 block pt-2">
                      {fx.trigger}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 6: KINETIC RED ACCENT TYPOGRAPHY                          */}
        {/* ============================================================ */}
        {activeTab === 'kinetic_typography' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-2xl space-y-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-mono font-bold">
                  TYPOGRAPHY SPECIFICATION
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Synchronized Word-by-Word Explosions & Bold Red Accents 🔤
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Bold modern sans-serif typography with high-contrast red keyword badges (#EF4444) engineered for maximum thumb-stop rates.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-[#F5F0EB] text-[#111111] space-y-6 shadow-2xl">
                <div className="text-[10px] font-mono font-bold text-stone-500 uppercase">
                  Live Typography Preview (Studio Keynote Beige Canvas)
                </div>

                <div className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                  Scaled retention from 22% to{' '}
                  <span className="bg-[#EF4444] text-white px-3 py-1 rounded-xl shadow-lg inline-block transform -rotate-1">
                    84% WATCH TIME
                  </span>{' '}
                  in 30 days.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-stone-300 text-xs font-mono">
                  <div>
                    <strong className="block text-stone-800">Primary Font:</strong>
                    <span className="text-stone-600">Plus Jakarta Sans / Inter Display Black (900)</span>
                  </div>
                  <div>
                    <strong className="block text-stone-800">Accent Color:</strong>
                    <span className="text-red-600 font-bold">Crimson Red #EF4444 / #DC2626</span>
                  </div>
                  <div>
                    <strong className="block text-stone-800">Animation Curve:</strong>
                    <span className="text-stone-600">Spring Damping (Stiffness 300, Mass 0.8)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 7: EXPORT & RENDERING CENTER                              */}
        {/* ============================================================ */}
        {activeTab === 'export_center' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gray-900/80 border border-gray-800 shadow-2xl space-y-6">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-mono font-bold">
                  OUTPUT & WORKFLOW INTEGRATION
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  Export Video, Storyboard JSON & NLE Project Markers 🚀
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Seamlessly export NLE timelines (XML / EDL), storyboard JSON, or render directly via TrueArtAvatar FlowVid.
                </p>
              </div>

              {statusMessage && (
                <div className="px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono">
                  {statusMessage}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-3xl bg-gray-950 border border-gray-800 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-3xl">🎬</span>
                    <h3 className="text-sm font-bold text-white mt-2">Export NLE Timeline XML</h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Pre-cut timeline markers with zoom cuts and red kinetic text placements ready to import into your NLE timeline.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setStatusMessage('NLE Timeline XML project file prepared with timecoded scene markers.');
                      setTimeout(() => setStatusMessage(null), 4000);
                    }}
                    className="w-full py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs transition"
                  >
                    Download .XML / .EDL
                  </button>
                </div>

                <div className="p-5 rounded-3xl bg-gray-950 border border-gray-800 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-3xl">📜</span>
                    <h3 className="text-sm font-bold text-white mt-2">Export Storyboard JSON</h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Complete timecoded array of kinetic scenes, subject zoom percentages, and keyword explosions.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const dataStr =
                        'data:text/json;charset=utf-8,' +
                        encodeURIComponent(JSON.stringify(storyboardScenes, null, 2));
                      const downloadAnchor = document.createElement('a');
                      downloadAnchor.setAttribute('href', dataStr);
                      downloadAnchor.setAttribute('download', 'trueartavatar_flowvid_storyboard.json');
                      document.body.appendChild(downloadAnchor);
                      downloadAnchor.click();
                      downloadAnchor.remove();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs transition"
                  >
                    Download .JSON Markers
                  </button>
                </div>

                <div className="p-5 rounded-3xl bg-gray-950 border border-red-500/40 flex flex-col justify-between space-y-4 shadow-[0_0_20px_rgba(239,68,68,0.15)]">
                  <div>
                    <span className="text-3xl">⚡</span>
                    <h3 className="text-sm font-bold text-white mt-2">Generate Full FlowVid Video</h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Send full timecoded prompt and isolated audio to TrueArtAvatar FlowVid for 4K 60FPS video render.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setStatusMessage('Initiating TrueArtAvatar FlowVid 4K motion render. All 7 scene animations compiled.');
                      setTimeout(() => setStatusMessage(null), 4000);
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold text-xs shadow-lg transition active:scale-95"
                  >
                    Render 4K FlowVid Video
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default GoogleFlowStudio;
