// TrueArtAvatar Deterministic HTML5-to-Video Engine, Linter & Frame Rasterizer
import { sanitizeRenderHtml } from './clientSecurity';

export interface TimelineClipItem {
  id: string;
  label: string;
  startSec: number;
  durationSec: number;
  trackIndex: number;
  transition: string;
  tagName: string;
}

export type LintSeverity = 'error' | 'warning' | 'info';

export interface CompositionLintIssue {
  ruleId: string;
  severity: LintSeverity;
  message: string;
  suggestion: string;
}

export interface CompositionLintReport {
  valid: boolean;
  errorCount: number;
  warningCount: number;
  clipCount: number;
  totalComputedDurationSec: number;
  issues: CompositionLintIssue[];
}

export function parseCompositionClips(htmlCode: string): TimelineClipItem[] {
  if (typeof window === 'undefined' || !htmlCode) return [];
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlCode, 'text/html');
    const nodes = Array.from(doc.querySelectorAll('.clip, [data-start], [data-duration]'));
    const clips: TimelineClipItem[] = [];

    nodes.forEach((el, idx) => {
      const startRaw = el.getAttribute('data-start');
      const durRaw = el.getAttribute('data-duration');
      const trackRaw = el.getAttribute('data-track-index');
      const startSec = startRaw !== null ? Math.max(0, parseFloat(startRaw) || 0) : 0;
      const durationSec = durRaw !== null ? Math.max(0.25, parseFloat(durRaw) || 2) : 3;
      const trackIndex = trackRaw !== null ? Math.max(0, parseInt(trackRaw, 10) || 0) : 0;
      const label =
        el.getAttribute('data-label') ||
        el.getAttribute('data-composition-id') ||
        el.id ||
        (el.textContent || '').trim().slice(0, 28) ||
        `${el.tagName.toLowerCase()} #${idx + 1}`;

      clips.push({
        id: el.id || `clip-${idx + 1}`,
        label: label.replace(/\s+/g, ' ').trim(),
        startSec,
        durationSec,
        trackIndex,
        transition: el.getAttribute('data-transition') || 'cut',
        tagName: el.tagName.toLowerCase(),
      });
    });

    return clips;
  } catch {
    return [];
  }
}

