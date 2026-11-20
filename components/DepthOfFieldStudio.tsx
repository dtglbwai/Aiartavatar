import React, { useState } from 'react';
import { CameraOpticsState } from './depth_of_field/types';
import { PRESET_SETUPS, calculateDOF } from './depth_of_field/opticsCalculations';
import { DOFControls } from './depth_of_field/DOFControls';
import { DOFMetricsPanel } from './depth_of_field/DOFMetricsPanel';
import { DOFVisualScene } from './depth_of_field/DOFVisualScene';
import { DOFComparator } from './depth_of_field/DOFComparator';
import { DOFGuide } from './depth_of_field/DOFGuide';
import { 
  Camera, 
  Eye, 
  GitCompare, 
  BookOpen, 
  Sliders, 
  ExternalLink,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Layers
} from 'lucide-react';

interface DepthOfFieldStudioProps {
  onBack?: () => void;
}

export const DepthOfFieldStudio: React.FC<DepthOfFieldStudioProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'simulator' | 'comparator' | 'guide'>('simulator');

  // Active Optics State (Full Frame 50mm f/1.8 @ 2m default)
  const [optics, setOptics] = useState<CameraOpticsState>({
    sensorId: 'full_frame',
    focalLengthMm: 50,
    apertureFStop: 1.8,
    subjectDistanceM: 2.0,
    unit: 'metric',
    apertureBlades: 9,
    backgroundDistanceM: 10.0,
  });

  const calculations = calculateDOF(optics);

  const handleApplyPreset = (presetId: string) => {
    const preset = PRESET_SETUPS.find(p => p.id === presetId);
    if (!preset) return;
    setOptics(prev => ({
      ...prev,
      sensorId: preset.sensorId,
      focalLengthMm: preset.focalLengthMm,
      apertureFStop: preset.apertureFStop,
      subjectDistanceM: preset.subjectDistanceM,
    }));
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-200 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Studio Header */}
      <header className="w-full bg-[#161b22] border-b border-[#30363d] sticky top-0 z-30 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="p-1.5 rounded-lg bg-[#21262d] hover:bg-[#30363d] text-gray-300 hover:text-white border border-[#30363d] transition text-xs font-mono flex items-center gap-1.5"
                title="Return to Dashboard"
              >
                <span>←</span>
                <span className="hidden sm:inline">Hub</span>
              </button>
            )}

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-400 p-[1px] shadow-lg shadow-emerald-900/30">
                <div className="w-full h-full bg-[#0d1117] rounded-[11px] flex items-center justify-center">
                  <Camera className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-white tracking-tight font-mono">
                    TrueArtAvatar OpticalLab (DOF)
                  </h1>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono">
                    Optical Physics Suite
                  </span>
                </div>
                <p className="text-xs text-gray-400 hidden sm:block">
                  Optical Ray Cone & Bokeh Blur Simulator
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 bg-[#0d1117] p-1 rounded-xl border border-[#30363d] font-mono text-xs">
            <button
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'simulator'
                  ? 'bg-emerald-500 text-black font-bold shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Simulator & Optics</span>
            </button>
            <button
              onClick={() => setActiveTab('comparator')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'comparator'
                  ? 'bg-emerald-500 text-black font-bold shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Dual Setup Comparator</span>
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'guide'
                  ? 'bg-emerald-500 text-black font-bold shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Optics Guide</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Tab 1: Simulator & Optics */}
        {activeTab === 'simulator' && (
          <div className="space-y-6">
            <DOFMetricsPanel calculations={calculations} unit={optics.unit} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Controls Column */}
              <div className="lg:col-span-5 space-y-4">
                <DOFControls
                  optics={optics}
                  onChange={setOptics}
                  onApplyPreset={handleApplyPreset}
                />
              </div>

              {/* Visual Scene & Schematic Column */}
              <div className="lg:col-span-7 space-y-4">
                <DOFVisualScene
                  optics={optics}
                  calculations={calculations}
                  onSubjectDistanceChange={(newDistM) =>
                    setOptics(prev => ({ ...prev, subjectDistanceM: newDistM }))
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Dual Setup Comparator */}
        {activeTab === 'comparator' && (
          <DOFComparator currentOptics={optics} />
        )}

        {/* Tab 3: Optics Guide */}
        {activeTab === 'guide' && (
          <DOFGuide />
        )}
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#161b22] border-t border-[#30363d] py-5 text-xs text-gray-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold">jherr.github.io/depth-of-field</span>
            <span>•</span>
            <span>Interactive Depth of Field & Optics System</span>
          </div>
          <div className="flex items-center gap-4 text-gray-400">
            <span>Ray Cone Simulator</span>
            <span>•</span>
            <span>Circle of Confusion ($c$)</span>
            <span>•</span>
            <span>Hyperfocal Focus ($H$)</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
