import React, { useState, useEffect, useRef } from 'react';
import {
  RotateCcw,
  Sun,
  Moon,
  Eye,
  Sliders,
  Layers,
  Sparkles,
  Maximize2,
  Minimize2,
  Compass,
  Zap,
  Check,
  Move,
  Play,
  Pause,
} from 'lucide-react';
import { ProfileFinish, GlassSpecification, CountertopMaterial } from '../types';

interface Interactive3DSpaceViewerProps {
  initialConfig?: any;
}

export const Interactive3DSpaceViewer: React.FC<Interactive3DSpaceViewerProps> = ({ initialConfig }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewMode, setViewMode] = useState<'perspective' | 'front' | 'top' | 'isometric'>('perspective');
  const [lightingMode, setLightingMode] = useState<'day' | 'sunset' | 'night'>('day');
  const [doorSlideProgress, setDoorSlideProgress] = useState<number>(0.2); // 0 = closed, 1 = fully open
  const [isSmartGlassOpaque, setIsSmartGlassOpaque] = useState<boolean>(false);
  const [activeFinish, setActiveFinish] = useState<ProfileFinish>('matte_black_anodized');
  const [activeCountertop, setActiveCountertop] = useState<CountertopMaterial>('calacatta_gold_quartz');
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [showDimensions, setShowDimensions] = useState<boolean>(true);

  // Animation loop for smooth open/close door sliding
  useEffect(() => {
    let animId: number;
    if (isAnimating) {
      const startTime = performance.now();
      const initialProgress = doorSlideProgress;
      const targetProgress = doorSlideProgress > 0.5 ? 0 : 0.85;

      const step = (now: number) => {
        const elapsed = (now - startTime) / 1000;
        const duration = 1.2; // 1.2 seconds
        const t = Math.min(1, elapsed / duration);
        const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        setDoorSlideProgress(initialProgress + (targetProgress - initialProgress) * ease);

        if (t < 1) {
          animId = requestAnimationFrame(step);
        } else {
          setIsAnimating(false);
        }
      };
      animId = requestAnimationFrame(step);
    }
    return () => cancelAnimationFrame(animId);
  }, [isAnimating]);

  // Render 3D Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 500);

    const finishColors: Record<ProfileFinish, string> = {
      matte_black_anodized: '#1A1A1A',
      champagne_bronze: '#7C5E37',
      brushed_gunmetal: '#3E424B',
      walnut_woodgrain: '#482B17',
      pure_white_ral9016: '#F0F0F0',
      sand_gold: '#C5A869',
    };

    const lightColors = {
      day: { bg: '#10141C', floor: '#232730', wall: '#1A1D24', sun: '#FFF7E6', ambient: 0.9 },
      sunset: { bg: '#1F1318', floor: '#2A1D20', wall: '#22181C', sun: '#FFA050', ambient: 0.75 },
      night: { bg: '#080A0F', floor: '#12151D', wall: '#0E1017', sun: '#4A6FA5', ambient: 0.4 },
    };

    const curLight = lightColors[lightingMode];
    const frameColor = finishColors[activeFinish];

    // Clear Canvas
    ctx.fillStyle = curLight.bg;
    ctx.fillRect(0, 0, width, height);

    // Coordinate centers
    const cx = width / 2;
    const cy = height / 2 + 30;

    // Draw Room Perspective Geometry
    if (viewMode === 'perspective' || viewMode === 'isometric') {
      // Perspective Floor
      ctx.beginPath();
      ctx.moveTo(cx - 380, cy + 180);
      ctx.lineTo(cx + 380, cy + 180);
      ctx.lineTo(cx + 260, cy - 20);
      ctx.lineTo(cx - 260, cy - 20);
      ctx.closePath();
      ctx.fillStyle = curLight.floor;
      ctx.fill();
      ctx.strokeStyle = '#333A48';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Floor Tiles / Microcement Grid
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 110, cy + 180);
        ctx.lineTo(cx + i * 75, cy - 20);
        ctx.stroke();
      }

      // Back Wall
      ctx.fillStyle = curLight.wall;
      ctx.fillRect(cx - 260, cy - 220, 520, 200);
      ctx.strokeStyle = '#2D323E';
      ctx.strokeRect(cx - 260, cy - 220, 520, 200);

      // Outdoor Scenery behind Glass Opening
      const sceneryGrad = ctx.createLinearGradient(0, cy - 200, 0, cy - 20);
      if (lightingMode === 'day') {
        sceneryGrad.addColorStop(0, '#7EA6D1');
        sceneryGrad.addColorStop(1, '#D4E2F0');
      } else if (lightingMode === 'sunset') {
        sceneryGrad.addColorStop(0, '#8B2C43');
        sceneryGrad.addColorStop(1, '#F39C12');
      } else {
        sceneryGrad.addColorStop(0, '#050B14');
        sceneryGrad.addColorStop(1, '#1A2942');
      }
      ctx.fillStyle = sceneryGrad;
      ctx.fillRect(cx - 220, cy - 210, 440, 190);

      // Draw Door Outer Frame
      ctx.fillStyle = frameColor;
      ctx.fillRect(cx - 225, cy - 215, 450, 8); // Top Track
      ctx.fillRect(cx - 225, cy - 215, 8, 198); // Left Jamb
      ctx.fillRect(cx + 217, cy - 215, 8, 198); // Right Jamb
      ctx.fillRect(cx - 225, cy - 25, 450, 8); // Bottom Recessed Sill

      // Draw 4 Door Panels with sliding offset
      const panelWidth = 106;
      const slideOffset = doorSlideProgress * 160;

      for (let p = 0; p < 4; p++) {
        let px = cx - 217 + p * panelWidth;
        // Slide middle panels
        if (p === 1) px -= slideOffset * 0.6;
        if (p === 2) px += slideOffset * 0.6;

        // Panel Frame
        ctx.strokeStyle = frameColor;
        ctx.lineWidth = 4;
        ctx.strokeRect(px, cy - 207, panelWidth, 182);

        // Glass Pane with Smart PDLC Toggle
        if (isSmartGlassOpaque) {
          ctx.fillStyle = 'rgba(235, 240, 245, 0.92)'; // Frosted White Opaque
        } else {
          ctx.fillStyle = lightingMode === 'night' ? 'rgba(74, 111, 165, 0.25)' : 'rgba(255, 255, 255, 0.18)';
        }
        ctx.fillRect(px + 4, cy - 203, panelWidth - 8, 174);

        // Glass Specular Reflection Highlight
        const reflGrad = ctx.createLinearGradient(px, cy - 200, px + panelWidth, cy - 30);
        reflGrad.addColorStop(0, 'rgba(255,255,255,0.25)');
        reflGrad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
        reflGrad.addColorStop(1, 'rgba(255,255,255,0.1)');
        ctx.fillStyle = reflGrad;
        ctx.fillRect(px + 4, cy - 203, panelWidth - 8, 174);

        // Modern Minimalist Vertical Handle (Panels 1 & 2)
        if (p === 1 || p === 2) {
          ctx.fillStyle = '#C8A869'; // Sand Gold Handle
          const handleX = p === 1 ? px + panelWidth - 10 : px + 6;
          ctx.fillRect(handleX, cy - 125, 4, 38);
        }
      }

      // Kitchen Island / Cabinetry in foreground
      const islandX = cx - 140;
      const islandY = cy + 40;
      const islandW = 280;
      const islandH = 75;

      // Island Countertop
      ctx.fillStyle = activeCountertop === 'nero_marquina_porcelain' ? '#181A1B' : '#E8ECEF';
      ctx.fillRect(islandX - 10, islandY, islandW + 20, 14);

      // Waterfall Left & Right Drops
      ctx.fillRect(islandX - 10, islandY, 14, islandH + 20);
      ctx.fillRect(islandX + islandW - 4, islandY, 14, islandH + 20);

      // Island Cabinet Body
      ctx.fillStyle = activeFinish === 'walnut_woodgrain' ? '#3B2314' : '#22252C';
      ctx.fillRect(islandX + 4, islandY + 14, islandW - 8, islandH + 6);

      // Gola Profile Shadow
      ctx.fillStyle = '#111317';
      ctx.fillRect(islandX + 4, islandY + 14, islandW - 8, 4);

      // Integrated Under-Countertop LED Glow (3000K)
      if (lightingMode !== 'day') {
        ctx.shadowColor = '#F5B041';
        ctx.shadowBlur = 18;
        ctx.fillStyle = 'rgba(245, 176, 65, 0.7)';
        ctx.fillRect(islandX + 4, islandY + 16, islandW - 8, 2);
        ctx.shadowBlur = 0; // reset
      }
    } else if (viewMode === 'top') {
      // 2D Floorplan Top-Down Technical View
      ctx.fillStyle = '#141820';
      ctx.fillRect(cx - 300, cy - 180, 600, 360);
      ctx.strokeStyle = '#4A5568';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 300, cy - 180, 600, 360);

      // Sliding Door Opening (North Wall)
      ctx.strokeStyle = '#06B6D4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 200, cy - 180);
      ctx.lineTo(cx + 200, cy - 180);
      ctx.stroke();

      // Island Cabinet
      ctx.fillStyle = '#2D3748';
      ctx.fillRect(cx - 120, cy - 20, 240, 90);
      ctx.strokeStyle = '#A0AEC0';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - 120, cy - 20, 240, 90);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Chef Island (3600 × 1100mm)', cx, cy + 28);
      ctx.fillText('Sliding Wall (4800mm)', cx, cy - 195);
    } else if (viewMode === 'front') {
      // Front Technical CAD Elevation
      ctx.fillStyle = '#151922';
      ctx.fillRect(cx - 260, cy - 180, 520, 320);
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(cx - 240, cy - 160, 480, 280);

      // 4 Equal Panes
      for (let i = 0; i < 4; i++) {
        const px = cx - 240 + i * 120;
        ctx.strokeStyle = frameColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(px, cy - 160, 120, 280);
        ctx.fillStyle = isSmartGlassOpaque ? 'rgba(230,235,245,0.9)' : 'rgba(6,182,212,0.15)';
        ctx.fillRect(px + 4, cy - 156, 112, 272);
      }
    }

    // Draw Dynamic Architectural Dimension Caliper Lines
    if (showDimensions && viewMode === 'perspective') {
      ctx.strokeStyle = '#F59E0B';
      ctx.fillStyle = '#F59E0B';
      ctx.lineWidth = 1;
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';

      // Width Dimension Top Line
      ctx.beginPath();
      ctx.moveTo(cx - 225, cy - 230);
      ctx.lineTo(cx + 225, cy - 230);
      ctx.stroke();
      // Tick Marks
      ctx.fillRect(cx - 225, cy - 235, 1, 10);
      ctx.fillRect(cx + 225, cy - 235, 1, 10);
      ctx.fillText('4,800 mm (15.7 ft)', cx, cy - 236);

      // Height Dimension Left Line
      ctx.beginPath();
      ctx.moveTo(cx - 240, cy - 215);
      ctx.lineTo(cx - 240, cy - 20);
      ctx.stroke();
      ctx.fillRect(cx - 245, cy - 215, 10, 1);
      ctx.fillRect(cx - 245, cy - 20, 10, 1);
      ctx.save();
      ctx.translate(cx - 248, cy - 117);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('2,800 mm (9.2 ft)', 0, 0);
      ctx.restore();
    }
  }, [viewMode, lightingMode, doorSlideProgress, isSmartGlassOpaque, activeFinish, activeCountertop, showDimensions]);

  return (
    <div className="space-y-6">
      {/* Viewer Header */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Eye className="w-3.5 h-3.5" />
            LumiSpace 3D Interactive Spatial Engine
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Real-Time 3D Space & Product Visualizer
          </h2>
          <p className="text-neutral-400 text-sm mt-1 max-w-2xl">
            Test door sliding and bi-fold kinematics in real-time, toggle electrochromic PDLC smart privacy glass, swap finishes, and inspect dimensional tolerances in 360° perspective.
          </p>
        </div>

        {/* View Camera Presets */}
        <div className="flex items-center bg-neutral-950 p-1.5 rounded-xl border border-neutral-800 self-start md:self-auto gap-1">
          <button
            onClick={() => setViewMode('perspective')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'perspective' ? 'bg-amber-500 text-black font-bold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Perspective 3D
          </button>
          <button
            onClick={() => setViewMode('front')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'front' ? 'bg-amber-500 text-black font-bold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Front Elevation
          </button>
          <button
            onClick={() => setViewMode('top')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'top' ? 'bg-amber-500 text-black font-bold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Floorplan 2D
          </button>
        </div>
      </div>

      {/* 3D Stage Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main 3D Canvas Stage (8 Cols) */}
        <div className="lg:col-span-8 bg-neutral-950 border border-neutral-800 rounded-2xl overflow-hidden relative shadow-2xl flex flex-col">
          {/* Canvas */}
          <div className="relative w-full h-[460px] bg-neutral-950">
            <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

            {/* Top-Left Telemetry & HUD */}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5 pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-white text-xs font-mono">
                System: 4-Panel Hydraulic Sliding Door + Chef Island
              </span>
              <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-cyan-300 text-xs font-mono">
                Opening Status: {(doorSlideProgress * 100).toFixed(0)}% Open
              </span>
            </div>

            {/* Top-Right Stage Controls */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <button
                onClick={() => setShowDimensions(!showDimensions)}
                className={`px-3 py-1.5 rounded-xl backdrop-blur-md border text-xs font-medium transition-all ${
                  showDimensions ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-black/60 border-white/20 text-neutral-300'
                }`}
              >
                📐 Calipers
              </button>

              {/* Lighting Toggles */}
              <div className="flex items-center bg-black/70 backdrop-blur-md border border-white/20 rounded-xl p-1">
                <button
                  onClick={() => setLightingMode('day')}
                  className={`p-1.5 rounded-lg transition-all ${lightingMode === 'day' ? 'bg-amber-500 text-black' : 'text-neutral-400 hover:text-white'}`}
                  title="Daylight"
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setLightingMode('sunset')}
                  className={`p-1.5 rounded-lg transition-all ${lightingMode === 'sunset' ? 'bg-orange-500 text-black' : 'text-neutral-400 hover:text-white'}`}
                  title="Golden Hour"
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setLightingMode('night')}
                  className={`p-1.5 rounded-lg transition-all ${lightingMode === 'night' ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white'}`}
                  title="Night LEDs"
                >
                  <Moon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Bottom Floating Dynamic Action Bar */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 bg-black/80 backdrop-blur-md border border-white/10 p-3 rounded-xl">
              {/* Door Sliding Animation Trigger */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAnimating(true)}
                  disabled={isAnimating}
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold transition-all flex items-center gap-1.5 shadow-md disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" />
                  {doorSlideProgress > 0.5 ? 'Close Sliding Panels' : 'Slide Open Panels'}
                </button>

                <div className="w-32 hidden sm:flex items-center gap-2">
                  <span className="text-[10px] text-neutral-400">Glide:</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={doorSlideProgress}
                    onChange={(e) => setDoorSlideProgress(Number(e.target.value))}
                    className="w-full accent-cyan-500"
                  />
                </div>
              </div>

              {/* Smart PDLC Switchable Glass Toggle */}
              <button
                onClick={() => setIsSmartGlassOpaque(!isSmartGlassOpaque)}
                className={`px-4 py-2 rounded-lg border text-xs font-bold transition-all flex items-center gap-2 ${
                  isSmartGlassOpaque
                    ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-600/30'
                    : 'bg-neutral-800 border-neutral-700 text-neutral-200 hover:bg-neutral-700'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                PDLC Smart Glass: {isSmartGlassOpaque ? 'Opaque (100% Privacy)' : 'Transparent (Clear)'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Controls & Real-Time Material Swapping (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Aluminum Profile Color Swatch */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-cyan-400" />
              Real-Time Frame Finish
            </span>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'matte_black_anodized', name: 'Matte Black', color: '#1A1A1A' },
                { id: 'champagne_bronze', name: 'Champagne Bronze', color: '#7C5E37' },
                { id: 'brushed_gunmetal', name: 'Brushed Gunmetal', color: '#3E424B' },
                { id: 'walnut_woodgrain', name: 'Walnut Woodgrain', color: '#482B17' },
                { id: 'pure_white_ral9016', name: 'White RAL9016', color: '#F0F0F0' },
                { id: 'sand_gold', name: 'Sand Gold Satin', color: '#C5A869' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveFinish(f.id as ProfileFinish)}
                  className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center gap-2 ${
                    activeFinish === f.id
                      ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300'
                      : 'bg-neutral-800/60 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  <div className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0" style={{ backgroundColor: f.color }} />
                  <span className="truncate">{f.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Countertop Stone Swatch */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Waterfall Island Stone
            </span>

            <div className="space-y-2">
              {[
                { id: 'calacatta_gold_quartz', name: 'Calacatta Gold Quartz', tag: 'White & Gold' },
                { id: 'nero_marquina_porcelain', name: 'Nero Marquina Sintered', tag: 'Midnight Black' },
                { id: 'statuary_white_sintered', name: 'Statuary White Bookmatch', tag: 'Seamless Vein' },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCountertop(c.id as CountertopMaterial)}
                  className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                    activeCountertop === c.id
                      ? 'bg-purple-500/20 border-purple-500 text-purple-200'
                      : 'bg-neutral-800/60 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  <span className="font-semibold text-white">{c.name}</span>
                  <span className="text-[10px] text-neutral-400 font-mono">{c.tag}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3D Specs Summary */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-2.5 text-xs text-neutral-400">
            <div className="text-xs font-bold text-white uppercase tracking-wider pb-1 border-b border-neutral-800">
              Interactive 3D Tolerances
            </div>
            <div className="flex justify-between">
              <span>Extrusion Wall Thickness:</span>
              <span className="text-white font-mono">2.0mm–2.5mm (6063-T6)</span>
            </div>
            <div className="flex justify-between">
              <span>Interlock Sightline Width:</span>
              <span className="text-cyan-400 font-mono">21mm Minimalist</span>
            </div>
            <div className="flex justify-between">
              <span>Floor Track Recess Depth:</span>
              <span className="text-white font-mono">25mm Flush Floor</span>
            </div>
            <div className="flex justify-between">
              <span>PDLC Switching Speed:</span>
              <span className="text-purple-400 font-mono">&lt; 15 milliseconds</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
