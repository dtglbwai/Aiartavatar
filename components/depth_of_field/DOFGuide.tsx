import React from 'react';
import { 
  BookOpen, 
  Target, 
  Compass, 
  Layers, 
  HelpCircle, 
  CheckCircle2, 
  Smartphone, 
  Camera,
  Maximize2
} from 'lucide-react';

export const DOFGuide: React.FC = () => {
  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Hero Overview */}
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Depth of Field Optics: Theory, Formulas & Techniques
            </h2>
            <p className="text-gray-400 text-xs">
              Optical physics principles behind Jack Herrington's Depth of Field simulator (jherr.github.io/depth-of-field)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          {[
            {
              title: '1. Aperture (f-stop)',
              desc: 'Lower f-numbers (f/1.4, f/1.8) create larger physical entrance pupil diameters, steepening ray angles and thinning DOF.',
              color: 'text-amber-400',
            },
            {
              title: '2. Focal Length',
              desc: 'Longer lenses (85mm, 135mm) create narrower angles of view, magnifying background blur discs and compressing spatial depth.',
              color: 'text-cyan-400',
            },
            {
              title: '3. Subject Distance',
              desc: 'Distance has a quadratic effect on DOF. Moving twice as close reduces depth of field by roughly 4x.',
              color: 'text-purple-400',
            },
            {
              title: '4. Sensor Format (CoC)',
              desc: 'Larger sensors require longer physical focal lengths for the same framing, yielding shallower optical depth of field.',
              color: 'text-emerald-400',
            },
          ].map((item, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-[#0d1117] border border-[#21262d] space-y-1.5">
              <span className={`font-bold block ${item.color}`}>{item.title}</span>
              <p className="text-gray-400 text-[11px] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Physics Formulas Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-400" />
            Hyperfocal Distance ($H$)
          </h3>
          <p className="text-gray-400 text-[11px] leading-relaxed">
            The hyperfocal distance is the closest focus distance at which the far limit of depth of field extends to infinity. When focused at $H$, everything from $H/2$ to infinity is in acceptable focus.
          </p>
          <div className="bg-[#0d1117] p-3 rounded-lg border border-[#21262d] text-emerald-300 text-xs font-mono">
            H = (f² / (N × c)) + f
          </div>
          <ul className="text-gray-400 text-[11px] space-y-1">
            <li>• <b>f</b> = Focal length in millimeters</li>
            <li>• <b>N</b> = Relative aperture f-number</li>
            <li>• <b>c</b> = Circle of Confusion limit (e.g. 0.030mm for Full Frame)</li>
          </ul>
        </div>

        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            Near & Far Limits of Sharpness
          </h3>
          <p className="text-gray-400 text-[11px] leading-relaxed">
            Acceptable sharpness boundaries define the depth window $\Delta D = D_{far} - D_{near}$ around the focused subject at distance $s$:
          </p>
          <div className="bg-[#0d1117] p-3 rounded-lg border border-[#21262d] text-cyan-300 text-xs font-mono space-y-1">
            <div>D_near = (s × (H - f)) / (H + s - 2f)</div>
            <div>D_far = (s × (H - f)) / (H - s)   [if s &lt; H]</div>
          </div>
          <p className="text-gray-500 text-[10px]">
            If $s \ge H$, then $D_{far} = \infty$ (infinity).
          </p>
        </div>
      </div>

      {/* Practical Photography Workflows */}
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Camera className="w-4 h-4 text-amber-400" />
          Key Practical Techniques & Workflows
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#21262d] space-y-2">
            <span className="text-white font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Landscape Max Sharpness
            </span>
            <p className="text-gray-400 text-[11px] leading-relaxed">
              Never focus on the distant horizon in landscapes! Instead, calculate your lens's hyperfocal distance (e.g. 24mm @ f/8 has $H \approx 2.4\text{m}$). Focus at 2.4m, and your foreground from 1.2m all the way to infinity will be sharp.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#21262d] space-y-2">
            <span className="text-white font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              Street Zone Focusing
            </span>
            <p className="text-gray-400 text-[11px] leading-relaxed">
              Street photographers set 35mm @ f/8 and pre-focus to 3.5m. The depth of field covers roughly 1.8m to 8m, allowing instant candid snaps without waiting for autofocus to acquire lock.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0d1117] border border-[#21262d] space-y-2">
            <span className="text-white font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
              Mobile vs Full Frame Equivalence
            </span>
            <p className="text-gray-400 text-[11px] leading-relaxed">
              A smartphone lens marketed as "24mm f/1.8" actually has a physical focal length of only ~6.8mm. Because depth of field depends on physical millimeters, smartphones have massive depth of field unless AI Portrait Mode software simulates the blur.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
