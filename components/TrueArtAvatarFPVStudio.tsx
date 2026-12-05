import React, { useState, useEffect, useRef } from 'react';
import { 
  Gamepad2, 
  Play, 
  RotateCcw, 
  Settings, 
  Trophy, 
  BookOpen, 
  Compass, 
  Sliders, 
  Zap, 
  ShieldCheck, 
  Flame, 
  Award, 
  Cpu, 
  Radio, 
  Maximize2,
  Volume2,
  VolumeX
} from 'lucide-react';

export const TrueArtAvatarFPVStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'simulator' | 'school' | 'rates' | 'leaderboard'>('simulator');
  const [selectedMap, setSelectedMap] = useState<'whoop' | 'stadium' | 'canyon' | 'urban'>('whoop');
  const [flightMode, setFlightMode] = useState<'acro' | 'horizon' | 'angle'>('acro');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  
  // FPV Physics & Telemetry State
  const [throttle, setThrottle] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(0);
  const [altitude, setAltitude] = useState<number>(0.5);
  const [battery, setBattery] = useState<number>(100);
  const [lapTime, setLapTime] = useState<number>(0);
  const [gatesPassed, setGatesPassed] = useState<number>(0);
  const totalGates = 8;

  // Rates & PID Settings
  const [rcRate, setRcRate] = useState<number>(1.25);
  const [superExpo, setSuperExpo] = useState<number>(0.75);
  const [rcExpo, setRcExpo] = useState<number>(0.20);
  const [cameraTilt, setCameraTilt] = useState<number>(30);
  const [droneWeight, setDroneWeight] = useState<number>(249); // Grams (Cinewhoop / Micro)
  const [profileSaved, setProfileSaved] = useState<boolean>(false);

  // Gamepad state
  const [gamepadConnected, setGamepadConnected] = useState<boolean>(false);
  const [gamepadName, setGamepadName] = useState<string>('No Controller Detected');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number>(0);

  // Flight school lessons
  const [lessons] = useState([
    { id: 1, title: 'Throttle Discipline & Hovering', difficulty: 'Beginner', completed: true, score: '98%' },
    { id: 2, title: 'Smooth Figure-8 Turns', difficulty: 'Beginner', completed: true, score: '92%' },
    { id: 3, title: 'Gate Passing & Proximity Line', difficulty: 'Intermediate', completed: false, score: '-' },
    { id: 4, title: 'Acro Mode Power Loops & Rolls', difficulty: 'Advanced', completed: false, score: '-' },
    { id: 5, title: 'High-Speed Stadium Racing', difficulty: 'Expert', completed: false, score: '-' },
  ]);

  // Check Gamepad
  useEffect(() => {
    const handleConnect = (e: GamepadEvent) => {
      setGamepadConnected(true);
      setGamepadName(e.gamepad.id);
    };
    const handleDisconnect = () => {
      setGamepadConnected(false);
      setGamepadName('No Controller Detected');
    };

    window.addEventListener('gamepadconnected', handleConnect);
    window.addEventListener('gamepaddisconnected', handleDisconnect);

    const interval = setInterval(() => {
      const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (let i = 0; i < gamepads.length; i++) {
        if (gamepads[i]) {
          setGamepadConnected(true);
          setGamepadName(gamepads[i]?.id || 'Generic Gamepad');
          break;
        }
      }
    }, 1000);

    return () => {
      window.removeEventListener('gamepadconnected', handleConnect);
      window.removeEventListener('gamepaddisconnected', handleDisconnect);
      clearInterval(interval);
    };
  }, []);

  // Canvas Simulation Loop
  useEffect(() => {
    if (activeTab !== 'simulator') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let droneX = canvas.width / 2;
    let droneY = canvas.height / 2;
    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Map Background based on selectedMap
      if (selectedMap === 'whoop') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 40) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 40) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }
        ctx.fillStyle = '#10b981';
        ctx.fillRect(150, 100, 80, 20);
        ctx.fillRect(600, 250, 20, 100);
        ctx.fillStyle = '#6366f1';
        ctx.beginPath(); ctx.arc(400, 200, 45, 0, Math.PI * 2); ctx.stroke();
      } else if (selectedMap === 'stadium') {
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#4338ca';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, canvas.height / 2, 320, 160, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(100, 0, 80, canvas.height);
        ctx.fillRect(650, 0, 100, canvas.height);
      }

      // Draw Gates
      ctx.fillStyle = isPlaying ? '#22c55e' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(300, 150, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px monospace';
      ctx.fillText(`Gate ${(gatesPassed % totalGates) + 1}/${totalGates}`, 270, 145);

      // Draw Drone
      ctx.save();
      ctx.translate(droneX, droneY);
      ctx.rotate(angle);

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-15, -15, 30, 30);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-22, -22, 10, 6);
      ctx.fillRect(12, -22, 10, 6);
      ctx.fillRect(-22, 16, 10, 6);
      ctx.fillRect(12, 16, 10, 6);

      ctx.restore();

      // FPV OSD Telemetry Overlay
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(20, 20, 240, 110);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.strokeRect(20, 20, 240, 110);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`MODE: ${flightMode.toUpperCase()}`, 35, 42);
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px monospace';
      ctx.fillText(`THR: ${throttle}%  SPD: ${Math.round(speed)} km/h`, 35, 64);
      ctx.fillText(`ALT: ${altitude.toFixed(1)}m  BAT: ${battery.toFixed(1)}V`, 35, 86);
      ctx.fillText(`LAP: ${Math.floor(lapTime / 60)}:${(lapTime % 60).toFixed(1)}`, 35, 108);

      if (isPlaying) {
        setLapTime(prev => prev + 0.03);
        setSpeed(throttle * 1.4);
      }

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(requestRef.current);
  }, [activeTab, isPlaying, selectedMap, flightMode, throttle, altitude, battery, lapTime, gatesPassed]);

  return (
    <div className="flex flex-col h-full bg-[#080b16] text-white font-sans overflow-hidden">
      {/* Studio Top Navigation Bar */}
      <div className="flex items-center justify-between px-6 py-4 bg-[#0d1326] border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Compass className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              TrueArtAvatar FPV
              <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">SIMULATOR & FLIGHT SCHOOL</span>
            </h1>
            <p className="text-xs text-slate-400">Professional browser-based FPV drone simulator with acro physics & structured curriculum</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center bg-[#090d16] p-1 rounded-xl border border-white/10">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'simulator' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/25' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Play className="w-3.5 h-3.5" /> Simulator & Free Roam
          </button>
          <button
            onClick={() => setActiveTab('school')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'school' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/25' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Flight School
          </button>
          <button
            onClick={() => setActiveTab('rates')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'rates' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/25' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" /> Rates & PID Lab
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'leaderboard' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/25' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" /> Leaderboard
          </button>
        </div>

        {/* Controller Status Badge */}
        <div className="flex items-center gap-3 bg-[#090d16] px-4 py-2 rounded-xl border border-white/10">
          <Gamepad2 className={`w-4 h-4 ${gamepadConnected ? 'text-emerald-400' : 'text-amber-400'}`} />
          <div className="text-left">
            <div className="text-[10px] text-slate-400 font-mono">RADIO / GAMEPAD</div>
            <div className="text-xs font-medium text-white truncate max-w-[140px]">{gamepadName}</div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full">
            {/* Left Control & Map Settings */}
            <div className="lg:col-span-1 bg-[#0d1326] border border-white/10 rounded-2xl p-5 flex flex-col gap-6">
              <div>
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Compass className="w-4 h-4 text-cyan-400" /> Environment Map
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'whoop', name: 'Whoop World', desc: 'Indoor tiny whoop track' },
                    { id: 'stadium', name: 'Neon Stadium', desc: 'Outdoor race oval' },
                    { id: 'canyon', name: 'Canyon Run', desc: 'Long distance freestyle' },
                    { id: 'urban', name: 'Urban Alley', desc: 'Proximity bando' },
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMap(m.id as any)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedMap === m.id 
                          ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300' 
                          : 'bg-[#090d16] border-white/10 text-slate-400 hover:border-white/30'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{m.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-cyan-400" /> Flight Mode
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'acro', name: 'Acro', desc: 'Manual rates' },
                    { id: 'horizon', name: 'Horizon', desc: 'Self-leveling' },
                    { id: 'angle', name: 'Angle', desc: 'Max angle' },
                  ].map(mode => (
                    <button
                      key={mode.id}
                      onClick={() => setFlightMode(mode.id as any)}
                      className={`py-2 px-3 rounded-xl border text-center transition-all ${
                        flightMode === mode.id 
                          ? 'bg-indigo-600 border-indigo-400 text-white' 
                          : 'bg-[#090d16] border-white/10 text-slate-400 hover:border-white/30'
                      }`}
                    >
                      <div className="text-xs font-bold">{mode.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Throttle Simulator Slider */}
              <div className="bg-[#090d16] p-4 rounded-xl border border-white/10 flex flex-col gap-3">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-400">Throttle Control</span>
                  <span className="text-cyan-400 font-mono">{throttle}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={throttle}
                  onChange={(e) => setThrottle(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <div className="flex justify-between gap-2 mt-2">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${
                      isPlaying ? 'bg-amber-500 text-black hover:bg-amber-400' : 'bg-cyan-500 text-black hover:bg-cyan-400'
                    }`}
                  >
                    <Play className="w-4 h-4 fill-current" /> {isPlaying ? 'Pause Flight' : 'Arm & Takeoff'}
                  </button>
                  <button
                    onClick={() => { setThrottle(0); setLapTime(0); setGatesPassed(0); setIsPlaying(false); }}
                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Canvas Viewport */}
            <div className="lg:col-span-3 bg-[#0d1326] border border-white/10 rounded-2xl p-4 flex flex-col relative overflow-hidden">
              <div className="absolute top-6 right-6 z-10 flex items-center gap-2">
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="p-2 rounded-lg bg-black/40 border border-white/10 text-slate-300 hover:text-white"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => {
                    const elem = canvasRef.current;
                    if (elem?.requestFullscreen) elem.requestFullscreen();
                  }}
                  className="p-2 rounded-lg bg-black/40 border border-white/10 text-slate-300 hover:text-white"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 w-full h-[550px] bg-black rounded-xl overflow-hidden border border-white/10 relative flex items-center justify-center">
                <canvas 
                  ref={canvasRef} 
                  width={900} 
                  height={550} 
                  className="w-full h-full object-cover"
                />
                {!isPlaying && (
                  <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                    <div className="p-4 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 animate-bounce">
                      <Play className="w-8 h-8 fill-current ml-0.5" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Ready for FPV Flight</h2>
                    <p className="text-xs text-slate-400 max-w-md text-center">
                      Arm your drone with throttle or connect a USB radio controller / gamepad to start flying in {selectedMap.toUpperCase()} map.
                    </p>
                    <button
                      onClick={() => { setIsPlaying(true); setThrottle(35); }}
                      className="px-6 py-3 rounded-xl bg-cyan-500 text-black font-bold text-sm shadow-xl shadow-cyan-500/30 hover:bg-cyan-400 transition-all"
                    >
                      Arm & Launch Simulator
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'school' && (
          <div className="max-w-4xl mx-auto flex flex-col gap-6">
            <div className="bg-[#0d1326] border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-2">Flight School Curriculum</h2>
              <p className="text-xs text-slate-400 mb-6">Master foundational and advanced FPV maneuvers with interactive guided lessons.</p>
              
              <div className="flex flex-col gap-4">
                {lessons.map((lesson) => (
                  <div key={lesson.id} className="bg-[#090d16] border border-white/10 rounded-xl p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        lesson.completed ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400' : 'bg-white/5 border border-white/10 text-slate-400'
                      }`}>
                        {lesson.id}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{lesson.title}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300 font-mono">{lesson.difficulty}</span>
                          <span className="text-[10px] text-slate-400">Best Score: <strong className="text-cyan-400">{lesson.score}</strong></span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('simulator')}
                      className="px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold hover:bg-cyan-500 hover:text-black transition-all"
                    >
                      {lesson.completed ? 'Practice Again' : 'Start Lesson'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rates' && (
          <div className="max-w-4xl mx-auto flex flex-col gap-6">
            <div className="bg-[#0d1326] border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-2">Rates & PID Laboratory</h2>
              <p className="text-xs text-slate-400 mb-6">Customize stick feeling, expo curves, and camera tilt for optimal freestyle and racing performance.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#090d16] p-5 rounded-xl border border-white/10 flex flex-col gap-4">
                  <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">RC Rates & Expo</h3>
                  
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">RC Rate</span>
                      <span className="font-mono text-cyan-400">{rcRate}</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.5"
                      step="0.05"
                      value={rcRate}
                      onChange={(e) => setRcRate(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">Super Expo</span>
                      <span className="font-mono text-cyan-400">{superExpo}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1.0"
                      step="0.05"
                      value={superExpo}
                      onChange={(e) => setSuperExpo(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">RC Expo</span>
                      <span className="font-mono text-cyan-400">{rcExpo}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="0.8"
                      step="0.05"
                      value={rcExpo}
                      onChange={(e) => setRcExpo(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>
                </div>

                <div className="bg-[#090d16] p-5 rounded-xl border border-white/10 flex flex-col gap-4">
                  <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Camera & Drone Specs</h3>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">Camera Tilt Angle</span>
                      <span className="font-mono text-cyan-400">{cameraTilt}°</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="60"
                      step="1"
                      value={cameraTilt}
                      onChange={(e) => setCameraTilt(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">Drone Weight (g)</span>
                      <span className="font-mono text-cyan-400">{droneWeight}g</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="800"
                      step="10"
                      value={droneWeight}
                      onChange={(e) => setDroneWeight(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  <button
                    onClick={() => {
                      setProfileSaved(true);
                      setTimeout(() => setProfileSaved(false), 2500);
                    }}
                    className="mt-4 w-full py-2.5 rounded-xl bg-cyan-500 text-black font-bold text-xs hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/20"
                  >
                    {profileSaved ? 'Rates & PID Profile Saved!' : 'Apply & Save Profile'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="max-w-4xl mx-auto flex flex-col gap-6">
            <div className="bg-[#0d1326] border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-2">Global Leaderboard & Time Trials</h2>
              <p className="text-xs text-slate-400 mb-6">Top pilots racing across Whoop World and Stadium tracks.</p>

              <div className="flex flex-col gap-3">
                {[
                  { rank: 1, pilot: 'ApexFPV', time: '14.23s', drone: 'Cinewhoop 3"', map: 'Whoop World' },
                  { rank: 2, pilot: 'VertexPilot', time: '15.08s', drone: '5" Freestyle', map: 'Neon Stadium' },
                  { rank: 3, pilot: 'Skydiver_X', time: '16.42s', drone: 'Micro Whoop', map: 'Whoop World' },
                  { rank: 4, pilot: 'VelocityG', time: '17.15s', drone: '5" Racer', map: 'Neon Stadium' },
                  { rank: 5, pilot: 'TrueArtPilot', time: '18.90s', drone: 'Cinewhoop', map: 'Whoop World' },
                ].map((row) => (
                  <div key={row.rank} className="bg-[#090d16] border border-white/10 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                        row.rank === 1 ? 'bg-amber-500 text-black' : row.rank === 2 ? 'bg-slate-300 text-black' : row.rank === 3 ? 'bg-amber-700 text-white' : 'bg-white/5 text-slate-400'
                      }`}>
                        #{row.rank}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{row.pilot}</div>
                        <div className="text-[10px] text-slate-400">{row.drone} • {row.map}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-mono font-bold text-cyan-400">{row.time}</div>
                      <div className="text-[10px] text-slate-400">Best Lap</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrueArtAvatarFPVStudio;
