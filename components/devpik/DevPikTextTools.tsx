import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  GitCompare, 
  Type, 
  Sparkles, 
  Trash2, 
  ArrowUpDown, 
  Copy, 
  Check, 
  Scissors,
  CheckCircle2
} from 'lucide-react';

interface DevPikTextToolsProps {
  onCopy: (text: string, key: string) => void;
  copiedKey: string | null;
}

export const DevPikTextTools: React.FC<DevPikTextToolsProps> = ({ onCopy, copiedKey }) => {
  const [activeSubTab, setActiveSubTab] = useState<'diff' | 'counter' | 'case' | 'lorem' | 'dedup' | 'slug'>('diff');

  // --- 1. Diff Checker ---
  const defaultOriginal = `import { NextRequest, NextResponse } from "next/server";\n\nexport async function GET(req: NextRequest) {\n  const token = req.headers.get("authorization");\n  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });\n  return NextResponse.json({ success: true, user: "guest" });\n}`;
  const defaultModified = `import { NextRequest, NextResponse } from "next/server";\n\nexport async function GET(req: NextRequest) {\n  const authHeader = req.headers.get("authorization");\n  if (!authHeader?.startsWith("Bearer ")) {\n    return NextResponse.json({ error: "Invalid token" }, { status: 401 });\n  }\n  return NextResponse.json({ success: true, user: "authenticated", timestamp: Date.now() });\n}`;

  const [origText, setOrigText] = useState(defaultOriginal);
  const [modText, setModText] = useState(defaultModified);

  const diffLines = useMemo(() => {
    const oLines = origText.split('\n');
    const mLines = modText.split('\n');
    const maxLen = Math.max(oLines.length, mLines.length);
    const rows = [];
    for (let i = 0; i < maxLen; i++) {
      const o = oLines[i] ?? '';
      const m = mLines[i] ?? '';
      const isDiff = o !== m;
      rows.push({ line: i + 1, orig: o, mod: m, isDiff });
    }
    return rows;
  }, [origText, modText]);

  // --- 2. Word & Reading Counter ---
  const [counterText, setCounterText] = useState(
    'TrueArtAvatar DevKit delivers over 55 client-side developer utilities designed for speed, privacy, and frictionless developer ergonomics. All calculations and text processing occur directly in your browser.'
  );

  const counterMetrics = useMemo(() => {
    const charsWithSpaces = counterText.length;
    const charsNoSpaces = counterText.replace(/\s+/g, '').length;
    const words = counterText.trim() ? counterText.trim().split(/\s+/).length : 0;
    const lines = counterText ? counterText.split('\n').length : 0;
    const readingTimeMin = (words / 220).toFixed(1);
    const speakingTimeMin = (words / 130).toFixed(1);

    return { charsWithSpaces, charsNoSpaces, words, lines, readingTimeMin, speakingTimeMin };
  }, [counterText]);

  // --- 3. Case Converter ---
  const [caseInput, setCaseInput] = useState('welcome to trueartavatar devkit platform');

  const cases = useMemo(() => {
    const words = caseInput.trim().split(/[\s_\-]+/).filter(Boolean);
    const lowerWords = words.map(w => w.toLowerCase());

    const camel = lowerWords.map((w, idx) => idx === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)).join('');
    const pascal = lowerWords.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
    const snake = lowerWords.join('_');
    const constant = lowerWords.join('_').toUpperCase();
    const kebab = lowerWords.join('-');
    const title = lowerWords.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const dot = lowerWords.join('.');

    return { camel, pascal, snake, constant, kebab, title, dot };
  }, [caseInput]);

  // --- 4. Lorem & Mock Data Generator ---
  const [loremType, setLoremType] = useState<'paragraphs' | 'mockJson'>('paragraphs');
  const [loremCount, setLoremCount] = useState(3);
  const [generatedLorem, setGeneratedLorem] = useState('');

  const generateLorem = () => {
    if (loremType === 'paragraphs') {
      const p = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.";
      setGeneratedLorem(Array(loremCount).fill(p).join('\n\n'));
    } else {
      const users = Array.from({ length: loremCount }, (_, i) => ({
        id: `usr_${1000 + i}`,
        username: `dev_user_${i + 1}`,
        email: `engineer${i + 1}@trueartavatar.studio`,
        role: i === 0 ? 'admin' : 'contributor',
        active: true,
        createdAt: new Date(Date.now() - i * 86400000).toISOString(),
      }));
      setGeneratedLorem(JSON.stringify(users, null, 2));
    }
  };

  // --- 5. Duplicate Line Remover ---
  const [listInput, setListInput] = useState("mango\norange\nbanana\nmango\npear\norange\ngrape");
  const [dedupOutput, setDedupOutput] = useState('');

  const handleDedupAndSort = (sortOrder: 'asc' | 'desc' | 'none') => {
    const rawLines = listInput.split('\n').map(l => l.trim()).filter(Boolean);
    const unique = Array.from(new Set(rawLines));
    if (sortOrder === 'asc') unique.sort();
    if (sortOrder === 'desc') unique.sort().reverse();
    setDedupOutput(unique.join('\n'));
  };

  // --- 6. Slugifier ---
  const [slugInput, setSlugInput] = useState('How TrueArtAvatar DevKit & Tailwind v4 Power Modern Developer Tools!');
  const generatedSlug = useMemo(() => {
    return slugInput
      .toLowerCase()
      .trim()
      .replace(/[\s\W-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }, [slugInput]);

  return (
    <div className="space-y-6">
      {/* Subtabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#30363d] pb-3 font-mono text-xs">
        {[
          { id: 'diff', label: 'Diff Checker', icon: <GitCompare className="w-4 h-4 text-emerald-400" /> },
          { id: 'counter', label: 'Word & Reading Counter', icon: <FileText className="w-4 h-4 text-cyan-400" /> },
          { id: 'case', label: 'Case Converter', icon: <Type className="w-4 h-4 text-purple-400" /> },
          { id: 'lorem', label: 'Lorem & Mock Data', icon: <Sparkles className="w-4 h-4 text-amber-400" /> },
          { id: 'dedup', label: 'Deduplicate & Sort', icon: <ArrowUpDown className="w-4 h-4 text-rose-400" /> },
          { id: 'slug', label: 'URL Slugifier', icon: <Scissors className="w-4 h-4 text-blue-400" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
              activeSubTab === tab.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-[#161b22] text-gray-400 hover:text-white'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. Diff Checker */}
      {activeSubTab === 'diff' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-emerald-400" />
              Side-by-Side Code & Text Diff Inspector
            </h3>
            <p className="text-xs text-gray-400">Identify line modifications and additions across two revisions</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-gray-400 font-mono block mb-1">Original Text</span>
              <textarea
                value={origText}
                onChange={(e) => setOrigText(e.target.value)}
                rows={8}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-300 font-mono focus:outline-none"
              />
            </div>
            <div>
              <span className="text-xs text-emerald-400 font-mono block mb-1">Modified Text</span>
              <textarea
                value={modText}
                onChange={(e) => setModText(e.target.value)}
                rows={8}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-emerald-300 font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Visual Diff Table */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden font-mono text-xs">
            <div className="grid grid-cols-12 bg-[#21262d] px-3 py-2 text-[11px] text-gray-400 font-bold border-b border-[#30363d]">
              <div className="col-span-1">#</div>
              <div className="col-span-5">Original</div>
              <div className="col-span-6">Modified</div>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#21262d]">
              {diffLines.map((row) => (
                <div
                  key={row.line}
                  className={`grid grid-cols-12 px-3 py-1.5 ${
                    row.isDiff ? 'bg-amber-950/20' : ''
                  }`}
                >
                  <div className="col-span-1 text-gray-600">{row.line}</div>
                  <div className={`col-span-5 truncate pr-2 ${row.isDiff ? 'text-rose-400 line-through' : 'text-gray-400'}`}>
                    {row.orig}
                  </div>
                  <div className={`col-span-6 truncate ${row.isDiff ? 'text-emerald-400 font-semibold' : 'text-gray-300'}`}>
                    {row.mod}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Word Counter */}
      {activeSubTab === 'counter' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              Word, Character & Reading Metrics
            </h3>
            <p className="text-xs text-gray-400">Analyze reading times, line breaks, and lexical volume</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-[#161b22] border border-[#30363d] text-center font-mono">
              <span className="text-[10px] text-gray-400 uppercase">Words</span>
              <span className="text-xl font-bold text-cyan-400 block">{counterMetrics.words}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#161b22] border border-[#30363d] text-center font-mono">
              <span className="text-[10px] text-gray-400 uppercase">Characters</span>
              <span className="text-xl font-bold text-emerald-400 block">{counterMetrics.charsWithSpaces}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#161b22] border border-[#30363d] text-center font-mono">
              <span className="text-[10px] text-gray-400 uppercase">Reading Time</span>
              <span className="text-xl font-bold text-purple-400 block">{counterMetrics.readingTimeMin} m</span>
            </div>
            <div className="p-3 rounded-xl bg-[#161b22] border border-[#30363d] text-center font-mono">
              <span className="text-[10px] text-gray-400 uppercase">Speaking Time</span>
              <span className="text-xl font-bold text-amber-400 block">{counterMetrics.speakingTimeMin} m</span>
            </div>
          </div>

          <textarea
            value={counterText}
            onChange={(e) => setCounterText(e.target.value)}
            rows={8}
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3.5 text-xs text-gray-200 font-mono focus:border-cyan-500 focus:outline-none"
          />
        </div>
      )}

      {/* 3. Case Converter */}
      {activeSubTab === 'case' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <Type className="w-4 h-4 text-purple-400" />
              Naming & Case Converter
            </h3>
            <p className="text-xs text-gray-400">Convert strings between variables, constants, and URLs</p>
          </div>

          <input
            type="text"
            value={caseInput}
            onChange={(e) => setCaseInput(e.target.value)}
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-purple-300 font-mono focus:border-purple-500 focus:outline-none"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
            {[
              { label: 'camelCase', val: cases.camel },
              { label: 'PascalCase', val: cases.pascal },
              { label: 'snake_case', val: cases.snake },
              { label: 'CONSTANT_CASE', val: cases.constant },
              { label: 'kebab-case', val: cases.kebab },
              { label: 'Title Case', val: cases.title },
              { label: 'dot.case', val: cases.dot },
            ].map((c, idx) => (
              <div key={idx} className="bg-[#161b22] border border-[#30363d] p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase block">{c.label}</span>
                  <span className="text-gray-200">{c.val}</span>
                </div>
                <button
                  onClick={() => onCopy(c.val, `case_${idx}`)}
                  className="p-1.5 rounded bg-[#21262d] text-gray-300 hover:text-white"
                >
                  {copiedKey === `case_${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Lorem Ipsum & Mock Data */}
      {activeSubTab === 'lorem' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Lorem Ipsum & Mock Developer Data Generator
              </h3>
              <p className="text-xs text-gray-400">Generate dummy copy or realistic mock JSON records</p>
            </div>
            <button
              onClick={generateLorem}
              className="px-4 py-1.5 rounded-xl bg-amber-500 text-black font-semibold text-xs font-mono hover:bg-amber-400 transition"
            >
              Generate
            </button>
          </div>

          <div className="flex items-center gap-4 bg-[#161b22] border border-[#30363d] p-3 rounded-xl font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="text-gray-400">Format:</span>
              <select
                value={loremType}
                onChange={(e) => setLoremType(e.target.value as any)}
                className="bg-[#0d1117] border border-[#30363d] rounded p-1 text-white"
              >
                <option value="paragraphs">Paragraphs</option>
                <option value="mockJson">Mock JSON Users</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400">Quantity:</span>
              <input
                type="number"
                min={1}
                max={10}
                value={loremCount}
                onChange={(e) => setLoremCount(Number(e.target.value))}
                className="w-16 bg-[#0d1117] border border-[#30363d] rounded p-1 text-white"
              />
            </div>
          </div>

          <textarea
            readOnly
            value={generatedLorem || 'Click Generate to produce placeholder data...'}
            rows={10}
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3.5 text-xs text-gray-300 font-mono focus:outline-none"
          />
        </div>
      )}

      {/* 5. Deduplicate & Sort */}
      {activeSubTab === 'dedup' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-rose-400" />
                Duplicate Line Remover & List Sorter
              </h3>
              <p className="text-xs text-gray-400">Strip repeated lines, clean whitespace, and sort arrays</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDedupAndSort('asc')}
                className="px-3 py-1 bg-[#21262d] text-gray-200 text-xs font-mono rounded hover:text-white"
              >
                Sort A-Z
              </button>
              <button
                onClick={() => handleDedupAndSort('none')}
                className="px-3 py-1 bg-rose-500/20 text-rose-300 text-xs font-mono rounded border border-rose-500/40 hover:bg-rose-500/30"
              >
                Deduplicate Only
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-gray-400 font-mono block mb-1">Raw Input List</span>
              <textarea
                value={listInput}
                onChange={(e) => setListInput(e.target.value)}
                rows={10}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-300 font-mono focus:outline-none"
              />
            </div>
            <div>
              <span className="text-xs text-emerald-400 font-mono block mb-1">Cleaned Output</span>
              <textarea
                readOnly
                value={dedupOutput || 'Cleaned and sorted items will appear here...'}
                rows={10}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-emerald-300 font-mono focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* 6. Slugifier */}
      {activeSubTab === 'slug' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <Scissors className="w-4 h-4 text-blue-400" />
              SEO URL Slugifier
            </h3>
            <p className="text-xs text-gray-400">Generate clean, URL-safe permalinks from any article or tool title</p>
          </div>

          <input
            type="text"
            value={slugInput}
            onChange={(e) => setSlugInput(e.target.value)}
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-200 font-mono focus:border-blue-500 focus:outline-none"
          />

          <div className="p-4 rounded-xl bg-[#161b22] border border-[#30363d] flex items-center justify-between font-mono text-xs">
            <div>
              <span className="text-[10px] text-gray-500 block uppercase">Clean Slug Permalink</span>
              <span className="text-blue-400 font-bold">{generatedSlug}</span>
            </div>
            <button
              onClick={() => onCopy(generatedSlug, 'slug_out')}
              className="px-3 py-1.5 rounded-lg bg-[#21262d] text-gray-200 hover:text-white flex items-center gap-1.5"
            >
              {copiedKey === 'slug_out' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              Copy
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
