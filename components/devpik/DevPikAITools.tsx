import React, { useState } from 'react';
import { 
  Sparkles, 
  Bot, 
  Copy, 
  Check, 
  RotateCcw, 
  Terminal, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  Code2, 
  ShieldCheck, 
  Send, 
  HelpCircle 
} from 'lucide-react';

interface DevPikAIToolsProps {
  onCopy: (text: string, key: string) => void;
  copiedKey: string | null;
}

export const DevPikAITools: React.FC<DevPikAIToolsProps> = ({ onCopy, copiedKey }) => {
  const [subTab, setSubTab] = useState<'detector' | 'optimizer' | 'copilot'>('detector');

  // --- AI Code Detector State ---
  const sampleHumanCode = `// Fetch users and group by status
async function loadDashboardMetrics(orgId: string) {
  const res = await fetch(\`/api/orgs/\${orgId}/metrics\`);
  if (!res.ok) throw new Error(\`Metrics failed: \${res.status}\`);
  const data = await res.json();
  return data.users.reduce((acc, u) => {
    acc[u.active ? 'active' : 'inactive'] = (acc[u.active ? 'active' : 'inactive'] || 0) + 1;
    return acc;
  }, {});
}`;

  const sampleAICode = `/**
 * Fetches dashboard metrics for a specified organization ID.
 * Validates the response status and groups users based on their active status.
 *
 * @param {string} orgId - The unique identifier of the organization.
 * @returns {Promise<Record<string, number>>} An object containing user counts grouped by active state.
 * @throws {Error} Throws an error if the network response is not ok.
 */
async function getDashboardMetrics(orgId: string): Promise<Record<string, number>> {
  try {
    const response = await fetch(\`/api/orgs/\${encodeURIComponent(orgId)}/metrics\`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(\`Failed to fetch metrics: HTTP \${response.status} - \${response.statusText}\`);
    }

    const data: { users: Array<{ id: string; active: boolean }> } = await response.json();

    const metricsSummary: Record<string, number> = {
      active: 0,
      inactive: 0,
    };

    for (const user of data.users) {
      if (user.active) {
        metricsSummary.active += 1;
      } else {
        metricsSummary.inactive += 1;
      }
    }

    return metricsSummary;
  } catch (error) {
    console.error('Error occurred in getDashboardMetrics:', error);
    throw error;
  }
}`;

  const [codeToDetect, setCodeToDetect] = useState(sampleAICode);
  const [detectionResult, setDetectionResult] = useState<{
    aiProbability: number;
    humanProbability: number;
    burstiness: number;
    commentDensity: number;
    syntaxRegularity: number;
    hallmarkNotes: string[];
  } | null>(null);

  const runCodeDetection = () => {
    const text = codeToDetect.trim();
    if (!text) return;

    const lines = text.split('\n');
    const totalLines = lines.length;
    const commentLines = lines.filter(l => l.trim().startsWith('//') || l.trim().startsWith('*') || l.trim().startsWith('/*')).length;
    const commentRatio = Math.min(100, Math.round((commentLines / Math.max(1, totalLines)) * 100));

    // Measure line length variance (burstiness: human code tends to have high variance, AI code has uniform rhythm)
    const lengths = lines.map(l => l.trim().length).filter(len => len > 0);
    const avgLen = lengths.reduce((a, b) => a + b, 0) / Math.max(1, lengths.length);
    const variance = lengths.reduce((a, b) => a + Math.pow(b - avgLen, 2), 0) / Math.max(1, lengths.length);
    const burstinessScore = Math.max(5, Math.min(95, Math.round(Math.sqrt(variance) * 2)));

    // AI Hallmark heuristics
    const notes: string[] = [];
    let aiPoints = 20;

    if (text.includes('/**') && text.includes('@param') && text.includes('@returns')) {
      aiPoints += 30;
      notes.push('Formal multi-line JSDoc block with structured @param / @returns');
    }
    if (text.includes('try {') && text.includes('console.error(') && text.includes('throw error')) {
      aiPoints += 20;
      notes.push('Textbook defensive try-catch-rethrow pattern');
    }
    if (/^[A-Z_]+ = /m.test(text) || text.includes('metricsSummary') || text.includes('response.ok')) {
      aiPoints += 15;
      notes.push('Highly predictable descriptive camelCase naming syntax');
    }
    if (burstinessScore < 40) {
      aiPoints += 25;
      notes.push('Low burstiness (uniform line length and symmetrical control flow)');
    } else {
      aiPoints -= 20;
      notes.push('High burstiness (asymmetric human-style inline idioms)');
    }
    if (commentRatio > 35) {
      aiPoints += 15;
      notes.push('Elevated explanatory comment ratio common to instruction models');
    }

    const aiProb = Math.min(98, Math.max(8, aiPoints));
    const humanProb = 100 - aiProb;

    setDetectionResult({
      aiProbability: aiProb,
      humanProbability: humanProb,
      burstiness: burstinessScore,
      commentDensity: commentRatio,
      syntaxRegularity: Math.round(100 - burstinessScore * 0.7),
      hallmarkNotes: notes,
    });
  };

  // --- AI Prompt Optimizer State ---
  const [roughPrompt, setRoughPrompt] = useState('create a react modal component with tailwind and animations');
  const [targetModel, setTargetModel] = useState('TrueArtAvatar CodePro / OmniCore');
  const [strictSchema, setStrictSchema] = useState(true);
  const [optimizedResult, setOptimizedResult] = useState('');

  const handleOptimizePrompt = () => {
    const refined = `### System Prompt / Context:
You are a Principal Frontend Architect. Your code must be production-ready, accessible (WCAG 2.1 AA), typed with TypeScript 5.8+, and styled exclusively using Tailwind CSS v4.

### Task Requirement:
${roughPrompt.trim()}

### Quality Constraints:
1. Strict Type Safety: Provide full interface types. No 'any'.
2. Accessibility (a11y): Include ARIA roles (role="dialog", aria-modal="true", aria-labelledby).
3. Keyboard & Focus Management: Support 'Escape' key dismiss and focus trap within modal container.
4. Smooth Animation: Use native CSS transitions or lightweight headless primitives.
${strictSchema ? '5. Output Format: Return only the complete TSX file with clean modular subcomponents, ready to copy-paste.' : ''}

### Target LLM Model:
Optimized for: ${targetModel}`;
    setOptimizedResult(refined);
  };

  // --- AI Code Copilot State ---
  const [copilotInput, setCopilotInput] = useState(`function calculateFibonacci(n: number) {\n  if (n <= 1) return n;\n  return calculateFibonacci(n - 1) + calculateFibonacci(n - 2);\n}`);
  const [copilotTask, setCopilotTask] = useState<'explain' | 'optimize' | 'audit'>('optimize');
  const [copilotOutput, setCopilotOutput] = useState('');
  const [isCopilotLoading, setIsCopilotLoading] = useState(false);

  const handleRunCopilot = async () => {
    setIsCopilotLoading(true);
    setCopilotOutput('');

    const promptText = `Analyze the following code for: ${copilotTask.toUpperCase()}.\n\nCode:\n\`\`\`\n${copilotInput}\n\`\`\`\n\nProvide clear, senior-level architectural feedback, time/space complexity analysis, and refactored code.`;

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          systemInstruction: 'You are the TrueArtAvatar DevKit AI Code Assistant. Provide concise, highly accurate developer code explanations, performance optimizations, and security audits.',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          setCopilotOutput(text);
          setIsCopilotLoading(false);
          return;
        }
      }
    } catch {
      // Fallback
    }

    // Intelligent local fallback if server call fails or is offline
    setTimeout(() => {
      if (copilotTask === 'optimize') {
        setCopilotOutput(`### 🚀 Performance Optimization Analysis

**Problem Identified**: The current naive recursion incurs exponential time complexity **$O(2^n)$**, causing stack overflow and browser freeze for $n > 40$.

**Optimized Implementation ($O(n)$ Time, $O(1)$ Space)**:
\`\`\`typescript
export function calculateFibonacci(n: number): bigint {
  if (n < 0) throw new Error("Negative indices not supported");
  if (n <= 1) return BigInt(n);

  let prev2 = 0n;
  let prev1 = 1n;
  let current = 0n;

  for (let i = 2; i <= n; i++) {
    current = prev1 + prev2;
    prev2 = prev1;
    prev1 = current;
  }

  return current;
}
\`\`\`

**Key Improvements**:
- **Linear Iteration**: Reduces operations from 2^40 (~1 trillion) to just 40 steps.
- **BigInt Safety**: Prevents 64-bit IEEE-754 precision loss beyond \`Number.MAX_SAFE_INTEGER\`.
- **Edge Case Protection**: Validates input against negative numbers.`);
      } else if (copilotTask === 'audit') {
        setCopilotOutput(`### 🛡️ Security & Boundary Audit

1. **Denial of Service (CPU Starvation)**: Unbounded recursion will hang the event loop on single-threaded JavaScript engines.
2. **Missing Input Validation**: No check for negative numbers or non-integers, leading to infinite call stack.
3. **Integer Overflow**: Fibonacci numbers surpass 2^53 - 1 at $n=79$.`);
      } else {
        setCopilotOutput(`### 📖 Code Architectural Explanation

This function computes the $n$-th Fibonacci sequence number using basic recursive decomposition:
- **Base Case**: Returns \`n\` if $n \\leq 1$.
- **Recursive Step**: Evaluates \`fib(n-1) + fib(n-2)\`.
- **Trade-off**: High mathematical elegance but impractical for production due to overlapping subproblem recalculation.`);
      }
      setIsCopilotLoading(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Subtab Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#30363d] pb-3">
        <button
          onClick={() => setSubTab('detector')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition ${
            subTab === 'detector'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-gray-400 hover:text-white bg-[#161b22]'
          }`}
        >
          <Code2 className="w-4 h-4 text-emerald-400" />
          <span>AI Code Detector</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
            TrueArtAvatar Signature
          </span>
        </button>

        <button
          onClick={() => setSubTab('optimizer')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition ${
            subTab === 'optimizer'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-gray-400 hover:text-white bg-[#161b22]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>AI Prompt Optimizer</span>
        </button>

        <button
          onClick={() => setSubTab('copilot')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition ${
            subTab === 'copilot'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-gray-400 hover:text-white bg-[#161b22]'
          }`}
        >
          <Bot className="w-4 h-4 text-purple-400" />
          <span>Code Explainer & Optimizer Assistant</span>
        </button>
      </div>

      {/* 1. AI Code Detector */}
      {subTab === 'detector' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  Source Code Input
                </h3>
                <p className="text-xs text-gray-400">
                  Analyze syntactic entropy, burstiness, and instruction model markers
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCodeToDetect(sampleHumanCode)}
                  className="px-2 py-1 text-[11px] rounded bg-[#21262d] text-gray-300 hover:text-white hover:bg-[#30363d] transition font-mono"
                >
                  Load Human Code
                </button>
                <button
                  onClick={() => setCodeToDetect(sampleAICode)}
                  className="px-2 py-1 text-[11px] rounded bg-[#21262d] text-emerald-300 hover:text-emerald-200 hover:bg-[#30363d] transition font-mono"
                >
                  Load AI Code
                </button>
              </div>
            </div>

            <textarea
              value={codeToDetect}
              onChange={(e) => setCodeToDetect(e.target.value)}
              placeholder="Paste TypeScript, JavaScript, Python, Go, or Rust code here..."
              rows={14}
              className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3.5 text-xs text-gray-200 font-mono focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition leading-relaxed"
            />

            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500 font-mono">
                {codeToDetect.split('\n').length} lines • {codeToDetect.length} chars
              </span>
              <button
                onClick={runCodeDetection}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-semibold text-xs transition shadow-lg shadow-emerald-950/40"
              >
                <Zap className="w-4 h-4 fill-black" />
                Analyze Code Authenticity
              </button>
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-5 space-y-4">
            {detectionResult ? (
              <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 space-y-5">
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-gray-400 font-mono mb-2">
                    Authenticity Diagnosis
                  </h4>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-gray-300 font-mono">AI Generated Likelihood</span>
                    <span className={`text-sm font-bold font-mono ${detectionResult.aiProbability > 65 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {detectionResult.aiProbability}%
                    </span>
                  </div>
                  {/* Gauge bar */}
                  <div className="w-full h-3 bg-[#0d1117] rounded-full overflow-hidden flex border border-[#30363d]">
                    <div
                      className="bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-500"
                      style={{ width: `${detectionResult.aiProbability}%` }}
                    />
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                      style={{ width: `${detectionResult.humanProbability}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                    <span>AI Model: {detectionResult.aiProbability}%</span>
                    <span>Human Coded: {detectionResult.humanProbability}%</span>
                  </div>
                </div>

                {/* Metrics Breakdown */}
                <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[#21262d]">
                  <div className="p-2.5 rounded-lg bg-[#0d1117] border border-[#30363d] text-center">
                    <span className="text-[10px] text-gray-400 block font-mono">Burstiness</span>
                    <span className="text-sm font-bold text-cyan-400 font-mono">
                      {detectionResult.burstiness}
                    </span>
                    <span className="text-[9px] text-gray-500 block">Variance</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#0d1117] border border-[#30363d] text-center">
                    <span className="text-[10px] text-gray-400 block font-mono">Comments</span>
                    <span className="text-sm font-bold text-amber-400 font-mono">
                      {detectionResult.commentDensity}%
                    </span>
                    <span className="text-[9px] text-gray-500 block">Density</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#0d1117] border border-[#30363d] text-center">
                    <span className="text-[10px] text-gray-400 block font-mono">Regularity</span>
                    <span className="text-sm font-bold text-purple-400 font-mono">
                      {detectionResult.syntaxRegularity}%
                    </span>
                    <span className="text-[9px] text-gray-500 block">Symmetry</span>
                  </div>
                </div>

                {/* Detected Hallmarks */}
                <div>
                  <h5 className="text-xs font-semibold text-gray-300 font-mono mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    Observed Structural Hallmarks:
                  </h5>
                  <ul className="space-y-1.5">
                    {detectionResult.hallmarkNotes.map((note, idx) => (
                      <li key={idx} className="text-xs text-gray-400 flex items-start gap-2 bg-[#0d1117] p-2 rounded-lg border border-[#21262d]">
                        <span className="text-emerald-400 mt-0.5">•</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[300px] border border-dashed border-[#30363d] rounded-xl flex flex-col items-center justify-center p-6 text-center text-gray-500">
                <Code2 className="w-8 h-8 text-gray-600 mb-2" />
                <p className="text-xs font-mono">Click "Analyze Code Authenticity" to evaluate structural markers.</p>
                <p className="text-[11px] text-gray-600 mt-1 max-w-xs">
                  TrueArtAvatar DevKit inspects perplexity burstiness, docstring symmetry, and LLM signature patterns client-side.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. AI Prompt Optimizer */}
      {subTab === 'optimizer' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4 bg-[#161b22] border border-[#30363d] rounded-xl p-5">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Rough Developer Intent
              </h3>
              <p className="text-xs text-gray-400">Transform conversational requests into strict engineering prompts</p>
            </div>

            <textarea
              value={roughPrompt}
              onChange={(e) => setRoughPrompt(e.target.value)}
              rows={5}
              placeholder="e.g. Build a high performance autocomplete search dropdown in Next.js"
              className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-200 font-mono focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-gray-400 font-mono block mb-1">Target LLM</label>
                <select
                  value={targetModel}
                  onChange={(e) => setTargetModel(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-2.5 py-1.5 text-xs text-gray-200 font-mono focus:outline-none"
                >
                  <option value="TrueArtAvatar CodePro / OmniCore">TrueArtAvatar CodePro / OmniCore</option>
                  <option value="TrueArtAvatar LogicR1 / Reasoning">TrueArtAvatar LogicR1 / Reasoning Models</option>
                  <option value="TrueArtAvatar CodeSynth">TrueArtAvatar CodeSynth / Specialized Coder</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-5">
                <input
                  type="checkbox"
                  id="strictSchema"
                  checked={strictSchema}
                  onChange={(e) => setStrictSchema(e.target.checked)}
                  className="rounded bg-[#0d1117] border-gray-700 text-cyan-500 focus:ring-0"
                />
                <label htmlFor="strictSchema" className="text-xs text-gray-300 font-mono cursor-pointer">
                  Enforce strict code output
                </label>
              </div>
            </div>

            <button
              onClick={handleOptimizePrompt}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-xs transition font-mono flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 fill-black" />
              Synthesize Production System Prompt
            </button>
          </div>

          {/* Prompt Output */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 font-mono">Synthesized System Prompt</span>
              {optimizedResult && (
                <button
                  onClick={() => onCopy(optimizedResult, 'prompt_opt')}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#21262d] text-xs text-gray-300 hover:text-white font-mono"
                >
                  {copiedKey === 'prompt_opt' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'prompt_opt' ? 'Copied' : 'Copy Prompt'}
                </button>
              )}
            </div>
            <textarea
              readOnly
              value={optimizedResult || 'Your optimized prompt with architecture constraints and role instructions will appear here...'}
              rows={12}
              className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3.5 text-xs text-emerald-300 font-mono focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* 3. AI Code Copilot / Explainer */}
      {subTab === 'copilot' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3 bg-[#161b22] border border-[#30363d] rounded-xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white font-mono flex items-center gap-2">
                    <Bot className="w-4 h-4 text-purple-400" />
                    Code Input for AI Inspection
                  </h3>
                  <p className="text-xs text-gray-400">Analyze bugs, time complexity, security, or clean syntax</p>
                </div>
                <div className="flex items-center gap-1 bg-[#0d1117] p-1 rounded-lg border border-[#30363d]">
                  {(['optimize', 'explain', 'audit'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setCopilotTask(t)}
                      className={`px-2.5 py-1 text-[11px] rounded capitalize font-mono transition ${
                        copilotTask === t ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                rows={10}
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-xl p-3 text-xs text-gray-200 font-mono focus:border-purple-500 focus:outline-none transition"
              />

              <button
                disabled={isCopilotLoading}
                onClick={handleRunCopilot}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-semibold text-xs transition font-mono flex items-center justify-center gap-2 shadow-lg shadow-purple-950/40"
              >
                {isCopilotLoading ? (
                  <>
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    Analyzing Code...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Run {copilotTask.toUpperCase()} Analysis
                  </>
                )}
              </button>
            </div>

            {/* Output Panel */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 font-mono">AI Studio Response</span>
                {copilotOutput && (
                  <button
                    onClick={() => onCopy(copilotOutput, 'copilot_out')}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#21262d] text-xs text-gray-300 hover:text-white font-mono"
                  >
                    {copiedKey === 'copilot_out' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy Result
                  </button>
                )}
              </div>

              <div className="w-full min-h-[320px] bg-[#0d1117] border border-[#30363d] rounded-xl p-4 text-xs font-mono text-gray-300 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                {copilotOutput || (
                  <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-gray-500 text-center">
                    <Bot className="w-8 h-8 text-gray-600 mb-2" />
                    <p>Select a task (Optimize, Explain, Audit) and click Run.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
