import React, { useState } from 'react';

export const CalculatorApp: React.FC = () => {
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [activeOp, setActiveOp] = useState<string | null>(null);
  const [isScientific, setIsScientific] = useState(false);
  const [historyTape, setHistoryTape] = useState<string[]>([]);

  const handleNumber = (num: string) => {
    if (calcDisplay === '0' || activeOp === '=') {
      setCalcDisplay(num);
      if (activeOp === '=') setActiveOp(null);
    } else {
      setCalcDisplay(prev => prev + num);
    }
  };

  const handleOperator = (op: string) => {
    const current = parseFloat(calcDisplay);
    setPrevValue(current);
    setActiveOp(op);
    setCalcDisplay('0');
  };

  const handleEquals = () => {
    if (prevValue === null || !activeOp) return;
    const current = parseFloat(calcDisplay);
    let result = current;

    switch (activeOp) {
      case '+': result = prevValue + current; break;
      case '-': result = prevValue - current; break;
      case '×': result = prevValue * current; break;
      case '÷': result = current !== 0 ? prevValue / current : 0; break;
      case 'x^y': result = Math.pow(prevValue, current); break;
    }

    const equation = `${prevValue} ${activeOp} ${current} = ${result}`;
    setHistoryTape([equation, ...historyTape.slice(0, 5)]);
    setCalcDisplay(String(Number(result.toFixed(8))));
    setPrevValue(null);
    setActiveOp('=');
  };

  const handleClear = () => {
    setCalcDisplay('0');
    setPrevValue(null);
    setActiveOp(null);
  };

  const handleScientificOp = (fn: string) => {
    const current = parseFloat(calcDisplay);
    let result = current;
    switch (fn) {
      case 'sin': result = Math.sin((current * Math.PI) / 180); break;
      case 'cos': result = Math.cos((current * Math.PI) / 180); break;
      case 'tan': result = Math.tan((current * Math.PI) / 180); break;
      case 'sqrt': result = Math.sqrt(current); break;
      case 'log': result = Math.log10(current); break;
      case 'ln': result = Math.log(current); break;
      case 'pi': result = Math.PI; break;
      case 'e': result = Math.E; break;
      case 'sqr': result = current * current; break;
    }
    setCalcDisplay(String(Number(result.toFixed(6))));
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-4 bg-black select-none text-white overflow-hidden">
      {/* Top Scientific Mode Toggle */}
      <div className="flex items-center justify-between pb-1">
        <button
          onClick={() => setIsScientific(s => !s)}
          className={`px-3 py-1 rounded-full text-[10px] font-bold border transition ${
            isScientific ? 'bg-amber-400 text-black border-amber-400' : 'bg-slate-900 text-slate-300 border-white/15'
          }`}
        >
          {isScientific ? 'Scientific Mode • ON' : 'Switch to Scientific'}
        </button>
        <span className="text-[10px] text-slate-500 font-mono">TrueArtOS 18 Calculator</span>
      </div>

      {/* Calculator Display */}
      <div className="text-right py-2 text-white font-light text-5xl tracking-tight truncate min-h-[60px] flex items-end justify-end">
        {calcDisplay}
      </div>

      {/* Scientific Grid (if enabled) */}
      {isScientific && (
        <div className="grid grid-cols-4 gap-1.5 py-1 text-xs font-semibold text-slate-300">
          {['sin', 'cos', 'tan', 'sqrt', 'log', 'ln', 'pi', 'sqr'].map(fn => (
            <button
              key={fn}
              onClick={() => handleScientificOp(fn)}
              className="py-2 bg-[#2c2c2e] hover:bg-[#3a3a3c] rounded-xl text-amber-300 font-mono text-[11px] font-bold"
            >
              {fn}
            </button>
          ))}
        </div>
      )}

      {/* Standard Arithmetic Keypad */}
      <div className="grid grid-cols-4 gap-2.5 text-xl font-bold py-1">
        <button onClick={handleClear} className="w-16 h-16 rounded-full bg-slate-400 text-black active:bg-slate-300 transition">
          {calcDisplay !== '0' ? 'C' : 'AC'}
        </button>
        <button onClick={() => setCalcDisplay(p => String(parseFloat(p) * -1))} className="w-16 h-16 rounded-full bg-slate-400 text-black active:bg-slate-300 transition">
          ±
        </button>
        <button onClick={() => setCalcDisplay(p => String(parseFloat(p) / 100))} className="w-16 h-16 rounded-full bg-slate-400 text-black active:bg-slate-300 transition">
          %
        </button>
        <button onClick={() => handleOperator('÷')} className={`w-16 h-16 rounded-full transition ${activeOp === '÷' ? 'bg-white text-amber-500' : 'bg-amber-500 text-white'}`}>
          ÷
        </button>

        {['7', '8', '9'].map(d => (
          <button key={d} onClick={() => handleNumber(d)} className="w-16 h-16 rounded-full bg-[#333333] hover:bg-[#3a3a3c] text-white active:bg-slate-600 transition">
            {d}
          </button>
        ))}
        <button onClick={() => handleOperator('×')} className={`w-16 h-16 rounded-full transition ${activeOp === '×' ? 'bg-white text-amber-500' : 'bg-amber-500 text-white'}`}>
          ×
        </button>

        {['4', '5', '6'].map(d => (
          <button key={d} onClick={() => handleNumber(d)} className="w-16 h-16 rounded-full bg-[#333333] hover:bg-[#3a3a3c] text-white active:bg-slate-600 transition">
            {d}
          </button>
        ))}
        <button onClick={() => handleOperator('-')} className={`w-16 h-16 rounded-full transition ${activeOp === '-' ? 'bg-white text-amber-500' : 'bg-amber-500 text-white'}`}>
          -
        </button>

        {['1', '2', '3'].map(d => (
          <button key={d} onClick={() => handleNumber(d)} className="w-16 h-16 rounded-full bg-[#333333] hover:bg-[#3a3a3c] text-white active:bg-slate-600 transition">
            {d}
          </button>
        ))}
        <button onClick={() => handleOperator('+')} className={`w-16 h-16 rounded-full transition ${activeOp === '+' ? 'bg-white text-amber-500' : 'bg-amber-500 text-white'}`}>
          +
        </button>

        <button onClick={() => handleNumber('0')} className="col-span-2 h-16 rounded-full bg-[#333333] hover:bg-[#3a3a3c] text-white text-left pl-6 active:bg-slate-600 transition">
          0
        </button>
        <button onClick={() => handleNumber('.')} className="w-16 h-16 rounded-full bg-[#333333] hover:bg-[#3a3a3c] text-white active:bg-slate-600 transition">
          .
        </button>
        <button onClick={handleEquals} className="w-16 h-16 rounded-full bg-amber-500 text-white active:bg-amber-400 transition">
          =
        </button>
      </div>
    </div>
  );
};
