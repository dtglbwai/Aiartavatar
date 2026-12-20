import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bookmark,
  Check,
  Clock,
  Copy,
  Download,
  Flame,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lightbulb,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  Target,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  BEST_TIME_MATRIX,
  buildChannelAuditReport,
  calculateSeoScore,
  CHANNEL_SERIES_30D,
  COMPARE_VIEWS_24H,
  CompetitorChannel,
  DailyIdea,
  DAYS_OF_WEEK,
  estimateMilestoneDate,
  exportRowsToCsv,
  formatCompactNumber,
  generateKeywordExpansion,
  INITIAL_COMPETITORS,
  INITIAL_DAILY_IDEAS,
  INITIAL_KEYWORDS,
  INITIAL_OUTLIERS,
  INITIAL_VIDEO_DRAFTS,
  KeywordRecord,
  OutlierVideo,
  TIME_BLOCKS,
  VdqFormat,
  VideoSeoDraft,
} from '../utils/vdqEngine';
import { getSecurityRequestHeaders } from '../utils/clientSecurity';
import VdqThumbnailComposer from './VdqThumbnailComposer';

type VdqNavTab =
  | 'overview'
  | 'daily_ideas'
  | 'keywords'
  | 'outliers'
  | 'seo_editor'
  | 'tag_inspector'
  | 'thumbnails'
  | 'ai_pack'
  | 'coach_replies'
  | 'audit'
  | 'competitors'
  | 'timing';

const STORAGE_KEY_IDEAS = 'trueartavatarvdq_ideas_v1';
const STORAGE_KEY_DRAFTS = 'trueartavatarvdq_drafts_v1';
const STORAGE_KEY_COMPETITORS = 'trueartavatarvdq_competitors_v1';
const STORAGE_KEY_CHANNEL = 'trueartavatarvdq_channel_v1';

const NAV_ITEMS: Array<{ id: VdqNavTab; label: string; group: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', group: 'Workspace', icon: LayoutDashboard },
  { id: 'daily_ideas', label: 'Daily Ideas', group: 'Discovery', icon: Lightbulb },
  { id: 'keywords', label: 'Keywords', group: 'Discovery', icon: Search },
  { id: 'outliers', label: 'Outliers & VPH', group: 'Discovery', icon: Flame },
  { id: 'seo_editor', label: 'SEO & Bulk', group: 'Optimize', icon: Target },
  { id: 'tag_inspector', label: 'Tag Inspector', group: 'Optimize', icon: Tag },
  { id: 'thumbnails', label: 'Thumbnails', group: 'Optimize', icon: ImageIcon },
  { id: 'ai_pack', label: 'AI Script & Pack', group: 'Studio AI', icon: Sparkles },
  { id: 'coach_replies', label: 'Coach & Replies', group: 'Studio AI', icon: MessageSquare },
  { id: 'audit', label: 'Channel Audit', group: 'Analytics', icon: BarChart3 },
  { id: 'competitors', label: 'Competitors', group: 'Analytics', icon: Users },
  { id: 'timing', label: 'Best Time', group: 'Analytics', icon: Clock },
];

