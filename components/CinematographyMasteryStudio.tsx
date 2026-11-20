import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Lightbulb, 
  Grid, 
  Maximize2, 
  Move, 
  Layers, 
  Info, 
  ChevronRight, 
  Play, 
  Settings, 
  RotateCcw,
  Sun,
  Moon,
  Zap,
  Target,
  Video
} from 'lucide-react';

interface LightSource {
  id: string;
  type: 'key' | 'fill' | 'back' | 'practical';
  x: number;
  y: number;
  intensity: number;
  color: string;
  name: string;
}

interface ShotBreakdown {
  id: string;
  title: string;
  description: string;
  lightingSetup: string;
  cameraMovement: string;
  composition: string;
  mood: string;
  tags: string[];
}

const SHOT_LIBRARY: ShotBreakdown[] = [
  {
    id: '1',
    title: 'Classic Rembrandt Lighting',
    description: 'A lighting technique for portraiture with a signature triangle of light on the cheek.',
    lightingSetup: 'Key light at 45 degrees, Fill light at 45 degrees (half intensity), Back light for separation.',
    cameraMovement: 'Static or slow dolly-in.',
    composition: 'Rule of thirds, eye level.',
    mood: 'Dramatic, Intimate',
    tags: ['Portrait', 'Classic', 'Studio']
  },
  {
    id: '2',
    title: 'Neon Cyberpunk Night',
    description: 'High contrast, saturated colors (Cyan/Magenta) with heavy atmosphere.',
    lightingSetup: 'Motivated light from neon signs, cool fill, warm rim light.',
    cameraMovement: 'Handheld or gimbal with slight dutch tilt.',
    composition: 'Deep focus, leading lines from city architecture.',
    mood: 'Futuristic, Gritty',
    tags: ['Night', 'Stylized', 'VFX']
  },
  {
    id: '3',
    title: 'Natural Morning Sun',
    description: 'Soft, high-key lighting mimicking the early morning sun through a window.',
    lightingSetup: 'Large softbox (window), white bounce for fill, no harsh shadows.',
    cameraMovement: 'Smooth slider movement.',
    composition: 'Centered or Golden Spiral.',
    mood: 'Peaceful, Hopeful',
    tags: ['Natural', 'Soft', 'Commercial']
  }
];

const CinematographyMasteryStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'lighting' | 'camera' | 'composition' | 'library'>('lighting');
  const [lights, setLights] = useState<LightSource[]>([
    { id: '1', type: 'key', x: 70, y: 30, intensity: 80, color: '#ffffff', name: 'Key Light' },
    { id: '2', type: 'fill', x: 30, y: 30, intensity: 30, color: '#ffffff', name: 'Fill Light' },
    { id: '3', type: 'back', x: 50, y: 10, intensity: 50, color: '#ffffff', name: 'Back Light' },
  ]);
  const [selectedLight, setSelectedLight] = useState<string | null>(null);
  const [compositionOverlay, setCompositionOverlay] = useState<'none' | 'thirds' | 'golden' | 'cross'>('thirds');
  const [cameraZoom, setCameraZoom] = useState(50);
  const [isSimulating, setIsSimulating] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleAddLight = (type: LightSource['type']) => {
    const newLight: LightSource = {
      id: Date.now().toString(),
      type,
      x: 50,
      y: 50,
      intensity: 50,
      color: '#ffffff',
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Light`
    };
    setLights([...lights, newLight]);
    setSelectedLight(newLight.id);
  };

  const updateLight = (id: string, updates: Partial<LightSource>) => {
    setLights(lights.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const deleteLight = (id: string) => {
    setLights(lights.filter(l => l.id !== id));
    if (selectedLight === id) setSelectedLight(null);
  };

  // Simplified lighting preview on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw background
      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw subject (simplified circle)
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      // Draw ambient darkness
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw lights
      lights.forEach(light => {
        const lx = (light.x / 100) * canvas.width;
        const ly = (light.y / 100) * canvas.height;
        
        const gradient = ctx.createRadialGradient(lx, ly, 0, lx, ly, (light.intensity / 100) * 200);
        gradient.addColorStop(0, `${light.color}${Math.floor((light.intensity / 100) * 255).toString(16).padStart(2, '0')}`);
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.globalCompositeOperation = 'screen';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'source-over';
      });

      // Draw subject
      ctx.beginPath();
      ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
      ctx.fillStyle = '#444';
      ctx.fill();
      ctx.strokeStyle = '#666';
      ctx.stroke();

      // Highlight selected light
      if (selectedLight) {
        const light = lights.find(l => l.id === selectedLight);
        if (light) {
          const lx = (light.x / 100) * canvas.width;
          const ly = (light.y / 100) * canvas.height;
          ctx.beginPath();
          ctx.arc(lx, ly, 10, 0, Math.PI * 2);
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = 'rgba(251, 191, 36, 0.3)';
          ctx.fill();
        }
      }

      // Draw light icons
      lights.forEach(light => {
        const lx = (light.x / 100) * canvas.width;
        const ly = (light.y / 100) * canvas.height;
        ctx.fillStyle = light.id === selectedLight ? '#fbbf24' : '#fff';
        ctx.font = '10px sans-serif';
        ctx.fillText(light.type.toUpperCase(), lx + 12, ly + 4);
      });
    };

    render();
  }, [lights, selectedLight]);

  return (
    <div className="flex flex-col h-full bg-[#050711] text-slate-200">
      {/* Top Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-[#080b16] border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">TrueArtAvatar</h2>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Cinematography Mastery Studio</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
          {(['lighting', 'camera', 'composition', 'library'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all capitalize ${
                activeTab === tab 
                  ? 'bg-indigo-600 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button className="p-2 text-slate-400 hover:text-white transition-colors">
          <Settings className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Workspace */}
        <div className="flex-1 flex flex-col relative bg-black overflow-hidden group">
          {activeTab === 'lighting' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <canvas 
                ref={canvasRef} 
                width={800} 
                height={600} 
                className="max-w-full max-h-full object-contain cursor-crosshair"
                onMouseDown={(e) => {
                  const rect = canvasRef.current?.getBoundingClientRect();
                  if (!rect) return;
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  
                  // Find if clicked on a light
                  const clickedLight = lights.find(l => {
                    const lx = l.x;
                    const ly = l.y;
                    return Math.sqrt(Math.pow(x - lx, 2) + Math.pow(y - ly, 2)) < 5;
                  });
                  
                  if (clickedLight) {
                    setSelectedLight(clickedLight.id);
                  } else {
                    setSelectedLight(null);
                  }
                }}
              />
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2 bg-[#080b16]/80 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl">
                 <button onClick={() => handleAddLight('key')} className="p-2 hover:bg-white/10 rounded-xl transition text-indigo-400" title="Add Key Light"><Sun className="w-5 h-5" /></button>
                 <button onClick={() => handleAddLight('fill')} className="p-2 hover:bg-white/10 rounded-xl transition text-blue-400" title="Add Fill Light"><Moon className="w-5 h-5" /></button>
                 <button onClick={() => handleAddLight('back')} className="p-2 hover:bg-white/10 rounded-xl transition text-orange-400" title="Add Back Light"><Zap className="w-5 h-5" /></button>
                 <div className="w-px h-6 bg-white/10 mx-1" />
                 <button onClick={() => setLights([])} className="p-2 hover:bg-white/10 rounded-xl transition text-slate-400" title="Clear Lights"><RotateCcw className="w-5 h-5" /></button>
              </div>
            </div>
          )}

          {activeTab === 'camera' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
              <div className="w-full max-w-2xl aspect-video bg-slate-900 rounded-2xl overflow-hidden relative border border-white/5 shadow-2xl">
                 <div className="absolute inset-0 flex items-center justify-center">
                    <Camera className={`w-16 h-16 text-indigo-500/50 ${isSimulating ? 'animate-pulse' : ''}`} style={{ transform: `scale(${1 + cameraZoom / 100})` }} />
                 </div>
                 <div className="absolute top-4 left-4 px-3 py-1 bg-black/50 backdrop-blur-md rounded-lg border border-white/10 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[10px] font-mono text-white">REC 00:00:12:04</span>
                 </div>
              </div>
              
              <div className="mt-8 w-full max-w-lg space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                    <span className="uppercase tracking-widest">Focal Length (Zoom)</span>
                    <span className="text-indigo-400">{18 + Math.round((cameraZoom / 100) * 82)}mm</span>
                  </div>
                  <input 
                    type="range" 
                    value={cameraZoom} 
                    onChange={(e) => setCameraZoom(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setIsSimulating(!isSimulating)}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${
                      isSimulating 
                        ? 'bg-rose-600 text-white shadow-lg shadow-rose-950/50' 
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                    }`}
                  >
                    {isSimulating ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {isSimulating ? 'Stop Simulation' : 'Start Camera Path'}
                  </button>
                  <button className="flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold text-sm text-slate-300 border border-white/10 transition-all">
                    <Settings className="w-4 h-4" />
                    Rig Config
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'composition' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="relative w-full max-w-4xl aspect-video bg-slate-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                 <img src="https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1600&auto=format&fit=crop" className="w-full h-full object-cover opacity-60" alt="Cinematic Scene" />
                 
                 {/* Composition Overlays */}
                 {compositionOverlay === 'thirds' && (
                   <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                     <div className="border-r border-b border-indigo-500/30" />
                     <div className="border-r border-b border-indigo-500/30" />
                     <div className="border-b border-indigo-500/30" />
                     <div className="border-r border-b border-indigo-500/30" />
                     <div className="border-r border-b border-indigo-500/30" />
                     <div className="border-b border-indigo-500/30" />
                     <div className="border-r border-indigo-500/30" />
                     <div className="border-r border-indigo-500/30" />
                     <div />
                   </div>
                 )}

                 {compositionOverlay === 'cross' && (
                   <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <div className="w-px h-full bg-cyan-400/30 absolute" />
                     <div className="h-px w-full bg-cyan-400/30 absolute" />
                   </div>
                 )}

                 {compositionOverlay === 'golden' && (
                   <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                      <Target className="w-1/2 h-1/2 text-emerald-400" />
                   </div>
                 )}

                 <div className="absolute bottom-6 right-6 flex gap-2">
                    {(['none', 'thirds', 'golden', 'cross'] as const).map((overlay) => (
                      <button
                        key={overlay}
                        onClick={() => setCompositionOverlay(overlay)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                          compositionOverlay === overlay 
                            ? 'bg-indigo-600 text-white' 
                            : 'bg-black/60 backdrop-blur-md text-slate-400 hover:text-white border border-white/10'
                        }`}
                      >
                        {overlay}
                      </button>
                    ))}
                 </div>
              </div>
              <p className="mt-6 text-xs text-slate-500 italic max-w-lg text-center leading-relaxed">
                "Composition is the artistic arrangement of the visual elements within the frame. Use these overlays to align your subjects and create visual balance."
              </p>
            </div>
          )}

          {activeTab === 'library' && (
            <div className="absolute inset-0 overflow-y-auto p-8 custom-scrollbar">
               <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                 {SHOT_LIBRARY.map((shot) => (
                   <div key={shot.id} className="p-6 rounded-3xl bg-[#080b16] border border-white/10 hover:border-indigo-500/50 transition-all group/card shadow-xl">
                      <div className="flex items-start justify-between mb-4">
                        <div className="px-2 py-1 bg-indigo-500/10 text-indigo-400 rounded-lg text-[10px] font-black uppercase tracking-tighter">Shot Breakdown</div>
                        <span className="text-[10px] text-slate-500 font-mono">{shot.mood}</span>
                      </div>
                      <h3 className="text-xl font-black text-white mb-2 group-hover/card:text-indigo-400 transition-colors">{shot.title}</h3>
                      <p className="text-xs text-slate-400 mb-6 leading-relaxed">{shot.description}</p>
                      
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="block text-[10px] font-black text-slate-500 uppercase">Lighting</span>
                            <span className="text-xs text-slate-300">{shot.lightingSetup}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <Camera className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="block text-[10px] font-black text-slate-500 uppercase">Camera</span>
                            <span className="text-xs text-slate-300">{shot.cameraMovement}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 flex items-center justify-between">
                         <div className="flex gap-1">
                            {shot.tags.map(tag => (
                              <span key={tag} className="px-2 py-0.5 bg-white/5 rounded text-[9px] text-slate-500">{tag}</span>
                            ))}
                         </div>
                         <button className="flex items-center gap-1 text-[11px] font-black text-indigo-400 hover:text-indigo-300 transition-colors uppercase">
                           Apply Setup <ChevronRight className="w-3 h-3" />
                         </button>
                      </div>
                   </div>
                 ))}
               </div>
            </div>
          )}
        </div>

        {/* Sidebar Controls */}
        <div className="w-80 bg-[#080b16] border-l border-white/10 flex flex-col overflow-hidden shrink-0">
          <div className="p-5 border-b border-white/10">
            <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              Production Controls
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar">
            {activeTab === 'lighting' && (
              <>
                <div className="space-y-4">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Sources</span>
                  <div className="space-y-2">
                    {lights.map(light => (
                      <button
                        key={light.id}
                        onClick={() => setSelectedLight(light.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                          selectedLight === light.id 
                            ? 'bg-indigo-600/10 border-indigo-500/50' 
                            : 'bg-white/5 border-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: light.color }} />
                          <span className="text-xs font-bold text-slate-300">{light.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">{light.intensity}%</span>
                      </button>
                    ))}
                    {lights.length === 0 && (
                      <div className="p-4 rounded-xl border border-dashed border-white/10 text-center">
                        <p className="text-[10px] text-slate-500">No lights in the scene</p>
                      </div>
                    )}
                  </div>
                </div>

                {selectedLight && (
                  <div className="space-y-6 pt-4 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white">Light Settings</h4>
                      <button onClick={() => deleteLight(selectedLight)} className="text-[10px] text-rose-500 hover:underline font-bold">Remove</button>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between text-[10px] font-bold text-slate-400">
                        <span>INTENSITY</span>
                        <span>{lights.find(l => l.id === selectedLight)?.intensity}%</span>
                      </div>
                      <input 
                        type="range" 
                        value={lights.find(l => l.id === selectedLight)?.intensity || 0} 
                        onChange={(e) => updateLight(selectedLight, { intensity: parseInt(e.target.value) })}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />
                    </div>

                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-400">COLOR TEMPERATURE</span>
                      <div className="flex gap-2">
                        {['#ffaa55', '#ffffff', '#aaddff', '#ff55aa'].map(color => (
                          <button
                            key={color}
                            onClick={() => updateLight(selectedLight, { color })}
                            className={`w-8 h-8 rounded-lg border-2 transition-all ${
                              lights.find(l => l.id === selectedLight)?.color === color ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-slate-400">POS X</span>
                        <input 
                          type="number" 
                          value={Math.round(lights.find(l => l.id === selectedLight)?.x || 0)} 
                          onChange={(e) => updateLight(selectedLight, { x: parseInt(e.target.value) })}
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-slate-400">POS Y</span>
                        <input 
                          type="number" 
                          value={Math.round(lights.find(l => l.id === selectedLight)?.y || 0)} 
                          onChange={(e) => updateLight(selectedLight, { y: parseInt(e.target.value) })}
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab === 'camera' && (
              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
                  <div className="flex items-center gap-2 mb-2 text-indigo-400">
                    <Info className="w-4 h-4" />
                    <span className="text-[11px] font-black uppercase">Pro Tip</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed italic">
                    "Lower focal lengths (e.g. 18mm) create a wider field of view and exaggerate distance, perfect for expansive landscapes or cramped interiors."
                  </p>
                </div>
                
                <div className="space-y-4">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Movement Presets</span>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: 'dolly', name: 'Dolly In/Out', icon: <Maximize2 className="w-4 h-4" /> },
                      { id: 'pan', name: 'Pan / Tilt', icon: <Move className="w-4 h-4" /> },
                      { id: 'orbit', name: 'Orbital Path', icon: <RotateCcw className="w-4 h-4" /> },
                      { id: 'tracking', name: 'Subject Tracking', icon: <Target className="w-4 h-4" /> }
                    ].map(move => (
                      <button key={move.id} className="flex items-center gap-3 w-full p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all group">
                         <div className="p-2 rounded-lg bg-white/5 group-hover:bg-indigo-500/20 text-slate-400 group-hover:text-indigo-400 transition-colors">
                           {move.icon}
                         </div>
                         <span className="text-xs font-bold text-slate-300">{move.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'composition' && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Visual Guides</span>
                  <div className="space-y-2">
                    {[
                      { id: 'thirds', name: 'Rule of Thirds', desc: 'Place subjects along intersections' },
                      { id: 'golden', name: 'Golden Spiral', desc: 'Focus on natural growth patterns' },
                      { id: 'lines', name: 'Leading Lines', desc: 'Guide the viewer\'s eye' },
                      { id: 'headroom', name: 'Headroom Guide', desc: 'Proper framing for characters' }
                    ].map(guide => (
                      <button key={guide.id} className="w-full p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-indigo-500/50 text-left transition-all group">
                        <span className="block text-xs font-black text-white mb-1 group-hover:text-indigo-400 transition-colors">{guide.name}</span>
                        <span className="block text-[10px] text-slate-500">{guide.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            <div className="pt-8 mt-8 border-t border-white/5">
               <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-sm shadow-xl shadow-indigo-950/40 transition-all flex items-center justify-center gap-2">
                 <Video className="w-4 h-4" />
                 Generate Shot Breakdown
               </button>
               <p className="mt-4 text-[10px] text-slate-500 text-center leading-relaxed">
                 Uses TrueArtAvatar AI to analyze your current setup and provide a technical production brief.
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CinematographyMasteryStudio;
