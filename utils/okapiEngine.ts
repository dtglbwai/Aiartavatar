// TrueArtAvatar Okapi — Localization Standards, File Filters, SRX Segmentation,
// XLIFF 1.2/2.0, TMX 1.4b, TBX, Pseudo-Translation, Pipeline & CheckMate LQA Engine
import { compileSafeRegex } from './clientSecurity';

export type OkapiFilterFormat =
  | 'json'
  | 'yaml'
  | 'po'
  | 'properties'
  | 'html_xml'
  | 'srt'
  | 'markdown'
  | 'xliff';

export type SegmentStatus = 'new' | 'fuzzy' | 'translated' | 'reviewed' | 'approved';

export type PipelineStepId =
  | 'extract'
  | 'segment'
  | 'inline_protect'
  | 'tm_leverage'
  | 'pseudo_translate'
  | 'mt_translate'
  | 'qa_check'
  | 'merge';

export interface OkapiPipelineStep {
  id: PipelineStepId;
  name: string;
  description: string;
  enabled: boolean;
}

export interface OkapiTextUnit {
  id: string;
  resname: string;
  source: string;
  target: string;
  inlineCodes: string[];
  note?: string;
  status: SegmentStatus;
  tmMatchPct?: number;
  tmMatchedSource?: string;
  metaPrefix?: string; // Preserved timecode/key formatting for roundtrip merge
}

export interface SrxRule {
  id: string;
  breakRule: boolean; // true = split, false = exception
  beforeBreak: string;
  afterBreak: string;
  description: string;
}

export interface TmxEntry {
  id: string;
  sourceLang: string;
  targetLang: string;
  source: string;
  target: string;
  domain: string;
  updatedAt: string;
}

export interface TbxTerm {
  id: string;
  sourceTerm: string;
  targetTerm: string;
  doNotTranslate?: boolean;
  forbiddenTarget?: string;
  notes?: string;
}

export interface CheckMateConfig {
  checkEmptyTarget: boolean;
  checkSameAsSource: boolean;
  checkInlineCodes: boolean;
  checkWhitespace: boolean;
  checkPunctuation: boolean;
  checkNumbers: boolean;
  checkLengthExpansion: boolean;
  maxExpansionRatio: number; // e.g. 1.6 = 160%
  checkTerminology: boolean;
}

export interface CheckMateIssue {
  id: string;
  unitId: string;
  resname: string;
  severity: 'error' | 'warning' | 'info';
  ruleCode: string;
  message: string;
  sourcePreview: string;
  targetPreview: string;
}

export interface LeverageMetrics {
  totalSegments: number;
  totalSourceWords: number;
  totalSourceChars: number;
  exact100Count: number;
  fuzzyHighCount: number; // 75-99%
  newSegmentsCount: number;
  translatedCount: number;
  untranslatedCount: number;
}

export interface PseudoTranslationOptions {
  expandPct: number; // 0..100
  addBrackets: boolean;
  accentCharacters: boolean;
  prefixTag: string;
}

export const DEFAULT_PIPELINE_STEPS: OkapiPipelineStep[] = [
  { id: 'extract', name: 'Raw Document to Filter Events', description: 'Parse source format & extract localizable TextUnits', enabled: true },
  { id: 'segment', name: 'SRX Segmentation', description: 'Split paragraphs into sentence segments via SRX 2.0 rules', enabled: true },
  { id: 'inline_protect', name: 'Inline Code Masking', description: 'Detect {var}, {{token}}, %s, & XML/HTML inline tags', enabled: true },
  { id: 'tm_leverage', name: 'TMX Leverage & Exact Match', description: 'Score & pre-populate matches against Translation Memory', enabled: true },
  { id: 'pseudo_translate', name: 'Pseudo-Translation Expansion', description: 'Simulate localized string expansion & diacritics', enabled: false },
  { id: 'mt_translate', name: 'Neural MT Pre-Translation', description: 'Translate unmatched segments preserving inline codes', enabled: false },
  { id: 'qa_check', name: 'CheckMate Automated LQA', description: 'Validate tags, numbers, terminology, punctuation & length', enabled: true },
  { id: 'merge', name: 'Filter Events to Target Merge', description: 'Reconstruct localized target document & XLIFF package', enabled: true },
];

export const DEFAULT_SRX_RULES: SrxRule[] = [
  { id: 'srx-ex-1', breakRule: false, beforeBreak: '\\b(?:Dr|Mr|Mrs|Ms|Prof|Sr|Jr|vs|etc|e\\.g|i\\.e)\\.', afterBreak: '\\s', description: 'Do not break after common abbreviations' },
  { id: 'srx-ex-2', breakRule: false, beforeBreak: '\\d\\.', afterBreak: '\\d', description: 'Do not break inside decimal numbers (e.g. 3.14)' },
  { id: 'srx-ex-3', breakRule: false, beforeBreak: '[A-Z]\\.', afterBreak: '\\s?[A-Z]\\.', description: 'Keep initialisms together (e.g. U.S.)' },
  { id: 'srx-brk-1', breakRule: true, beforeBreak: '[.!?\\u3002\\uff01\\uff1f]+["\'\u201d\u2019\\)]*', afterBreak: '\\s+', description: 'Break on terminal sentence punctuation + whitespace' },
  { id: 'srx-brk-2', breakRule: true, beforeBreak: '\\n', afterBreak: '', description: 'Break at explicit line breaks' },
];

