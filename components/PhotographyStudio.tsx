import React, { useState, useMemo } from 'react';
import { PhotographyBrief, PhotoStyle, LightingStyle, CompositionStyle, ImageAspectRatio, FilmboxStyle } from '../types';
import { OpticalCameraSimulator, SimulatedCapturePayload } from './OpticalCameraSimulator';
import {
  APERTURE_STOPS,
  ISO_STOPS,
  SHUTTER_STOPS,
  solveCameraOptics,
  DEFAULT_CAMSIM_SETTINGS,
  findClosestAperture,
  findClosestIso,
  findClosestShutter,
} from '../utils/cameraSimulatorEngine';

interface PhotographyStudioProps {
  onGenerate?: (brief: PhotographyBrief) => void;
}

const PhotographyStudio: React.FC<PhotographyStudioProps> = ({ onGenerate }) => {
  const [showSimulator, setShowSimulator] = useState<boolean>(false);
  const [brief, setBrief] = useState<PhotographyBrief>({
    subject: '',
    photoStyle: PhotoStyle.PORTRAIT,
    aspectRatio: ImageAspectRatio.FOUR_TO_THREE,
    cameraType: 'Full Frame Mirrorless',
    lens: '50mm f/1.8',
    aperture: 'f/2.8',
    shutterSpeed: '1/250s',
    iso: '100',
    whiteBalance: '5500K (Daylight)',
    lightingStyle: LightingStyle.NATURAL_LIGHT,
    composition: CompositionStyle.RULE_OF_THIRDS,
    filmStock: '',
    filmboxStyle: FilmboxStyle.NONE,
    exposure: 0.5,
    contrast: 0.4,
    temperature: -0.5,
    vibrance: 0.6,
  });

  const handleBriefChange = (field: keyof PhotographyBrief, value: any) => {
    setBrief(prev => ({ ...prev, [field]: value }));
  };

  const liveExposureTelemetry = useMemo(() => {
    const parsedF = parseFloat((brief.aperture || 'f/2.8').replace(/[^0-9.]/g, '')) || 2.8;
    const parsedIso = parseInt((brief.iso || '100').replace(/[^0-9]/g, ''), 10) || 100;
    const rawShutter = brief.shutterSpeed || '1/250s';
    let sec = 1 / 250;
    if (rawShutter.includes('/')) {
      const [num, den] = rawShutter.replace(/[^0-9/.]/g, '').split('/');
      if (Number(num) > 0 && Number(den) > 0) sec = Number(num) / Number(den);
    } else {
      const s = parseFloat(rawShutter.replace(/[^0-9.]/g, ''));
      if (s > 0) sec = s;
    }
    return solveCameraOptics({
      ...DEFAULT_CAMSIM_SETTINGS,
      apertureFStop: findClosestAperture(parsedF),
      shutterSeconds: findClosestShutter(sec).seconds,
      iso: findClosestIso(parsedIso),
    });
  }, [brief.aperture, brief.shutterSpeed, brief.iso]);

  const handleSyncFromCamSim = (
    payload: Omit<SimulatedCapturePayload, 'dataUrl'>,
    triggerGenerate?: boolean
  ) => {
    const nextBrief: PhotographyBrief = {
      ...brief,
      cameraType: `${payload.settings.sensorId.replace(/_/g, ' ').toUpperCase()} Digital Body`,
      lens: `${payload.settings.focalLengthMm}mm Prime / Zoom`,
      aperture: `f/${payload.metrics.effectiveAperture}`,
      shutterSpeed: payload.metrics.effectiveShutterLabel,
      iso: String(payload.metrics.effectiveIso),
      whiteBalance: `${payload.metrics.kelvinUsed}K`,
      subject: brief.subject.trim() || payload.promptSummary,
    };
    setBrief(nextBrief);
    setShowSimulator(false);
    if (triggerGenerate && onGenerate) {
      onGenerate(nextBrief);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate?.(brief);
  };

  const isFormValid = brief.subject.trim() !== '';

  const FormField: React.FC<{ label: string; children: React.ReactNode; description?: string }> = ({ label, children, description }) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      {description && <p className="text-xs text-gray-400 mb-2">{description}</p>}
      {children}
    </div>
  );

  const availableFilmboxStyles = Object.values(FilmboxStyle).filter(
    style => style !== FilmboxStyle.NEGATIVE_TO_COLOR && style !== FilmboxStyle.BW_RESTORATION
  );

  return (
    <div className="flex-1 flex flex-col items-center p-4 bg-gray-900 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-6xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-950/80 border border-gray-800 rounded-xl px-5 py-3.5">
          <div>
            <h1 className="text-xl font-bold text-white">AI Photography Studio</h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Craft studio shoots or dial real-time optics inside the interactive Camera Simulator
            </p>
          </div>
          <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-lg border border-gray-800">
            <button
              type="button"
              onClick={() => setShowSimulator(false)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                !showSimulator ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Shoot Brief
            </button>
            <button
              type="button"
              onClick={() => setShowSimulator(true)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                showSimulator ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              Interactive Camera Simulator
            </button>
          </div>
        </div>

        {showSimulator ? (
          <div className="bg-[#060913] border border-white/10 rounded-xl overflow-hidden">
            <OpticalCameraSimulator
              onCaptureFrame={(cap) => handleSyncFromCamSim(cap, false)}
              onSyncRigToAIStudio={handleSyncFromCamSim}
            />
          </div>
        ) : (
          <div className="w-full max-w-3xl mx-auto bg-gray-950/60 p-6 rounded-2xl shadow-lg border border-gray-800">
            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField label="Subject">
                <textarea
                  value={brief.subject}
                  onChange={e => handleBriefChange('subject', e.target.value)}
                  placeholder="e.g., 'A classic red sports car on a winding coastal road at sunset'"
                  rows={3}
                  className="w-full p-2.5 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField label="Photo Style">
                  <select value={brief.photoStyle} onChange={e => handleBriefChange('photoStyle', e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm">
                    {Object.values(PhotoStyle).map(s => <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                  </select>
                </FormField>
                <FormField label="Composition">
                  <select value={brief.composition} onChange={e => handleBriefChange('composition', e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm">
                    {Object.values(CompositionStyle).map(c => <option key={c} value={c}>{c.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                  </select>
                </FormField>
                <FormField label="Aspect Ratio">
                  <select value={brief.aspectRatio} onChange={e => handleBriefChange('aspectRatio', e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm">
                    {Object.values(ImageAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </FormField>
              </div>

              <div className="pt-3 mt-2 border-t border-gray-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-gray-200">Camera &amp; Exposure Calibration</h3>
                  <span className="text-xs font-mono tabular-nums text-cyan-300">
                    Optical Readout: {liveExposureTelemetry.exposureStatusLabel} ({liveExposureTelemetry.evDifference >= 0 ? '+' : ''}{liveExposureTelemetry.evDifference.toFixed(1)} EV) · DoF {liveExposureTelemetry.totalDofM === 'infinity' ? '∞' : `${liveExposureTelemetry.totalDofM}m`}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Camera Type">
                    <input type="text" value={brief.cameraType} onChange={e => handleBriefChange('cameraType', e.target.value)} placeholder="e.g., 'DSLR', 'Mirrorless Full Frame'" className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm" />
                  </FormField>
                  <FormField label="Lens">
                    <input type="text" value={brief.lens} onChange={e => handleBriefChange('lens', e.target.value)} placeholder="e.g., '85mm f/1.4', 'Wide-angle 24mm'" className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm" />
                  </FormField>
                  <FormField label="Aperture">
                    <select value={brief.aperture} onChange={e => handleBriefChange('aperture', e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm font-mono">
                      {!APERTURE_STOPS.some(f => `f/${f}` === brief.aperture) && <option value={brief.aperture}>{brief.aperture}</option>}
                      {APERTURE_STOPS.map(f => <option key={f} value={`f/${f}`}>f/{f}</option>)}
                    </select>
                  </FormField>
                  <FormField label="Shutter Speed">
                    <select value={brief.shutterSpeed} onChange={e => handleBriefChange('shutterSpeed', e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm font-mono">
                      {!SHUTTER_STOPS.some(s => s.label === brief.shutterSpeed) && <option value={brief.shutterSpeed}>{brief.shutterSpeed}</option>}
                      {SHUTTER_STOPS.map(s => <option key={s.label} value={s.label}>{s.label}</option>)}
                    </select>
                  </FormField>
                  <FormField label="ISO Sensitivity">
                    <select value={brief.iso} onChange={e => handleBriefChange('iso', e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm font-mono">
                      {!ISO_STOPS.some(iso => String(iso) === brief.iso) && <option value={brief.iso}>{brief.iso}</option>}
                      {ISO_STOPS.map(iso => <option key={iso} value={String(iso)}>ISO {iso}</option>)}
                    </select>
                  </FormField>
                  <FormField label="White Balance">
                    <input type="text" value={brief.whiteBalance} onChange={e => handleBriefChange('whiteBalance', e.target.value)} placeholder="e.g., '5500K (Daylight)'" className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm" />
                  </FormField>
                  <FormField label="Lighting Style">
                    <select value={brief.lightingStyle} onChange={e => handleBriefChange('lightingStyle', e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm">
                      {Object.values(LightingStyle).map(l => <option key={l} value={l}>{l.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                    </select>
                  </FormField>
                  <FormField label="LUT / Color Grade Style" description="Select a predefined film emulation or color grade.">
                    <select value={brief.filmboxStyle} onChange={e => handleBriefChange('filmboxStyle', e.target.value)} className="w-full p-2 bg-gray-800 border border-gray-700 text-gray-100 rounded-lg text-sm">
                      {availableFilmboxStyles.map(s => <option key={s} value={s}>{s === FilmboxStyle.NONE ? 'None' : s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                    </select>
                  </FormField>
                </div>
              </div>

              <div className="pt-3 mt-2 border-t border-gray-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-200">Photo Editing for Beginners 🎚️</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Master your edit with just 4 essential sliders</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBrief(b => ({ ...b, exposure: 0.5, contrast: 0.4, temperature: -0.5, vibrance: 0.6 }))}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 font-mono underline"
                  >
                    Reset Quick Preset
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-900/80 p-4 rounded-xl border border-gray-800">
                  {/* 1. Exposure */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-gray-300">1. Exposure (Brighter)</span>
                      <span className="font-mono tabular-nums text-cyan-400">{brief.exposure >= 0 ? `+${brief.exposure.toFixed(1)}` : brief.exposure.toFixed(1)} EV</span>
                    </div>
                    <input
                      type="range"
                      min={-2.0}
                      max={2.0}
                      step={0.1}
                      value={brief.exposure}
                      onChange={e => handleBriefChange('exposure', parseFloat(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  {/* 2. Contrast */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-gray-300">2. Contrast (A Little)</span>
                      <span className="font-mono tabular-nums text-cyan-400">{brief.contrast >= 0 ? `+${brief.contrast.toFixed(1)}` : brief.contrast.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={-2.0}
                      max={2.0}
                      step={0.1}
                      value={brief.contrast}
                      onChange={e => handleBriefChange('contrast', parseFloat(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  {/* 3. Temp */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-gray-300">3. Temp (Less Orange / Cooler)</span>
                      <span className="font-mono tabular-nums text-cyan-400">{brief.temperature >= 0 ? `+${brief.temperature.toFixed(1)}` : brief.temperature.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={-2.0}
                      max={2.0}
                      step={0.1}
                      value={brief.temperature}
                      onChange={e => handleBriefChange('temperature', parseFloat(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  {/* 4. Vibrance */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-gray-300">4. Vibrance (More Color)</span>
                      <span className="font-mono tabular-nums text-cyan-400">{brief.vibrance >= 0 ? `+${brief.vibrance.toFixed(1)}` : brief.vibrance.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={-2.0}
                      max={2.0}
                      step={0.1}
                      value={brief.vibrance}
                      onChange={e => handleBriefChange('vibrance', parseFloat(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 mt-2 border-t border-gray-800">
                <h3 className="text-sm font-semibold text-gray-200 my-2 text-center">Filmbox / Color Grading</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {availableFilmboxStyles.map(style => (
                    <button key={style} type="button" onClick={() => handleBriefChange('filmboxStyle', style)} className={`p-2 rounded-md text-xs transition-colors ${brief.filmboxStyle === style ? 'bg-blue-600 text-white' : 'bg-gray-800 hover:bg-gray-700 text-gray-300'}`}>
                      {style === FilmboxStyle.NONE ? 'None' : style.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <button type="submit" disabled={!isFormValid} className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-700 disabled:cursor-not-allowed">
                  Generate Photograph
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotographyStudio;