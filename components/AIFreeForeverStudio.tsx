import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Bot, 
  Image as ImageIcon, 
  PenTool, 
  Share2, 
  GraduationCap, 
  ShoppingBag, 
  Volume2, 
  Wand2, 
  ArrowLeft, 
  Search, 
  LockOpen, 
  ShieldCheck, 
  Zap, 
  ExternalLink, 
  CheckCircle2, 
  Star,
  Layers,
  ArrowRight
} from 'lucide-react';
import { AIFreeCategory, AIToolMeta } from './aifreeforever/types';
import { AIFreeForeverHeader } from './aifreeforever/AIFreeForeverHeader';
import { AIFreeForeverImageGen } from './aifreeforever/AIFreeForeverImageGen';
import { AIFreeForeverChatbots } from './aifreeforever/AIFreeForeverChatbots';
import { AIFreeForeverWritingTools } from './aifreeforever/AIFreeForeverWritingTools';
import { AIFreeForeverSocialAndEcom } from './aifreeforever/AIFreeForeverSocialAndEcom';
import { AIFreeForeverAudioStudio } from './aifreeforever/AIFreeForeverAudioStudio';
import { AIFreeForeverPhotoEditor } from './aifreeforever/AIFreeForeverPhotoEditor';

interface AIFreeForeverStudioProps {
  onBack: () => void;
}

