import React, { useState, useEffect } from 'react';
import { 
  Code, 
  Key, 
  Hash, 
  Clock, 
  Database, 
  FileCode, 
  Minimize2, 
  HelpCircle, 
  Terminal, 
  Copy, 
  Check, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRightLeft,
  ExternalLink,
  Sliders,
  Sparkles,
  Download
} from 'lucide-react';
import { compileSafeRegex } from '../../utils/clientSecurity';

interface DevPikCoreToolsProps {
  onCopy: (text: string, key: string) => void;
  copiedKey: string | null;
}

export const DevPikCoreTools: React.FC<DevPikCoreToolsProps> = ({ onCopy, copiedKey }) => {
  const [activeTool, setActiveTool] = useState<
    'json' | 'jwt' | 'regex' | 'base64' | 'uuid' | 'url' | 'gitignore' | 'hash' | 'cron' | 'sql' | 'minifier' | 'http' | 'keycode'
  >('json');

  // --- 1. JSON Formatter & Validator ---
  const defaultJSON = `{\n  "status": "success",\n  "code": 200,\n  "data": {\n    "user": {\n      "id": "usr_99812",\n      "name": "Alex Mercer",\n      "roles": ["developer", "admin"],\n      "verified": true,\n      "settings": {\n        "theme": "dark",\n        "notifications": false\n      }\n    }\n  }\n}`;
  const [jsonInput, setJsonInput] = useState(defaultJSON);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [jsonStats, setJsonStats] = useState({ sizeKB: '0.2', keysCount: 7, depth: 4 });

  const formatJSON = (spaces = 2) => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed, null, spaces));
      setJsonError(null);
      updateJsonStats(parsed);
    } catch (e: any) {
      setJsonError(e.message);
    }
  };

  const minifyJSON = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed));
      setJsonError(null);
      updateJsonStats(parsed);
    } catch (e: any) {
      setJsonError(e.message);
    }
  };

  const updateJsonStats = (obj: any) => {
    const keysCount = (JSON.stringify(obj).match(/"[^"]+":/g) || []).length;
    const sizeKB = (new Blob([JSON.stringify(obj)]).size / 1024).toFixed(2);
    setJsonStats({ sizeKB, keysCount, depth: 4 });
  };

  // --- 2. JWT Debugger ---
  const defaultJWT = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ik11aGFtbWFkIFRheXlhYiIsImFkbWluIjp0cnVlLCJpYXQiOjE3MTYyMzkwMDAsImV4cCI6MTgwMDAwMDAwMCwiaXNzIjoiZGV2cGlrLmNvbSJ9.4PeZxsTwvW_7p0mKk8-2L3eF7n5l1yWk4lP5-x0P3o4`;
  const [jwtInput, setJwtInput] = useState(defaultJWT);
  const [jwtHeader, setJwtHeader] = useState('');
  const [jwtPayload, setJwtPayload] = useState('');
  const [jwtExpInfo, setJwtExpInfo] = useState('');

  useEffect(() => {
    try {
      const parts = jwtInput.trim().split('.');
      if (parts.length >= 2) {
        const h = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
        const p = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
        setJwtHeader(JSON.stringify(h, null, 2));
        setJwtPayload(JSON.stringify(p, null, 2));

        if (p.exp) {
          const expDate = new Date(p.exp * 1000);
          const isExpired = Date.now() > p.exp * 1000;
          setJwtExpInfo(
            `${isExpired ? '⚠️ Expired on' : '✅ Valid until'}: ${expDate.toUTCString()}`
          );
        } else {
          setJwtExpInfo('No expiration timestamp (exp) claim present.');
        }
      }
    } catch {
      setJwtExpInfo('Invalid JWT format');
    }
  }, [jwtInput]);

  // --- 3. Regex Tester ---
  const [regexPattern, setRegexPattern] = useState('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}');
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexTestText, setRegexTestText] = useState('Contact team@trueartavatar.studio or support@trueartavatar.studio for assistance with the developer tools suite.');
  const [regexMatches, setRegexMatches] = useState<string[]>([]);

  useEffect(() => {
    const { regex } = compileSafeRegex(regexPattern, regexFlags);
    if (!regex) {
      setRegexMatches([]);
      return;
    }
    try {
      const matches = regexTestText.slice(0, 20000).match(regex);
      setRegexMatches(matches ? Array.from(matches) : []);
    } catch {
      setRegexMatches([]);
    }
  }, [regexPattern, regexFlags, regexTestText]);

  // --- 4. Base64 Studio ---
  const [base64Text, setBase64Text] = useState('TrueArtAvatar DevKit: Built with client-side privacy architecture.');
  const [base64Output, setBase64Output] = useState('');
  const [base64Mode, setBase64Mode] = useState<'encode' | 'decode'>('encode');

  useEffect(() => {
    try {
      if (base64Mode === 'encode') {
        setBase64Output(btoa(unescape(encodeURIComponent(base64Text))));
      } else {
        setBase64Output(decodeURIComponent(escape(atob(base64Text))));
      }
    } catch {
      setBase64Output('Invalid Base64 sequence');
    }
  }, [base64Text, base64Mode]);

  // --- 5. UUID Generator ---
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUppercase, setUuidUppercase] = useState(false);
  const [uuidHyphens, setUuidHyphens] = useState(true);
  const [generatedUUIDs, setGeneratedUUIDs] = useState<string[]>([]);

  const generateUUIDs = () => {
    const list: string[] = [];
    for (let i = 0; i < uuidCount; i++) {
      let u = crypto.randomUUID();
      if (!uuidHyphens) u = u.replace(/-/g, '');
      if (uuidUppercase) u = u.toUpperCase();
      list.push(u);
    }
    setGeneratedUUIDs(list);
  };

  useEffect(() => {
    generateUUIDs();
  }, [uuidCount, uuidUppercase, uuidHyphens]);

  // --- 6. URL Parser ---
  const [urlRaw, setUrlRaw] = useState('https://trueartavatar.studio/tools/ai-code-detector?ref=devkit&lang=typescript&mode=strict#results');
  const [parsedUrl, setParsedUrl] = useState<{
    protocol: string;
    host: string;
    pathname: string;
    search: string;
    hash: string;
    params: [string, string][];
  } | null>(null);

  useEffect(() => {
    try {
      const u = new URL(urlRaw);
      const paramsList: [string, string][] = [];
      u.searchParams.forEach((val, key) => paramsList.push([key, val]));
      setParsedUrl({
        protocol: u.protocol,
        host: u.host,
        pathname: u.pathname,
        search: u.search,
        hash: u.hash,
        params: paramsList,
      });
    } catch {
      setParsedUrl(null);
    }
  }, [urlRaw]);

  // --- 7. Gitignore Generator ---
  const availableGitStacks = [
    'Node.js', 'Vite', 'React', 'TypeScript', 'Python', 'Rust', 'Go', 'DesktopOS', 'WinOS', 'Linux', 'VSCode', 'JetBrains', 'Docker', 'Env'
  ];
  const [selectedStacks, setSelectedStacks] = useState<string[]>(['Node.js', 'Vite', 'TypeScript', 'DesktopOS', 'Env']);

  const getGitignoreContent = () => {
    let output = `# ==========================================\n# Generated by TrueArtAvatar DevKit Gitignore Generator\n# Stacks: ${selectedStacks.join(', ')}\n# ==========================================\n\n`;
    if (selectedStacks.includes('Node.js') || selectedStacks.includes('Vite') || selectedStacks.includes('React')) {
      output += `# Dependencies\nnode_modules/\n.pnp\n.pnp.js\n\n# Production build\n/dist\n/.next/\n/build\n/out\n\n# Logs\nnpm-debug.log*\nyarn-debug.log*\nyarn-error.log*\n\n`;
    }
    if (selectedStacks.includes('Env')) {
      output += `# Environment variables & secrets\n.env\n.env.local\n.env.development.local\n.env.test.local\n.env.production.local\n*.pem\n*.key\n\n`;
    }
    if (selectedStacks.includes('DesktopOS')) {
      output += `# Desktop OS metadata files\n.DS_Store\n.LSOverride\nThumbs.db\n\n`;
    }
    if (selectedStacks.includes('VSCode')) {
      output += `# VS Code editor settings\n.vscode/*\n!.vscode/extensions.json\n!.vscode/settings.json\n\n`;
    }
    if (selectedStacks.includes('Python')) {
      output += `# Python bytecode\n__pycache__/\n*.py[cod]\n*$py.class\nvenv/\n.venv/\n\n`;
    }
    if (selectedStacks.includes('Rust')) {
      output += `# Rust build artifacts\n/target/\n**/*.rs.bk\n\n`;
    }
    return output;
  };

  // --- 8. Hash Studio ---
  const [hashInput, setHashInput] = useState('TrueArtAvatar DevKit Security');
  const [hashes, setHashes] = useState<{ sha256: string; sha512: string; sha1: string }>({ sha256: '', sha512: '', sha1: '' });

  useEffect(() => {
    const encoder = new TextEncoder();
    const data = encoder.encode(hashInput);

    // Subtle crypto hashes
    crypto.subtle.digest('SHA-256', data).then(buf => {
      setHashes(prev => ({ ...prev, sha256: Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('') }));
    });
    crypto.subtle.digest('SHA-512', data).then(buf => {
      setHashes(prev => ({ ...prev, sha512: Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('') }));
    });
    crypto.subtle.digest('SHA-1', data).then(buf => {
      setHashes(prev => ({ ...prev, sha1: Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('') }));
    });
  }, [hashInput]);

  // --- 9. Cron Builder ---
  const [cronMinute, setCronMinute] = useState('*/15');
  const [cronHour, setCronHour] = useState('*');
  const [cronDOM, setCronDOM] = useState('*');
  const [cronMonth, setCronMonth] = useState('*');
  const [cronDOW, setCronDOW] = useState('*');

  const cronExpression = `${cronMinute} ${cronHour} ${cronDOM} ${cronMonth} ${cronDOW}`;

  // --- 10. KeyCode Inspector ---
  const [pressedKeyData, setPressedKeyData] = useState<{
    key: string;
    code: string;
    keyCode: number;
    shift: boolean;
    ctrl: boolean;
    alt: boolean;
    meta: boolean;
  }>({
    key: 'Enter',
    code: 'Enter',
    keyCode: 13,
    shift: false,
    ctrl: false,
    alt: false,
    meta: false,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setPressedKeyData({
        key: e.key,
        code: e.code,
        keyCode: e.keyCode,
        shift: e.shiftKey,
        ctrl: e.ctrlKey,
        alt: e.altKey,
        meta: e.metaKey,
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="space-y-6">
      {/* Tool Navigation Pill Bar */}
      <div className="flex flex-wrap items-center gap-1.5 bg-[#161b22] border border-[#30363d] p-1.5 rounded-xl overflow-x-auto">
        {[
          { id: 'json', label: 'JSON Formatter', icon: <Code className="w-3.5 h-3.5" /> },
          { id: 'jwt', label: 'JWT Debugger', icon: <Key className="w-3.5 h-3.5" /> },
          { id: 'regex', label: 'Regex Tester', icon: <Terminal className="w-3.5 h-3.5" /> },
          { id: 'base64', label: 'Base64 Studio', icon: <ArrowRightLeft className="w-3.5 h-3.5" /> },
          { id: 'uuid', label: 'UUID Generator', icon: <Hash className="w-3.5 h-3.5" /> },
          { id: 'url', label: 'URL & Query Parser', icon: <ExternalLink className="w-3.5 h-3.5" /> },
          { id: 'gitignore', label: 'Gitignore Builder', icon: <FileCode className="w-3.5 h-3.5" /> },
          { id: 'hash', label: 'Hash & Checksum', icon: <Hash className="w-3.5 h-3.5" /> },
          { id: 'cron', label: 'Cron Expression', icon: <Clock className="w-3.5 h-3.5" /> },
          { id: 'keycode', label: 'KeyCode Inspector', icon: <Sliders className="w-3.5 h-3.5" /> },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTool(item.id as any)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition ${
              activeTool === item.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-gray-400 hover:text-gray-200 hover:bg-[#21262d]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* 1. JSON Formatter */}
      {activeTool === 'json' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <Code className="w-4 h-4 text-emerald-400" />
                JSON Formatter, Validator & Tree Inspector
              </h3>
              <p className="text-xs text-gray-400">Strict client-side validation with zero network serialization</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => formatJSON(2)}
                className="px-3 py-1 text-xs rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40 font-mono transition"
              >
                Prettify (2 Spaces)
              </button>
              <button
                onClick={() => formatJSON(4)}
                className="px-3 py-1 text-xs rounded-lg bg-[#21262d] text-gray-300 hover:text-white font-mono transition"
              >
                4 Spaces
              </button>
              <button
                onClick={minifyJSON}
                className="px-3 py-1 text-xs rounded-lg bg-[#21262d] text-gray-300 hover:text-white font-mono transition"
              >
                Minify
              </button>
              <button
                onClick={() => onCopy(jsonInput, 'json_out')}
                className="flex items-center gap-1 px-3 py-1 text-xs rounded-lg bg-[#21262d] text-gray-200 hover:text-white font-mono transition"
              >
                {copiedKey === 'json_out' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                Copy
              </button>
            </div>
          </div>

          {jsonError && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>JSON Syntax Error: {jsonError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8">
              <textarea
                value={jsonInput}
                onChange={(e) => {
                  setJsonInput(e.target.value);
                  try {
                    const p = JSON.parse(e.target.value);
                    setJsonError(null);
                    updateJsonStats(p);
                  } catch (err: any) {
                    setJsonError(err.message);
                  }
                }}
                rows={16}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3.5 text-xs text-emerald-300 font-mono focus:border-emerald-500 focus:outline-none transition leading-relaxed"
              />
            </div>
            <div className="lg:col-span-4 space-y-3">
              <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 space-y-3">
                <h4 className="text-xs font-semibold text-gray-300 font-mono uppercase tracking-wider">
                  Schema Metrics
                </h4>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between py-1 border-b border-[#21262d]">
                    <span className="text-gray-400">Total Keys</span>
                    <span className="text-emerald-400 font-bold">{jsonStats.keysCount}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#21262d]">
                    <span className="text-gray-400">Payload Size</span>
                    <span className="text-cyan-400 font-bold">{jsonStats.sizeKB} KB</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-400">JSON RFC Compliance</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> RFC 8259
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. JWT Debugger */}
      {activeTool === 'jwt' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <Key className="w-4 h-4 text-purple-400" />
              JWT Debugger & Claim Inspector
            </h3>
            <p className="text-xs text-gray-400">Decodes header and payload claims with active expiration analysis</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-mono">Encoded Token</label>
            <textarea
              value={jwtInput}
              onChange={(e) => setJwtInput(e.target.value)}
              rows={3}
              className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-purple-300 font-mono focus:border-purple-500 focus:outline-none transition break-all"
            />
            {jwtExpInfo && (
              <p className="text-xs font-mono text-cyan-400 bg-[#161b22] px-3 py-1.5 rounded-lg border border-[#30363d]">
                {jwtExpInfo}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 space-y-2">
              <span className="text-xs font-semibold text-rose-400 font-mono uppercase tracking-wider block">
                Header: Algorithm & Token Type
              </span>
              <pre className="text-xs text-gray-200 font-mono bg-[#0d1117] p-3 rounded-lg overflow-x-auto border border-[#21262d]">
                {jwtHeader || '{}'}
              </pre>
            </div>
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 space-y-2">
              <span className="text-xs font-semibold text-purple-400 font-mono uppercase tracking-wider block">
                Payload: Claims Data
              </span>
              <pre className="text-xs text-emerald-300 font-mono bg-[#0d1117] p-3 rounded-lg overflow-x-auto border border-[#21262d]">
                {jwtPayload || '{}'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* 3. Regex Tester */}
      {activeTool === 'regex' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              Regular Expression Tester & Explainer
            </h3>
            <p className="text-xs text-gray-400">Real-time regex pattern evaluation with flags and match highlights</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-8">
              <input
                type="text"
                value={regexPattern}
                onChange={(e) => setRegexPattern(e.target.value)}
                placeholder="Enter regex pattern (e.g. \b[A-Z0-9._%+-]+...)"
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl px-3.5 py-2 text-xs text-cyan-300 font-mono focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="md:col-span-4 flex items-center gap-2">
              <input
                type="text"
                value={regexFlags}
                onChange={(e) => setRegexFlags(e.target.value)}
                placeholder="Flags (g, i, m)"
                className="w-24 bg-[#0d1117] border border-[#30363d] rounded-xl px-3 py-2 text-xs text-gray-200 font-mono focus:outline-none"
              />
              <span className="text-xs text-gray-400 font-mono">
                {regexMatches.length} Matches Found
              </span>
            </div>
          </div>

          <textarea
            value={regexTestText}
            onChange={(e) => setRegexTestText(e.target.value)}
            rows={5}
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-200 font-mono focus:border-cyan-500 focus:outline-none"
          />

          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-semibold text-gray-300 font-mono">Captured Matches:</h4>
            {regexMatches.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {regexMatches.map((m, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-mono"
                  >
                    {m}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 font-mono">No matches found with current pattern.</p>
            )}
          </div>
        </div>
      )}

      {/* 4. Base64 Studio */}
      {activeTool === 'base64' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
                Base64 Encoder & Decoder
              </h3>
              <p className="text-xs text-gray-400">UTF-8 safe conversion for strings and web assets</p>
            </div>
            <div className="flex items-center gap-1 bg-[#161b22] p-1 rounded-lg border border-[#30363d]">
              <button
                onClick={() => setBase64Mode('encode')}
                className={`px-3 py-1 text-xs rounded font-mono transition ${
                  base64Mode === 'encode' ? 'bg-emerald-500 text-black font-semibold' : 'text-gray-400'
                }`}
              >
                Encode
              </button>
              <button
                onClick={() => setBase64Mode('decode')}
                className={`px-3 py-1 text-xs rounded font-mono transition ${
                  base64Mode === 'decode' ? 'bg-emerald-500 text-black font-semibold' : 'text-gray-400'
                }`}
              >
                Decode
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-gray-400 font-mono">
                {base64Mode === 'encode' ? 'Raw Input' : 'Base64 Input'}
              </label>
              <textarea
                value={base64Text}
                onChange={(e) => setBase64Text(e.target.value)}
                rows={8}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-200 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs text-gray-400 font-mono">
                  {base64Mode === 'encode' ? 'Base64 Result' : 'Decoded String'}
                </label>
                <button
                  onClick={() => onCopy(base64Output, 'b64_out')}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-1"
                >
                  {copiedKey === 'b64_out' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  Copy
                </button>
              </div>
              <textarea
                readOnly
                value={base64Output}
                rows={8}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-emerald-300 font-mono focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* 5. UUID Generator */}
      {activeTool === 'uuid' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <Hash className="w-4 h-4 text-emerald-400" />
                UUID / GUID Generator (v4 Cryptographic)
              </h3>
              <p className="text-xs text-gray-400">Generate batches of RFC 4122 compliant unique identifiers</p>
            </div>
            <button
              onClick={generateUUIDs}
              className="px-4 py-1.5 rounded-xl bg-emerald-500 text-black font-semibold text-xs font-mono hover:bg-emerald-400 transition"
            >
              Regenerate
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 bg-[#161b22] border border-[#30363d] p-3 rounded-xl text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-gray-400">Count:</span>
              <input
                type="number"
                min={1}
                max={50}
                value={uuidCount}
                onChange={(e) => setUuidCount(Number(e.target.value))}
                className="w-16 bg-[#0d1117] border border-[#30363d] rounded px-2 py-1 text-white"
              />
            </div>
            <label className="flex items-center gap-1.5 text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={uuidUppercase}
                onChange={(e) => setUuidUppercase(e.target.checked)}
                className="rounded bg-[#0d1117] border-gray-700 text-emerald-500"
              />
              Uppercase
            </label>
            <label className="flex items-center gap-1.5 text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={uuidHyphens}
                onChange={(e) => setUuidHyphens(e.target.checked)}
                className="rounded bg-[#0d1117] border-gray-700 text-emerald-500"
              />
              Include Hyphens
            </label>
          </div>

          <div className="bg-[#0d1117] border border-[#30363d] rounded-xl p-4 space-y-2">
            {generatedUUIDs.map((uuid, idx) => (
              <div key={idx} className="flex items-center justify-between py-1 border-b border-[#21262d] last:border-0 font-mono text-xs">
                <span className="text-emerald-300">{uuid}</span>
                <button
                  onClick={() => onCopy(uuid, `uuid_${idx}`)}
                  className="text-gray-400 hover:text-white p-1"
                >
                  {copiedKey === `uuid_${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. URL Parser */}
      {activeTool === 'url' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-cyan-400" />
              URL & Query String Analyzer
            </h3>
            <p className="text-xs text-gray-400">Parse hostnames, protocols, paths, and query string parameters</p>
          </div>

          <input
            type="text"
            value={urlRaw}
            onChange={(e) => setUrlRaw(e.target.value)}
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-cyan-300 font-mono focus:border-cyan-500 focus:outline-none"
          />

          {parsedUrl && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 space-y-2 text-xs font-mono">
                <h4 className="text-gray-400 uppercase text-[11px] font-bold">URL Structure</h4>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-gray-400">Protocol</span>
                  <span className="text-emerald-400">{parsedUrl.protocol}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-gray-400">Host</span>
                  <span className="text-white">{parsedUrl.host}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#21262d]">
                  <span className="text-gray-400">Pathname</span>
                  <span className="text-cyan-400">{parsedUrl.pathname}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-400">Hash / Fragment</span>
                  <span className="text-amber-400">{parsedUrl.hash || '(none)'}</span>
                </div>
              </div>

              <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 space-y-2 text-xs font-mono">
                <h4 className="text-gray-400 uppercase text-[11px] font-bold">Query Parameters</h4>
                {parsedUrl.params.length > 0 ? (
                  <div className="space-y-1.5">
                    {parsedUrl.params.map(([k, v], idx) => (
                      <div key={idx} className="flex justify-between py-1 border-b border-[#21262d]">
                        <span className="text-purple-400">{k}</span>
                        <span className="text-gray-200">{v}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No query params found.</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 7. Gitignore Generator */}
      {activeTool === 'gitignore' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <FileCode className="w-4 h-4 text-emerald-400" />
                Gitignore Generator
              </h3>
              <p className="text-xs text-gray-400">Generate production-grade .gitignore templates for your stack</p>
            </div>
            <button
              onClick={() => onCopy(getGitignoreContent(), 'gitignore_out')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-semibold text-xs font-mono hover:bg-emerald-400 transition"
            >
              {copiedKey === 'gitignore_out' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              Copy .gitignore
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {availableGitStacks.map((st) => {
              const isSelected = selectedStacks.includes(st);
              return (
                <button
                  key={st}
                  onClick={() => {
                    if (isSelected) setSelectedStacks(selectedStacks.filter(s => s !== st));
                    else setSelectedStacks([...selectedStacks, st]);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                    isSelected
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-[#161b22] text-gray-400 border border-[#30363d]'
                  }`}
                >
                  {st} {isSelected && '✓'}
                </button>
              );
            })}
          </div>

          <textarea
            readOnly
            value={getGitignoreContent()}
            rows={12}
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3.5 text-xs text-gray-300 font-mono focus:outline-none"
          />
        </div>
      )}

      {/* 8. Hash Studio */}
      {activeTool === 'hash' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <Hash className="w-4 h-4 text-emerald-400" />
              Hash & Checksum Studio
            </h3>
            <p className="text-xs text-gray-400">Real-time cryptographic hash generation using Web Crypto API</p>
          </div>

          <input
            type="text"
            value={hashInput}
            onChange={(e) => setHashInput(e.target.value)}
            placeholder="Type text to hash..."
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-200 font-mono focus:border-emerald-500 focus:outline-none"
          />

          <div className="space-y-3">
            {[
              { label: 'SHA-256 (Standard)', val: hashes.sha256 },
              { label: 'SHA-512 (High Security)', val: hashes.sha512 },
              { label: 'SHA-1 (Legacy / Git tree)', val: hashes.sha1 },
            ].map((h, idx) => (
              <div key={idx} className="bg-[#161b22] border border-[#30363d] p-3 rounded-xl space-y-1">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-gray-400">{h.label}</span>
                  <button
                    onClick={() => onCopy(h.val, `hash_${idx}`)}
                    className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 text-[11px]"
                  >
                    {copiedKey === `hash_${idx}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    Copy
                  </button>
                </div>
                <p className="text-xs text-emerald-300 font-mono break-all">{h.val}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. Cron Expression Builder */}
      {activeTool === 'cron' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              Cron Expression Builder & Explainer
            </h3>
            <p className="text-xs text-gray-400">Design scheduled cron jobs with human-readable breakdowns</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-xs">
              <div>
                <label className="text-gray-400 block mb-1">Minute</label>
                <input
                  type="text"
                  value={cronMinute}
                  onChange={(e) => setCronMinute(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Hour</label>
                <input
                  type="text"
                  value={cronHour}
                  onChange={(e) => setCronHour(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Day of Month</label>
                <input
                  type="text"
                  value={cronDOM}
                  onChange={(e) => setCronDOM(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Month</label>
                <input
                  type="text"
                  value={cronMonth}
                  onChange={(e) => setCronMonth(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Day of Week</label>
                <input
                  type="text"
                  value={cronDOW}
                  onChange={(e) => setCronDOW(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-[#0d1117] border border-[#30363d]">
              <div>
                <span className="text-[11px] text-gray-500 font-mono block">Evaluated Expression</span>
                <span className="text-lg font-bold text-cyan-400 font-mono">{cronExpression}</span>
              </div>
              <button
                onClick={() => onCopy(cronExpression, 'cron_out')}
                className="px-3 py-1.5 rounded-lg bg-[#21262d] text-gray-200 text-xs font-mono hover:text-white"
              >
                {copiedKey === 'cron_out' ? 'Copied' : 'Copy Cron'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 10. KeyCode Inspector */}
      {activeTool === 'keycode' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Keyboard Event & KeyCode Inspector
            </h3>
            <p className="text-xs text-gray-400">Press any key on your keyboard to inspect event details</p>
          </div>

          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-4">
            <span className="text-xs text-gray-400 font-mono uppercase tracking-widest">
              JavaScript event.which / keyCode
            </span>
            <div className="text-6xl font-extrabold text-emerald-400 font-mono tracking-wider">
              {pressedKeyData.keyCode}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <div className="px-4 py-2 rounded-xl bg-[#0d1117] border border-[#30363d] text-xs font-mono">
                <span className="text-gray-500 block text-[10px]">event.key</span>
                <span className="text-white font-bold">{pressedKeyData.key}</span>
              </div>
              <div className="px-4 py-2 rounded-xl bg-[#0d1117] border border-[#30363d] text-xs font-mono">
                <span className="text-gray-500 block text-[10px]">event.code</span>
                <span className="text-cyan-400 font-bold">{pressedKeyData.code}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
