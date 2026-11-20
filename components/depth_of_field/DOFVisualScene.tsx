import React, { useRef, useState, useEffect } from 'react';
import { CameraOpticsState, DOFCalculations, DistanceUnit } from './types';
import { formatDistance } from './opticsCalculations';
import { 
  Eye, 
  Layers, 
  Sparkles, 
  Maximize, 
  Camera, 
  Sliders,
  MoveHorizontal,
  CircleDot
} from 'lucide-react';

interface DOFVisualSceneProps {
  optics: CameraOpticsState;
  calculations: DOFCalculations;
  onSubjectDistanceChange: (newDistM: number) => void;
}

export const DOFVisualScene: React.FC<DOFVisualSceneProps> = ({
  optics,
  calculations,
  onSubjectDistanceChange,
}) => {
  const [activeView, setActiveView] = useState<'viewfinder' | 'schematic'>('viewfinder');
  const [isDraggingFocus, setIsDraggingFocus] = useState(false);
  const diagramRef = useRef<HTMLDivElement>(null);

  // Optical blur calculations for 4 depth layers in the scene:
  // Layer 1: Foreground (0.7m)
  // Layer 2: Main Subject (optics.subjectDistanceM) -> 0 blur!
  // Layer 3: Midground (4.0m)
  // Layer 4: Far Background (12.0m)
  const calcLayerBlurPx = (layerDistM: number) => {
    const f = optics.focalLengthMm;
    const N = optics.apertureFStop;
    const s = optics.subjectDistanceM;
    const layerDistMm = layerDistM * 1000;
    const sMm = s * 1000;

    // Optical blur circle on sensor in mm:
    const blurMm = Math.abs((f * f / N) * ((layerDistMm - sMm) / (sMm * layerDistMm)));
    // Scale for canvas display (normalized to pixel radius):
    const blurPx = Math.min(36, Math.max(0, blurMm * 3.5));
    return parseFloat(blurPx.toFixed(1));
  };

  const fgBlur = calcLayerBlurPx(0.7);
  const subjectBlur = 0; // In sharp focus!
  const midBlur = calcLayerBlurPx(4.0);
  const bgBlur = calcLayerBlurPx(optics.backgroundDistanceM || 12.0);

  // Aperture iris geometry:
  // Aperture diameter relative to max:
  const irisRadius = Math.max(8, Math.min(48, Math.round(48 / (optics.apertureFStop / 1.4))));

  // Handle dragging on top-down schematic to change focus distance:
  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDraggingFocus(true);
    handlePointerMove(e);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingFocus || !diagramRef.current) return;
    const rect = diagramRef.current.getBoundingClientRect();
    const xRatio = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    // Map xRatio (0.05 to 0.95) to distance (0.3m to 15m):
    const newDist = parseFloat((0.3 + xRatio * 14.7).toFixed(2));
    onSubjectDistanceChange(newDist);
  };

  const handlePointerUp = () => {
    setIsDraggingFocus(false);
  };

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-2xl overflow-hidden font-mono shadow-xl">
      {/* View Switcher Header */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#0d1117] border-b border-[#21262d]">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Interactive Visualizer
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-[#161b22] p-0.5 rounded-lg border border-[#30363d] flex text-xs">
            <button
              onClick={() => setActiveView('viewfinder')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded transition ${
                activeView === 'viewfinder'
                  ? 'bg-emerald-500 text-black font-bold shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Camera Viewfinder & Bokeh</span>
            </button>
            <button
              onClick={() => setActiveView('schematic')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded transition ${
                activeView === 'schematic'
                  ? 'bg-emerald-500 text-black font-bold shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Top-Down Optical Diagram</span>
            </button>
          </div>
        </div>
      </div>

      {/* 1. Viewfinder Simulation View */}
      {activeView === 'viewfinder' && (
        <div className="p-5 space-y-4">
          {/* Viewfinder Canvas Frame */}
          <div className="relative w-full h-80 sm:h-96 rounded-xl overflow-hidden bg-gradient-to-b from-[#0a0f1d] via-[#10192e] to-[#0d1322] border border-[#30363d] shadow-2xl flex flex-col justify-between p-4">
            {/* Viewfinder HUD Overlays */}
            <div className="flex items-center justify-between text-[11px] text-emerald-400/90 z-20">
              <div className="flex items-center gap-2 bg-black/60 px-2.5 py-1 rounded-md backdrop-blur border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>AF-S [FOCUS LOCK]</span>
              </div>
              <div className="flex items-center gap-3 bg-black/60 px-3 py-1 rounded-md backdrop-blur border border-emerald-500/30">
                <span>{optics.focalLengthMm}mm</span>
                <span>f/{optics.apertureFStop}</span>
                <span>{formatDistance(optics.subjectDistanceM, optics.unit)}</span>
                <span className="text-cyan-300">ISO 100</span>
              </div>
            </div>

            {/* Simulated Multi-Depth Scene Elements */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {/* Layer 4: Distant City Background & Bokeh Balls (12m) */}
              <div
                className="absolute inset-0 flex items-center justify-around transition-all duration-200"
                style={{
                  filter: `blur(${bgBlur}px)`,
                  opacity: 0.85,
                }}
              >
                {/* Bokeh Light Circles */}
                <div className="w-24 h-24 rounded-full bg-amber-400/60 blur-xs absolute top-12 left-16" />
                <div className="w-32 h-32 rounded-full bg-cyan-400/50 blur-xs absolute top-20 right-24" />
                <div className="w-20 h-20 rounded-full bg-purple-400/60 blur-xs absolute bottom-16 left-1/3" />
                <div className="w-28 h-28 rounded-full bg-emerald-400/50 blur-xs absolute top-8 right-1/4" />
                <div className="w-16 h-16 rounded-full bg-rose-400/60 blur-xs absolute bottom-24 right-16" />
              </div>

              {/* Layer 3: Midground Element (Trees / Architecture @ 4m) */}
              <div
                className="absolute bottom-6 right-12 flex flex-col items-center transition-all duration-200"
                style={{
                  filter: `blur(${midBlur}px)`,
                  opacity: 0.75,
                }}
              >
                {/* Midground architecture silhouette */}
                <div className="w-28 h-40 bg-gradient-to-t from-gray-700 to-gray-500 rounded-lg shadow-lg flex items-center justify-center text-[10px] text-gray-300">
                  <span>Midground (4m)</span>
                </div>
              </div>

              {/* Layer 2: Main Subject In Focus (at optics.subjectDistanceM) */}
              <div
                className="absolute flex flex-col items-center justify-center transition-all duration-200 z-10"
                style={{
                  filter: `blur(${subjectBlur}px)`,
                  transform: `scale(${Math.max(0.65, Math.min(1.4, 2.5 / optics.subjectDistanceM))})`,
                }}
              >
                {/* Human / Subject Avatar */}
                <div className="relative flex flex-col items-center">
                  {/* Focus Reticle Ring */}
                  <div className="absolute -inset-4 border-2 border-emerald-400/80 rounded-2xl pointer-events-none animate-pulse">
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-black px-1.5 py-0.2 text-[9px] font-bold rounded">
                      FOCUS PLANE
                    </span>
                  </div>

                  {/* Subject Figure */}
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-300 shadow-2xl border-2 border-white flex items-center justify-center">
                    <Camera className="w-10 h-10 text-black/70" />
                  </div>
                  <div className="w-28 h-32 bg-gradient-to-b from-teal-600 to-emerald-800 rounded-t-3xl mt-2 shadow-xl flex items-center justify-center text-[10px] text-emerald-100 font-bold">
                    <span>Subject @ {formatDistance(optics.subjectDistanceM, optics.unit)}</span>
                  </div>
                </div>
              </div>

              {/* Layer 1: Foreground Object (0.7m) */}
              <div
                className="absolute bottom-2 left-8 flex flex-col items-center transition-all duration-200 z-15"
                style={{
                  filter: `blur(${fgBlur}px)`,
                  opacity: 0.9,
                }}
              >
                <div className="w-20 h-28 bg-gradient-to-tr from-amber-700 to-amber-500 rounded-t-xl shadow-2xl flex items-center justify-center text-[9px] text-amber-100 font-bold">
                  <span>Foreground (0.7m)</span>
                </div>
              </div>
            </div>

            {/* Bottom HUD: Live blur breakdown */}
            <div className="flex flex-wrap items-center justify-between text-[10px] text-gray-300 z-20 bg-black/70 px-3.5 py-2 rounded-lg border border-[#30363d] backdrop-blur">
              <span className="text-gray-400">Optical Blur Circles:</span>
              <div className="flex items-center gap-4">
                <span>Foreground: <b className="text-rose-400">{fgBlur}px blur</b></span>
                <span>Subject: <b className="text-emerald-400">0px (Sharp)</b></span>
                <span>Midground: <b className="text-amber-400">{midBlur}px blur</b></span>
                <span>Background Bokeh: <b className="text-cyan-400">{bgBlur}px blur</b></span>
              </div>
            </div>
          </div>

          {/* Aperture Iris Physical Visualization */}
          <div className="bg-[#0d1117] border border-[#21262d] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-[#161b22] border-2 border-[#30363d] flex items-center justify-center relative overflow-hidden shadow-inner">
                {/* Physical iris opening */}
                <div
                  className="rounded-full bg-amber-400/30 border-2 border-amber-400 transition-all duration-300 flex items-center justify-center"
                  style={{
                    width: `${irisRadius * 2}px`,
                    height: `${irisRadius * 2}px`,
                  }}
                >
                  <CircleDot className="w-3 h-3 text-amber-300" />
                </div>
              </div>
              <div>
                <span className="text-xs font-bold text-white block">
                  Aperture Diaphragm Iris (f/{optics.apertureFStop})
                </span>
                <span className="text-[11px] text-gray-400">
                  Entrance Pupil Diameter: {(optics.focalLengthMm / optics.apertureFStop).toFixed(1)} mm
                </span>
              </div>
            </div>

            <div className="text-[11px] text-gray-400 max-w-sm text-right">
              {optics.apertureFStop <= 2.0 ? (
                <span className="text-amber-400 font-bold">
                  Wide open aperture: Maximum light throughput and thin depth of field.
                </span>
              ) : optics.apertureFStop >= 11.0 ? (
                <span className="text-cyan-400 font-bold">
                  Stopped down: Deep depth of field; watch out for optical diffraction blur.
                </span>
              ) : (
                <span className="text-emerald-400">
                  Sweet spot f-stop: Optimal lens sharpness and balanced depth of field.
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Top-Down Optical Diagram (Plan View) */}
      {activeView === 'schematic' && (
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Overhead Ray Cone & Focus Band Diagram:</span>
            <span className="text-emerald-400 text-[11px]">
              Drag along the axis to adjust focus distance
            </span>
          </div>

          {/* Interactive Schematic SVG Canvas */}
          <div
            ref={diagramRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative w-full h-72 sm:h-80 bg-[#0d1117] border border-[#30363d] rounded-xl overflow-hidden cursor-ew-resize select-none"
          >
            {/* SVG Optical Light Cone */}
            <svg className="w-full h-full" viewBox="0 0 800 300" preserveAspectRatio="none">
              {/* Background gradient definitions */}
              <defs>
                <linearGradient id="rayGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
                </linearGradient>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#21262d" strokeWidth="1" />
                </pattern>
              </defs>

              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* Camera Icon & Lens at x = 40, y = 150 */}
              <path
                d="M 40 150 L 780 20 L 780 280 Z"
                fill="url(#rayGradient)"
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Optical Axis Centerline */}
              <line x1="40" y1="150" x2="780" y2="150" stroke="#4b5563" strokeWidth="1.5" strokeDasharray="3 3" />

              {/* Camera Body Block */}
              <rect x="10" y="125" width="30" height="50" rx="4" fill="#374151" stroke="#9ca3af" strokeWidth="2" />
              <rect x="35" y="135" width="12" height="30" rx="2" fill="#10b981" />

              {/* Calculations for X Coordinates based on distances:
                  Max distance = 15m. Camera at 40px. Length = 740px.
              */}
              {(() => {
                const maxRange = 15.0;
                const scaleX = (d: number) => 40 + Math.min(730, (d / maxRange) * 730);

                const nearX = scaleX(calculations.nearLimitM);
                const subjX = scaleX(calculations.subjectDistanceM);
                const farX = calculations.farLimitM === 'infinity' ? 770 : scaleX(calculations.farLimitM);

                return (
                  <g>
                    {/* In-Focus Depth of Field Band (Green filled zone) */}
                    <rect
                      x={nearX}
                      y="40"
                      width={Math.max(4, farX - nearX)}
                      height="220"
                      fill="#10b981"
                      fillOpacity="0.25"
                      stroke="#10b981"
                      strokeWidth="2"
                    />

                    {/* Near Limit Line */}
                    <line x1={nearX} y1="30" x2={nearX} y2="270" stroke="#06b6d4" strokeWidth="2" />
                    <text x={nearX + 4} y="45" fill="#06b6d4" fontSize="10" fontFamily="monospace">
                      Near: {formatDistance(calculations.nearLimitM, optics.unit)}
                    </text>

                    {/* Subject Focus Plane (Interactive Handle) */}
                    <line x1={subjX} y1="20" x2={subjX} y2="280" stroke="#10b981" strokeWidth="3" />
                    <circle cx={subjX} cy="150" r="10" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                    <text x={subjX + 4} y="145" fill="#ffffff" fontWeight="bold" fontSize="11" fontFamily="monospace">
                      Subject: {formatDistance(calculations.subjectDistanceM, optics.unit)}
                    </text>

                    {/* Far Limit Line */}
                    <line x1={farX} y1="30" x2={farX} y2="270" stroke="#06b6d4" strokeWidth="2" />
                    <text x={farX - 70} y="45" fill="#06b6d4" fontSize="10" fontFamily="monospace">
                      Far: {formatDistance(calculations.farLimitM, optics.unit)}
                    </text>
                  </g>
                );
              })()}
            </svg>

            {/* Instruction Banner at top */}
            <div className="absolute top-2 left-2 bg-black/70 px-2.5 py-1 rounded text-[10px] text-gray-300 border border-[#30363d]">
              Camera at origin (0m) → Drag anywhere to slide subject focus plane
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
