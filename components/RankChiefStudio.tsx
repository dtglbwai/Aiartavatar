import React, { useState } from 'react';
import { ChatMode } from '../types';

interface RankChiefStudioProps {
  onBack?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToFacelessRecipe?: () => void;
  onNavigateToCommandLine?: () => void;
  onNavigateToRemotion?: () => void;
}

export type RankChiefTab =
  | 'audit_engine'
  | 'onpage_content'
  | 'keyword_tracker'
  | 'backlinks_authority'
  | 'local_seo'
  | 'youtube_seo'
  | 'ppc_roi'
  | 'client_reports';

export interface AuditCheckItem {
  id: string;
  category: 'Technical' | 'Performance' | 'On-Page' | 'Security' | 'Mobile';
  name: string;
  status: 'passed' | 'warning' | 'critical';
  score: number;
  details: string;
  recommendation: string;
}

export interface KeywordMetric {
  keyword: string;
  volume: string;
  difficulty: number; // 0-100
  cpc: string;
  intent: 'Commercial' | 'Informational' | 'Transactional' | 'Navigational';
  currentRank: number;
  previousRank: number;
  serpFeatures: string[];
}

export interface BacklinkItem {
  domain: string;
  pageUrl: string;
  da: number;
  anchorText: string;
  type: 'Dofollow' | 'Nofollow';
  spamScore: number;
  firstSeen: string;
}

