import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Wrench, 
  FileText, 
  Palette, 
  Database, 
  Wifi, 
  BookOpen, 
  ShieldCheck, 
  Check, 
  Copy, 
  Search, 
  ArrowRight,
  Code2,
  Terminal,
  Lock,
  Layers
} from 'lucide-react';
import { DevPikCategory, DevPikToolMeta } from './devpik/types';
import { DevPikHeader } from './devpik/DevPikHeader';
import { DevPikAITools } from './devpik/DevPikAITools';
import { DevPikCoreTools } from './devpik/DevPikCoreTools';
import { DevPikTextTools } from './devpik/DevPikTextTools';
import { DevPikCSSTools } from './devpik/DevPikCSSTools';
import { DevPikDataTools } from './devpik/DevPikDataTools';
import { DevPikNetworkTools } from './devpik/DevPikNetworkTools';
import { DevPikTechDoc } from './devpik/DevPikTechDoc';

interface DevPikStudioProps {
  onBack?: () => void;
}

const ALL_DEVPIK_TOOLS: DevPikToolMeta[] = [
  // AI Lab
  { id: 'ai-detector', name: 'AI Code Detector', category: 'ai', description: 'Analyzes burstiness, syntactic symmetry, and instruction model markers.', iconName: 'Code2', badge: 'Signature', tags: ['ai', 'code', 'detector', 'audit'] },
  { id: 'ai-optimizer', name: 'AI Prompt Optimizer', category: 'ai', description: 'Converts rough developer ideas into strict production system prompts.', iconName: 'Sparkles', tags: ['ai', 'prompt', 'llm', 'system'] },
  { id: 'ai-copilot', name: 'AI Code Assistant & Explainer', category: 'ai', description: 'Real-time code explanation, security review, and complexity analysis.', iconName: 'Terminal', tags: ['ai', 'assistant', 'explain', 'optimize'] },

  // Core Dev Tools
  { id: 'core-json', name: 'JSON Formatter & Validator', category: 'core', description: 'Format, validate, beautify, and minify JSON with RFC 8259 compliance.', iconName: 'Code2', badge: 'Popular', tags: ['json', 'formatter', 'validator', 'minify'] },
  { id: 'core-jwt', name: 'JWT Debugger', category: 'core', description: 'Decode JSON Web Tokens, inspect header/payload, and check expiration.', iconName: 'Lock', tags: ['jwt', 'token', 'auth', 'decode'] },
  { id: 'core-regex', name: 'Regex Tester & Explainer', category: 'core', description: 'Live regular expression testing with flags and capture groups.', iconName: 'Terminal', tags: ['regex', 'pattern', 'test', 'matcher'] },
  { id: 'core-base64', name: 'Base64 Encoder / Decoder', category: 'core', description: 'Fast UTF-8 safe conversion for strings and web assets.', iconName: 'ArrowRightLeft', tags: ['base64', 'encode', 'decode', 'binary'] },
  { id: 'core-uuid', name: 'UUID / GUID Generator', category: 'core', description: 'Cryptographic RFC 4122 v4 UUID generator with batch export.', iconName: 'Hash', tags: ['uuid', 'guid', 'random', 'id'] },
  { id: 'core-url', name: 'URL & Query Parser', category: 'core', description: 'Inspect host, path, protocol, and edit query parameter dictionaries.', iconName: 'ExternalLink', tags: ['url', 'query', 'parser', 'encode'] },
  { id: 'core-gitignore', name: 'Gitignore Generator', category: 'core', description: 'Multi-stack .gitignore builder for Node, Python, Next, Docker, and OS.', iconName: 'FileCode', tags: ['git', 'gitignore', 'github', 'repo'] },
  { id: 'core-hash', name: 'Hash & Checksum Studio', category: 'core', description: 'SHA-256, SHA-512, and SHA-1 hashing via Web Crypto API.', iconName: 'Hash', tags: ['hash', 'sha256', 'crypto', 'checksum'] },
  { id: 'core-cron', name: 'Cron Expression Builder', category: 'core', description: 'Visual 5-field cron builder with human explanation and next run preview.', iconName: 'Clock', tags: ['cron', 'schedule', 'crontab', 'timer'] },
  { id: 'core-keycode', name: 'KeyCode & Event Inspector', category: 'core', description: 'Inspect real-time JavaScript keyboard event codes and key properties.', iconName: 'Sliders', tags: ['keyboard', 'event', 'keycode', 'which'] },

  // Text Tools
  { id: 'text-diff', name: 'Diff Checker', category: 'text', description: 'Side-by-side and line comparison for source code and documents.', iconName: 'GitCompare', badge: 'Essential', tags: ['diff', 'compare', 'text', 'code'] },
  { id: 'text-counter', name: 'Word & Reading Counter', category: 'text', description: 'Count characters, words, sentences, lines, and reading/speaking times.', iconName: 'FileText', tags: ['words', 'counter', 'reading', 'length'] },
  { id: 'text-case', name: 'Naming & Case Converter', category: 'text', description: 'Convert between camelCase, PascalCase, snake_case, and kebab-case.', iconName: 'Type', tags: ['case', 'camel', 'snake', 'kebab'] },
  { id: 'text-lorem', name: 'Lorem & Mock Data Generator', category: 'text', description: 'Generate dummy placeholder text or mock user records in JSON.', iconName: 'Sparkles', tags: ['lorem', 'ipsum', 'mock', 'data'] },
  { id: 'text-dedup', name: 'Duplicate Line Remover', category: 'text', description: 'Strip repeated lines, trim whitespace, and sort arrays alphabetically.', iconName: 'ArrowUpDown', tags: ['dedup', 'sort', 'unique', 'lines'] },
  { id: 'text-slug', name: 'SEO URL Slugifier', category: 'text', description: 'Convert human titles into clean, hyphenated web permalinks.', iconName: 'Scissors', tags: ['slug', 'seo', 'url', 'permalink'] },

  // CSS Tools
  { id: 'css-shadow', name: 'Box Shadow Studio', category: 'css', description: 'Interactive multi-layer box shadows with pure CSS & Tailwind classes.', iconName: 'Layers', tags: ['css', 'shadow', 'box-shadow', 'tailwind'] },
  { id: 'css-gradient', name: 'CSS Gradient Generator', category: 'css', description: 'Linear, radial, and conic gradients with interactive visual canvas.', iconName: 'Palette', tags: ['gradient', 'css', 'color', 'background'] },
  { id: 'css-glass', name: 'Glassmorphism Studio', category: 'css', description: 'Design modern frosted glass UI cards with backdrop-blur styling.', iconName: 'Eye', tags: ['glassmorphism', 'blur', 'card', 'frosted'] },
  { id: 'css-color', name: 'WCAG Contrast Ratio', category: 'css', description: 'Validate color accessibility against AA and AAA standards.', iconName: 'Sun', tags: ['wcag', 'contrast', 'accessibility', 'a11y'] },
  { id: 'css-pxrem', name: 'PX to REM & Fluid Scaler', category: 'css', description: 'Convert pixel sizes to scalable REM units and clamp typography.', iconName: 'Type', tags: ['rem', 'px', 'typography', 'font'] },

  // Data Tools
  { id: 'data-ts', name: 'JSON to TypeScript Interface', category: 'data', description: 'Synthesize nested TypeScript interfaces from raw JSON data.', iconName: 'FileCode', tags: ['typescript', 'json', 'interfaces', 'types'] },
  { id: 'data-csv', name: 'JSON ↔ CSV Converter', category: 'data', description: 'Transform structured JSON arrays into CSV spreadsheets and back.', iconName: 'FileSpreadsheet', tags: ['csv', 'json', 'export', 'table'] },
  { id: 'data-yaml', name: 'JSON ↔ YAML Converter', category: 'data', description: 'Convert JSON configs to YAML format for Kubernetes & Docker.', iconName: 'Database', tags: ['yaml', 'json', 'config', 'devops'] },

  // Network Tools
  { id: 'net-client', name: 'Client Hardware Diagnostics', category: 'network', description: 'Inspect CPU cores, screen dimensions, pixel ratio, and user agent.', iconName: 'Cpu', tags: ['hardware', 'browser', 'client', 'screen'] },
  { id: 'net-cidr', name: 'Subnet & CIDR Calculator', category: 'network', description: 'Calculate usable IPs, netmasks, broadcast addresses, and host bounds.', iconName: 'Globe', tags: ['cidr', 'subnet', 'ip', 'network'] },
  { id: 'net-speed', name: 'Latency & Ping Diagnostics', category: 'network', description: 'Measure real in-browser ping round-trip times and network responsiveness.', iconName: 'Activity', tags: ['ping', 'latency', 'speed', 'network'] },
];

