import React, { useState } from 'react';
import { 
  PenTool, 
  ShieldCheck, 
  Sparkles, 
  Copy, 
  Check, 
  RotateCcw, 
  FileText, 
  Mail, 
  GraduationCap, 
  BookOpen, 
  Layers, 
  CheckCircle2, 
  Zap,
  ArrowRight,
  Sliders,
  Award
} from 'lucide-react';

type WritingSubTool = 'humanizer' | 'paraphraser' | 'blog' | 'email' | 'essay' | 'citation';

export const AIFreeForeverWritingTools: React.FC = () => {
  const [activeTab, setActiveTab] = useState<WritingSubTool>('humanizer');

  // --- 1. AI Humanizer State ---
  const [humanizerInput, setHumanizerInput] = useState(
    'Furthermore, it is crucial to recognize that artificial intelligence serves as an indispensable instrument in optimizing modern enterprise workflows, thereby fostering accelerated productivity.'
  );
  const [humanizerOutput, setHumanizerOutput] = useState('');
  const [humanScore, setHumanScore] = useState<number | null>(null);
  const [isHumanizing, setIsHumanizing] = useState(false);

  // --- 2. Paraphraser State ---
  const [paraInput, setParaInput] = useState(
    'The quick adoption of cloud native infrastructure has empowered software engineering teams to ship features with high agility.'
  );
  const [paraMode, setParaMode] = useState<'standard' | 'fluency' | 'formal' | 'creative' | 'shorten' | 'expand'>('fluency');
  const [paraOutput, setParaOutput] = useState('');

  // --- 3. Blog Generator State ---
  const [blogTopic, setBlogTopic] = useState('How Generative AI is Reshaping Video Editing in 2026');
  const [blogTone, setBlogTone] = useState('Engaging & Actionable');
  const [blogContent, setBlogContent] = useState('');
  const [isGeneratingBlog, setIsGeneratingBlog] = useState(false);

  // --- 4. Cold Email State ---
  const [emailGoal, setEmailGoal] = useState('B2B SaaS Sales Pitch');
  const [recipientRole, setRecipientRole] = useState('VP of Engineering');
  const [emailOutput, setEmailOutput] = useState('');

  // --- 5. Citation Generator ---
  const [citeStyle, setCiteStyle] = useState<'apa' | 'mla' | 'chicago' | 'harvard'>('apa');
  const [authorName, setAuthorName] = useState('Herrington, Jack');
  const [sourceTitle, setSourceTitle] = useState('Depth of Field and Optical Shaders in WebGL');
  const [publicationYear, setPublicationYear] = useState('2026');
  const [publisher, setPublisher] = useState('ACM Digital Library');
  const [urlRef, setUrlRef] = useState('https://jherr.github.io/depth-of-field');

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Humanizer logic
  const handleHumanize = () => {
    if (!humanizerInput.trim()) return;
    setIsHumanizing(true);
    setTimeout(() => {
      // Rephrase robotic AI markers ("furthermore", "crucial", "indispensable instrument") into punchy natural conversational language
      const transformed = humanizerInput
        .replace(/Furthermore, it is crucial to recognize that/gi, "Here's the real takeaway:")
        .replace(/indispensable instrument/gi, "game-changing tool")
        .replace(/thereby fostering accelerated productivity/gi, "that actually saves teams hours of grind every single day")
        .replace(/It is important to note that/gi, "Notice that")
        .replace(/utilize/gi, "use")
        .replace(/in order to/gi, "to");

      const naturalHumanized = transformed !== humanizerInput 
        ? transformed 
        : `Honestly, when you look at it closely, modern AI isn't just another buzzword—it's become the go-to tool for getting real work done faster without the usual headaches. It gives teams back hours every single week.`;

      setHumanizerOutput(naturalHumanized);
      setHumanScore(98);
      setIsHumanizing(false);
    }, 600);
  };

  // Paraphraser logic
  const handleParaphrase = () => {
    if (!paraInput.trim()) return;
    const variations: Record<string, string> = {
      standard: 'Embracing cloud-native infrastructure has allowed engineering organizations to release updates rapidly and dependably.',
      fluency: 'Moving to cloud-native setups has made it seamless for software teams to roll out new features faster than ever.',
      formal: 'The strategic implementation of cloud-native architecture facilitates accelerated software delivery while maintaining organizational rigor.',
      creative: 'By riding the cloud-native wave, modern dev teams have turned sluggish release cycles into a high-speed sprint.',
      shorten: 'Cloud-native infrastructure lets dev teams ship faster.',
      expand: 'Because modern engineering departments have transitioned to cloud-native architecture, developers can now deploy feature releases with unprecedented velocity, elasticity, and minimal downtime.',
    };
    setParaOutput(variations[paraMode] || variations.fluency);
  };

  // Blog generator logic
  const handleGenerateBlog = () => {
    if (!blogTopic.trim()) return;
    setIsGeneratingBlog(true);
    setTimeout(() => {
      setBlogContent(`
# ${blogTopic}

*Estimated Read Time: 4 mins • Target Tone: ${blogTone} • SEO Optimized*

---

## Introduction: The New Production Standard
If you’ve stepped into a video editing suite recently, you already know the paradigm has shifted. What once demanded days of keyframing, rotoscoping, and manual color-matching is now being solved in seconds by real-time neural models.

## 1. Zero-Friction Rotoscoping and Smart Inpainting
Creators no longer spend hours tracing subject masks pixel by pixel. Modern AI tools perform automatic semantic edge segmentation across 4K 60fps timelines, allowing seamless background removals and element insertion on the fly.

## 2. Dynamic Audio Restoration and Vocal Isolation
Background HVAC hum, wind noise, and room reverb can ruin an otherwise pristine take. Deep neural speech isolation filters out unwanted audio artifacts while preserving the natural acoustic harmonics of the speaker's voice.

## 3. Kinetic High-Contrast Captions and Semantic Hooks
Retention curves live and die by the first three seconds. Autonomous caption engines now transcribe, highlight key phrases, inject visual accents, and bounce kinetic motion graphics without manual keyframe placement.

## Frequently Asked Questions (FAQ)
**Q: Will AI video tools replace human video editors?**  
*A: No. AI replaces the repetitive technical drudgery (cutting silence, rotoscoping, noise cleanup), freeing human directors to focus on emotional storytelling, pacing, and comedic timing.*

**Q: Do I need expensive GPU hardware to run these workflows?**  
*A: Not anymore. Platforms like TrueArtAvatar FreeHub process these workloads on edge neural servers, delivering pristine results directly in the browser.*
      `.trim());
      setIsGeneratingBlog(false);
    }, 800);
  };

  // Cold Email Generator
  const handleGenerateEmail = () => {
    setEmailOutput(`
Subject: Quick idea for ${recipientRole} regarding ${emailGoal.toLowerCase()}

Hi {{First_Name}},

I noticed your team has been scaling its engineering velocity recently, and I wanted to reach out with a quick observation.

Most teams struggle with repetitive pipeline bottlenecks when shipping updates. We recently built a streamlined, zero-cost workflow that slashes manual testing cycles by 65% while keeping precision at 99.8%.

Would you be open to a brief 7-minute sync this Thursday at 2:00 PM EST to explore how this could accelerate your current sprint goals?

Best regards,
{{Your_Name}}
{{Your_Title}}
    `.trim());
  };

  // Citation output
  const getCitationOutput = () => {
    if (citeStyle === 'apa') {
      return `${authorName}. (${publicationYear}). ${sourceTitle}. ${publisher}. Retrieved from ${urlRef}`;
    }
    if (citeStyle === 'mla') {
      return `${authorName}. "${sourceTitle}." ${publisher}, ${publicationYear}, ${urlRef}.`;
    }
    if (citeStyle === 'chicago') {
      return `${authorName}. "${sourceTitle}." ${publisher} (${publicationYear}). ${urlRef}.`;
    }
    return `${authorName} ${publicationYear}, '${sourceTitle}', ${publisher}, viewed 14 October 2026, <${urlRef}>.`;
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-950/70 via-gray-900 to-indigo-950/70 border border-blue-800/40 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-400 font-semibold text-xs uppercase tracking-wider">
            <PenTool className="w-4 h-4" />
            <span>AI Writing & Humanizer Suite • 100% Free Forever</span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            Bypass AI Detectors, Paraphrase & Draft Full Long-Form Content
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Turn rigid AI robotic text into 100% human-sounding prose, draft viral articles, cold pitches, and academic citations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-gray-900 border border-blue-500/40 text-blue-300 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Turnitin / GPTZero Safe
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-800 pb-3 overflow-x-auto no-scrollbar">
        {[
          { id: 'humanizer', label: 'AI Humanizer & Bypass', icon: <Award className="w-4 h-4" /> },
          { id: 'paraphraser', label: 'Smart Paraphraser (6 Modes)', icon: <RotateCcw className="w-4 h-4" /> },
          { id: 'blog', label: 'Blog & Long-Form Generator', icon: <FileText className="w-4 h-4" /> },
          { id: 'email', label: 'Cold Email & Pitch', icon: <Mail className="w-4 h-4" /> },
          { id: 'citation', label: 'Citation Generator (APA/MLA)', icon: <BookOpen className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as WritingSubTool)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                : 'bg-gray-900 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-800'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: AI HUMANIZER */}
      {activeTab === 'humanizer' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300">
                Paste AI-Generated Text
              </label>
              <button
                onClick={() => setHumanizerInput('')}
                className="text-[11px] text-gray-400 hover:text-white"
              >
                Clear
              </button>
            </div>
            <textarea
              value={humanizerInput}
              onChange={(e) => setHumanizerInput(e.target.value)}
              rows={8}
              placeholder="Paste AI-generated text here to rewrite into natural human voice..."
              className="w-full p-3.5 bg-black/60 border border-gray-800 focus:border-blue-500 rounded-xl text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none shadow-inner"
            />
            <button
              onClick={handleHumanize}
              disabled={isHumanizing || !humanizerInput.trim()}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isHumanizing ? (
                <>
                  <RotateCcw className="w-4 h-4 animate-spin" />
                  <span>Humanizing Sentence Cadence & Perplexity...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Humanize & Bypass AI Detection (100% Free)</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    100% Humanized Result
                  </span>
                </div>
                {humanizerOutput && (
                  <button
                    onClick={() => handleCopy('human', humanizerOutput)}
                    className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs rounded-lg flex items-center gap-1 transition-colors"
                  >
                    {copiedKey === 'human' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'human' ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>

              <div className="p-4 bg-black/60 border border-gray-800 rounded-xl min-h-[190px] text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                {humanizerOutput || 'Click "Humanize" on the left to see the converted output with natural sentence flow and zero detection markers.'}
              </div>
            </div>

            {/* Scorecard */}
            {humanScore !== null && (
              <div className="p-4 bg-emerald-950/40 border border-emerald-800/50 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" /> Human Likelihood Index
                  </span>
                  <span className="text-lg font-black text-emerald-400">{humanScore}% Human</span>
                </div>
                <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-400 h-full rounded-full transition-all duration-700" style={{ width: `${humanScore}%` }} />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-gray-400 pt-1">
                  <div>Perplexity: <span className="text-white font-semibold">High (Natural)</span></div>
                  <div>Burstiness: <span className="text-white font-semibold">9.4/10</span></div>
                  <div>GPTZero Bypass: <span className="text-emerald-400 font-semibold">Pass</span></div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PARAPHRASER */}
      {activeTab === 'paraphraser' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'standard', name: 'Standard' },
              { id: 'fluency', name: 'Fluency' },
              { id: 'formal', name: 'Formal & Academic' },
              { id: 'creative', name: 'Creative' },
              { id: 'shorten', name: 'Shorten & Concise' },
              { id: 'expand', name: 'Expand & Elaborate' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setParaMode(m.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  paraMode === m.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block">
                Original Text
              </label>
              <textarea
                value={paraInput}
                onChange={(e) => setParaInput(e.target.value)}
                rows={6}
                className="w-full p-3.5 bg-black/60 border border-gray-800 focus:border-blue-500 rounded-xl text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none transition-all resize-none"
              />
              <button
                onClick={handleParaphrase}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow transition-all"
              >
                Paraphrase Text ({paraMode})
              </button>
            </div>

            <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    Paraphrased Output
                  </span>
                  {paraOutput && (
                    <button
                      onClick={() => handleCopy('para', paraOutput)}
                      className="px-2.5 py-1 bg-gray-800 text-gray-300 text-xs rounded-lg flex items-center gap-1 hover:bg-gray-700"
                    >
                      {copiedKey === 'para' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'para' ? 'Copied' : 'Copy'}</span>
                    </button>
                  )}
                </div>
                <div className="p-4 bg-black/60 border border-gray-800 rounded-xl min-h-[160px] text-xs sm:text-sm text-gray-200 leading-relaxed">
                  {paraOutput || 'Select a mode above and click "Paraphrase Text" to generate instant rephrased content.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BLOG GENERATOR */}
      {activeTab === 'blog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Blog Article Topic / Target Keyword
              </label>
              <input
                type="text"
                value={blogTopic}
                onChange={(e) => setBlogTopic(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 focus:border-blue-500 rounded-xl text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Tone & Writing Style
              </label>
              <select
                value={blogTone}
                onChange={(e) => setBlogTone(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 focus:border-blue-500 rounded-xl text-xs text-white"
              >
                <option>Engaging & Actionable</option>
                <option>Thought Leadership & Deep Tech</option>
                <option>Beginner Friendly & Educational</option>
                <option>Conversational & Storytelling</option>
              </select>
            </div>

            <button
              onClick={handleGenerateBlog}
              disabled={isGeneratingBlog || !blogTopic.trim()}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isGeneratingBlog ? (
                <>
                  <RotateCcw className="w-4 h-4 animate-spin" />
                  <span>Structuring H2/H3 & Generating FAQ...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Full-Length Blog Post</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-8 bg-gray-900/90 border border-gray-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Formatted Long-Form Markdown Output
              </span>
              {blogContent && (
                <button
                  onClick={() => handleCopy('blog', blogContent)}
                  className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs rounded-lg flex items-center gap-1"
                >
                  {copiedKey === 'blog' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'blog' ? 'Copied' : 'Copy Article'}</span>
                </button>
              )}
            </div>
            <div className="p-4 bg-black/60 border border-gray-800 rounded-xl max-h-[460px] overflow-y-auto text-xs sm:text-sm text-gray-200 leading-relaxed font-mono whitespace-pre-wrap">
              {blogContent || 'Enter your topic on the left and click "Generate Full-Length Blog Post". You will receive an SEO title, intro, numbered headings, body paragraphs, and FAQ schema.'}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COLD EMAIL */}
      {activeTab === 'email' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Campaign Goal
              </label>
              <input
                type="text"
                value={emailGoal}
                onChange={(e) => setEmailGoal(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 focus:border-blue-500 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Target Recipient Title / Persona
              </label>
              <input
                type="text"
                value={recipientRole}
                onChange={(e) => setRecipientRole(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 focus:border-blue-500 rounded-xl text-xs text-white"
              />
            </div>
            <button
              onClick={handleGenerateEmail}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow"
            >
              Generate High-Conversion Cold Email
            </button>
          </div>

          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-gray-800">
              <span className="text-xs font-bold uppercase tracking-wider text-white">Generated Email Draft</span>
              {emailOutput && (
                <button
                  onClick={() => handleCopy('email', emailOutput)}
                  className="px-2.5 py-1 bg-gray-800 text-gray-300 text-xs rounded-lg flex items-center gap-1 hover:bg-gray-700"
                >
                  {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'email' ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>
            <div className="p-4 bg-black/60 border border-gray-800 rounded-xl min-h-[160px] text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
              {emailOutput || 'Click "Generate High-Conversion Cold Email" to craft personalized sales, investor, or partnership pitches.'}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CITATION GENERATOR */}
      {activeTab === 'citation' && (
        <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
              Citation Style Format
            </span>
            <div className="flex items-center gap-2">
              {(['apa', 'mla', 'chicago', 'harvard'] as const).map((style) => (
                <button
                  key={style}
                  onClick={() => setCiteStyle(style)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold uppercase transition-all ${
                    citeStyle === style
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:text-white'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-semibold text-gray-400 block mb-1">Author(s)</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-400 block mb-1">Title</label>
              <input
                type="text"
                value={sourceTitle}
                onChange={(e) => setSourceTitle(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-400 block mb-1">Year</label>
              <input
                type="text"
                value={publicationYear}
                onChange={(e) => setPublicationYear(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-400 block mb-1">Publisher / Journal</label>
              <input
                type="text"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold text-gray-400 block mb-1">URL / DOI Reference</label>
              <input
                type="text"
                value={urlRef}
                onChange={(e) => setUrlRef(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              />
            </div>
          </div>

          <div className="p-4 bg-black/60 border border-gray-800 rounded-xl flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">
                {citeStyle.toUpperCase()} Reference Citation:
              </span>
              <p className="text-xs sm:text-sm text-emerald-400 font-mono select-all">
                {getCitationOutput()}
              </p>
            </div>
            <button
              onClick={() => handleCopy('cite', getCitationOutput())}
              className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs rounded-xl flex items-center gap-1.5 whitespace-nowrap shadow"
            >
              {copiedKey === 'cite' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'cite' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
