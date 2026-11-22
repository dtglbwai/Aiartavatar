import React from 'react';
import { ChatMode } from '../types';

interface SidebarProps {
  currentMode?: ChatMode;
  onNavigate?: (mode: ChatMode) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentMode = ChatMode.DASHBOARD, onNavigate }) => {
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
  ];

  return (
    <aside className="w-20 bg-[#06070a] border-r border-gray-800/80 flex flex-col items-center py-4 justify-between select-none z-30 shadow-2xl">
      {/* Brand Icon */}
      <div className="flex flex-col items-center gap-1">
        <button
          onClick={() => onNavigate && onNavigate(ChatMode.DASHBOARD)}
          className="relative group p-2.5 rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 shadow-lg shadow-indigo-500/25 hover:scale-105 transition-transform"
          title="TrueArt Production Suite Home"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
          </svg>
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#06070a] rounded-full animate-pulse" />
        </button>
        <span className="text-[9px] font-black tracking-widest text-indigo-400 uppercase font-mono mt-1">
          TRUEART
        </span>
      </div>

      {/* Direct Navigation Dock Items */}
      <nav className="flex flex-col items-center gap-2.5 my-auto w-full px-2">
        {navItems.map((item, index) => {
          const isActive = currentMode === item.mode;
          return (
            <button
              key={`sidebar-${item.mode}-${index}`}
              onClick={() => onNavigate && onNavigate(item.mode)}
              className={`group relative p-2.5 rounded-xl transition-all flex flex-col items-center justify-center w-12 h-12 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 border border-indigo-400/40'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/80 border border-transparent'
              }`}
              title={item.title}
            >
              {item.icon}

              {/* Floating Tooltip */}
              <div className="absolute left-16 px-2.5 py-1 bg-gray-900 text-white text-xs font-semibold rounded-lg shadow-xl border border-gray-700 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                {item.title}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Bottom Status / User Indicator */}
      <div className="flex flex-col items-center gap-2">
        <div
          className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-900 to-purple-800 border border-indigo-500/40 flex items-center justify-center text-xs font-bold text-indigo-200 shadow cursor-pointer hover:border-indigo-400"
          title="Studio Node: Online"
        >
          AI
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