export const DEFAULT_CHECKMATE_CONFIG: CheckMateConfig = {
  checkEmptyTarget: true,
  checkSameAsSource: true,
  checkInlineCodes: true,
  checkWhitespace: true,
  checkPunctuation: true,
  checkNumbers: true,
  checkLengthExpansion: true,
  maxExpansionRatio: 1.6,
  checkTerminology: true,
};

export const SAMPLE_SOURCES: Record<OkapiFilterFormat, { filename: string; content: string }> = {
  json: {
    filename: 'en-US.messages.json',
    content: JSON.stringify(
      {
        app: {
          welcome: 'Welcome back, {username}! You have {count} unread notifications.',
          tagline: 'Build standards-compliant localization pipelines in seconds.',
        },
        actions: {
          save_changes: 'Save Changes',
          cancel: 'Cancel',
          export_xliff: 'Export XLIFF 2.0 Package',
        },
        errors: {
          missing_tag: 'Inline tag %s must match source structure.',
          timeout: 'Request timed out after 30 seconds. Please try again.',
        },
      },
      null,
      2
    ),
  },
  yaml: {
    filename: 'locale.en.yml',
    content: `en:
  navigation:
    dashboard: "Workspace Dashboard"
    pipeline: "Batch Pipeline Runner"
  alerts:
    saved: "Your project snapshot {version} was saved successfully."
    warning: "Warning: 2 segments failed quality verification!"`,
  },
  po: {
    filename: 'app.pot',
    content: `msgid ""
msgstr ""
"Content-Type: text/plain; charset=UTF-8\\n"

msgctxt "header.title"
msgid "TrueArtAvatar Localization Workbench"
msgstr ""

msgid "Exported %d translation units to XLIFF 1.2."
msgstr ""

msgid "CheckMate found zero inline tag mismatches!"
msgstr ""`,
  },
  properties: {
    filename: 'messages_en.properties',
    content: `# Core UI Strings
ui.header.title=Localization & Pipeline Control
ui.button.run=Execute Pipeline
ui.status.ready=Ready to extract {0} files into XLIFF.
ui.error.encoding=Unsupported byte-order mark detected.`,
  },
  html_xml: {
    filename: 'landing_its.html',
    content: `<article xmlns:its="http://www.w3.org/2005/11/its">
  <h1 id="hero-title">Globalize Software with <strong>Open Standards</strong></h1>
  <p id="hero-lead">Automate <code its:translate="no">XLIFF 2.0</code> extraction, TM leverage, and quality checks.</p>
  <button id="cta-btn">Start Localization Pipeline</button>
</article>`,
  },
  srt: {
    filename: 'cinema_trailer.srt',
    content: `1
00:00:01,200 --> 00:00:04,500
Every story deserves to speak every language cleanly.

2
00:00:04,800 --> 00:00:08,100
Protect inline timecodes, tags, and terminology at scale.

3
00:00:08,400 --> 00:00:11,900
Export verified <i>XLIFF</i> and localized subtitles instantly.`,
  },
  markdown: {
    filename: 'README.en.md',
    content: `# Open Localization Pipeline

Automate extraction across **JSON**, **YAML**, and **XLIFF** formats without losing inline tags.

- Configure \`beforeBreak\` and \`afterBreak\` SRX rules cleanly.
- Run automated quality checks before merging final release builds.`,
  },
  xliff: {
    filename: 'sample_package.xlf',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<xliff version="1.2" xmlns="urn:oasis:names:tc:xliff:document:1.2">
  <file original="messages.json" source-language="en-US" target-language="es-ES" datatype="plaintext">
    <body>
      <trans-unit id="tu-1" resname="app.welcome">
        <source>Welcome back, <ph id="1">{username}</ph>!</source>
        <target>¡Bienvenido de nuevo, <ph id="1">{username}</ph>!</target>
      </trans-unit>
      <trans-unit id="tu-2" resname="actions.export">
        <source>Export XLIFF Package</source>
        <target></target>
      </trans-unit>
    </body>
  </file>
</xliff>`,
  },
};

export const INITIAL_TMX_BANK: TmxEntry[] = [
  {
    id: 'tm-1',
    sourceLang: 'en-US',
    targetLang: 'es-ES',
    source: 'Welcome back, {username}! You have {count} unread notifications.',
    target: '¡Bienvenido de nuevo, {username}! Tienes {count} notificaciones sin leer.',
    domain: 'SaaS UI',
    updatedAt: '2026-12-01',
  },
  {
    id: 'tm-2',
    sourceLang: 'en-US',
    targetLang: 'es-ES',
    source: 'Save Changes',
    target: 'Guardar cambios',
    domain: 'Actions',
    updatedAt: '2026-12-01',
  },
  {
    id: 'tm-3',
    sourceLang: 'en-US',
    targetLang: 'es-ES',
    source: 'Cancel',
    target: 'Cancelar',
    domain: 'Actions',
    updatedAt: '2026-12-01',
  },
  {
    id: 'tm-4',
    sourceLang: 'en-US',
    targetLang: 'fr-FR',
    source: 'Save Changes',
    target: 'Enregistrer les modifications',
    domain: 'Actions',
    updatedAt: '2026-12-02',
  },
  {
    id: 'tm-5',
    sourceLang: 'en-US',
    targetLang: 'de-DE',
    source: 'Request timed out after 30 seconds. Please try again.',
    target: 'Zeitüberschreitung der Anfrage nach 30 Sekunden. Bitte versuchen Sie es erneut.',
    domain: 'Errors',
    updatedAt: '2026-12-03',
  },
];

export const INITIAL_TBX_GLOSSARY: TbxTerm[] = [
  {
    id: 'tbx-1',
    sourceTerm: 'XLIFF',
    targetTerm: 'XLIFF',
    doNotTranslate: true,
    notes: 'OASIS XML Localization Interchange File Format acronym — never translate.',
  },
  {
    id: 'tbx-2',
    sourceTerm: 'pipeline',
    targetTerm: 'flujo de procesamiento',
    forbiddenTarget: 'tubería',
    notes: 'Use software workflow phrasing, never literal plumbing terms.',
  },
  {
    id: 'tbx-3',
    sourceTerm: 'CheckMate',
    targetTerm: 'CheckMate',
    doNotTranslate: true,
    notes: 'LQA verification tool name.',
  },
];

// --- Inline Code Extractor (Okapi TextFragment inline placeholders) ---
const INLINE_CODE_REGEX =
  /(\{\{[^}]+\}\}|\{[A-Za-z0-9_.,:\s]+\}|%[sdif]|%\d+\$[sd]|<\/?[A-Za-z0-9-]+(?:\s+[^>]*)?\/?>|\\n)/g;

export function extractInlineCodes(text: string): string[] {
  const matches = text.match(INLINE_CODE_REGEX);
  return matches ? [...matches] : [];
}

// --- Ratel SRX 2.0 Segmentation Engine ---
export function segmentTextWithSrx(text: string, rules: SrxRule[]): string[] {
  if (!text.trim()) return [];
  const exceptionBreaks = new Set<number>();
  const breakIndices = new Set<number>();

  for (const rule of rules) {
    try {
      const pattern = rule.beforeBreak
        ? `${rule.beforeBreak}${rule.afterBreak ? `(?=${rule.afterBreak})` : ''}`
        : rule.afterBreak;
      if (!pattern) continue;
      const { regex: re } = compileSafeRegex(pattern, 'g');
      if (!re) continue;
      let match: RegExpExecArray | null;
      while ((match = re.exec(text)) !== null) {
        if (match[0].length === 0) {
          re.lastIndex++;
          continue;
        }
        const splitPos = match.index + match[0].length;
        if (rule.breakRule) {
          breakIndices.add(splitPos);
        } else {
          exceptionBreaks.add(splitPos);
        }
      }
    } catch {
      // Ignore malformed user regex cleanly during live typing
    }
  }

  const finalBreaks = Array.from(breakIndices)
    .filter((pos) => !exceptionBreaks.has(pos) && pos > 0 && pos < text.length)
    .sort((a, b) => a - b);

  const segments: string[] = [];
  let cursor = 0;
  for (const pos of finalBreaks) {
    const chunk = text.slice(cursor, pos).trim();
    if (chunk) segments.push(chunk);
    cursor = pos;
  }
  const tail = text.slice(cursor).trim();
  if (tail) segments.push(tail);
  return segments.length ? segments : [text.trim()];
}

export function serializeRulesToSrxXml(rules: SrxRule[], languagePattern: string = '.*'): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rulesXml = rules
    .map(
      (r) => `        <rule break="${r.breakRule ? 'yes' : 'no'}">
          <beforebreak>${esc(r.beforeBreak)}</beforebreak>
          <afterbreak>${esc(r.afterBreak)}</afterbreak>
        </rule>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<srx xmlns="http://www.lisa.org/srx20" version="2.0">
  <header segmentsubflows="yes" cascade="yes">
    <formathandle type="start" include="no"/>
    <formathandle type="end" include="yes"/>
  </header>
  <body>
    <languagerules>
      <languagerule languagerulename="default">
${rulesXml}
      </languagerule>
    </languagerules>
    <maprules>
      <maprule maprulename="DefaultMap">
        <languagemap languagepattern="${esc(languagePattern)}" languagerulename="default"/>
      </maprule>
    </maprules>
  </body>
</srx>`;
}

export function parseSrxXmlToRules(xml: string): SrxRule[] {
  const rules: SrxRule[] = [];
  const ruleRegex = /<rule\s+break="(yes|no)"[^>]*>([\s\S]*?)<\/rule>/gi;
  let m: RegExpExecArray | null;
  let idx = 1;
  const unesc = (s: string) =>
    s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

  while ((m = ruleRegex.exec(xml)) !== null) {
    const breakRule = m[1].toLowerCase() === 'yes';
    const body = m[2];
    const beforeM = body.match(/<beforebreak>([\s\S]*?)<\/beforebreak>/i);
    const afterM = body.match(/<afterbreak>([\s\S]*?)<\/afterbreak>/i);
    rules.push({
      id: `srx-imp-${idx++}`,
      breakRule,
      beforeBreak: beforeM ? unesc(beforeM[1]) : '',
      afterBreak: afterM ? unesc(afterM[1]) : '',
      description: breakRule ? 'Imported Break Rule' : 'Imported Exception Rule',
    });
  }
  return rules;
}

// --- Format Filter Extractors ---
function flattenJsonLeaves(
  obj: unknown,
  prefix: string = '',
  out: { path: string; value: string }[] = []
): { path: string; value: string }[] {
  if (typeof obj === 'string') {
    out.push({ path: prefix || 'root', value: obj });
  } else if (Array.isArray(obj)) {
    obj.forEach((item, idx) => flattenJsonLeaves(item, `${prefix}[${idx}]`, out));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      flattenJsonLeaves(v, prefix ? `${prefix}.${k}` : k, out);
    }
  }
  return out;
}

function unflattenJsonFromUnits(originalRaw: string, units: OkapiTextUnit[]): string {
  try {
    const root = JSON.parse(originalRaw);
    const map = new Map<string, string>();
    for (const u of units) {
      map.set(u.resname, u.target.trim() ? u.target : u.source);
    }
    const walk = (node: unknown, prefix: string): unknown => {
      if (typeof node === 'string') {
        const key = prefix || 'root';
        return map.get(key) ?? node;
      }
      if (Array.isArray(node)) {
        return node.map((item, idx) => walk(item, `${prefix}[${idx}]`));
      }
      if (node && typeof node === 'object') {
        const res: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(node)) {
          res[k] = walk(v, prefix ? `${prefix}.${k}` : k);
        }
        return res;
      }
      return node;
    };
    return JSON.stringify(walk(root, ''), null, 2);
  } catch {
    return JSON.stringify(
      Object.fromEntries(units.map((u) => [u.resname, u.target || u.source])),
      null,
      2
    );
  }
}

export function extractWithOkapiFilter(
  rawText: string,
  format: OkapiFilterFormat,
  applySrx: boolean = false,
  srxRules: SrxRule[] = DEFAULT_SRX_RULES
): OkapiTextUnit[] {
  const units: OkapiTextUnit[] = [];
  let counter = 1;

  const pushUnit = (resname: string, src: string, trg: string = '', note?: string, metaPrefix?: string) => {
    const cleanSrc = src.trim();
    if (!cleanSrc) return;
    const parts = applySrx ? segmentTextWithSrx(cleanSrc, srxRules) : [cleanSrc];
    parts.forEach((seg, sIdx) => {
      units.push({
        id: `tu-${counter++}`,
        resname: parts.length > 1 ? `${resname}#${sIdx + 1}` : resname,
        source: seg,
        target: trg,
        inlineCodes: extractInlineCodes(seg),
        note,
        status: trg.trim() ? 'translated' : 'new',
        metaPrefix,
      });
    });
  };

  if (format === 'json') {
    try {
      const parsed = JSON.parse(rawText);
      const leaves = flattenJsonLeaves(parsed);
      leaves.forEach((l) => pushUnit(l.path, l.value));
    } catch {
      rawText.split('\n').forEach((line, i) => {
        if (line.trim()) pushUnit(`line.${i + 1}`, line.trim());
      });
    }
    return units;
  }

  if (format === 'yaml') {
    const lines = rawText.split('\n');
    const stack: { indent: number; key: string }[] = [];
    lines.forEach((line, idx) => {
      if (!line.trim() || line.trim().startsWith('#')) return;
      const m = line.match(/^(\s*)([A-Za-z0-9_.-]+):\s*(.*)$/);
      if (!m) return;
      const indent = m[1].length;
      const key = m[2];
      const val = m[3].trim();
      while (stack.length && stack[stack.length - 1].indent >= indent) {
        stack.pop();
      }
      stack.push({ indent, key });
      if (val && !val.startsWith('#')) {
        const unquoted = val.replace(/^["'](.*)["']$/, '$1');
        pushUnit(stack.map((s) => s.key).join('.'), unquoted, '', `Line ${idx + 1}`, `${m[1]}${key}: `);
      }
    });
    return units;
  }

  if (format === 'properties') {
    rawText.split('\n').forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('!')) return;
      const sepIdx = trimmed.search(/[=:]/);
      if (sepIdx > 0) {
        const key = trimmed.slice(0, sepIdx).trim();
        const val = trimmed.slice(sepIdx + 1).trim();
        pushUnit(key, val, '', undefined, `${key}=`);
      }
    });
    return units;
  }

  if (format === 'po') {
    const blocks = rawText.split(/\n\s*\n/);
    blocks.forEach((blk, idx) => {
      const msgidM = blk.match(/msgid\s+"([\s\S]*?)"(?=\s*(?:msgstr|msgctxt|$))/);
      if (!msgidM || !msgidM[1]) return;
      const msgstrM = blk.match(/msgstr\s+"([\s\S]*?)"/);
      const msgctxM = blk.match(/msgctxt\s+"([\s\S]*?)"/);
      const src = msgidM[1].replace(/"\s*\n\s*"/g, '');
      const trg = msgstrM ? msgstrM[1].replace(/"\s*\n\s*"/g, '') : '';
      const resname = msgctxM ? msgctxM[1] : `po.msg.${idx + 1}`;
      pushUnit(resname, src, trg);
    });
    return units;
  }

  if (format === 'srt') {
    const blocks = rawText.trim().split(/\n\s*\n/);
    blocks.forEach((blk, idx) => {
      const lines = blk.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length >= 2) {
        const tcIdx = lines.findIndex((l) => l.includes('-->'));
        if (tcIdx >= 0) {
          const seq = lines[0] !== lines[tcIdx] ? lines[0] : String(idx + 1);
          const tc = lines[tcIdx];
          const text = lines.slice(tcIdx + 1).join(' ');
          pushUnit(`cue.${seq}`, text, '', `Timecode: ${tc}`, `${seq}\n${tc}`);
        }
      }
    });
    return units;
  }

  if (format === 'html_xml') {
    // Respect ITS 2.0 its:translate="no" nodes
    const stripped = rawText
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '');
    const elemRegex = /<(h[1-6]|p|li|button|title|label|span|div)([^>]*)>([\s\S]*?)<\/\1>/gi;
    let m: RegExpExecArray | null;
    let idx = 1;
    while ((m = elemRegex.exec(stripped)) !== null) {
      const tag = m[1];
      const attrs = m[2] || '';
      if (/its:translate=["']no["']/i.test(attrs)) continue;
      const idMatch = attrs.match(/id=["']([^"']+)["']/i);
      const inner = m[3].replace(/<([A-Za-z0-9-]+)[^>]*its:translate=["']no["'][^>]*>([\s\S]*?)<\/\1>/gi, '$2').trim();
      if (inner) {
        pushUnit(idMatch ? idMatch[1] : `${tag}.${idx++}`, inner);
      }
    }
    return units;
  }

  if (format === 'xliff') {
    const unitRegex = /<(?:trans-unit|unit)\s+([^>]*)>([\s\S]*?)<\/(?:trans-unit|unit)>/gi;
    let m: RegExpExecArray | null;
    let idx = 1;
    const decode = (s: string) =>
      s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
    while ((m = unitRegex.exec(rawText)) !== null) {
      const attrs = m[1];
      const body = m[2];
      const resM = attrs.match(/(?:resname|id)=["']([^"']+)["']/i);
      const srcM = body.match(/<source[^>]*>([\s\S]*?)<\/source>/i);
      const trgM = body.match(/<target[^>]*>([\s\S]*?)<\/target>/i);
      if (srcM) {
        const cleanInline = (raw: string) =>
          decode(raw.replace(/<\/?(?:ph|pc|g|x)[^>]*>/gi, ''));
        pushUnit(
          resM ? resM[1] : `xliff.${idx++}`,
          cleanInline(srcM[1]),
          trgM ? cleanInline(trgM[1]) : ''
        );
      }
    }
    return units;
  }

  // Markdown fallback
  const mdLines = rawText.split('\n');
  let inCodeFence = false;
  mdLines.forEach((line, i) => {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence;
      return;
    }
    if (inCodeFence || !line.trim()) return;
    const clean = line.replace(/^#{1,6}\s+|^[-*]\s+/, '').trim();
    if (clean) pushUnit(`md.block.${i + 1}`, clean);
  });
  return units;
}

export function mergeOkapiUnitsToTarget(
  originalRaw: string,
  format: OkapiFilterFormat,
  units: OkapiTextUnit[],
  targetLang: string = 'es-ES'
): string {
  const bestText = (u: OkapiTextUnit) => (u.target.trim() ? u.target : u.source);

  if (format === 'json') {
    return unflattenJsonFromUnits(originalRaw, units);
  }
  if (format === 'properties') {
    return units.map((u) => `${u.resname.split('#')[0]}=${bestText(u)}`).join('\n');
  }
  if (format === 'po') {
    const header = `msgid ""\nmsgstr ""\n"Language: ${targetLang}\\n"\n"Content-Type: text/plain; charset=UTF-8\\n"\n\n`;
    return (
      header +
      units
        .map(
          (u) =>
            `msgctxt "${u.resname}"\nmsgid "${u.source.replace(/"/g, '\\"')}"\nmsgstr "${bestText(u).replace(/"/g, '\\"')}"`
        )
        .join('\n\n')
    );
  }
  if (format === 'srt') {
    return units
      .map((u, idx) => `${u.metaPrefix || `${idx + 1}\n00:00:00,000 --> 00:00:03,000`}\n${bestText(u)}`)
      .join('\n\n');
  }
  if (format === 'yaml') {
    let out = originalRaw;
    units.forEach((u) => {
      const leafKey = u.resname.split('.').pop()?.split('#')[0];
      if (!leafKey) return;
      const escapedSrc = u.source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(${leafKey}\\s*:\\s*["']?)${escapedSrc}(["']?)`);
      out = out.replace(re, `$1${bestText(u)}$2`);
    });
    return out;
  }
  if (format === 'html_xml' || format === 'markdown') {
    let out = originalRaw;
    units.forEach((u) => {
      if (u.target.trim()) {
        out = out.replace(u.source, u.target);
      }
    });
    return out;
  }
  return serializeUnitsToXliff2(units, 'en-US', targetLang, 'merged.xliff');
}

// --- OASIS XLIFF 1.2 & XLIFF 2.0 Serializers ---
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapInlinePlaceholdersXliff(text: string, isV2: boolean): string {
  let idx = 1;
  return escapeXml(text).replace(
    /(\{\{[^}]+\}\}|\{[A-Za-z0-9_.,:\s]+\}|%[sdif]|%\d+\$[sd])/g,
    (match) =>
      isV2
        ? `<ph id="${idx++}" equiv="${match}"/>`
        : `<ph id="${idx++}">${match}</ph>`
  );
}

export function serializeUnitsToXliff12(
  units: OkapiTextUnit[],
  srcLang: string,
  trgLang: string,
  originalFilename: string
): string {
  const tuXml = units
    .map(
      (u) => `      <trans-unit id="${escapeXml(u.id)}" resname="${escapeXml(u.resname)}" xml:space="preserve">
        <source>${wrapInlinePlaceholdersXliff(u.source, false)}</source>
        <target state="${u.status === 'approved' ? 'final' : u.target.trim() ? 'translated' : 'needs-translation'}">${wrapInlinePlaceholdersXliff(u.target, false)}</target>${u.note ? `\n        <note>${escapeXml(u.note)}</note>` : ''}
      </trans-unit>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<xliff version="1.2" xmlns="urn:oasis:names:tc:xliff:document:1.2">
  <file original="${escapeXml(originalFilename)}" source-language="${escapeXml(srcLang)}" target-language="${escapeXml(trgLang)}" datatype="plaintext">
    <body>
${tuXml}
    </body>
  </file>
</xliff>`;
}

export function serializeUnitsToXliff2(
  units: OkapiTextUnit[],
  srcLang: string,
  trgLang: string,
  originalFilename: string
): string {
  const unitXml = units
    .map(
      (u) => `    <unit id="${escapeXml(u.id)}" name="${escapeXml(u.resname)}">
      <segment state="${u.status === 'approved' ? 'final' : u.target.trim() ? 'translated' : 'initial'}">
        <source>${wrapInlinePlaceholdersXliff(u.source, true)}</source>
        <target>${wrapInlinePlaceholdersXliff(u.target, true)}</target>
      </segment>
    </unit>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<xliff xmlns="urn:oasis:names:tc:xliff:document:2.0" version="2.0" srcLang="${escapeXml(srcLang)}" trgLang="${escapeXml(trgLang)}">
  <file id="f1" original="${escapeXml(originalFilename)}">
${unitXml}
  </file>
</xliff>`;
}

// --- LISA TMX 1.4b Parser & Serializer ---
export function serializeTmxBank(entries: TmxEntry[], srcLang: string = 'en-US'): string {
  const tuBlocks = entries
    .map(
      (e) => `    <tu tuid="${escapeXml(e.id)}" creationdate="${escapeXml(e.updatedAt)}">
      <prop type="x-domain">${escapeXml(e.domain)}</prop>
      <tuv xml:lang="${escapeXml(e.sourceLang)}"><seg>${escapeXml(e.source)}</seg></tuv>
      <tuv xml:lang="${escapeXml(e.targetLang)}"><seg>${escapeXml(e.target)}</seg></tuv>
    </tu>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE tmx SYSTEM "tmx14.dtd">
<tmx version="1.4">
  <header creationtool="TrueArtAvatar Okapi" creationtoolversion="2.0" datatype="PlainText" segtype="sentence" adminlang="en" srclang="${escapeXml(srcLang)}" o-tmf="Okapi"/>
  <body>
${tuBlocks}
  </body>
</tmx>`;
}

export function parseTmxXml(xml: string): TmxEntry[] {
  const entries: TmxEntry[] = [];
  const tuRegex = /<tu\b[^>]*>([\s\S]*?)<\/tu>/gi;
  let m: RegExpExecArray | null;
  let idx = 1;
  const decode = (s: string) =>
    s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
  while ((m = tuRegex.exec(xml)) !== null) {
    const tuvs = Array.from(m[1].matchAll(/<tuv[^>]*xml:lang=["']([^"']+)["'][^>]*>[\s\S]*?<seg>([\s\S]*?)<\/seg>[\s\S]*?<\/tuv>/gi));
    if (tuvs.length >= 2) {
      entries.push({
        id: `tmx-imp-${idx++}`,
        sourceLang: tuvs[0][1],
        source: decode(tuvs[0][2]),
        targetLang: tuvs[1][1],
        target: decode(tuvs[1][2]),
        domain: 'Imported TMX',
        updatedAt: new Date().toISOString().slice(0, 10),
      });
    }
  }
  return entries;
}

// --- Fuzzy Match Similarity (Levenshtein Character Ratio for TM Leveraging) ---
export function computeSimilarityPct(a: string, b: string): number {
  const s1 = a.trim().toLowerCase();
  const s2 = b.trim().toLowerCase();
  if (!s1 || !s2) return 0;
  if (s1 === s2) return 100;
  const m = s1.length;
  const n = s2.length;
  if (Math.abs(m - n) / Math.max(m, n) > 0.6) return 0;

  const dp = new Array(n + 1).fill(0).map((_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (s1[i - 1] === s2[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = Math.min(prev, dp[j - 1], dp[j]) + 1;
      }
      prev = temp;
    }
  }
  const dist = dp[n];
  return Math.max(0, Math.round((1 - dist / Math.max(m, n)) * 100));
}

export function leverageUnitsFromTmx(
  units: OkapiTextUnit[],
  tmxBank: TmxEntry[],
  targetLang: string,
  minFuzzyThreshold: number = 65
): OkapiTextUnit[] {
  const pool = tmxBank.filter((e) => e.targetLang.toLowerCase().startsWith(targetLang.toLowerCase().slice(0, 2)));
  const candidates = pool.length ? pool : tmxBank;

  return units.map((u) => {
    let bestPct = 0;
    let bestEntry: TmxEntry | null = null;
    for (const tm of candidates) {
      const pct = computeSimilarityPct(u.source, tm.source);
      if (pct > bestPct) {
        bestPct = pct;
        bestEntry = tm;
      }
    }
    if (bestEntry && bestPct >= minFuzzyThreshold) {
      const shouldPopulate = !u.target.trim();
      return {
        ...u,
        tmMatchPct: bestPct,
        tmMatchedSource: bestEntry.source,
        target: shouldPopulate ? bestEntry.target : u.target,
        status: shouldPopulate ? (bestPct === 100 ? 'translated' : 'fuzzy') : u.status,
      };
    }
    return { ...u, tmMatchPct: bestPct };
  });
}

// --- Pseudo-Translation Step (Okapi Length Expansion & Diacritic Test) ---
const PSEUDO_MAP: Record<string, string> = {
  a: 'à', e: 'ë', i: 'î', o: 'õ', u: 'ü',
  A: 'Å', E: 'Ë', I: 'Ï', O: 'Ø', U: 'Ü',
  c: 'ç', n: 'ñ', s: 'š', y: 'ÿ',
};

export function pseudoTranslateText(text: string, opts: PseudoTranslationOptions): string {
  // Split around inline placeholders so code variables never get corrupted!
  const parts = text.split(INLINE_CODE_REGEX);
  const transformed = parts
    .map((part) => {
      if (!part) return '';
      if (INLINE_CODE_REGEX.test(part)) {
        INLINE_CODE_REGEX.lastIndex = 0;
        return part;
      }
      let out = part;
      if (opts.accentCharacters) {
        out = out
          .split('')
          .map((ch) => PSEUDO_MAP[ch] ?? ch)
          .join('');
      }
      if (opts.expandPct > 0 && out.trim().length > 0) {
        const extraLen = Math.max(1, Math.round((out.length * opts.expandPct) / 100));
        const pad = '~'.repeat(Math.min(24, extraLen));
        out = `${out} ${pad}`;
      }
      return out;
    })
    .join('');

  const prefixed = opts.prefixTag ? `${opts.prefixTag}${transformed}` : transformed;
  return opts.addBrackets ? `[${prefixed}]` : prefixed;
}

// --- CheckMate Automated Bilingual Quality Assurance Engine ---
export function runCheckMateQA(
  units: OkapiTextUnit[],
  cfg: CheckMateConfig,
  glossary: TbxTerm[]
): CheckMateIssue[] {
  const issues: CheckMateIssue[] = [];
  let seq = 1;

  for (const u of units) {
    const src = u.source;
    const trg = u.target;

    if (cfg.checkEmptyTarget && !trg.trim()) {
      issues.push({
        id: `qa-${seq++}`,
        unitId: u.id,
        resname: u.resname,
        severity: 'error',
        ruleCode: 'EMPTY_TARGET',
        message: 'Target segment is empty.',
        sourcePreview: src,
        targetPreview: trg,
      });
      continue;
    }

    if (cfg.checkSameAsSource && trg.trim() === src.trim() && src.trim().length > 4) {
      issues.push({
        id: `qa-${seq++}`,
        unitId: u.id,
        resname: u.resname,
        severity: 'warning',
        ruleCode: 'SAME_AS_SOURCE',
        message: 'Target text is identical to source.',
        sourcePreview: src,
        targetPreview: trg,
      });
    }

    if (cfg.checkInlineCodes && u.inlineCodes.length > 0) {
      const targetCodes = extractInlineCodes(trg);
      const missing = u.inlineCodes.filter((c) => !targetCodes.includes(c));
      const extra = targetCodes.filter((c) => !u.inlineCodes.includes(c));
      if (missing.length > 0 || extra.length > 0) {
        issues.push({
          id: `qa-${seq++}`,
          unitId: u.id,
          resname: u.resname,
          severity: 'error',
          ruleCode: 'INLINE_CODE_MISMATCH',
          message: `Inline code mismatch.${missing.length ? ` Missing: ${missing.join(', ')}.` : ''}${extra.length ? ` Extra: ${extra.join(', ')}.` : ''}`,
          sourcePreview: src,
          targetPreview: trg,
        });
      }
    }

    if (cfg.checkWhitespace) {
      const srcLead = /^\s/.test(src);
      const trgLead = /^\s/.test(trg);
      const doubleSpaces = / {2,}/.test(trg);
      if (srcLead !== trgLead || doubleSpaces) {
        issues.push({
          id: `qa-${seq++}`,
          unitId: u.id,
          resname: u.resname,
          severity: 'info',
          ruleCode: 'WHITESPACE',
          message: doubleSpaces ? 'Consecutive double spaces found in target.' : 'Leading whitespace differs from source.',
          sourcePreview: src,
          targetPreview: trg,
        });
      }
    }

    if (cfg.checkPunctuation) {
      const endPunc = (s: string) => s.trim().slice(-1);
      const sp = endPunc(src);
      const tp = endPunc(trg);
      const terminalSet = new Set(['.', '!', '?', ':']);
      if (terminalSet.has(sp) && sp !== tp && !(['¡', '¿'].includes(trg.trim()[0]) && terminalSet.has(tp))) {
        issues.push({
          id: `qa-${seq++}`,
          unitId: u.id,
          resname: u.resname,
          severity: 'warning',
          ruleCode: 'END_PUNCTUATION',
          message: `Ending punctuation mismatch (source ends with "${sp}", target ends with "${tp}").`,
          sourcePreview: src,
          targetPreview: trg,
        });
      }
    }

    if (cfg.checkNumbers) {
      const srcNums = src.match(/\b\d+(?:[.,]\d+)?\b/g) || [];
      const trgNums = trg.match(/\b\d+(?:[.,]\d+)?\b/g) || [];
      const missingNum = srcNums.find((n) => !trgNums.includes(n));
      if (missingNum) {
        issues.push({
          id: `qa-${seq++}`,
          unitId: u.id,
          resname: u.resname,
          severity: 'error',
          ruleCode: 'NUMERIC_MISMATCH',
          message: `Source number "${missingNum}" is missing in target.`,
          sourcePreview: src,
          targetPreview: trg,
        });
      }
    }

    if (cfg.checkLengthExpansion && src.length > 8) {
      const ratio = trg.length / src.length;
      if (ratio > cfg.maxExpansionRatio) {
        issues.push({
          id: `qa-${seq++}`,
          unitId: u.id,
          resname: u.resname,
          severity: 'warning',
          ruleCode: 'LENGTH_EXPANSION',
          message: `Target length expanded ${Math.round(ratio * 100)}% (limit ${Math.round(cfg.maxExpansionRatio * 100)}%).`,
          sourcePreview: src,
          targetPreview: trg,
        });
      }
    }

    if (cfg.checkTerminology) {
      for (const term of glossary) {
        if (src.toLowerCase().includes(term.sourceTerm.toLowerCase())) {
          if (term.doNotTranslate && !trg.includes(term.sourceTerm)) {
            issues.push({
              id: `qa-${seq++}`,
              unitId: u.id,
              resname: u.resname,
              severity: 'error',
              ruleCode: 'TBX_DNT',
              message: `Glossary Do-Not-Translate term "${term.sourceTerm}" missing or altered in target.`,
              sourcePreview: src,
              targetPreview: trg,
            });
          } else if (term.forbiddenTarget && trg.toLowerCase().includes(term.forbiddenTarget.toLowerCase())) {
            issues.push({
              id: `qa-${seq++}`,
              unitId: u.id,
              resname: u.resname,
              severity: 'error',
              ruleCode: 'TBX_FORBIDDEN',
              message: `Forbidden glossary translation "${term.forbiddenTarget}" detected (use "${term.targetTerm}").`,
              sourcePreview: src,
              targetPreview: trg,
            });
          }
        }
      }
    }
  }

  return issues;
}

// --- Word & TM Leverage Accounting ---
export function computeLeverageMetrics(units: OkapiTextUnit[]): LeverageMetrics {
  let totalSourceWords = 0;
  let totalSourceChars = 0;
  let exact100Count = 0;
  let fuzzyHighCount = 0;
  let newSegmentsCount = 0;
  let translatedCount = 0;
  let untranslatedCount = 0;

  for (const u of units) {
    const words = u.source.trim().split(/\s+/).filter(Boolean).length;
    totalSourceWords += words;
    totalSourceChars += u.source.length;
    if (u.target.trim()) translatedCount++;
    else untranslatedCount++;

    const pct = u.tmMatchPct ?? 0;
    if (pct === 100) exact100Count++;
    else if (pct >= 75) fuzzyHighCount++;
    else newSegmentsCount++;
  }

  return {
    totalSegments: units.length,
    totalSourceWords,
    totalSourceChars,
    exact100Count,
    fuzzyHighCount,
    newSegmentsCount,
    translatedCount,
    untranslatedCount,
  };
}

// --- TBX Exporter ---
export function serializeGlossaryToTbx(terms: TbxTerm[], srcLang: string, trgLang: string): string {
  const entries = terms
    .map(
      (t) => `      <termEntry id="${escapeXml(t.id)}">
        <langSet xml:lang="${escapeXml(srcLang)}"><tig><term>${escapeXml(t.sourceTerm)}</term></tig></langSet>
        <langSet xml:lang="${escapeXml(trgLang)}"><tig><term>${escapeXml(t.targetTerm)}</term></tig></langSet>
      </termEntry>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<martif type="TBX-Basic" xml:lang="en">
  <martifHeader><fileDesc><sourceDesc><p>TrueArtAvatar Okapi TBX Glossary</p></sourceDesc></fileDesc></martifHeader>
  <text>
    <body>
${entries}
    </body>
  </text>
</martif>`;
}
