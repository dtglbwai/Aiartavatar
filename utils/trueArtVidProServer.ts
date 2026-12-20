import {
  MediaResearchAsset,
  PIPELINE_MANIFESTS,
  ReferenceVideoBlueprint,
  TimelineShot,
  recomputeShotTimings,
} from './trueArtVidProEngine';

const FETCH_HEADERS = {
  'User-Agent': 'TrueArtVidPro/1.0 (https://trueartavatar.studio)',
  'Accept-Language': 'en-US,en;q=0.9',
};

export const ALLOWED_PROXY_IMAGE_HOSTS = new Set([
  'thumb.wikimedia.org',
  'upload.wikimedia.org',
  'images-assets.nasa.gov',
  'archive.org',
  'i.ytimg.com',
  'images.pexels.com',
]);

export async function researchOpenArchives(query: string): Promise<MediaResearchAsset[]> {
  const cleanQ = String(query || '').trim().slice(0, 120);
  if (!cleanQ) return [];
  const assets: MediaResearchAsset[] = [];

  const [wikiSummaryRes, commonsRes, nasaRes, archiveRes] = await Promise.allSettled([
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanQ.replace(/\s+/g, '_'))}`, {
      headers: FETCH_HEADERS,
      signal: AbortSignal.timeout(7000),
    }).then((r) => (r.ok ? r.json() : null)),
    fetch(
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(cleanQ)}&gsrlimit=6&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&format=json`,
      { headers: FETCH_HEADERS, signal: AbortSignal.timeout(8000) }
    ).then((r) => (r.ok ? r.json() : null)),
    fetch(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(cleanQ)}&media_type=image&page_size=4`,
      { headers: FETCH_HEADERS, signal: AbortSignal.timeout(7000) }
    ).then((r) => (r.ok ? r.json() : null)),
    fetch(
      `https://archive.org/advancedsearch.php?q=${encodeURIComponent(`${cleanQ} AND mediatype:(image OR movies)`)}&fl[]=identifier,title,description&rows=3&output=json`,
      { headers: FETCH_HEADERS, signal: AbortSignal.timeout(7000) }
    ).then((r) => (r.ok ? r.json() : null)),
  ]);

  if (wikiSummaryRes.status === 'fulfilled' && wikiSummaryRes.value?.extract) {
    const w = wikiSummaryRes.value;
    assets.push({
      id: `wiki-sum-${Date.now()}`,
      source: 'Wikipedia',
      title: String(w.title || cleanQ),
      imageUrl: w.thumbnail?.source || undefined,
      pageUrl: w.content_urls?.desktop?.page || 'https://en.wikipedia.org',
      summary: String(w.extract).slice(0, 320),
      license: 'CC BY-SA / Wikipedia',
    });
  }

  if (commonsRes.status === 'fulfilled' && commonsRes.value?.query?.pages) {
    const pages = Object.values(commonsRes.value.query.pages) as any[];
    for (const p of pages) {
      const info = p?.imageinfo?.[0];
      const imgUrl = info?.thumburl || info?.url;
      if (!imgUrl || !/\.(jpg|jpeg|png|webp)/i.test(imgUrl)) continue;
      const cleanTitle = String(p.title || 'Wikimedia Plate').replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '');
      assets.push({
        id: `commons-${p.pageid || assets.length}`,
        source: 'Wikimedia Commons',
        title: cleanTitle,
        imageUrl: imgUrl,
        pageUrl: info?.descriptionurl || 'https://commons.wikimedia.org',
        summary: cleanTitle,
        license: 'Wikimedia Open License',
      });
    }
  }

  if (nasaRes.status === 'fulfilled' && Array.isArray(nasaRes.value?.collection?.items)) {
    for (const item of nasaRes.value.collection.items.slice(0, 4)) {
      const meta = item.data?.[0];
      const thumb = item.links?.[0]?.href;
      if (!thumb) continue;
      assets.push({
        id: `nasa-${meta?.nasa_id || assets.length}`,
        source: 'NASA Archive',
        title: String(meta?.title || cleanQ),
        imageUrl: thumb,
        pageUrl: `https://images.nasa.gov/details/${encodeURIComponent(meta?.nasa_id || '')}`,
        summary: String(meta?.description || meta?.title || '').replace(/<[^>]+>/g, '').slice(0, 260),
        license: 'Public Domain (NASA)',
      });
    }
  }

  if (archiveRes.status === 'fulfilled' && Array.isArray(archiveRes.value?.response?.docs)) {
    for (const doc of archiveRes.value.response.docs.slice(0, 3)) {
      if (!doc?.identifier) continue;
      assets.push({
        id: `ia-${doc.identifier}`,
        source: 'Internet Archive',
        title: String(doc.title || doc.identifier),
        imageUrl: `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}`,
        pageUrl: `https://archive.org/details/${encodeURIComponent(doc.identifier)}`,
        summary: String(doc.description || doc.title || '').replace(/<[^>]+>/g, '').slice(0, 220),
        license: 'Internet Archive Open Corpus',
      });
    }
  }

  return assets.slice(0, 12);
}