export function lintCompositionHtml(htmlCode: string): CompositionLintReport {
  const issues: CompositionLintIssue[] = [];
  const raw = String(htmlCode || '');
  const clips = parseCompositionClips(raw);

  if (!raw.trim()) {
    issues.push({
      ruleId: 'empty_composition',
      severity: 'error',
      message: 'Composition HTML is empty.',
      suggestion: 'Select a template or generate an HTML motion composition first.',
    });
  }

  if (typeof window !== 'undefined' && raw.trim()) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, 'text/html');

    if (!doc.querySelector('.viewport')) {
      issues.push({
        ruleId: 'missing_viewport',
        severity: 'warning',
        message: 'Root container is missing class="viewport".',
        suggestion: 'Wrap composition markup inside <div class="viewport"> for exact 16:9 / 9:16 aspect scaling.',
      });
    }

    const timedNodes = Array.from(doc.querySelectorAll('[data-start], [data-duration]'));
    timedNodes.forEach((node, idx) => {
      if (!node.classList.contains('clip')) {
        issues.push({
          ruleId: 'missing_clip_class',
          severity: 'error',
          message: `Timed element <${node.tagName.toLowerCase()}> (#${idx + 1}) has data-start/data-duration without class="clip".`,
          suggestion: 'Add class="clip" so the deterministic seek engine controls element lifecycle.',
        });
      }
      const ds = node.getAttribute('data-start');
      const dd = node.getAttribute('data-duration');
      if (ds !== null && (Number.isNaN(Number(ds)) || Number(ds) < 0)) {
        issues.push({
          ruleId: 'invalid_timing_bounds',
          severity: 'error',
          message: `Element <${node.tagName.toLowerCase()}> (#${idx + 1}) has invalid data-start="${ds}".`,
          suggestion: 'Use a non-negative numeric value in seconds (e.g. data-start="1.5").',
        });
      }
      if (dd !== null && (Number.isNaN(Number(dd)) || Number(dd) <= 0)) {
        issues.push({
          ruleId: 'invalid_timing_bounds',
          severity: 'error',
          message: `Element <${node.tagName.toLowerCase()}> (#${idx + 1}) has non-positive data-duration="${dd}".`,
          suggestion: 'Set data-duration to a positive number of seconds (e.g. data-duration="3").',
        });
      }
    });

    if (clips.length === 0 && !raw.includes('@keyframes') && !raw.includes('--progress')) {
      issues.push({
        ruleId: 'missing_seek_timing',
        severity: 'warning',
        message: 'No .clip elements, @keyframes, or --progress CSS variables detected.',
        suggestion: 'Add class="clip" data-start="0" data-duration="3" or CSS animations so frames vary over time.',
      });
    }
  }

  // Non-deterministic JS API checks
  const nonDeterministicPatterns: { pattern: RegExp; rule: string; label: string }[] = [
    { pattern: /\bDate\.now\s*\(|\bnew\s+Date\s*\(/, rule: 'non_deterministic_clock', label: 'Date.now() / new Date()' },
    { pattern: /\bMath\.random\s*\(/, rule: 'non_deterministic_random', label: 'Math.random()' },
    { pattern: /\bperformance\.now\s*\(/, rule: 'non_deterministic_clock', label: 'performance.now()' },
    { pattern: /\bsetInterval\s*\(|\bsetTimeout\s*\(|\brequestAnimationFrame\s*\(/, rule: 'imperative_timer_loop', label: 'setInterval/setTimeout/requestAnimationFrame' },
  ];

  nonDeterministicPatterns.forEach(({ pattern, rule, label }) => {
    if (pattern.test(raw)) {
      issues.push({
        ruleId: rule,
        severity: 'error',
        message: `Detected non-deterministic runtime call: ${label}.`,
        suggestion: 'Remove live clocks/timers and drive motion via CSS @keyframes, --t, or --progress.',
      });
    }
  });

  if (/(\.play\s*\(|\.pause\s*\(|\.currentTime\s*=)/.test(raw)) {
    issues.push({
      ruleId: 'imperative_media_playback',
      severity: 'error',
      message: 'Detected imperative media control (.play(), .pause(), or .currentTime =).',
      suggestion: 'Use declarative data-start / data-duration / data-volume attributes instead of manual playback.',
    });
  }

  if (/https?:\/\/[^\s"'<>]+/i.test(raw)) {
    issues.push({
      ruleId: 'external_network_asset',
      severity: 'warning',
      message: 'External http(s) URL referenced inside composition.',
      suggestion: 'Prefer inline SVG, data URIs, or bundled CSS to keep frame captures hermetic and zero-taint.',
    });
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;
  const maxEnd = clips.reduce((acc, c) => Math.max(acc, c.startSec + c.durationSec), 0);

  return {
    valid: errorCount === 0,
    errorCount,
    warningCount,
    clipCount: clips.length,
    totalComputedDurationSec: Number(maxEnd.toFixed(2)),
    issues,
  };
}

export function autoFixCompositionHtml(htmlCode: string): string {
  const safeInput = sanitizeRenderHtml(htmlCode);
  if (typeof window === 'undefined' || !safeInput.trim()) return safeInput;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(safeInput, 'text/html');

    doc.querySelectorAll('[data-start], [data-duration]').forEach((el) => {
      if (!el.classList.contains('clip')) {
        el.classList.add('clip');
      }
      const start = parseFloat(el.getAttribute('data-start') || '0');
      const dur = parseFloat(el.getAttribute('data-duration') || '3');
      if (Number.isNaN(start) || start < 0) el.setAttribute('data-start', '0');
      if (Number.isNaN(dur) || dur <= 0) el.setAttribute('data-duration', '3');
    });

    if (!doc.querySelector('.viewport')) {
      return `<div class="viewport" style="width:100%;height:100%;position:relative;overflow:hidden;">\n${doc.body.innerHTML}\n</div>`;
    }
    return doc.body.innerHTML;
  } catch {
    return safeInput;
  }
}

/**
 * Generates an HTML document with embedded deterministic timeline seeking runtime.
 * Supports window.postMessage({ type: 'TA_SEEK', tSec, totalSec }) without allow-same-origin.
 */
export function buildSeekableHtmlDocument(
  htmlCode: string,
  initialTimeSec = 0,
  totalDurationSec = 6,
  fps = 30
): string {
  const safeTotal = Math.max(0.1, totalDurationSec);
  const clampedT = Math.min(safeTotal, Math.max(0, initialTimeSec));
  const initialProgress = clampedT / safeTotal;
  const sanitizedMarkup = sanitizeRenderHtml(htmlCode);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    :root {
      --t: ${clampedT.toFixed(4)}s;
      --t-num: ${clampedT.toFixed(4)};
      --progress: ${initialProgress.toFixed(5)};
      --fps: ${fps};
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #050711;
    }
    .viewport {
      width: 100%;
      height: 100%;
      position: relative;
      overflow: hidden;
    }
    .clip {
      transition: none !important;
    }
  </style>
</head>
<body>
  ${sanitizedMarkup}
  <script>
    (function() {
      function seekAll(tSec, totalSec) {
        var dur = Math.max(0.1, Number(totalSec) || ${safeTotal});
        var t = Math.max(0, Math.min(dur, Number(tSec) || 0));
        var p = t / dur;
        var root = document.documentElement;
        root.style.setProperty('--t', t.toFixed(4) + 's');
        root.style.setProperty('--t-num', t.toFixed(4));
        root.style.setProperty('--progress', p.toFixed(5));

        var clips = document.querySelectorAll('.clip, [data-start], [data-duration]');
        for (var i = 0; i < clips.length; i++) {
          var el = clips[i];
          var start = parseFloat(el.getAttribute('data-start') || '0');
          var length = parseFloat(el.getAttribute('data-duration') || String(dur));
          if (isNaN(start)) start = 0;
          if (isNaN(length) || length <= 0) length = dur;
          var end = start + length;
          var active = t >= start && t <= end;
          var clipLocal = Math.max(0, Math.min(length, t - start));
          var clipProg = length > 0 ? clipLocal / length : 0;

          el.style.setProperty('--clip-t', clipLocal.toFixed(4) + 's');
          el.style.setProperty('--clip-progress', clipProg.toFixed(5));

          if (!active) {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
          } else {
            var transition = el.getAttribute('data-transition') || 'fade';
            var fadeWindow = Math.min(0.3, length * 0.2);
            var alpha = 1;
            if (transition === 'fade' && fadeWindow > 0.01) {
              if (clipLocal < fadeWindow) alpha = clipLocal / fadeWindow;
              else if (end - t < fadeWindow) alpha = Math.max(0, (end - t) / fadeWindow);
            }
            el.style.visibility = 'visible';
            el.style.opacity = String(Math.max(0, Math.min(1, alpha)));
          }
        }

        // Deterministically freeze and seek Web Animations API & CSS @keyframes
        if (typeof document.getAnimations === 'function') {
          var anims = document.getAnimations();
          for (var j = 0; j < anims.length; j++) {
            try {
              anims[j].pause();
              anims[j].currentTime = t * 1000;
            } catch (e) {}
          }
        }

        if (typeof window.__timelines === 'object' && Array.isArray(window.__timelines)) {
          for (var k = 0; k < window.__timelines.length; k++) {
            try {
              var tl = window.__timelines[k];
              if (tl && typeof tl.pause === 'function' && typeof tl.seek === 'function') {
                tl.pause();
                tl.seek(t);
              }
            } catch (e) {}
          }
        }

        if (typeof window.__onSeek === 'function') {
          try { window.__onSeek(t, p); } catch (e) {}
        }
      }

      window.__seekTimeline = seekAll;
      window.addEventListener('message', function(ev) {
        if (ev && ev.data && ev.data.type === 'TA_SEEK') {
          seekAll(ev.data.tSec, ev.data.totalSec);
        }
      });
      seekAll(${clampedT}, ${safeTotal});
    })();
  </script>
</body>
</html>`;
}

/**
 * Evaluates all declarative clip timing & CSS variable state directly for hermetic SVG foreignObject rasterization.
 */
function buildStaticSvgFrameMarkup(
  htmlCode: string,
  tSec: number,
  totalSec: number,
  width: number,
  height: number
): string {
  const progress = Math.max(0, Math.min(1, tSec / Math.max(0.1, totalSec)));
  const cleanHtml = sanitizeRenderHtml(htmlCode);
  let processedHtml = cleanHtml;

  if (typeof window !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(cleanHtml, 'text/html');
      doc.querySelectorAll('.clip, [data-start], [data-duration]').forEach((el) => {
        const htmlEl = el as HTMLElement;
        const start = parseFloat(htmlEl.getAttribute('data-start') || '0') || 0;
        const dur = parseFloat(htmlEl.getAttribute('data-duration') || String(totalSec)) || totalSec;
        const end = start + dur;
        const active = tSec >= start && tSec <= end;
        const clipLocal = Math.max(0, Math.min(dur, tSec - start));
        const clipProg = dur > 0 ? clipLocal / dur : 0;

        htmlEl.style.setProperty('--clip-t', `${clipLocal.toFixed(4)}s`);
        htmlEl.style.setProperty('--clip-progress', clipProg.toFixed(5));
        if (!active) {
          htmlEl.style.opacity = '0';
          htmlEl.style.visibility = 'hidden';
        } else {
          const trans = htmlEl.getAttribute('data-transition') || 'fade';
          const fadeWin = Math.min(0.3, dur * 0.2);
          let alpha = 1;
          if (trans === 'fade' && fadeWin > 0.01) {
            if (clipLocal < fadeWin) alpha = clipLocal / fadeWin;
            else if (end - tSec < fadeWin) alpha = Math.max(0, (end - tSec) / fadeWin);
          }
          htmlEl.style.visibility = 'visible';
          htmlEl.style.opacity = String(Math.max(0, Math.min(1, alpha)));
        }
      });

      // Pause any inline CSS animations cleanly at exact delay offset for still snapshot
      doc.querySelectorAll<HTMLElement>('[style*="animation"]').forEach((el) => {
        el.style.animationPlayState = 'paused';
        el.style.animationDelay = `-${tSec.toFixed(3)}s`;
      });

      processedHtml = doc.body.innerHTML;
    } catch {
      processedHtml = htmlCode;
    }
  }

  // Strip script tags for SVG foreignObject XML safety & normalize self-closing void HTML tags cleanly
  const serializer = typeof window !== 'undefined' ? new XMLSerializer() : null;
  let xmlSafeHtml = processedHtml.replace(/<script[\s\S]*?<\/script>/gi, '');
  if (serializer && typeof window !== 'undefined') {
    try {
      const parser = new DOMParser();
      const parsed = parser.parseFromString(`<div xmlns="http://www.w3.org/1999/xhtml" class="ta-root">${xmlSafeHtml}</div>`, 'text/html');
      const rootNode = parsed.body.firstElementChild;
      if (rootNode) {
        xmlSafeHtml = serializer.serializeToString(rootNode);
      }
    } catch {
      xmlSafeHtml = `<div xmlns="http://www.w3.org/1999/xhtml" class="ta-root">${xmlSafeHtml}</div>`;
    }
  } else {
    xmlSafeHtml = `<div xmlns="http://www.w3.org/1999/xhtml" class="ta-root">${xmlSafeHtml}</div>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <foreignObject x="0" y="0" width="${width}" height="${height}">
    <div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;background:#050711;overflow:hidden;position:relative;--t:${tSec.toFixed(4)}s;--t-num:${tSec.toFixed(4)};--progress:${progress.toFixed(5)};">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .ta-root, .viewport { width: 100%; height: 100%; position: relative; }
      </style>
      ${xmlSafeHtml}
    </div>
  </foreignObject>
</svg>`;
}

/**
 * Deterministically rasterizes frame `tSec` of HTML composition to base64 PNG via SVG foreignObject -> Canvas.
 */
export async function rasterizeCompositionFrameToPng(
  htmlCode: string,
  tSec: number,
  totalSec: number,
  width = 1280,
  height = 720,
  fallbackTitle = 'TrueArtAvatar Motion Frame'
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to initialize 2D canvas context for frame capture.');

  const svgString = buildStaticSvgFrameMarkup(htmlCode, tSec, totalSec, width, height);
  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        ctx.fillStyle = '#050711';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        drawFallbackCanvasFrame(ctx, width, height, tSec, totalSec, fallbackTitle);
        resolve(canvas.toDataURL('image/png'));
      }
    };
    img.onerror = () => {
      drawFallbackCanvasFrame(ctx, width, height, tSec, totalSec, fallbackTitle);
      resolve(canvas.toDataURL('image/png'));
    };
    img.src = svgDataUrl;
  });
}

function drawFallbackCanvasFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tSec: number,
  totalSec: number,
  title: string
) {
  const progress = Math.max(0, Math.min(1, tSec / Math.max(0.1, totalSec)));
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#090d1a');
  grad.addColorStop(1, '#111827');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${Math.round(height * 0.06)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(title, width / 2, height * 0.48);

  ctx.fillStyle = '#38bdf8';
  ctx.font = `600 ${Math.round(height * 0.032)}px monospace`;
  ctx.fillText(`t = ${tSec.toFixed(2)}s / ${totalSec.toFixed(1)}s`, width / 2, height * 0.56);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(width * 0.2, height * 0.64, width * 0.6, 8);
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(width * 0.2, height * 0.64, width * 0.6 * progress, 8);
}

export function buildFfmpegCommandPreview(opts: {
  action: 'convert' | 'trim' | 'speed' | 'audio_extract' | 'render';
  format: string;
  crf: number;
  preset: string;
  trimStart?: string;
  trimEnd?: string;
  speedMultiplier?: number;
  fps?: number;
  resolution?: string;
}): string {
  const fmt = opts.format || 'mp4';
  if (opts.action === 'render') {
    const codec = fmt === 'webm' ? 'libvpx-vp9' : fmt === 'mov' ? 'prores_ks' : fmt === 'gif' ? 'paletteuse' : 'libx264';
    return `ffmpeg -y -framerate ${opts.fps || 30} -i frame_%05d.png -c:v ${codec} -crf ${opts.crf} -preset ${opts.preset} -pix_fmt yuv420p output.${fmt}`;
  }
  if (opts.action === 'trim') {
    return `ffmpeg -y -ss ${opts.trimStart || '00:00:00'} -to ${opts.trimEnd || '00:00:05'} -i input.mp4 -c:v libx264 -crf ${opts.crf} -preset ${opts.preset} output.${fmt}`;
  }
  if (opts.action === 'speed') {
    const spd = opts.speedMultiplier || 1;
    const pts = (1 / Math.max(0.25, spd)).toFixed(3);
    return `ffmpeg -y -i input.mp4 -vf "setpts=${pts}*PTS" -af "atempo=${spd}" -c:v libx264 -crf ${opts.crf} output.${fmt}`;
  }
  if (opts.action === 'audio_extract') {
    return `ffmpeg -y -i input.mp4 -vn -c:a pcm_s16le -ar 44100 output_audio.wav`;
  }
  return `ffmpeg -y -i input.mp4 -c:v libx264 -crf ${opts.crf} -preset ${opts.preset} -pix_fmt yuv420p output.${fmt}`;
}

export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read media file'));
    reader.readAsDataURL(file);
  });
}

export function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}
