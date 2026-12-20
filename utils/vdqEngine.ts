export type VdqFormat = 'all' | 'longform' | 'shorts';

export interface KeywordRecord {
  id: string;
  term: string;
  searchVolume: number; // monthly searches
  competitionScore: number; // 0 (low) - 100 (very high)
  overallScore: number; // computed 0 - 100
  trendDeltaPct: number; // 30-day velocity %
  kind: 'seed' | 'related' | 'matching' | 'question' | 'rising';
  avgTopViews: number;
  cpcEstimateUsd: number;
}

export interface DailyIdea {
  id: string;
  title: string;
  niche: string;
  format: 'longform' | 'shorts';
  prediction: 'Very High' | 'High' | 'Medium' | 'Low';
  predictedViewsRange: string;
  hookSummary: string;
  targetKeyword: string;
  status: 'pending' | 'saved' | 'dismissed';
  createdAt: string;
}

export interface OutlierVideo {
  id: string;
  title: string;
  channelName: string;
  channelSubs: number;
  category: string;
  format: 'longform' | 'shorts';
  views: number;
  channelAvgViews: number;
  outlierMultiplier: number;
  vph: number; // Views Per Hour
  publishedHoursAgo: number;
  durationLabel: string;
  engagementRatePct: number;
  tags: string[];
  accentFrom: string;
  accentTo: string;
}

export interface VideoSeoDraft {
  id: string;
  title: string;
  description: string;
  tags: string[];
  targetKeyword: string;
  chaptersPresent: boolean;
  hasEndScreen: boolean;
  hasCards: boolean;
  hasPinnedComment: boolean;
  hasCaptions: boolean;
  status: 'Published' | 'Scheduled' | 'Draft';
  views: number;
  vph: number;
  ctrPct: number;
  avgRetentionPct: number;
  publishedAt: string;
}

export interface SeoCheckItem {
  id: string;
  label: string;
  category: 'Actionable' | 'Performance';
  passed: boolean;
  points: number;
  maxPoints: number;
  recommendation: string;
}

export interface SeoScoreBreakdown {
  totalScore: number; // 0-100
  actionableScore: number; // 0-50
  performanceScore: number; // 0-50
  checks: SeoCheckItem[];
  tripledKeywords: string[];
}

export interface CompetitorChannel {
  id: string;
  name: string;
  handle: string;
  niche: string;
  subscribers: number;
  monthlyViews: number;
  monthlyViewsDeltaPct: number;
  uploadsPerMonth: number;
  avgViewsPerVideo: number;
  avgVph: number;
  topRecentVideo: string;
  topVideoMultiplier: number;
}

export interface AuditMetricItem {
  id: string;
  area: string;
  status: 'Healthy' | 'Warning' | 'Action Needed';
  currentValue: string;
  benchmark: string;
  insight: string;
  action: string;
}

export interface ChannelSeriesPoint {
  label: string;
  views: number;
  subscribers: number;
  watchHours: number;
}

export interface CompareViewsPoint {
  hourLabel: string;
  yourVideo: number;
  channelAvg: number;
  competitorTop: number;
}

