import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Search,
  Plus,
  Sparkles,
  Newspaper,
  ChevronRight
} from 'lucide-react';
import { IPhoneStock } from '../types';
import { INITIAL_STOCKS } from '../data';

export const StocksApp: React.FC = () => {
  const [stocks, setStocks] = useState<IPhoneStock[]>(INITIAL_STOCKS);
  const [selectedStock, setSelectedStock] = useState<IPhoneStock>(INITIAL_STOCKS[0]);
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y' | 'ALL'>('1D');

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      {/* Selected Stock Hero */}
      <div className="p-4 bg-[#1c1c1e] rounded-3xl border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-white">{selectedStock.symbol}</h1>
            <p className="text-xs text-slate-400">{selectedStock.name}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-white">${selectedStock.price.toFixed(2)}</div>
            <div className={`text-xs font-bold flex items-center justify-end gap-1 ${selectedStock.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {selectedStock.change >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>{selectedStock.change >= 0 ? '+' : ''}{selectedStock.change.toFixed(2)} ({selectedStock.changePercent}%)</span>
            </div>
          </div>
        </div>

        {/* Mini Sparkline Chart Canvas simulation */}
        <div className="h-24 w-full flex items-end justify-between gap-1 pt-4 pb-2 border-b border-white/10">
          {selectedStock.history.map((val, idx) => {
            const min = Math.min(...selectedStock.history);
            const max = Math.max(...selectedStock.history);
            const heightPercent = Math.max(15, ((val - min) / (max - min || 1)) * 100);
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    selectedStock.change >= 0 ? 'bg-emerald-500 group-hover:bg-emerald-400' : 'bg-rose-500 group-hover:bg-rose-400'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Timeframe Chips */}
        <div className="flex items-center justify-around text-xs font-bold text-slate-400 pt-1">
          {(['1D', '1W', '1M', '1Y', 'ALL'] as const).map(tf => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-2.5 py-0.5 rounded-lg transition ${
                timeframe === tf ? 'bg-white text-black font-black' : 'hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Watchlist Section */}
      <div className="my-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-black text-slate-400 px-1">
          <span>WATCHLIST</span>
          <span className="text-emerald-400">US Markets Open</span>
        </div>

        <div className="space-y-1.5">
          {stocks.map(stk => (
            <div
              key={stk.symbol}
              onClick={() => setSelectedStock(stk)}
              className={`p-3 rounded-2xl flex items-center justify-between cursor-pointer border transition ${
                selectedStock.symbol === stk.symbol ? 'bg-slate-900 border-white/20' : 'bg-[#1c1c1e] border-white/5 hover:bg-white/5'
              }`}
            >
              <div>
                <div className="font-black text-xs text-white">{stk.symbol}</div>
                <div className="text-[10px] text-slate-400 truncate max-w-[120px]">{stk.name}</div>
              </div>

              <div className="text-right">
                <div className="font-bold text-xs text-white">${stk.price.toFixed(2)}</div>
                <div
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md mt-0.5 inline-block ${
                    stk.change >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {stk.change >= 0 ? '+' : ''}{stk.changePercent}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TrueArtAvatar Financial Feed */}
      <div className="p-3 bg-gradient-to-r from-red-950/40 to-slate-900 rounded-2xl border border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Newspaper className="w-4 h-4 text-rose-400 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-200 truncate">
            TrueArtAvatar reports record T18 Pro silicon yield rates
          </span>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
      </div>
    </div>
  );
};
