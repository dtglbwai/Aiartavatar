import React from 'react';
import { DOFCalculations, DistanceUnit } from './types';
import { formatDistance } from './opticsCalculations';
import { 
  Compass, 
  Target, 
  Layers, 
  Maximize, 
  Sparkles, 
  Info,
  CheckCircle2,
  Infinity as InfinityIcon
} from 'lucide-react';

interface DOFMetricsPanelProps {
  calculations: DOFCalculations;
  unit: DistanceUnit;
}

export const DOFMetricsPanel: React.FC<DOFMetricsPanelProps> = ({ calculations, unit }) => {
  const {
    totalDofM,
    nearLimitM,
    farLimitM,
    hyperfocalDistanceM,
    dofInFrontM,
    dofBehindM,
    percentInFront,
    percentBehind,
    entrancePupilDiameterMm,
    horizontalAovDeg,
    backgroundBlurDiameterMm,
    isInfiniteDof,
  } = calculations;

  return (
    <div className="space-y-4 font-mono text-xs">
      {/* Primary 3-Metric Hero Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* 1. Total Depth of Field */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-wider">Total Depth of Field</span>
            <Target className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">
            {formatDistance(totalDofM, unit)}
          </div>
          <span className="text-[10px] text-gray-500 mt-1 block">
            {isInfiniteDof ? 'Unbounded to infinity' : 'Zone of acceptable sharpness'}
          </span>
          <div className="absolute right-0 bottom-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* 2. Near & Far Focus Limits */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-wider">Near & Far Limits</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-cyan-300">
              {formatDistance(nearLimitM, unit)}
            </span>
            <span className="text-gray-500 text-xs">to</span>
            <span className="text-base font-bold text-cyan-300">
              {formatDistance(farLimitM, unit)}
            </span>
          </div>
          <span className="text-[10px] text-gray-500 mt-1 block">
            Subject @ {formatDistance(calculations.subjectDistanceM, unit)}
          </span>
        </div>

        {/* 3. Hyperfocal Distance */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-400 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-wider">Hyperfocal Distance</span>
            <Compass className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400">
            {formatDistance(hyperfocalDistanceM, unit)}
          </div>
          <span className="text-[10px] text-gray-500 mt-1 block">
            Focus here to keep {(hyperfocalDistanceM / 2).toFixed(1)}m to ∞ sharp
          </span>
        </div>
      </div>

      {/* Distribution Gauge Bar (In Front vs Behind Subject) */}
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400">Depth Distribution around Subject:</span>
          <div className="flex items-center gap-3">
            <span className="text-cyan-400">In Front: {percentInFront}% ({formatDistance(dofInFrontM, unit)})</span>
            <span className="text-purple-400">Behind: {percentBehind}% ({formatDistance(dofBehindM, unit)})</span>
          </div>
        </div>

        <div className="w-full h-3 bg-[#0d1117] rounded-full overflow-hidden flex border border-[#30363d]">
          <div
            className="bg-cyan-500 transition-all duration-300"
            style={{ width: `${percentInFront}%` }}
            title={`In Front: ${percentInFront}%`}
          />
          <div
            className="bg-purple-500 transition-all duration-300"
            style={{ width: `${percentBehind}%` }}
            title={`Behind: ${percentBehind}%`}
          />
        </div>
        <p className="text-[10px] text-gray-500">
          Typical Rule of Thumb: ~33% in front, ~67% behind at moderate distances. Narrows to 50/50 in close-up macro.
        </p>
      </div>

      {/* Secondary Specs Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-lg bg-[#0d1117] border border-[#21262d] text-center">
          <span className="text-[10px] text-gray-500 block uppercase">Entrance Pupil ($D$)</span>
          <span className="text-sm font-bold text-white my-0.5 block">{entrancePupilDiameterMm} mm</span>
          <span className="text-[9px] text-gray-500">$D = f / N$</span>
        </div>

        <div className="p-3 rounded-lg bg-[#0d1117] border border-[#21262d] text-center">
          <span className="text-[10px] text-gray-500 block uppercase">Horizontal AOV</span>
          <span className="text-sm font-bold text-cyan-300 my-0.5 block">{horizontalAovDeg}°</span>
          <span className="text-[9px] text-gray-500">Field of View</span>
        </div>

        <div className="p-3 rounded-lg bg-[#0d1117] border border-[#21262d] text-center">
          <span className="text-[10px] text-gray-500 block uppercase">Background Bokeh Disc</span>
          <span className="text-sm font-bold text-amber-300 my-0.5 block">{backgroundBlurDiameterMm} mm</span>
          <span className="text-[9px] text-gray-500">Sensor blur diameter</span>
        </div>

        <div className="p-3 rounded-lg bg-[#0d1117] border border-[#21262d] text-center">
          <span className="text-[10px] text-gray-500 block uppercase">Circle of Confusion</span>
          <span className="text-sm font-bold text-emerald-300 my-0.5 block">{calculations.sensor.circleOfConfusionMm} mm</span>
          <span className="text-[9px] text-gray-500">{calculations.sensor.name.split(' ')[0]} format</span>
        </div>
      </div>
    </div>
  );
};