const ALL_AIFREE_TOOLS: AIToolMeta[] = [
  // --- Image Category ---
  {
    id: 'tool-img-gen',
    name: 'AI Image Generator',
    category: 'image',
    description: 'Transform text prompts into high-resolution images with GPT Image 2.5 Flare, Flux 2 Pro & Nano Banana.',
    badge: 'Popular ★',
    iconName: 'image',
    popular: true,
    models: ['Flux 2 Pro', 'GPT Image 2.5', 'Nano Banana'],
    tags: ['text to image', 'flux', 'art', 'photorealistic', 'anime']
  },
  {
    id: 'tool-img-to-img',
    name: 'Image to Image Transformer',
    category: 'image',
    description: 'Upload sketches or photos and apply style transfer with custom prompt denoising weights.',
    badge: 'Creative',
    iconName: 'image',
    models: ['Seedream 5', 'Imagen 4'],
    tags: ['img2img', 'sketch', 'style transfer']
  },
  {
    id: 'tool-prompt-magic',
    name: 'AI Prompt Magic Enhancer',
    category: 'image',
    description: 'Automatically expand simple concepts into 8K cinematic prompt descriptors with lighting parameters.',
    badge: 'Utility',
    iconName: 'sparkles',
    models: ['Gemini 2.5'],
    tags: ['prompt engineering', 'cinema', 'lighting']
  },

  // --- Multi-Model Chat ---
  {
    id: 'tool-chat-gpt5',
    name: 'GPT-5.2 Omni Chat',
    category: 'chat',
    description: 'Flagship multi-modal reasoning and creative conversation with zero sign-up or credit limits.',
    badge: 'Flagship',
    iconName: 'bot',
    popular: true,
    models: ['OpenAI GPT-5.2'],
    tags: ['gpt', 'chat', 'reasoning', 'assistant']
  },
  {
    id: 'tool-chat-claude',
    name: 'Claude 3.7 Sonnet Coding Chat',
    category: 'chat',
    description: 'Precision nuance, algorithmic code debugging, and long-form technical analysis.',
    badge: 'Coding #1',
    iconName: 'bot',
    popular: true,
    models: ['Anthropic Claude 3.7'],
    tags: ['coding', 'typescript', 'architecture']
  },
  {
    id: 'tool-chat-deepseek',
    name: 'DeepSeek R1 Math & Logic',
    category: 'chat',
    description: 'Chain-of-thought open reasoning model specializing in complex math and algorithmic proofs.',
    badge: 'Open Weights',
    iconName: 'bot',
    popular: true,
    models: ['DeepSeek R1'],
    tags: ['math', 'logic', 'chain of thought']
  },
  {
    id: 'tool-chat-grok',
    name: 'Grok 3 Unfiltered Chat',
    category: 'chat',
    description: 'Witty, bold perspectives with zero sanitized corporate fluff for candid insights.',
    badge: 'xAI',
    iconName: 'bot',
    models: ['Grok 3'],
    tags: ['grok', 'humor', 'realtime']
  },

  // --- Writing & Humanizer ---
  {
    id: 'tool-humanizer',
    name: 'AI Text Humanizer & Detector Bypass',
    category: 'writing',
    description: 'Transform robotic AI text into 100% authentic human prose with low perplexity and high burstiness.',
    badge: '100% Pass',
    iconName: 'shield',
    popular: true,
    tags: ['turnitin bypass', 'gptzero', 'humanizer', 'perpelxity']
  },
  {
    id: 'tool-paraphraser',
    name: 'Smart Paraphraser (6 Modes)',
    category: 'writing',
    description: 'Rewrite sentences in Standard, Fluency, Formal, Creative, Shorten, or Expand tones.',
    badge: 'Fast',
    iconName: 'pen',
    tags: ['paraphrase', 'rewrite', 'fluency']
  },
  {
    id: 'tool-blog-generator',
    name: 'Long-Form Blog Post & FAQ Builder',
    category: 'writing',
    description: 'Generate 1,500+ word structured articles with SEO titles, H2/H3 headings, and FAQ schema.',
    badge: 'SEO Rank',
    iconName: 'pen',
    popular: true,
    tags: ['blogging', 'seo content', 'long form']
  },
  {
    id: 'tool-cold-email',
    name: 'High-Conversion Cold Email Pitcher',
    category: 'writing',
    description: 'Craft B2B sales pitches, investor outreach, and partnership proposals with proven hook structures.',
    badge: 'Sales',
    iconName: 'pen',
    tags: ['cold email', 'b2b', 'outreach']
  },
  {
    id: 'tool-essay-builder',
    name: 'Academic Essay & Thesis Outline',
    category: 'writing',
    description: 'Build thesis statements, evidence-backed argument paragraphs, and counter-arguments.',
    badge: 'Academic',
    iconName: 'graduation',
    tags: ['essay', 'thesis', 'research']
  },
  {
    id: 'tool-citation',
    name: 'Citation Generator (APA, MLA, Chicago)',
    category: 'writing',
    description: 'Instant citation references for textbooks, journal papers, and web articles.',
    badge: 'Reference',
    iconName: 'graduation',
    tags: ['citation', 'apa7', 'mla9', 'chicago']
  },

  // --- Social & Video ---
  {
    id: 'tool-yt-script',
    name: 'Viral YouTube Script & Hook Generator',
    category: 'social',
    description: 'Full 8-10 minute retention scripts with 3-second opening hooks, visual cues, and thumbnail ideas.',
    badge: 'Viral',
    iconName: 'share',
    popular: true,
    tags: ['youtube', 'scripts', 'retention']
  },
  {
    id: 'tool-reels-maker',
    name: 'TikTok & Reels 30s Script Generator',
    category: 'social',
    description: 'Punchy 15s/30s/60s short-form scripts with on-screen text overlays and trending hashtag clusters.',
    badge: 'TikTok / IG',
    iconName: 'share',
    tags: ['reels', 'tiktok', 'shorts', 'hashtags']
  },
  {
    id: 'tool-content-calendar',
    name: '30-Day Content Matrix Planner',
    category: 'social',
    description: 'Complete monthly schedule covering daily angles, content formats, and CTA triggers.',
    badge: 'Strategy',
    iconName: 'share',
    tags: ['content plan', 'growth', 'calendar']
  },

  // --- E-Commerce ---
  {
    id: 'tool-shopify-desc',
    name: 'Shopify & Amazon Product Copywriter',
    category: 'ecommerce',
    description: 'Benefit-driven bullet points, sensory marketing prose, and technical specification formatting.',
    badge: 'E-Com',
    iconName: 'shopping',
    tags: ['shopify', 'amazon', 'ecommerce']
  },
  {
    id: 'tool-etsy-seo',
    name: 'Etsy SEO Title & 13 Tags Generator',
    category: 'ecommerce',
    description: 'Generate algorithm-compliant 140-character titles and 13 high-search tags for Etsy shops.',
    badge: 'Etsy 13 Tags',
    iconName: 'shopping',
    popular: true,
    tags: ['etsy', 'handmade', 'tags', 'seo']
  },
  {
    id: 'tool-policies',
    name: 'Store Legal Policies Generator',
    category: 'ecommerce',
    description: 'GDPR-compliant Privacy Statements, 30-Day Return Terms, and Shipping Guarantees.',
    badge: 'Legal',
    iconName: 'shopping',
    tags: ['refund policy', 'shipping', 'privacy']
  },

  // --- Audio & TTS ---
  {
    id: 'tool-tts-voices',
    name: 'Text-to-Speech (10 Flagship Voices)',
    category: 'audio',
    description: 'Natural speech synthesis with Bella, Adam, Nicole, Echo, Sarah, Onyx, Sky, Eric, Nova & Michael.',
    badge: '10 Voices',
    iconName: 'volume',
    popular: true,
    tags: ['text to speech', 'tts', 'voiceover', 'wav export']
  },
  {
    id: 'tool-whisper-stt',
    name: 'Whisper Speech-to-Text Dictation',
    category: 'audio',
    description: 'Real-time microphone voice dictation and speech recognition with automatic punctuation.',
    badge: 'Speech-to-Text',
    iconName: 'volume',
    tags: ['whisper', 'dictation', 'transcribe']
  },

  // --- Photo & Sticker Lab ---
  {
    id: 'tool-bg-remover',
    name: 'AI Background Remover',
    category: 'photo_editor',
    description: 'One-click semantic subject segmentation with transparent PNG export and zero watermark.',
    badge: 'Transparent',
    iconName: 'wand',
    popular: true,
    tags: ['background removal', 'png', 'cutout']
  },
  {
    id: 'tool-upscaler',
    name: 'AI Image Upscaler & Blurry Photo Fixer',
    category: 'photo_editor',
    description: 'Restore blurry vintage photos with 2x and 4x supersampling and texture enhancement.',
    badge: '4X HD',
    iconName: 'wand',
    tags: ['upscale', 'restore', 'sharpen']
  },
  {
    id: 'tool-colorizer',
    name: 'Vintage B&W Photo Colorizer',
    category: 'photo_editor',
    description: 'Infuse authentic vibrant colors, natural skin tones, and foliage into historic photos.',
    badge: 'Colorize',
    iconName: 'wand',
    tags: ['colorizer', 'vintage', 'sepia to color']
  },
  {
    id: 'tool-sticker-maker',
    name: 'AI Transparent Sticker Maker',
    category: 'photo_editor',
    description: 'Generate die-cut transparent PNG stickers with custom white outline border and drop shadow.',
    badge: 'Die-Cut',
    iconName: 'wand',
    tags: ['sticker', 'die cut', 'outline']
  },
];

