import React, { useState } from 'react';
import { ChatMode } from '../types';
import { LEGACY_PIPELINES } from '../utils/legacyPipelines';
import { Layers, PanelLeftOpen, PanelLeftClose } from 'lucide-react';

interface SidebarProps {
  currentMode?: ChatMode;
  onNavigate?: (mode: ChatMode) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentMode = ChatMode.DASHBOARD,
  onNavigate,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const navItems = [
    {
      mode: ChatMode.DASHBOARD,
      title: 'Studio Hub',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      mode: ChatMode.VIDEO_PRO_SUITE,
      title: 'Video Pro Suite',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.AUDIO_VOICE_LAB,
      title: 'Audio & Voice Lab',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
      ),
    },
    {
      mode: ChatMode.VISUAL_DESIGN_STUDIO,
      title: 'Visual Design Studio',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.GROWTH_MARKETING_MATRIX,
      title: 'Growth Marketing Matrix',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.AUTOMATION_ENGINEERING_LAB,
      title: 'Automation & Engineering Lab',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
    },
    {
      mode: ChatMode.SOCIAL_CONTENT_FACTORY,
      title: 'Social Content Factory',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.VIRTUAL_SPATIAL_REALITY,
      title: 'Virtual & Spatial Reality',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.AI_TOOLS_DIRECTORY,
      title: 'OmniAI Task Directory & Stack Matrix',
      icon: (
        <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
    {
      mode: ChatMode.TRUEARTAVATAR_OVERCHORDS_STUDIO,
      title: 'TrueArtAvatar Music & Chord Studio',
      icon: (
        <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
      ),
    },
    {
      mode: ChatMode.PHYSICAL_KEY_NOTCH_SIMULATOR,
      title: 'Physical Key Notch Identifier Simulator',
      icon: (
        <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.POCKET_TTS_STUDIO,
      title: 'Pocket Voice TTS Studio',
      icon: (
        <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.SOCIAL_MEDIA_AGENT_TEAM,
      title: 'TrueArtAvatar Social Media Agent Team',
      icon: (
        <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.TRUEART_MOVIE_FLOW_STUDIO,
      title: 'TrueArtAvatar Cinematic Flow Studio',
      icon: (
        <svg className="w-5 h-5 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.TRUEART_VOCAL_PRACTICE_STUDIO,
      title: 'TrueArtAvatar Vocal Practice Studio',
      icon: (
        <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
      ),
    },
    {
      mode: ChatMode.TRUEART_PORTRAIT_PHOTO_STUDIO,
      title: 'TrueArtAvatar Portrait & Photo Studio',
      icon: (
        <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      mode: ChatMode.ENGRAVING_IMAGE_CREATOR,
      title: 'Engraving & Relief Studio',
      icon: (
        <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      mode: ChatMode.AUTO_SHORTS_FACTORY,
      title: 'AutoShorts Factory',
      icon: (
        <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
  ];

  const [showLegacyInSidebar, setShowLegacyInSidebar] = useState(true);
  const [isDesktopExpanded, setIsDesktopExpanded] = useState(false);
  const showLabels = isOpenMobile || isDesktopExpanded;

  const handleSelect = (mode: ChatMode) => {
    onNavigate?.(mode);
    onCloseMobile?.();
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`${
          isOpenMobile
            ? 'fixed inset-y-0 left-0 flex w-64 px-3'
            : isDesktopExpanded
            ? 'hidden md:flex w-64 px-3'
            : 'hidden md:flex w-16 lg:w-20'
        } h-full bg-[#06070a] border-r border-gray-800/80 flex-col items-center py-4 justify-between select-none z-50 shadow-2xl shrink-0 transition-all`}
      >
        {/* Brand Icon & Desktop Expand Toggle */}
        <div className="flex flex-col items-center gap-1.5 shrink-0 pb-2 border-b border-white/5 w-full">
          <div className={`flex items-center w-full ${showLabels ? 'justify-between px-1' : 'justify-center'}`}>
            <button
              onClick={() => handleSelect(ChatMode.DASHBOARD)}
              className="relative group w-11 h-11 rounded-2xl overflow-hidden border border-indigo-500/40 shadow-lg shadow-indigo-500/25 hover:scale-105 transition-transform bg-black shrink-0"
              title="TrueArtAvatar Production Suite Home"
            >
              <img
                src="/assets/aistudio/file_0000000008ac81fa94eca0a5bb136b35_8c9b23b7.png"
                alt="TrueArtAvatar Logo"
                className="w-full h-full object-contain p-0.5"
              />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#06070a] rounded-full animate-pulse" />
            </button>

            {isDesktopExpanded && !isOpenMobile && (
              <span className="text-xs font-black tracking-wider text-white truncate">
                TrueArtAvatar
              </span>
            )}

            {!isOpenMobile && (
              <button
                onClick={() => setIsDesktopExpanded((prev) => !prev)}
                className="hidden md:flex p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition shrink-0"
                title={isDesktopExpanded ? 'Collapse Menu Bar' : 'Expand Menu Bar'}
                aria-label={isDesktopExpanded ? 'Collapse Menu Bar' : 'Expand Menu Bar'}
              >
                {isDesktopExpanded ? (
                  <PanelLeftClose className="w-3.5 h-3.5" />
                ) : (
                  <PanelLeftOpen className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
          {!showLabels && (
            <span className="text-[9px] font-black tracking-widest text-indigo-400 uppercase font-mono mt-0.5">
              TRUEART
            </span>
          )}
        </div>

        {/* Scrollable Navigation Dock Items */}
        <nav className="flex-1 w-full overflow-y-auto scrollbar-none py-3 flex flex-col items-center gap-2 min-h-0">
          {navItems.map((item, index) => {
            const isActive = currentMode === item.mode;
            return (
              <button
                key={`sidebar-${item.mode}-${index}`}
                onClick={() => handleSelect(item.mode)}
                className={`group relative rounded-xl transition-all flex items-center shrink-0 ${
                  showLabels
                    ? 'w-full px-3 py-2.5 gap-3 justify-start text-left'
                    : 'w-11 h-11 p-2.5 justify-center'
                } ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 border border-indigo-400/40'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/80 border border-transparent'
                }`}
                title={item.title}
              >
                <span className="shrink-0">{item.icon}</span>
                {showLabels && (
                  <span className="text-xs font-semibold truncate">{item.title}</span>
                )}
              </button>
            );
          })}

          {/* Legacy Pipelines Menu Section */}
          <div className="w-full pt-2 mt-2 border-t border-white/10 flex flex-col items-center gap-1.5">
            <button
              onClick={() => {
                if (!showLabels) {
                  setIsDesktopExpanded(true);
                  setShowLegacyInSidebar(true);
                } else {
                  setShowLegacyInSidebar((prev) => !prev);
                }
              }}
              className={`flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300 hover:text-white py-1 px-2 rounded-lg w-full ${
                showLabels ? 'justify-between' : 'flex-col'
              }`}
              title="Toggle All Legacy Pipelines"
            >
              <span className="flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                {showLabels && <span>Legacy Pipelines ({LEGACY_PIPELINES.length})</span>}
              </span>
              {!showLabels && <span className="text-[8px] font-mono">LEGACY</span>}
            </button>

            {showLegacyInSidebar &&
              LEGACY_PIPELINES.map((item, idx) => (
                <button
                  key={`sidebar-legacy-${idx}-${item.label}`}
                  onClick={() => handleSelect(item.mode)}
                  className={`group relative rounded-xl transition-all flex items-center shrink-0 ${
                    showLabels
                      ? 'w-full px-3 py-2 gap-2.5 justify-start text-left'
                      : 'w-10 h-10 p-2 justify-center'
                  } text-gray-400 hover:text-white hover:bg-gray-800/80 border border-transparent`}
                  title={item.label}
                >
                  <span className="shrink-0">{item.icon}</span>
                  {showLabels && (
                    <span className="text-xs font-medium truncate">{item.label}</span>
                  )}
                </button>
              ))}
          </div>
        </nav>

        {/* Bottom Status Indicator */}
        <div className="flex flex-col items-center gap-2 pt-2 border-t border-white/5 w-full shrink-0">
          <div
            className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-900 to-purple-800 border border-indigo-500/40 flex items-center justify-center text-xs font-bold text-indigo-200 shadow cursor-pointer hover:border-indigo-400"
            title="Studio Node: Online"
          >
            AI
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
