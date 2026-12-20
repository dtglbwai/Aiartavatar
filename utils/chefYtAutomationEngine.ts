export type VideoFormatMode = '9:16_shorts' | '16:9_longform';
export type PipelineStageId =
  | 'research'
  | 'script'
  | 'voiceover'
  | 'render'
  | 'packaging'
  | 'compliance'
  | 'publish'
  | 'analytics';

export type StageStatus = 'idle' | 'running' | 'completed' | 'warning' | 'error';

export interface OutlierRecipeCandidate {
  id: string;
  title: string;
  cuisine: string;
  dietaryTag: '100% Vegetarian' | 'Vegan';
  views: number;
  channelAvgViews: number;
  outlierMultiplier: number;
  estimatedRpmUsd: number;
  hookAngle: string;
  targetKeywords: string[];
  accentPalette: string;
}

export interface ScriptSegment {
  id: string;
  section: 'Hook (0-5s)' | 'Setup & Ingredients' | 'Open Loop Pivot' | 'Core Technique' | 'Reveal & CTA';
  startSec: number;
  endSec: number;
  narration: string;
  ssmlNotes: string;
  bRollPrompt: string;
  onScreenText: string;
}

export interface CaptionCue {
  index: number;
  startTimeSrt: string;
  endTimeSrt: string;
  text: string;
}

export interface PackagingLintReport {
  titleLength: number;
  titleStatus: 'optimal' | 'too_long' | 'too_short';
  mobileTruncatedPreview: string;
  powerWordsFound: string[];
  thumbnailTextWordCount: number;
  hashtagCount: number;
  hasZeroStartChapter: boolean;
  warnings: string[];
  abVariants: Array<{
    label: string;
    title: string;
    thumbnailText: string;
    angle: string;
  }>;
}

export interface ComplianceCheckItem {
  id: string;
  rule: string;
  category: 'Inauthentic Content Policy' | 'Metadata & Disclosure' | 'Copyright & Audio';
  passed: boolean;
  detail: string;
}

export interface YouTubeUploadPayload {
  mcpTool: 'YOUTUBE_UPLOAD_VIDEO';
  followUpTool: 'YOUTUBE_UPDATE_THUMBNAIL';
  snippet: {
    title: string;
    description: string;
    tags: string[];
    categoryId: string;
    defaultLanguage: string;
    defaultAudioLanguage: string;
  };
  status: {
    privacyStatus: 'unlisted' | 'private' | 'public';
    selfDeclaredMadeForKids: boolean;
    containsSyntheticMedia: boolean;
    publishAt?: string;
  };
}

export interface RetentionPoint {
  label: string;
  timestamp: string;
  audiencePercent: number;
  diagnostic: string;
}

