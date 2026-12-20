export interface ChannelVideoItem {
  videoId: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  publishedAt: string;
  views: number;
  viewsFormatted: string;
  isShort: boolean;
  descriptionSnippet: string;
}

export interface ChannelAnalysisResult {
  channelId: string;
  channelTitle: string;
  handle: string;
  channelUrl: string;
  subscriberText: string;
  detectedNiche: string;
  videoCountAnalyzed: number;
  totalViewsSampled: number;
  avgViews: number;
  medianViews: number;
  topKeywords: string[];
  topVideo: ChannelVideoItem | null;
  recentVideos: ChannelVideoItem[];
  analyzedAt: string;
}

export interface TrendingShortItem {
  videoId: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  channelName: string;
  viewsText: string;
  hookFormula: string;
}

export interface NextVideoPackage {
  primaryTitle: string;
  alternateTitles: string[];
  openingHook: string;
  hookOnScreenText: string;
  description: string;
  tags: string[];
  hashtags: string[];
  targetFormat: 'Shorts (9:16)' | 'Long-form (16:9)';
  reasoning: string;
}

export interface McpToolDescriptor {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: string; description: string }>;
    required: string[];
  };
}

export interface McpJsonRpcResponse<T = unknown> {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: T;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export const DEFAULT_CHANNEL_INPUT = '@sunderrajanklikar2613';

export const DEFAULT_MCP_PROMPT = `Connect to my YouTube channel via TrueArtAvatar ChannelMCP.
1. Run connect_and_analyze_channel on my channel handle to inspect my recent uploads, view counts, and top-performing topics.
2. Run find_trending_shorts for my channel's niche to discover high-velocity viral Shorts formats right now.
3. Run generate_next_video_pack to write my next high-CTR YouTube Title (plus 2 A/B variants), a scroll-stopping 0-3 second Hook, and a complete SEO Description with chapters and tags.`;

export function normalizeChannelIdentifier(input: string): {
  kind: 'handle' | 'channelId';
  value: string;
} | null {
  const raw = (input || '').trim();
  if (!raw) return null;

  // Handle full youtube.com URLs safely
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    try {
      const parsed = new URL(raw);
      const host = parsed.hostname.toLowerCase();
      if (
        host !== 'youtube.com' &&
        host !== 'www.youtube.com' &&
        host !== 'm.youtube.com'
      ) {
        return null;
      }
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments[0]?.startsWith('@') && /^@[A-Za-z0-9._-]{2,60}$/.test(segments[0])) {
        return { kind: 'handle', value: segments[0] };
      }
      if (segments[0] === 'channel' && /^UC[A-Za-z0-9_-]{10,40}$/.test(segments[1] || '')) {
        return { kind: 'channelId', value: segments[1] };
      }
      return null;
    } catch {
      return null;
    }
  }

  if (/^UC[A-Za-z0-9_-]{10,40}$/.test(raw)) {
    return { kind: 'channelId', value: raw };
  }

  const withAt = raw.startsWith('@') ? raw : `@${raw}`;
  if (/^@[A-Za-z0-9._-]{2,60}$/.test(withAt)) {
    return { kind: 'handle', value: withAt };
  }

  return null;
}

export function formatCompactViews(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.round(n));
}
