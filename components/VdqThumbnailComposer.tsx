import React, { useEffect, useRef, useState } from 'react';
import { Download, Eye, LayoutTemplate, Smartphone, Monitor, Columns3 } from 'lucide-react';
import { ThumbnailConfig } from '../utils/vdqEngine';

interface VdqThumbnailComposerProps {
  defaultTitle: string;
  channelName: string;
}

const THEME_PRESETS: Record<
  ThumbnailConfig['presetTheme'],
  { label: string; bgStart: string; bgEnd: string; accent: string; glow: string }
> = {
  slate_blue: {
    label: 'Ocean Slate',
    bgStart: '#0f172a',
    bgEnd: '#1e3a8a',
    accent: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.25)',
  },
  crimson_alert: {
    label: 'Alert Crimson',
    bgStart: '#111827',
    bgEnd: '#7f1d1d',
    accent: '#fbbf24',
    glow: 'rgba(239, 68, 68, 0.28)',
  },
  emerald_growth: {
    label: 'Growth Emerald',
    bgStart: '#091915',
    bgEnd: '#065f46',
    accent: '#4ade80',
    glow: 'rgba(16, 185, 129, 0.26)',
  },
  amber_bold: {
    label: 'Studio Amber',
    bgStart: '#14110b',
    bgEnd: '#78350f',
    accent: '#facc15',
    glow: 'rgba(245, 158, 11, 0.28)',
  },
  midnight_indigo: {
    label: 'Deep Indigo',
    bgStart: '#0b0d1b',
    bgEnd: '#312e81',
    accent: '#f8fafc',
    glow: 'rgba(99, 102, 241, 0.26)',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines.slice(0, 3);
}