export interface ThumbnailConfig {
  headline: string;
  subline: string;
  badgeText: string;
  presetTheme: 'slate_blue' | 'crimson_alert' | 'emerald_growth' | 'amber_bold' | 'midnight_indigo';
  layout: 'left_text' | 'center_bold' | 'split_contrast';
  accentColor: string;
  showFacePlaceholder: boolean;
  showRuleOfThirds: boolean;
  fontSizeScale: number;
}

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export const INITIAL_KEYWORDS: KeywordRecord[] = [
  {
    id: 'kw-1',
    term: 'youtube automation workflow',
    searchVolume: 94200,
    competitionScore: 34,
    overallScore: 76,
    trendDeltaPct: 42,
    kind: 'seed',
    avgTopViews: 185000,
    cpcEstimateUsd: 4.85,
  },
  {
    id: 'kw-2',
    term: 'how to get more views on youtube shorts',
    searchVolume: 148000,
    competitionScore: 46,
    overallScore: 71,
    trendDeltaPct: 28,
    kind: 'question',
    avgTopViews: 410000,
    cpcEstimateUsd: 2.9,
  },
  {
    id: 'kw-3',
    term: 'youtube seo checklist 2026',
    searchVolume: 41600,
    competitionScore: 26,
    overallScore: 79,
    trendDeltaPct: 86,
    kind: 'rising',
    avgTopViews: 96000,
    cpcEstimateUsd: 5.1,
  },
  {
    id: 'kw-4',
    term: 'high ctr thumbnail design tips',
    searchVolume: 58300,
    competitionScore: 31,
    overallScore: 75,
    trendDeltaPct: 33,
    kind: 'related',
    avgTopViews: 142000,
    cpcEstimateUsd: 3.7,
  },
  {
    id: 'kw-5',
    term: 'best time to upload youtube videos',
    searchVolume: 112400,
    competitionScore: 52,
    overallScore: 63,
    trendDeltaPct: 14,
    kind: 'matching',
    avgTopViews: 268000,
    cpcEstimateUsd: 2.45,
  },
  {
    id: 'kw-6',
    term: 'why do my youtube videos stop getting views',
    searchVolume: 73900,
    competitionScore: 29,
    overallScore: 78,
    trendDeltaPct: 51,
    kind: 'question',
    avgTopViews: 194000,
    cpcEstimateUsd: 3.4,
  },
  {
    id: 'kw-7',
    term: 'faceless youtube niche high rpm',
    searchVolume: 64500,
    competitionScore: 39,
    overallScore: 72,
    trendDeltaPct: 119,
    kind: 'rising',
    avgTopViews: 215000,
    cpcEstimateUsd: 6.2,
  },
  {
    id: 'kw-8',
    term: 'audience retention editing techniques',
    searchVolume: 38200,
    competitionScore: 24,
    overallScore: 81,
    trendDeltaPct: 64,
    kind: 'related',
    avgTopViews: 121000,
    cpcEstimateUsd: 4.15,
  },
  {
    id: 'kw-9',
    term: 'youtube title formula for clicks',
    searchVolume: 29400,
    competitionScore: 22,
    overallScore: 77,
    trendDeltaPct: 47,
    kind: 'matching',
    avgTopViews: 84000,
    cpcEstimateUsd: 3.8,
  },
  {
    id: 'kw-10',
    term: 'youtube algorithm shorts vs long form',
    searchVolume: 51800,
    competitionScore: 37,
    overallScore: 70,
    trendDeltaPct: 74,
    kind: 'rising',
    avgTopViews: 162000,
    cpcEstimateUsd: 3.95,
  },
];

