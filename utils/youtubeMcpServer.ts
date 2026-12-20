import {
  ChannelAnalysisResult,
  ChannelVideoItem,
  McpJsonRpcResponse,
  McpToolDescriptor,
  NextVideoPackage,
  TrendingShortItem,
  formatCompactViews,
  normalizeChannelIdentifier,
} from './youtubeMcpEngine';

const YT_FETCH_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

const STOPWORDS = new Set([
  'with', 'from', 'this', 'that', 'your', 'about', 'into', 'over', 'after',
  'before', 'how', 'make', 'recipe', 'recipes', 'video', 'shorts', 'short',
  'viral', 'special', 'style', 'easy', 'best', 'indian', 'home', 'made',
  'homemade', 'quick', 'minute', 'minutes', 'watch', 'subscribe', 'today',
]);

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

function inferKeywords(titles: string[]): string[] {
  const counts = new Map<string, number>();
  for (const title of titles) {
    const words = title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
    for (const w of words) {
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([w]) => w);
}

function inferNicheFromTitles(titles: string[], channelTitle: string): string {
  const joined = `${channelTitle} ${titles.join(' ')}`.toLowerCase();
  if (/recipe|sabji|vadi|dosa|paneer|masala|roti|chutney|ragda|biryani|cook|kitchen|food|thali|curry/.test(joined)) {
    return 'Indian Cooking & Regional Recipes';
  }
  if (/ai|code|programming|react|python|developer|software|tech|app|mcp/.test(joined)) {
    return 'AI, Software & Tech Tutorials';
  }
  if (/fitness|gym|workout|health|yoga|diet/.test(joined)) {
    return 'Health & Fitness';
  }
  if (/finance|stock|trading|money|business|invest/.test(joined)) {
    return 'Finance & Business';
  }
  if (/vlog|travel|tour|trip|daily/.test(joined)) {
    return 'Lifestyle & Travel Vlogs';
  }
  return titles[0] ? titles[0].split(/[|:\-–]/)[0].trim().slice(0, 48) : 'Creator Content';
}

function inferHookFormula(title: string): string {
  const t = title.toLowerCase();
  if (/\d+|₹|\$|min|sec|second|hour/.test(t)) return 'Specific Number / Price / Time Anchor';
  if (/secret|hack|never|stop|mistake|truth/.test(t)) return 'Curiosity Gap / Hidden Secret Hook';
  if (/best|most viral|famous|special|original/.test(t)) return 'Superlative Social Proof Hook';
  if (/\?|how|why|what/.test(t)) return 'Direct Question Opener';
  return 'Visual Payoff + Fast Demonstration';
}

export async function analyzePublicYouTubeChannel(channelInput: string): Promise<ChannelAnalysisResult> {
  const normalized = normalizeChannelIdentifier(channelInput);
  if (!normalized) {
    throw new Error('Invalid YouTube channel handle, channel ID, or youtube.com channel URL.');
  }

  const pageUrl =
    normalized.kind === 'handle'
      ? `https://www.youtube.com/${encodeURIComponent(normalized.value)}`
      : `https://www.youtube.com/channel/${encodeURIComponent(normalized.value)}`;

  const pageRes = await fetch(pageUrl, { headers: YT_FETCH_HEADERS, signal: AbortSignal.timeout(12000) });
  if (!pageRes.ok) {
    throw new Error(`YouTube returned HTTP ${pageRes.status} for ${normalized.value}.`);
  }
  const html = await pageRes.text();

  const channelId =
    normalized.kind === 'channelId'
      ? normalized.value
      : html.match(/"channelId":"(UC[A-Za-z0-9_-]{10,40})"/)?.[1] ||
        html.match(/"externalId":"(UC[A-Za-z0-9_-]{10,40})"/)?.[1];

  if (!channelId || !/^UC[A-Za-z0-9_-]{10,40}$/.test(channelId)) {
    throw new Error(`Could not resolve a public YouTube Channel ID for "${channelInput}".`);
  }

  const ogTitle = html.match(/<meta property="og:title" content="([^"]+)"/)?.[1];
  const channelTitle = decodeHtmlEntities(ogTitle || normalized.value.replace(/^@/, ''));
  const subText =
    html.match(/"subscriberCountText":\{"simpleText":"([^"]+)"\}/)?.[1] ||
    html.match(/"subscriberCountText":\{"accessibility":\{"accessibilityData":\{"label":"([^"]+)"\}\}/)?.[1] ||
    'Public channel';

  const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const rssRes = await fetch(rssUrl, { headers: YT_FETCH_HEADERS, signal: AbortSignal.timeout(12000) });
  if (!rssRes.ok) {
    throw new Error(`Failed to read channel video feed (HTTP ${rssRes.status}).`);
  }
  const xml = await rssRes.text();

  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
  const recentVideos: ChannelVideoItem[] = entries.map((match) => {
    const block = match[1];
    const videoId = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] || '';
    const title = decodeHtmlEntities(block.match(/<title>([^<]+)<\/title>/)?.[1] || 'Untitled Video');
    const publishedAt = block.match(/<published>([^<]+)<\/published>/)?.[1] || '';
    const views = Number(block.match(/views="(\d+)"/)?.[1] || 0);
    const desc = decodeHtmlEntities(block.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] || '');
    const href = block.match(/<link rel="alternate" href="([^"]+)"/)?.[1] || `https://www.youtube.com/watch?v=${videoId}`;
    const isShort = href.includes('/shorts/') || /#shorts?\b/i.test(title) || /#shorts?\b/i.test(desc);

    return {
      videoId,
      title,
      url: href,
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      publishedAt,
      views,
      viewsFormatted: formatCompactViews(views),
      isShort,
      descriptionSnippet: desc.slice(0, 180),
    };
  });

  const totalViewsSampled = recentVideos.reduce((acc, v) => acc + v.views, 0);
  const avgViews = recentVideos.length > 0 ? Math.round(totalViewsSampled / recentVideos.length) : 0;
  const sortedByViews = [...recentVideos].sort((a, b) => b.views - a.views);
  const medianViews =
    sortedByViews.length > 0 ? sortedByViews[Math.floor(sortedByViews.length / 2)].views : 0;
  const titles = recentVideos.map((v) => v.title);

  return {
    channelId,
    channelTitle,
    handle: normalized.kind === 'handle' ? normalized.value : `@${channelTitle.replace(/\s+/g, '')}`,
    channelUrl: `https://www.youtube.com/channel/${channelId}`,
    subscriberText: subText,
    detectedNiche: inferNicheFromTitles(titles, channelTitle),
    videoCountAnalyzed: recentVideos.length,
    totalViewsSampled,
    avgViews,
    medianViews,
    topKeywords: inferKeywords(titles),
    topVideo: sortedByViews[0] || null,
    recentVideos,
    analyzedAt: new Date().toISOString(),
  };
}

