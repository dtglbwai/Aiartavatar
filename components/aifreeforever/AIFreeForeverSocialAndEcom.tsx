import React, { useState } from 'react';
import { 
  Share2, 
  ShoppingBag, 
  Video, 
  Film, 
  Sparkles, 
  Copy, 
  Check, 
  Tag, 
  Calendar, 
  Layers, 
  CheckCircle2, 
  ShieldCheck, 
  TrendingUp,
  FileCheck
} from 'lucide-react';

export const AIFreeForeverSocialAndEcom: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'youtube' | 'reels' | 'product' | 'etsy' | 'policy'>('youtube');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // YouTube Script State
  const [ytTopic, setYtTopic] = useState('How I Built a $10,000/mo Workflow Using Free AI Tools');
  const [ytStyle, setYtStyle] = useState('High-Energy Storytelling');
  const [ytScript, setYtScript] = useState('');

  // Reels State
  const [reelsTopic, setReelsTopic] = useState('3 Secret Web Utilities Developers Never Share');
  const [reelsOutput, setReelsOutput] = useState('');

  // Product Description State
  const [productName, setProductName] = useState('Ergonomic Magnetic Wireless Mechanical Keyboard');
  const [productFeatures, setProductFeatures] = useState('Hot-swappable switches, 2.4GHz wireless, CNC aluminum frame, 80h battery');
  const [productDesc, setProductDesc] = useState('');

  // Etsy SEO State
  const [etsyItem, setEtsyItem] = useState('Handmade Minimalist Leather Minimalist Wallet');
  const [etsyTitle, setEtsyTitle] = useState('');
  const [etsyTags, setEtsyTags] = useState<string[]>([]);

  // Store Policy State
  const [storeName, setStoreName] = useState('AuraTech Studio');
  const [policyType, setPolicyType] = useState<'refund' | 'shipping' | 'privacy'>('refund');
  const [policyText, setPolicyText] = useState('');

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleGenerateYouTube = () => {
    setYtScript(`
# TrueArtAvatar Video Production Script: "${ytTopic}"
*Style: ${ytStyle} • Target Duration: 8-10 Minutes*

---

### [00:00 - 00:30] ⚡ 3-SECOND HOOK & PROMISE
**(VISUAL: Quick cut B-roll of rapid generation dashboard, intense sound effect)**
"If you are still paying $20 to $50 every single month for bloated AI subscriptions, you are literally throwing your money into a furnace. In this video, I'm showing you the exact TrueArtAvatar FreeHub stack that delivers identical results—with zero sign-ups, zero watermarks, and unlimited generations."

---

### [00:30 - 02:30] 🛠️ PART 1: THE FOUNDATION
**(VISUAL: Screen recording showing TrueArtAvatar ImgGen switching engines)**
"First up, image generation. Most people think pro image synthesis requires a paid token budget. Watch this: we select TrueArtAvatar Flux Pro, paste our prompt with cinematic lighting, and in under 1.5 seconds, we have an 8K render with full commercial usage rights."

---

### [02:30 - 05:00] 💡 PART 2: THE MULTI-MODEL BRAIN
**(VISUAL: Comparing TrueArtAvatar LogicR1 reasoning alongside CodePro code output)**
"Here is where the magic happens. Instead of being locked into a single provider, you can cross-examine responses across TrueArtAvatar OmniCore, CodePro, and LogicR1 to find the optimal code pattern or copy angle."

---

### [05:00 - 07:30] 📈 PART 3: SCALING TO PROFIT
"Once your assets are generated, we feed them into automated distribution pipelines..."

---

### [07:30 - 08:30] 🎯 CALL TO ACTION & THUMBNAIL
- **CTA**: "Subscribe and bookmark the TrueArtAvatar FreeHub tools link below to stop overpaying today."
- **Thumbnail Concept**: Split-screen showing "$120/mo Paid Bills (Red Cross)" vs "100% Free Forever Stack (Green Checkmark)". Bold font: "STOP PAYING!"
    `.trim());
  };

  const handleGenerateReels = () => {
    setReelsOutput(`
🎬 30-Second Vertical Short Script: "${reelsTopic}"

[00:00 - 00:03] HOOK (Visual: Pointing to screen with glitch text):
"Developers are keeping this suite secret, but I'm showing you anyway..."

[00:03 - 00:15] VALUE DROP (Visual: Fast screen zoom on 50+ tool grid):
"It’s called TrueArtAvatar FreeHub. You get unlimited OmniCore, LogicR1, AI humanizer, and Flux image generation without creating an account or entering an email."

[00:15 - 00:25] DEMO (Visual: Clicking generate and showing zero watermark download):
"Zero watermarks. Full commercial rights. Clean UI."

[00:25 - 00:30] CTA:
"Double tap if you hate monthly subscriptions and save this reel before it's gone!"

🏷️ Viral Hashtags:
#WebDev #AItools #FreeAI #DeveloperTools #TechHacks #SoftwareEngineer #CodingLife #ProductivityTools
    `.trim());
  };

  const handleGenerateProduct = () => {
    setProductDesc(`
🔥 ${productName} — Engineered for Precision & Aesthetic Flow

Elevate your desktop setup with the ultimate tactile workstation centerpiece. Crafted with precision CNC aluminum and loaded with responsive hot-swappable switches, this keyboard delivers satisfying acoustic feedback and ultra-low latency wireless connectivity.

✨ WHY YOU'LL LOVE IT:
• Seamless Tri-Mode Wireless: Switch instantly between 2.4GHz ultra-fast gaming mode, multi-device Bluetooth 5.2, or braided Type-C.
• Endless Battery Endurance: Massive internal cell keeps you typing for up to 80 continuous hours without RGB fatigue.
• Acoustic Gasket Dampening: Custom poron foam layers absorb ping and deliver that coveted deep "thock" sound profile with every keystroke.
• Hot-Swappable PCB: Easily swap 3-pin and 5-pin mechanical switches in seconds—no soldering iron required.

📦 WHAT'S IN THE BOX:
- 1x ${productName}
- 1x 2.4GHz Ultra-Low Latency USB Receiver
- 1x Braided USB-C Cable
- 1x Keycap & Switch Puller Tool
- 1x User Manual & 2-Year Warranty Card
    `.trim());
  };

  const handleGenerateEtsy = () => {
    setEtsyTitle(`${etsyItem} - Genuine Full Grain Slim Cardholder, Minimalist EDC Bifold, Personalized Gift for Him, Handmade Leather Goods`);
    setEtsyTags([
      'leather wallet',
      'minimalist wallet',
      'personalized gift',
      'gift for men',
      'slim card holder',
      'edc gear',
      'full grain leather',
      'handmade wallet',
      'mens anniversary',
      'bifold wallet',
      'monogrammed leather',
      'travel wallet',
      'artisan goods'
    ]);
  };

  const handleGeneratePolicy = () => {
    if (policyType === 'refund') {
      setPolicyText(`
${storeName} 30-Day Satisfaction & Return Policy

At ${storeName}, we are dedicated to crafting superior experiences. If you are not completely satisfied with your order, we are here to assist.

1. Eligibility Window: You may initiate a return within 30 calendar days of delivery.
2. Condition Requirements: Items must be unused, in original packaging, and include all bundled accessories and documentation.
3. Rapid Refund Processing: Once received and inspected at our fulfillment center, approved refunds are posted back to your original payment method within 3 to 5 business days.
4. Support: Contact our 24/7 care desk at support@${storeName.toLowerCase().replace(/\s+/g, '')}.com for immediate assistance.
      `.trim());
    } else if (policyType === 'shipping') {
      setPolicyText(`
${storeName} Global Shipping Policy & Tracking Terms

• Order Processing: All orders are dispatched within 24 to 48 hours of confirmation.
• Domestic Delivery: 2-4 business days via expedited courier with real-time GPS tracking.
• International Delivery: 5-8 business days with zero customs delays and prepaid duties.
• Lost in Transit Guarantee: If your package is delayed past 14 business days, we issue an immediate replacement shipment at zero additional cost.
      `.trim());
    } else {
      setPolicyText(`
${storeName} Privacy Statement & Data Protection (GDPR & CCPA Compliant)

We respect your personal privacy. We never monetize, sell, or license customer browsing histories, contact details, or payment credentials to third-party ad brokers. All transactions are protected via 256-bit TLS encryption.
      `.trim());
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-950/70 via-gray-900 to-pink-950/70 border border-purple-800/40 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-400 font-semibold text-xs uppercase tracking-wider">
            <Share2 className="w-4 h-4" />
            <span>Social & E-Commerce Suite • 100% Free Forever</span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            High-Retention Video Scripts, Short Hooks & Storefront SEO
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Everything creators and store owners need to produce high-retention content and high-converting product pages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-gray-900 border border-purple-500/40 text-purple-300 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow">
            <TrendingUp className="w-4 h-4 text-emerald-400" /> High-CTR Algorithms
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-800 pb-3 overflow-x-auto no-scrollbar">
        {[
          { id: 'youtube', label: 'Long-Form Script & Hook', icon: <Video className="w-4 h-4 text-red-400" /> },
          { id: 'reels', label: 'Vertical Reel / Short', icon: <Film className="w-4 h-4 text-pink-400" /> },
          { id: 'product', label: 'E-Commerce Product Copy', icon: <ShoppingBag className="w-4 h-4 text-emerald-400" /> },
          { id: 'etsy', label: 'Store SEO Title & 13 Tags', icon: <Tag className="w-4 h-4 text-orange-400" /> },
          { id: 'policy', label: 'Store Legal Policies', icon: <FileCheck className="w-4 h-4 text-blue-400" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                : 'bg-gray-900 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-800'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: YOUTUBE SCRIPT */}
      {activeTab === 'youtube' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Video Topic & Premise
              </label>
              <textarea
                value={ytTopic}
                onChange={(e) => setYtTopic(e.target.value)}
                rows={3}
                className="w-full p-2.5 bg-black/60 border border-gray-800 focus:border-purple-500 rounded-xl text-xs text-white resize-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Pacing & Tone
              </label>
              <select
                value={ytStyle}
                onChange={(e) => setYtStyle(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              >
                <option>High-Energy Storytelling</option>
                <option>Documentary & Educational</option>
                <option>Tutorial / Step-by-Step</option>
                <option>Case Study & Deep Dive</option>
              </select>
            </div>
            <button
              onClick={handleGenerateYouTube}
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate Full Video Script & Hook</span>
            </button>
          </div>

          <div className="lg:col-span-8 bg-gray-900/90 border border-gray-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-gray-800">
              <span className="text-xs font-bold uppercase tracking-wider text-white">Full Script & Visual Cues</span>
              {ytScript && (
                <button
                  onClick={() => handleCopy('yt', ytScript)}
                  className="px-2.5 py-1 bg-gray-800 text-gray-300 text-xs rounded-lg flex items-center gap-1 hover:bg-gray-700"
                >
                  {copiedKey === 'yt' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'yt' ? 'Copied' : 'Copy Script'}</span>
                </button>
              )}
            </div>
            <div className="p-4 bg-black/60 border border-gray-800 rounded-xl max-h-[460px] overflow-y-auto text-xs sm:text-sm text-gray-200 leading-relaxed font-mono whitespace-pre-wrap">
              {ytScript || 'Click "Generate Full Video Script & Hook" on the left to create a retention-engineered script with timestamped sections, visual directions, and thumbnail concepts.'}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REELS & SHORTS */}
      {activeTab === 'reels' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Vertical Reel / Short Subject
              </label>
              <input
                type="text"
                value={reelsTopic}
                onChange={(e) => setReelsTopic(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              />
            </div>
            <button
              onClick={handleGenerateReels}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow"
            >
              Generate 30-Sec Script & Viral Hashtags
            </button>
          </div>

          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-gray-800">
              <span className="text-xs font-bold uppercase tracking-wider text-white">Reel Script & Hashtags</span>
              {reelsOutput && (
                <button
                  onClick={() => handleCopy('reels', reelsOutput)}
                  className="px-2.5 py-1 bg-gray-800 text-gray-300 text-xs rounded-lg flex items-center gap-1 hover:bg-gray-700"
                >
                  {copiedKey === 'reels' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'reels' ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>
            <div className="p-4 bg-black/60 border border-gray-800 rounded-xl min-h-[200px] text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
              {reelsOutput || 'Click "Generate 30-Sec Script & Viral Hashtags" to craft your short-form video.'}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRODUCT COPY */}
      {activeTab === 'product' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Product Title
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Core Features & Specs (Comma separated)
              </label>
              <textarea
                value={productFeatures}
                onChange={(e) => setProductFeatures(e.target.value)}
                rows={3}
                className="w-full p-2.5 bg-black/60 border border-gray-800 rounded-xl text-xs text-white resize-none"
              />
            </div>
            <button
              onClick={handleGenerateProduct}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow"
            >
              Generate Conversion-Focused Product Page
            </button>
          </div>

          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-gray-800">
              <span className="text-xs font-bold uppercase tracking-wider text-white">Formatted Description</span>
              {productDesc && (
                <button
                  onClick={() => handleCopy('prod', productDesc)}
                  className="px-2.5 py-1 bg-gray-800 text-gray-300 text-xs rounded-lg flex items-center gap-1 hover:bg-gray-700"
                >
                  {copiedKey === 'prod' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'prod' ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>
            <div className="p-4 bg-black/60 border border-gray-800 rounded-xl max-h-[360px] overflow-y-auto text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
              {productDesc || 'Enter product details on the left and click "Generate Conversion-Focused Product Page".'}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ETSY SEO */}
      {activeTab === 'etsy' && (
        <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-5 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Item Concept / Handmade Product Name
              </label>
              <input
                type="text"
                value={etsyItem}
                onChange={(e) => setEtsyItem(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              />
            </div>
            <button
              onClick={handleGenerateEtsy}
              className="py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl shadow"
            >
              Generate 140-Char Title & 13 Tags
            </button>
          </div>

          {etsyTitle && (
            <div className="space-y-4 pt-3 border-t border-gray-800">
              <div className="p-4 bg-black/60 border border-gray-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    Storefront 140-Character Optimized Title ({etsyTitle.length}/140 chars)
                  </span>
                  <button
                    onClick={() => handleCopy('etsy_t', etsyTitle)}
                    className="text-xs text-orange-400 hover:underline flex items-center gap-1"
                  >
                    {copiedKey === 'etsy_t' ? 'Copied' : 'Copy Title'}
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-white font-medium">{etsyTitle}</p>
              </div>

              <div className="p-4 bg-black/60 border border-gray-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    13 High-Volume Search Tags ({etsyTags.length}/13)
                  </span>
                  <button
                    onClick={() => handleCopy('etsy_tags', etsyTags.join(', '))}
                    className="text-xs text-orange-400 hover:underline flex items-center gap-1"
                  >
                    {copiedKey === 'etsy_tags' ? 'Copied' : 'Copy All 13 Tags'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {etsyTags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-gray-800 border border-gray-700 rounded-lg text-xs text-orange-300 font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: LEGAL STORE POLICIES */}
      {activeTab === 'policy' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Store / Brand Name
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                Policy Document Type
              </label>
              <select
                value={policyType}
                onChange={(e) => setPolicyType(e.target.value as any)}
                className="w-full px-3 py-2 bg-black/60 border border-gray-800 rounded-xl text-xs text-white"
              >
                <option value="refund">30-Day Refund & Return Policy</option>
                <option value="shipping">Global Shipping & Tracking Terms</option>
                <option value="privacy">GDPR & CCPA Privacy Statement</option>
              </select>
            </div>
            <button
              onClick={handleGeneratePolicy}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow"
            >
              Generate Compliant Store Policy
            </button>
          </div>

          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-gray-800">
              <span className="text-xs font-bold uppercase tracking-wider text-white">Policy Content</span>
              {policyText && (
                <button
                  onClick={() => handleCopy('policy', policyText)}
                  className="px-2.5 py-1 bg-gray-800 text-gray-300 text-xs rounded-lg flex items-center gap-1 hover:bg-gray-700"
                >
                  {copiedKey === 'policy' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'policy' ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>
            <div className="p-4 bg-black/60 border border-gray-800 rounded-xl min-h-[190px] text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
              {policyText || 'Click "Generate Compliant Store Policy" to generate legal terms tailored to your store name.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