export const INITIAL_DAILY_IDEAS: DailyIdea[] = [
  {
    id: 'idea-1',
    title: 'I Replaced 5 Editing Steps With One Retention Formula (CTR Went Up)',
    niche: 'Creator Growth',
    format: 'longform',
    prediction: 'Very High',
    predictedViewsRange: '85K – 210K',
    hookSummary: 'Open immediately on before/after retention graph inside the first 4 seconds before introducing the editing shift.',
    targetKeyword: 'audience retention editing techniques',
    status: 'pending',
    createdAt: 'Today',
  },
  {
    id: 'idea-2',
    title: 'Stop Uploading At Midnight: Real Audience Heatmap Breakdown',
    niche: 'Channel Strategy',
    format: 'shorts',
    prediction: 'High',
    predictedViewsRange: '45K – 130K',
    hookSummary: 'Myth-bust timing claims with a 7x24 viewer activity matrix and show the exact 2-hour pre-peak window.',
    targetKeyword: 'best time to upload youtube videos',
    status: 'pending',
    createdAt: 'Today',
  },
  {
    id: 'idea-3',
    title: 'Why 80% Of Videos Stall At 200 Views (And The 15-Second Fix)',
    niche: 'YouTube SEO',
    format: 'longform',
    prediction: 'Very High',
    predictedViewsRange: '110K – 290K',
    hookSummary: 'Diagnose early click-through mismatch between thumbnail promise and spoken opening line.',
    targetKeyword: 'why do my youtube videos stop getting views',
    status: 'pending',
    createdAt: 'Today',
  },
  {
    id: 'idea-4',
    title: '3 Thumbnail Layouts That Consistently Beat 8% CTR On Mobile',
    niche: 'Packaging',
    format: 'shorts',
    prediction: 'High',
    predictedViewsRange: '38K – 92K',
    hookSummary: 'Show side-by-side 168px mobile feed previews contrasting cluttered vs 3-word high-contrast overlays.',
    targetKeyword: 'high ctr thumbnail design tips',
    status: 'pending',
    createdAt: 'Today',
  },
  {
    id: 'idea-5',
    title: 'The Complete 2026 Metadata Checklist Before Hitting Publish',
    niche: 'YouTube SEO',
    format: 'longform',
    prediction: 'Medium',
    predictedViewsRange: '18K – 42K',
    hookSummary: 'Rapid walkthrough covering tripled keywords, 00:00 chapters, captions, end screens, and pinned question comment.',
    targetKeyword: 'youtube seo checklist 2026',
    status: 'pending',
    createdAt: 'Today',
  },
];

export const INITIAL_OUTLIERS: OutlierVideo[] = [
  {
    id: 'out-1',
    title: 'The 4-Second Hook Pattern That Doubled My Average View Duration',
    channelName: 'FrameCraft Lab',
    channelSubs: 68400,
    category: 'Creator Education',
    format: 'longform',
    views: 942000,
    channelAvgViews: 82000,
    outlierMultiplier: 11.5,
    vph: 1480,
    publishedHoursAgo: 18,
    durationLabel: '11:42',
    engagementRatePct: 6.4,
    tags: ['retention editing', 'hook formula', 'youtube growth', 'storytelling', 'watch time'],
    accentFrom: '#1e3a5f',
    accentTo: '#0f172a',
  },
  {
    id: 'out-2',
    title: 'Testing 3 Thumbnails For 24 Hours: One Word Changed Everything',
    channelName: 'ClickMetrics Daily',
    channelSubs: 124000,
    category: 'Packaging & Design',
    format: 'longform',
    views: 1280000,
    channelAvgViews: 155000,
    outlierMultiplier: 8.3,
    vph: 2150,
    publishedHoursAgo: 32,
    durationLabel: '09:18',
    engagementRatePct: 5.9,
    tags: ['thumbnail test', 'ctr optimization', 'youtube title', 'ab testing', 'packaging'],
    accentFrom: '#4c1d3d',
    accentTo: '#0f172a',
  },
  {
    id: 'out-3',
    title: '1-Minute SEO Fix For Stuck Tutorials',
    channelName: 'Signal Studio',
    channelSubs: 41200,
    category: 'YouTube SEO',
    format: 'shorts',
    views: 418000,
    channelAvgViews: 39000,
    outlierMultiplier: 10.7,
    vph: 3290,
    publishedHoursAgo: 9,
    durationLabel: '0:54',
    engagementRatePct: 8.2,
    tags: ['youtube seo', 'shorts growth', 'search traffic', 'metadata', 'tags'],
    accentFrom: '#134e4a',
    accentTo: '#0f172a',
  },
  {
    id: 'out-4',
    title: '7 High-RPM Niches With Low Competition Right Now',
    channelName: 'ChannelBench',
    channelSubs: 215000,
    category: 'Monetization',
    format: 'longform',
    views: 1540000,
    channelAvgViews: 260000,
    outlierMultiplier: 5.9,
    vph: 980,
    publishedHoursAgo: 64,
    durationLabel: '14:05',
    engagementRatePct: 4.8,
    tags: ['high rpm niches', 'youtube monetization', 'faceless channel', 'cpm', 'keyword research'],
    accentFrom: '#78350f',
    accentTo: '#0f172a',
  },
  {
    id: 'out-5',
    title: 'Stop Over-Tagging: What Search Actually Reads First',
    channelName: 'IndexPilot',
    channelSubs: 29800,
    category: 'YouTube SEO',
    format: 'shorts',
    views: 196000,
    channelAvgViews: 28000,
    outlierMultiplier: 7.0,
    vph: 840,
    publishedHoursAgo: 26,
    durationLabel: '0:49',
    engagementRatePct: 7.5,
    tags: ['youtube tags', 'search discovery', 'title optimization', 'video metadata'],
    accentFrom: '#312e81',
    accentTo: '#0f172a',
  },
  {
    id: 'out-6',
    title: 'How Small Channels Win Suggested Feeds Against 1M+ Creators',
    channelName: 'RetentionWorks',
    channelSubs: 52600,
    category: 'Channel Strategy',
    format: 'longform',
    views: 584000,
    channelAvgViews: 96000,
    outlierMultiplier: 6.1,
    vph: 1120,
    publishedHoursAgo: 44,
    durationLabel: '12:51',
    engagementRatePct: 6.1,
    tags: ['suggested videos', 'small channel growth', 'browse traffic', 'outlier strategy'],
    accentFrom: '#1e293b',
    accentTo: '#090d16',
  },
];

export const INITIAL_VIDEO_DRAFTS: VideoSeoDraft[] = [
  {
    id: 'vid-1',
    title: 'YouTube SEO Checklist 2026: Rank Higher With This Exact Workflow',
    description:
      'Learn the complete youtube seo checklist 2026 workflow to improve click-through rate, search discovery, and audience retention.\n\n00:00 Hook & Search Audit\n01:20 Target Keyword Research\n03:45 Tripled Keywords Method\n06:10 Packaging & Thumbnail Preview\n08:30 Publish Window Strategy\n\n#YouTubeSEO #ChannelGrowth #CreatorWorkflow',
    tags: [
      'youtube seo checklist 2026',
      'youtube seo',
      'keyword research',
      'get more views',
      'channel growth',
      'metadata optimization',
      'youtube tags',
      'tripled keywords',
    ],
    targetKeyword: 'youtube seo checklist 2026',
    chaptersPresent: true,
    hasEndScreen: true,
    hasCards: true,
    hasPinnedComment: true,
    hasCaptions: true,
    status: 'Published',
    views: 42800,
    vph: 312,
    ctrPct: 7.4,
    avgRetentionPct: 54.2,
    publishedAt: '3 days ago',
  },
  {
    id: 'vid-2',
    title: 'High CTR Thumbnail Design Tips (Mobile Feed Proof)',
    description:
      'Practical high ctr thumbnail design tips that keep text readable on small phone screens.\n\n00:00 Why Thumbnails Fail On Mobile\n02:10 Three-Word Contrast Rule\n04:40 A/B Testing Workflow\n\n#Thumbnails #YouTubeCTR',
    tags: ['high ctr thumbnail design tips', 'thumbnail design', 'youtube ctr', 'packaging'],
    targetKeyword: 'high ctr thumbnail design tips',
    chaptersPresent: true,
    hasEndScreen: false,
    hasCards: true,
    hasPinnedComment: false,
    hasCaptions: true,
    status: 'Scheduled',
    views: 0,
    vph: 0,
    ctrPct: 0,
    avgRetentionPct: 0,
    publishedAt: 'Tomorrow 16:00',
  },
  {
    id: 'vid-3',
    title: 'Why Videos Stall Early',
    description: 'Quick notes on early impressions and retention drop-off.',
    tags: ['youtube views', 'algorithm'],
    targetKeyword: 'why do my youtube videos stop getting views',
    chaptersPresent: false,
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
  },
];

