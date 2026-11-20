import React, { useState } from 'react';
import { CameraOpticsState, DistanceUnit } from './types';
import { STANDARD_SENSORS, STANDARD_APERTURES, calculateDOF, formatDistance } from './opticsCalculations';
import { 
  GitCompare, 
  ArrowRight, 
  Camera, 
  Sliders, 
  Layers, 
  CheckCircle2,
  Copy
} from 'lucide-react';

interface DOFComparatorProps {
  currentOptics: CameraOpticsState;
}

export const DOFComparator: React.FC<DOFComparatorProps> = ({ currentOptics }) => {
  // Setup A (defaults to current setup)
  const [setupA, setSetupA] = useState<CameraOpticsState>({
    ...currentOptics,
  });

  // Setup B (e.g. Smartphone or different lens)
  const [setupB, setSetupB] = useState<CameraOpticsState>({
    sensorId: 'smartphone_large',
    focalLengthMm: 6.8,
    apertureFStop: 1.8,
    subjectDistanceM: currentOptics.subjectDistanceM,
    unit: currentOptics.unit,
    apertureBlades: 7,
    backgroundDistanceM: currentOptics.backgroundDistanceM,
  });

  const calcA = calculateDOF(setupA);
  const calcB = calculateDOF(setupB);

  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Dual Camera & Lens Setup Comparator
            </h3>
          </div>
          <span className="text-[11px] text-gray-400">
            Compare depth of field and bokeh between two distinct configurations
          </span>
        </div>

        {/* Two Setup Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* SETUP A */}
          <div className="bg-[#0d1117] border border-[#30363d] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#21262d] pb-2">
              <span className="text-emerald-400 font-bold uppercase text-[11px]">
                Setup A ({calcA.sensor.name.split(' ')[0]})
              </span>
              <button
                onClick={() => setSetupA({ ...currentOptics })}
                className="text-[10px] text-gray-400 hover:text-white"
              >
                Sync with Active
              </button>
            </div>

            <div className="space-y-2">
              <div>
                <label className="text-[10px] text-gray-400 block mb-0.5">Sensor:</label>
                <select
                  value={setupA.sensorId}
                  onChange={(e) => setSetupA(prev => ({ ...prev, sensorId: e.target.value }))}
                  className="w-full bg-[#161b22] border border-[#30363d] rounded px-2 py-1 text-white text-[11px]"
                >
                  {STANDARD_SENSORS.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-0.5">Focal Length:</label>
                  <input
                    type="number"
                    min={5}
                    max={800}
                    value={setupA.focalLengthMm}
                    onChange={(e) => setSetupA(prev => ({ ...prev, focalLengthMm: Number(e.target.value) }))}
                    className="w-full bg-[#161b22] border border-[#30363d] rounded px-2 py-1 text-white text-[11px]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-0.5">Aperture:</label>
                  <input
                    type="number"
                    step={0.1}
                    value={setupA.apertureFStop}
                    onChange={(e) => setSetupA(prev => ({ ...prev, apertureFStop: Number(e.target.value) }))}
                    className="w-full bg-[#161b22] border border-[#30363d] rounded px-2 py-1 text-white text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 block mb-0.5">Distance (m):</label>
                <input
                  type="number"
                  step={0.1}
                  value={setupA.subjectDistanceM}
                  onChange={(e) => setSetupA(prev => ({ ...prev, subjectDistanceM: Number(e.target.value) }))}
                  className="w-full bg-[#161b22] border border-[#30363d] rounded px-2 py-1 text-white text-[11px]"
                />
              </div>
            </div>

            {/* Results A */}
            <div className="bg-[#161b22] p-3 rounded-lg border border-[#21262d] space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-gray-400">Total DOF:</span>
                <span className="text-emerald-400 font-bold">{formatDistance(calcA.totalDofM, setupA.unit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Hyperfocal:</span>
                <span className="text-white">{formatDistance(calcA.hyperfocalDistanceM, setupA.unit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Bokeh Disc:</span>
                <span className="text-cyan-400">{calcA.backgroundBlurDiameterMm} mm</span>
              </div>
            </div>
          </div>

          {/* SETUP B */}
          <div className="bg-[#0d1117] border border-[#30363d] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#21262d] pb-2">
              <span className="text-cyan-400 font-bold uppercase text-[11px]">
                Setup B ({calcB.sensor.name.split(' ')[0]})
              </span>
              <span className="text-[10px] text-gray-500">Comparison Model</span>
            </div>

            <div className="space-y-2">
              <div>
                <label className="text-[10px] text-gray-400 block mb-0.5">Sensor:</label>
                <select
                  value={setupB.sensorId}
                  onChange={(e) => setSetupB(prev => ({ ...prev, sensorId: e.target.value }))}
                  className="w-full bg-[#161b22] border border-[#30363d] rounded px-2 py-1 text-white text-[11px]"
                >
                  {STANDARD_SENSORS.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-0.5">Focal Length:</label>
                  <input
                    type="number"
                    min={5}
                    max={800}
                    value={setupB.focalLengthMm}
                    onChange={(e) => setSetupB(prev => ({ ...prev, focalLengthMm: Number(e.target.value) }))}
                    className="w-full bg-[#161b22] border border-[#30363d] rounded px-2 py-1 text-white text-[11px]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-0.5">Aperture:</label>
                  <input
                    type="number"
                    step={0.1}
                    value={setupB.apertureFStop}
                    onChange={(e) => setSetupB(prev => ({ ...prev, apertureFStop: Number(e.target.value) }))}
                    className="w-full bg-[#161b22] border border-[#30363d] rounded px-2 py-1 text-white text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 block mb-0.5">Distance (m):</label>
                <input
                  type="number"
                  step={0.1}
                  value={setupB.subjectDistanceM}
                  onChange={(e) => setSetupB(prev => ({ ...prev, subjectDistanceM: Number(e.target.value) }))}
                  className="w-full bg-[#161b22] border border-[#30363d] rounded px-2 py-1 text-white text-[11px]"
                />
              </div>
            </div>

            {/* Results B */}
            <div className="bg-[#161b22] p-3 rounded-lg border border-[#21262d] space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-gray-400">Total DOF:</span>
                <span className="text-cyan-400 font-bold">{formatDistance(calcB.totalDofM, setupB.unit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Hyperfocal:</span>
                <span className="text-white">{formatDistance(calcB.hyperfocalDistanceM, setupB.unit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Bokeh Disc:</span>
                <span className="text-amber-400">{calcB.backgroundBlurDiameterMm} mm</span>
              </div>
            </div>
          </div>
        </div>

        {/* Delta Key Finding Analysis */}
        <div className="p-4 rounded-xl bg-[#0d1117] border border-[#21262d] space-y-2 text-xs">
          <span className="text-amber-400 font-bold block">
            Optical Comparative Summary:
          </span>
          <p className="text-gray-300 leading-relaxed text-[11px]">
            {calcA.totalDofM !== 'infinity' && calcB.totalDofM !== 'infinity' ? (
              calcA.totalDofM < calcB.totalDofM ? (
                <span>
                  Setup A produces a <b>{((calcB.totalDofM / calcA.totalDofM)).toFixed(1)}x shallower depth of field</b> than Setup B, giving significantly more subject separation and background blur.
                </span>
              ) : (
                <span>
                  Setup B produces a <b>{((calcA.totalDofM / calcB.totalDofM)).toFixed(1)}x shallower depth of field</b> than Setup A.
                </span>
              )
            ) : (
              <span>One or both setups reach infinity hyperfocal range.</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