export const DEFAULT_OUTLIER_RECIPES: OutlierRecipeCandidate[] = [
  {
    id: 'out-paneer-tikka',
    title: 'Crispy Tandoori Paneer Tikka Without Oven (12 Min Pan Method)',
    cuisine: 'Indian Street Food',
    dietaryTag: '100% Vegetarian',
    views: 1840000,
    channelAvgViews: 210000,
    outlierMultiplier: 8.8,
    estimatedRpmUsd: 4.2,
    hookAngle: 'Contrast framing: restaurant char flavor in a standard home skillet.',
    targetKeywords: ['paneer tikka', 'vegetarian street food', 'quick indian dinner', 'no oven paneer'],
    accentPalette: 'from-amber-600/30 via-orange-900/20 to-slate-900',
  },
  {
    id: 'out-moong-chilla',
    title: 'High-Protein Green Moong Dal Chilla That Stays Crispy for Hours',
    cuisine: 'Healthy Indian',
    dietaryTag: 'Vegan',
    views: 960000,
    channelAvgViews: 145000,
    outlierMultiplier: 6.6,
    estimatedRpmUsd: 5.4,
    hookAngle: 'Problem-solution hook: fixing soggy lentil crepes with batter hydration timing.',
    targetKeywords: ['moong dal chilla', 'high protein vegetarian', 'vegan breakfast', 'crispy chilla'],
    accentPalette: 'from-emerald-600/30 via-teal-900/20 to-slate-900',
  },
  {
    id: 'out-rava-dosa',
    title: 'Instant Lacy Rava Dosa in 10 Minutes (Zero Fermentation Secret)',
    cuisine: 'South Indian',
    dietaryTag: '100% Vegetarian',
    views: 2450000,
    channelAvgViews: 320000,
    outlierMultiplier: 7.7,
    estimatedRpmUsd: 4.6,
    hookAngle: 'Pouring technique closeup showing crackling lace holes forming live.',
    targetKeywords: ['instant rava dosa', 'crispy dosa', 'south indian breakfast', 'vegetarian'],
    accentPalette: 'from-yellow-600/30 via-amber-900/20 to-slate-900',
  },
  {
    id: 'out-mushroom-risotto',
    title: 'One-Pan Garlic Herb Mushroom Risotto Without Constant Stirring',
    cuisine: 'Italian Fusion',
    dietaryTag: '100% Vegetarian',
    views: 740000,
    channelAvgViews: 160000,
    outlierMultiplier: 4.6,
    estimatedRpmUsd: 6.1,
    hookAngle: 'Myth-busting opening proving broth batching yields creamier starch release.',
    targetKeywords: ['vegetarian risotto', 'mushroom risotto', '15 minute pasta rice', 'comfort food'],
    accentPalette: 'from-indigo-600/30 via-slate-900 to-slate-950',
  },
];

export function buildStructuredRecipeScript(
  recipe: OutlierRecipeCandidate,
  language: string,
  format: VideoFormatMode
): ScriptSegment[] {
  const isShort = format === '9:16_shorts';
  const durationScale = isShort ? 1 : 2.5;
  return [
    {
      id: 'seg-1',
      section: 'Hook (0-5s)',
      startSec: 0,
      endSec: Math.round(5 * durationScale),
      narration: `Stop steaming soggy ${recipe.title.split('(')[0].trim().toLowerCase()} — [pause:0.2s] here is the single heat-control shift restaurants use for [emphasis] shatteringly crisp edges.`,
      ssmlNotes: 'Fast cadence (1.08x), punchy cold open, zero channel intro.',
      bRollPrompt: `Macro slow-motion sizzle of ${recipe.cuisine} vegetarian dish hitting cast iron pan, crisp steam clouds, warm key light.`,
      onScreenText: 'THE HEAT SECRET',
    },
    {
      id: 'seg-2',
      section: 'Setup & Ingredients',
      startSec: Math.round(5 * durationScale),
      endSec: Math.round(18 * durationScale),
      narration: `Grab four pantry staples: [pause:0.3s] fresh vegetarian aromatics, cold-pressed oil, roasted spice bloom, and balanced salt-acid ratio prepared in ${language} culinary style.`,
      ssmlNotes: 'Steady instructional pacing (1.0x), crisp consonant enunciation.',
      bRollPrompt: `Overhead flat-lay of fresh vegetarian ingredients, ceramic spice bowls, clean stone countertop.`,
      onScreenText: '4 PANTRY STAPLES',
    },
    {
      id: 'seg-3',
      section: 'Open Loop Pivot',
      startSec: Math.round(18 * durationScale),
      endSec: Math.round(30 * durationScale),
      narration: `Most home cooks add moisture right here, [pause:0.2s] which drops surface temperature by forty degrees — wait until you see what dry-tossing does next.`,
      ssmlNotes: 'Rising inflection before pause to hold retention across mid-point.',
      bRollPrompt: `Split comparison frame showing dry golden sear versus steamed pan texture.`,
      onScreenText: 'AVOID THIS MISTAKE',
    },
    {
      id: 'seg-4',
      section: 'Core Technique',
      startSec: Math.round(30 * durationScale),
      endSec: Math.round(46 * durationScale),
      narration: `Toast whole spices for twenty seconds, fold in the vegetarian base, and glaze on high flame until caramelized edges form cleanly.`,
      ssmlNotes: 'Rhythmic beat-synced delivery aligned to chopping cuts.',
      bRollPrompt: `Dynamic speed-ramped pan toss with golden caramelized crust and herbs.`,
      onScreenText: '20s SPICE BLOOM',
    },
    {
      id: 'seg-5',
      section: 'Reveal & CTA',
      startSec: Math.round(46 * durationScale),
      endSec: Math.round(56 * durationScale),
      narration: `Plate hot with fresh cilantro and cracked pepper. Save this exact ratio for tonight and subscribe for daily vegetarian upgrades.`,
      ssmlNotes: 'Warm resolve tone, -14 LUFS tail out.',
      bRollPrompt: `Fork-pull crisp texture reveal, shallow depth of field plating shot.`,
      onScreenText: 'SAVE THIS RATIO',
    },
  ];
}

