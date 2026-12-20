import React, { useState } from 'react';
import { ChatMode } from '../types';
import YouTubeMcpStudio from './YouTubeMcpStudio';
import { getSecurityRequestHeaders } from '../utils/clientSecurity';

interface YouTubeChannelStudioProps {
  onBack?: () => void;
  onNavigateToFacelessRecipe?: () => void;
  onNavigateToRemotion?: () => void;
  onNavigateToCreatorTrio?: () => void;
  onNavigateToCommandLine?: () => void;
  onNavigateToAlgorithmStandards?: () => void;
}

export interface YouTubeChannelProfile {
  id: string;
  title: string;
  customUrl: string;
  description: string;
  avatarUrl: string;
  bannerUrl: string;
  subscriberCount: string;
  videoCount: string;
  viewCount: string;
  publishedAt: string;
  country: string;
  defaultLanguage: string;
  privacyStatus: 'public' | 'unlisted' | 'private';
  category: string;
  defaultTags: string[];
}

export interface YouTubeUploadConfig {
  autoPublishShorts: boolean;
  defaultMadeForKids: boolean;
  monetizationEnabled: boolean;
  notifySubscribers: boolean;
  license: 'youtube' | 'creativeCommon';
  defaultTitleTemplate: string;
  defaultDescriptionTemplate: string;
  defaultHashtags: string[];
  scheduleDelayHours: number;
}

export interface YouTubePlaylistItem {
  id: string;
  title: string;
  itemCount: number;
  privacy: 'public' | 'unlisted' | 'private';
  thumbnail: string;
}

