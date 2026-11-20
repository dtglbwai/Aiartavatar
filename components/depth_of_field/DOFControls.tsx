import React from 'react';
import { CameraOpticsState, DistanceUnit } from './types';
import { STANDARD_SENSORS, STANDARD_APERTURES, PRESET_SETUPS, formatDistance } from './opticsCalculations';
import { 
  Camera, 
  Sliders, 
  Eye, 
  Layers, 
  Maximize2, 
  Sparkles, 
  Info, 
  RotateCcw,
  CircleDot
} from 'lucide-react';

interface DOFControlsProps {
  optics: CameraOpticsState;
  onChange: (updater: (prev: CameraOpticsState) => CameraOpticsState) => void;
  onApplyPreset: (presetId: string) => void;
}

export const DOFControls: React.FC<DOFControlsProps> = ({ optics, onChange, onApplyPreset }) => {
  const currentSensor = STANDARD_SENSORS.find(s => s.id === optics.sensorId) || STANDARD_SENSORS[0];

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 space-y-5 font-mono text-xs shadow-xl">
      {/* Top Bar: Presets & Metric/Imperial Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#21262d] pb-4">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-emerald-400" />
          <span className="font-bold text-white uppercase tracking-wider text-[11px]">
            Optical Parameters
          </span>
        </div>

        {/* Unit Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-gray-400">Unit:</span>
          <div className="bg-[#0d1117] p-0.5 rounded-lg border border-[#30363d] flex">
            {(['metric', 'imperial'] as DistanceUnit[]).map((u) => (
              <button
                key={u}
                onClick={() => onChange(prev => ({ ...prev, unit: u }))}
                className={`px-2.5 py-1 text-[10px] rounded capitalize transition ${
                  optics.unit === u
                    ? 'bg-emerald-500 text-black font-bold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Preset Pills */}
      <div>
        <label className="text-[11px] text-gray-400 block mb-2 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Lens & Scenario Presets (Jack Herrington Suite):
        </label>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_SETUPS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onApplyPreset(preset.id)}
              className="px-2.5 py-1 rounded-lg bg-[#0d1117] hover:bg-[#21262d] text-gray-300 hover:text-white border border-[#30363d] hover:border-emerald-500/50 transition text-[11px] flex items-center gap-1.5"
            >
              <span>{preset.title.split(' ')[0]}</span>
              <span className="text-emerald-400 font-bold">{preset.focalLengthMm}mm</span>
              <span className="text-cyan-400">f/{preset.apertureFStop}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 1. Sensor Format Selection */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[11px] text-gray-300 font-semibold flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            Sensor Size / Format:
          </label>
          <span className="text-emerald-400 text-[11px]">
            {currentSensor.widthMm} × {currentSensor.heightMm} mm (Crop {currentSensor.cropFactor}x)
          </span>
        </div>

        <select
          value={optics.sensorId}
          onChange={(e) => onChange(prev => ({ ...prev, sensorId: e.target.value }))}
          className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl px-3 py-2 text-white text-xs focus:border-emerald-500 focus:outline-none"
        >
          {STANDARD_SENSORS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} • {s.description}
            </option>
          ))}
        </select>
        <p className="text-[10px] text-gray-500 italic">
          Circle of Confusion (CoC): {currentSensor.circleOfConfusionMm} mm
        </p>
      </div>

      {/* 2. Focal Length ($f$) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] text-gray-300 font-semibold flex items-center gap-1.5">
            <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
            Focal Length ($f$):
          </label>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-cyan-400 font-mono">
              {optics.focalLengthMm} mm
            </span>
            {currentSensor.cropFactor !== 1.0 && (
              <span className="text-[10px] text-gray-400 bg-[#0d1117] px-2 py-0.5 rounded border border-[#21262d]">
                ≈ {Math.round(optics.focalLengthMm * currentSensor.cropFactor)}mm equiv
              </span>
            )}
          </div>
        </div>

        <input
          type="range"
          min={10}
          max={600}
          step={1}
          value={optics.focalLengthMm}
          onChange={(e) => onChange(prev => ({ ...prev, focalLengthMm: Number(e.target.value) }))}
          className="w-full accent-cyan-400"
        />

        {/* Quick focal length buttons */}
        <div className="flex flex-wrap gap-1">
          {[16, 24, 28, 35, 50, 85, 105, 135, 200, 300].map((fl) => (
            <button
              key={fl}
              onClick={() => onChange(prev => ({ ...prev, focalLengthMm: fl }))}
              className={`px-2 py-0.5 rounded text-[10px] transition ${
                optics.focalLengthMm === fl
                  ? 'bg-cyan-500 text-black font-bold'
                  : 'bg-[#0d1117] text-gray-400 hover:text-white'
              }`}
            >
              {fl}mm
            </button>
          ))}
        </div>
      </div>

      {/* 3. Aperture ($N$ / f-stop) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] text-gray-300 font-semibold flex items-center gap-1.5">
            <CircleDot className="w-3.5 h-3.5 text-amber-400" />
            Aperture ($N$):
          </label>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-amber-400 font-mono">
              f/{optics.apertureFStop}
            </span>
            <span className="text-[10px] text-gray-400">
              Pupil: {(optics.focalLengthMm / optics.apertureFStop).toFixed(1)} mm
            </span>
          </div>
        </div>

        <input
          type="range"
          min={1.0}
          max={32.0}
          step={0.1}
          value={optics.apertureFStop}
          onChange={(e) => onChange(prev => ({ ...prev, apertureFStop: parseFloat(Number(e.target.value).toFixed(1)) }))}
          className="w-full accent-amber-400"
        />

        {/* Standard f-stop buttons */}
        <div className="flex flex-wrap gap-1">
          {STANDARD_APERTURES.map((ap) => (
            <button
              key={ap}
              onClick={() => onChange(prev => ({ ...prev, apertureFStop: ap }))}
              className={`px-2 py-0.5 rounded text-[10px] transition ${
                optics.apertureFStop === ap
                  ? 'bg-amber-400 text-black font-bold'
                  : 'bg-[#0d1117] text-gray-400 hover:text-white'
              }`}
            >
              f/{ap}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Subject Focus Distance ($s$) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] text-gray-300 font-semibold flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-purple-400" />
            Subject Focus Distance ($s$):
          </label>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-purple-400 font-mono">
              {formatDistance(optics.subjectDistanceM, optics.unit)}
            </span>
          </div>
        </div>

        <input
          type="range"
          min={0.3}
          max={30.0}
          step={0.1}
          value={optics.subjectDistanceM}
          onChange={(e) => onChange(prev => ({ ...prev, subjectDistanceM: parseFloat(Number(e.target.value).toFixed(2)) }))}
          className="w-full accent-purple-400"
        />

        {/* Quick Distance buttons */}
        <div className="flex flex-wrap gap-1">
          {[
            { label: '0.5m Macro', val: 0.5 },
            { label: '1.2m Close', val: 1.2 },
            { label: '2.0m Portrait', val: 2.0 },
            { label: '3.5m Full Body', val: 3.5 },
            { label: '5.0m Group', val: 5.0 },
            { label: '10m Distant', val: 10.0 },
          ].map((item) => (
            <button
              key={item.val}
              onClick={() => onChange(prev => ({ ...prev, subjectDistanceM: item.val }))}
              className={`px-2 py-0.5 rounded text-[10px] transition ${
                Math.abs(optics.subjectDistanceM - item.val) < 0.05
                  ? 'bg-purple-500 text-white font-bold'
                  : 'bg-[#0d1117] text-gray-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Background Distance (for Bokeh Disc Size calculation) */}
      <div className="space-y-1.5 pt-2 border-t border-[#21262d]">
        <div className="flex items-center justify-between">
          <label className="text-[10px] text-gray-400">
            Background Distance (for Bokeh calculation):
          </label>
          <span className="text-emerald-400 text-[10px]">
            {formatDistance(optics.backgroundDistanceM, optics.unit)}
          </span>
        </div>
        <input
          type="range"
          min={optics.subjectDistanceM + 0.5}
          max={50.0}
          step={0.5}
          value={optics.backgroundDistanceM}
          onChange={(e) => onChange(prev => ({ ...prev, backgroundDistanceM: Number(e.target.value) }))}
          className="w-full accent-emerald-500"
        />
      </div>
    </div>
  );
};
