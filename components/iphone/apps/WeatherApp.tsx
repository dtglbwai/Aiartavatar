import React, { useState } from 'react';
import {
  Sun,
  CloudSun,
  CloudRain,
  Wind,
  Droplets,
  Eye,
  Thermometer,
  Compass,
  MapPin,
  Sparkles
} from 'lucide-react';

export const WeatherApp: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState<'Cupertino' | 'San Francisco' | 'New York' | 'Tokyo'>('Cupertino');

  const weatherData = {
    Cupertino: { temp: 74, condition: 'Mostly Sunny', high: 82, low: 58, aqi: 28, uv: 7, humidity: 42, wind: '8 mph NW' },
    'San Francisco': { temp: 65, condition: 'Breezy Fog', high: 68, low: 53, aqi: 22, uv: 5, humidity: 76, wind: '16 mph W' },
    'New York': { temp: 80, condition: 'Partly Cloudy', high: 84, low: 69, aqi: 45, uv: 8, humidity: 55, wind: '6 mph E' },
    Tokyo: { temp: 86, condition: 'Humid & Clear', high: 91, low: 75, aqi: 35, uv: 9, humidity: 82, wind: '5 mph S' }
  };

  const hourlyForecast = [
    { time: 'Now', temp: '74°', icon: Sun },
    { time: '10 AM', temp: '76°', icon: Sun },
    { time: '11 AM', temp: '79°', icon: CloudSun },
    { time: '12 PM', temp: '82°', icon: Sun },
    { time: '1 PM', temp: '81°', icon: Sun },
    { time: '2 PM', temp: '80°', icon: CloudSun },
    { time: '3 PM', temp: '78°', icon: Wind }
  ];

  const current = weatherData[selectedCity];

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-sky-600 via-blue-800 to-indigo-950 text-white p-4 overflow-y-auto custom-scrollbar justify-between">
      {/* City Switcher Bar */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5 overflow-x-auto custom-scrollbar py-1">
          {(['Cupertino', 'San Francisco', 'New York', 'Tokyo'] as const).map(c => (
            <button
              key={c}
              onClick={() => setSelectedCity(c)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap transition ${
                selectedCity === c ? 'bg-white text-blue-950 shadow-md' : 'bg-white/15 text-white/80'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Main Temperature Hero */}
      <div className="text-center py-4 space-y-1">
        <div className="flex items-center justify-center gap-1 text-xs font-bold uppercase tracking-widest text-sky-200">
          <MapPin className="w-3.5 h-3.5" /> {selectedCity}
        </div>
        <div className="text-7xl font-extralight tracking-tight font-sans">
          {current.temp}°
        </div>
        <div className="text-sm font-semibold text-white/90">{current.condition}</div>
        <div className="text-xs font-medium text-sky-200">
          H: {current.high}° • L: {current.low}°
        </div>
      </div>

      {/* Hourly Forecast Pod */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-3.5 border border-white/15 space-y-2">
        <span className="text-[10px] uppercase font-bold text-sky-200 tracking-wider">
          Hourly Forecast
        </span>
        <div className="flex items-center justify-between overflow-x-auto custom-scrollbar gap-4 py-1">
          {hourlyForecast.map((hour, i) => {
            const Icon = hour.icon;
            return (
              <div key={i} className="flex flex-col items-center gap-1.5 shrink-0">
                <span className="text-[10px] text-white/80">{hour.time}</span>
                <Icon className="w-5 h-5 text-amber-300" />
                <span className="text-xs font-bold text-white">{hour.temp}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weather Metrics 2x2 Grid */}
      <div className="grid grid-cols-2 gap-2.5 my-2">
        <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 space-y-1">
          <div className="flex items-center gap-1 text-[10px] text-sky-200 font-bold uppercase">
            <Sun className="w-3.5 h-3.5 text-amber-300" /> UV INDEX
          </div>
          <div className="text-xl font-black text-white">{current.uv}</div>
          <div className="text-[9px] text-slate-300">High protection required</div>
        </div>

        <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 space-y-1">
          <div className="flex items-center gap-1 text-[10px] text-sky-200 font-bold uppercase">
            <Wind className="w-3.5 h-3.5 text-cyan-300" /> WIND
          </div>
          <div className="text-xl font-black text-white">{current.wind}</div>
          <div className="text-[9px] text-slate-300">Steady breeze</div>
        </div>

        <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 space-y-1">
          <div className="flex items-center gap-1 text-[10px] text-sky-200 font-bold uppercase">
            <Droplets className="w-3.5 h-3.5 text-blue-300" /> HUMIDITY
          </div>
          <div className="text-xl font-black text-white">{current.humidity}%</div>
          <div className="text-[9px] text-slate-300">Dew point 54°</div>
        </div>

        <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 space-y-1">
          <div className="flex items-center gap-1 text-[10px] text-sky-200 font-bold uppercase">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" /> AIR QUALITY
          </div>
          <div className="text-xl font-black text-emerald-300">{current.aqi} - Good</div>
          <div className="text-[9px] text-slate-300">Safe for outdoor workouts</div>
        </div>
      </div>
    </div>
  );
};