export function extractSafeYouTubeVideoId(inputUrl: string): string | null {
  const raw = String(inputUrl || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const segs = parsed.pathname.split('/').filter(Boolean);
      if ((segs[0] === 'shorts' || segs[0] === 'embed') && /^[A-Za-z0-9_-]{11}$/.test(segs[1] || '')) {
        return segs[1];
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function analyzeReferenceYouTubeVideo(youtubeUrl: string): Promise<ReferenceVideoBlueprint> {
  const videoId = extractSafeYouTubeVideoId(youtubeUrl);
  if (!videoId) {
    throw new Error('Provide a valid public YouTube watch or Shorts URL (or 11-character video ID).');
  }

  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const [res, oembedRes] = await Promise.all([
    fetch(canonicalUrl, { headers: FETCH_HEADERS, signal: AbortSignal.timeout(12000) }),
    fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`, {
      headers: FETCH_HEADERS,
      signal: AbortSignal.timeout(8000),
    }).catch(() => null),
  ]);
  if (!res.ok) {
    throw new Error(`YouTube returned HTTP ${res.status} while inspecting the reference video.`);
  }
  const html = await res.text();
  const oembedJson = oembedRes && oembedRes.ok ? await oembedRes.json().catch(() => null) : null;

  let title = oembedJson?.title ? String(oembedJson.title) : 'Reference Video';
  let channelName = oembedJson?.author_name ? String(oembedJson.author_name) : 'Creator';
  let durationSec = 45;
  let keywords: string[] = [];
  let description = '';

  const playerMatch = html.match(/ytInitialPlayerResponse\s*=\s*(\{[\s\S]*?\});/);
  if (playerMatch) {
    try {
      const player = JSON.parse(playerMatch[1]);
      const vd = player.videoDetails || {};
      if (vd.title) title = String(vd.title);
      if (vd.author) channelName = String(vd.author);
      durationSec = Math.max(5, Number(vd.lengthSeconds) || durationSec);
      keywords = Array.isArray(vd.keywords) ? vd.keywords.slice(0, 10).map(String) : [];
      description = String(vd.shortDescription || '');
    } catch {
      // ignore fallback below
    }
  } else {
    const metaTitle = html.match(/<meta property="og:title" content="([^"]+)"/)?.[1];
    if (metaTitle) title = metaTitle;
  }

  const chapters: Array<{ title: string; startSec: number }> = [];
  for (const line of description.split('\n')) {
    const m = line.match(/(\d{1,2}):(\d{2})\s+(.+)/);
    if (m) {
      const startSec = Number(m[1]) * 60 + Number(m[2]);
      chapters.push({ title: m[3].trim().slice(0, 60), startSec });
    }
  }

  const isShort = durationSec <= 62 || youtubeUrl.includes('/shorts/');
  const avgShotPaceSec = isShort ? 3.5 : durationSec > 300 ? 7.5 : 5.5;
  const detectedHooks: string[] = [];
  if (/\d+/.test(title)) detectedHooks.push('Numeric Specificity Anchor');
  if (/\?|how|why|secret|mistake/i.test(title)) detectedHooks.push('Curiosity Gap Question');
  if (isShort) detectedHooks.push('Sub-60s Fast Cut Vertical Loop');
  if (detectedHooks.length === 0) detectedHooks.push('Visual Contrast & Problem-First Opener');

  return {
    videoId,
    title,
    channelName,
    durationSec,
    isShort,
    avgShotPaceSec,
    detectedHooks,
    keywords,
    chapters: chapters.slice(0, 10),
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    sourceUrl: canonicalUrl,
  };
}

export async function generateAgentStoryboardPlan(params: {
  topic: string;
  pipelineId: string;
  aspectRatio: string;
  researchAssets: MediaResearchAsset[];
  reference?: ReferenceVideoBlueprint | null;
  extractReadableGeminiError: (err: any, fallback: string) => string;
}): Promise<TimelineShot[]> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    const err: any = new Error(
      'GEMINI_API_KEY is not configured on the server. Use Deterministic Local Compile or add your key in Settings > Secrets.'
    );
    err.status = 503;
    throw err;
  }

  const pipeline = PIPELINE_MANIFESTS.find((p) => p.id === params.pipelineId) || PIPELINE_MANIFESTS[0];
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const researchDigest = params.researchAssets
    .slice(0, 6)
    .map((a, idx) => `${idx + 1}. [${a.source}] ${a.title}: ${a.summary}`)
    .join('\n');

  const refDigest = params.reference
    ? `Reference Blueprint: "${params.reference.title}" by ${params.reference.channelName}, ${params.reference.durationSec}s, Hooks: ${params.reference.detectedHooks.join(', ')}`
    : 'No external reference video';

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: `You are the trueartvidpro Stage-Director Orchestrator executing pipeline "${pipeline.name}" (${params.aspectRatio}). Follow these director rules strictly:\n${pipeline.directorSkillMarkdown}`,
      input: `Create a ${pipeline.defaultShotCount}-shot video production timeline for brief: "${String(params.topic).slice(0, 400)}".\n\nGrounded Research:\n${researchDigest || 'General topic knowledge'}\n\n${refDigest}\n\nKeep each shot's narration crisp (12-24 words), onScreenHeadline <= 6 words, lowerThirdSub concise, durationSec 4-9 seconds, motion one of [ken_burns_in, ken_burns_out, pan_left, pan_right, static_punch], and transition one of [crossfade, hard_cut, dip_black].`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            shots: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  durationSec: { type: 'number' },
                  narration: { type: 'string' },
                  onScreenHeadline: { type: 'string' },
                  lowerThirdSub: { type: 'string' },
                  visualQuery: { type: 'string' },
                  motion: { type: 'string' },
                  transition: { type: 'string' },
                },
                required: [
                  'label',
                  'durationSec',
                  'narration',
                  'onScreenHeadline',
                  'lowerThirdSub',
                  'visualQuery',
                  'motion',
                  'transition',
                ],
              },
            },
          },
          required: ['shots'],
        },
      },
    });

    const parsed = JSON.parse((interaction.output_text || '{}').trim());
    const rawList = Array.isArray(parsed.shots) ? parsed.shots : [];
    const mediaPool = params.researchAssets.map((a) => a.imageUrl).filter(Boolean) as string[];
    const grade =
      pipeline.id === 'documentary_montage'
        ? 'documentary_warm'
        : pipeline.id === 'cinematic_trailer'
        ? 'cinematic_teal_amber'
        : pipeline.id === 'kinetic_typography'
        ? 'high_contrast_mono'
        : 'studio_neutral';

    const formatted = rawList.map((s: any, idx: number) => ({
      id: `shot-${Date.now()}-${idx + 1}`,
      index: idx + 1,
      label: String(s.label || `Shot ${idx + 1}`),
      durationSec: Math.max(3, Math.min(14, Number(s.durationSec) || 6)),
      startSec: 0,
      endSec: 0,
      narration: String(s.narration || ''),
      onScreenHeadline: String(s.onScreenHeadline || ''),
      lowerThirdSub: String(s.lowerThirdSub || ''),
      visualQuery: String(s.visualQuery || params.topic),
      imageUrl: mediaPool.length > 0 ? mediaPool[idx % mediaPool.length] : undefined,
      motion: ['ken_burns_in', 'ken_burns_out', 'pan_left', 'pan_right', 'static_punch'].includes(s.motion)
        ? s.motion
        : 'ken_burns_in',
      colorGrade: grade as TimelineShot['colorGrade'],
      transition: ['crossfade', 'hard_cut', 'dip_black'].includes(s.transition) ? s.transition : 'crossfade',
      bgmDuckDb: -11,
    }));

    return recomputeShotTimings(formatted);
  } catch (err: any) {
    const wrapped: any = new Error(
      params.extractReadableGeminiError(err, 'Failed to compile agent storyboard timeline.')
    );
    wrapped.status = err?.status || 500;
    throw wrapped;
  }
}
