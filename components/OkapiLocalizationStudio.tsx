import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Play,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Terminal,
  Sparkles,
  FileText,
  Layers,
  ShieldCheck,
  Database,
  Split,
  RefreshCw,
} from 'lucide-react';
import { ChatMode } from '../types';
import { geminiService } from '../services/geminiService';
import {
  CheckMateConfig,
  CheckMateIssue,
  DEFAULT_CHECKMATE_CONFIG,
  DEFAULT_PIPELINE_STEPS,
  DEFAULT_SRX_RULES,
  INITIAL_TBX_GLOSSARY,
  INITIAL_TMX_BANK,
  OkapiFilterFormat,
  OkapiPipelineStep,
  OkapiTextUnit,
  PseudoTranslationOptions,
  SAMPLE_SOURCES,
  SegmentStatus,
  SrxRule,
  TbxTerm,
  TmxEntry,
  computeLeverageMetrics,
  computeSimilarityPct,
  extractWithOkapiFilter,
  leverageUnitsFromTmx,
  mergeOkapiUnitsToTarget,
  parseSrxXmlToRules,
  parseTmxXml,
  pseudoTranslateText,
  runCheckMateQA,
  segmentTextWithSrx,
  serializeGlossaryToTbx,
  serializeRulesToSrxXml,
  serializeTmxBank,
  serializeUnitsToXliff12,
  serializeUnitsToXliff2,
} from '../utils/okapiEngine';

interface OkapiLocalizationStudioProps {
  onBack?: () => void;
  onNavigate?: (mode: ChatMode) => void;
}

type WorkbenchTab = 'pipeline' | 'editor' | 'checkmate' | 'ratel' | 'vault' | 'tikal';

const FORMAT_LABELS: { id: OkapiFilterFormat; label: string; ext: string }[] = [
  { id: 'json', label: 'JSON i18n / ICU', ext: 'json' },
  { id: 'yaml', label: 'YAML Locale', ext: 'yml' },
  { id: 'po', label: 'Gettext PO / POT', ext: 'po' },
  { id: 'properties', label: 'Java Properties', ext: 'properties' },
  { id: 'html_xml', label: 'HTML / XML + ITS 2.0', ext: 'html' },
  { id: 'srt', label: 'SRT Subtitles', ext: 'srt' },
  { id: 'markdown', label: 'Markdown Docs', ext: 'md' },
  { id: 'xliff', label: 'XLIFF 1.2 / 2.0', ext: 'xlf' },
];

const TARGET_LOCALES = [
  { code: 'es-ES', label: 'Spanish (es-ES)' },
  { code: 'fr-FR', label: 'French (fr-FR)' },
  { code: 'de-DE', label: 'German (de-DE)' },
  { code: 'ja-JP', label: 'Japanese (ja-JP)' },
  { code: 'hi-IN', label: 'Hindi (hi-IN)' },
  { code: 'ar-SA', label: 'Arabic (ar-SA)' },
  { code: 'pt-BR', label: 'Portuguese (pt-BR)' },
  { code: 'zh-CN', label: 'Chinese Simplified (zh-CN)' },
];

