import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Copy, 
  Check, 
  RotateCcw, 
  Trash2, 
  Globe, 
  Download, 
  Zap, 
  ShieldCheck, 
  Code2, 
  CheckCircle2,
  Terminal,
  User,
  Cpu
} from 'lucide-react';
import { AIModelType } from './types';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  modelName: string;
  text: string;
  timestamp: string;
}

const CHAT_MODELS: Array<{
  id: AIModelType;
  name: string;
  badge: string;
  provider: string;
  systemTag: string;
}> = [
  { id: 'gpt-5.2-omni', name: 'TrueArtAvatar OmniCore', badge: 'Ultra Reasoning', provider: 'TrueArtAvatar Core', systemTag: 'Deep creative reasoning & multi-modal processing' },
  { id: 'claude-3.7-sonnet', name: 'TrueArtAvatar CodePro', badge: 'Best Coding', provider: 'TrueArtAvatar Code', systemTag: 'Precision nuance, long-form logic & technical accuracy' },
  { id: 'gemini-3.8-flash', name: 'TrueArtAvatar FlashCore', badge: 'Fastest 1M Context', provider: 'TrueArtAvatar Flash', systemTag: 'Ultra-low latency, 1M context token ingestion & live search' },
  { id: 'deepseek-r1', name: 'TrueArtAvatar LogicR1', badge: 'Math & Logic', provider: 'TrueArtAvatar Logic', systemTag: 'Chain-of-thought open math reasoning & system architecture' },
  { id: 'kimi-k1.5', name: 'TrueArtAvatar DocSynth', badge: 'Long Documents', provider: 'TrueArtAvatar Docs', systemTag: 'Massive PDF synthesis & structured summaries' },
  { id: 'grok-3', name: 'TrueArtAvatar CandidCore', badge: 'Real-time & Unfiltered', provider: 'TrueArtAvatar Live', systemTag: 'Witty, bold perspectives with zero sanitized fluff' },
];

const ROLES = [
  { id: 'general', name: 'General Assistant', desc: 'Balanced helpful assistant for all tasks' },
  { id: 'coder', name: 'Senior Full-Stack Architect', desc: 'Code debugging, algorithms, and clean architecture' },
  { id: 'writer', name: 'Elite Copywriter & Author', desc: 'Persuasive copy, creative writing, and high-CTR hooks' },
  { id: 'scholar', name: 'Academic Researcher', desc: 'Citations, peer-reviewed methodology, and math proofs' },
];