export const INITIAL_COMPETITORS: CompetitorChannel[] = [
  {
    id: 'comp-1',
    name: 'FrameCraft Lab',
    handle: '@framecraftlab',
    niche: 'Creator Education',
    subscribers: 68400,
    monthlyViews: 1420000,
    monthlyViewsDeltaPct: 34.2,
    uploadsPerMonth: 8,
    avgViewsPerVideo: 82000,
    avgVph: 620,
    topRecentVideo: 'The 4-Second Hook Pattern That Doubled AVD',
    topVideoMultiplier: 11.5,
  },
  {
    id: 'comp-2',
    name: 'ClickMetrics Daily',
    handle: '@clickmetricsdaily',
    niche: 'Packaging & Design',
    subscribers: 124000,
    monthlyViews: 2380000,
    monthlyViewsDeltaPct: 18.6,
    uploadsPerMonth: 12,
    avgViewsPerVideo: 155000,
    avgVph: 940,
    topRecentVideo: 'Testing 3 Thumbnails For 24 Hours',
    topVideoMultiplier: 8.3,
  },
  {
    id: 'comp-3',
    name: 'Signal Studio',
    handle: '@signalstudioyt',
    niche: 'YouTube SEO',
    subscribers: 41200,
    monthlyViews: 890000,
    monthlyViewsDeltaPct: 52.8,
    uploadsPerMonth: 16,
    avgViewsPerVideo: 39000,
    avgVph: 480,
    topRecentVideo: '1-Minute SEO Fix For Stuck Tutorials',
    topVideoMultiplier: 10.7,
  },
];

export const CHANNEL_SERIES_30D: ChannelSeriesPoint[] = [
  { label: 'D1', views: 6200, subscribers: 14280, watchHours: 380 },
  { label: 'D5', views: 8900, subscribers: 14520, watchHours: 510 },
  { label: 'D10', views: 11400, subscribers: 14910, watchHours: 640 },
  { label: 'D15', views: 10200, subscribers: 15280, watchHours: 590 },
  { label: 'D20', views: 15800, subscribers: 15940, watchHours: 920 },
  { label: 'D25', views: 18400, subscribers: 16720, watchHours: 1090 },
  { label: 'D30', views: 22900, subscribers: 17480, watchHours: 1340 },
];

export const COMPARE_VIEWS_24H: CompareViewsPoint[] = [
  { hourLabel: '0h', yourVideo: 0, channelAvg: 0, competitorTop: 0 },
  { hourLabel: '1h', yourVideo: 640, channelAvg: 410, competitorTop: 1200 },
  { hourLabel: '3h', yourVideo: 2380, channelAvg: 1420, competitorTop: 4600 },
  { hourLabel: '6h', yourVideo: 6150, channelAvg: 3480, competitorTop: 10900 },
  { hourLabel: '12h', yourVideo: 14200, channelAvg: 7900, competitorTop: 22400 },
  { hourLabel: '18h', yourVideo: 24900, channelAvg: 12600, competitorTop: 34200 },
  { hourLabel: '24h', yourVideo: 36400, channelAvg: 17800, competitorTop: 46800 },
];

export const BEST_TIME_MATRIX: number[][] = [
  // 7 days (Mon-Sun) x 12 two-hour blocks (00:00 -> 22:00) normalized 0-100 audience activity
  [18, 12, 14, 28, 46, 58, 66, 78, 86, 72, 48, 28],
  [16, 11, 15, 31, 49, 62, 70, 82, 91, 76, 52, 30],
  [19, 13, 17, 34, 52, 65, 74, 88, 94, 80, 56, 33],
  [21, 14, 18, 36, 55, 68, 79, 92, 98, 84, 58, 35],
  [24, 16, 20, 38, 56, 71, 82, 95, 92, 79, 64, 42],
  [32, 24, 28, 48, 68, 82, 89, 86, 78, 68, 58, 44],
  [30, 22, 26, 46, 65, 80, 91, 90, 82, 66, 50, 34],
];