export const DevPikStudio: React.FC<DevPikStudioProps> = ({ onBack }) => {
  const [activeCategory, setActiveCategory] = useState<DevPikCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const filteredTools = useMemo(() => {
    if (!searchQuery.trim()) return ALL_DEVPIK_TOOLS;
    const q = searchQuery.toLowerCase().trim();
    return ALL_DEVPIK_TOOLS.filter(
      t => t.name.toLowerCase().includes(q) || 
           t.description.toLowerCase().includes(q) || 
           t.tags.some(tag => tag.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-200 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Header */}
      <DevPikHeader
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalToolsCount={ALL_DEVPIK_TOOLS.length}
        onBack={onBack}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Banner with 100% Client-Side Privacy Guarantee */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#161b22] to-cyan-950/30 border border-emerald-800/30 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                100% Client-Side Developer Privacy Guarantee
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Zero Data Ingestion
                </span>
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Every calculation, token decode, cryptographic hash, and regex match runs completely in your local browser sandbox.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
            <span>Platform Stack:</span>
            <span className="px-2 py-1 rounded bg-[#0d1117] border border-[#30363d] text-emerald-300">
              React 19 • Tailwind v4
            </span>
          </div>
        </div>

        {/* Search Results Grid (when searching) */}
        {searchQuery.trim() ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white font-mono">
                Search Results ({filteredTools.length})
              </h2>
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-gray-400 hover:text-white font-mono"
              >
                Clear Search
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTools.map((tool) => (
                <div
                  key={tool.id}
                  onClick={() => {
                    setActiveCategory(tool.category);
                    setSearchQuery('');
                  }}
                  className="bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] hover:border-emerald-500/50 p-4 rounded-xl cursor-pointer transition group space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-mono group-hover:text-emerald-300 transition">
                      {tool.name}
                    </span>
                    {tool.badge && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-mono">
                        {tool.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-2">
                    {tool.description}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#30363d]/50 text-[11px] font-mono text-gray-500">
                    <span className="uppercase text-[10px] text-emerald-400 font-semibold">{tool.category}</span>
                    <span className="flex items-center gap-1 group-hover:text-emerald-400 transition">
                      Launch Tool <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Category Views */
          <div>
            {activeCategory === 'all' && (
              <div className="space-y-12">
                {/* 1. AI Lab Highlight */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-sm font-bold text-white font-mono">
                        AI Lab & Code Diagnostics
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveCategory('ai')}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-1"
                    >
                      View AI Suite <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <DevPikAITools onCopy={handleCopy} copiedKey={copiedKey} />
                </section>

                {/* 2. Core Dev Tools */}
                <section className="space-y-4 pt-4 border-t border-[#21262d]">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                    <div className="flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-cyan-400" />
                      <h3 className="text-sm font-bold text-white font-mono">
                        Core Developer Utilities
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveCategory('core')}
                      className="text-xs text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1"
                    >
                      View All 13 Core Tools <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <DevPikCoreTools onCopy={handleCopy} copiedKey={copiedKey} />
                </section>

                {/* 3. Text & Strings */}
                <section className="space-y-4 pt-4 border-t border-[#21262d]">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-400" />
                      <h3 className="text-sm font-bold text-white font-mono">
                        Text & String Engineering
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveCategory('text')}
                      className="text-xs text-purple-400 hover:text-purple-300 font-mono flex items-center gap-1"
                    >
                      View Text Suite <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <DevPikTextTools onCopy={handleCopy} copiedKey={copiedKey} />
                </section>

                {/* 4. CSS & Design */}
                <section className="space-y-4 pt-4 border-t border-[#21262d]">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm font-bold text-white font-mono">
                        CSS & Frontend Design
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveCategory('css')}
                      className="text-xs text-amber-400 hover:text-amber-300 font-mono flex items-center gap-1"
                    >
                      View CSS Generators <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <DevPikCSSTools onCopy={handleCopy} copiedKey={copiedKey} />
                </section>

                {/* 5. Data & Formats */}
                <section className="space-y-4 pt-4 border-t border-[#21262d]">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-sm font-bold text-white font-mono">
                        Data Formats & Synthesizers
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveCategory('data')}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-1"
                    >
                      View Data Converters <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <DevPikDataTools onCopy={handleCopy} copiedKey={copiedKey} />
                </section>

                {/* 6. Network & System */}
                <section className="space-y-4 pt-4 border-t border-[#21262d]">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                    <div className="flex items-center gap-2">
                      <Wifi className="w-4 h-4 text-blue-400" />
                      <h3 className="text-sm font-bold text-white font-mono">
                        Network & Client Diagnostics
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveCategory('network')}
                      className="text-xs text-blue-400 hover:text-blue-300 font-mono flex items-center gap-1"
                    >
                      View Network Tools <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <DevPikNetworkTools onCopy={handleCopy} copiedKey={copiedKey} />
                </section>

                {/* 7. Tech & Architecture */}
                <section className="space-y-4 pt-4 border-t border-[#21262d]">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-gray-300" />
                      <h3 className="text-sm font-bold text-white font-mono">
                        TrueArtAvatar DevKit Engineering & Architecture
                      </h3>
                    </div>
                  </div>
                  <DevPikTechDoc />
                </section>
              </div>
            )}

            {activeCategory === 'ai' && <DevPikAITools onCopy={handleCopy} copiedKey={copiedKey} />}
            {activeCategory === 'core' && <DevPikCoreTools onCopy={handleCopy} copiedKey={copiedKey} />}
            {activeCategory === 'text' && <DevPikTextTools onCopy={handleCopy} copiedKey={copiedKey} />}
            {activeCategory === 'css' && <DevPikCSSTools onCopy={handleCopy} copiedKey={copiedKey} />}
            {activeCategory === 'data' && <DevPikDataTools onCopy={handleCopy} copiedKey={copiedKey} />}
            {activeCategory === 'network' && <DevPikNetworkTools onCopy={handleCopy} copiedKey={copiedKey} />}
            {activeCategory === 'docs' && <DevPikTechDoc />}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full bg-[#0d1117] border-t border-[#21262d] py-6 text-xs text-gray-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold">TrueArtAvatar DevKit</span>
            <span>•</span>
            <span>TrueArtAvatar Engineering Workstation</span>
          </div>
          <div className="flex items-center gap-4 text-gray-400">
            <span>TrueArtAvatar Studio Core</span>
            <span>•</span>
            <span>Tailwind CSS v4</span>
            <span>•</span>
            <span className="text-emerald-400">100% Client-Side Privacy</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
