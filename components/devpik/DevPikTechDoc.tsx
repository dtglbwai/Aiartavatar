import React from 'react';
import { 
  BookOpen, 
  Terminal, 
  ShieldCheck, 
  Cpu, 
  Layers, 
  Sparkles, 
  ExternalLink,
  CheckCircle2,
  Code2
} from 'lucide-react';

export const DevPikTechDoc: React.FC = () => {
  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              TrueArtAvatar DevKit Architecture & Technology Standards
            </h2>
            <p className="text-xs text-gray-400">
              Technical foundations, client-side privacy paradigms, and engineering insights inside TrueArtAvatar Studio
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-[#0d1117] border border-[#21262d] space-y-2">
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <Layers className="w-4 h-4" /> React 19 & Tailwind v4
            </span>
            <p className="text-gray-400 text-[11px] leading-relaxed">
              Engineered with modular React architecture and zero-runtime Tailwind CSS v4 for sub-millisecond interactivity.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0d1117] border border-[#21262d] space-y-2">
            <span className="text-cyan-400 font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Zero-Leak Privacy
            </span>
            <p className="text-gray-400 text-[11px] leading-relaxed">
              Every JWT, regex, JSON payload, and API token processes 100% in-browser using Web Crypto API and local DOM parser instances.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0d1117] border border-[#21262d] space-y-2">
            <span className="text-purple-400 font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> AI Diagnostics
            </span>
            <p className="text-gray-400 text-[11px] leading-relaxed">
              Heuristic burstiness and lexical entropy detection differentiates machine-generated code from human-crafted implementations.
            </p>
          </div>
        </div>
      </div>

      {/* Deep-Dive Articles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Code2 className="w-4 h-4 text-emerald-400" />
            The Case for Browser-First Developer Tooling
          </h3>
          <p className="text-gray-400 text-[11px] leading-relaxed">
            Many traditional online utilities send source code, authentication tokens, and private database dumps to cloud backends for formatting. TrueArtAvatar DevKit inverts this paradigm by executing all AST parsing, minification, cryptographic hashing, and regex evaluation directly inside the V8/SpiderMonkey browser thread.
          </p>
          <ul className="space-y-1.5 text-gray-300 text-[11px] pt-1">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>Zero server latency: Instant execution independent of connection speed</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>Compliance friendly: Eliminates SOC2 / GDPR third-party transfer risks</span>
            </li>
          </ul>
        </div>

        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            AI Code Detection Heuristics
          </h3>
          <p className="text-gray-400 text-[11px] leading-relaxed">
            Instruction-tuned LLMs exhibit distinct statistical patterns: uniform line-length distributions, repetitive defensive error handling, hyper-structured JSDoc headers, and low syntactic burstiness. TrueArtAvatar DevKit calculates standard deviations across AST nodes to give developers an objective authenticity score.
          </p>
          <div className="bg-[#0d1117] p-2.5 rounded-lg border border-[#21262d] text-emerald-300 text-[10px]">
            Burstiness Score = σ(token_length_variance) / μ(statement_density)
          </div>
        </div>
      </div>
    </div>
  );
};
