import React, { useState } from 'react';
import { Plus, RotateCcw, Sparkles, Check, Move } from 'lucide-react';

export const MeasureApp: React.FC = () => {
  const [points, setPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [measuredDistance, setMeasuredDistance] = useState<string | null>(null);

  const handleTapCanvas = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (points.length >= 2) {
      setPoints([{ x, y }]);
      setMeasuredDistance(null);
    } else {
      const nextPoints = [...points, { x, y }];
      setPoints(nextPoints);
      if (nextPoints.length === 2) {
        const dx = nextPoints[1].x - nextPoints[0].x;
        const dy = nextPoints[1].y - nextPoints[0].y;
        const distInInches = (Math.sqrt(dx * dx + dy * dy) / 12).toFixed(1);
        setMeasuredDistance(`${distInInches} in (${(parseFloat(distInInches) * 2.54).toFixed(1)} cm)`);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 justify-between select-none overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <h2 className="text-base font-black text-amber-400">AR Measure</h2>
        <button
          onClick={() => {
            setPoints([]);
            setMeasuredDistance(null);
          }}
          className="p-1.5 rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* AR Camera Reticle View */}
      <div
        onClick={handleTapCanvas}
        className="relative flex-1 my-3 bg-stone-950 rounded-3xl border border-white/15 overflow-hidden flex items-center justify-center cursor-crosshair shadow-inner"
      >
        <img
          src="https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80"
          alt="AR Camera Feed"
          className="w-full h-full object-cover opacity-60"
        />

        {/* LiDAR Mesh Overlay Points */}
        {points.map((pt, i) => (
          <div
            key={i}
            style={{ left: pt.x - 12, top: pt.y - 12 }}
            className="absolute w-6 h-6 rounded-full border-2 border-amber-400 bg-amber-400/40 flex items-center justify-center z-10 shadow-lg"
          >
            <div className="w-1.5 h-1.5 bg-white rounded-full" />
          </div>
        ))}

        {/* Dimension Line connecting points */}
        {points.length === 2 && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            <line
              x1={points[0].x}
              y1={points[0].y}
              x2={points[1].x}
              y2={points[1].y}
              stroke="#fbbf24"
              strokeWidth="3"
              strokeDasharray="4 4"
            />
          </svg>
        )}

        {/* Center Target Dot */}
        <div className="w-12 h-12 rounded-full border border-white/40 flex items-center justify-center pointer-events-none">
          <div className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
        </div>

        {/* Measurement Result Pill */}
        {measuredDistance && (
          <div className="absolute top-4 bg-amber-400 text-black px-4 py-1.5 rounded-full font-black text-xs shadow-2xl flex items-center gap-1.5 z-20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{measuredDistance}</span>
          </div>
        )}
      </div>

      {/* Add Point Action Button */}
      <div className="text-center pb-2">
        <button
          onClick={() => {
            const fakeEvent = {
              currentTarget: { getBoundingClientRect: () => ({ left: 0, top: 0 }) },
              clientX: 140 + (points.length ? 70 : -70),
              clientY: 240
            } as any;
            handleTapCanvas(fakeEvent);
          }}
          className="w-16 h-16 rounded-full bg-white text-black font-bold flex items-center justify-center mx-auto shadow-2xl active:scale-95 transition"
        >
          <Plus className="w-7 h-7 text-black" />
        </button>
        <p className="text-[10px] text-slate-400 mt-2">Tap button or tap screen to place LiDAR measurement points</p>
      </div>
    </div>
  );
};