export async function discoverTrendingYouTubeShorts(nicheQuery: string, limit = 10): Promise<TrendingShortItem[]> {
  const cleanQuery = `${String(nicheQuery || 'viral recipes').trim().slice(0, 90)} shorts`;
  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(cleanQuery)}&sp=EgIYAQ%3D%3D`;

  const res = await fetch(searchUrl, { headers: YT_FETCH_HEADERS, signal: AbortSignal.timeout(12000) });
  if (!res.ok) {
    throw new Error(`YouTube Shorts search returned HTTP ${res.status}.`);
  }
  const html = await res.text();
  const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (!match) {
    throw new Error('Could not parse YouTube Shorts search results.');
  }

  const data = JSON.parse(match[1]);
  const results: TrendingShortItem[] = [];
  const seen = new Set<string>();

  const walk = (node: any) => {
    if (!node || typeof node !== 'object' || results.length >= limit) return;
    if (node.shortsLockupViewModel) {
      const s = node.shortsLockupViewModel;
      const vid = s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;
      const title = s.overlayMetadata?.primaryText?.content;
      if (vid && title && !seen.has(vid)) {
        seen.add(vid);
        const acc = String(s.accessibilityText || '');
        const viewsMatch = acc.match(/([\d.,]+[KMB]?\s+views?|no views)/i);
        results.push({
          videoId: vid,
          title: String(title),
          url: `https://www.youtube.com/shorts/${vid}`,
          thumbnailUrl: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
          channelName: s.overlayMetadata?.secondaryText?.content || 'YouTube Shorts Creator',
          viewsText: viewsMatch?.[1] || s.overlayMetadata?.secondaryText?.content || 'Trending Short',
          hookFormula: inferHookFormula(String(title)),
        });
      }
    } else if (node.videoRenderer) {
      const v = node.videoRenderer;
      const vid = v.videoId;
      const title = v.title?.runs?.map((r: any) => r.text).join('') || '';
      const navUrl = v.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || '';
      const length = String(v.lengthText?.simpleText || '');
      const isShortLike = navUrl.includes('/shorts/') || /^0:\d\d$/.test(length) || length === '1:00';
      if (vid && title && isShortLike && !seen.has(vid)) {
        seen.add(vid);
        results.push({
          videoId: vid,
          title,
          url: navUrl.includes('/shorts/')
            ? `https://www.youtube.com/shorts/${vid}`
            : `https://www.youtube.com/watch?v=${vid}`,
          thumbnailUrl: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
          channelName: v.ownerText?.runs?.[0]?.text || 'Creator',
          viewsText: v.shortViewCountText?.simpleText || v.viewCountText?.simpleText || 'Trending',
          hookFormula: inferHookFormula(title),
        });
      }
    }

    if (Array.isArray(node)) {
      for (const item of node) walk(item);
    } else {
      for (const k of Object.keys(node)) walk(node[k]);
    }
  };

  walk(data);
  return results;
}

export async function generateNextYouTubeVideoPack(params: {
  channelAnalysis: ChannelAnalysisResult;
  trendingShorts: TrendingShortItem[];
  customDirective?: string;
  language?: string;
  extractReadableGeminiError: (err: any, fallback: string) => string;
}): Promise<NextVideoPackage> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    const err: any = new Error(
      'GEMINI_API_KEY is not configured on the server. Add your key in Settings > Secrets to generate AI titles, hooks, and descriptions.'
    );
    err.status = 503;
    throw err;
  }

  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const recentSummary = params.channelAnalysis.recentVideos
    .slice(0, 8)
    .map((v) => `- "${v.title}" (${v.viewsFormatted} views)`)
    .join('\n');

  const shortsSummary = params.trendingShorts
    .slice(0, 6)
    .map((s) => `- "${s.title}" (${s.viewsText}) [${s.hookFormula}]`)
    .join('\n');

  const promptInput = [
    `Channel: ${params.channelAnalysis.channelTitle} (${params.channelAnalysis.handle})`,
    `Detected Niche: ${params.channelAnalysis.detectedNiche}`,
    `Avg recent views: ${params.channelAnalysis.avgViews}`,
    `Top Keywords: ${params.channelAnalysis.topKeywords.join(', ')}`,
    `Recent channel uploads:\n${recentSummary || 'None sampled'}`,
    `Current trending Shorts in this niche:\n${shortsSummary || 'None sampled'}`,
    `Target output language: ${params.language || 'English + Hinglish where natural'}`,
    params.customDirective ? `Creator directive: ${params.customDirective}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction:
        'You are the TrueArtAvatar ChannelMCP YouTube Strategist. Based on the creator channel history and live trending Shorts, design the single highest-potential NEXT video or Short. Output punchy high-CTR titles (under 65 chars), a scroll-stopping 0-3 second spoken opening hook + on-screen caption, a complete SEO description with chapters/CTA, targeted tags, and 4 hashtags.',
      input: promptInput,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            primaryTitle: { type: 'string' },
            alternateTitles: { type: 'array', items: { type: 'string' } },
            openingHook: { type: 'string' },
            hookOnScreenText: { type: 'string' },
            description: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            hashtags: { type: 'array', items: { type: 'string' } },
            targetFormat: { type: 'string' },
            reasoning: { type: 'string' },
          },
          required: [
            'primaryTitle',
            'alternateTitles',
            'openingHook',
            'hookOnScreenText',
            'description',
            'tags',
            'hashtags',
            'targetFormat',
            'reasoning',
          ],
        },
      },
    });

    const parsed = JSON.parse((interaction.output_text || '{}').trim());
    return {
      primaryTitle: String(parsed.primaryTitle || ''),
      alternateTitles: Array.isArray(parsed.alternateTitles) ? parsed.alternateTitles.map(String) : [],
      openingHook: String(parsed.openingHook || ''),
      hookOnScreenText: String(parsed.hookOnScreenText || ''),
      description: String(parsed.description || ''),
      tags: Array.isArray(parsed.tags) ? parsed.tags.map(String) : [],
      hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.map(String) : [],
      targetFormat: parsed.targetFormat === 'Long-form (16:9)' ? 'Long-form (16:9)' : 'Shorts (9:16)',
      reasoning: String(parsed.reasoning || ''),
    };
  } catch (err: any) {
    const wrapped: any = new Error(
      params.extractReadableGeminiError(err, 'Failed to generate next video title, hook, and description.')
    );
    wrapped.status = err?.status || 500;
    throw wrapped;
  }
}

export const YOUTUBE_MCP_TOOLS: McpToolDescriptor[] = [
  {
    name: 'connect_and_analyze_channel',
    description:
      'Connects to any public YouTube channel handle or URL, fetches recent uploads & view counts from YouTube, and computes niche, average views, top keywords, and best performing video.',
    inputSchema: {
      type: 'object',
      properties: {
        channel: {
          type: 'string',
          description: 'YouTube channel @handle, channel ID (UC...), or youtube.com channel URL.',
        },
      },
      required: ['channel'],
    },
  },
  {
    name: 'find_trending_shorts',
    description:
      'Searches live YouTube Shorts in a given niche or topic and returns trending Shorts with video URLs, thumbnails, view metrics, and hook formulas.',
    inputSchema: {
      type: 'object',
      properties: {
        niche: {
          type: 'string',
          description: 'Niche or topic query (e.g. "Indian street food recipes").',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of trending Shorts to return (1-15).',
        },
      },
      required: ['niche'],
    },
  },
  {
    name: 'generate_next_video_pack',
    description:
      'Generates the next high-CTR YouTube Title, 0-3s Opening Hook, Full SEO Description, and Tags based on a channel handle and trending Shorts.',
    inputSchema: {
      type: 'object',
      properties: {
        channel: {
          type: 'string',
          description: 'YouTube channel @handle or URL.',
        },
        directive: {
          type: 'string',
          description: 'Optional creative direction or topic override.',
        },
        language: {
          type: 'string',
          description: 'Target language (e.g. "Hindi", "Hinglish", "English").',
        },
      },
      required: ['channel'],
    },
  },
  {
    name: 'run_full_channel_autopilot',
    description:
      'End-to-end YouTube channel workflow: analyzes recent channel videos, discovers trending niche Shorts, and authors the next title, hook, and SEO description.',
    inputSchema: {
      type: 'object',
      properties: {
        channel: {
          type: 'string',
          description: 'YouTube channel @handle or URL.',
        },
        directive: {
          type: 'string',
          description: 'Optional topic or angle instructions.',
        },
        language: {
          type: 'string',
          description: 'Output language preference.',
        },
      },
      required: ['channel'],
    },
  },
];

export async function handleYouTubeMcpRpc(
  body: any,
  extractReadableGeminiError: (err: any, fallback: string) => string
): Promise<McpJsonRpcResponse> {
  const id = body?.id ?? null;
  const method = String(body?.method || '');
  const params = body?.params || {};

  if (!body || body.jsonrpc !== '2.0' || !method) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request.' },
    };
  }

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: {
          name: 'trueartavatar-youtube-mcp',
          version: '1.0.0',
        },
      },
    };
  }

  if (method === 'notifications/initialized' || method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: YOUTUBE_MCP_TOOLS },
    };
  }

  if (method === 'tools/call') {
    const toolName = String(params?.name || '');
    const args = params?.arguments || {};

    try {
      if (toolName === 'connect_and_analyze_channel') {
        const analysis = await analyzePublicYouTubeChannel(String(args.channel || ''));
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(analysis, null, 2) }],
            structuredContent: analysis,
          },
        };
      }

      if (toolName === 'find_trending_shorts') {
        const lim = Math.max(1, Math.min(15, Number(args.limit) || 8));
        const shorts = await discoverTrendingYouTubeShorts(String(args.niche || 'trending shorts'), lim);
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify({ niche: args.niche, shorts }, null, 2) }],
            structuredContent: { niche: args.niche, shorts },
          },
        };
      }

      if (toolName === 'generate_next_video_pack' || toolName === 'run_full_channel_autopilot') {
        const analysis = await analyzePublicYouTubeChannel(String(args.channel || ''));
        const shorts = await discoverTrendingYouTubeShorts(
          args.directive ? `${analysis.detectedNiche} ${args.directive}` : analysis.detectedNiche,
          8
        );
        const pack = await generateNextYouTubeVideoPack({
          channelAnalysis: analysis,
          trendingShorts: shorts,
          customDirective: args.directive ? String(args.directive) : undefined,
          language: args.language ? String(args.language) : undefined,
          extractReadableGeminiError,
        });
        const payload =
          toolName === 'run_full_channel_autopilot'
            ? { channelAnalysis: analysis, trendingShorts: shorts, nextVideoPack: pack }
            : { nextVideoPack: pack, basedOnChannel: analysis.handle };

        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
            structuredContent: payload,
          },
        };
      }

      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Unknown MCP tool "${toolName}".` },
      };
    } catch (err: any) {
      return {
        jsonrpc: '2.0',
        id,
        error: {
          code: err?.status === 429 ? -32029 : -32000,
          message: err?.message || 'MCP tool execution failed.',
        },
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method "${method}" not found.` },
  };
}