export const RankChiefStudio: React.FC<RankChiefStudioProps> = ({
  onBack,
  onNavigateToYouTube,
  onNavigateToFacelessRecipe,
  onNavigateToCommandLine,
  onNavigateToRemotion,
}) => {
  const [activeTab, setActiveTab] = useState<RankChiefTab>('audit_engine');

  // Global Website Audit State
  const [targetUrl, setTargetUrl] = useState<string>('https://trueartavatar.app');
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditProgress, setAuditProgress] = useState<number>(100);
  const [auditStatusMsg, setAuditStatusMsg] = useState<string | null>(null);

  // Overall Score
  const [healthScore, setHealthScore] = useState<number>(92);

  // Technical Audit Checklist
  const [auditItems, setAuditItems] = useState<AuditCheckItem[]>([
    {
      id: 'aud-1',
      category: 'Technical',
      name: 'SSL / HTTPS Security & HSTS Protocol',
      status: 'passed',
      score: 100,
      details: 'Valid 2048-bit TLS 1.3 certificate detected. All HTTP requests redirect cleanly to HTTPS with HSTS header enabled.',
      recommendation: 'Maintained optimal security standard.',
    },
    {
      id: 'aud-2',
      category: 'Performance',
      name: 'Core Web Vitals (LCP, FID, CLS, TTFB)',
      status: 'passed',
      score: 94,
      details: 'Largest Contentful Paint (LCP) is 1.1s (Good < 2.5s). First Input Delay (FID) is 12ms. Cumulative Layout Shift (CLS) is 0.02.',
      recommendation: 'Server responds in under 180ms TTFB via Edge CDN.',
    },
    {
      id: 'aud-3',
      category: 'On-Page',
      name: 'Canonical URL & Canonicalization',
      status: 'passed',
      score: 100,
      details: 'Self-referencing canonical tag present on index and internal pages. No duplicate parameter variants indexed.',
      recommendation: 'Preserve cross-domain canonical rules when republishing.',
    },
    {
      id: 'aud-4',
      category: 'Technical',
      name: 'XML Sitemap & Robots.txt Directives',
      status: 'passed',
      score: 100,
      details: 'robots.txt properly configured with clean Disallow paths and explicit sitemap reference. XML sitemap has 142 indexed clean URLs.',
      recommendation: 'Resubmit sitemap ping on weekly batch updates.',
    },
    {
      id: 'aud-5',
      category: 'On-Page',
      name: 'Schema.org JSON-LD Structured Data',
      status: 'warning',
      score: 82,
      details: 'Organization and WebSite schemas detected. FAQPage and BreadcrumbList schemas are missing on deep service landing pages.',
      recommendation: 'Inject FAQPage and LocalBusiness schema to trigger SERP rich snippets.',
    },
    {
      id: 'aud-6',
      category: 'Mobile',
      name: 'Mobile-Friendly Responsive Viewport & Tap Targets',
      status: 'passed',
      score: 98,
      details: '100% responsive fluid layout. Touch targets meet 48x48px minimum guidelines. Zero horizontal scroll overflow.',
      recommendation: 'Fully compliant with Search Engine Mobile-First Indexing.',
    },
    {
      id: 'aud-7',
      category: 'On-Page',
      name: 'Heading Structure (H1, H2, H3) & Keyword Density',
      status: 'passed',
      score: 90,
      details: 'Exactly 1 H1 tag per page. H2/H3 hierarchy follows semantic content structure. Focus keyword density is 1.8% (ideal range 1.2% - 2.5%).',
      recommendation: 'Add 2 LSI secondary semantic entities to subheadings.',
    },
    {
      id: 'aud-8',
      category: 'Performance',
      name: 'Image Optimization & Next-Gen Formats (WebP / AVIF)',
      status: 'warning',
      score: 78,
      details: '3 hero banner images are 850KB PNG files without lazy-loading attributes.',
      recommendation: 'Convert images to WebP/AVIF and add loading="lazy" decoding="async".',
    },
  ]);

  // On-Page Meta Tag Optimizer State
  const [metaTitle, setMetaTitle] = useState<string>('TrueArtAvatar RankSEO • Digital Marketing & SEO Growth Suite');
  const [metaDescription, setMetaDescription] = useState<string>('Supercharge your search rankings, organic traffic, and conversion revenue with TrueArtAvatar RankSEO. Full-stack Technical SEO, Content Strategy, PPC & Authority Building.');
  const [metaSlug, setMetaSlug] = useState<string>('services/seo-growth-optimization');
  const [focusKeyword, setFocusKeyword] = useState<string>('Digital Marketing SEO Suite');
  const [schemaType, setSchemaType] = useState<'Organization' | 'LocalBusiness' | 'FAQPage' | 'Article' | 'Recipe'>('LocalBusiness');

  // Keyword Research & Rank Tracker State
  const [keywordQuery, setKeywordQuery] = useState<string>('SEO agency India');
  const [keywordsList, setKeywordsList] = useState<KeywordMetric[]>([
    {
      keyword: 'digital marketing services in india',
      volume: '33,100/mo',
      difficulty: 48,
      cpc: '$2.40',
      intent: 'Commercial',
      currentRank: 3,
      previousRank: 6,
      serpFeatures: ['Featured Snippet', 'Local 3-Pack', 'People Also Ask'],
    },
    {
      keyword: 'technical seo audit agency',
      volume: '14,800/mo',
      difficulty: 42,
      cpc: '$4.15',
      intent: 'Transactional',
      currentRank: 1,
      previousRank: 2,
      serpFeatures: ['Site Links', 'Reviews Rating'],
    },
    {
      keyword: 'video channel seo optimization services',
      volume: '18,200/mo',
      difficulty: 36,
      cpc: '$1.85',
      intent: 'Commercial',
      currentRank: 2,
      previousRank: 5,
      serpFeatures: ['Video Carousel', 'Top Stories'],
    },
    {
      keyword: 'local seo business profile ranking',
      volume: '22,400/mo',
      difficulty: 39,
      cpc: '$3.10',
      intent: 'Commercial',
      currentRank: 4,
      previousRank: 7,
      serpFeatures: ['Local Pack Map', 'Knowledge Panel'],
    },
    {
      keyword: 'faceless video automation recipes',
      volume: '27,500/mo',
      difficulty: 31,
      cpc: '$1.20',
      intent: 'Informational',
      currentRank: 1,
      previousRank: 1,
      serpFeatures: ['Shorts Grid', 'Featured Video'],
    },
    {
      keyword: 'b2b lead generation ppc advertising',
      volume: '12,900/mo',
      difficulty: 54,
      cpc: '$6.50',
      intent: 'Transactional',
      currentRank: 5,
      previousRank: 9,
      serpFeatures: ['Sponsored Ads', 'Site Links'],
    },
  ]);

  // Backlink & Authority Profile
  const [domainAuthority, setDomainAuthority] = useState<number>(64);
  const [pageAuthority, setPageAuthority] = useState<number>(58);
  const [spamScore, setSpamScore] = useState<number>(1);
  const [totalBacklinks, setTotalBacklinks] = useState<string>('48,290');
  const [referringDomains, setReferringDomains] = useState<string>('1,420');
  const [dofollowRatio, setDofollowRatio] = useState<number>(86);

  const [backlinks, setBacklinks] = useState<BacklinkItem[]>([
    {
      domain: 'techpress-editorial.org',
      pageUrl: 'https://techpress-editorial.org/growth-marketing-tools-2026',
      da: 92,
      anchorText: 'TrueArtAvatar RankSEO Growth Suite',
      type: 'Dofollow',
      spamScore: 1,
      firstSeen: '2025-11-12',
    },
    {
      domain: 'growthplaybook.io',
      pageUrl: 'https://blog.growthplaybook.io/marketing/organic-traffic-strategies',
      da: 93,
      anchorText: 'technical SEO platform',
      type: 'Dofollow',
      spamScore: 0,
      firstSeen: '2025-12-04',
    },
    {
      domain: 'searchjournal.net',
      pageUrl: 'https://searchjournal.net/local-seo-ranking-factors',
      da: 89,
      anchorText: 'Local business profile ranking',
      type: 'Dofollow',
      spamScore: 1,
      firstSeen: '2026-01-18',
    },
    {
      domain: 'creatorpress.blog',
      pageUrl: 'https://creatorpress.blog/viral-faceless-video-seo-hacks',
      da: 95,
      anchorText: 'Culinary shorts automation',
      type: 'Nofollow',
      spamScore: 2,
      firstSeen: '2026-02-01',
    },
  ]);

  // Local SEO State
  const [businessName, setBusinessName] = useState<string>('TrueArtAvatar RankSEO Studio');
  const [businessAddress, setBusinessAddress] = useState<string>('Sector 62, Cyber Park, Noida, Uttar Pradesh 201309, India');
  const [businessPhone, setBusinessPhone] = useState<string>('+91 98765 43210');
  const [businessCategory, setBusinessCategory] = useState<string>('Marketing Agency / SEO Consultant');
  const [napConsistency, setNapConsistency] = useState<number>(98);

  // PPC & Ad Angles State
  const [adBudgetMonthly, setAdBudgetMonthly] = useState<number>(2500);
  const [adAvgCpc, setAdAvgCpc] = useState<number>(2.2);
  const [adConvRate, setAdConvRate] = useState<number>(4.5);
  const [adAvgDealValue, setAdAvgDealValue] = useState<number>(1200);

  // YouTube SEO Hook Tool
  const [ytVideoTitle, setYtVideoTitle] = useState<string>('Smoky Butter Chicken with 100-Year-Old Charcoal Dhungar Secret');
  const [ytGeneratedTags, setYtGeneratedTags] = useState<string[]>([
    '#ButterChicken',
    '#OldDelhiRecipe',
    '#StreetFoodIndia',
    '#IndianRecipes',
    '#CookingShorts',
    '#FoodieHack',
    '#DesiFood',
    '#ChickenMakhani',
  ]);

  // Copy Feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Trigger Live Audit Simulation
  const handleRunAudit = () => {
    if (!targetUrl) return;
    setIsAuditing(true);
    setAuditProgress(15);
    setAuditStatusMsg('Connecting to HTTP/3 server and inspecting SSL TLS certificate...');

    setTimeout(() => {
      setAuditProgress(45);
      setAuditStatusMsg('Executing Headless Performance & Core Web Vitals audit...');
      setTimeout(() => {
        setAuditProgress(80);
        setAuditStatusMsg('Parsing DOM tree, Schema.org microdata, heading hierarchy, and robots.txt directives...');
        setTimeout(() => {
          setAuditProgress(100);
          setIsAuditing(false);
          setAuditStatusMsg(null);
          setHealthScore(94);
        }, 800);
      }, 700);
    }, 600);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Schema Generator JSON
  const generateSchemaJson = () => {
    if (schemaType === 'LocalBusiness' || schemaType === 'Organization') {
      return JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': schemaType,
          name: businessName,
          url: targetUrl,
          logo: `${targetUrl}/assets/logo.png`,
          description: metaDescription,
          telephone: businessPhone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Sector 62, Cyber Park',
            addressLocality: 'Noida',
            addressRegion: 'UP',
            postalCode: '201309',
            addressCountry: 'IN',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: '28.6280',
            longitude: '77.3649',
          },
          openingHoursSpecification: [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
              opens: '09:00',
              closes: '19:00',
            },
          ],
          sameAs: [
            'https://trueartavatar.app/social',
            'https://trueartavatar.app/updates',
            'https://trueartavatar.app/company',
            'https://trueartavatar.app/video',
          ],
        },
        null,
        2
      );
    } else if (schemaType === 'FAQPage') {
      return JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'How does TrueArtAvatar RankSEO improve search rankings?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'TrueArtAvatar RankSEO combines technical SEO audits, semantic on-page optimization, high-authority backlink acquisition, and Core Web Vitals acceleration to rank for high-intent keywords.',
              },
            },
            {
              '@type': 'Question',
              name: 'What results can I expect in 90 days?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Clients typically experience a 180% - 350% boost in organic keyword impressions and top 3 SERP rankings for targeted commercial queries.',
              },
            },
          ],
        },
        null,
        2
      );
    } else {
      return JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: metaTitle,
          description: metaDescription,
          author: {
            '@type': 'Organization',
            name: 'TrueArtAvatar RankSEO Editorial Team',
          },
          publisher: {
            '@type': 'Organization',
            name: 'TrueArtAvatar RankSEO',
            logo: {
              '@type': 'ImageObject',
              url: `${targetUrl}/logo.png`,
            },
          },
          datePublished: '2026-01-15',
          dateModified: '2026-08-20',
        },
        null,
        2
      );
    }
  };

  // PPC Calculations
  const calculatedClicks = Math.floor(adBudgetMonthly / (adAvgCpc || 1));
  const calculatedConversions = Math.floor((calculatedClicks * (adConvRate / 100)));
  const calculatedRevenue = calculatedConversions * adAvgDealValue;
  const calculatedRoas = adBudgetMonthly > 0 ? (calculatedRevenue / adBudgetMonthly).toFixed(1) : '0';
  const calculatedCpa = calculatedConversions > 0 ? (adBudgetMonthly / calculatedConversions).toFixed(2) : '0';

  return (
    <div className="flex-1 flex flex-col h-full bg-[#05070f] text-gray-100 overflow-hidden font-sans selection:bg-blue-500 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-gray-800/80 bg-[#080b18] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Studio Hub"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-blue-500/25">
              <span className="font-mono text-base font-black">👑TA</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-blue-400">
                  TRUEARTAVATAR RANKSEO • DIGITAL MARKETING & SEO GROWTH SUITE
                </span>
                <span className="px-2 py-0.2 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-300 text-[10px] font-bold">
                  ENTERPRISE SEO & SERP TOOLKIT
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Technical Audit • On-Page • Keywords • Backlinks • Local SEO • Video & PPC</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Studio Links */}
        <div className="flex items-center gap-2.5">
          {onNavigateToYouTube && (
            <button
              onClick={onNavigateToYouTube}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-red-500/60 text-xs font-semibold text-gray-300 hover:text-red-300 transition flex items-center gap-1.5"
            >
              <span>🔴</span> TrueArtAvatar VidChannel
            </button>
          )}
          {onNavigateToFacelessRecipe && (
            <button
              onClick={onNavigateToFacelessRecipe}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-amber-500/60 text-xs font-semibold text-gray-300 hover:text-amber-300 transition flex items-center gap-1.5"
            >
              <span>🥘</span> TrueArtAvatar CulinaryFX
            </button>
          )}
          {onNavigateToCommandLine && (
            <button
              onClick={onNavigateToCommandLine}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>💻</span> TrueArtAvatar TermCLI
            </button>
          )}
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-[#070a16] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'audit_engine', label: '🔍 Technical SEO & Site Audit', badge: `${healthScore}/100 Score` },
            { id: 'onpage_content', label: '📝 On-Page & Schema Builder', badge: 'SERP Live' },
            { id: 'keyword_tracker', label: '📊 Keyword Research & SERP Ranks', badge: `${keywordsList.length} Ranked` },
            { id: 'backlinks_authority', label: '🔗 Backlinks & Domain Authority', badge: `DA ${domainAuthority}` },
            { id: 'local_seo', label: '📍 Local SEO & Map Pack', badge: 'Map 3-Pack' },
            { id: 'youtube_seo', label: '🎬 Video Channel & Shorts SEO', badge: 'High CTR' },
            { id: 'ppc_roi', label: '💰 PPC Ads & ROAS Calculator', badge: `${calculatedRoas}x ROAS` },
            { id: 'client_reports', label: '📄 Client Audit PDF Generator', badge: 'White-Label' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white shadow-md shadow-blue-500/25'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-extrabold uppercase">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-gray-400 hidden lg:block">
          Active Domain: <span className="text-blue-400 font-bold">{targetUrl}</span>
        </div>
      </nav>

      {/* Main Workspace Body */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: TECHNICAL SEO & SITE AUDIT ENGINE */}
        {/* ============================================================ */}
        {activeTab === 'audit_engine' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Audit Target Input Bar */}
            <div className="rounded-3xl bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-black border border-blue-500/30 p-6 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 font-mono text-xs font-bold border border-blue-500/30">
                    <span>⚡ TRUEARTAVATAR RANKSEO LIVE SITE CRAWLER & PERFORMANCE AUDITOR</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Full-Stack Technical SEO Health & Speed Audit
                  </h2>
                  <p className="text-xs text-gray-300">
                    Deep crawl site architecture, Core Web Vitals, HTTPS security, indexability, and mobile responsiveness.
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                  <input
                    type="url"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="flex-1 md:w-80 bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                  />
                  <button
                    onClick={handleRunAudit}
                    disabled={isAuditing}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white font-bold text-xs shadow-lg shadow-blue-500/30 hover:scale-105 transition flex items-center gap-2 whitespace-nowrap"
                  >
                    {isAuditing ? (
                      <>
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        <span>Crawling...</span>
                      </>
                    ) : (
                      <>
                        <span>🚀</span>
                        <span>Run Full Audit</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {auditStatusMsg && (
                <div className="mt-4 p-3 rounded-xl bg-black/60 border border-blue-500/40 text-xs font-mono text-blue-300 flex items-center gap-2">
                  <span className="animate-spin">⚙️</span>
                  <span>{auditStatusMsg}</span>
                </div>
              )}
            </div>

            {/* Health Score Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Overall SEO Score</span>
                  <span className="text-emerald-400 font-bold">Grade A+</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-white font-mono">{healthScore}</span>
                  <span className="text-xs text-gray-500 font-bold">/ 100</span>
                </div>
                <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full rounded-full" style={{ width: `${healthScore}%` }} />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Core Web Vitals</span>
                  <span className="text-emerald-400 font-bold">Passing</span>
                </div>
                <div className="text-xl font-bold text-emerald-400 font-mono">1.1s LCP • 0.02 CLS</div>
                <div className="text-[11px] text-gray-400">Edge CDN Cache Hit: 99.4%</div>
              </div>

              <div className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Indexed Pages</span>
                  <span className="text-blue-400 font-bold">Search Validated</span>
                </div>
                <div className="text-2xl font-black text-white font-mono">142 Pages</div>
                <div className="text-[11px] text-emerald-400 font-medium">0 Broken 404 Links</div>
              </div>

              <div className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Mobile Usability</span>
                  <span className="text-cyan-400 font-bold">100% Responsive</span>
                </div>
                <div className="text-2xl font-black text-white font-mono">98 / 100</div>
                <div className="text-[11px] text-gray-400">Zero horizontal overflow</div>
              </div>
            </div>

            {/* Detailed Audit Checklist */}
            <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span>📋</span> Diagnostic Crawl Checklist ({auditItems.length} Factors Audited)
                </span>
                <span className="text-xs text-gray-400 font-normal">TrueArtAvatar RankSEO Algorithmic Inspector</span>
              </h3>

              <div className="space-y-3">
                {auditItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-gray-950 border border-gray-800/80 hover:border-gray-700 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-3xl">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            item.status === 'passed'
                              ? 'bg-emerald-400 shadow-lg shadow-emerald-400/50'
                              : item.status === 'warning'
                              ? 'bg-amber-400 shadow-lg shadow-amber-400/50'
                              : 'bg-red-400 shadow-lg shadow-red-400/50'
                          }`}
                        />
                        <span className="text-xs font-bold text-white">{item.name}</span>
                        <span className="px-2 py-0.5 rounded-md bg-gray-800 text-[10px] font-mono text-gray-400">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">{item.details}</p>
                      <p className="text-[11px] text-blue-300 font-medium">💡 Fix: {item.recommendation}</p>
                    </div>

                    <div className="flex items-center gap-3 self-end md:self-center">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase ${
                          item.status === 'passed'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : item.status === 'warning'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                            : 'bg-red-500/20 text-red-400 border border-red-500/40'
                        }`}
                      >
                        {item.status} ({item.score}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: ON-PAGE SEO & SCHEMA.ORG BUILDER */}
        {/* ============================================================ */}
        {activeTab === 'onpage_content' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: Meta Tag Editor */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>📝</span> Live Meta Title & Description Generator
                </h3>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase">Focus Keyword</label>
                    <span className="text-[10px] text-emerald-400 font-mono">Primary SERP Target</span>
                  </div>
                  <input
                    type="text"
                    value={focusKeyword}
                    onChange={(e) => setFocusKeyword(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase">Meta Title Tag</label>
                    <span className={`text-[10px] font-mono ${metaTitle.length > 60 ? 'text-red-400' : 'text-gray-400'}`}>
                      {metaTitle.length} / 60 characters
                    </span>
                  </div>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase">Meta Description</label>
                    <span className={`text-[10px] font-mono ${metaDescription.length > 160 ? 'text-red-400' : 'text-gray-400'}`}>
                      {metaDescription.length} / 160 characters
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-200 focus:outline-none focus:border-blue-500 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">URL Slug Structure</label>
                  <input
                    type="text"
                    value={metaSlug}
                    onChange={(e) => setMetaSlug(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-blue-300 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Right: Live Search SERP Snippet Preview */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span>🌐</span> Real-Time Search SERP Snippet Preview
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 text-[10px] font-bold">
                    Desktop & Mobile
                  </span>
                </h3>

                {/* Search Result Box */}
                <div className="p-5 rounded-2xl bg-black border border-gray-800 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-[9px] font-bold text-white">
                      TA
                    </div>
                    <span className="text-[11px] text-gray-300 font-mono">{targetUrl} › {metaSlug}</span>
                  </div>
                  <div className="text-base font-semibold text-[#8ab4f8] hover:underline cursor-pointer">
                    {metaTitle}
                  </div>
                  <p className="text-xs text-[#bdc1c6] leading-relaxed line-clamp-2">
                    {metaDescription}
                  </p>

                  <div className="pt-2 flex items-center gap-2">
                    <span className="text-[10px] text-emerald-400 font-mono">★★★★★ 4.9 (148 Reviews)</span>
                    <span className="text-[10px] text-gray-500">•</span>
                    <span className="text-[10px] text-gray-400 font-mono">SiteLinks Active</span>
                  </div>
                </div>

                {/* HTML Meta Code Copy Box */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="font-bold text-gray-300">Generated HTML & OpenGraph Header Tags</span>
                    <button
                      onClick={() =>
                        handleCopy(
                          `<title>${metaTitle}</title>\n<meta name="description" content="${metaDescription}" />\n<link rel="canonical" href="${targetUrl}/${metaSlug}" />\n<meta property="og:title" content="${metaTitle}" />\n<meta property="og:description" content="${metaDescription}" />\n<meta property="og:url" content="${targetUrl}/${metaSlug}" />`,
                          'meta_tags'
                        )
                      }
                      className="text-blue-400 hover:text-blue-300 text-[11px] font-bold"
                    >
                      {copiedKey === 'meta_tags' ? '✓ Copied' : 'Copy <head> Tags'}
                    </button>
                  </div>
                  <pre className="p-3 rounded-xl bg-gray-950 border border-gray-800 text-[11px] font-mono text-gray-300 overflow-x-auto scrollbar-none">
{`<title>${metaTitle}</title>
<meta name="description" content="${metaDescription}" />
<link rel="canonical" href="${targetUrl}/${metaSlug}" />
<meta property="og:title" content="${metaTitle}" />
<meta property="og:description" content="${metaDescription}" />`}
                  </pre>
                </div>
              </div>
            </div>

            {/* Schema.org Structured Data Builder */}
            <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>✨</span> Schema.org JSON-LD Structured Data Builder
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Generate rich snippets for Search Engine Results (LocalBusiness, Organization, FAQPage, Article, Recipe).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {(['LocalBusiness', 'Organization', 'FAQPage', 'Article'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setSchemaType(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        schemaType === st
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <button
                    onClick={() => handleCopy(generateSchemaJson(), 'schema_json')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
                  >
                    {copiedKey === 'schema_json' ? '✓ Copied JSON-LD' : 'Copy JSON-LD'}
                  </button>
                </div>
              </div>

              <pre className="p-4 rounded-xl bg-gray-950 border border-gray-800 text-xs font-mono text-cyan-300 overflow-x-auto max-h-64">
                {generateSchemaJson()}
              </pre>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: KEYWORD RESEARCH & SERP RANK TRACKER */}
        {/* ============================================================ */}
        {activeTab === 'keyword_tracker' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>📊</span> Live SERP Keyword Rank Tracker & Search Volume Matrix
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Real-time position tracking, Search Volume, Keyword Difficulty (KD%), CPC, and SERP Features.
                  </p>
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                  <input
                    type="text"
                    value={keywordQuery}
                    onChange={(e) => setKeywordQuery(e.target.value)}
                    placeholder="Search keywords or add new..."
                    className="bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={() => {
                      if (!keywordQuery.trim()) return;
                      const newKw: KeywordMetric = {
                        keyword: keywordQuery.trim(),
                        volume: '15,600/mo',
                        difficulty: 38,
                        cpc: '$2.80',
                        intent: 'Commercial',
                        currentRank: 3,
                        previousRank: 8,
                        serpFeatures: ['Featured Snippet', 'People Also Ask'],
                      };
                      setKeywordsList([newKw, ...keywordsList]);
                      setKeywordQuery('');
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition whitespace-nowrap"
                  >
                    + Track Keyword
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-300">
                  <thead className="bg-gray-950 text-gray-400 uppercase font-mono text-[10px] border-b border-gray-800">
                    <tr>
                      <th className="px-4 py-3">Target Keyword</th>
                      <th className="px-4 py-3">Rank Position</th>
                      <th className="px-4 py-3">Search Volume</th>
                      <th className="px-4 py-3">Difficulty (KD)</th>
                      <th className="px-4 py-3">Est. CPC</th>
                      <th className="px-4 py-3">Search Intent</th>
                      <th className="px-4 py-3">SERP Features</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60">
                    {keywordsList.map((kw, i) => (
                      <tr key={i} className="hover:bg-gray-950/60 transition">
                        <td className="px-4 py-3.5 font-bold text-white flex items-center gap-2">
                          <span>🔍</span>
                          <span>{kw.keyword}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2 font-mono">
                            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold">
                              #{kw.currentRank}
                            </span>
                            {kw.currentRank < kw.previousRank ? (
                              <span className="text-[10px] text-emerald-400 font-bold">
                                ↑ {kw.previousRank - kw.currentRank}
                              </span>
                            ) : (
                              <span className="text-[10px] text-gray-500">─</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-gray-200">{kw.volume}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-gray-800 h-1.5 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  kw.difficulty < 40
                                    ? 'bg-emerald-400'
                                    : kw.difficulty < 60
                                    ? 'bg-amber-400'
                                    : 'bg-red-400'
                                }`}
                                style={{ width: `${kw.difficulty}%` }}
                              />
                            </div>
                            <span className="font-mono text-[11px]">{kw.difficulty}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-emerald-400">{kw.cpc}</td>
                        <td className="px-4 py-3.5">
                          <span className="px-2 py-0.5 rounded-md bg-gray-800 text-[10px] font-bold text-cyan-300">
                            {kw.intent}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {kw.serpFeatures.map((feat, idx) => (
                              <span
                                key={idx}
                                className="px-1.5 py-0.2 rounded bg-gray-800/80 text-gray-400 text-[9px]"
                              >
                                {feat}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: BACKLINKS & DOMAIN AUTHORITY */}
        {/* ============================================================ */}
        {activeTab === 'backlinks_authority' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Authority Scorecard */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2">
                <div className="text-xs text-gray-400">Domain Authority (DA)</div>
                <div className="text-3xl font-black text-white font-mono">{domainAuthority} <span className="text-xs text-emerald-400 font-bold">/ 100</span></div>
                <div className="text-[11px] text-gray-400">High Brand Trust Tier</div>
              </div>

              <div className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2">
                <div className="text-xs text-gray-400">Page Authority (PA)</div>
                <div className="text-3xl font-black text-white font-mono">{pageAuthority} <span className="text-xs text-emerald-400 font-bold">/ 100</span></div>
                <div className="text-[11px] text-gray-400">Strong Link Equity</div>
              </div>

              <div className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2">
                <div className="text-xs text-gray-400">Referring Domains</div>
                <div className="text-3xl font-black text-white font-mono">{referringDomains}</div>
                <div className="text-[11px] text-emerald-400">{dofollowRatio}% Dofollow Links</div>
              </div>

              <div className="p-5 rounded-2xl bg-gray-900/60 border border-gray-800 space-y-2">
                <div className="text-xs text-gray-400">Spam Score Rating</div>
                <div className="text-3xl font-black text-emerald-400 font-mono">{spamScore}%</div>
                <div className="text-[11px] text-emerald-400">Clean & Penalty-Free</div>
              </div>
            </div>

            {/* Backlink List */}
            <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span>🔗</span> High-Authority Backlink Profile & Anchor Text Distribution
                </span>
                <button
                  onClick={() => handleCopy(backlinks.map((b) => `${b.domain} - ${b.pageUrl}`).join('\n'), 'backlinks_copy')}
                  className="px-3 py-1.5 rounded-xl bg-gray-800 text-xs font-semibold text-gray-300 hover:text-white"
                >
                  {copiedKey === 'backlinks_copy' ? '✓ Copied' : 'Export Backlinks CSV'}
                </button>
              </h3>

              <div className="space-y-3">
                {backlinks.map((bl, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-gray-950 border border-gray-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{bl.domain}</span>
                        <span className="px-2 py-0.2 rounded bg-blue-500/20 text-blue-300 font-mono text-[10px] font-bold">
                          DA {bl.da}
                        </span>
                        <span className="px-2 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">
                          {bl.type}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 font-mono truncate">{bl.pageUrl}</p>
                      <p className="text-[11px] text-gray-300">
                        Anchor Text: <strong className="text-cyan-300 font-medium">"{bl.anchorText}"</strong>
                      </p>
                    </div>

                    <div className="text-right text-xs text-gray-500 font-mono">
                      <div>First Indexed: {bl.firstSeen}</div>
                      <div className="text-emerald-400 text-[11px]">Spam Score: {bl.spamScore}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: LOCAL SEO & GOOGLE BUSINESS PROFILE */}
        {/* ============================================================ */}
        {activeTab === 'local_seo' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* NAP Consistency */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>📍</span> NAP (Name, Address, Phone) Consistency Audit
                </h3>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">Business Name</label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">Official NAP Address</label>
                  <input
                    type="text"
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">Phone Number</label>
                    <input
                      type="text"
                      value={businessPhone}
                      onChange={(e) => setBusinessPhone(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">Primary Category</label>
                    <input
                      type="text"
                      value={businessCategory}
                      onChange={(e) => setBusinessCategory(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-emerald-300">NAP Consistency Score: {napConsistency}%</div>
                    <div className="text-[11px] text-gray-400">Synced across Regional Business Directories & Map Packs</div>
                  </div>
                  <span className="text-2xl">🗺️</span>
                </div>
              </div>

              {/* Local 3-Pack SERP Simulator */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>🗺️</span> Local Map 3-Pack Preview
                </h3>

                <div className="p-5 rounded-2xl bg-black border border-gray-800 space-y-3">
                  <div className="flex items-center justify-between text-xs text-gray-400 border-b border-gray-800 pb-2">
                    <span className="font-bold text-white">Businesses near Sector 62, Noida</span>
                    <span className="text-blue-400 font-mono">Map View Active</span>
                  </div>

                  <div className="p-3 rounded-xl bg-gray-950 border border-blue-500/40 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{businessName}</span>
                      <span className="px-2 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                        #1 Rank
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-amber-400 font-mono">
                      <span>4.9 ★★★★★ (148)</span>
                      <span className="text-gray-500">•</span>
                      <span className="text-gray-300">{businessCategory}</span>
                    </div>
                    <div className="text-xs text-gray-400">{businessAddress}</div>
                    <div className="text-xs text-emerald-400 font-semibold pt-1">Open ⋅ Closes 7 PM ⋅ {businessPhone}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 6: VIDEO CHANNEL & SHORTS SEO SUITE */}
        {/* ============================================================ */}
        {activeTab === 'youtube_seo' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Title & Tag Optimizer */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>🎬</span> Video Title & High-CTR Hook Grader
                </h3>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">Video / Short Title</label>
                  <input
                    type="text"
                    value={ytVideoTitle}
                    onChange={(e) => setYtVideoTitle(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/30 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-red-300">Algorithmic CTR Score: 94 / 100</div>
                    <div className="text-[11px] text-gray-400">High emotional hook ("Secret", "100-Year-Old", "Dhungar")</div>
                  </div>
                  <span className="text-2xl">🔥</span>
                </div>

                {/* Tags */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="font-bold text-gray-300">Indexed High-Velocity Hashtags</span>
                    <button
                      onClick={() => handleCopy(ytGeneratedTags.join(' '), 'yt_tags')}
                      className="text-red-400 hover:text-red-300 text-xs font-bold"
                    >
                      {copiedKey === 'yt_tags' ? '✓ Copied' : 'Copy All Tags'}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ytGeneratedTags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Shorts SEO Description */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>⚡</span> 9:16 Shorts SEO Chapter & Timestamps Generator
                  </h3>
                  <textarea
                    rows={8}
                    readOnly
                    value={`0:00 - 🚨 3-Second Viral Hook (${ytVideoTitle})
0:04 - 🥘 High-Heat Tandoori Sear & Char
0:09 - 🍅 Velvety Cashew-Makhani Gravy Bloom
0:15 - 🌿 Roasted Kasuri Methi Rub
0:20 - 💨 Live Charcoal Dhungar Smoke Infusion
0:26 - 🫓 Garlic Naan Dip & Final Plating

Subscribe for daily viral recipes!
#Shorts #CulinaryFX #CookingHacks #ButterChicken #StreetFood`}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-300 font-mono leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-gray-400">Optimized for Short-Form Discovery 2026</span>
                  {onNavigateToYouTube && (
                    <button
                      onClick={onNavigateToYouTube}
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition"
                    >
                      Publish to TrueArtAvatar VidChannel →
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 7: PPC & ROAS CALCULATOR */}
        {/* ============================================================ */}
        {activeTab === 'ppc_roi' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Inputs */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>💰</span> Pay-Per-Click (PPC) Campaign & ROAS Estimator
                </h3>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">
                    Monthly Ad Budget ($ USD)
                  </label>
                  <input
                    type="number"
                    value={adBudgetMonthly}
                    onChange={(e) => setAdBudgetMonthly(Number(e.target.value))}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">
                      Avg CPC ($)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={adAvgCpc}
                      onChange={(e) => setAdAvgCpc(Number(e.target.value))}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">
                      Landing Page Conv. Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={adConvRate}
                      onChange={(e) => setAdConvRate(Number(e.target.value))}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1.5">
                    Average Deal Value / LTV ($)
                  </label>
                  <input
                    type="number"
                    value={adAvgDealValue}
                    onChange={(e) => setAdAvgDealValue(Number(e.target.value))}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

              {/* Calculated Outputs */}
              <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>📈</span> Estimated Return on Ad Spend (ROAS)
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-gray-950 border border-gray-800">
                      <div className="text-xs text-gray-400">Total Monthly Clicks</div>
                      <div className="text-2xl font-black text-white font-mono">{calculatedClicks}</div>
                    </div>
                    <div className="p-4 rounded-xl bg-gray-950 border border-gray-800">
                      <div className="text-xs text-gray-400">Qualified Leads / Sales</div>
                      <div className="text-2xl font-black text-cyan-400 font-mono">{calculatedConversions}</div>
                    </div>
                    <div className="p-4 rounded-xl bg-gray-950 border border-gray-800">
                      <div className="text-xs text-gray-400">Cost Per Acquisition (CPA)</div>
                      <div className="text-2xl font-black text-amber-400 font-mono">${calculatedCpa}</div>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40">
                      <div className="text-xs text-emerald-300">Projected Revenue</div>
                      <div className="text-2xl font-black text-emerald-400 font-mono">${calculatedRevenue.toLocaleString()}</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between shadow-xl">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-200">Calculated ROAS Multiplier</div>
                    <div className="text-3xl font-black font-mono">{calculatedRoas}x Return</div>
                  </div>
                  <span className="text-3xl">🚀</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 8: CLIENT AUDIT DECK & WHITE-LABEL REPORT */}
        {/* ============================================================ */}
        {activeTab === 'client_reports' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gray-900/60 border border-gray-800 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>📄</span> White-Label SEO & Digital Marketing Audit Report
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Generate ready-to-share executive audit decks and 90-day action plans for clients.
                  </p>
                </div>

                <button
                  onClick={() => {
                    const reportText = `# TRUEARTAVATAR RANKSEO AUDIT & GROWTH REPORT
Target Domain: ${targetUrl}
Generated: ${new Date().toLocaleDateString()}
Overall SEO Health: ${healthScore}/100 (Grade A+)

## EXECUTIVE SUMMARY
- Core Web Vitals: 1.1s LCP (Good)
- Domain Authority: ${domainAuthority}/100
- Referring Domains: ${referringDomains} (${dofollowRatio}% Dofollow)
- Total Keywords Tracked: ${keywordsList.length} Top Ranked Queries

## TOP ACTIONABLE RECOMMENDATIONS
1. Inject FAQPage & LocalBusiness Schema JSON-LD on high-intent service pages.
2. Convert 3 legacy PNG hero images to WebP/AVIF to shave 400ms off mobile load.
3. Accelerate backlink outreach for target keyword "technical seo audit suite".
4. Scale 9:16 shorts syndication to capture top 3 video carousels.

Report generated by TrueArtAvatar RankSEO Growth Suite.`;
                    const element = document.createElement('a');
                    const file = new Blob([reportText], { type: 'text/markdown' });
                    element.href = URL.createObjectURL(file);
                    element.download = `TrueArtAvatar-RankSEO-Audit-${targetUrl.replace(/[^a-z0-9]/gi, '-')}.md`;
                    element.click();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-lg shadow-blue-500/30 hover:scale-105 transition flex items-center gap-2"
                >
                  <span>📥</span>
                  <span>Download Client Audit Deck (.MD)</span>
                </button>
              </div>

              {/* Preview Document Box */}
              <div className="p-6 rounded-2xl bg-black border border-gray-800 font-mono text-xs text-gray-300 space-y-4">
                <div className="border-b border-gray-800 pb-4 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-blue-400">TRUEARTAVATAR RANKSEO EXECUTIVE AUDIT REPORT</h4>
                    <p className="text-[11px] text-gray-500">Domain: {targetUrl} • Client Health Grade: A+</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 font-bold text-xs">
                    Score: {healthScore}/100
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 py-2 text-center">
                  <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
                    <div className="text-[10px] text-gray-400">Core Web Vitals</div>
                    <div className="text-base font-bold text-emerald-400">1.1s LCP</div>
                  </div>
                  <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
                    <div className="text-[10px] text-gray-400">Domain Authority</div>
                    <div className="text-base font-bold text-blue-400">DA {domainAuthority}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-gray-950 border border-gray-800">
                    <div className="text-[10px] text-gray-400">Projected PPC ROAS</div>
                    <div className="text-base font-bold text-cyan-400">{calculatedRoas}x</div>
                  </div>
                </div>

                <div className="space-y-2 text-[11px] text-gray-400 leading-relaxed">
                  <div className="font-bold text-gray-200">30-Day Growth Roadmap:</div>
                  <p>1. Technical: Resolve missing FAQPage schema and WebP image compression.</p>
                  <p>2. Content: Publish 4 high-authority pillar articles targeting "{keywordQuery || 'digital marketing services'}".</p>
                  <p>3. Video SEO: Deploy automated 9:16 Shorts with timestamped chapters for Video SERP visibility.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default RankChiefStudio;