export const TIME_BLOCKS = [
  '00:00',
  '02:00',
  '04:00',
  '06:00',
  '08:00',
  '10:00',
  '12:00',
  '14:00',
  '16:00',
  '18:00',
  '20:00',
  '22:00',
];

export function computeOverallKeywordScore(searchVolume: number, competitionScore: number): number {
  const volNorm = Math.min(100, Math.round((Math.log10(Math.max(10, searchVolume)) / 6) * 100));
  const compInverse = Math.max(0, Math.min(100, 100 - competitionScore));
  return Math.max(1, Math.min(100, Math.round(volNorm * 0.56 + compInverse * 0.44)));
}

export function generateKeywordExpansion(seedTerm: string): KeywordRecord[] {
  const clean = seedTerm.trim().toLowerCase() || 'youtube growth';
  const baseVol = 24000 + ((clean.length * 7319) % 110000);
  const templates: Array<{ term: string; kind: KeywordRecord['kind']; volMult: number; comp: number; trend: number }> = [
    { term: clean, kind: 'seed', volMult: 1.0, comp: 42, trend: 22 },
    { term: `${clean} for beginners`, kind: 'matching', volMult: 0.68, comp: 28, trend: 38 },
    { term: `${clean} workflow 2026`, kind: 'rising', volMult: 0.44, comp: 24, trend: 94 },
    { term: `how to improve ${clean}`, kind: 'question', volMult: 0.59, comp: 31, trend: 41 },
    { term: `best ${clean} tools`, kind: 'related', volMult: 0.72, comp: 49, trend: 19 },
    { term: `why ${clean} fails`, kind: 'question', volMult: 0.36, comp: 21, trend: 63 },
    { term: `${clean} checklist`, kind: 'related', volMult: 0.48, comp: 26, trend: 52 },
    { term: `${clean} shorts strategy`, kind: 'rising', volMult: 0.55, comp: 33, trend: 112 },
  ];

  return templates.map((t, idx) => {
    const searchVolume = Math.round(baseVol * t.volMult);
    return {
      id: `gen-kw-${Date.now()}-${idx}`,
      term: t.term,
      searchVolume,
      competitionScore: t.comp,
      overallScore: computeOverallKeywordScore(searchVolume, t.comp),
      trendDeltaPct: t.trend,
      kind: t.kind,
      avgTopViews: Math.round(searchVolume * (1.8 + (idx % 3) * 0.6)),
      cpcEstimateUsd: Number((2.1 + ((clean.length + idx * 7) % 45) / 10).toFixed(2)),
    };
  });
}

