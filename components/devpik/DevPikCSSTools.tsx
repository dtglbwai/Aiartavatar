import React, { useState, useMemo } from 'react';
import { 
  Palette, 
  Layers, 
  Sliders, 
  Copy, 
  Check, 
  CheckCircle2, 
  XCircle, 
  Type,
  Sun,
  Eye
} from 'lucide-react';

interface DevPikCSSToolsProps {
  onCopy: (text: string, key: string) => void;
  copiedKey: string | null;
}

export const DevPikCSSTools: React.FC<DevPikCSSToolsProps> = ({ onCopy, copiedKey }) => {
  const [activeTab, setActiveTab] = useState<'shadow' | 'gradient' | 'glass' | 'color' | 'pxrem'>('shadow');

  // --- 1. Box Shadow Generator ---
  const [shadowX, setShadowX] = useState(0);
  const [shadowY, setShadowY] = useState(12);
  const [shadowBlur, setShadowBlur] = useState(24);
  const [shadowSpread, setShadowSpread] = useState(-4);
  const [shadowColor, setShadowColor] = useState('#000000');
  const [shadowOpacity, setShadowOpacity] = useState(0.45);
  const [isInset, setIsInset] = useState(false);

  const shadowCss = useMemo(() => {
    const r = parseInt(shadowColor.slice(1, 3), 16) || 0;
    const g = parseInt(shadowColor.slice(3, 5), 16) || 0;
    const b = parseInt(shadowColor.slice(5, 7), 16) || 0;
    const val = `${isInset ? 'inset ' : ''}${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px rgba(${r}, ${g}, ${b}, ${shadowOpacity})`;
    return `box-shadow: ${val};`;
  }, [shadowX, shadowY, shadowBlur, shadowSpread, shadowColor, shadowOpacity, isInset]);

  // --- 2. Gradient Generator ---
  const [gradType, setGradType] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [gradAngle, setGradAngle] = useState(135);
  const [color1, setColor1] = useState('#10b981');
  const [color2, setColor2] = useState('#06b6d4');

  const gradientCss = useMemo(() => {
    if (gradType === 'linear') {
      return `background: linear-gradient(${gradAngle}deg, ${color1}, ${color2});`;
    } else if (gradType === 'radial') {
      return `background: radial-gradient(circle, ${color1}, ${color2});`;
    } else {
      return `background: conic-gradient(from ${gradAngle}deg, ${color1}, ${color2});`;
    }
  }, [gradType, gradAngle, color1, color2]);

  // --- 3. Glassmorphism ---
  const [glassBlur, setGlassBlur] = useState(16);
  const [glassOpacity, setGlassOpacity] = useState(0.15);
  const [glassBorder, setGlassBorder] = useState(0.2);

  const glassCss = `background: rgba(255, 255, 255, ${glassOpacity});\nbackdrop-filter: blur(${glassBlur}px);\n-webkit-backdrop-filter: blur(${glassBlur}px);\nborder: 1px solid rgba(255, 255, 255, ${glassBorder});\nborder-radius: 16px;`;

  // --- 4. Color & WCAG Contrast ---
  const [textColor, setTextColor] = useState('#ffffff');
  const [bgColor, setBgColor] = useState('#0d1117');

  const getLuminance = (hex: string) => {
    const rgb = [
      parseInt(hex.slice(1, 3), 16) || 0,
      parseInt(hex.slice(3, 5), 16) || 0,
      parseInt(hex.slice(5, 7), 16) || 0,
    ].map(v => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };

  const contrastRatio = useMemo(() => {
    const l1 = getLuminance(textColor);
    const l2 = getLuminance(bgColor);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    return parseFloat(ratio.toFixed(2));
  }, [textColor, bgColor]);

  // --- 5. PX to REM & Fluid Typography ---
  const [baseRootPx, setBaseRootPx] = useState(16);
  const [pxInput, setPxInput] = useState(24);
  const remValue = (pxInput / baseRootPx).toFixed(3);

  return (
    <div className="space-y-6">
      {/* Subtabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#30363d] pb-3 font-mono text-xs">
        {[
          { id: 'shadow', label: 'Box Shadow Studio', icon: <Layers className="w-4 h-4 text-emerald-400" /> },
          { id: 'gradient', label: 'CSS Gradient Generator', icon: <Palette className="w-4 h-4 text-cyan-400" /> },
          { id: 'glass', label: 'Glassmorphism Studio', icon: <Eye className="w-4 h-4 text-purple-400" /> },
          { id: 'color', label: 'WCAG Contrast Ratio', icon: <Sun className="w-4 h-4 text-amber-400" /> },
          { id: 'pxrem', label: 'PX to REM & Fluid Font', icon: <Type className="w-4 h-4 text-blue-400" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeTab === tab.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-[#161b22] text-gray-400 hover:text-white'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. Box Shadow */}
      {activeTab === 'shadow' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4 bg-[#161b22] border border-[#30363d] rounded-xl p-5 font-mono text-xs">
            <h3 className="font-semibold text-white">Box Shadow Parameters</h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-gray-400 mb-1">
                  <span>Horizontal Offset</span>
                  <span>{shadowX}px</span>
                </div>
                <input
                  type="range" min={-50} max={50} value={shadowX}
                  onChange={(e) => setShadowX(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-400 mb-1">
                  <span>Vertical Offset</span>
                  <span>{shadowY}px</span>
                </div>
                <input
                  type="range" min={-50} max={50} value={shadowY}
                  onChange={(e) => setShadowY(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-400 mb-1">
                  <span>Blur Radius</span>
                  <span>{shadowBlur}px</span>
                </div>
                <input
                  type="range" min={0} max={100} value={shadowBlur}
                  onChange={(e) => setShadowBlur(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-400 mb-1">
                  <span>Spread Radius</span>
                  <span>{shadowSpread}px</span>
                </div>
                <input
                  type="range" min={-30} max={50} value={shadowSpread}
                  onChange={(e) => setShadowSpread(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-gray-400 block mb-1">Color</label>
                  <input
                    type="color" value={shadowColor}
                    onChange={(e) => setShadowColor(e.target.value)}
                    className="w-full h-8 bg-transparent cursor-pointer rounded"
                  />
                </div>
                <label className="flex items-center gap-2 text-gray-300 pt-5 cursor-pointer">
                  <input
                    type="checkbox" checked={isInset}
                    onChange={(e) => setIsInset(e.target.checked)}
                    className="rounded bg-[#0d1117] text-emerald-500"
                  />
                  Inset Shadow
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="h-64 bg-[#0d1117] border border-[#30363d] rounded-2xl flex items-center justify-center p-8">
              <div
                className="w-44 h-32 bg-[#161b22] border border-[#30363d] rounded-xl flex items-center justify-center text-xs font-mono text-gray-300 transition-all duration-150"
                style={{
                  boxShadow: shadowCss.replace('box-shadow: ', '').replace(';', ''),
                }}
              >
                Preview Card
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#161b22] border border-[#30363d] flex items-center justify-between font-mono text-xs">
              <code className="text-emerald-300 truncate max-w-sm">{shadowCss}</code>
              <button
                onClick={() => onCopy(shadowCss, 'css_shadow')}
                className="px-3 py-1.5 rounded-lg bg-[#21262d] text-gray-200 hover:text-white flex items-center gap-1.5"
              >
                {copiedKey === 'css_shadow' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                Copy CSS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Gradient Generator */}
      {activeTab === 'gradient' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4 bg-[#161b22] border border-[#30363d] rounded-xl p-5 font-mono text-xs">
            <h3 className="font-semibold text-white">Gradient Controls</h3>

            <div className="flex gap-2">
              {(['linear', 'radial', 'conic'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setGradType(t)}
                  className={`px-3 py-1 rounded capitalize transition ${
                    gradType === t ? 'bg-cyan-500 text-black font-semibold' : 'bg-[#0d1117] text-gray-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {gradType !== 'radial' && (
              <div>
                <div className="flex justify-between text-gray-400 mb-1">
                  <span>Angle</span>
                  <span>{gradAngle}°</span>
                </div>
                <input
                  type="range" min={0} max={360} value={gradAngle}
                  onChange={(e) => setGradAngle(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 block mb-1">Color 1</label>
                <input
                  type="color" value={color1}
                  onChange={(e) => setColor1(e.target.value)}
                  className="w-full h-8 bg-transparent cursor-pointer rounded"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Color 2</label>
                <input
                  type="color" value={color2}
                  onChange={(e) => setColor2(e.target.value)}
                  className="w-full h-8 bg-transparent cursor-pointer rounded"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div
              className="h-64 rounded-2xl border border-[#30363d] flex items-center justify-center text-xs font-mono font-bold text-black shadow-inner"
              style={{
                background: gradientCss.replace('background: ', '').replace(';', ''),
              }}
            >
              Interactive Gradient Canvas
            </div>

            <div className="p-4 rounded-xl bg-[#161b22] border border-[#30363d] flex items-center justify-between font-mono text-xs">
              <code className="text-cyan-300 truncate max-w-sm">{gradientCss}</code>
              <button
                onClick={() => onCopy(gradientCss, 'css_grad')}
                className="px-3 py-1.5 rounded-lg bg-[#21262d] text-gray-200 hover:text-white flex items-center gap-1.5"
              >
                {copiedKey === 'css_grad' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                Copy CSS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Glassmorphism */}
      {activeTab === 'glass' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4 bg-[#161b22] border border-[#30363d] rounded-xl p-5 font-mono text-xs">
            <h3 className="font-semibold text-white">Glassmorphism Properties</h3>

            <div>
              <div className="flex justify-between text-gray-400 mb-1">
                <span>Blur Intensity</span>
                <span>{glassBlur}px</span>
              </div>
              <input
                type="range" min={0} max={40} value={glassBlur}
                onChange={(e) => setGlassBlur(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-gray-400 mb-1">
                <span>Backdrop Opacity</span>
                <span>{Math.round(glassOpacity * 100)}%</span>
              </div>
              <input
                type="range" min={0.05} max={0.9} step={0.05} value={glassOpacity}
                onChange={(e) => setGlassOpacity(Number(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="h-64 rounded-2xl bg-gradient-to-tr from-purple-900 via-indigo-950 to-emerald-950 p-8 flex items-center justify-center">
              <div
                className="w-56 h-36 p-4 flex flex-col justify-center text-xs font-mono text-white shadow-2xl"
                style={{
                  background: `rgba(255, 255, 255, ${glassOpacity})`,
                  backdropFilter: `blur(${glassBlur}px)`,
                  WebkitBackdropFilter: `blur(${glassBlur}px)`,
                  border: `1px solid rgba(255, 255, 255, ${glassBorder})`,
                  borderRadius: '16px',
                }}
              >
                <span className="font-bold">Glassmorphism</span>
                <span className="text-[11px] text-gray-200 mt-1">Frosted Glass UI Card</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#161b22] border border-[#30363d] flex items-center justify-between font-mono text-xs">
              <code className="text-purple-300">backdrop-filter: blur({glassBlur}px);</code>
              <button
                onClick={() => onCopy(glassCss, 'css_glass')}
                className="px-3 py-1.5 rounded-lg bg-[#21262d] text-gray-200 hover:text-white flex items-center gap-1.5"
              >
                {copiedKey === 'css_glass' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                Copy CSS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. WCAG Contrast */}
      {activeTab === 'color' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" />
              WCAG 2.1 Color Contrast Ratio Checker
            </h3>
            <p className="text-xs text-gray-400">Validate accessibility scores for standard and large text</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl space-y-4 font-mono text-xs">
              <div>
                <label className="text-gray-400 block mb-1">Text Color (Hex)</label>
                <div className="flex gap-2">
                  <input
                    type="color" value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-10 h-9 rounded bg-transparent cursor-pointer"
                  />
                  <input
                    type="text" value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded px-3 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-400 block mb-1">Background Color (Hex)</label>
                <div className="flex gap-2">
                  <input
                    type="color" value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-10 h-9 rounded bg-transparent cursor-pointer"
                  />
                  <input
                    type="text" value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded px-3 text-white"
                  />
                </div>
              </div>
            </div>

            {/* Contrast Score Card */}
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl space-y-4 font-mono">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Contrast Ratio</span>
                <span className={`text-2xl font-bold ${contrastRatio >= 4.5 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {contrastRatio} : 1
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded bg-[#0d1117] border border-[#21262d]">
                  <span className="text-gray-400 block text-[10px]">WCAG AA Normal</span>
                  <span className={contrastRatio >= 4.5 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    {contrastRatio >= 4.5 ? 'PASS (>= 4.5)' : 'FAIL'}
                  </span>
                </div>
                <div className="p-2.5 rounded bg-[#0d1117] border border-[#21262d]">
                  <span className="text-gray-400 block text-[10px]">WCAG AAA Normal</span>
                  <span className={contrastRatio >= 7.0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    {contrastRatio >= 7.0 ? 'PASS (>= 7.0)' : 'FAIL'}
                  </span>
                </div>
              </div>

              <div
                className="p-4 rounded-lg text-center text-sm font-semibold transition"
                style={{ backgroundColor: bgColor, color: textColor }}
              >
                The quick brown fox jumps over the lazy dog.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. PX to REM */}
      {activeTab === 'pxrem' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <Type className="w-4 h-4 text-blue-400" />
              PX to REM Converter & Fluid Font Scaler
            </h3>
            <p className="text-xs text-gray-400">Calculate proportional root typography units</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl space-y-4 font-mono text-xs">
              <div>
                <label className="text-gray-400 block mb-1">Root HTML Font Size (px)</label>
                <input
                  type="number" value={baseRootPx}
                  onChange={(e) => setBaseRootPx(Number(e.target.value))}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1">Pixels (px)</label>
                <input
                  type="number" value={pxInput}
                  onChange={(e) => setPxInput(Number(e.target.value))}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white"
                />
              </div>
            </div>

            <div className="bg-[#161b22] border border-[#30363d] p-5 rounded-xl flex flex-col justify-center items-center text-center font-mono">
              <span className="text-xs text-gray-400 uppercase">Calculated REM</span>
              <span className="text-4xl font-extrabold text-blue-400 my-2">{remValue} rem</span>
              <span className="text-xs text-gray-500">Based on {baseRootPx}px root</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
