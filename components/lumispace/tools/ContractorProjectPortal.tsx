import React, { useState } from 'react';
import {
  HardHat,
  FileCheck2,
  Upload,
  CheckCircle2,
  Clock,
  Truck,
  ShieldCheck,
  Plus,
  FileText,
  Layers,
  Sparkles,
  ExternalLink,
  Package,
  Compass,
  Check,
} from 'lucide-react';
import { ProjectSpec } from '../types';
import { SAMPLE_PROJECTS } from '../data';

export const ContractorProjectPortal: React.FC = () => {
  const [projects, setProjects] = useState<ProjectSpec[]>(SAMPLE_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>(SAMPLE_PROJECTS[0].id);
  const [swatchKitRequested, setSwatchKitRequested] = useState<boolean>(false);
  const [newDrawingName, setNewDrawingName] = useState<string>('');

  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];

  const milestones: { id: string; name: string; status: 'completed' | 'current' | 'upcoming'; date: string; desc: string }[] = [
    { id: '1', name: 'Engineering CAD Approval', status: 'completed', date: '2026-08-22', desc: 'Shop drawings stamped & structural wind load calculations validated' },
    { id: '2', name: 'Custom Profile Extrusion & CNC', status: 'completed', date: '2026-08-28', desc: '6063-T6 Aerospace aluminum extruded & precision miter cut' },
    { id: '3', name: 'Glazing & Hardware Assembly', status: 'current', date: '2026-09-03', desc: 'Dual Low-E Argon glass units installed with Siegenia multi-point locks' },
    { id: '4', name: 'Factory QC & Video Inspection', status: 'upcoming', date: '2026-09-08', desc: 'Water ingress pressure chamber testing & live video walkthrough' },
    { id: '5', name: 'Ocean Container Dispatch', status: 'upcoming', date: '2026-09-12', desc: '40ft HQ container loaded with reinforced steel-strapped crates' },
    { id: '6', name: 'Customs & Jobsite Delivery', status: 'upcoming', date: '2026-10-05', desc: 'Delivered Duty Paid (DDP) directly to jobsite with boom crane offload' },
  ];

  const handleUploadDrawing = () => {
    if (!newDrawingName.trim()) return;
    const updated = projects.map(p => {
      if (p.id === activeProjectId) {
        return {
          ...p,
          cadDrawings: [
            ...p.cadDrawings,
            { name: newDrawingName, size: '7.8 MB', uploadDate: '2026-09-01', status: 'Approved' as const },
          ],
        };
      }
      return p;
    });
    setProjects(updated);
    setNewDrawingName('');
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <HardHat className="w-3.5 h-3.5" />
            Architect & General Contractor Management Suite
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Contractor & Developer Sourcing Portal
          </h2>
          <p className="text-neutral-400 text-sm mt-1 max-w-2xl">
            Manage architectural shop drawing approvals, review structural building codes (Title 24, Miami-Dade NOA), order factory sample swatch kits, and track real-time factory milestones.
          </p>
        </div>

        {/* Project Selector */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          {projects.map((proj) => (
            <button
              key={proj.id}
              onClick={() => setActiveProjectId(proj.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                activeProjectId === proj.id
                  ? 'bg-amber-500 border-amber-400 text-black shadow-md'
                  : 'bg-neutral-800/80 border-neutral-700 text-neutral-300 hover:text-white'
              }`}
            >
              {proj.projectName.split(' ')[0]} Project
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Project Specs & Milestone Timeline (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Project Details Card */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div>
                <span className="text-[11px] font-mono text-neutral-400">ACTIVE PROJECT SPECIFICATION</span>
                <h3 className="text-lg font-bold text-white">{activeProject.projectName}</h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-500/30">
                Production Stage
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-neutral-400">Client / Firm:</span>
                <p className="text-white font-semibold mt-0.5">{activeProject.clientName}</p>
              </div>
              <div>
                <span className="text-neutral-400">Jobsite Location:</span>
                <p className="text-white font-semibold mt-0.5">{activeProject.jobsiteAddress}</p>
              </div>
              <div>
                <span className="text-neutral-400">Target Install Date:</span>
                <p className="text-cyan-400 font-mono font-semibold mt-0.5">{activeProject.targetInstallDate}</p>
              </div>
              <div>
                <span className="text-neutral-400">Total Sourcing Budget:</span>
                <p className="text-amber-400 font-mono font-bold mt-0.5">${activeProject.totalBudgetUSD.toLocaleString()} USD</p>
              </div>
            </div>

            {/* Building Code Compliance Badges */}
            <div className="space-y-2 pt-2 border-t border-neutral-800">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Verified Building Code Compliances
              </span>
              <div className="space-y-1.5">
                {activeProject.buildingCodes.map((code, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center gap-2 text-xs text-neutral-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{code}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Production & Logistics Milestone Timeline */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              Direct Manufacturing & Shipment Milestones
            </h3>

            <div className="space-y-4 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-800">
              {milestones.map((m) => (
                <div key={m.id} className="flex items-start gap-4 relative">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 z-10 ${
                      m.status === 'completed'
                        ? 'bg-emerald-500 text-black'
                        : m.status === 'current'
                        ? 'bg-cyan-500 text-black ring-4 ring-cyan-500/20 animate-pulse'
                        : 'bg-neutral-800 text-neutral-400 border border-neutral-700'
                    }`}
                  >
                    {m.status === 'completed' ? '✓' : m.id}
                  </div>
                  <div className="flex-1 bg-neutral-950 p-3 rounded-xl border border-neutral-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{m.name}</span>
                      <span className="text-[11px] font-mono text-neutral-400">{m.date}</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 mt-0.5">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Technical Drawings & Swatch Kits (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* CAD & Shop Drawing Approval Center */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-purple-400" />
              CAD Shop Drawings & Extrusions ({activeProject.cadDrawings.length})
            </h3>

            <div className="space-y-2">
              {activeProject.cadDrawings.map((dwg, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white truncate max-w-[200px]">{dwg.name}</div>
                    <div className="text-[10px] text-neutral-500 font-mono">{dwg.size} • Uploaded {dwg.uploadDate}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                    {dwg.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Quick Upload Simulation */}
            <div className="pt-2 border-t border-neutral-800 space-y-2">
              <span className="text-[11px] text-neutral-400">Upload New Revision / Mold Profile (.DWG, .DXF, .PDF)</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Living-Room-Pocket-Door-Rev4.dwg"
                  value={newDrawingName}
                  onChange={(e) => setNewDrawingName(e.target.value)}
                  className="flex-1 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-white text-xs focus:outline-none focus:border-purple-500"
                />
                <button
                  onClick={handleUploadDrawing}
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                </button>
              </div>
            </div>
          </div>

          {/* Sample Swatch Box Kit Request */}
          <div className="bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Order Architect Sample Swatch Box</h4>
                <p className="text-[11px] text-neutral-400">2-Day FedEx Express to your design office</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-neutral-300">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>6063-T6 Aluminum Cutaways (Matte Black, Bronze, Gunmetal)</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Dual & Triple Low-E Argon Glass Sample Slabs</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Working PDLC Switchable Smart Glass Mini-Demonstrator</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Natural Smoked Walnut & Fluted White Oak Veneers</span>
              </div>
            </div>

            <button
              onClick={() => setSwatchKitRequested(true)}
              disabled={swatchKitRequested}
              className={`w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                swatchKitRequested
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                  : 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/20'
              }`}
            >
              {swatchKitRequested ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Swatch Kit Dispatched (Tracking #782194829)
                </>
              ) : (
                <>
                  <Package className="w-4 h-4" />
                  Request Free Professional Swatch Kit
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