export function calculateSeoScore(draft: VideoSeoDraft): SeoScoreBreakdown {
  const titleLower = draft.title.trim().toLowerCase();
  const descLower = draft.description.trim().toLowerCase();
  const targetLower = draft.targetKeyword.trim().toLowerCase();
  const tagsLower = draft.tags.map((t) => t.trim().toLowerCase()).filter(Boolean);

  const hashtags = draft.description.match(/#[a-zA-Z0-9_]+/g) || [];
  const hasChapters = draft.chaptersPresent || /00:00\b/.test(draft.description);
  const titleLen = draft.title.trim().length;
  const tagChars = draft.tags.join(', ').length;

  const tripledKeywords = tagsLower.filter(
    (tag) => tag.length >= 3 && titleLower.includes(tag) && descLower.includes(tag)
  );

  const keywordInTitle = targetLower ? titleLower.includes(targetLower) : false;
  const keywordInDesc = targetLower ? descLower.includes(targetLower) : false;

  const actionableChecks: SeoCheckItem[] = [
    {
      id: 'tag-count',
      label: 'Tag Count (5–15 targeted tags)',
      category: 'Actionable',
      passed: tagsLower.length >= 5 && tagChars <= 500,
      points: tagsLower.length >= 5 ? (tagsLower.length >= 8 && tagChars <= 500 ? 10 : 7) : Math.min(5, tagsLower.length),
      maxPoints: 10,
      recommendation: 'Include 8–12 specific tags within the 500-character YouTube limit.',
    },
    {
      id: 'title-kw',
      label: 'Target Keyword in Title (40–65 chars optimal)',
      category: 'Actionable',
      passed: keywordInTitle && titleLen >= 35 && titleLen <= 70,
      points: (keywordInTitle ? 6 : 0) + (titleLen >= 35 && titleLen <= 70 ? 4 : 2),
      maxPoints: 10,
      recommendation: 'Front-load the primary keyword and keep total title length between 40 and 65 characters.',
    },
    {
      id: 'desc-kw',
      label: 'Keyword in First 200 Chars & Chapters',
      category: 'Actionable',
      passed: keywordInDesc && hasChapters,
      points: (keywordInDesc ? 6 : 0) + (hasChapters ? 4 : 0),
      maxPoints: 10,
      recommendation: 'Weave your focus keyword into the opening two sentences and start chapters at 00:00.',
    },
    {
      id: 'tripled-kw',
      label: 'Tripled Keywords (Title + Description + Tags)',
      category: 'Actionable',
      passed: tripledKeywords.length >= 1,
      points: tripledKeywords.length >= 2 ? 10 : tripledKeywords.length === 1 ? 8 : 0,
      maxPoints: 10,
      recommendation: 'Match at least 1–2 exact phrases across title, description, and tag list.',
    },
    {
      id: 'engagement-meta',
      label: 'End Screens, Cards, Captions & Pinned Comment',
      category: 'Actionable',
      passed: draft.hasEndScreen && draft.hasCards && draft.hasCaptions && draft.hasPinnedComment,
      points:
        (draft.hasEndScreen ? 2.5 : 0) +
        (draft.hasCards ? 2.5 : 0) +
        (draft.hasCaptions ? 2.5 : 0) +
        (draft.hasPinnedComment ? 2.5 : 0),
      maxPoints: 10,
      recommendation: 'Enable captions, add an end screen, and pin a conversation starter comment.',
    },
  ];

  const performanceScore = Math.min(
    50,
    Math.round(
      (hashtags.length > 0 && hashtags.length <= 5 ? 10 : 4) +
        (draft.ctrPct >= 6 ? 15 : draft.ctrPct > 0 ? 10 : 8) +
        (draft.avgRetentionPct >= 50 ? 15 : draft.avgRetentionPct > 0 ? 9 : 8) +
        (draft.vph >= 200 ? 10 : draft.vph > 0 ? 6 : 5)
    )
  );

  const actionableScore = Math.round(actionableChecks.reduce((acc, c) => acc + c.points, 0));

  const performanceChecks: SeoCheckItem[] = [
    {
      id: 'hashtags',
      label: 'Hashtag Hygiene (1–5 hashtags)',
      category: 'Performance',
      passed: hashtags.length >= 1 && hashtags.length <= 5,
      points: hashtags.length >= 1 && hashtags.length <= 5 ? 10 : 4,
      maxPoints: 10,
      recommendation: 'Use 2–4 relevant hashtags at the bottom of your description.',
    },
    {
      id: 'ctr-health',
      label: 'Click-Through Rate Benchmark (>= 6.0%)',
      category: 'Performance',
      passed: draft.ctrPct >= 6 || draft.status !== 'Published',
      points: draft.ctrPct >= 6 ? 15 : draft.ctrPct > 0 ? 10 : 8,
      maxPoints: 15,
      recommendation: 'Run 3-way thumbnail title tests if CTR drops below 5.0%.',
    },
    {
      id: 'retention-health',
      label: 'Average View Duration (>= 50%)',
      category: 'Performance',
      passed: draft.avgRetentionPct >= 50 || draft.status !== 'Published',
      points: draft.avgRetentionPct >= 50 ? 15 : draft.avgRetentionPct > 0 ? 9 : 8,
      maxPoints: 15,
      recommendation: 'Trim intro preamble and trigger a visual reset inside the first 15 seconds.',
    },
    {
      id: 'velocity-health',
      label: 'Velocity Momentum (VPH >= 200)',
      category: 'Performance',
      passed: draft.vph >= 200 || draft.status !== 'Published',
      points: draft.vph >= 200 ? 10 : draft.vph > 0 ? 6 : 5,
      maxPoints: 10,
      recommendation: 'Publish 2 hours ahead of your peak audience heatmap window.',
    },
  ];

  return {
    totalScore: Math.min(100, actionableScore + performanceScore),
    actionableScore,
    performanceScore,
    checks: [...actionableChecks, ...performanceChecks],
    tripledKeywords,
  };
}

export function buildChannelAuditReport(drafts: VideoSeoDraft[]): AuditMetricItem[] {
  const published = drafts.filter((d) => d.status === 'Published');
  const avgCtr = published.length
    ? published.reduce((sum, d) => sum + d.ctrPct, 0) / published.length
    : 6.8;
  const avgRet = published.length
    ? published.reduce((sum, d) => sum + d.avgRetentionPct, 0) / published.length
    : 52.4;
  const avgSeo = drafts.length
    ? Math.round(drafts.reduce((sum, d) => sum + calculateSeoScore(d).totalScore, 0) / drafts.length)
    : 74;

  return [
    {
      id: 'aud-ctr',
      area: 'Browse & Search CTR',
      status: avgCtr >= 6 ? 'Healthy' : 'Warning',
      currentValue: `${avgCtr.toFixed(1)}%`,
      benchmark: '>= 6.0%',
      insight: 'Strong mobile thumbnail contrast outperforms baseline browse impressions.',
      action: 'Test 1 curiosity-driven title variant on videos under 5% CTR.',
    },
    {
      id: 'aud-ret',
      area: 'Audience Retention (AVD)',
      status: avgRet >= 50 ? 'Healthy' : 'Warning',
      currentValue: `${avgRet.toFixed(1)}%`,
      benchmark: '>= 50.0%',
      insight: 'Opening 30-second hook holds majority of search visitors.',
      action: 'Insert a midpoint open-loop transition around 45% duration.',
    },
    {
      id: 'aud-seo',
      area: 'Average Metadata Score',
      status: avgSeo >= 75 ? 'Healthy' : avgSeo >= 60 ? 'Warning' : 'Action Needed',
      currentValue: `${avgSeo}/100`,
      benchmark: '>= 75/100',
      insight: `${drafts.filter((d) => !d.hasEndScreen).length} video(s) missing end screens or pinned comments.`,
      action: 'Apply Bulk SEO templates to standardize chapters and tag coverage.',
    },
    {
      id: 'aud-cadence',
      area: 'Upload Consistency',
      status: 'Healthy',
      currentValue: '3.2 videos / wk',
      benchmark: '2–4 videos / wk',
      insight: 'Steady rhythm compounds returning viewer notifications.',
      action: 'Keep 1 long-form deep dive anchored with 2 discovery Shorts.',
    },
    {
      id: 'aud-length',
      area: 'Optimal Video Length',
      status: 'Warning',
      currentValue: '7m 40s avg',
      benchmark: '9m – 13m',
      insight: 'Videos between 9 and 12 minutes capture mid-roll watch-time lift.',
      action: 'Expand winning tutorial frameworks with live teardown examples.',
    },
  ];
}

export function estimateMilestoneDate(currentSubs: number, dailyGain: number, targetSubs: number): string {
  if (currentSubs >= targetSubs) return 'Achieved';
  if (dailyGain <= 0) return 'Needs growth';
  const days = Math.ceil((targetSubs - currentSubs) / dailyGain);
  const target = new Date(Date.now() + days * 86400000);
  return `${target.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} (${days} days)`;
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

export function exportRowsToCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (v: string | number) => {
    const s = String(v ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