export const AIFreeForeverStudio: React.FC<AIFreeForeverStudioProps> = ({ onBack }) => {
  const [activeCategory, setActiveCategory] = useState<AIFreeCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);

  // Filter tools based on search and category
  const filteredTools = useMemo(() => {
    return ALL_AIFREE_TOOLS.filter((t) => {
      const matchCat = activeCategory === 'all' || t.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        (t.models && t.models.some((m) => m.toLowerCase().includes(q)));
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  const activeToolObj = useMemo(() => {
    return ALL_AIFREE_TOOLS.find((t) => t.id === selectedToolId);
  }, [selectedToolId]);

  return (
    <div className="min-h-screen bg-black text-gray-100 flex flex-col font-sans">
      {/* Top Navigation Bar with Back Button */}
      <div className="bg-gray-950 border-b border-gray-800 px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-gray-300 hover:text-white rounded-xl border border-gray-800 transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
          <span className="text-gray-600">/</span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <LockOpen className="w-3.5 h-3.5" /> AIFreeForever.com
          </span>
          {activeToolObj && (
            <>
              <span className="text-gray-600">/</span>
              <span className="text-white font-medium truncate max-w-[200px]">
                {activeToolObj.name}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>No Account • No Watermarks • Free Forever</span>
          </span>
          <a
            href="https://aifreeforever.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-white px-2.5 py-1 bg-gray-900 rounded-lg border border-gray-800 hover:border-gray-700 transition-colors"
          >
            <span>aifreeforever.com</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Header with Search & Categories */}
      <AIFreeForeverHeader
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setSelectedToolId(null);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeToolTitle={activeToolObj?.name}
        onResetTool={() => setSelectedToolId(null)}
      />

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-8">
        {/* If a dedicated category is selected, or a specific tool is active, render its workspace */}
        {selectedToolId === 'tool-img-gen' ||
        selectedToolId === 'tool-img-to-img' ||
        selectedToolId === 'tool-prompt-magic' ||
        (activeCategory === 'image' && !selectedToolId) ? (
          <AIFreeForeverImageGen />
        ) : selectedToolId?.startsWith('tool-chat') ||
          (activeCategory === 'chat' && !selectedToolId) ? (
          <AIFreeForeverChatbots />
        ) : selectedToolId === 'tool-humanizer' ||
          selectedToolId === 'tool-paraphraser' ||
          selectedToolId === 'tool-blog-generator' ||
          selectedToolId === 'tool-cold-email' ||
          selectedToolId === 'tool-essay-builder' ||
          selectedToolId === 'tool-citation' ||
          ((activeCategory === 'writing' || activeCategory === 'student') && !selectedToolId) ? (
          <AIFreeForeverWritingTools />
        ) : selectedToolId?.startsWith('tool-yt') ||
          selectedToolId === 'tool-reels-maker' ||
          selectedToolId === 'tool-content-calendar' ||
          selectedToolId?.startsWith('tool-shopify') ||
          selectedToolId === 'tool-etsy-seo' ||
          selectedToolId === 'tool-policies' ||
          ((activeCategory === 'social' || activeCategory === 'ecommerce') && !selectedToolId) ? (
          <AIFreeForeverSocialAndEcom />
        ) : selectedToolId === 'tool-tts-voices' ||
          selectedToolId === 'tool-whisper-stt' ||
          (activeCategory === 'audio' && !selectedToolId) ? (
          <AIFreeForeverAudioStudio />
        ) : selectedToolId === 'tool-bg-remover' ||
          selectedToolId === 'tool-upscaler' ||
          selectedToolId === 'tool-colorizer' ||
          selectedToolId === 'tool-sticker-maker' ||
          (activeCategory === 'photo_editor' && !selectedToolId) ? (
          <AIFreeForeverPhotoEditor />
        ) : (
          /* Directory View: Grid of all tools */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  <span>Free AI Tools Directory</span>
                  <span className="text-xs bg-gray-800 text-gray-300 font-mono px-2 py-0.5 rounded-full border border-gray-700">
                    {filteredTools.length} Available
                  </span>
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Click any tool to launch directly with zero account creation or paywall barriers.
                </p>
              </div>

              {/* Quick Jump Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setSelectedToolId('tool-img-gen')}
                  className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Launch Image Gen</span>
                </button>
                <button
                  onClick={() => setSelectedToolId('tool-chat-gpt5')}
                  className="px-3 py-1.5 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/40 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Launch Multi-Chat</span>
                </button>
                <button
                  onClick={() => setSelectedToolId('tool-humanizer')}
                  className="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/40 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>Launch Humanizer</span>
                </button>
              </div>
            </div>

            {/* Tools Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTools.map((tool) => (
                <div
                  key={tool.id}
                  onClick={() => setSelectedToolId(tool.id)}
                  className="group relative bg-gray-900/80 hover:bg-gray-800/90 border border-gray-800 hover:border-emerald-500/50 rounded-2xl p-5 cursor-pointer transition-all duration-200 shadow-md hover:shadow-emerald-500/10 hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gray-800 group-hover:bg-emerald-500/20 group-hover:text-emerald-400 border border-gray-700 group-hover:border-emerald-500/40 flex items-center justify-center text-gray-300 transition-colors">
                        {tool.category === 'image' && <ImageIcon className="w-5 h-5" />}
                        {tool.category === 'chat' && <Bot className="w-5 h-5" />}
                        {tool.category === 'writing' && <PenTool className="w-5 h-5" />}
                        {tool.category === 'social' && <Share2 className="w-5 h-5" />}
                        {tool.category === 'student' && <GraduationCap className="w-5 h-5" />}
                        {tool.category === 'ecommerce' && <ShoppingBag className="w-5 h-5" />}
                        {tool.category === 'audio' && <Volume2 className="w-5 h-5" />}
                        {tool.category === 'photo_editor' && <Wand2 className="w-5 h-5" />}
                      </div>

                      {tool.badge && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          {tool.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors mb-1.5 flex items-center gap-1.5">
                      <span>{tool.name}</span>
                    </h3>

                    <p className="text-xs text-gray-400 leading-relaxed mb-4">
                      {tool.description}
                    </p>
                  </div>

                  <div>
                    {/* Models or tags */}
                    {tool.models && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {tool.models.map((m) => (
                          <span
                            key={m}
                            className="text-[9px] px-2 py-0.5 rounded bg-gray-950 border border-gray-800 text-gray-400 font-mono"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-3 border-t border-gray-800/70 flex items-center justify-between text-xs text-gray-400 group-hover:text-emerald-400 transition-colors">
                      <span className="font-semibold text-[11px] uppercase tracking-wider">
                        Launch Free Tool
                      </span>
                      <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Platform Architecture & Philosophy Footer */}
        <section className="bg-gray-900/60 border border-gray-800/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              AIFreeForever Core Philosophy & Technical Workflow Architecture
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-300 leading-relaxed">
            <div className="space-y-1.5">
              <h4 className="font-bold text-white flex items-center gap-1.5">
                <LockOpen className="w-4 h-4 text-emerald-400" /> 100% Free Forever Guarantee
              </h4>
              <p className="text-gray-400">
                AIFreeForever eliminates artificial friction. There are no credit cards, registration forms, email verification delays, or daily generation throttles.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="font-bold text-white flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-teal-400" /> Multi-Model Synthesis
              </h4>
              <p className="text-gray-400">
                Instead of vendor lock-in, workflows dynamically route tasks to optimal engines: GPT-5.2 for reasoning, Claude 3.7 for coding, DeepSeek R1 for logic, and Flux 2 for art.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" /> Zero Watermarks & Commercial Rights
              </h4>
              <p className="text-gray-400">
                All generated images, voiceover audio files, scripts, and product descriptions belong 100% to the creator with unrestricted commercial licensing.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