function loadSaved<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const TrueArtAvatarVdqStudio: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<VdqNavTab>('overview');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Persisted workspace state
  const [channelProfile, setChannelProfile] = useState<{
    name: string;
    handle: string;
    channelUrl?: string;
    niche: string;
    subscribers: number;
    dailySubGain: number;
  }>(() =>
    loadSaved(STORAGE_KEY_CHANNEL, {
      name: 'sunderrajanklikar2613',
      handle: '@sunderrajanklikar2613',
      channelUrl: 'https://youtube.com/@sunderrajanklikar2613?si=l7E8WVkGlG9mUxEa',
      niche: 'Creator Education & YouTube Growth',
      subscribers: 17480,
      dailySubGain: 118,
    })
  );

  const [ideas, setIdeas] = useState<DailyIdea[]>(() => loadSaved(STORAGE_KEY_IDEAS, INITIAL_DAILY_IDEAS));
  const [ideaFilter, setIdeaFilter] = useState<'pending' | 'saved' | 'dismissed'>('pending');
  const [isLoadingIdeas, setIsLoadingIdeas] = useState(false);
  const [ideasError, setIdeasError] = useState<string | null>(null);

  const [drafts, setDrafts] = useState<VideoSeoDraft[]>(() =>
    loadSaved(STORAGE_KEY_DRAFTS, INITIAL_VIDEO_DRAFTS)
  );
  const [selectedDraftId, setSelectedDraftId] = useState<string>(drafts[0]?.id || INITIAL_VIDEO_DRAFTS[0].id);
  const [bulkSelectedIds, setBulkSelectedIds] = useState<string[]>([]);
  const [bulkTagInput, setBulkTagInput] = useState('');
  const [bulkDescFooter, setBulkDescFooter] = useState('\nSubscribe for weekly growth breakdowns.');

  const [competitors, setCompetitors] = useState<CompetitorChannel[]>(() =>
    loadSaved(STORAGE_KEY_COMPETITORS, INITIAL_COMPETITORS)
  );
  const [newCompName, setNewCompName] = useState('');
  const [newCompHandle, setNewCompHandle] = useState('');
  const [newCompSubs, setNewCompSubs] = useState('45000');

  // Keyword Research state
  const [keywordSeed, setKeywordSeed] = useState('');
  const [keywords, setKeywords] = useState<KeywordRecord[]>(INITIAL_KEYWORDS);
  const [keywordFilter, setKeywordFilter] = useState<'all' | KeywordRecord['kind']>('all');
  const [keywordSort, setKeywordSort] = useState<'overallScore' | 'searchVolume' | 'competitionScore' | 'trendDeltaPct'>('overallScore');

  // Outliers state
  const [outlierFormat, setOutlierFormat] = useState<VdqFormat>('all');
  const [outlierMinMult, setOutlierMinMult] = useState(3);
  const [outlierSort, setOutlierSort] = useState<'outlierMultiplier' | 'vph' | 'views'>('outlierMultiplier');
  const [outlierSearch, setOutlierSearch] = useState('');
  const [inspectedOutlier, setInspectedOutlier] = useState<OutlierVideo>(INITIAL_OUTLIERS[0]);

  // Tag Inspector input
  const [newTagInput, setNewTagInput] = useState('');

  // AI Pack & Coach state
  const [aiTopic, setAiTopic] = useState('Why Most Videos Drop Off In The First 15 Seconds');
  const [aiPackLoading, setAiPackLoading] = useState(false);
  const [aiPackError, setAiPackError] = useState<string | null>(null);
  const [aiPackResult, setAiPackResult] = useState<{
    titles: string[];
    hook: string;
    description: string;
    tags: string[];
    scriptOutline: string;
  } | null>(null);

  const [coachQuestion, setCoachQuestion] = useState('How can I raise my browse CTR above 7.5% this month?');
  const [coachAnswer, setCoachAnswer] = useState<string | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  const [viewerComment, setViewerComment] = useState('This fixed my retention drop in one upload, thanks! Should I still add chapters on 4-minute videos?');
  const [replyOptions, setReplyOptions] = useState<Array<{ tone: string; text: string }>>([]);
  const [replyLoading, setReplyLoading] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  // Sync localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_IDEAS, JSON.stringify(ideas));
      localStorage.setItem(STORAGE_KEY_DRAFTS, JSON.stringify(drafts));
      localStorage.setItem(STORAGE_KEY_COMPETITORS, JSON.stringify(competitors));
      localStorage.setItem(STORAGE_KEY_CHANNEL, JSON.stringify(channelProfile));
    } catch {
      // Ignore quota errors in restricted containers
    }
  }, [ideas, drafts, competitors, channelProfile]);

  const activeDraft = useMemo(
    () => drafts.find((d) => d.id === selectedDraftId) || drafts[0],
    [drafts, selectedDraftId]
  );

  const activeSeoScore = useMemo(() => calculateSeoScore(activeDraft), [activeDraft]);

  const auditReport = useMemo(() => buildChannelAuditReport(drafts), [drafts]);

  const filteredKeywords = useMemo(() => {
    const q = keywordSeed.trim().toLowerCase();
    return keywords
      .filter((k) => (keywordFilter === 'all' ? true : k.kind === keywordFilter))
      .filter((k) => (q ? k.term.toLowerCase().includes(q) : true))
      .sort((a, b) =>
        keywordSort === 'competitionScore'
          ? a.competitionScore - b.competitionScore
          : b[keywordSort] - a[keywordSort]
      );
  }, [keywords, keywordFilter, keywordSeed, keywordSort]);

  const filteredOutliers = useMemo(() => {
    const q = outlierSearch.trim().toLowerCase();
    return INITIAL_OUTLIERS.filter((o) =>
      outlierFormat === 'all' ? true : o.format === outlierFormat
    )
      .filter((o) => o.outlierMultiplier >= outlierMinMult)
      .filter((o) =>
        q ? `${o.title} ${o.channelName} ${o.category}`.toLowerCase().includes(q) : true
      )
      .sort((a, b) => b[outlierSort] - a[outlierSort]);
  }, [outlierFormat, outlierMinMult, outlierSearch, outlierSort]);

  const topPublishWindows = useMemo(() => {
    const slots: Array<{ day: string; time: string; score: number }> = [];
    BEST_TIME_MATRIX.forEach((row, dIdx) => {
      row.forEach((score, tIdx) => {
        slots.push({ day: DAYS_OF_WEEK[dIdx], time: TIME_BLOCKS[tIdx], score });
      });
    });
    return slots.sort((a, b) => b.score - a.score).slice(0, 3);
  }, []);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const updateActiveDraft = (patch: Partial<VideoSeoDraft>) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === activeDraft.id ? { ...d, ...patch } : d))
    );
  };

  const handleAddKeywordSearch = () => {
    if (!keywordSeed.trim()) return;
    const expanded = generateKeywordExpansion(keywordSeed);
    setKeywords((prev) => {
      const existing = new Set(prev.map((p) => p.term.toLowerCase()));
      const fresh = expanded.filter((e) => !existing.has(e.term.toLowerCase()));
      return [...fresh, ...prev];
    });
  };

  const handleAddTagToDraft = (tagRaw: string) => {
    const tag = tagRaw.trim().toLowerCase();
    if (!tag) return;
    if (activeDraft.tags.some((t) => t.toLowerCase() === tag)) return;
    updateActiveDraft({ tags: [...activeDraft.tags, tag] });
  };

  const handleRemoveTag = (tagToRemove: string) => {
    updateActiveDraft({ tags: activeDraft.tags.filter((t) => t !== tagToRemove) });
  };

  const handleIdeaStatus = (id: string, status: DailyIdea['status']) => {
    setIdeas((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  };

  const handleSendIdeaToDraft = (idea: DailyIdea) => {
    const newDraft: VideoSeoDraft = {
      id: `vid-${Date.now()}`,
      title: idea.title,
      description: `${idea.hookSummary}\n\nFocus keyword: ${idea.targetKeyword}\n\n00:00 Hook\n01:15 Core Breakdown\n04:30 Key Takeaways\n\n#CreatorGrowth #YouTubeStrategy`,
      tags: [idea.targetKeyword, idea.niche.toLowerCase(), idea.format, 'youtube growth'],
      targetKeyword: idea.targetKeyword,
      chaptersPresent: true,
      hasEndScreen: false,
      hasCards: false,
      hasPinnedComment: false,
      hasCaptions: false,
      status: 'Draft',
      views: 0,
      vph: 0,
      ctrPct: 0,
      avgRetentionPct: 0,
      publishedAt: 'Unscheduled',
    };
    setDrafts((prev) => [newDraft, ...prev]);
    setSelectedDraftId(newDraft.id);
    setActiveTab('seo_editor');
  };

  const handleApplyBulkSeo = () => {
    if (bulkSelectedIds.length === 0) return;
    const tagsToAdd = bulkTagInput
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    setDrafts((prev) =>
      prev.map((d) => {
        if (!bulkSelectedIds.includes(d.id)) return d;
        const mergedTags = Array.from(new Set([...d.tags, ...tagsToAdd])).slice(0, 18);
        const nextDesc =
          bulkDescFooter.trim() && !d.description.includes(bulkDescFooter.trim())
            ? `${d.description.trim()}\n${bulkDescFooter}`
            : d.description;
        return { ...d, tags: mergedTags, description: nextDesc };
      })
    );
    setBulkTagInput('');
  };

  const handleAddCompetitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompName.trim()) return;
    const subs = Math.max(100, Number(newCompSubs) || 10000);
    const handle = newCompHandle.trim().startsWith('@')
      ? newCompHandle.trim()
      : `@${(newCompHandle.trim() || newCompName.trim()).toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    const entry: CompetitorChannel = {
      id: `comp-${Date.now()}`,
      name: newCompName.trim(),
      handle,
      niche: channelProfile.niche,
      subscribers: subs,
      monthlyViews: Math.round(subs * 11.4),
      monthlyViewsDeltaPct: 12.4,
      uploadsPerMonth: 8,
      avgViewsPerVideo: Math.round(subs * 0.65),
      avgVph: Math.max(40, Math.round(subs / 180)),
      topRecentVideo: `Breakout ${channelProfile.niche.split(' ')[0]} Guide`,
      topVideoMultiplier: 4.2,
    };
    setCompetitors((prev) => [entry, ...prev]);
    setNewCompName('');
    setNewCompHandle('');
  };

  // Real AI API calls via /api/vdq/ai
  const handleGenerateDailyIdeas = async () => {
    setIsLoadingIdeas(true);
    setIdeasError(null);
    try {
      const res = await fetch('/api/vdq/ai', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ task: 'daily_ideas', niche: channelProfile.niche }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `HTTP ${res.status} daily ideas request failed.`);
      }
      const generated: DailyIdea[] = (Array.isArray(data.ideas) ? data.ideas : []).map(
        (item: any, idx: number) => ({
          id: `ai-idea-${Date.now()}-${idx}`,
          title: String(item.title || 'New Video Concept'),
          niche: channelProfile.niche,
          format: String(item.format).toLowerCase().includes('short') ? 'shorts' : 'longform',
          prediction:
            ['Very High', 'High', 'Medium', 'Low'].includes(item.prediction)
              ? item.prediction
              : 'High',
          predictedViewsRange: String(item.predictedViewsRange || '25K – 80K'),
          hookSummary: String(item.hookSummary || ''),
          targetKeyword: String(item.targetKeyword || ''),
          status: 'pending',
          createdAt: 'Just now',
        })
      );
      if (generated.length > 0) {
        setIdeas((prev) => [...generated, ...prev]);
        setIdeaFilter('pending');
      }
    } catch (err: any) {
      setIdeasError(err?.message || 'Unable to generate daily ideas right now.');
    } finally {
      setIsLoadingIdeas(false);
    }
  };

  const handleGenerateContentPack = async () => {
    setAiPackLoading(true);
    setAiPackError(null);
    try {
      const res = await fetch('/api/vdq/ai', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          task: 'content_pack',
          topic: aiTopic,
          niche: channelProfile.niche,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok || !data.pack) {
        throw new Error(data?.error || `HTTP ${res.status} content pack generation failed.`);
      }
      setAiPackResult({
        titles: Array.isArray(data.pack.titles) ? data.pack.titles.map(String) : [],
        hook: String(data.pack.hook || ''),
        description: String(data.pack.description || ''),
        tags: Array.isArray(data.pack.tags) ? data.pack.tags.map(String) : [],
        scriptOutline: String(data.pack.scriptOutline || ''),
      });
    } catch (err: any) {
      setAiPackError(err?.message || 'Unable to generate AI content pack.');
    } finally {
      setAiPackLoading(false);
    }
  };

  const handleAskCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coachQuestion.trim()) return;
    setCoachLoading(true);
    setCoachError(null);
    try {
      const res = await fetch('/api/vdq/ai', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          task: 'coach',
          question: coachQuestion,
          niche: channelProfile.niche,
          channelSummary: `${channelProfile.name} (${channelProfile.subscribers} subs, +${channelProfile.dailySubGain}/day, SEO avg ${activeSeoScore.totalScore}/100)`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `HTTP ${res.status} growth coach request failed.`);
      }
      setCoachAnswer(String(data.answer || 'No coaching guidance returned.'));
    } catch (err: any) {
      setCoachError(err?.message || 'Unable to reach AI growth coach.');
    } finally {
      setCoachLoading(false);
    }
  };

  const handleGenerateReplies = async () => {
    if (!viewerComment.trim()) return;
    setReplyLoading(true);
    setReplyError(null);
    try {
      const res = await fetch('/api/vdq/ai', {
        method: 'POST',
        headers: getSecurityRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          task: 'comment_replies',
          topic: activeDraft.title,
          niche: channelProfile.niche,
          comment: viewerComment,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `HTTP ${res.status} comment reply generation failed.`);
      }
      setReplyOptions(Array.isArray(data.replies) ? data.replies : []);
    } catch (err: any) {
      setReplyError(err?.message || 'Unable to draft comment replies.');
    } finally {
      setReplyLoading(false);
    }
  };

  // SVG chart helpers
  const viewsMax = Math.max(...CHANNEL_SERIES_30D.map((p) => p.views), 1);
  const viewsPolyline = CHANNEL_SERIES_30D.map((p, idx) => {
    const x = (idx / (CHANNEL_SERIES_30D.length - 1)) * 520;
    const y = 140 - (p.views / viewsMax) * 116;
    return `${x},${y}`;
  }).join(' ');

  const compareMax = Math.max(...COMPARE_VIEWS_24H.map((p) => Math.max(p.yourVideo, p.channelAvg, p.competitorTop)), 1);
  const buildComparePoints = (key: 'yourVideo' | 'channelAvg' | 'competitorTop') =>
    COMPARE_VIEWS_24H.map((p, idx) => {
      const x = (idx / (COMPARE_VIEWS_24H.length - 1)) * 520;
      const y = 140 - (p[key] / compareMax) * 116;
      return `${x},${y}`;
    }).join(' ');

  const tagCharCount = activeDraft.tags.join(', ').length;
  const scoreStrokeDash = 2 * Math.PI * 36;
  const scoreDashOffset = scoreStrokeDash * (1 - activeSeoScore.totalScore / 100);

  return (
    <div className="h-full flex bg-[#0b0e14] text-slate-100 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="hidden lg:flex w-[228px] shrink-0 flex-col border-r border-slate-800/80 bg-[#0f131b]">
        <div className="px-4 py-4 border-b border-slate-800/80 flex items-center gap-2.5">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Back to TrueArtAvatar SocialFX"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight text-white truncate">
              trueartavatarvdq
            </div>
            <div className="text-[11px] text-slate-400 truncate">{channelProfile.handle}</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {['Workspace', 'Discovery', 'Optimize', 'Studio AI', 'Analytics'].map((group) => (
            <div key={group}>
              <div className="px-2 mb-1.5 text-[11px] font-medium text-slate-500">{group}</div>
              <div className="space-y-0.5">
                {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-blue-600/15 text-blue-400'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-4 py-3 border-t border-slate-800/80 text-[11px] text-slate-400">
          <div className="font-mono tabular-nums text-white font-semibold">
            {formatCompactNumber(channelProfile.subscribers)} subs
          </div>
          <div className="text-emerald-400 font-mono tabular-nums">
            +{channelProfile.dailySubGain}/day velocity
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar Contract */}
        <header className="shrink-0 border-b border-slate-800/80 bg-[#0f131b] px-5 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {onBack && (
              <button
                onClick={onBack}
                className="lg:hidden p-1.5 rounded-md border border-slate-800 text-slate-300"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-2 text-xs text-slate-400 whitespace-nowrap truncate">
              <span>TrueArtAvatar SocialFX</span>
              <span aria-hidden="true">/</span>
              <span className="text-slate-200 font-semibold">trueartavatarvdq</span>
              <span aria-hidden="true">/</span>
              <span className="text-blue-400">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('ai_pack')}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Video Package</span>
          </button>
        </header>

        {/* Compact mobile/tablet navigation strip */}
        <div className="lg:hidden shrink-0 border-b border-slate-800/80 bg-[#0d1017] px-3 py-2 flex items-center gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'bg-blue-600/20 text-blue-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Active View Viewport */}
        <main className="flex-1 overflow-y-auto p-5 lg:p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* 1. OVERVIEW & SCORECARD */}
            {activeTab === 'overview' && (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: 'Active Subscribers',
                      value: channelProfile.subscribers.toLocaleString(),
                      delta: `+${channelProfile.dailySubGain}/day`,
                      tone: 'text-emerald-400',
                    },
                    {
                      label: '30-Day Views',
                      value: '342.8K',
                      delta: '+28.4% vs prior 30d',
                      tone: 'text-emerald-400',
                    },
                    {
                      label: 'Active Video VPH',
                      value: String(activeDraft.vph || 312),
                      delta: 'Views per hour',
                      tone: 'text-slate-400',
                    },
                    {
                      label: 'Average SEO Score',
                      value: `${activeSeoScore.totalScore}/100`,
                      delta: `${activeSeoScore.actionableScore}/50 actionable`,
                      tone: activeSeoScore.totalScore >= 75 ? 'text-emerald-400' : 'text-amber-400',
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-slate-800 bg-[#11151d] p-4"
                    >
                      <div className="text-xs text-slate-400">{stat.label}</div>
                      <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
                        {stat.value}
                      </div>
                      <div className={`text-xs font-mono tabular-nums mt-1 ${stat.tone}`}>
                        {stat.delta}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  {/* 30D Views Chart */}
                  <section className="xl:col-span-8 rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-semibold text-white">Channelytics · 30-Day Growth</h2>
                        <p className="text-xs text-slate-400">
                          Daily view acceleration tracked across uploads and Shorts discovery.
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-emerald-400">
                        Peak: 22.9K views/day
                      </span>
                    </div>
                    <div className="w-full overflow-x-auto">
                      <svg viewBox="0 0 540 165" className="w-full h-44 block">
                        <defs>
                          <linearGradient id="vdqViewsFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.32" />
                            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        {[24, 64, 104, 140].map((y) => (
                          <line key={y} x1="0" y1={y} x2="520" y2={y} stroke="#1e293b" strokeWidth="1" />
                        ))}
                        <polygon
                          points={`0,140 ${viewsPolyline} 520,140`}
                          fill="url(#vdqViewsFill)"
                        />
                        <polyline
                          points={viewsPolyline}
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {CHANNEL_SERIES_30D.map((p, idx) => {
                          const x = (idx / (CHANNEL_SERIES_30D.length - 1)) * 520;
                          const y = 140 - (p.views / viewsMax) * 116;
                          return (
                            <g key={p.label}>
                              <circle cx={x} cy={y} r="3.5" fill="#60a5fa" />
                              <text
                                x={x}
                                y="158"
                                textAnchor="middle"
                                className="fill-slate-500 text-[10px] font-mono"
                              >
                                {p.label}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </section>

                  {/* Live Scorecard Widget */}
                  <section className="xl:col-span-4 rounded-xl border border-slate-800 bg-[#11151d] p-5 flex flex-col justify-between gap-4">
                    <div>
                      <h2 className="text-sm font-semibold text-white">Active Video Scorecard</h2>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{activeDraft.title}</p>
                    </div>

                    <div className="flex items-center gap-5">
                      <svg width="92" height="92" viewBox="0 0 92 92" className="shrink-0">
                        <circle
                          cx="46"
                          cy="46"
                          r="36"
                          fill="none"
                          stroke="#1e293b"
                          strokeWidth="8"
                        />
                        <circle
                          cx="46"
                          cy="46"
                          r="36"
                          fill="none"
                          stroke={
                            activeSeoScore.totalScore >= 75
                              ? '#16a34a'
                              : activeSeoScore.totalScore >= 55
                              ? '#d97706'
                              : '#dc2626'
                          }
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={scoreStrokeDash}
                          strokeDashoffset={scoreDashOffset}
                          transform="rotate(-90 46 46)"
                        />
                        <text
                          x="46"
                          y="51"
                          textAnchor="middle"
                          className="fill-white text-lg font-bold font-mono"
                        >
                          {activeSeoScore.totalScore}
                        </text>
                      </svg>
                      <div className="space-y-1.5 text-xs">
                        <div className="text-slate-300 font-mono tabular-nums">
                          Actionable: {activeSeoScore.actionableScore}/50
                        </div>
                        <div className="text-slate-300 font-mono tabular-nums">
                          Performance: {activeSeoScore.performanceScore}/50
                        </div>
                        <div className="text-slate-400">
                          Tripled keywords: {activeSeoScore.tripledKeywords.length}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab('seo_editor')}
                      className="w-full py-2 px-3 rounded-lg border border-slate-700 hover:border-blue-500 text-xs font-medium text-slate-200 transition-colors"
                    >
                      Open SEO Optimizer
                    </button>
                  </section>
                </div>

                {/* Compare Views 24h Velocity */}
                <section className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-white">Compare Views · First 24 Hours</h2>
                      <p className="text-xs text-slate-400">
                        Benchmark your latest upload against your channel average and top rival video.
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="text-blue-400">Your Video</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-300">Channel Avg</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-400">Competitor Top</span>
                    </div>
                  </div>
                  <svg viewBox="0 0 540 165" className="w-full h-44 block">
                    {[24, 64, 104, 140].map((y) => (
                      <line key={y} x1="0" y1={y} x2="520" y2={y} stroke="#1e293b" strokeWidth="1" />
                    ))}
                    <polyline
                      points={buildComparePoints('competitorTop')}
                      fill="none"
                      stroke="#d97706"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                    <polyline
                      points={buildComparePoints('yourVideo')}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                    />
                    <polyline
                      points={buildComparePoints('channelAvg')}
                      fill="none"
                      stroke="#64748b"
                      strokeWidth="2"
                    />
                    {COMPARE_VIEWS_24H.map((p, idx) => {
                      const x = (idx / (COMPARE_VIEWS_24H.length - 1)) * 520;
                      return (
                        <text
                          key={p.hourLabel}
                          x={x}
                          y="158"
                          textAnchor="middle"
                          className="fill-slate-500 text-[10px] font-mono"
                        >
                          {p.hourLabel}
                        </text>
                      );
                    })}
                  </svg>
                </section>
              </>
            )}

            {/* 2. DAILY IDEAS */}
            {activeTab === 'daily_ideas' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">Daily Video Ideas</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Personalized concepts scored by view prediction for {channelProfile.niche}.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#11151d] border border-slate-800">
                      {(['pending', 'saved', 'dismissed'] as const).map((status) => (
                        <button
                          key={status}
                          onClick={() => setIdeaFilter(status)}
                          className={`px-3 py-1 rounded-md text-xs font-medium capitalize whitespace-nowrap ${
                            ideaFilter === status
                              ? 'bg-slate-800 text-white'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {status} ({ideas.filter((i) => i.status === status).length})
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={handleGenerateDailyIdeas}
                      disabled={isLoadingIdeas}
                      className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      {isLoadingIdeas ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>Generate Fresh Ideas</span>
                    </button>
                  </div>
                </div>

                {ideasError && (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{ideasError}</span>
                  </div>
                )}

                <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl bg-[#11151d]">
                  {ideas.filter((i) => i.status === ideaFilter).length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      No ideas in this view yet. Generate fresh ideas or switch filter tabs.
                    </div>
                  ) : (
                    ideas
                      .filter((i) => i.status === ideaFilter)
                      .map((idea) => (
                        <div
                          key={idea.id}
                          className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                              <span
                                className={
                                  idea.prediction === 'Very High'
                                    ? 'text-emerald-400 font-semibold'
                                    : idea.prediction === 'High'
                                    ? 'text-blue-400 font-semibold'
                                    : 'text-amber-400 font-semibold'
                                }
                              >
                                {idea.prediction} potential
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{idea.predictedViewsRange} est. views</span>
                              <span aria-hidden="true">·</span>
                              <span>{idea.format === 'shorts' ? 'Short' : 'Long-form'}</span>
                            </div>
                            <div className="text-sm font-semibold text-white">{idea.title}</div>
                            <p className="text-xs text-slate-400">{idea.hookSummary}</p>
                            <div className="text-xs text-slate-500">
                              Target keyword: <span className="text-slate-300 font-mono">{idea.targetKeyword}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => handleSendIdeaToDraft(idea)}
                              className="px-3 py-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 text-xs font-medium whitespace-nowrap"
                            >
                              Send to SEO
                            </button>
                            {idea.status !== 'saved' && (
                              <button
                                onClick={() => handleIdeaStatus(idea.id, 'saved')}
                                className="p-2 rounded-lg border border-slate-700 hover:border-emerald-500/60 text-slate-300 hover:text-emerald-400"
                                title="Save idea"
                              >
                                <Bookmark className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {idea.status !== 'dismissed' && (
                              <button
                                onClick={() => handleIdeaStatus(idea.id, 'dismissed')}
                                className="p-2 rounded-lg border border-slate-700 hover:border-rose-500/60 text-slate-300 hover:text-rose-400"
                                title="Dismiss idea"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}

            {/* 3. KEYWORD RESEARCH */}
            {activeTab === 'keywords' && (
              <div className="space-y-5">
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex flex-1 gap-2 max-w-xl">
                    <input
                      type="text"
                      value={keywordSeed}
                      onChange={(e) => setKeywordSeed(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddKeywordSearch()}
                      placeholder="Research any keyword, phrase, or question..."
                      className="flex-1 rounded-lg border border-slate-800 bg-[#11151d] px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                    <button
                      onClick={handleAddKeywordSearch}
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap"
                    >
                      Explore Keyword
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#11151d] border border-slate-800">
                      {(['all', 'related', 'matching', 'question', 'rising'] as const).map((k) => (
                        <button
                          key={k}
                          onClick={() => setKeywordFilter(k)}
                          className={`px-2.5 py-1 rounded text-xs font-medium capitalize whitespace-nowrap ${
                            keywordFilter === k
                              ? 'bg-slate-800 text-white'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {k}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() =>
                        exportRowsToCsv(
                          'trueartavatarvdq-keywords.csv',
                          ['Keyword', 'Type', 'Volume', 'Competition', 'Score', '30D Trend %', 'Avg Top Views', 'CPC USD'],
                          filteredKeywords.map((k) => [
                            k.term,
                            k.kind,
                            k.searchVolume,
                            k.competitionScore,
                            k.overallScore,
                            k.trendDeltaPct,
                            k.avgTopViews,
                            k.cpcEstimateUsd,
                          ])
                        )
                      }
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-[#11151d] hover:bg-slate-800 text-xs text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#11151d]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs text-slate-400">
                        <th className="py-3 px-4 font-medium">Keyword</th>
                        <th className="py-3 px-3 font-medium">Segment</th>
                        <th className="py-3 px-3 font-medium text-right">
                          <button
                            onClick={() => setKeywordSort('searchVolume')}
                            className="hover:text-white"
                          >
                            Volume
                          </button>
                        </th>
                        <th className="py-3 px-3 font-medium text-right">
                          <button
                            onClick={() => setKeywordSort('competitionScore')}
                            className="hover:text-white"
                          >
                            Competition
                          </button>
                        </th>
                        <th className="py-3 px-3 font-medium text-right">
                          <button
                            onClick={() => setKeywordSort('overallScore')}
                            className="hover:text-white"
                          >
                            Score
                          </button>
                        </th>
                        <th className="py-3 px-3 font-medium text-right">
                          <button
                            onClick={() => setKeywordSort('trendDeltaPct')}
                            className="hover:text-white"
                          >
                            30D Trend
                          </button>
                        </th>
                        <th className="py-3 px-3 font-medium text-right">CPC</th>
                        <th className="py-3 px-4 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-xs">
                      {filteredKeywords.map((kw) => (
                        <tr key={kw.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-3 px-4 font-medium text-white">{kw.term}</td>
                          <td className="py-3 px-3 text-slate-400 capitalize">{kw.kind}</td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-200">
                            {kw.searchVolume.toLocaleString()}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            <span
                              className={
                                kw.competitionScore <= 35
                                  ? 'text-emerald-400'
                                  : kw.competitionScore <= 55
                                  ? 'text-amber-400'
                                  : 'text-rose-400'
                              }
                            >
                              {kw.competitionScore}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold">
                            <span
                              className={
                                kw.overallScore >= 75
                                  ? 'text-emerald-400'
                                  : kw.overallScore >= 60
                                  ? 'text-blue-400'
                                  : 'text-amber-400'
                              }
                            >
                              {kw.overallScore}/100
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-400">
                            +{kw.trendDeltaPct}%
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-300">
                            ${kw.cpcEstimateUsd.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => handleAddTagToDraft(kw.term)}
                              className="text-blue-400 hover:text-blue-300 font-medium whitespace-nowrap"
                            >
                              + Add Tag
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. OUTLIERS & VPH */}
            {activeTab === 'outliers' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="text"
                      value={outlierSearch}
                      onChange={(e) => setOutlierSearch(e.target.value)}
                      placeholder="Filter outliers by topic or channel..."
                      className="rounded-lg border border-slate-800 bg-[#11151d] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 w-64"
                    />
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#11151d] border border-slate-800">
                      {(['all', 'longform', 'shorts'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          onClick={() => setOutlierFormat(fmt)}
                          className={`px-2.5 py-1 rounded text-xs font-medium capitalize whitespace-nowrap ${
                            outlierFormat === fmt
                              ? 'bg-slate-800 text-white'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {fmt === 'all' ? 'All Formats' : fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <label className="flex items-center gap-2 text-slate-400">
                      <span>Min Outlier:</span>
                      <input
                        type="range"
                        min={2}
                        max={10}
                        step={0.5}
                        value={outlierMinMult}
                        onChange={(e) => setOutlierMinMult(Number(e.target.value))}
                        className="w-24 accent-blue-500"
                      />
                      <span className="font-mono tabular-nums text-white">{outlierMinMult}x</span>
                    </label>
                    <select
                      value={outlierSort}
                      onChange={(e) => setOutlierSort(e.target.value as any)}
                      className="rounded-lg border border-slate-800 bg-[#11151d] px-2.5 py-1.5 text-xs text-slate-200"
                    >
                      <option value="outlierMultiplier">Sort: Outlier Score</option>
                      <option value="vph">Sort: Views Per Hour</option>
                      <option value="views">Sort: Total Views</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredOutliers.map((video) => (
                    <div
                      key={video.id}
                      className="rounded-xl border border-slate-800 bg-[#11151d] overflow-hidden flex flex-col"
                    >
                      <div
                        className="h-36 p-4 flex flex-col justify-between"
                        style={{
                          background: `linear-gradient(135deg, ${video.accentFrom}, ${video.accentTo})`,
                        }}
                      >
                        <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                          <span className="text-emerald-300 font-bold">
                            {video.outlierMultiplier.toFixed(1)}x outlier
                          </span>
                          <span className="text-slate-200">{video.durationLabel}</span>
                        </div>
                        <div className="text-sm font-bold text-white leading-snug line-clamp-2">
                          {video.title}
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-xs text-slate-300 font-medium">
                            {video.channelName} · {formatCompactNumber(video.channelSubs)} subs
                          </div>
                          <div className="text-xs text-slate-400 font-mono tabular-nums">
                            {formatCompactNumber(video.views)} views · {video.vph.toLocaleString()} VPH ·{' '}
                            {video.publishedHoursAgo}h ago
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                          <span className="text-slate-400">{video.category}</span>
                          <button
                            onClick={() => {
                              setInspectedOutlier(video);
                              setActiveTab('tag_inspector');
                            }}
                            className="text-blue-400 hover:text-blue-300 font-medium"
                          >
                            Inspect Tags
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. SEO OPTIMIZER & BULK EDITOR */}
            {activeTab === 'seo_editor' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Left Editor */}
                <div className="xl:col-span-7 space-y-5">
                  <div className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm font-semibold text-white">Real-Time SEO Editor</h2>
                      <select
                        value={activeDraft.id}
                        onChange={(e) => setSelectedDraftId(e.target.value)}
                        className="rounded-lg border border-slate-700 bg-[#0d1017] px-3 py-1.5 text-xs text-slate-200 max-w-xs"
                      >
                        {drafts.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.status}: {d.title.slice(0, 38)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label className="text-slate-300">Focus Keyword</label>
                        <span className="text-slate-400 font-mono">
                          Tripled matches: {activeSeoScore.tripledKeywords.length}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={activeDraft.targetKeyword}
                        onChange={(e) => updateActiveDraft({ targetKeyword: e.target.value })}
                        className="w-full rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label className="text-slate-300">Video Title</label>
                        <span
                          className={`font-mono tabular-nums ${
                            activeDraft.title.length >= 35 && activeDraft.title.length <= 65
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {activeDraft.title.length}/65 chars
                        </span>
                      </div>
                      <input
                        type="text"
                        value={activeDraft.title}
                        onChange={(e) => updateActiveDraft({ title: e.target.value })}
                        className="w-full rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label className="text-slate-300">Description & Chapters</label>
                        <span className="font-mono tabular-nums text-slate-400">
                          {activeDraft.description.length} chars
                        </span>
                      </div>
                      <textarea
                        rows={6}
                        value={activeDraft.description}
                        onChange={(e) => updateActiveDraft({ description: e.target.value })}
                        className="w-full rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="flex flex-wrap gap-5 text-xs text-slate-300">
                      {(
                        [
                          { key: 'chaptersPresent', label: '00:00 Chapters' },
                          { key: 'hasEndScreen', label: 'End Screen' },
                          { key: 'hasCards', label: 'Info Cards' },
                          { key: 'hasCaptions', label: 'Captions / SRT' },
                          { key: 'hasPinnedComment', label: 'Pinned Comment' },
                        ] as const
                      ).map((opt) => (
                        <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={activeDraft[opt.key]}
                            onChange={(e) => updateActiveDraft({ [opt.key]: e.target.checked })}
                            className="accent-blue-500"
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Bulk SEO Tool */}
                  <div className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-blue-400" />
                      <h2 className="text-sm font-semibold text-white">Bulk SEO Template Updater</h2>
                    </div>

                    <div className="space-y-1.5">
                      {drafts.map((d) => (
                        <label
                          key={d.id}
                          className="flex items-center justify-between gap-3 py-2 border-b border-slate-800/60 text-xs cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={bulkSelectedIds.includes(d.id)}
                              onChange={(e) =>
                                setBulkSelectedIds((prev) =>
                                  e.target.checked
                                    ? [...prev, d.id]
                                    : prev.filter((id) => id !== d.id)
                                )
                              }
                              className="accent-blue-500"
                            />
                            <span className="text-white truncate">{d.title}</span>
                          </div>
                          <span className="text-slate-400 font-mono shrink-0">
                            {calculateSeoScore(d).totalScore}/100
                          </span>
                        </label>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={bulkTagInput}
                        onChange={(e) => setBulkTagInput(e.target.value)}
                        placeholder="Tags to append (comma separated)..."
                        className="rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        value={bulkDescFooter}
                        onChange={(e) => setBulkDescFooter(e.target.value)}
                        placeholder="Description footer template..."
                        className="rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <button
                      onClick={handleApplyBulkSeo}
                      disabled={bulkSelectedIds.length === 0}
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold"
                    >
                      Apply to {bulkSelectedIds.length} Selected Video(s)
                    </button>
                  </div>
                </div>

                {/* Right Live SEO Scorecard */}
                <div className="xl:col-span-5 rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4 h-fit">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h2 className="text-sm font-semibold text-white">SEO Scorecard Breakdown</h2>
                      <p className="text-xs text-slate-400 font-mono tabular-nums">
                        Actionable {activeSeoScore.actionableScore}/50 · Performance{' '}
                        {activeSeoScore.performanceScore}/50
                      </p>
                    </div>
                    <div
                      className={`text-2xl font-bold font-mono tabular-nums ${
                        activeSeoScore.totalScore >= 75
                          ? 'text-emerald-400'
                          : activeSeoScore.totalScore >= 55
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {activeSeoScore.totalScore}
                    </div>
                  </div>

                  <div className="divide-y divide-slate-800/70">
                    {activeSeoScore.checks.map((check) => (
                      <div key={check.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="text-xs font-medium text-white">{check.label}</div>
                          <div className="text-[11px] text-slate-400">{check.recommendation}</div>
                        </div>
                        <div
                          className={`text-xs font-mono tabular-nums shrink-0 font-semibold ${
                            check.passed ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {check.points}/{check.maxPoints}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. TAG INSPECTOR */}
            {activeTab === 'tag_inspector' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <section className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-white">Your Active Video Tags</h2>
                      <p className="text-xs text-slate-400 font-mono tabular-nums">
                        {activeDraft.tags.length} tags · {tagCharCount}/500 characters
                      </p>
                    </div>
                    <button
                      onClick={() => copyText('mytags', activeDraft.tags.join(', '))}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs text-slate-200 flex items-center gap-1.5"
                    >
                      {copiedKey === 'mytags' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copy All</span>
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAddTagToDraft(newTagInput);
                      setNewTagInput('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      placeholder="Add new tag..."
                      className="flex-1 rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </form>

                  <div className="divide-y divide-slate-800/70">
                    {activeDraft.tags.map((tag, idx) => (
                      <div key={tag} className="py-2.5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono tabular-nums text-slate-500 w-5">
                            {idx + 1}.
                          </span>
                          <span className="text-slate-100">{tag}</span>
                        </div>
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="text-slate-500 hover:text-rose-400"
                          title="Remove tag"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-white">Competitor Tag Inspector</h2>
                      <p className="text-xs text-slate-400 truncate">
                        {inspectedOutlier.channelName} · {inspectedOutlier.title}
                      </p>
                    </div>
                    <select
                      value={inspectedOutlier.id}
                      onChange={(e) => {
                        const found = INITIAL_OUTLIERS.find((o) => o.id === e.target.value);
                        if (found) setInspectedOutlier(found);
                      }}
                      className="rounded-lg border border-slate-700 bg-[#0d1017] px-2.5 py-1.5 text-xs text-slate-200 max-w-[200px]"
                    >
                      {INITIAL_OUTLIERS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.channelName} ({o.outlierMultiplier}x)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="divide-y divide-slate-800/70">
                    {inspectedOutlier.tags.map((tag) => {
                      const alreadyAdded = activeDraft.tags.some(
                        (t) => t.toLowerCase() === tag.toLowerCase()
                      );
                      return (
                        <div key={tag} className="py-2.5 flex items-center justify-between text-xs">
                          <span className="text-slate-100">{tag}</span>
                          <button
                            onClick={() => handleAddTagToDraft(tag)}
                            disabled={alreadyAdded}
                            className={`font-medium ${
                              alreadyAdded
                                ? 'text-emerald-400'
                                : 'text-blue-400 hover:text-blue-300'
                            }`}
                          >
                            {alreadyAdded ? 'Added' : '+ Copy to Draft'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* 7. THUMBNAIL MAKER */}
            {activeTab === 'thumbnails' && (
              <VdqThumbnailComposer
                defaultTitle={activeDraft.title}
                channelName={channelProfile.name}
              />
            )}

            {/* 8. AI SCRIPT & CONTENT PACK */}
            {activeTab === 'ai_pack' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      AI Title, Hook, Description & Script Packager
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Generate click-optimized metadata and retention-structured script outlines in one pass.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={aiTopic}
                      onChange={(e) => setAiTopic(e.target.value)}
                      placeholder="Enter your next video topic or working title..."
                      className="flex-1 rounded-lg border border-slate-800 bg-[#0d1017] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                    <button
                      onClick={handleGenerateContentPack}
                      disabled={aiPackLoading}
                      className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      {aiPackLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      <span>Generate Package</span>
                    </button>
                  </div>

                  {aiPackError && (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{aiPackError}</span>
                    </div>
                  )}
                </div>

                {aiPackResult && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <section className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                      <h3 className="text-sm font-semibold text-white">High-CTR Title Variants</h3>
                      <div className="divide-y divide-slate-800/70">
                        {aiPackResult.titles.map((title, idx) => (
                          <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                            <span className="text-slate-100">{title}</span>
                            <button
                              onClick={() => updateActiveDraft({ title })}
                              className="text-blue-400 hover:text-blue-300 whitespace-nowrap shrink-0"
                            >
                              Use Title
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-slate-800">
                        <h3 className="text-sm font-semibold text-white mb-2">0–5s Opening Hook</h3>
                        <p className="text-xs text-slate-300 leading-relaxed">{aiPackResult.hook}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-800">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-sm font-semibold text-white">Recommended Tags</h3>
                          <button
                            onClick={() => updateActiveDraft({ tags: aiPackResult.tags })}
                            className="text-xs text-blue-400 hover:text-blue-300"
                          >
                            Apply All Tags
                          </button>
                        </div>
                        <p className="text-xs text-slate-300 font-mono">
                          {aiPackResult.tags.join(', ')}
                        </p>
                      </div>
                    </section>

                    <section className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">SEO Description & Chapters</h3>
                        <button
                          onClick={() => updateActiveDraft({ description: aiPackResult.description })}
                          className="text-xs text-blue-400 hover:text-blue-300"
                        >
                          Apply to Draft
                        </button>
                      </div>
                      <pre className="rounded-lg border border-slate-800 bg-[#0d1017] p-3 text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                        {aiPackResult.description}
                      </pre>

                      <div className="pt-2 border-t border-slate-800">
                        <h3 className="text-sm font-semibold text-white mb-2">Script Outline</h3>
                        <pre className="rounded-lg border border-slate-800 bg-[#0d1017] p-3 text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                          {aiPackResult.scriptOutline}
                        </pre>
                      </div>
                    </section>
                  </div>
                )}
              </div>
            )}

            {/* 9. AI COACH & COMMENT REPLIES */}
            {activeTab === 'coach_replies' && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <section className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">AI Growth Coach</h2>
                    <p className="text-xs text-slate-400">
                      Ask channel-specific strategy questions about CTR, retention, or topic fit.
                    </p>
                  </div>

                  <form onSubmit={handleAskCoach} className="space-y-3">
                    <textarea
                      rows={3}
                      value={coachQuestion}
                      onChange={(e) => setCoachQuestion(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={coachLoading}
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      {coachLoading ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <TrendingUp className="w-3.5 h-3.5" />
                      )}
                      <span>Ask Coach</span>
                    </button>
                  </form>

                  {coachError && (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                      {coachError}
                    </div>
                  )}

                  {coachAnswer && (
                    <div className="rounded-lg border border-slate-800 bg-[#0d1017] p-4 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {coachAnswer}
                    </div>
                  )}
                </section>

                <section className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Comment Reply Composer</h2>
                    <p className="text-xs text-slate-400">
                      Generate authentic replies that keep viewers commenting back.
                    </p>
                  </div>

                  <textarea
                    rows={3}
                    value={viewerComment}
                    onChange={(e) => setViewerComment(e.target.value)}
                    placeholder="Paste a viewer comment..."
                    className="w-full rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />

                  <button
                    onClick={handleGenerateReplies}
                    disabled={replyLoading}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    {replyLoading ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <MessageSquare className="w-3.5 h-3.5" />
                    )}
                    <span>Draft 3 Replies</span>
                  </button>

                  {replyError && (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                      {replyError}
                    </div>
                  )}

                  <div className="divide-y divide-slate-800/70">
                    {replyOptions.map((opt, idx) => (
                      <div key={idx} className="py-3 flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-[11px] font-semibold text-blue-400">{opt.tone}</div>
                          <div className="text-xs text-slate-200 leading-relaxed">{opt.text}</div>
                        </div>
                        <button
                          onClick={() => copyText(`rep-${idx}`, opt.text)}
                          className="shrink-0 text-xs text-slate-400 hover:text-white"
                        >
                          {copiedKey === `rep-${idx}` ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* 10. CHANNEL AUDIT */}
            {activeTab === 'audit' && (
              <div className="space-y-5">
                <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">Channel Health Audit</h2>
                    <p className="text-xs text-slate-400">
                      Diagnostics across click-through rate, retention, metadata hygiene, and cadence.
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      exportRowsToCsv(
                        'trueartavatarvdq-channel-audit.csv',
                        ['Area', 'Status', 'Current', 'Benchmark', 'Insight', 'Recommended Action'],
                        auditReport.map((a) => [
                          a.area,
                          a.status,
                          a.currentValue,
                          a.benchmark,
                          a.insight,
                          a.action,
                        ])
                      )
                    }
                    className="px-3.5 py-2 rounded-lg border border-slate-700 bg-[#11151d] hover:bg-slate-800 text-xs text-slate-200 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Audit CSV</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#11151d]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs text-slate-400">
                        <th className="py-3 px-4 font-medium">Diagnostic Area</th>
                        <th className="py-3 px-3 font-medium">Status</th>
                        <th className="py-3 px-3 font-medium text-right">Current</th>
                        <th className="py-3 px-3 font-medium text-right">Benchmark</th>
                        <th className="py-3 px-4 font-medium">Next Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-xs">
                      {auditReport.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-800/25">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-white">{row.area}</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">{row.insight}</div>
                          </td>
                          <td className="py-3.5 px-3">
                            <span
                              className={
                                row.status === 'Healthy'
                                  ? 'text-emerald-400 font-semibold'
                                  : row.status === 'Warning'
                                  ? 'text-amber-400 font-semibold'
                                  : 'text-rose-400 font-semibold'
                              }
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono tabular-nums text-white">
                            {row.currentValue}
                          </td>
                          <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-400">
                            {row.benchmark}
                          </td>
                          <td className="py-3.5 px-4 text-slate-300">{row.action}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 11. COMPETITOR TRACKING */}
            {activeTab === 'competitors' && (
              <div className="space-y-5">
                <form
                  onSubmit={handleAddCompetitor}
                  className="rounded-xl border border-slate-800 bg-[#11151d] p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
                >
                  <input
                    type="text"
                    value={newCompName}
                    onChange={(e) => setNewCompName(e.target.value)}
                    placeholder="Channel name..."
                    className="rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="text"
                    value={newCompHandle}
                    onChange={(e) => setNewCompHandle(e.target.value)}
                    placeholder="@handle"
                    className="rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="number"
                    min={100}
                    value={newCompSubs}
                    onChange={(e) => setNewCompSubs(e.target.value)}
                    placeholder="Subscribers"
                    className="rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Track Competitor</span>
                  </button>
                </form>

                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#11151d]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs text-slate-400">
                        <th className="py-3 px-4 font-medium">Channel</th>
                        <th className="py-3 px-3 font-medium text-right">Subscribers</th>
                        <th className="py-3 px-3 font-medium text-right">Monthly Views</th>
                        <th className="py-3 px-3 font-medium text-right">Uploads/Mo</th>
                        <th className="py-3 px-3 font-medium text-right">Avg VPH</th>
                        <th className="py-3 px-4 font-medium">Top Breakout Video</th>
                        <th className="py-3 px-3 font-medium text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-xs">
                      {competitors.map((comp) => (
                        <tr key={comp.id} className="hover:bg-slate-800/25">
                          <td className="py-3 px-4">
                            <div className="font-semibold text-white">{comp.name}</div>
                            <div className="text-[11px] text-slate-400">{comp.handle}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-white">
                            {formatCompactNumber(comp.subscribers)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            <div className="text-slate-100">
                              {formatCompactNumber(comp.monthlyViews)}
                            </div>
                            <div className="text-[11px] text-emerald-400">
                              +{comp.monthlyViewsDeltaPct.toFixed(1)}%
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-300">
                            {comp.uploadsPerMonth}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-blue-400">
                            {comp.avgVph}
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-slate-200 truncate max-w-[260px]">
                              {comp.topRecentVideo}
                            </div>
                            <div className="text-[11px] font-mono text-emerald-400">
                              {comp.topVideoMultiplier.toFixed(1)}x outlier
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={() =>
                                setCompetitors((prev) => prev.filter((c) => c.id !== comp.id))
                              }
                              className="text-slate-500 hover:text-rose-400"
                              title="Remove competitor"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 12. BEST TIME TO POST & SUBSCRIBER MILESTONES */}
            {activeTab === 'timing' && (
              <div className="space-y-6">
                <section className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-white">Best Time to Post Heatmap</h2>
                      <p className="text-xs text-slate-400">
                        Audience activity intensity across the week (publish 1–2 hours prior to peak blocks).
                      </p>
                    </div>
                    <div className="text-xs font-mono text-emerald-400">
                      Top slot: {topPublishWindows[0].day} {topPublishWindows[0].time} (
                      {topPublishWindows[0].score}% active)
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <div className="min-w-[680px] space-y-1.5">
                      <div className="grid grid-cols-[52px_repeat(12,minmax(0,1fr))] gap-1 text-[10px] font-mono text-slate-500 text-center">
                        <div />
                        {TIME_BLOCKS.map((t) => (
                          <div key={t}>{t}</div>
                        ))}
                      </div>
                      {BEST_TIME_MATRIX.map((row, dIdx) => (
                        <div
                          key={DAYS_OF_WEEK[dIdx]}
                          className="grid grid-cols-[52px_repeat(12,minmax(0,1fr))] gap-1 items-center"
                        >
                          <div className="text-xs text-slate-400 font-medium">
                            {DAYS_OF_WEEK[dIdx]}
                          </div>
                          {row.map((val, tIdx) => {
                            const alpha = Math.max(0.08, val / 100);
                            return (
                              <div
                                key={`${dIdx}-${tIdx}`}
                                title={`${DAYS_OF_WEEK[dIdx]} ${TIME_BLOCKS[tIdx]}: ${val}% audience active`}
                                className="h-8 rounded flex items-center justify-center text-[10px] font-mono tabular-nums"
                                style={{
                                  backgroundColor: `rgba(59, 130, 246, ${alpha.toFixed(2)})`,
                                  color: val >= 65 ? '#ffffff' : '#94a3b8',
                                }}
                              >
                                {val}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    {topPublishWindows.map((win, idx) => (
                      <div
                        key={`${win.day}-${win.time}`}
                        className="border-t border-slate-800 pt-2.5 text-xs"
                      >
                        <div className="text-slate-400">Window #{idx + 1}</div>
                        <div className="font-mono tabular-nums text-white font-semibold mt-0.5">
                          {win.day} · {win.time} ({win.score}% peak)
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Subscriber Milestone Predictor */}
                <section className="rounded-xl border border-slate-800 bg-[#11151d] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-white">
                        Subscriber Milestone Predictor
                      </h2>
                      <p className="text-xs text-slate-400">
                        Adjust your subscriber count and daily net gain to forecast upcoming milestones.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <label className="flex items-center gap-2 text-slate-400">
                        <span>Current:</span>
                        <input
                          type="number"
                          min={0}
                          value={channelProfile.subscribers}
                          onChange={(e) =>
                            setChannelProfile((prev) => ({
                              ...prev,
                              subscribers: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="w-28 rounded border border-slate-700 bg-[#0d1017] px-2.5 py-1 font-mono text-white"
                        />
                      </label>
                      <label className="flex items-center gap-2 text-slate-400">
                        <span>Daily gain:</span>
                        <input
                          type="number"
                          min={0}
                          value={channelProfile.dailySubGain}
                          onChange={(e) =>
                            setChannelProfile((prev) => ({
                              ...prev,
                              dailySubGain: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="w-24 rounded border border-slate-700 bg-[#0d1017] px-2.5 py-1 font-mono text-white"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[25000, 50000, 100000, 1000000].map((target) => {
                      const pct = Math.min(100, Math.round((channelProfile.subscribers / target) * 100));
                      return (
                        <div
                          key={target}
                          className="border-t border-slate-800 pt-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono tabular-nums text-white font-semibold">
                              {formatCompactNumber(target)} subs
                            </span>
                            <span className="font-mono tabular-nums text-slate-400">{pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-blue-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {estimateMilestoneDate(
                              channelProfile.subscribers,
                              channelProfile.dailySubGain,
                              target
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default TrueArtAvatarVdqStudio;