export const VdqThumbnailComposer: React.FC<VdqThumbnailComposerProps> = ({
  defaultTitle,
  channelName,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile' | 'suggested'>('desktop');
  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');

  const [config, setConfig] = useState<ThumbnailConfig>({
    headline: '1 SIMPLE FIX',
    subline: 'Double Watch Time',
    badgeText: '2026 DATA',
    presetTheme: 'slate_blue',
    layout: 'left_text',
    accentColor: '#38bdf8',
    showFacePlaceholder: true,
    showRuleOfThirds: false,
    fontSizeScale: 1,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1280;
    const h = 720;
    const theme = THEME_PRESETS[config.presetTheme];

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, theme.bgStart);
    bgGrad.addColorStop(1, theme.bgEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle geometric studio glow
    const rad = ctx.createRadialGradient(
      config.layout === 'center_bold' ? w * 0.5 : w * 0.76,
      h * 0.44,
      40,
      config.layout === 'center_bold' ? w * 0.5 : w * 0.76,
      h * 0.44,
      460
    );
    rad.addColorStop(0, theme.glow);
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // Subtle chart trend graphic in background
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.85);
    ctx.lineTo(w * 0.25, h * 0.72);
    ctx.lineTo(w * 0.48, h * 0.68);
    ctx.lineTo(w * 0.68, h * 0.46);
    ctx.lineTo(w * 0.85, h * 0.34);
    ctx.lineTo(w, h * 0.16);
    ctx.stroke();

    // Split contrast divider
    if (config.layout === 'split_contrast') {
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.fillRect(w * 0.5, 0, w * 0.5, h);
      ctx.strokeStyle = config.accentColor || theme.accent;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.stroke();
    }

    // Focal subject silhouette frame
    if (config.showFacePlaceholder && config.layout !== 'center_bold') {
      const fx = config.layout === 'split_contrast' ? w * 0.75 : w * 0.78;
      const fy = h * 0.55;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.strokeStyle = config.accentColor || theme.accent;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(fx, fy - 70, 96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(fx - 150, fy + 46, 300, 240, [80, 80, 0, 0]);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '600 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SUBJECT FRAME', fx, fy + 165);
    }

    // Badge / Kicker text
    if (config.badgeText.trim()) {
      ctx.font = '700 28px system-ui, sans-serif';
      const bw = ctx.measureText(config.badgeText.toUpperCase()).width + 44;
      const bx = config.layout === 'center_bold' ? (w - bw) / 2 : 76;
      const by = 88;
      ctx.fillStyle = config.accentColor || theme.accent;
      ctx.fillRect(bx, by, bw, 54);
      ctx.fillStyle = '#090d16';
      ctx.textAlign = 'left';
      ctx.fillText(config.badgeText.toUpperCase(), bx + 22, by + 37);
    }

    // Main Headline with dark stroke for mobile legibility
    const mainSize = Math.round(122 * config.fontSizeScale);
    ctx.font = `900 ${mainSize}px system-ui, sans-serif`;
    ctx.textAlign = config.layout === 'center_bold' ? 'center' : 'left';
    const maxW = config.layout === 'center_bold' ? w * 0.86 : w * 0.54;
    const lines = wrapCanvasText(ctx, config.headline.toUpperCase(), maxW);
    const tx = config.layout === 'center_bold' ? w / 2 : 76;
    let ty = 290;

    for (const line of lines) {
      ctx.lineWidth = 14;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.lineJoin = 'round';
      ctx.strokeText(line, tx, ty);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(line, tx, ty);
      ty += mainSize * 1.06;
    }

    // Subline
    if (config.subline.trim()) {
      ctx.font = '700 50px system-ui, sans-serif';
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.strokeText(config.subline, tx, ty + 20);
      ctx.fillStyle = config.accentColor || theme.accent;
      ctx.fillText(config.subline, tx, ty + 20);
    }

    // Bottom-right duration safe-zone guide (subtle)
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.fillRect(w - 134, h - 62, 108, 40);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('11:42', w - 80, h - 34);

    // Optional Rule of Thirds Grid
    if (config.showRuleOfThirds) {
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      [w / 3, (2 * w) / 3].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      });
      [h / 3, (2 * h) / 3].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      });
      ctx.setLineDash([]);
    }

    setPreviewDataUrl(canvas.toDataURL('image/png'));
  }, [config]);

  const handleDownloadPng = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `trueartavatarvdq-thumbnail-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const wordCount = config.headline.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Left Controls */}
      <div className="xl:col-span-4 space-y-5">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-sm font-semibold text-white">Thumbnail Composer</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Design 1280×720 high-contrast thumbnails with mobile readability checks.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label className="text-slate-300 font-medium">Headline Overlay (2–4 words ideal)</label>
              <span
                className={`font-mono tabular-nums ${
                  wordCount <= 4 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {wordCount} words
              </span>
            </div>
            <input
              type="text"
              value={config.headline}
              onChange={(e) => setConfig((prev) => ({ ...prev, headline: e.target.value }))}
              className="w-full rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              placeholder="e.g. 1 SIMPLE FIX"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 font-medium mb-1.5">Subline</label>
              <input
                type="text"
                value={config.subline}
                onChange={(e) => setConfig((prev) => ({ ...prev, subline: e.target.value }))}
                className="w-full rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 font-medium mb-1.5">Corner Tag</label>
              <input
                type="text"
                value={config.badgeText}
                onChange={(e) => setConfig((prev) => ({ ...prev, badgeText: e.target.value }))}
                className="w-full rounded-lg border border-slate-800 bg-[#0d1017] px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 font-medium mb-1.5">Background Theme</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(THEME_PRESETS) as Array<ThumbnailConfig['presetTheme']>).map((key) => {
                const t = THEME_PRESETS[key];
                const active = config.presetTheme === key;
                return (
                  <button
                    key={key}
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, presetTheme: key, accentColor: t.accent }))
                    }
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs transition-colors whitespace-nowrap ${
                      active
                        ? 'border-blue-500 bg-blue-500/15 text-white'
                        : 'border-slate-800 bg-[#11151d] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ background: `linear-gradient(135deg, ${t.bgEnd}, ${t.accent})` }}
                    />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 font-medium mb-1.5">Composition Layout</label>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d1017] border border-slate-800">
              {(
                [
                  { id: 'left_text', label: 'Left Text' },
                  { id: 'center_bold', label: 'Centered' },
                  { id: 'split_contrast', label: 'Split View' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setConfig((prev) => ({ ...prev, layout: item.id }))}
                  className={`flex-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    config.layout === item.id
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label className="text-slate-300 font-medium">Text Scale</label>
              <span className="font-mono tabular-nums text-slate-400">
                {Math.round(config.fontSizeScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.75}
              max={1.25}
              step={0.05}
              value={config.fontSizeScale}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, fontSizeScale: Number(e.target.value) }))
              }
              className="w-full accent-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={config.showFacePlaceholder}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, showFacePlaceholder: e.target.checked }))
                }
                className="accent-blue-500"
              />
              <span>Subject Guide</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={config.showRuleOfThirds}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, showRuleOfThirds: e.target.checked }))
                }
                className="accent-blue-500"
              />
              <span>Rule of Thirds</span>
            </label>
          </div>

          <button
            onClick={handleDownloadPng}
            className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download 1280×720 PNG</span>
          </button>
        </div>
      </div>

      {/* Right Canvas + Multi-Surface Feed Preview */}
      <div className="xl:col-span-8 space-y-5">
        <div className="rounded-xl border border-slate-800 bg-[#11151d] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
              <LayoutTemplate className="w-4 h-4 text-blue-400" />
              <span>Master Canvas (16:9 · 1280×720)</span>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {wordCount <= 4 ? 'Mobile Safe: Optimal' : 'Review Word Count'}
            </span>
          </div>
          <div className="rounded-lg overflow-hidden border border-slate-800 bg-black">
            <canvas ref={canvasRef} width={1280} height={720} className="w-full h-auto block" />
          </div>
        </div>

        {/* Feed Simulator */}
        <div className="rounded-xl border border-slate-800 bg-[#11151d] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
              <Eye className="w-4 h-4 text-blue-400" />
              <span>Live Feed Preview Simulator</span>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d1017] border border-slate-800">
              {(
                [
                  { id: 'desktop', label: 'Desktop', icon: Monitor },
                  { id: 'mobile', label: 'Mobile', icon: Smartphone },
                  { id: 'suggested', label: 'Suggested', icon: Columns3 },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    onClick={() => setPreviewMode(m.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                      previewMode === m.id
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {previewMode === 'desktop' && (
            <div className="max-w-[360px]">
              {previewDataUrl && (
                <img
                  src={previewDataUrl}
                  alt="Desktop feed thumbnail preview"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-video rounded-lg object-cover border border-slate-800"
                />
              )}
              <div className="mt-2.5">
                <div className="text-sm font-semibold text-white leading-snug line-clamp-2">
                  {defaultTitle}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {channelName} · 42.8K views · 3 days ago
                </div>
              </div>
            </div>
          )}

          {previewMode === 'mobile' && (
            <div className="max-w-[290px] rounded-xl border border-slate-800 bg-[#0b0e14] p-3">
              {previewDataUrl && (
                <img
                  src={previewDataUrl}
                  alt="Mobile feed thumbnail preview"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-video rounded-md object-cover"
                />
              )}
              <div className="mt-2 text-xs font-semibold text-white line-clamp-2 leading-snug">
                {defaultTitle}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {channelName} · 42K · 3d
              </div>
            </div>
          )}

          {previewMode === 'suggested' && (
            <div className="max-w-[380px] flex gap-3 items-start">
              {previewDataUrl && (
                <img
                  src={previewDataUrl}
                  alt="Suggested sidebar thumbnail preview"
                  referrerPolicy="no-referrer"
                  className="w-[168px] shrink-0 aspect-video rounded-md object-cover border border-slate-800"
                />
              )}
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white line-clamp-2 leading-snug">
                  {defaultTitle}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">{channelName}</div>
                <div className="text-[11px] text-slate-500">42K views · 3 days ago</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VdqThumbnailComposer;