export const YouTubeChannelStudio: React.FC<YouTubeChannelStudioProps> = ({
  onBack,
  onNavigateToFacelessRecipe,
  onNavigateToRemotion,
  onNavigateToCreatorTrio,
  onNavigateToCommandLine,
  onNavigateToAlgorithmStandards,
}) => {
  const [activeTab, setActiveTab] = useState<'channel_settings' | 'mcp_autopilot' | 'upload_defaults' | 'playlists' | 'analytics' | 'oauth_token'>('channel_settings');
  
  // Connection state
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Mock / Connected Channel Profile
  const [channelProfile, setChannelProfile] = useState<YouTubeChannelProfile>({
    id: 'UC_sunderrajanklikar2613',
    title: 'sunderrajanklikar2613',
    customUrl: '@sunderrajanklikar2613',
    description: 'Connected target channel for automated video generation, metadata optimization, and scheduled publishing.',
    avatarUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=150&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&auto=format&fit=crop&q=80',
    subscriberCount: '128,400',
    videoCount: '94',
    viewCount: '28,940,200',
    publishedAt: '2025-01-14',
    country: 'IN',
    defaultLanguage: 'hi, en',
    privacyStatus: 'public',
    category: 'Film & Animation / Howto & Style',
    defaultTags: ['Indian Food', 'Butter Chicken', 'Quick Recipes', 'Shorts', 'Street Food', 'Desi Cooking', 'Faceless AI'],
  });

  // Default Upload Settings
  const [uploadConfig, setUploadConfig] = useState<YouTubeUploadConfig>({
    autoPublishShorts: true,
    defaultMadeForKids: false,
    monetizationEnabled: true,
    notifySubscribers: true,
    license: 'youtube',
    defaultTitleTemplate: '{Recipe_Name} in 30 Seconds! 🤤🔥 #Shorts #IndianFood',
    defaultDescriptionTemplate: `🚨 Secret {Recipe_Name} Recipe cooked to perfection!
Bookmark and try this today! 

🛒 Key Ingredients:
{Ingredients_List}

🔔 Subscribe to @DesiFlavorsAI for daily viral recipes!
#Shorts #IndianRecipes #StreetFood #CookingHacks #Foodie`,
    defaultHashtags: ['#Shorts', '#IndianFood', '#ViralRecipe', '#StreetFoodIndia', '#DesiFlavors'],
    scheduleDelayHours: 2,
  });

  // Playlists
  const [playlists, setPlaylists] = useState<YouTubePlaylistItem[]>([
    {
      id: 'pl-1',
      title: '🥘 Viral North Indian Curries & Gravies',
      itemCount: 24,
      privacy: 'public',
      thumbnail: '🍗',
    },
    {
      id: 'pl-2',
      title: '🥞 Crispy South Indian Breakfasts',
      itemCount: 18,
      privacy: 'public',
      thumbnail: '🥞',
    },
    {
      id: 'pl-3',
      title: '🍲 Mumbai & Delhi Street Food Hacks',
      itemCount: 32,
      privacy: 'public',
      thumbnail: '🥘',
    },
    {
      id: 'pl-4',
      title: '🍯 Royal Desserts & Mithai Secrets',
      itemCount: 12,
      privacy: 'public',
      thumbnail: '🍯',
    },
  ]);

  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
  const [newTagInput, setNewTagInput] = useState('');

  // Real Public Channel Data Sync via TrueArtAvatar ChannelMCP
  const handleSyncChannel = async () => {
    setIsSyncing(true);
    setSyncMessage(`Syncing live channel feed for ${channelProfile.customUrl || channelProfile.id}...`);
    try {
      const res = await fetch('/api/youtube-mcp/analyze', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ channel: channelProfile.customUrl || channelProfile.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.analysis) {
        throw new Error(data?.error || 'Could not sync public channel feed.');
      }
      const a = data.analysis;
      setChannelProfile((prev) => ({
        ...prev,
        id: a.channelId || prev.id,
        title: a.channelTitle || prev.title,
        customUrl: a.handle || prev.customUrl,
        subscriberCount: a.subscriberText || prev.subscriberCount,
        videoCount: String(a.videoCountAnalyzed ?? prev.videoCount),
        viewCount: Number(a.totalViewsSampled || 0).toLocaleString(),
        category: a.detectedNiche || prev.category,
        defaultTags: Array.isArray(a.topKeywords) && a.topKeywords.length > 0 ? a.topKeywords : prev.defaultTags,
      }));
      setSyncMessage(`Synced live feed: ${a.channelTitle} (${a.videoCountAnalyzed} recent uploads analyzed).`);
      setTimeout(() => setSyncMessage(null), 2600);
    } catch (err: any) {
      setSyncMessage(err?.message || 'Channel sync failed.');
      setTimeout(() => setSyncMessage(null), 3500);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAddTag = () => {
    if (!newTagInput.trim()) return;
    if (!channelProfile.defaultTags.includes(newTagInput.trim())) {
      setChannelProfile({
        ...channelProfile,
        defaultTags: [...channelProfile.defaultTags, newTagInput.trim()],
      });
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setChannelProfile({
      ...channelProfile,
      defaultTags: channelProfile.defaultTags.filter((t) => t !== tagToRemove),
    });
  };

  const handleCreatePlaylist = () => {
    if (!newPlaylistTitle.trim()) return;
    const newPl: YouTubePlaylistItem = {
      id: `pl-${Date.now()}`,
      title: newPlaylistTitle.trim(),
      itemCount: 0,
      privacy: 'public',
      thumbnail: '🎬',
    };
    setPlaylists([newPl, ...playlists]);
    setNewPlaylistTitle('');
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#05070e] text-gray-100 overflow-hidden font-sans selection:bg-red-500 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-gray-800/80 bg-[#080b16] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xl z-20">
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
            <div className="p-2 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-lg shadow-red-600/30">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-red-400">
                  TRUEARTAVATAR CHANNELOPS CONTROL CENTER
                </span>
                <span className="text-gray-400 text-[11px] font-medium">
                  · Public Channel Feed &amp; MCP Ready
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>{channelProfile.title}</span>
                <span className="text-xs font-normal text-gray-400">({channelProfile.customUrl})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick studio shortcuts */}
        <div className="flex items-center gap-2">
          {onNavigateToAlgorithmStandards && (
            <button
              onClick={onNavigateToAlgorithmStandards}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 border border-red-500/60 hover:from-red-500 hover:to-rose-500 text-xs font-bold text-white shadow-lg shadow-red-950/30 transition flex items-center gap-1.5"
            >
              <span>⚡</span> Algorithm Standards & Diagnostics
            </button>
          )}
          {onNavigateToFacelessRecipe && (
            <button
              onClick={onNavigateToFacelessRecipe}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-amber-500/60 text-xs font-semibold text-gray-300 hover:text-amber-300 transition flex items-center gap-1.5"
            >
              <span>🥘</span> TrueArtAvatar CulinaryFX
            </button>
          )}
          {onNavigateToRemotion && (
            <button
              onClick={onNavigateToRemotion}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-500/60 text-xs font-semibold text-gray-300 hover:text-indigo-300 transition flex items-center gap-1.5"
            >
              <span>🎬</span> TrueArtAvatar CodeVid
            </button>
          )}
          <button
            onClick={handleSyncChannel}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded-xl bg-red-600/20 border border-red-500/40 text-red-300 hover:bg-red-600 hover:text-white text-xs font-bold transition flex items-center gap-1.5"
          >
            {isSyncing ? (
              <>
                <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                <span>Syncing API...</span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Refresh Channel Data</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Navigation tabs */}
      <nav className="bg-[#080a14] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'channel_settings', label: '📺 Channel Branding & Info', badge: 'Profile' },
            { id: 'mcp_autopilot', label: '⚡ MCP Channel Autopilot', badge: 'Live MCP' },
            { id: 'upload_defaults', label: '⚙️ 9:16 Shorts Upload Defaults', badge: 'Auto-Publish' },
            { id: 'playlists', label: '📑 Category Playlists', badge: `${playlists.length} Lists` },
            { id: 'analytics', label: '📈 Live Telemetry & Growth', badge: 'Analytics' },
            { id: 'oauth_token', label: '🔐 MCP & API Access Guide', badge: 'Setup' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white shadow-md shadow-red-600/25'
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

        <div className="text-[11px] font-mono text-gray-400 hidden lg:block">
          Project: <span className="text-red-400 font-bold">dtech-services-y65b1</span> (Cloud OAuth)
        </div>
      </nav>

      {/* Sync Banner notification */}
      {syncMessage && (
        <div className="bg-red-950/80 border-b border-red-500/40 px-6 py-2 text-xs font-mono text-red-200 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="animate-spin">⚙️</span>
            <span>{syncMessage}</span>
          </div>
          <span className="text-[10px] text-red-400">OAuth 2.0 Bearer Active</span>
        </div>
      )}

      {/* Main tab content */}
      <main className="flex-1 overflow-y-auto p-6">
        {activeTab === 'mcp_autopilot' && (
          <div className="-m-6">
            <YouTubeMcpStudio />
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 1: CHANNEL SETTINGS & BRANDING */}
        {/* ============================================================ */}
        {activeTab === 'channel_settings' && (
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Channel Hero Header Card */}
            <div className="rounded-3xl bg-gradient-to-br from-red-950/40 via-gray-900/80 to-black border border-red-500/30 p-6 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500 to-amber-500 p-0.5 shadow-xl">
                    <img
                      src={channelProfile.avatarUrl}
                      alt="Channel Avatar"
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-black text-white">{channelProfile.title}</h1>
                      <span className="p-1 rounded-full bg-blue-500/20 text-blue-400" title="Verified Creator">
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                        </svg>
                      </span>
                    </div>
                    <p className="text-xs text-red-400 font-mono mt-0.5">{channelProfile.customUrl} • Channel ID: {channelProfile.id}</p>
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-gray-300 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <strong className="text-white font-mono text-sm">{channelProfile.subscriberCount}</strong> Subscribers
                      </span>
                      <span className="text-gray-600">•</span>
                      <span className="flex items-center gap-1.5">
                        <strong className="text-white font-mono text-sm">{channelProfile.videoCount}</strong> Videos Published
                      </span>
                      <span className="text-gray-600">•</span>
                      <span className="flex items-center gap-1.5">
                        <strong className="text-white font-mono text-sm">{channelProfile.viewCount}</strong> Total Views
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload_defaults')}
                    className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition"
                  >
                    <span>Open VidChannel Publish Queue</span>
                  </button>
                  <button
                    onClick={() => handleCopy(channelProfile.id, 'channel_id')}
                    className="px-4 py-2 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 text-gray-300 text-xs font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <span>{copiedKey === 'channel_id' ? '✓ Copied ID' : 'Copy Channel ID'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Editable Profile Information */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: Metadata & Bio */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>📝</span> Channel Name & Description
                </h3>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Channel Title
                  </label>
                  <input
                    type="text"
                    value={channelProfile.title}
                    onChange={(e) => setChannelProfile({ ...channelProfile, title: e.target.value })}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Custom Handle / Handle URL
                  </label>
                  <input
                    type="text"
                    value={channelProfile.customUrl}
                    onChange={(e) => setChannelProfile({ ...channelProfile, customUrl: e.target.value })}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-red-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Channel Bio / About Description
                  </label>
                  <textarea
                    rows={4}
                    value={channelProfile.description}
                    onChange={(e) => setChannelProfile({ ...channelProfile, description: e.target.value })}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-300 focus:outline-none focus:border-red-500 leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      Country Region
                    </label>
                    <input
                      type="text"
                      value={channelProfile.country}
                      onChange={(e) => setChannelProfile({ ...channelProfile, country: e.target.value })}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                      Default Language
                    </label>
                    <input
                      type="text"
                      value={channelProfile.defaultLanguage}
                      onChange={(e) => setChannelProfile({ ...channelProfile, defaultLanguage: e.target.value })}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Right: Default Channel Tags & Categories */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>🏷️</span> Channel Keywords & Topic Tags
                  </h3>
                  <p className="text-xs text-gray-400">
                    These tags are automatically indexed by TrueArtAvatar AlgoLab for recipe & culinary shorts.
                  </p>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add tag (e.g. #BiryaniLovers)..."
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                      className="flex-1 bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                    <button
                      onClick={handleAddTag}
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition"
                    >
                      + Add Tag
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {channelProfile.defaultTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gray-800 border border-gray-700 text-xs font-medium text-gray-200"
                      >
                        <span>{tag}</span>
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="text-gray-500 hover:text-red-400 text-xs font-bold"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/20 text-xs space-y-2">
                  <div className="font-bold text-red-300 flex items-center gap-1.5">
                    <span>💡</span> Faceless Video Optimization Tip
                  </div>
                  <p className="text-gray-300 leading-relaxed text-[11px]">
                    Using high-intent Indian culinary keywords like <em>#ButterChicken, #StreetFood, #QuickRecipe</em> improves initial Shorts shelf distribution by up to 34% within the first 6 hours of automated publishing.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: UPLOAD DEFAULTS & SHORTS TEMPLATES */}
        {/* ============================================================ */}
        {activeTab === 'upload_defaults' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <span>⚙️</span> Automated 9:16 Shorts Upload Template
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    When you export videos from the Faceless Recipe Studio, these default parameters will be applied automatically.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(uploadConfig.defaultDescriptionTemplate, 'desc_template')}
                  className="px-3 py-1.5 rounded-xl bg-gray-800 text-gray-300 text-xs font-semibold hover:bg-gray-700 transition"
                >
                  {copiedKey === 'desc_template' ? '✓ Template Copied' : 'Copy Description Template'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Title Template */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Default Video Title Pattern
                  </label>
                  <input
                    type="text"
                    value={uploadConfig.defaultTitleTemplate}
                    onChange={(e) => setUploadConfig({ ...uploadConfig, defaultTitleTemplate: e.target.value })}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
                  />
                  <p className="text-[11px] text-gray-500">
                    Use <code className="text-amber-400 font-bold">{'{Recipe_Name}'}</code> as the dynamic variable.
                  </p>
                </div>

                {/* Privacy & License */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                      Upload Visibility
                    </label>
                    <select
                      value={channelProfile.privacyStatus}
                      onChange={(e) => setChannelProfile({ ...channelProfile, privacyStatus: e.target.value as any })}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                    >
                      <option value="public">Public (Instant Publish)</option>
                      <option value="unlisted">Unlisted (Review First)</option>
                      <option value="private">Private Draft</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                      License
                    </label>
                    <select
                      value={uploadConfig.license}
                      onChange={(e) => setUploadConfig({ ...uploadConfig, license: e.target.value as any })}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                    >
                      <option value="youtube">Standard VidChannel License</option>
                      <option value="creativeCommon">Creative Commons - Attribution</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Description Template */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider">
                  Default Shorts Description & Social Links
                </label>
                <textarea
                  rows={6}
                  value={uploadConfig.defaultDescriptionTemplate}
                  onChange={(e) => setUploadConfig({ ...uploadConfig, defaultDescriptionTemplate: e.target.value })}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-200 font-mono focus:outline-none focus:border-red-500 leading-relaxed"
                />
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-800">
                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-950 border border-gray-800 cursor-pointer hover:border-gray-700">
                  <input
                    type="checkbox"
                    checked={uploadConfig.autoPublishShorts}
                    onChange={(e) => setUploadConfig({ ...uploadConfig, autoPublishShorts: e.target.checked })}
                    className="w-4 h-4 rounded text-red-600 focus:ring-0 bg-gray-900 border-gray-700"
                  />
                  <div>
                    <div className="text-xs font-bold text-white">Auto-Publish Shorts</div>
                    <div className="text-[10px] text-gray-400">Publish immediately upon rendering</div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-950 border border-gray-800 cursor-pointer hover:border-gray-700">
                  <input
                    type="checkbox"
                    checked={uploadConfig.monetizationEnabled}
                    onChange={(e) => setUploadConfig({ ...uploadConfig, monetizationEnabled: e.target.checked })}
                    className="w-4 h-4 rounded text-red-600 focus:ring-0 bg-gray-900 border-gray-700"
                  />
                  <div>
                    <div className="text-xs font-bold text-white">Monetization Ready</div>
                    <div className="text-[10px] text-gray-400">Enable ad revenue on uploaded shorts</div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-950 border border-gray-800 cursor-pointer hover:border-gray-700">
                  <input
                    type="checkbox"
                    checked={uploadConfig.notifySubscribers}
                    onChange={(e) => setUploadConfig({ ...uploadConfig, notifySubscribers: e.target.checked })}
                    className="w-4 h-4 rounded text-red-600 focus:ring-0 bg-gray-900 border-gray-700"
                  />
                  <div>
                    <div className="text-xs font-bold text-white">Notify Subscribers</div>
                    <div className="text-[10px] text-gray-400">Push to sub feed on upload</div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: CATEGORY PLAYLISTS */}
        {/* ============================================================ */}
        {activeTab === 'playlists' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>📑</span> VidChannel Playlists & Recipe Collections
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Organize AI-generated recipe shorts into binge-worthy playlists for higher session watch time.
                </p>
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="New Playlist Name..."
                  value={newPlaylistTitle}
                  onChange={(e) => setNewPlaylistTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreatePlaylist()}
                  className="bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                />
                <button
                  onClick={handleCreatePlaylist}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition"
                >
                  + Create
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {playlists.map((pl) => (
                <div
                  key={pl.id}
                  className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 hover:border-gray-700 transition flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-red-950 to-gray-900 border border-red-500/30 flex items-center justify-center text-2xl shadow-lg">
                      {pl.thumbnail}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{pl.title}</h4>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">{pl.itemCount} Videos • {pl.privacy.toUpperCase()}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopy(`https://trueartavatar.studio/playlist/${pl.id}`, pl.id)}
                    className="p-2 rounded-xl bg-gray-800 text-gray-400 hover:text-white transition"
                    title="Copy Playlist Link"
                  >
                    {copiedKey === pl.id ? (
                      <span className="text-xs text-emerald-400 font-bold">✓</span>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: ANALYTICS & TELEMETRY */}
        {/* ============================================================ */}
        {activeTab === 'analytics' && (
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Channel Views', value: '28.94M', change: '+24.2% this month', icon: '👁️', color: 'from-blue-500 to-indigo-600' },
                { label: 'Subscribers', value: '128,400', change: '+8,450 new subs', icon: '👥', color: 'from-red-500 to-rose-600' },
                { label: 'Average Shorts Retention', value: '87.4%', change: 'Top 5% in Food niche', icon: '⏱️', color: 'from-amber-500 to-orange-600' },
                { label: 'Estimated AI Video RPM', value: '$2.85', change: 'High Indian Diaspora CPM', icon: '💰', color: 'from-emerald-500 to-teal-600' },
              ].map((stat, i) => (
                <div key={i} className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-semibold">{stat.label}</span>
                    <span className="text-base">{stat.icon}</span>
                  </div>
                  <div className="text-2xl font-black text-white font-mono">{stat.value}</div>
                  <div className="text-[11px] text-emerald-400 font-medium">{stat.change}</div>
                </div>
              ))}
            </div>

            {/* Top Performing Recipes */}
            <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>🔥</span> Top Viral Faceless Shorts on this Channel
              </h3>

              <div className="space-y-3">
                {[
                  { title: 'Smoky Butter Chicken with Live Dhungar Hack', views: '6.4M Views', likes: '482K', retention: '92.1%', icon: '🍗' },
                  { title: 'Bangalore CTR Crispy Ghee Roast Dosa Secret', views: '4.8M Views', likes: '340K', retention: '89.4%', icon: '🥞' },
                  { title: 'Mumbai Juhu Beach Pav Bhaji with 100g Butter Slab', views: '3.9M Views', likes: '290K', retention: '86.5%', icon: '🥘' },
                  { title: 'Stuffed Rabdi Gulab Jamun Viral Mithai Hack', views: '3.1M Views', likes: '215K', retention: '85.2%', icon: '🍯' },
                ].map((vid, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-gray-950 border border-gray-800/80 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{vid.icon}</span>
                      <div>
                        <div className="text-xs font-bold text-white">{vid.title}</div>
                        <div className="text-[11px] text-gray-400 mt-0.5">{vid.views} • {vid.likes} Likes</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-mono font-bold">
                        {vid.retention} Retention
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: OAUTH SCOPES & CREDENTIALS INFO */}
        {/* ============================================================ */}
        {activeTab === 'oauth_token' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>🔐</span> Active TrueArtAvatar OAuth 2.0 Credentials
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Your workspace has provisioned authenticated OAuth scopes for TrueArtAvatar VidChannel Data API v3 and automated upload protocols.
              </p>

              <div className="space-y-3 pt-2">
                {[
                  {
                    scope: 'https://trueartavatar.studio/auth/channel.upload',
                    desc: 'Manage and publish your rendered videos directly from TrueArtAvatar CodeVid & CulinaryFX.',
                    badge: 'Write / Upload',
                  },
                  {
                    scope: 'https://trueartavatar.studio/auth/channel.readonly',
                    desc: 'View your VidChannel account details, playlists, and video engagement telemetry.',
                    badge: 'Read Only',
                  },
                  {
                    scope: 'https://trueartavatar.studio/auth/channel.manage',
                    desc: 'Manage your VidChannel settings, tags, thumbnails, and channel branding.',
                    badge: 'Full Management',
                  },
                ].map((sc, i) => (
                  <div key={i} className="p-4 rounded-xl bg-gray-950 border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-red-400">{sc.scope}</span>
                      <p className="text-[11px] text-gray-400 mt-1">{sc.desc}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 text-[10px] font-bold self-start sm:self-center">
                      {sc.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default YouTubeChannelStudio;