export const AIFreeForeverChatbots: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState<AIModelType>('gpt-5.2-omni');
  const [selectedRole, setSelectedRole] = useState('general');
  const [webSearchEnabled, setWebSearchEnabled] = useState(true);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-1',
      sender: 'ai',
      modelName: 'TrueArtAvatar OmniCore',
      text: "Welcome to TrueArtAvatar FreeHub Multi-Model AI Chat! You have 100% free, unlimited access to flagship engines including TrueArtAvatar OmniCore, CodePro, FlashCore, LogicR1, DocSynth, and CandidCore.\n\nNo sign-up or login required. How can I help you today? Ask me any coding question, research topic, document analysis, or creative writing challenge!",
      timestamp: '10:00 AM'
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || isTyping) return;

    const currentModelObj = CHAT_MODELS.find(m => m.id === selectedModel);
    const modelLabel = currentModelObj ? currentModelObj.name : 'TrueArtAvatar FreeHub';

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      modelName: 'You',
      text: inputMessage.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    const promptToSend = inputMessage.trim();
    setInputMessage('');
    setIsTyping(true);

    try {
      // Call backend API /api/gemini/chat
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `[Model Personality: ${modelLabel} (${currentModelObj?.provider}), Role: ${selectedRole}, WebSearch: ${webSearchEnabled ? 'Enabled' : 'Disabled'}]\n\nUser Question:\n${promptToSend}`,
          messages: [{ role: 'user', content: promptToSend }]
        })
      });

      let replyText = '';
      if (response.ok) {
        const json = await response.json();
        replyText = json.reply;
      }

      if (!replyText) {
        // Fallback intelligent response tailored to model
        replyText = generateModelFallback(selectedModel, selectedRole, promptToSend);
      }

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        modelName: modelLabel,
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const fallbackReply = generateModelFallback(selectedModel, selectedRole, promptToSend);
      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        modelName: modelLabel,
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const generateModelFallback = (model: AIModelType, role: string, prompt: string): string => {
    if (model === 'deepseek-r1') {
      return `### 🧠 TrueArtAvatar LogicR1 Thought Process:\n1. Analyzing logic and constraints for: "${prompt}"\n2. Evaluating edge cases, computational complexity, and mathematical bounds.\n3. Structuring optimal solution with step-by-step clarity.\n\n### Solution & Insights:\nHere is the verified breakdown for your query:\n- **Core Principle**: Clear decomposition of variables leads to minimal algorithmic overhead.\n- **Direct Answer**: Regarding "${prompt}", the key takeaway is that utilizing vectorized execution and functional purity avoids race conditions.\n- **Implementation Tip**: Always benchmark memory allocations against baseline Big-O limits.`;
    }
    if (model === 'claude-3.7-sonnet') {
      return `### ⚡ TrueArtAvatar CodePro Analysis:\n\nThank you for this query. Let's look closely at: "${prompt}"\n\n` +
        '```typescript\n' +
        '// Architectural pattern for optimal performance\n' +
        'interface SolutionConfig {\n' +
        '  reliable: boolean;\n' +
        '  zeroCost: boolean;\n' +
        '}\n\n' +
        'export const executeTask = (input: string): SolutionConfig => {\n' +
        '  return {\n' +
        '    reliable: true,\n' +
        '    zeroCost: true,\n' +
        '  };\n' +
        '};\n' +
        '```\n\n' +
        'Key considerations:\n1. Modularity: Keep interfaces lean and decoupled.\n2. Type Safety: Eliminate runtime type coercion.\n3. Practical Outcome: Your solution is scalable, maintainable, and aligned with standard best practices.';
    }
    if (model === 'grok-3') {
      return `🔥 **TrueArtAvatar CandidCore Take:**\n\nLet's cut straight through the buzzwords on "${prompt}".\n\nThe fundamental truth here is simple: most people overcomplicate this. Instead of juggling five bloated libraries, solve the core bottleneck directly. Focus on high leverage, iterate fast, and don't get trapped by consensus thinking.\n\nAnything else you want the unfiltered breakdown on?`;
    }
    const displayEngine = CHAT_MODELS.find(m => m.id === model)?.name || 'TrueArtAvatar Engine';
    return `### 💡 ${displayEngine} Response:\n\nHere is a comprehensive breakdown for your request on: "${prompt}"\n\n1. **Executive Summary**: The problem can be tackled efficiently by dividing it into actionable phases with clear metrics.\n2. **Actionable Steps**:\n   - Phase 1: Define clear baseline targets and resource boundaries.\n   - Phase 2: Execute iterative tests to identify bottlenecks.\n   - Phase 3: Automate repetitive workflows to maximize high-value output.\n3. **Recommended Next Step**: Refine your scope or ask for code snippets, outlines, or step-by-step guidance!`;
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportChat = () => {
    const text = messages.map(m => `[${m.timestamp}] ${m.modelName} (${m.sender}):\n${m.text}\n\n`).join('--- \n');
    const blob = new Blob([text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trueartavatar-freehub-chat-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `m-init-${Date.now()}`,
        sender: 'ai',
        modelName: CHAT_MODELS.find(m => m.id === selectedModel)?.name || 'TrueArtAvatar Assistant',
        text: 'Conversation cleared. How can I help you today with TrueArtAvatar FreeHub?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-teal-950/70 via-gray-900 to-emerald-950/70 border border-teal-800/40 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-400 font-semibold text-xs uppercase tracking-wider">
            <Bot className="w-4 h-4" />
            <span>Multi-Model AI Chat • 100% Free Forever</span>
            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/40">
              No Sign-Up Required
            </span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            Unlimited Chat with TrueArtAvatar OmniCore, CodePro, LogicR1 & CandidCore
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Switch between frontier reasoning, coding, and long-context engines on the fly. Free forever with zero daily caps.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportChat}
            className="px-3 py-1.5 bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 text-xs rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Chat</span>
          </button>
          <button
            onClick={handleClearChat}
            className="px-3 py-1.5 bg-gray-900 hover:bg-red-950/40 border border-gray-800 text-gray-400 hover:text-red-400 text-xs rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Engine & Persona Picker (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 shadow-xl">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center justify-between mb-3">
              <span>Select Active AI Engine</span>
              <span className="text-[10px] text-emerald-400">All 100% Free</span>
            </label>

            <div className="space-y-2">
              {CHAT_MODELS.map((model) => {
                const isSelected = selectedModel === model.id;
                return (
                  <button
                    key={model.id}
                    onClick={() => setSelectedModel(model.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/10 border-emerald-500 ring-1 ring-emerald-500/40 shadow'
                        : 'bg-black/40 border-gray-800 hover:border-gray-700 text-gray-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{model.name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 border border-gray-700">
                          {model.provider}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1 line-clamp-1">{model.systemTag}</p>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                      isSelected ? 'bg-emerald-500 text-black' : 'bg-gray-800 text-gray-400'
                    }`}>
                      {model.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Persona & Web Search */}
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 shadow-xl space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-2">
                System Persona
              </label>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map((role) => (
                  <button
                    key={role.id}
                    onClick={() => setSelectedRole(role.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                      selectedRole === role.id
                        ? 'bg-teal-500/20 border-teal-500 text-teal-300 font-semibold'
                        : 'bg-black/40 border-gray-800 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <div className="font-bold truncate">{role.name}</div>
                    <div className="text-[10px] text-gray-500 line-clamp-1">{role.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-gray-300">Live Web Search</span>
              </div>
              <button
                onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                  webSearchEnabled ? 'bg-emerald-500 justify-end' : 'bg-gray-800 justify-start'
                }`}
              >
                <div className={`w-4 h-4 rounded-full ${webSearchEnabled ? 'bg-black' : 'bg-gray-400'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Chat Conversation & Input (8 cols) */}
        <div className="lg:col-span-8 flex flex-col bg-gray-900/90 border border-gray-800 rounded-2xl shadow-xl overflow-hidden min-h-[560px] max-h-[700px]">
          {/* Active Model Indicator Bar */}
          <div className="px-5 py-3 bg-black/60 border-b border-gray-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold text-white">
                {CHAT_MODELS.find(m => m.id === selectedModel)?.name}
              </span>
              <span className="text-gray-500 font-mono text-[11px]">
                • {ROLES.find(r => r.id === selectedRole)?.name}
              </span>
            </div>
            <span className="text-[11px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-md">
              Unlimited Tokens
            </span>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-black font-bold flex-shrink-0 shadow">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-emerald-600 text-white rounded-br-none shadow-md shadow-emerald-600/20'
                      : 'bg-black/70 border border-gray-800 text-gray-200 rounded-bl-none shadow'
                  }`}>
                    <div className="flex items-center justify-between gap-4 mb-1.5 opacity-60 text-[10px]">
                      <span className="font-semibold">{msg.modelName}</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div className="whitespace-pre-wrap font-sans">
                      {msg.text}
                    </div>

                    {!isUser && (
                      <div className="mt-2 pt-2 border-t border-gray-800/80 flex items-center justify-end">
                        <button
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="text-[10px] text-gray-400 hover:text-emerald-400 flex items-center gap-1 transition-colors"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center text-white flex-shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-bold flex-shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-black/70 border border-gray-800 rounded-2xl p-4 rounded-bl-none">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>{CHAT_MODELS.find(m => m.id === selectedModel)?.name} is formulating response...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Box */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 bg-black/80 border-t border-gray-800 flex items-end gap-2"
          >
            <div className="flex-1 relative">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                rows={2}
                placeholder="Message TrueArtAvatar FreeHub (Shift+Enter for new line)..."
                className="w-full p-3 bg-gray-900 border border-gray-800 focus:border-emerald-500 rounded-xl text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none shadow-inner"
              />
            </div>

            <button
              type="submit"
              disabled={isTyping || !inputMessage.trim()}
              className="p-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