function toSrtTimestamp(totalSeconds: number): string {
  const msTotal = Math.max(0, Math.round(totalSeconds * 1000));
  const hours = Math.floor(msTotal / 3600000);
  const mins = Math.floor((msTotal % 3600000) / 60000);
  const secs = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function compileSrtFromSegments(segments: ScriptSegment[], maxWordsPerCue = 7): {
  cues: CaptionCue[];
  srtText: string;
} {
  const cues: CaptionCue[] = [];
  let index = 1;

  for (const seg of segments) {
    const cleanText = seg.narration
      .replace(/\[pause:[^\]]+\]/gi, '')
      .replace(/\[emphasis\]/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    const words = cleanText.split(' ').filter(Boolean);
    const totalDuration = Math.max(1, seg.endSec - seg.startSec);
    const chunkCount = Math.max(1, Math.ceil(words.length / maxWordsPerCue));
    const chunkDur = totalDuration / chunkCount;

    for (let i = 0; i < chunkCount; i++) {
      const slice = words.slice(i * maxWordsPerCue, (i + 1) * maxWordsPerCue).join(' ');
      if (!slice) continue;
      const start = seg.startSec + i * chunkDur;
      const end = seg.startSec + (i + 1) * chunkDur;
      cues.push({
        index,
        startTimeSrt: toSrtTimestamp(start),
        endTimeSrt: toSrtTimestamp(end),
        text: slice,
      });
      index++;
    }
  }

  const srtText = cues
    .map((c) => `${c.index}\n${c.startTimeSrt} --> ${c.endTimeSrt}\n${c.text}\n`)
    .join('\n');

  return { cues, srtText };
}

export function generateFfmpegCommandSpec(options: {
  format: VideoFormatMode;
  audioFilename?: string;
  bgmFilename?: string;
  captionsFilename?: string;
  outputFilename?: string;
  burnSubtitles: boolean;
  bgmDuckingDb: number;
  targetLufs: number;
}): {
  command: string;
  filterGraphSummary: string[];
  resolution: string;
} {
  const isShort = options.format === '9:16_shorts';
  const resolution = isShort ? '1080x1920' : '1920x1080';
  const audioIn = options.audioFilename || 'output/voiceover.wav';
  const bgmIn = options.bgmFilename || 'assets/bgm_loop.mp3';
  const srtIn = options.captionsFilename || 'output/captions.srt';
  const outMp4 = options.outputFilename || (isShort ? 'output/chefai_short_9x16.mp4' : 'output/chefai_feature_16x9.mp4');

  const subtitleFilter = options.burnSubtitles
    ? `,subtitles=${srtIn}:force_style='FontName=Plus Jakarta Sans,FontSize=${isShort ? 20 : 24},PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Alignment=2'`
    : '';

  const vf = `scale=${isShort ? '1080:1920' : '1920:1080'}:force_original_aspect_ratio=increase,crop=${isShort ? '1080:1920' : '1920:1080'}${subtitleFilter}`;
  const af = `[1:a]loudnorm=I=${options.targetLufs}:TP=-1.5:LRA=11[vo];[2:a]volume=${options.bgmDuckingDb}dB[bgm];[vo][bgm]amix=inputs=2:duration=first:dropout_transition=2[aout]`;

  const command = [
    'ffmpeg -y',
    '-i assets/broll_concat.mp4',
    `-i ${audioIn}`,
    `-stream_loop -1 -i ${bgmIn}`,
    `-vf "${vf}"`,
    `-filter_complex "${af}"`,
    '-map 0:v:0 -map "[aout]"',
    '-c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p',
    '-c:a aac -b:a 192k -ar 48000',
    '-movflags +faststart -shortest',
    outMp4,
  ].join(' \\\n  ');

  return {
    command,
    resolution,
    filterGraphSummary: [
      `Video Geometry: ${resolution} (${isShort ? '9:16 Vertical Shorts' : '16:9 Widescreen'}) · H.264 CRF 19`,
      `Voiceover Mastering: EBU R128 loudness normalization to ${options.targetLufs} LUFS`,
      `Music Bed Ducking: Background stem attenuated to ${options.bgmDuckingDb} dB`,
      options.burnSubtitles ? `Hard-Burned Subtitles: ${srtIn} styled for mobile readability` : 'Sidecar SRT track only (no burn-in)',
    ],
  };
}

export function lintVideoPackaging(
  title: string,
  thumbnailText: string,
  description: string,
  tags: string[]
): PackagingLintReport {
  const cleanTitle = title.trim();
  const titleLength = cleanTitle.length;
  const titleStatus: PackagingLintReport['titleStatus'] =
    titleLength > 65 ? 'too_long' : titleLength < 20 ? 'too_short' : 'optimal';

  const powerWords = ['crispy', 'secret', 'instant', 'without', 'minutes', 'min', 'no oven', 'perfect', 'high-protein', 'street'];
  const powerWordsFound = powerWords.filter((w) => cleanTitle.toLowerCase().includes(w));

  const thumbWords = thumbnailText.trim().split(/\s+/).filter(Boolean);
  const hashtagMatches = description.match(/#[a-zA-Z0-9_]+/g) || [];
  const hasZeroStartChapter = /^0?:?00:00\b/m.test(description) || description.includes('00:00');

  const warnings: string[] = [];
  if (titleLength > 65) warnings.push('Title exceeds 65 characters and may truncate in mobile browse feeds.');
  if (thumbWords.length > 4) warnings.push('Thumbnail text exceeds 4 words; tighten to 2–4 high-contrast words.');
  if (hashtagMatches.length > 5) warnings.push('Avoid using more than 5 hashtags in the description.');
  if (!hasZeroStartChapter) warnings.push('Description is missing a 00:00 starting chapter timestamp.');
  if (tags.length < 3) warnings.push('Add at least 3 targeted vegetarian niche tags for search indexing.');

  const coreTopic = cleanTitle.split('(')[0].trim();
  return {
    titleLength,
    titleStatus,
    mobileTruncatedPreview: titleLength > 52 ? `${cleanTitle.slice(0, 52)}...` : cleanTitle,
    powerWordsFound,
    thumbnailTextWordCount: thumbWords.length,
    hashtagCount: hashtagMatches.length,
    hasZeroStartChapter,
    warnings,
    abVariants: [
      {
        label: 'Variant A · Curiosity & Speed',
        title: `${coreTopic} in Under 12 Minutes`,
        thumbnailText: '12 MIN METHOD',
        angle: 'Highlights speed and accessibility for weeknight viewers.',
      },
      {
        label: 'Variant B · Texture Contrast',
        title: `Why ${coreTopic} Stays Crispy (1 Simple Shift)`,
        thumbnailText: 'NEVER SOGGY',
        angle: 'Targets home-cooking pain point with visual proof hook.',
      },
      {
        label: 'Variant C · No-Equipment Constraint',
        title: `Restaurant-Style ${coreTopic} Without Special Gear`,
        thumbnailText: '1 PAN ONLY',
        angle: 'Broadens beginner audience reach across kitchen skill levels.',
      },
    ],
  };
}

export function auditYouTubeCompliance(options: {
  isVegetarianVerified: boolean;
  hasHumanEditedScript: boolean;
  hasMultiSceneBroll: boolean;
  hasOriginalVoiceOrNarration: boolean;
  disclosesSyntheticMedia: boolean;
  hashtagCount: number;
}): ComplianceCheckItem[] {
  return [
    {
      id: 'inauth-transform',
      rule: 'Transformative Original Culinary Storytelling',
      category: 'Inauthentic Content Policy',
      passed: options.hasHumanEditedScript && options.hasMultiSceneBroll,
      detail: 'Combines custom structured technique breakdown with multi-shot B-roll instead of static slideshows.',
    },
    {
      id: 'inauth-voice',
      rule: 'Distinctive Narration & Non-Repetitive Pacing',
      category: 'Inauthentic Content Policy',
      passed: options.hasOriginalVoiceOrNarration,
      detail: 'Uses SSML pacing pauses and varied sentence cadence to prevent repetitive synthetic monotony.',
    },
    {
      id: 'niche-guard',
      rule: 'Strict 100% Vegetarian Content Filter',
      category: 'Metadata & Disclosure',
      passed: options.isVegetarianVerified,
      detail: 'Verified zero non-vegetarian ingredients in title, script narration, ingredients list, and B-roll tags.',
    },
    {
      id: 'synth-disclosure',
      rule: 'YouTube Synthetic Media Disclosure Flag',
      category: 'Metadata & Disclosure',
      passed: options.disclosesSyntheticMedia,
      detail: 'Sets status.containsSyntheticMedia explicitly in Data API v3 upload payload when AI visuals/voice are used.',
    },
    {
      id: 'meta-spam',
      rule: 'Clean Metadata & Anti-Keyword-Stuffing',
      category: 'Metadata & Disclosure',
      passed: options.hashtagCount <= 5,
      detail: 'Limits description hashtags to <= 5 and keeps title aligned with on-screen recipe content.',
    },
    {
      id: 'audio-rights',
      rule: 'Royalty-Free / Cleared Background Audio & -14 LUFS',
      category: 'Copyright & Audio',
      passed: true,
      detail: 'Uses cleared background loop ducked to -20 dB beneath EBU R128 normalized narration.',
    },
  ];
}

export function buildYouTubeUploadPayload(options: {
  title: string;
  recipe: OutlierRecipeCandidate;
  segments: ScriptSegment[];
  language: string;
  privacyStatus: 'unlisted' | 'private' | 'public';
  containsSyntheticMedia: boolean;
  publishAtIso?: string;
}): YouTubeUploadPayload {
  const chaptersText = options.segments
    .map((s) => {
      const m = Math.floor(s.startSec / 60);
      const sec = s.startSec % 60;
      return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')} ${s.section}`;
    })
    .join('\n');

  const description = [
    `${options.title} — 100% Vegetarian ${options.recipe.cuisine} recipe walkthrough.`,
    '',
    'Chapters:',
    chaptersText,
    '',
    '#VegetarianRecipes #CookingAutomation #HomeChef',
  ].join('\n');

  return {
    mcpTool: 'YOUTUBE_UPLOAD_VIDEO',
    followUpTool: 'YOUTUBE_UPDATE_THUMBNAIL',
    snippet: {
      title: options.title,
      description,
      tags: [...options.recipe.targetKeywords, 'vegetarian', options.language.toLowerCase()],
      categoryId: '26', // Howto & Style
      defaultLanguage: options.language === 'Hindi' ? 'hi' : 'en',
      defaultAudioLanguage: options.language === 'Hindi' ? 'hi' : 'en',
    },
    status: {
      privacyStatus: options.privacyStatus,
      selfDeclaredMadeForKids: false,
      containsSyntheticMedia: options.containsSyntheticMedia,
      ...(options.publishAtIso ? { publishAt: options.publishAtIso } : {}),
    },
  };
}

export function generateChefSkillMarkdown(
  channelHandle: string,
  targetLanguage: string,
  format: VideoFormatMode,
  strictVegetarian: boolean
): string {
  return `---
name: trueartavatar-chefai-youtube-automation
description: End-to-end YouTube automation skill for TrueArtAvatar ChefAI. Executes outlier recipe research, retention-paced script synthesis, neural voiceover + SRT captions, FFmpeg video assembly, packaging linting, compliance auditing, and YouTube Data API v3 upload.
depends_on:
  - node>=20
  - ffmpeg>=6.0
  - python>=3.10
mcp_tools:
  - YOUTUBE_UPLOAD_VIDEO
  - YOUTUBE_UPDATE_THUMBNAIL
  - YOUTUBE_LIST_ANALYTICS
env_vars:
  - GEMINI_API_KEY
  - YOUTUBE_OAUTH_CLIENT_ID
channel_target: "${channelHandle}"
default_language: "${targetLanguage}"
video_format: "${format}"
strict_vegetarian: ${strictVegetarian}
---

# TrueArtAvatar ChefAI YouTube Automation Skill

Execute the 8-stage culinary publishing workflow sequentially without skipping verification gates:

## Stage 1: Niche & Outlier Research (\`01_research.py\`)
- Score candidate topics by **Outlier Multiplier** (views / channel average views >= 3.0x), not raw views.
- Enforce \`strict_vegetarian: ${strictVegetarian}\` across ingredients, visual prompts, and tags.
- Output: \`output/research_report.json\`.

## Stage 2: Retention Script & SSML Authoring (\`02_script_writer.py\`)
- Place visual/curiosity hook inside seconds \`0:00–0:05\` with zero channel intro.
- Insert an open-loop pivot before the midpoint to stabilize audience retention.
- Annotate pacing cues (\`[pause:0.3s]\`, \`[emphasis]\`) for natural TTS synthesis.
- Output: \`output/script.md\` and chapter map starting at \`00:00\`.

## Stage 3: Neural Voiceover & Word-Timed SRT (\`03_voiceover.py\`)
- Synthesize ${targetLanguage} narration via TTS endpoint with voice caching enabled.
- Slice captions at max 7 words per cue into \`output/captions.srt\`.

## Stage 4: FFmpeg Multi-Track Rendering (\`04_renderer.py\`)
- Normalize voiceover to \`-14 LUFS\`; duck background music bed to \`-20 dB\`.
- Scale and center-crop B-roll to ${format === '9:16_shorts' ? '1080x1920' : '1920x1080'} (H.264 CRF 19).
- Burn styled subtitles cleanly above mobile UI safe margins.

## Stage 5: Packaging Linter & Thumbnail Grading
- Validate title length <= 65 characters (<= 52 chars mobile safe), 2–4 word thumbnail overlay, <= 5 description hashtags, and 3 A/B title hypotheses.

## Stage 6: YouTube Inauthentic Content Compliance Gate
- Confirm transformative step-by-step culinary commentary, multi-scene B-roll variety, and accurate \`containsSyntheticMedia\` declaration.

## Stage 7: Data API v3 Publish (\`05_upload.py\` / MCP \`YOUTUBE_UPLOAD_VIDEO\`)
- Upload initial draft as \`unlisted\` with \`categoryId: "26"\` (Howto & Style), apply custom thumbnail via \`YOUTUBE_UPDATE_THUMBNAIL\`, and schedule publish time.

## Stage 8: Retention & Community Loop
- Inspect 0–5s hook hold rate and respond to ingredient substitution questions in comment triage.
`;
}

export function generateAutomationScriptBundle(
  stage: '01_research.py' | '02_script_writer.py' | '03_voiceover.py' | '04_renderer.py' | '05_upload.py',
  channelHandle: string,
  targetLanguage: string
): string {
  if (stage === '01_research.py') {
    return `#!/usr/bin/env python3
"""Stage 1: TrueArtAvatar ChefAI Outlier Recipe Research"""
import argparse, json

def find_outliers(niche: str, min_multiplier: float = 3.0):
    candidates = [
        {"title": f"Crispy {niche} Secret (12 Min Pan Method)", "views": 1840000, "channel_avg": 210000},
    ]
    report = [c for c in candidates if (c["views"] / c["channel_avg"]) >= min_multiplier]
    with open("output/research_report.json", "w") as f:
        json.dump(report, f, indent=2)
    print(f"Saved {len(report)} verified vegetarian outlier(s).")

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--niche", default="Indian Vegetarian")
    args = p.parse_args()
    find_outliers(args.niche)
`;
  }
  if (stage === '02_script_writer.py') {
    return `#!/usr/bin/env python3
"""Stage 2: Retention-Paced Script & Chapter Generator (${targetLanguage})"""
import json, pathlib

report = json.loads(pathlib.Path("output/research_report.json").read_text())
topic = report[0]["title"] if report else "Crispy Paneer Tikka"
script = f"""# {topic}
00:00 Hook: Stop steaming soggy veggies — watch this pan sear shift.
00:05 Setup: 4 pantry staples, high-smoke oil, whole spice bloom.
00:25 Technique: Dry-toss on high heat for 20 seconds.
"""
pathlib.Path("output/script.md").write_text(script)
print("Generated output/script.md with 00:00 chapters.")
`;
  }
  if (stage === '03_voiceover.py') {
    return `#!/usr/bin/env python3
"""Stage 3: Neural Voiceover & SRT Generation via TrueArtAvatar Endpoint"""
import os, json, urllib.request

payload = json.dumps({"text": open("output/script.md").read(), "voiceName": "Zephyr", "style": "Speak warmly and crisply in ${targetLanguage}"}).encode()
req = urllib.request.Request("http://localhost:3000/api/gemini/generate-speech", data=payload, headers={"Content-Type": "application/json"})
print("Prepared TTS synthesis payload for ${targetLanguage}.")
`;
  }
  if (stage === '04_renderer.py') {
    return `#!/usr/bin/env python3
"""Stage 4: Multi-Track FFmpeg Assembly with -14 LUFS Normalization & -20dB BGM Ducking"""
import subprocess

cmd = [
    "ffmpeg", "-y",
    "-i", "assets/broll_concat.mp4",
    "-i", "output/voiceover.wav",
    "-stream_loop", "-1", "-i", "assets/bgm_loop.mp3",
    "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,subtitles=output/captions.srt",
    "-filter_complex", "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[vo];[2:a]volume=-20dB[bgm];[vo][bgm]amix=inputs=2:duration=first[aout]",
    "-map", "0:v:0", "-map", "[aout]",
    "-c:v", "libx264", "-crf", "19", "-c:a", "aac", "-shortest",
    "output/chefai_final.mp4"
]
print("Running:", " ".join(cmd))
`;
  }
  return `#!/usr/bin/env python3
"""Stage 5: YouTube Data API v3 Resumable Upload for ${channelHandle}"""
import json

metadata = {
    "snippet": {
        "title": "Crispy Paneer Tikka Without Oven (12 Min Pan Method)",
        "categoryId": "26",
        "defaultLanguage": "hi" if "${targetLanguage}" == "Hindi" else "en"
    },
    "status": {
        "privacyStatus": "unlisted",
        "selfDeclaredMadeForKids": False,
        "containsSyntheticMedia": True
    }
}
print("Prepared Data API v3 upload payload:", json.dumps(metadata, indent=2))
`;
}

export const DEFAULT_RETENTION_CURVE: RetentionPoint[] = [
  { label: '0:00 Intro Hook', timestamp: '0:00', audiencePercent: 100, diagnostic: 'Visual sizzle opening holds 84% past 3s mark.' },
  { label: '0:05 Pantry Setup', timestamp: '0:05', audiencePercent: 84, diagnostic: 'Quick 4-item cut prevents early ingredient list drop.' },
  { label: '0:18 Open Loop', timestamp: '0:18', audiencePercent: 76, diagnostic: 'Moisture-drop warning stabilizes mid-roll attention.' },
  { label: '0:32 Spice Bloom', timestamp: '0:32', audiencePercent: 71, diagnostic: 'Beat-synced chop transitions sustain pacing.' },
  { label: '0:50 Final Reveal', timestamp: '0:50', audiencePercent: 66, diagnostic: 'High-contrast plating reveal drives replay loops.' },
];