export const OkapiLocalizationStudio: React.FC<OkapiLocalizationStudioProps> = ({
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('pipeline');

  // Filter & Locale State
  const [format, setFormat] = useState<OkapiFilterFormat>('json');
  const [filename, setFilename] = useState<string>(SAMPLE_SOURCES.json.filename);
  const [sourceLang, setSourceLang] = useState<string>('en-US');
  const [targetLang, setTargetLang] = useState<string>('es-ES');
  const [rawSource, setRawSource] = useState<string>(SAMPLE_SOURCES.json.content);

  // Rainbow Modular Pipeline Steps
  const [pipelineSteps, setPipelineSteps] = useState<OkapiPipelineStep[]>(DEFAULT_PIPELINE_STEPS);
  const [pseudoOpts, setPseudoOpts] = useState<PseudoTranslationOptions>({
    expandPct: 30,
    addBrackets: true,
    accentCharacters: true,
    prefixTag: '',
  });
  const [fuzzyThreshold, setFuzzyThreshold] = useState<number>(65);
  const [pipelineLog, setPipelineLog] = useState<string[]>([]);
  const [isRunningPipeline, setIsRunningPipeline] = useState<boolean>(false);

  // Resources (SRX, TMX, TBX, CheckMate)
  const [srxRules, setSrxRules] = useState<SrxRule[]>(DEFAULT_SRX_RULES);
  const [tmxBank, setTmxBank] = useState<TmxEntry[]>(INITIAL_TMX_BANK);
  const [tbxGlossary, setTbxGlossary] = useState<TbxTerm[]>(INITIAL_TBX_GLOSSARY);
  const [qaConfig, setQaConfig] = useState<CheckMateConfig>(DEFAULT_CHECKMATE_CONFIG);

  // Extracted TextUnits
  const [units, setUnits] = useState<OkapiTextUnit[]>(() => {
    const initial = extractWithOkapiFilter(SAMPLE_SOURCES.json.content, 'json', true, DEFAULT_SRX_RULES);
    return leverageUnitsFromTmx(initial, INITIAL_TMX_BANK, 'es-ES', 65);
  });

  // Output View Selector (Merged Target / XLIFF 1.2 / XLIFF 2.0)
  const [outputPreviewKind, setOutputPreviewKind] = useState<'merged' | 'xliff12' | 'xliff2'>('merged');

  // CheckMate Filter
  const [qaSeverityFilter, setQaSeverityFilter] = useState<'all' | 'error' | 'warning' | 'info'>('all');
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);

  // Ratel SRX Sandbox State
  const [ratelSampleText, setRatelSampleText] = useState<string>(
    'Dr. Elena Vance arrived at 9.30 a.m. in Washington, U.S. She tested XLIFF 2.0 extraction! Did CheckMate flag any errors? Everything passed v3.14 cleanly.'
  );
  const [newRuleBefore, setNewRuleBefore] = useState<string>('\\bFig\\.');
  const [newRuleAfter, setNewRuleAfter] = useState<string>('\\s');
  const [newRuleBreak, setNewRuleBreak] = useState<boolean>(false);
  const [newRuleDesc, setNewRuleDesc] = useState<string>('Keep figure abbreviation intact');

  // TMX / TBX Vault Search & New Entry Inputs
  const [tmSearch, setTmSearch] = useState<string>('');
  const [newTmSource, setNewTmSource] = useState<string>('');
  const [newTmTarget, setNewTmTarget] = useState<string>('');
  const [newTermSrc, setNewTermSrc] = useState<string>('');
  const [newTermTrg, setNewTermTrg] = useState<string>('');
  const [newTermDnt, setNewTermDnt] = useState<boolean>(false);

  // Tikal CLI Terminal State
  const [cliInput, setCliInput] = useState<string>('tikal -l');
  const [cliHistory, setCliHistory] = useState<{ cmd: string; output: string }[]>([
    {
      cmd: 'tikal -fc',
      output:
        'Loaded Okapi Filters: okf_json, okf_yaml, okf_po, okf_properties, okf_xmlstream-its, okf_srt, okf_markdown, okf_xliff\nType "help" for available Tikal CLI commands.',
    },
  ]);

  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isMtTranslating, setIsMtTranslating] = useState<boolean>(false);

  const fileUploadRef = useRef<HTMLInputElement>(null);
  const tmxUploadRef = useRef<HTMLInputElement>(null);
  const srxUploadRef = useRef<HTMLInputElement>(null);

  // Derived QA & Leverage Stats
  const qaIssues: CheckMateIssue[] = useMemo(
    () => runCheckMateQA(units, qaConfig, tbxGlossary),
    [units, qaConfig, tbxGlossary]
  );

  const filteredQaIssues = useMemo(
    () =>
      qaSeverityFilter === 'all'
        ? qaIssues
        : qaIssues.filter((i) => i.severity === qaSeverityFilter),
    [qaIssues, qaSeverityFilter]
  );

  const metrics = useMemo(() => computeLeverageMetrics(units), [units]);

  const ratelSegments = useMemo(
    () => segmentTextWithSrx(ratelSampleText, srxRules),
    [ratelSampleText, srxRules]
  );

  const mergedTargetText = useMemo(
    () => mergeOkapiUnitsToTarget(rawSource, format, units, targetLang),
    [rawSource, format, units, targetLang]
  );

  const xliff12Output = useMemo(
    () => serializeUnitsToXliff12(units, sourceLang, targetLang, filename),
    [units, sourceLang, targetLang, filename]
  );

  const xliff2Output = useMemo(
    () => serializeUnitsToXliff2(units, sourceLang, targetLang, filename),
    [units, sourceLang, targetLang, filename]
  );

  const filteredTmx = useMemo(() => {
    const q = tmSearch.trim().toLowerCase();
    if (!q) return tmxBank;
    return tmxBank.filter(
      (e) =>
        e.source.toLowerCase().includes(q) ||
        e.target.toLowerCase().includes(q) ||
        e.domain.toLowerCase().includes(q)
    );
  }, [tmxBank, tmSearch]);

  const downloadFile = (content: string, downloadName: string, mime: string = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = downloadName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadSample = (nextFormat: OkapiFilterFormat) => {
    setFormat(nextFormat);
    setFilename(SAMPLE_SOURCES[nextFormat].filename);
    setRawSource(SAMPLE_SOURCES[nextFormat].content);
    const extracted = extractWithOkapiFilter(
      SAMPLE_SOURCES[nextFormat].content,
      nextFormat,
      true,
      srxRules
    );
    setUnits(leverageUnitsFromTmx(extracted, tmxBank, targetLang, fuzzyThreshold));
    setStatusMessage(`Loaded ${FORMAT_LABELS.find((f) => f.id === nextFormat)?.label} sample and extracted ${extracted.length} units.`);
  };

  const handleSourceFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    let detectedFormat: OkapiFilterFormat = format;
    if (ext === 'json') detectedFormat = 'json';
    else if (ext === 'yml' || ext === 'yaml') detectedFormat = 'yaml';
    else if (ext === 'po' || ext === 'pot') detectedFormat = 'po';
    else if (ext === 'properties') detectedFormat = 'properties';
    else if (ext === 'html' || ext === 'htm' || ext === 'xml') detectedFormat = 'html_xml';
    else if (ext === 'srt' || ext === 'vtt') detectedFormat = 'srt';
    else if (ext === 'md') detectedFormat = 'markdown';
    else if (ext === 'xlf' || ext === 'xliff') detectedFormat = 'xliff';

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormat(detectedFormat);
        setFilename(file.name);
        setRawSource(reader.result);
        const extracted = extractWithOkapiFilter(reader.result, detectedFormat, true, srxRules);
        setUnits(leverageUnitsFromTmx(extracted, tmxBank, targetLang, fuzzyThreshold));
        setStatusMessage(`Imported "${file.name}" (${extracted.length} text units).`);
      }
    };
    reader.readAsText(file);
  };

  const handleToggleStep = (id: OkapiPipelineStep['id']) => {
    setPipelineSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const handleMoveStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= pipelineSteps.length) return;
    setPipelineSteps((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  // Run Rainbow Pipeline Steps Deterministically (+ optional Neural MT)
  const handleRunPipeline = async () => {
    setIsRunningPipeline(true);
    const logs: string[] = [];
    let workingUnits = [...units];
    const isStepOn = (id: OkapiPipelineStep['id']) =>
      pipelineSteps.find((s) => s.id === id)?.enabled ?? false;

    const useSrx = isStepOn('segment');
    if (isStepOn('extract')) {
      workingUnits = extractWithOkapiFilter(rawSource, format, useSrx, srxRules);
      logs.push(`[Extract] Parsed ${filename} via ${format.toUpperCase()} filter -> ${workingUnits.length} units (SRX=${useSrx ? 'ON' : 'OFF'}).`);
    }

    if (isStepOn('inline_protect')) {
      const codeCount = workingUnits.reduce((acc, u) => acc + u.inlineCodes.length, 0);
      logs.push(`[Inline Mask] Protected ${codeCount} placeholder/tag tokens across ${workingUnits.length} units.`);
    }

    if (isStepOn('tm_leverage')) {
      workingUnits = leverageUnitsFromTmx(workingUnits, tmxBank, targetLang, fuzzyThreshold);
      const leveraged = workingUnits.filter((u) => (u.tmMatchPct ?? 0) >= fuzzyThreshold).length;
      logs.push(`[TM Leverage] Matched ${leveraged} units >= ${fuzzyThreshold}% similarity against TMX bank (${tmxBank.length} entries).`);
    }

    if (isStepOn('pseudo_translate')) {
      workingUnits = workingUnits.map((u) => ({
        ...u,
        target: pseudoTranslateText(u.source, pseudoOpts),
        status: 'translated',
      }));
      logs.push(`[Pseudo-Translate] Expanded text by +${pseudoOpts.expandPct}% preserving inline codes.`);
    }

    if (isStepOn('mt_translate')) {
      const missingIndices = workingUnits
        .map((u, idx) => (!u.target.trim() ? idx : -1))
        .filter((i) => i >= 0);

      if (missingIndices.length > 0) {
        try {
          const batchPayload = missingIndices.map((idx) => ({
            id: workingUnits[idx].id,
            source: workingUnits[idx].source,
          }));
          const prompt = `Translate the following JSON localization segments from ${sourceLang} to ${targetLang}. Preserve all inline placeholders like {username}, {count}, %s, %d, and HTML tags verbatim. Return strictly a JSON array of objects with keys "id" and "target".\n\n${JSON.stringify(batchPayload)}`;
          const resp = await geminiService.generateTextAndImageContent(prompt);
          const cleaned = (resp.text || '')
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```\s*$/, '')
            .trim();
          const parsed = JSON.parse(cleaned);
          if (Array.isArray(parsed)) {
            const trgMap = new Map<string, string>(parsed.map((r: any) => [String(r.id), String(r.target || '')]));
            workingUnits = workingUnits.map((u) => {
              const translated = trgMap.get(u.id);
              return translated
                ? { ...u, target: translated, status: 'translated' as SegmentStatus }
                : u;
            });
            logs.push(`[Neural MT] Translated ${parsed.length} unmatched units into ${targetLang}.`);
          }
        } catch {
          logs.push('[Neural MT] Skipped or returned non-JSON response; unmatched segments preserved for manual CAT editing.');
        }
      } else {
        logs.push('[Neural MT] All units already populated; zero MT calls needed.');
      }
    }

    if (isStepOn('qa_check')) {
      const foundIssues = runCheckMateQA(workingUnits, qaConfig, tbxGlossary);
      logs.push(`[CheckMate LQA] Completed automated verification -> ${foundIssues.length} issue(s) flagged.`);
    }

    if (isStepOn('merge')) {
      logs.push(`[Target Merge] Assembled localized ${format.toUpperCase()} output and OASIS XLIFF 1.2 / 2.0 packages.`);
    }

    setUnits(workingUnits);
    setPipelineLog(logs);
    setIsRunningPipeline(false);
    setStatusMessage(`Pipeline executed (${pipelineSteps.filter((s) => s.enabled).length} active steps).`);
  };

  const handleNeuralTranslateMissing = async () => {
    const missing = units.filter((u) => !u.target.trim());
    if (missing.length === 0) {
      setStatusMessage('All units already have target translations.');
      return;
    }
    setIsMtTranslating(true);
    try {
      const prompt = `Translate each localization string from ${sourceLang} to ${targetLang}. Keep inline placeholders ({var}, %s, %d, XML/HTML tags) untouched. Respect these TBX terms: ${JSON.stringify(tbxGlossary.map((t) => ({ source: t.sourceTerm, target: t.targetTerm, doNotTranslate: t.doNotTranslate })))}.\nReturn strictly a JSON array of {"id": string, "target": string}.\n\n${JSON.stringify(missing.map((u) => ({ id: u.id, source: u.source })))}`;
      const res = await geminiService.generateTextAndImageContent(prompt);
      const cleaned = (res.text || '')
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```\s*$/, '')
        .trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        const map = new Map<string, string>(parsed.map((x: any) => [String(x.id), String(x.target || '')]));
        setUnits((prev) =>
          prev.map((u) => {
            const tr = map.get(u.id);
            return tr ? { ...u, target: tr, status: 'translated' } : u;
          })
        );
        setStatusMessage(`Pre-translated ${parsed.length} empty unit(s) into ${targetLang}.`);
      }
    } catch {
      setStatusMessage('Neural MT pre-translation failed. You can still edit segments manually or run Pseudo-Translation.');
    } finally {
      setIsMtTranslating(false);
    }
  };

  const handleCommitUnitToTmx = (u: OkapiTextUnit) => {
    if (!u.target.trim()) return;
    const entry: TmxEntry = {
      id: `tm-${Date.now()}`,
      sourceLang,
      targetLang,
      source: u.source,
      target: u.target,
      domain: filename,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setTmxBank((prev) => [entry, ...prev]);
    setStatusMessage(`Committed unit "${u.resname}" to TMX Memory.`);
  };

  // --- Tikal CLI Runner ---
  const handleRunTikalCli = (rawCmd: string) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    let output = '';
    const lower = cmd.toLowerCase();

    if (lower === 'help' || lower === 'tikal' || lower === 'tikal -h' || lower === 'tikal --help') {
      output = [
        'TrueArtAvatar Okapi Tikal CLI Commands:',
        '  tikal -x             Extract active document to XLIFF units using current filter & SRX',
        '  tikal -m             Merge current units back into target format & display output',
        '  tikal -l             Display TM leverage & word/character count table',
        '  tikal -t             Apply TMX fuzzy leveraging (>= ' + fuzzyThreshold + '%) across units',
        '  tikal -p             Apply pseudo-translation (+30% expansion + accents)',
        '  tikal -qc            Execute CheckMate LQA audit and list issues',
        '  tikal -fc            List installed Okapi file filter configurations',
        '  tikal -srx           Segment Ratel test buffer using active SRX 2.0 rules',
        '  clear                Clear console history',
      ].join('\n');
    } else if (lower === 'clear') {
      setCliHistory([]);
      setCliInput('');
      return;
    } else if (lower.startsWith('tikal -x')) {
      const next = extractWithOkapiFilter(rawSource, format, true, srxRules);
      setUnits(next);
      output = `Extracted ${next.length} trans-unit(s) from ${filename} (filter: okf_${format}) -> XLIFF ready.`;
    } else if (lower.startsWith('tikal -m')) {
      output = `Merged ${units.length} unit(s) into ${format.toUpperCase()} (${targetLang}):\n\n${mergedTargetText.slice(0, 650)}${mergedTargetText.length > 650 ? '\n... (truncated)' : ''}`;
    } else if (lower.startsWith('tikal -l')) {
      output = [
        `Leverage Report (${sourceLang} -> ${targetLang})`,
        `  Segments:     ${metrics.totalSegments}`,
        `  Source Words: ${metrics.totalSourceWords}`,
        `  100% Exact:   ${metrics.exact100Count}`,
        `  75-99% Fuzzy: ${metrics.fuzzyHighCount}`,
        `  New Segments: ${metrics.newSegmentsCount}`,
        `  Translated:   ${metrics.translatedCount} / ${metrics.totalSegments}`,
      ].join('\n');
    } else if (lower.startsWith('tikal -t')) {
      const next = leverageUnitsFromTmx(units, tmxBank, targetLang, fuzzyThreshold);
      setUnits(next);
      const hits = next.filter((u) => (u.tmMatchPct ?? 0) >= fuzzyThreshold).length;
      output = `TM Leverage complete: populated ${hits} segment(s) from ${tmxBank.length} TMX entries.`;
    } else if (lower.startsWith('tikal -p')) {
      const next = units.map((u) => ({
        ...u,
        target: pseudoTranslateText(u.source, pseudoOpts),
        status: 'translated' as SegmentStatus,
      }));
      setUnits(next);
      output = `Applied pseudo-translation (+${pseudoOpts.expandPct}%) to ${next.length} segment(s).`;
    } else if (lower.startsWith('tikal -qc')) {
      const found = runCheckMateQA(units, qaConfig, tbxGlossary);
      output =
        found.length === 0
          ? 'CheckMate LQA: 0 errors, 0 warnings. Package passed verification.'
          : `CheckMate LQA found ${found.length} issue(s):\n` +
            found
              .slice(0, 12)
              .map((i) => `  [${i.severity.toUpperCase()}] ${i.resname} (${i.ruleCode}): ${i.message}`)
              .join('\n');
    } else if (lower.startsWith('tikal -fc')) {
      output = FORMAT_LABELS.map((f) => `  okf_${f.id.padEnd(12)} *.${f.ext}  (${f.label})`).join('\n');
    } else if (lower.startsWith('tikal -srx')) {
      const segs = segmentTextWithSrx(ratelSampleText, srxRules);
      output = `SRX 2.0 Segmented (${segs.length} segments):\n` + segs.map((s, i) => `  [${i + 1}] ${s}`).join('\n');
    } else {
      output = `Unrecognized command "${cmd}". Type "help" for Tikal CLI options.`;
    }

    setCliHistory((prev) => [...prev, { cmd, output }]);
    setCliInput('');
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col font-sans">
      {/* Top 3-Zone Bar */}
      <header className="bg-[#0b1021]/95 border-b border-white/10 px-6 py-3.5 flex items-center justify-between gap-8 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition shrink-0"
              title="Back to Hub"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
            <Layers className="w-4.5 h-4.5 text-cyan-300" />
          </div>
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            TrueArtAvatar Okapi
          </h1>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-xs font-medium">
          {(
            [
              { id: 'pipeline', label: 'Rainbow Pipeline' },
              { id: 'editor', label: 'Bilingual Grid' },
              { id: 'checkmate', label: 'CheckMate QA' },
              { id: 'ratel', label: 'Ratel SRX' },
              { id: 'vault', label: 'TMX / TBX Vault' },
              { id: 'tikal', label: 'Tikal CLI' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-1 border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'border-cyan-400 text-white'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleRunPipeline}
            disabled={isRunningPipeline}
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs flex items-center gap-2 whitespace-nowrap shrink-0 transition disabled:opacity-50"
          >
            {isRunningPipeline ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>{isRunningPipeline ? 'Running...' : 'Execute Pipeline'}</span>
          </button>
        </div>
      </header>

      {/* Mobile / Narrow Tab Strip + Live Telemetry Summary Line */}
      <div className="bg-[#090d1b] border-b border-white/10 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'pipeline', label: 'Pipeline' },
              { id: 'editor', label: 'Bilingual Grid' },
              { id: 'checkmate', label: 'CheckMate QA' },
              { id: 'ratel', label: 'Ratel SRX' },
              { id: 'vault', label: 'TMX/TBX' },
              { id: 'tikal', label: 'Tikal CLI' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition ${
                activeTab === tab.id
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono tabular-nums">
          <span>
            Filter: <strong className="text-white">{format.toUpperCase()}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Units: <strong className="text-white">{metrics.totalSegments}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Words: <strong className="text-white">{metrics.totalSourceWords}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Translated:{' '}
            <strong className="text-emerald-400">
              {metrics.translatedCount}/{metrics.totalSegments}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            QA Issues:{' '}
            <strong className={qaIssues.length > 0 ? 'text-amber-300' : 'text-emerald-400'}>
              {qaIssues.length}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <input
            aria-label="Source Locale"
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="w-20 bg-slate-950 border border-white/15 rounded-md px-2 py-1 font-mono text-xs text-slate-200"
          />
          <span className="text-slate-500">→</span>
          <select
            aria-label="Target Locale"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="bg-slate-950 border border-white/15 rounded-md px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyan-400"
          >
            {TARGET_LOCALES.map((loc) => (
              <option key={loc.code} value={loc.code}>
                {loc.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {statusMessage && (
        <div className="bg-cyan-950/50 border-b border-cyan-500/30 px-6 py-2 text-xs text-cyan-200 flex items-center justify-between">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            className="text-cyan-400 hover:text-white text-[11px]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: RAINBOW PIPELINE WORKBENCH */}
      {activeTab === 'pipeline' && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left 7 Cols: Input Filter & Output Serialization */}
          <div className="xl:col-span-7 flex flex-col gap-5">
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <h2 className="text-sm font-semibold text-white">Source Document &amp; Format Filter</h2>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileUploadRef}
                    type="file"
                    accept=".json,.yml,.yaml,.po,.pot,.properties,.html,.xml,.srt,.vtt,.md,.xlf,.xliff,.txt"
                    onChange={handleSourceFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileUploadRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload File</span>
                  </button>
                  <select
                    aria-label="Filter Format"
                    value={format}
                    onChange={(e) => handleLoadSample(e.target.value as OkapiFilterFormat)}
                    className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    {FORMAT_LABELS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <textarea
                value={rawSource}
                onChange={(e) => setRawSource(e.target.value)}
                rows={10}
                spellCheck={false}
                className="w-full bg-slate-950 border border-white/10 rounded-lg p-3 font-mono text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-cyan-400"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-400 font-mono">{filename}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = extractWithOkapiFilter(rawSource, format, true, srxRules);
                    setUnits(leverageUnitsFromTmx(next, tmxBank, targetLang, fuzzyThreshold));
                    setStatusMessage(`Extracted ${next.length} localized units cleanly.`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition whitespace-nowrap"
                >
                  Extract Units to Grid
                </button>
              </div>
            </div>

            {/* Output Standards Package Preview (Merged Target / XLIFF 1.2 / XLIFF 2.0) */}
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-white/10">
                  {(
                    [
                      { id: 'merged', label: 'Merged Target File' },
                      { id: 'xliff12', label: 'OASIS XLIFF 1.2' },
                      { id: 'xliff2', label: 'OASIS XLIFF 2.0' },
                    ] as const
                  ).map((view) => (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => setOutputPreviewKind(view.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition ${
                        outputPreviewKind === view.id
                          ? 'bg-cyan-500 text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {view.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const ext = FORMAT_LABELS.find((f) => f.id === format)?.ext || 'txt';
                      if (outputPreviewKind === 'merged') {
                        downloadFile(mergedTargetText, `localized_${targetLang}.${ext}`);
                      } else if (outputPreviewKind === 'xliff12') {
                        downloadFile(xliff12Output, `${filename}.v12.xlf`, 'application/xml');
                      } else {
                        downloadFile(xliff2Output, `${filename}.v20.xliff`, 'application/xml');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Output</span>
                  </button>
                </div>
              </div>

              <pre className="w-full max-h-72 overflow-auto bg-slate-950 border border-white/10 rounded-lg p-3 font-mono text-xs text-emerald-200 leading-relaxed whitespace-pre-wrap">
                {outputPreviewKind === 'merged'
                  ? mergedTargetText
                  : outputPreviewKind === 'xliff12'
                  ? xliff12Output
                  : xliff2Output}
              </pre>
            </div>
          </div>

          {/* Right 5 Cols: Rainbow Step Orchestrator + Pseudo-Translation Options + Logs */}
          <div className="xl:col-span-5 flex flex-col gap-5">
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Modular Pipeline Steps</h2>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {pipelineSteps.filter((s) => s.enabled).length} / {pipelineSteps.length} enabled
                </span>
              </div>

              <div className="space-y-2">
                {pipelineSteps.map((step, idx) => (
                  <div
                    key={step.id}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border transition ${
                      step.enabled
                        ? 'bg-slate-950/90 border-cyan-500/35'
                        : 'bg-slate-950/40 border-white/10 opacity-60'
                    }`}
                  >
                    <label className="flex items-start gap-2.5 cursor-pointer min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={step.enabled}
                        onChange={() => handleToggleStep(step.id)}
                        className="mt-0.5 accent-cyan-500 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white">
                          <span className="font-mono tabular-nums text-slate-400 mr-1.5">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          {step.name}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{step.description}</div>
                      </div>
                    </label>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveStep(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded bg-white/5 hover:bg-white/10 text-slate-300 disabled:opacity-30"
                        title="Move step up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveStep(idx, 1)}
                        disabled={idx === pipelineSteps.length - 1}
                        className="p-1 rounded bg-white/5 hover:bg-white/10 text-slate-300 disabled:opacity-30"
                        title="Move step down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pseudo-Translation & TM Threshold Parameters */}
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-semibold text-white">Step Parameters</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>TM Fuzzy Threshold</span>
                    <span className="font-mono tabular-nums text-cyan-300">{fuzzyThreshold}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={100}
                    value={fuzzyThreshold}
                    onChange={(e) => setFuzzyThreshold(Number(e.target.value))}
                    className="w-full accent-cyan-500 h-1.5 bg-slate-950 rounded cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>Pseudo Expansion</span>
                    <span className="font-mono tabular-nums text-indigo-300">+{pseudoOpts.expandPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    step={5}
                    value={pseudoOpts.expandPct}
                    onChange={(e) =>
                      setPseudoOpts((p) => ({ ...p, expandPct: Number(e.target.value) }))
                    }
                    className="w-full accent-indigo-500 h-1.5 bg-slate-950 rounded cursor-pointer"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-slate-300 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pseudoOpts.addBrackets}
                    onChange={(e) => setPseudoOpts((p) => ({ ...p, addBrackets: e.target.checked }))}
                    className="accent-cyan-500"
                  />
                  <span>Wrap in [Brackets]</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pseudoOpts.accentCharacters}
                    onChange={(e) =>
                      setPseudoOpts((p) => ({ ...p, accentCharacters: e.target.checked }))
                    }
                    className="accent-cyan-500"
                  />
                  <span>Diacritic Substitution</span>
                </label>
              </div>
            </div>

            {/* Execution Transcript */}
            {pipelineLog.length > 0 && (
              <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-2">
                <h3 className="text-xs font-semibold text-white">Pipeline Execution Summary</h3>
                <div className="bg-slate-950 border border-white/10 rounded-lg p-3 font-mono text-[11px] text-slate-300 space-y-1 max-h-44 overflow-y-auto">
                  {pipelineLog.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {/* TAB 2: BILINGUAL CAT GRID */}
      {activeTab === 'editor' && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 border border-white/10 rounded-xl p-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Bilingual Translation Grid ({sourceLang} → {targetLang})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Inline code tags are automatically extracted and guarded by CheckMate QA rules
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setUnits((prev) => leverageUnitsFromTmx(prev, tmxBank, targetLang, fuzzyThreshold))
                }
                className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-medium text-slate-200 whitespace-nowrap"
              >
                Leverage TMX
              </button>
              <button
                type="button"
                onClick={handleNeuralTranslateMissing}
                disabled={isMtTranslating}
                className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isMtTranslating ? 'Translating...' : 'Neural MT Fill Empty'}</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-white/10 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-950/70 text-[11px] font-semibold text-slate-400">
                    <th className="py-3 px-4 w-20">Unit ID</th>
                    <th className="py-3 px-4 w-44">Resname / Key</th>
                    <th className="py-3 px-4">Source ({sourceLang})</th>
                    <th className="py-3 px-4">Target ({targetLang})</th>
                    <th className="py-3 px-4 w-24 text-right">TM Match</th>
                    <th className="py-3 px-4 w-28 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-xs">
                  {units.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02] align-top">
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-400">{u.id}</td>
                      <td className="py-3 px-4 font-mono text-cyan-300 break-all">{u.resname}</td>
                      <td className="py-3 px-4 text-slate-200 space-y-1.5">
                        <div>{u.source}</div>
                        {u.inlineCodes.length > 0 && (
                          <div className="text-[11px] font-mono text-amber-300">
                            Protected codes: {u.inlineCodes.join(' · ')}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <textarea
                          rows={2}
                          value={u.target}
                          onChange={(e) => {
                            const val = e.target.value;
                            setUnits((prev) =>
                              prev.map((item) =>
                                item.id === u.id
                                  ? { ...item, target: val, status: val.trim() ? 'translated' : 'new' }
                                  : item
                              )
                            );
                          }}
                          placeholder="Enter target translation..."
                          className="w-full bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                        />
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        <span
                          className={
                            (u.tmMatchPct ?? 0) === 100
                              ? 'text-emerald-400 font-bold'
                              : (u.tmMatchPct ?? 0) >= 75
                              ? 'text-cyan-300'
                              : 'text-slate-500'
                          }
                        >
                          {u.tmMatchPct ?? 0}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleCommitUnitToTmx(u)}
                          disabled={!u.target.trim()}
                          className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] text-slate-200 disabled:opacity-40 whitespace-nowrap"
                        >
                          Save to TMX
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      )}

      {/* TAB 3: CHECKMATE LQA INSPECTOR */}
      {activeTab === 'checkmate' && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-white">CheckMate Verification Rules</h2>
              </div>

              {(
                [
                  { key: 'checkEmptyTarget', label: 'Empty or missing target text' },
                  { key: 'checkSameAsSource', label: 'Target identical to source' },
                  { key: 'checkInlineCodes', label: 'Inline codes & placeholder parity' },
                  { key: 'checkNumbers', label: 'Numeric value consistency' },
                  { key: 'checkPunctuation', label: 'Ending punctuation match' },
                  { key: 'checkWhitespace', label: 'Double spaces & leading whitespace' },
                  { key: 'checkTerminology', label: 'TBX glossary & DNT enforcement' },
                  { key: 'checkLengthExpansion', label: 'Target string expansion ceiling' },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.key}
                  className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer py-1 border-b border-white/5 last:border-0"
                >
                  <span>{opt.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(qaConfig[opt.key])}
                    onChange={(e) =>
                      setQaConfig((prev) => ({ ...prev, [opt.key]: e.target.checked }))
                    }
                    className="accent-cyan-500"
                  />
                </label>
              ))}

              <div className="pt-2">
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Max Length Expansion</span>
                  <span className="font-mono tabular-nums text-cyan-300">
                    {Math.round(qaConfig.maxExpansionRatio * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={1.1}
                  max={2.5}
                  step={0.1}
                  value={qaConfig.maxExpansionRatio}
                  onChange={(e) =>
                    setQaConfig((prev) => ({ ...prev, maxExpansionRatio: Number(e.target.value) }))
                  }
                  className="w-full accent-cyan-500 h-1.5 bg-slate-950 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-white/10">
                {(['all', 'error', 'warning', 'info'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setQaSeverityFilter(sev)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize whitespace-nowrap transition ${
                      qaSeverityFilter === sev
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const csv = [
                    'Severity,Rule,Resname,Message,Source,Target',
                    ...qaIssues.map(
                      (i) =>
                        `"${i.severity}","${i.ruleCode}","${i.resname}","${i.message.replace(/"/g, '""')}","${i.sourcePreview.replace(/"/g, '""')}","${i.targetPreview.replace(/"/g, '""')}"`
                    ),
                  ].join('\n');
                  downloadFile(csv, 'checkmate_lqa_report.csv', 'text/csv;charset=utf-8');
                }}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export QA Report CSV</span>
              </button>
            </div>

            {filteredQaIssues.length === 0 ? (
              <div className="bg-slate-900/80 border border-white/10 rounded-xl p-10 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <h3 className="text-sm font-semibold text-white">All Checks Passed</h3>
                <p className="text-xs text-slate-400">
                  Zero quality assurance errors detected under the active CheckMate configuration.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredQaIssues.map((issue) => {
                  const unit = units.find((u) => u.id === issue.unitId);
                  return (
                    <div
                      key={issue.id}
                      className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          {issue.severity === 'error' ? (
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                          )}
                          <span className="font-mono font-semibold text-white">
                            {issue.resname}
                          </span>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="font-mono text-slate-400">{issue.ruleCode}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingUnitId(editingUnitId === issue.unitId ? null : issue.unitId)
                          }
                          className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
                        >
                          {editingUnitId === issue.unitId ? 'Done' : 'Fix Inline'}
                        </button>
                      </div>
                      <p className="text-xs text-slate-300">{issue.message}</p>
                      <div className="text-xs text-slate-400 font-mono bg-slate-950 rounded-lg px-3 py-2 border border-white/5">
                        Source: {issue.sourcePreview}
                      </div>
                      {editingUnitId === issue.unitId && unit ? (
                        <input
                          type="text"
                          value={unit.target}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            setUnits((prev) =>
                              prev.map((u) =>
                                u.id === unit.id
                                  ? { ...u, target: nextVal, status: nextVal.trim() ? 'translated' : 'new' }
                                  : u
                              )
                            );
                          }}
                          placeholder="Enter corrected translation..."
                          className="w-full bg-slate-950 border border-cyan-500/50 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      ) : (
                        <div className="text-xs text-slate-400 font-mono bg-slate-950 rounded-lg px-3 py-2 border border-white/5">
                          Target: {issue.targetPreview || '(empty)'}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      )}

      {/* TAB 4: RATEL SRX 2.0 SEGMENTATION EDITOR */}
      {activeTab === 'ratel' && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Split className="w-4 h-4 text-cyan-400" />
                  <h2 className="text-sm font-semibold text-white">Ratel SRX 2.0 Rules</h2>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={srxUploadRef}
                    type="file"
                    accept=".srx,.xml"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const r = new FileReader();
                      r.onload = () => {
                        if (typeof r.result === 'string') {
                          const parsed = parseSrxXmlToRules(r.result);
                          if (parsed.length) setSrxRules(parsed);
                          setStatusMessage(`Loaded ${parsed.length} rules from ${file.name}.`);
                        }
                      };
                      r.readAsText(file);
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => srxUploadRef.current?.click()}
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 flex items-center gap-1"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Import SRX</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadFile(serializeRulesToSrxXml(srxRules), 'okapi_rules.srx', 'application/xml')}
                    className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export SRX 2.0</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {srxRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="bg-slate-950 border border-white/10 rounded-lg p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono font-semibold ${
                            rule.breakRule ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          {rule.breakRule ? 'BREAK' : 'EXCEPTION'}
                        </span>
                        <span className="text-slate-300 truncate">{rule.description}</span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        Before: <span className="text-slate-200">{rule.beforeBreak || '∅'}</span>{' '}
                        <span className="mx-1.5">·</span> After:{' '}
                        <span className="text-slate-200">{rule.afterBreak || '∅'}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSrxRules((prev) => prev.filter((r) => r.id !== rule.id))}
                      className="p-1.5 rounded text-slate-400 hover:text-rose-400"
                      title="Delete rule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New SRX Rule */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                <h3 className="text-xs font-semibold text-slate-200">Add SRX Rule</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <input
                    value={newRuleBefore}
                    onChange={(e) => setNewRuleBefore(e.target.value)}
                    placeholder="Before break regex"
                    className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 font-mono text-white"
                  />
                  <input
                    value={newRuleAfter}
                    onChange={(e) => setNewRuleAfter(e.target.value)}
                    placeholder="After break regex"
                    className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 font-mono text-white"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <input
                    value={newRuleDesc}
                    onChange={(e) => setNewRuleDesc(e.target.value)}
                    placeholder="Rule description"
                    className="flex-1 bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-white"
                  />
                  <select
                    value={newRuleBreak ? 'yes' : 'no'}
                    onChange={(e) => setNewRuleBreak(e.target.value === 'yes')}
                    className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-white"
                  >
                    <option value="no">Exception</option>
                    <option value="yes">Break</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setSrxRules((prev) => [
                        {
                          id: `srx-${Date.now()}`,
                          breakRule: newRuleBreak,
                          beforeBreak: newRuleBefore,
                          afterBreak: newRuleAfter,
                          description: newRuleDesc || 'Custom rule',
                        },
                        ...prev,
                      ]);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-white">Live SRX Test Buffer</h2>
              <textarea
                rows={4}
                value={ratelSampleText}
                onChange={(e) => setRatelSampleText(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
              />
              <div className="text-xs font-semibold text-slate-300">
                Resulting Segments ({ratelSegments.length})
              </div>
              <div className="space-y-2">
                {ratelSegments.map((seg, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs flex items-start gap-2.5"
                  >
                    <span className="font-mono tabular-nums text-cyan-400 shrink-0">
                      [{idx + 1}]
                    </span>
                    <span className="text-slate-200">{seg}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* TAB 5: TMX 1.4b & TBX RESOURCE VAULT */}
      {activeTab === 'vault' && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* TMX Translation Memory */}
          <div className="lg:col-span-7 bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-white">
                  Translation Memory (TMX 1.4b) · {tmxBank.length} Entries
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={tmxUploadRef}
                  type="file"
                  accept=".tmx,.xml"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const r = new FileReader();
                    r.onload = () => {
                      if (typeof r.result === 'string') {
                        const imported = parseTmxXml(r.result);
                        setTmxBank((prev) => [...imported, ...prev]);
                        setStatusMessage(`Imported ${imported.length} TMX entries.`);
                      }
                    };
                    r.readAsText(file);
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => tmxUploadRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200"
                >
                  Import TMX
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile(serializeTmxBank(tmxBank, sourceLang), 'memory.tmx', 'application/xml')}
                  className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs"
                >
                  Export TMX 1.4b
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={tmSearch}
                onChange={(e) => setTmSearch(e.target.value)}
                placeholder="Concordance search across source & target segments..."
                className="w-full bg-slate-950 border border-white/15 rounded-lg pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {filteredTmx.map((tm) => (
                <div
                  key={tm.id}
                  className="bg-slate-950 border border-white/10 rounded-lg p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>
                      {tm.sourceLang} → {tm.targetLang} · {tm.domain}
                    </span>
                    <div className="flex items-center gap-3">
                      {tmSearch.trim() && (
                        <span className="text-cyan-300 tabular-nums">
                          {computeSimilarityPct(tmSearch, tm.source)}% match
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setTmxBank((prev) => prev.filter((x) => x.id !== tm.id))}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-slate-200">{tm.source}</div>
                  <div className="text-emerald-300">{tm.target}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-white/10 text-xs">
              <input
                value={newTmSource}
                onChange={(e) => setNewTmSource(e.target.value)}
                placeholder="New TM source string"
                className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-white"
              />
              <input
                value={newTmTarget}
                onChange={(e) => setNewTmTarget(e.target.value)}
                placeholder={`Target (${targetLang})`}
                className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newTmSource.trim() || !newTmTarget.trim()) return;
                  setTmxBank((prev) => [
                    {
                      id: `tm-${Date.now()}`,
                      sourceLang,
                      targetLang,
                      source: newTmSource.trim(),
                      target: newTmTarget.trim(),
                      domain: 'Custom',
                      updatedAt: new Date().toISOString().slice(0, 10),
                    },
                    ...prev,
                  ]);
                  setNewTmSource('');
                  setNewTmTarget('');
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
              >
                Add TM Unit
              </button>
            </div>
          </div>

          {/* TBX Terminology Glossary */}
          <div className="lg:col-span-5 bg-slate-900/80 border border-white/10 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-white">
                TBX Glossary ({tbxGlossary.length} Terms)
              </h2>
              <button
                type="button"
                onClick={() => downloadFile(serializeGlossaryToTbx(tbxGlossary, sourceLang, targetLang), 'glossary.tbx', 'application/xml')}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200"
              >
                Export TBX
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {tbxGlossary.map((t) => (
                <div
                  key={t.id}
                  className="bg-slate-950 border border-white/10 rounded-lg p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {t.sourceTerm} → {t.targetTerm}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTbxGlossary((prev) => prev.filter((x) => x.id !== t.id))}
                      className="text-slate-500 hover:text-rose-400 text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t.doNotTranslate ? 'Do Not Translate' : 'Approved Term'}
                    {t.forbiddenTarget ? ` · Forbidden: ${t.forbiddenTarget}` : ''}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={newTermSrc}
                  onChange={(e) => setNewTermSrc(e.target.value)}
                  placeholder="Source term"
                  className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-white"
                />
                <input
                  value={newTermTrg}
                  onChange={(e) => setNewTermTrg(e.target.value)}
                  placeholder="Target term"
                  className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newTermDnt}
                    onChange={(e) => setNewTermDnt(e.target.checked)}
                    className="accent-cyan-500"
                  />
                  <span>Do-Not-Translate (DNT)</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!newTermSrc.trim()) return;
                    setTbxGlossary((prev) => [
                      ...prev,
                      {
                        id: `tbx-${Date.now()}`,
                        sourceTerm: newTermSrc.trim(),
                        targetTerm: newTermDnt ? newTermSrc.trim() : newTermTrg.trim() || newTermSrc.trim(),
                        doNotTranslate: newTermDnt,
                      },
                    ]);
                    setNewTermSrc('');
                    setNewTermTrg('');
                    setNewTermDnt(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
                >
                  Add Term
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* TAB 6: TIKAL BATCH CLI RUNNER */}
      {activeTab === 'tikal' && (
        <main className="flex-1 max-w-[1400px] w-full mx-auto p-6 space-y-4">
          <div className="bg-slate-900/90 border border-white/10 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-white">Tikal Batch CLI Runner</h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['tikal -x', 'tikal -t', 'tikal -qc', 'tikal -l', 'tikal -m', 'tikal -srx'].map(
                  (presetCmd) => (
                    <button
                      key={presetCmd}
                      type="button"
                      onClick={() => handleRunTikalCli(presetCmd)}
                      className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-white/15 font-mono text-[11px] text-cyan-300 transition"
                    >
                      {presetCmd}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="bg-black/80 border border-white/10 rounded-lg p-4 font-mono text-xs space-y-3 min-h-[340px] max-h-[480px] overflow-y-auto">
              {cliHistory.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="text-cyan-400">$ {item.cmd}</div>
                  <pre className="text-slate-300 whitespace-pre-wrap leading-relaxed pl-2">
                    {item.output}
                  </pre>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRunTikalCli(cliInput);
              }}
              className="flex items-center gap-2"
            >
              <input
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                placeholder='Enter Tikal command (e.g. "tikal -x", "tikal -qc", "help")'
                className="flex-1 bg-slate-950 border border-white/15 rounded-lg px-3 py-2 font-mono text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs whitespace-nowrap"
              >
                Run Command
              </button>
            </form>
          </div>
        </main>
      )}
    </div>
  );
};

export default OkapiLocalizationStudio;
