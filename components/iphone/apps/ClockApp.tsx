import React, { useState, useEffect } from 'react';
import {
  Globe,
  AlarmClock,
  Timer as TimerIcon,
  Watch,
  Plus,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';

interface ClockAppProps {
  onStartTimerAlert?: () => void;
}

export const ClockApp: React.FC<ClockAppProps> = () => {
  const [clockTab, setClockTab] = useState<'world' | 'alarm' | 'stopwatch' | 'timer'>('stopwatch');
  
  // Stopwatch state
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const [stopwatchLaps, setStopwatchLaps] = useState<number[]>([]);

  // Timer state
  const [timerSeconds, setTimerSeconds] = useState(300);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isStopwatchRunning) {
      interval = setInterval(() => {
        setStopwatchTime(t => t + 10);
      }, 10);
    }
    return () => clearInterval(interval);
  }, [isStopwatchRunning]);

  useEffect(() => {
    let timerInt: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      timerInt = setInterval(() => {
        setTimerSeconds(s => (s > 0 ? s - 1 : 0));
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(timerInt);
  }, [isTimerRunning, timerSeconds]);

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 justify-between overflow-hidden">
      {/* 1. STOPWATCH VIEW */}
      {clockTab === 'stopwatch' && (
        <div className="flex-1 flex flex-col justify-between py-2 select-none">
          <div className="text-center my-auto">
            <div className="text-5xl font-mono font-light text-white tracking-tight">
              {Math.floor(stopwatchTime / 60000).toString().padStart(2, '0')}:
              {Math.floor((stopwatchTime % 60000) / 1000).toString().padStart(2, '0')}.
              <span className="text-amber-400 text-3xl">
                {Math.floor((stopwatchTime % 1000) / 10).toString().padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Laps List */}
          <div className="max-h-36 overflow-y-auto custom-scrollbar my-2 divide-y divide-white/10 text-xs">
            {stopwatchLaps.map((lap, i) => (
              <div key={i} className="flex justify-between py-1.5 px-2 text-slate-300">
                <span>Lap {stopwatchLaps.length - i}</span>
                <span className="font-mono">{(lap / 1000).toFixed(2)}s</span>
              </div>
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between px-6 pt-2">
            <button
              onClick={() => {
                if (isStopwatchRunning) {
                  setStopwatchLaps([stopwatchTime, ...stopwatchLaps]);
                } else {
                  setStopwatchTime(0);
                  setStopwatchLaps([]);
                }
              }}
              className="w-16 h-16 rounded-full bg-[#333333] active:bg-[#48484a] text-white text-xs font-bold transition"
            >
              {isStopwatchRunning ? 'Lap' : 'Reset'}
            </button>

            <button
              onClick={() => setIsStopwatchRunning(r => !r)}
              className={`w-16 h-16 rounded-full text-xs font-bold transition ${
                isStopwatchRunning
                  ? 'bg-rose-950/80 text-rose-400 border border-rose-500'
                  : 'bg-emerald-950/80 text-emerald-400 border border-emerald-500'
              }`}
            >
              {isStopwatchRunning ? 'Stop' : 'Start'}
            </button>
          </div>
        </div>
      )}

      {/* 2. TIMER VIEW */}
      {clockTab === 'timer' && (
        <div className="flex-1 flex flex-col justify-between py-4 text-center select-none">
          <div className="my-auto">
            <div className="text-6xl font-mono font-light text-amber-400">
              {Math.floor(timerSeconds / 60).toString().padStart(2, '0')}:
              {(timerSeconds % 60).toString().padStart(2, '0')}
            </div>
            <p className="text-xs text-slate-400 mt-2">Dynamic Island Countdown Active</p>
          </div>

          <div className="flex items-center justify-between px-6 pt-2">
            <button
              onClick={() => {
                setIsTimerRunning(false);
                setTimerSeconds(300);
              }}
              className="w-16 h-16 rounded-full bg-[#333333] text-white text-xs font-bold"
            >
              Cancel
            </button>
            <button
              onClick={() => setIsTimerRunning(t => !t)}
              className={`w-16 h-16 rounded-full text-xs font-bold ${
                isTimerRunning
                  ? 'bg-amber-950 text-amber-400 border border-amber-500'
                  : 'bg-emerald-950 text-emerald-400 border border-emerald-500'
              }`}
            >
              {isTimerRunning ? 'Pause' : 'Start'}
            </button>
          </div>
        </div>
      )}

      {/* 3. WORLD CLOCK VIEW */}
      {clockTab === 'world' && (
        <div className="flex-1 p-3 space-y-2.5 overflow-y-auto custom-scrollbar">
          <h2 className="text-lg font-black text-white pb-1 border-b border-white/10">World Clock</h2>
          {[
            { city: 'Cupertino (HQ)', diff: 'Today, +0HRS', time: '09:41' },
            { city: 'New York', diff: 'Today, +3HRS', time: '12:41' },
            { city: 'London', diff: 'Today, +8HRS', time: '17:41' },
            { city: 'Tokyo', diff: 'Tomorrow, +16HRS', time: '01:41' },
            { city: 'Sydney', diff: 'Tomorrow, +17HRS', time: '02:41' }
          ].map(w => (
            <div key={w.city} className="p-3 bg-[#1c1c1e] rounded-2xl flex justify-between items-center border border-white/5">
              <div>
                <div className="font-bold text-xs text-white">{w.city}</div>
                <div className="text-[10px] text-slate-400">{w.diff}</div>
              </div>
              <div className="text-2xl font-light font-mono text-white">{w.time}</div>
            </div>
          ))}
        </div>
      )}

      {/* 4. ALARM VIEW */}
      {clockTab === 'alarm' && (
        <div className="flex-1 p-3 space-y-2.5 overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between pb-1 border-b border-white/10">
            <h2 className="text-lg font-black text-white">Alarms</h2>
            <Plus className="w-4 h-4 text-amber-400" />
          </div>
          {[
            { time: '06:30', label: 'Morning Workout', active: true },
            { time: '07:15', label: 'Keynote Standup', active: true },
            { time: '08:00', label: 'Weekend Wakeup', active: false }
          ].map(a => (
            <div key={a.time} className="p-3 bg-[#1c1c1e] rounded-2xl flex justify-between items-center border border-white/5">
              <div>
                <div className={`text-2xl font-light font-mono ${a.active ? 'text-white' : 'text-slate-500'}`}>{a.time}</div>
                <div className="text-[10px] text-slate-400">{a.label}</div>
              </div>
              <div className={`w-11 h-6 rounded-full p-0.5 flex items-center transition ${a.active ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'}`}>
                <div className="w-5 h-5 bg-white rounded-full shadow-md" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom Tabs */}
      <div className="bg-[#1c1c1e] border-t border-white/10 px-3 py-2 flex items-center justify-around text-[10px] font-semibold text-slate-400">
        <button
          onClick={() => setClockTab('world')}
          className={`flex flex-col items-center gap-0.5 ${clockTab === 'world' ? 'text-amber-400 font-bold' : ''}`}
        >
          <Globe className="w-4 h-4" />
          <span>World Clock</span>
        </button>
        <button
          onClick={() => setClockTab('alarm')}
          className={`flex flex-col items-center gap-0.5 ${clockTab === 'alarm' ? 'text-amber-400 font-bold' : ''}`}
        >
          <AlarmClock className="w-4 h-4" />
          <span>Alarm</span>
        </button>
        <button
          onClick={() => setClockTab('stopwatch')}
          className={`flex flex-col items-center gap-0.5 ${clockTab === 'stopwatch' ? 'text-amber-400 font-bold' : ''}`}
        >
          <Watch className="w-4 h-4" />
          <span>Stopwatch</span>
        </button>
        <button
          onClick={() => setClockTab('timer')}
          className={`flex flex-col items-center gap-0.5 ${clockTab === 'timer' ? 'text-amber-400 font-bold' : ''}`}
        >
          <TimerIcon className="w-4 h-4" />
          <span>Timer</span>
        </button>
      </div>
    </div>
  );
};
