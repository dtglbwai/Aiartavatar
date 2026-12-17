import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  FileText,
  LayoutGrid,
  Columns,
  Layers,
  GitCompare,
  BarChart3,
  BookOpen,
  Download,
  Upload,
  Plus,
  Trash2,
  Lock,
  Unlock,
  Play,
  Square,
  Sparkles,
  Search,
  ChevronUp,
  ChevronDown,
  Undo2,
  Redo2,
  Maximize2,
  Minimize2,
  Printer,
  Tag,
  MessageSquarePlus,
  CheckCircle2,
  AlertTriangle,
  Clapperboard,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { ChatMode } from '../types';
import { geminiService } from '../services/geminiService';
import {
  BREAKDOWN_CATEGORY_COLORS,
  BreakdownCategory,
  BeatCard,
  CharacterBibleEntry,
  RevisionColorId,
  ScreenplayElement,
  ScreenplayElementType,
  ScreenplayProject,
  ScriptNote,
  autoScanBreakdownTags,
  buildPrintableScreenplayHtml,
  buildSmartTypeDictionary,
  buildStripboardFromScenes,
  computeAutoContdIndices,
  computeFountainDiff,
  computeScreenplayAnalytics,
  createInitialScreenplayProject,
  extractSceneSummaries,
  paginateElements,
  parseFDX,
  parseFountainToProjectData,
  parseOSF,
  serializeProjectToFountain,
  serializeToFDX,
  serializeToOSF,
} from '../utils/screenplayEngine';

interface TrueArtAvatarSStudioProps {
  onBack?: () => void;
  onNavigate?: (mode: ChatMode) => void;
}

type WorkspaceTab =
  | 'editor'
  | 'cards'
  | 'beatboard'
  | 'breakdown'
  | 'revisions'
  | 'analytics'
  | 'titlepage';

type EditorMode = 'page' | 'fountain' | 'split';

const STORAGE_KEY = 'trueartavatarS_workspace_v1';

const ELEMENT_LABELS: Record<ScreenplayElementType, string> = {
  scene_heading: 'Scene Heading',
  action: 'Action',
  character: 'Character',
  parenthetical: 'Parenthetical',
  dialogue: 'Dialogue',
  dual_character: 'Dual Character',
  dual_parenthetical: 'Dual Paren',
  dual_dialogue: 'Dual Dialogue',
  transition: 'Transition',
  shot: 'Shot',
  centered: 'Centered',
  section: 'Act / Section',
  synopsis: 'Synopsis',
  lyrics: 'Lyrics',
  page_break: 'Page Break',
};

const QUICK_INSERT_TYPES: { type: ScreenplayElementType; short: string; shortcut: string }[] = [
  { type: 'scene_heading', short: 'Scene', shortcut: '1' },
  { type: 'action', short: 'Action', shortcut: '2' },
  { type: 'character', short: 'Character', shortcut: '3' },
  { type: 'parenthetical', short: 'Paren', shortcut: '4' },
  { type: 'dialogue', short: 'Dialogue', shortcut: '5' },
  { type: 'transition', short: 'Transition', shortcut: '6' },
  { type: 'shot', short: 'Shot', shortcut: '7' },
  { type: 'centered', short: 'Center', shortcut: '8' },
];

const CARD_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6', '#f43f5e'];

const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function downloadText(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const TrueArtAvatarSStudio: React.FC<TrueArtAvatarSStudioProps> = ({
  onBack,
  onNavigate,
}) => {
  const [project, setProject] = useState<ScreenplayProject>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.elements) && parsed.titlePage) {
          return parsed as ScreenplayProject;
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return createInitialScreenplayProject();
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('editor');
  const [editorMode, setEditorMode] = useState<EditorMode>('page');
  const [fountainDraft, setFountainDraft] = useState<string>(() =>
    serializeProjectToFountain(project.titlePage, project.elements, project.showSceneNumbers)
  );
  const [selectedElId, setSelectedElId] = useState<string>(project.elements[0]?.id || '');
  const [focusMode, setFocusMode] = useState(false);
  const [showNavigator, setShowNavigator] = useState(true);
  const [showSideInspector, setShowSideInspector] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [cardColumns, setCardColumns] = useState<2 | 3 | 4>(3);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Undo / Redo History
  const [undoStack, setUndoStack] = useState<ScreenplayElement[][]>([]);
  const [redoStack, setRedoStack] = useState<ScreenplayElement[][]>([]);

  // Table Read (Web Speech Synthesis)
  const [isReading, setIsReading] = useState(false);
  const [readingElId, setReadingElId] = useState<string | null>(null);
  const readingAbortRef = useRef(false);

  // Beat / AI Co-Writer / Coverage State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiCoverageReport, setAiCoverageReport] = useState<string>('');
  const [aiScenePrompt, setAiScenePrompt] = useState('');
  const [newBeatTitle, setNewBeatTitle] = useState('');
  const [newBeatAct, setNewBeatAct] = useState<BeatCard['act']>('Act I');
  const [newBeatSummary, setNewBeatSummary] = useState('');

  // Script Notes Input
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteCat, setNewNoteCat] = useState<ScriptNote['category']>('Director');

  // Breakdown / Stripboard State
  const [selectedSceneForTag, setSelectedSceneForTag] = useState<string>('');
  const [newTagCategory, setNewTagCategory] = useState<BreakdownCategory>('Props');
  const [newTagItem, setNewTagItem] = useState('');
  const [shootDayOverrides, setShootDayOverrides] = useState<Record<string, number>>({});

  // Diff Snapshot State
  const [compareSnapshotId, setCompareSnapshotId] = useState<string>('');
  const [snapshotLabel, setSnapshotLabel] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persist workspace locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      // ignore quota
    }
  }, [project]);

  const notify = useCallback((msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Derived Screenplay Structures
  const scenes = useMemo(
    () => extractSceneSummaries(project.elements, project.indexCards),
    [project.elements, project.indexCards]
  );

  const smartType = useMemo(
    () => buildSmartTypeDictionary(project.elements),
    [project.elements]
  );

  const contdIds = useMemo(
    () => computeAutoContdIndices(project.elements),
    [project.elements]
  );

  const pages = useMemo(() => paginateElements(project.elements), [project.elements]);

  const analytics = useMemo(
    () => computeScreenplayAnalytics(project.elements, scenes),
    [project.elements, scenes]
  );

  const stripboard = useMemo(() => {
    const base = buildStripboardFromScenes(scenes);
    return base.map((strip) => ({
      ...strip,
      shootDay: shootDayOverrides[strip.sceneId] ?? strip.shootDay,
    }));
  }, [scenes, shootDayOverrides]);

  const activeRevision = useMemo(
    () =>
      project.revisions.find((r) => r.id === project.activeRevisionId) ||
      project.revisions[0],
    [project.revisions, project.activeRevisionId]
  );

  const selectedElement = useMemo(
    () => project.elements.find((e) => e.id === selectedElId) || project.elements[0],
    [project.elements, selectedElId]
  );

  // Sync fountain draft when switching to fountain/split modes
  const syncFountainFromElements = useCallback(
    (nextTitle = project.titlePage, nextElements = project.elements) => {
      setFountainDraft(
        serializeProjectToFountain(nextTitle, nextElements, project.showSceneNumbers)
      );
    },
    [project.titlePage, project.elements, project.showSceneNumbers]
  );

  const commitElements = useCallback(
    (nextElements: ScreenplayElement[], pushHistory = true) => {
      setProject((prev) => {
        if (pushHistory) {
          setUndoStack((u) => [...u.slice(-24), prev.elements]);
          setRedoStack([]);
        }
        return { ...prev, elements: nextElements };
      });
    },
    []
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, project.elements]);
    setProject((p) => ({ ...p, elements: prev }));
    syncFountainFromElements(project.titlePage, prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, project.elements]);
    setProject((p) => ({ ...p, elements: next }));
    syncFountainFromElements(project.titlePage, next);
  };

  const handleElementTextChange = (id: string, value: string) => {
    const markRevised = project.activeRevisionId !== 'white';
    const next = project.elements.map((el) =>
      el.id === id
        ? {
            ...el,
            text:
              el.type === 'scene_heading' || el.type === 'character' || el.type === 'transition'
                ? value
                : value,
            revised: markRevised ? true : el.revised,
            revisionId: markRevised ? project.activeRevisionId : el.revisionId,
          }
        : el
    );
    commitElements(next, false);
  };

  const handleElementTypeChange = (id: string, nextType: ScreenplayElementType) => {
    const idx = project.elements.findIndex((e) => e.id === id);
    if (idx === -1) return;
    const target = project.elements[idx];
    let nextText = target.text;
    if (nextType === 'scene_heading' || nextType === 'character' || nextType === 'transition') {
      nextText = nextText.toUpperCase();
    } else if (nextType === 'parenthetical' && nextText && !nextText.startsWith('(')) {
      nextText = `(${nextText.replace(/[()]/g, '')})`;
    }
    const nextSceneNumber =
      nextType === 'scene_heading'
        ? target.sceneNumber || (project.scenesLocked ? `${scenes.length}A` : String(scenes.length + 1))
        : undefined;
    const next = project.elements.map((el) =>
      el.id === id ? { ...el, type: nextType, text: nextText, sceneNumber: nextSceneNumber } : el
    );
    commitElements(next);
  };

  const insertElementAfter = (
    afterId: string,
    type: ScreenplayElementType,
    initialText = ''
  ) => {
    const idx = project.elements.findIndex((e) => e.id === afterId);
    const insertIdx = idx === -1 ? project.elements.length : idx + 1;
    const markRevised = project.activeRevisionId !== 'white';

    let sceneNum: string | undefined;
    if (type === 'scene_heading') {
      if (project.scenesLocked) {
        const prevScene = [...project.elements]
          .slice(0, insertIdx)
          .reverse()
          .find((e) => e.type === 'scene_heading');
        sceneNum = prevScene?.sceneNumber ? `${prevScene.sceneNumber}A` : '1A';
      } else {
        sceneNum = String(scenes.length + 1);
      }
    }

    const newEl: ScreenplayElement = {
      id: makeId(),
      type,
      text: initialText,
      sceneNumber: sceneNum,
      revised: markRevised,
      revisionId: markRevised ? project.activeRevisionId : undefined,
    };
    const next = [
      ...project.elements.slice(0, insertIdx),
      newEl,
      ...project.elements.slice(insertIdx),
    ];
    commitElements(next);
    setSelectedElId(newEl.id);
  };

  const deleteElement = (id: string) => {
    if (project.elements.length <= 1) return;
    const idx = project.elements.findIndex((e) => e.id === id);
    const next = project.elements.filter((e) => e.id !== id);
    commitElements(next);
    const fallback = next[Math.max(0, idx - 1)];
    if (fallback) setSelectedElId(fallback.id);
  };

  const insertDualDialogueBlock = () => {
    const baseIdx = project.elements.findIndex((e) => e.id === selectedElId);
    const insertAt = baseIdx === -1 ? project.elements.length : baseIdx + 1;
    const dualEls: ScreenplayElement[] = [
      { id: makeId(), type: 'dual_character', text: 'SPEAKER ONE', dualSide: 'left' },
      { id: makeId(), type: 'dual_dialogue', text: 'Overlapping line on left.', dualSide: 'left' },
      { id: makeId(), type: 'dual_character', text: 'SPEAKER TWO', dualSide: 'right' },
      { id: makeId(), type: 'dual_dialogue', text: 'Simultaneous response on right.', dualSide: 'right' },
    ];
    const next = [
      ...project.elements.slice(0, insertAt),
      ...dualEls,
      ...project.elements.slice(insertAt),
    ];
    commitElements(next);
    setSelectedElId(dualEls[0].id);
    notify('Inserted Dual Dialogue block');
  };

  const handleElementKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>,
    el: ScreenplayElement
  ) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const cycle: ScreenplayElementType[] = [
        'scene_heading',
        'action',
        'character',
        'parenthetical',
        'dialogue',
        'transition',
      ];
      const currIdx = cycle.indexOf(el.type);
      const nextIdx = e.shiftKey
        ? (currIdx - 1 + cycle.length) % cycle.length
        : (currIdx + 1) % cycle.length;
      handleElementTypeChange(el.id, cycle[nextIdx]);
      return;
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const nextTypeMap: Record<ScreenplayElementType, ScreenplayElementType> = {
        scene_heading: 'action',
        action: el.text.trim() === '' ? 'character' : 'action',
        character: 'dialogue',
        parenthetical: 'dialogue',
        dialogue: 'action',
        dual_character: 'dual_dialogue',
        dual_parenthetical: 'dual_dialogue',
        dual_dialogue: 'action',
        transition: 'scene_heading',
        shot: 'action',
        centered: 'action',
        section: 'scene_heading',
        synopsis: 'action',
        lyrics: 'lyrics',
        page_break: 'scene_heading',
      };
      insertElementAfter(el.id, nextTypeMap[el.type] || 'action');
    }

    if ((e.metaKey || e.ctrlKey) && /^[1-8]$/.test(e.key)) {
      e.preventDefault();
      const mapped = QUICK_INSERT_TYPES[Number(e.key) - 1];
      if (mapped) handleElementTypeChange(el.id, mapped.type);
    }
  };

  const handleFountainChange = (value: string) => {
    setFountainDraft(value);
    const parsed = parseFountainToProjectData(value);
    setProject((prev) => ({
      ...prev,
      titlePage: { ...prev.titlePage, ...parsed.titlePage },
      elements: parsed.elements,
    }));
  };

  // File Import (.fountain, .txt, .fdx, .osf, .tuas)
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    try {
      if (ext === 'tuas' || ext === 'json') {
        const parsed = JSON.parse(text) as ScreenplayProject;
        if (Array.isArray(parsed.elements)) {
          setProject(parsed);
          syncFountainFromElements(parsed.titlePage, parsed.elements);
          notify(`Imported ${file.name} (TrueArtAvatarS Bundle)`);
        }
      } else if (ext === 'fdx' || text.includes('<FinalDraft')) {
        const parsed = parseFDX(text);
        setProject((prev) => ({
          ...prev,
          titlePage: { ...prev.titlePage, ...parsed.titlePage },
          elements: parsed.elements,
        }));
        syncFountainFromElements(parsed.titlePage, parsed.elements);
        notify(`Imported FDX screenplay (${parsed.elements.length} elements)`);
      } else if (ext === 'osf' || text.includes('<OpenScreenplayFormat')) {
        const parsed = parseOSF(text);
        setProject((prev) => ({
          ...prev,
          titlePage: { ...prev.titlePage, ...parsed.titlePage },
          elements: parsed.elements,
        }));
        syncFountainFromElements(parsed.titlePage, parsed.elements);
        notify(`Imported OSF screenplay (${parsed.elements.length} elements)`);
      } else {
        const parsed = parseFountainToProjectData(text);
        setProject((prev) => ({
          ...prev,
          titlePage: { ...prev.titlePage, ...parsed.titlePage },
          elements: parsed.elements,
        }));
        setFountainDraft(text);
        notify(`Imported Fountain script (${parsed.elements.length} elements)`);
      }
    } catch {
      notify('Unable to parse file format. Check XML/Fountain structure.');
    }
    e.target.value = '';
  };

  // Exports
  const baseSlug = (project.titlePage.title || 'trueartavatars-script')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const handleExportFountain = () => {
    const content = serializeProjectToFountain(
      project.titlePage,
      project.elements,
      project.showSceneNumbers
    );
    downloadText(`${baseSlug}.fountain`, content, 'text/plain;charset=utf-8');
    notify(`Exported ${baseSlug}.fountain`);
  };

  const handleExportFDX = () => {
    const xml = serializeToFDX(project.titlePage, project.elements);
    downloadText(`${baseSlug}.fdx`, xml, 'application/xml;charset=utf-8');
    notify(`Exported ${baseSlug}.fdx (Standard FDX XML)`);
  };

  const handleExportOSF = () => {
    const xml = serializeToOSF(project.titlePage, project.elements);
    downloadText(`${baseSlug}.osf`, xml, 'application/xml;charset=utf-8');
    notify(`Exported ${baseSlug}.osf (Open Screenplay Format)`);
  };

  const handleExportTUAS = () => {
    downloadText(
      `${baseSlug}.tuas`,
      JSON.stringify(project, null, 2),
      'application/json;charset=utf-8'
    );
    notify(`Exported ${baseSlug}.tuas (Complete TrueArtAvatarS Archive)`);
  };

  const handleExportPrintableHtml = () => {
    const html = buildPrintableScreenplayHtml(project);
    downloadText(`${baseSlug}-print.html`, html, 'text/html;charset=utf-8');
    notify(`Downloaded ${baseSlug}-print.html (Open in browser & Print → Save as PDF)`);
  };

  const handleExportBreakdownCsv = () => {
    const rows = [
      ['Scene #', 'INT/EXT', 'Day/Night', 'Heading', 'Page Eighths', 'Shoot Day', 'Cast', 'Tagged Items'].join(','),
      ...stripboard.map((s) => {
        const items = project.breakdownTags
          .filter((t) => t.sceneId === s.sceneId)
          .map((t) => `[${t.category}] ${t.item}`)
          .join('; ');
        return [
          `"${s.sceneNumber}"`,
          s.intExt,
          s.dayNight,
          `"${s.heading.replace(/"/g, '""')}"`,
          `"${s.eighths}/8"`,
          s.shootDay,
          `"${s.cast.join(', ')}"`,
          `"${items.replace(/"/g, '""')}"`,
        ].join(',');
      }),
    ].join('\n');
    downloadText(`${baseSlug}-breakdown.csv`, rows, 'text/csv;charset=utf-8');
    notify(`Exported ${baseSlug}-breakdown.csv`);
  };

  // Find & Replace
  const handleReplaceAll = () => {
    if (!findText) return;
    const re = new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    let count = 0;
    const next = project.elements.map((el) => {
      if (re.test(el.text)) {
        count++;
        return { ...el, text: el.text.replace(re, replaceText) };
      }
      return el;
    });
    commitElements(next);
    notify(`Replaced ${count} matching elements`);
  };

  // Table Read Voice Playback (distinct voice pitch per speaker via Web Speech API)
  const stopTableRead = useCallback(() => {
    readingAbortRef.current = true;
    setIsReading(false);
    setReadingElId(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => () => stopTableRead(), [stopTableRead]);

  const startTableRead = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      notify('Speech synthesis is unavailable in this browser.');
      return;
    }
    readingAbortRef.current = false;
    setIsReading(true);

    const startIdx = Math.max(
      0,
      project.elements.findIndex((e) => e.id === selectedElId)
    );
    const speakable = project.elements
      .slice(startIdx)
      .filter((e) => ['scene_heading', 'action', 'character', 'dialogue', 'dual_dialogue'].includes(e.type));

    const voices = window.speechSynthesis.getVoices();
    let idx = 0;
    let lastSpeaker = 'NARRATOR';

    const nextUtterance = () => {
      if (readingAbortRef.current || idx >= speakable.length) {
        setIsReading(false);
        setReadingElId(null);
        return;
      }
      const el = speakable[idx++];
      if (el.type === 'character') {
        lastSpeaker = el.text.replace(/\([^)]+\)/g, '').trim();
        nextUtterance();
        return;
      }
      setReadingElId(el.id);
      const utter = new SpeechSynthesisUtterance(el.text);
      if (el.type === 'action' || el.type === 'scene_heading') {
        utter.rate = 1.05;
        utter.pitch = 0.92;
      } else {
        const hash = lastSpeaker.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        if (voices.length > 0) utter.voice = voices[hash % voices.length];
        utter.pitch = 0.85 + (hash % 5) * 0.08;
        utter.rate = 1.0;
      }
      utter.onend = () => nextUtterance();
      utter.onerror = () => nextUtterance();
      window.speechSynthesis.speak(utter);
    };
    nextUtterance();
  };

  // Scene Reorder via Index Cards
  const moveSceneBlock = (sceneIdx: number, dir: -1 | 1) => {
    const targetIdx = sceneIdx + dir;
    if (targetIdx < 0 || targetIdx >= scenes.length) return;
    const preHeader = project.elements.slice(0, scenes[0].startElementIndex);
    const blocks = scenes.map((s) =>
      project.elements.slice(s.startElementIndex, s.endElementIndex + 1)
    );
    const [moved] = blocks.splice(sceneIdx, 1);
    blocks.splice(targetIdx, 0, moved);
    const rebuilt = [...preHeader, ...blocks.flat()].map((el) => el);
    if (!project.scenesLocked) {
      let n = 1;
      for (const el of rebuilt) {
        if (el.type === 'scene_heading') el.sceneNumber = String(n++);
      }
    }
    commitElements(rebuilt);
    notify(`Moved Scene ${scenes[sceneIdx].sceneNumber} ${dir === -1 ? 'earlier' : 'later'}`);
  };

  const addNewSceneFromCard = () => {
    const nextNum = project.scenesLocked
      ? `${scenes.length}A`
      : String(scenes.length + 1);
    const newHeading: ScreenplayElement = {
      id: makeId(),
      type: 'scene_heading',
      text: 'INT. NEW LOCATION - DAY',
      sceneNumber: nextNum,
    };
    const newAction: ScreenplayElement = {
      id: makeId(),
      type: 'action',
      text: 'Describe what happens as the scene opens.',
    };
    commitElements([...project.elements, newHeading, newAction]);
    setSelectedElId(newHeading.id);
    notify(`Created Scene ${nextNum}`);
  };

  // Beat Board Actions
  const addBeatCard = () => {
    if (!newBeatTitle.trim()) return;
    const card: BeatCard = {
      id: makeId(),
      act: newBeatAct,
      title: newBeatTitle.trim(),
      summary: newBeatSummary.trim() || 'Beat summary pending.',
      color: CARD_COLORS[project.beatBoard.length % CARD_COLORS.length],
      durationMins: 5,
    };
    setProject((p) => ({ ...p, beatBoard: [...p.beatBoard, card] }));
    setNewBeatTitle('');
    setNewBeatSummary('');
    notify('Added Beat Card to Beat Board');
  };

  const sendBeatToScript = async (beat: BeatCard, useAi = false) => {
    if (!useAi) {
      const heading: ScreenplayElement = {
        id: makeId(),
        type: 'scene_heading',
        text: `INT. ${beat.title.toUpperCase()} - DAY`,
        sceneNumber: String(scenes.length + 1),
      };
      const synopsis: ScreenplayElement = {
        id: makeId(),
        type: 'synopsis',
        text: beat.summary,
      };
      const action: ScreenplayElement = {
        id: makeId(),
        type: 'action',
        text: beat.summary,
      };
      commitElements([...project.elements, synopsis, heading, action]);
      setActiveTab('editor');
      setSelectedElId(heading.id);
      notify(`Converted "${beat.title}" into Scene ${heading.sceneNumber}`);
      return;
    }

    setAiLoading(true);
    try {
      const castList = smartType.characters.slice(0, 6).join(', ') || 'MARA, DEVON';
      const prompt = `Write one properly formatted Fountain screenplay scene based on this beat.
Title: ${project.titlePage.title}
Beat Act: ${beat.act}
Beat Title: ${beat.title}
Beat Summary: ${beat.summary}
Existing Characters: ${castList}
Output ONLY valid Fountain screenplay lines starting with INT. or EXT. slugline, vivid visual action, and sharp character dialogue. No markdown code fences.`;
      const res = await geminiService.generateTextAndImageContent(prompt);
      const cleaned = (res.text || '').replace(/```[a-z]*\n?/gi, '').replace(/```/g, '').trim();
      const parsed = parseFountainToProjectData(cleaned);
      if (parsed.elements.length > 0) {
        commitElements([...project.elements, ...parsed.elements]);
        setActiveTab('editor');
        setSelectedElId(parsed.elements[0].id);
        notify(`AI generated ${parsed.elements.length} elements from "${beat.title}"`);
      }
    } catch {
      notify('AI scene generation encountered an error.');
    } finally {
      setAiLoading(false);
    }
  };

  // AI Co-Writer Helpers
  const handleAiGenerateScene = async () => {
    if (!aiScenePrompt.trim()) return;
    setAiLoading(true);
    try {
      const cast = smartType.characters.slice(0, 6).join(', ') || 'MARA, DEVON';
      const prompt = `You are a veteran Hollywood screenwriter. Draft one crisp, production-ready Fountain scene for:
"${aiScenePrompt}"
Project Title: ${project.titlePage.title}
Characters in script: ${cast}
Start with INT./EXT. slugline, keep action blocks <= 4 lines, include subtext-rich dialogue. Return raw Fountain only (no markdown fences).`;
      const res = await geminiService.generateTextAndImageContent(prompt);
      const cleaned = (res.text || '').replace(/```[a-z]*\n?/gi, '').replace(/```/g, '').trim();
      const parsed = parseFountainToProjectData(cleaned);
      if (parsed.elements.length > 0) {
        commitElements([...project.elements, ...parsed.elements]);
        setAiScenePrompt('');
        setActiveTab('editor');
        setSelectedElId(parsed.elements[0].id);
        notify(`Appended AI-drafted scene (${parsed.elements.length} elements)`);
      }
    } catch {
      notify('Could not generate AI scene right now.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiCoverageReport = async () => {
    setAiLoading(true);
    try {
      const scriptText = serializeProjectToFountain(
        project.titlePage,
        project.elements,
        false
      ).slice(0, 12000);
      const prompt = `Provide an executive Hollywood studio script coverage report for this screenplay excerpt. Include:
1. Logline (1-2 sentences)
2. Structure & Pacing Critique
3. Dialogue & Subtext Assessment
4. 3 Concrete Rewrite Recommendations
5. Overall Verdict (Pass / Consider / Recommend)

SCREENPLAY:
${scriptText}`;
      const res = await geminiService.generateTextAndImageContent(prompt);
      setAiCoverageReport(res.text || 'Coverage generation complete.');
      notify('Generated Studio Script Coverage Report');
    } catch {
      notify('Unable to generate coverage report.');
    } finally {
      setAiLoading(false);
    }
  };

  // Revision & Snapshot Actions
  const saveSnapshot = () => {
    const snap = {
      id: makeId(),
      label: snapshotLabel.trim() || `${activeRevision.name} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
      revisionId: project.activeRevisionId,
      createdAt: new Date().toLocaleString(),
      fountainText: serializeProjectToFountain(project.titlePage, project.elements, project.showSceneNumbers),
      elementCount: project.elements.length,
      pageCount: pages.length,
    };
    setProject((p) => ({ ...p, snapshots: [snap, ...p.snapshots] }));
    setCompareSnapshotId(snap.id);
    setSnapshotLabel('');
    notify(`Saved snapshot "${snap.label}"`);
  };

  const diffLines = useMemo(() => {
    const snap = project.snapshots.find((s) => s.id === compareSnapshotId);
    if (!snap) return [];
    const currentFountain = serializeProjectToFountain(
      project.titlePage,
      project.elements,
      project.showSceneNumbers
    );
    return computeFountainDiff(snap.fountainText, currentFountain);
  }, [compareSnapshotId, project]);

  // Script Notes Actions
  const addScriptNote = () => {
    if (!newNoteText.trim() || !selectedElement) return;
    const catColors: Record<ScriptNote['category'], string> = {
      Director: '#f59e0b',
      Rewrite: '#ef4444',
      Producer: '#06b6d4',
      Continuity: '#10b981',
      General: '#8b5cf6',
    };
    const note: ScriptNote = {
      id: makeId(),
      elementId: selectedElement.id,
      author: newNoteCat,
      category: newNoteCat,
      color: catColors[newNoteCat],
      text: newNoteText.trim(),
      resolved: false,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setProject((p) => ({ ...p, scriptNotes: [note, ...p.scriptNotes] }));
    setNewNoteText('');
    notify(`Added ${newNoteCat} ScriptNote`);
  };

  // Breakdown Tagging Actions
  const effectiveTagSceneId = selectedSceneForTag || scenes[0]?.id || '';
  const handleAutoScanBreakdown = () => {
    const scanned = autoScanBreakdownTags(project.elements, scenes);
    setProject((p) => ({ ...p, breakdownTags: scanned }));
    notify(`Auto-scanned ${scanned.length} production breakdown tags`);
  };

  const addManualTag = () => {
    if (!newTagItem.trim() || !effectiveTagSceneId) return;
    setProject((p) => ({
      ...p,
      breakdownTags: [
        ...p.breakdownTags,
        {
          id: makeId(),
          sceneId: effectiveTagSceneId,
          category: newTagCategory,
          item: newTagItem.trim(),
        },
      ],
    }));
    setNewTagItem('');
  };

  // Element Styles inside Courier 12pt Page Canvas
  const renderPageCanvas = () => {
    return (
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#070913] space-y-6">
        {pages.map((pageEls, pageIdx) => (
          <div
            key={`script-page-${pageIdx}`}
            className="relative mx-auto w-full max-w-[816px] min-h-[1056px] rounded-md shadow-2xl border border-black/20 px-10 sm:px-16 pt-14 pb-16 transition-colors"
            style={{
              backgroundColor: activeRevision.hex,
              color: '#111827',
              fontFamily: '"Courier Prime", "Courier New", Courier, monospace',
              fontSize: '15px',
              lineHeight: '1.35',
            }}
          >
            {/* Watermark Overlay */}
            {project.watermarkEnabled && (
              <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
                style={{ opacity: project.watermarkOpacity }}
              >
                <span className="-rotate-45 text-3xl sm:text-5xl font-black tracking-widest text-slate-900 uppercase text-center">
                  {project.watermarkText}
                </span>
              </div>
            )}

            {/* Top Page Header (Revision Color + Page Number) */}
            <div className="flex items-center justify-between text-xs text-slate-500 mb-6 pb-2 border-b border-slate-300/60">
              <span>
                {activeRevision.id === 'white'
                  ? project.titlePage.title
                  : `${activeRevision.name.toUpperCase()} (${activeRevision.date})`}
              </span>
              <span className="font-bold tabular-nums">{pageIdx + 1}.</span>
            </div>

            {/* Elements */}
            <div className="space-y-2.5 relative z-10">
              {(() => {
                const nodes: React.ReactNode[] = [];
                let i = 0;
                while (i < pageEls.length) {
                  const el = pageEls[i];

                  // Pair Dual Dialogue blocks side by side
                  if (el.type === 'dual_character' && el.dualSide === 'left') {
                    const left: ScreenplayElement[] = [];
                    const right: ScreenplayElement[] = [];
                    while (i < pageEls.length && pageEls[i].dualSide === 'left') {
                      left.push(pageEls[i]);
                      i++;
                    }
                    while (i < pageEls.length && pageEls[i].dualSide === 'right') {
                      right.push(pageEls[i]);
                      i++;
                    }
                    const renderDualColumn = (col: ScreenplayElement[]) =>
                      col.map((d) => (
                        <div
                          key={d.id}
                          onClick={() => setSelectedElId(d.id)}
                          className={`rounded px-1.5 py-0.5 ${
                            selectedElId === d.id ? 'bg-indigo-500/15 ring-1 ring-indigo-500/50' : ''
                          }`}
                        >
                          <input
                            value={d.text}
                            onChange={(e) => handleElementTextChange(d.id, e.target.value)}
                            className={`w-full bg-transparent outline-none ${
                              d.type === 'dual_character'
                                ? 'text-center font-bold uppercase'
                                : d.type === 'dual_parenthetical'
                                ? 'text-center text-xs'
                                : 'text-left'
                            }`}
                          />
                        </div>
                      ));

                    nodes.push(
                      <div key={`dual-${left[0]?.id}`} className="grid grid-cols-2 gap-6 my-3 py-1 border-y border-dashed border-slate-300">
                        <div>{renderDualColumn(left)}</div>
                        <div>{renderDualColumn(right)}</div>
                      </div>
                    );
                    continue;
                  }

                  const isSelected = selectedElId === el.id;
                  const isSpoken = readingElId === el.id;
                  const hasNote = project.scriptNotes.some((n) => n.elementId === el.id && !n.resolved);
                  const contdSuffix =
                    el.type === 'character' && contdIds.has(el.id) && !/\(CONT'D\)/i.test(el.text)
                      ? " (CONT'D)"
                      : '';

                  const wrapClass =
                    el.type === 'scene_heading'
                      ? 'font-bold uppercase pt-3 text-slate-950'
                      : el.type === 'character'
                      ? 'pl-[34%] font-bold uppercase pt-2'
                      : el.type === 'parenthetical'
                      ? 'pl-[24%] pr-[22%] text-slate-700'
                      : el.type === 'dialogue'
                      ? 'pl-[16%] pr-[16%]'
                      : el.type === 'transition'
                      ? 'text-right uppercase font-bold pt-2'
                      : el.type === 'shot'
                      ? 'uppercase font-bold'
                      : el.type === 'centered'
                      ? 'text-center font-semibold'
                      : el.type === 'lyrics'
                      ? 'pl-[16%] italic'
                      : '';

                  nodes.push(
                    <div
                      key={el.id}
                      onClick={() => setSelectedElId(el.id)}
                      className={`group relative rounded transition-colors ${wrapClass} ${
                        isSpoken
                          ? 'bg-amber-300/40 ring-2 ring-amber-500'
                          : isSelected
                          ? 'bg-indigo-500/10 ring-1 ring-indigo-500/40'
                          : 'hover:bg-slate-900/5'
                      }`}
                    >
                      {el.type === 'scene_heading' && project.showSceneNumbers && el.sceneNumber && (
                        <>
                          <span className="absolute -left-8 sm:-left-11 top-3 text-xs font-bold text-slate-500 tabular-nums select-none">
                            {el.omitted ? 'OMIT' : el.sceneNumber}
                          </span>
                          <span className="absolute -right-6 sm:-right-9 top-3 text-xs font-bold text-slate-500 tabular-nums select-none">
                            {el.sceneNumber}
                          </span>
                        </>
                      )}

                      <div className="flex items-start gap-1">
                        <textarea
                          rows={Math.max(1, Math.ceil((el.text.length || 1) / (el.type === 'dialogue' ? 36 : 58)))}
                          value={el.text}
                          onChange={(e) => handleElementTextChange(el.id, e.target.value)}
                          onKeyDown={(e) => handleElementKeyDown(e, el)}
                          onFocus={() => setSelectedElId(el.id)}
                          placeholder={`Type ${ELEMENT_LABELS[el.type]}...`}
                          className={`w-full bg-transparent outline-none resize-none overflow-hidden ${
                            el.type === 'scene_heading' || el.type === 'character' || el.type === 'transition'
                              ? 'uppercase'
                              : ''
                          } ${el.omitted ? 'line-through opacity-50' : ''}`}
                        />
                        {contdSuffix && (
                          <span className="text-xs font-bold text-slate-500 shrink-0 pt-0.5 select-none">
                            {contdSuffix}
                          </span>
                        )}
                      </div>

                      {/* Revision asterisk & ScriptNote badge */}
                      {project.showRevisionMarks && el.revised && (
                        <span
                          className="absolute -right-4 top-0.5 font-black text-slate-800 select-none"
                          title={`Revised in ${el.revisionId || 'active'} pass`}
                        >
                          *
                        </span>
                      )}
                      {hasNote && (
                        <span
                          className="absolute -left-4 top-1 w-2 h-2 rounded-full bg-amber-500"
                          title="Has active ScriptNote"
                        />
                      )}
                    </div>
                  );
                  i++;
                }
                return nodes;
              })()}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 h-full bg-[#050711] text-slate-100">
      {/* Hidden File Importer */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".fountain,.txt,.fdx,.osf,.tuas,.json"
        className="hidden"
        onChange={handleImportFile}
      />

      {/* Top Studio Header Bar */}
      {!focusMode && (
        <header className="px-4 lg:px-6 py-3 border-b border-white/10 bg-[#080b18] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {onBack && (
              <button
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" />
                <span>Back</span>
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-white tracking-tight truncate">
                  TrueArtAvatarS
                </h1>
                <span className="text-xs font-mono text-indigo-300 truncate hidden sm:inline">
                  / {project.titlePage.title}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 tabular-nums">
                <span>{analytics.pageCount} pgs</span>
                <span aria-hidden="true">·</span>
                <span>~{analytics.estimatedMinutes} min</span>
                <span aria-hidden="true">·</span>
                <span>{analytics.sceneCount} scenes</span>
                <span aria-hidden="true">·</span>
                <span>{analytics.wordCount} words</span>
                <span aria-hidden="true">·</span>
                <span style={{ color: activeRevision.id === 'white' ? '#cbd5e1' : '#38bdf8' }}>
                  {activeRevision.name}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              title="Import .fountain, .fdx, .osf, or .tuas"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              <span>Import</span>
            </button>
            <button
              onClick={handleExportFountain}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0"
            >
              .FOUNTAIN
            </button>
            <button
              onClick={handleExportFDX}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0"
            >
              .FDX XML
            </button>
            <button
              onClick={handleExportOSF}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0"
            >
              .OSF
            </button>
            <button
              onClick={handleExportTUAS}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0"
            >
              .TUAS
            </button>
            <button
              onClick={handleExportPrintableHtml}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>
        </header>
      )}

      {/* Primary Workflow Navigation Tabs */}
      {!focusMode && (
        <div className="px-4 lg:px-6 py-2 border-b border-white/10 bg-[#060914] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            {[
              { id: 'editor', label: 'Script Editor', icon: <FileText className="w-3.5 h-3.5" /> },
              { id: 'cards', label: 'Index Cards', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
              { id: 'beatboard', label: 'Beat Board', icon: <Columns className="w-3.5 h-3.5" /> },
              { id: 'breakdown', label: 'Breakdown & Stripboard', icon: <Layers className="w-3.5 h-3.5" /> },
              { id: 'revisions', label: 'Revisions & Diff', icon: <GitCompare className="w-3.5 h-3.5" /> },
              { id: 'analytics', label: 'Coverage & Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
              { id: 'titlepage', label: 'Title Page & Print', icon: <BookOpen className="w-3.5 h-3.5" /> },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as WorkspaceTab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                  activeTab === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {statusNotice && (
              <span className="text-xs font-mono text-emerald-400 truncate max-w-xs">
                {statusNotice}
              </span>
            )}
            {onNavigate && (
              <button
                onClick={() => onNavigate(ChatMode.CINEMA_STUDIO)}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-rose-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Clapperboard className="w-3.5 h-3.5" />
                <span>Send to CinePro</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: SCRIPT EDITOR */}
      {activeTab === 'editor' && (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Formatting & Utility Toolbar */}
          <div className="px-4 py-2 border-b border-white/10 bg-[#0a0e1d] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* View Switcher */}
              <div className="flex bg-[#050711] border border-white/10 rounded-lg p-0.5 mr-1">
                {(['page', 'split', 'fountain'] as EditorMode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      if (m !== 'page') syncFountainFromElements();
                      setEditorMode(m);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize whitespace-nowrap ${
                      editorMode === m ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m === 'page' ? 'Page View' : m === 'split' ? 'Split Sync' : 'Fountain'}
                  </button>
                ))}
              </div>

              {/* Element Type Pills / Buttons */}
              {QUICK_INSERT_TYPES.map((item) => {
                const isCurr = selectedElement?.type === item.type;
                return (
                  <button
                    key={item.type}
                    onClick={() => {
                      if (selectedElement) handleElementTypeChange(selectedElement.id, item.type);
                    }}
                    title={`Convert current line to ${item.short} (Ctrl+${item.shortcut} or Tab)`}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition ${
                      isCurr
                        ? 'bg-cyan-600 text-white'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                    }`}
                  >
                    {item.short}
                  </button>
                );
              })}

              <button
                onClick={insertDualDialogueBlock}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white/5 hover:bg-white/10 text-indigo-300 border border-white/10 whitespace-nowrap"
                title="Insert Two-Column Simultaneous Dual Dialogue"
              >
                + Dual Dialogue
              </button>
              <button
                onClick={() => selectedElement && insertElementAfter(selectedElement.id, 'page_break', '===')}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 whitespace-nowrap"
              >
                + Page Break
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 text-slate-300"
                title="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 text-slate-300"
                title="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setSearchOpen((s) => !s)}
                className={`p-1.5 rounded-lg border ${
                  searchOpen ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-white/5 border-white/10 text-slate-300'
                }`}
                title="Find & Replace"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={isReading ? stopTableRead : startTableRead}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                  isReading
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300'
                }`}
                title="Voice Table Read Playback"
              >
                {isReading ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isReading ? 'Stop Read' : 'Table Read'}</span>
              </button>
              <button
                onClick={() => setFocusMode((f) => !f)}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300 inline-flex items-center gap-1 whitespace-nowrap"
                title="Toggle Distraction-Free Focus Mode"
              >
                {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{focusMode ? 'Exit Focus' : 'Focus'}</span>
              </button>
            </div>
          </div>

          {/* Find & Replace Drawer */}
          {searchOpen && (
            <div className="px-4 py-2 border-b border-white/10 bg-[#0d1225] flex flex-wrap items-center gap-2 shrink-0">
              <input
                type="text"
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                placeholder="Find text..."
                className="bg-[#050711] border border-white/10 rounded-lg px-3 py-1 text-xs text-white w-48"
              />
              <input
                type="text"
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
                placeholder="Replace with..."
                className="bg-[#050711] border border-white/10 rounded-lg px-3 py-1 text-xs text-white w-48"
              />
              <button
                onClick={handleReplaceAll}
                className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white whitespace-nowrap"
              >
                Replace All
              </button>
              <button
                onClick={() => setSearchOpen(false)}
                className="p-1 text-slate-400 hover:text-white ml-auto"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* SmartType Bar */}
          {!focusMode && selectedElement && (
            <div className="px-4 py-1.5 border-b border-white/10 bg-[#070a16] flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0 text-[11px]">
              <span className="font-mono text-slate-400 shrink-0">SmartType:</span>
              {selectedElement.type === 'character' || selectedElement.type === 'dual_character' ? (
                <>
                  {smartType.characters.map((ch) => (
                    <button
                      key={ch}
                      onClick={() => handleElementTextChange(selectedElement.id, ch)}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-indigo-600 text-slate-200 font-mono whitespace-nowrap shrink-0"
                    >
                      {ch}
                    </button>
                  ))}
                  {smartType.extensions.map((ext) => (
                    <button
                      key={ext}
                      onClick={() =>
                        handleElementTextChange(
                          selectedElement.id,
                          `${selectedElement.text.replace(/\s*\([^)]+\)\s*$/, '').trim()} ${ext}`
                        )
                      }
                      className="px-2 py-0.5 rounded bg-cyan-500/10 hover:bg-cyan-500/30 text-cyan-300 font-mono whitespace-nowrap shrink-0"
                    >
                      {ext}
                    </button>
                  ))}
                </>
              ) : selectedElement.type === 'scene_heading' ? (
                <>
                  {['INT. ', 'EXT. ', 'INT./EXT. '].map((pfx) => (
                    <button
                      key={pfx}
                      onClick={() =>
                        handleElementTextChange(
                          selectedElement.id,
                          `${pfx}${selectedElement.text.replace(/^(?:INT\.\/EXT\.|INT\/EXT\.|INT\.|EXT\.)\s*/i, '')}`
                        )
                      }
                      className="px-2 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-200 font-mono whitespace-nowrap shrink-0"
                    >
                      {pfx.trim()}
                    </button>
                  ))}
                  {smartType.locations.map((loc) => (
                    <button
                      key={loc}
                      onClick={() => handleElementTextChange(selectedElement.id, `INT. ${loc} - DAY`)}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-indigo-600 text-slate-200 font-mono whitespace-nowrap shrink-0"
                    >
                      {loc}
                    </button>
                  ))}
                  {smartType.timesOfDay.map((tod) => (
                    <button
                      key={tod}
                      onClick={() => {
                        const base = selectedElement.text.replace(/\s+-\s+[^-]+$/, '');
                        handleElementTextChange(selectedElement.id, `${base} - ${tod}`);
                      }}
                      className="px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/30 text-amber-300 font-mono whitespace-nowrap shrink-0"
                    >
                      - {tod}
                    </button>
                  ))}
                </>
              ) : (
                <span className="text-slate-500 font-mono">
                  Tab cycles element type · Enter appends next element · Ctrl+1..8 jumps element
                </span>
              )}
            </div>
          )}

          {/* Main 3-Pane Editor Layout */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Left Navigator: Scenes & Acts */}
            {!focusMode && showNavigator && (
              <aside className="hidden lg:flex w-64 border-r border-white/10 bg-[#080b18] flex-col shrink-0">
                <div className="px-3 py-2.5 border-b border-white/10 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">Scene Navigator</span>
                  <button
                    onClick={addNewSceneFromCard}
                    className="p-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white"
                    title="Append New Scene"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {scenes.map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => setSelectedElId(sc.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg transition border ${
                        selectedElId === sc.id
                          ? 'bg-indigo-600/20 border-indigo-500/50 text-white'
                          : 'bg-transparent border-transparent hover:bg-white/5 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
                        <span className="font-bold text-indigo-300 tabular-nums">
                          SC {sc.sceneNumber}
                        </span>
                        <span className="tabular-nums">{sc.eighths}/8 pg</span>
                      </div>
                      <div className="text-xs font-semibold truncate mt-0.5">{sc.heading}</div>
                    </button>
                  ))}
                </div>
              </aside>
            )}

            {/* Center Script Canvas */}
            <div className="flex-1 flex min-h-0 min-w-0">
              {editorMode === 'fountain' ? (
                <textarea
                  value={fountainDraft}
                  onChange={(e) => handleFountainChange(e.target.value)}
                  spellCheck={false}
                  className="flex-1 w-full h-full bg-[#090d1b] text-slate-100 p-6 sm:p-10 font-mono text-sm leading-relaxed outline-none resize-none"
                  placeholder="Write standard Fountain syntax here (INT. LOCATION - DAY, CHARACTER, Dialogue...)..."
                />
              ) : editorMode === 'split' ? (
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 min-h-0">
                  <textarea
                    value={fountainDraft}
                    onChange={(e) => handleFountainChange(e.target.value)}
                    spellCheck={false}
                    className="w-full h-full bg-[#090d1b] border-r border-white/10 text-slate-100 p-5 font-mono text-xs leading-relaxed outline-none resize-none"
                  />
                  {renderPageCanvas()}
                </div>
              ) : (
                renderPageCanvas()
              )}
            </div>

            {/* Right Inspector: Notes, Quick AI & Toggle */}
            {!focusMode && showSideInspector && (
              <aside className="hidden xl:flex w-72 border-l border-white/10 bg-[#080b18] flex-col shrink-0">
                <div className="px-3 py-2.5 border-b border-white/10 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">
                    ScriptNotes & Inspector
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setShowNavigator((n) => !n)}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 hover:text-white"
                    >
                      Nav
                    </button>
                    <button
                      onClick={() => setShowSideInspector(false)}
                      className="text-slate-400 hover:text-white p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-5">
                  {/* Selected Element Actions */}
                  {selectedElement && (
                    <div className="space-y-2 pb-4 border-b border-white/10">
                      <div className="text-[11px] font-mono text-slate-400">
                        Active Line: <strong className="text-white">{ELEMENT_LABELS[selectedElement.type]}</strong>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => insertElementAfter(selectedElement.id, 'action')}
                          className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-[11px] font-semibold text-white"
                        >
                          + Line Below
                        </button>
                        <button
                          onClick={() =>
                            commitElements(
                              project.elements.map((el) =>
                                el.id === selectedElement.id ? { ...el, omitted: !el.omitted } : el
                              )
                            )
                          }
                          className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-amber-300"
                        >
                          {selectedElement.omitted ? 'Restore' : 'Omit'}
                        </button>
                        <button
                          onClick={() => deleteElement(selectedElement.id)}
                          className="px-2.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-[11px] font-semibold text-rose-300"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Add ScriptNote */}
                  <div className="space-y-2 pb-4 border-b border-white/10">
                    <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <MessageSquarePlus className="w-3.5 h-3.5 text-amber-400" />
                      <span>Pin Margin ScriptNote</span>
                    </div>
                    <select
                      value={newNoteCat}
                      onChange={(e) => setNewNoteCat(e.target.value as ScriptNote['category'])}
                      className="w-full bg-[#050711] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option>Director</option>
                      <option>Rewrite</option>
                      <option>Producer</option>
                      <option>Continuity</option>
                      <option>General</option>
                    </select>
                    <textarea
                      rows={2}
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="Write a margin note on active line..."
                      className="w-full bg-[#050711] border border-white/10 rounded-lg p-2 text-xs text-white resize-none"
                    />
                    <button
                      onClick={addScriptNote}
                      className="w-full py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
                    >
                      Add ScriptNote
                    </button>
                  </div>

                  {/* Active Notes List */}
                  <div className="space-y-2 pb-4 border-b border-white/10">
                    <div className="text-xs font-bold text-slate-200">
                      Notes ({project.scriptNotes.length})
                    </div>
                    {project.scriptNotes.map((note) => (
                      <div
                        key={note.id}
                        onClick={() => setSelectedElId(note.elementId)}
                        className={`p-2.5 rounded-lg border cursor-pointer text-xs space-y-1 ${
                          note.resolved
                            ? 'bg-white/[0.02] border-white/5 opacity-50'
                            : 'bg-[#0b0f20] border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold" style={{ color: note.color }}>
                            {note.category}
                          </span>
                          <button
                            onClick={(ev) => {
                              ev.stopPropagation();
                              setProject((p) => ({
                                ...p,
                                scriptNotes: p.scriptNotes.map((n) =>
                                  n.id === note.id ? { ...n, resolved: !n.resolved } : n
                                ),
                              }));
                            }}
                            className="text-[10px] text-slate-400 hover:text-emerald-400"
                          >
                            {note.resolved ? 'Reopen' : 'Resolve'}
                          </button>
                        </div>
                        <p className="text-slate-300 leading-snug">{note.text}</p>
                      </div>
                    ))}
                  </div>

                  {/* Quick AI Scene Generator */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      <span>AI Scene Co-Writer</span>
                    </div>
                    <textarea
                      rows={3}
                      value={aiScenePrompt}
                      onChange={(e) => setAiScenePrompt(e.target.value)}
                      placeholder="Describe next scene conflict, location, and turn..."
                      className="w-full bg-[#050711] border border-white/10 rounded-lg p-2 text-xs text-white resize-none"
                    />
                    <button
                      onClick={handleAiGenerateScene}
                      disabled={aiLoading || !aiScenePrompt.trim()}
                      className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>{aiLoading ? 'Drafting Scene...' : 'Draft Fountain Scene'}</span>
                    </button>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: INDEX CARDS CORKBOARD */}
      {activeTab === 'cards' && (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-lg font-bold text-white">Scene Index Cards</h2>
                <p className="text-xs text-slate-400">
                  Color-code plotlines, edit synopses, omit locked scenes, or reorder scenes chronologically.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex bg-[#0b0f20] border border-white/10 rounded-lg p-0.5 text-xs">
                  {([2, 3, 4] as const).map((cols) => (
                    <button
                      key={cols}
                      onClick={() => setCardColumns(cols)}
                      className={`px-2.5 py-1 rounded font-mono ${
                        cardColumns === cols ? 'bg-indigo-600 text-white' : 'text-slate-400'
                      }`}
                    >
                      {cols} Cols
                    </button>
                  ))}
                </div>
                <button
                  onClick={addNewSceneFromCard}
                  className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Scene Card</span>
                </button>
              </div>
            </div>

            <div
              className={`grid gap-4 ${
                cardColumns === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : cardColumns === 3
                  ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {scenes.map((sc, idx) => (
                <div
                  key={sc.id}
                  className="rounded-xl bg-[#0b0f20] border border-white/10 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div
                      className="h-1.5 w-full rounded-full mb-3"
                      style={{ backgroundColor: sc.color }}
                    />
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-400 mb-1.5">
                      <span className="font-bold text-white tabular-nums">
                        Scene {sc.sceneNumber}
                      </span>
                      <span className="tabular-nums">{sc.eighths}/8 pg</span>
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug mb-2">
                      {sc.heading}
                    </h3>
                    <textarea
                      rows={3}
                      value={sc.synopsis}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProject((p) => ({
                          ...p,
                          indexCards: {
                            ...p.indexCards,
                            [sc.id]: {
                              sceneId: sc.id,
                              color: sc.color,
                              plotline: sc.plotline,
                              synopsis: val,
                            },
                          },
                        }));
                      }}
                      placeholder="Scene synopsis / dramatic turn..."
                      className="w-full bg-[#050711] border border-white/10 rounded-lg p-2 text-xs text-slate-200 resize-none"
                    />
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {CARD_COLORS.map((c) => (
                        <button
                          key={c}
                          onClick={() =>
                            setProject((p) => ({
                              ...p,
                              indexCards: {
                                ...p.indexCards,
                                [sc.id]: {
                                  sceneId: sc.id,
                                  color: c,
                                  plotline: sc.plotline,
                                  synopsis: sc.synopsis,
                                },
                              },
                            }))
                          }
                          className={`w-4 h-4 rounded-full border ${
                            sc.color === c ? 'border-white scale-110' : 'border-transparent opacity-60'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => moveSceneBlock(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded bg-white/5 hover:bg-white/10 disabled:opacity-30"
                        title="Move Earlier"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveSceneBlock(idx, 1)}
                        disabled={idx === scenes.length - 1}
                        className="p-1.5 rounded bg-white/5 hover:bg-white/10 disabled:opacity-30"
                        title="Move Later"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedElId(sc.id);
                        setActiveTab('editor');
                      }}
                      className="text-xs font-semibold text-indigo-400 hover:text-cyan-300"
                    >
                      Jump to Scene
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BEAT BOARD & STRUCTURE */}
      {activeTab === 'beatboard' && (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-lg font-bold text-white">Visual Story Beat Board</h2>
                <p className="text-xs text-slate-400">
                  Organize Act beats cleanly and push any beat directly into formatted screenplay scenes.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={newBeatAct}
                  onChange={(e) => setNewBeatAct(e.target.value as BeatCard['act'])}
                  className="bg-[#0b0f20] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                >
                  <option>Act I</option>
                  <option>Act II-A</option>
                  <option>Act II-B</option>
                  <option>Act III</option>
                </select>
                <input
                  value={newBeatTitle}
                  onChange={(e) => setNewBeatTitle(e.target.value)}
                  placeholder="Beat title..."
                  className="bg-[#0b0f20] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white w-44"
                />
                <input
                  value={newBeatSummary}
                  onChange={(e) => setNewBeatSummary(e.target.value)}
                  placeholder="Story turn summary..."
                  className="bg-[#0b0f20] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white w-60"
                />
                <button
                  onClick={addBeatCard}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold whitespace-nowrap"
                >
                  + Add Beat
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(['Act I', 'Act II-A', 'Act II-B', 'Act III'] as const).map((act) => {
                const actBeats = project.beatBoard.filter((b) => b.act === act);
                return (
                  <div
                    key={act}
                    className="rounded-2xl bg-[#080c1c] border border-white/10 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                        {act}
                      </h3>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {actBeats.length} beats
                      </span>
                    </div>

                    {actBeats.map((beat) => (
                      <div
                        key={beat.id}
                        className="rounded-xl bg-[#0d1329] border border-white/10 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-white leading-snug">{beat.title}</h4>
                          <button
                            onClick={() =>
                              setProject((p) => ({
                                ...p,
                                beatBoard: p.beatBoard.filter((b) => b.id !== beat.id),
                              }))
                            }
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{beat.summary}</p>
                        <div className="flex items-center gap-1.5 pt-2 border-t border-white/5">
                          <button
                            onClick={() => sendBeatToScript(beat, false)}
                            className="flex-1 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-slate-200"
                          >
                            Insert Slugline
                          </button>
                          <button
                            onClick={() => sendBeatToScript(beat, true)}
                            disabled={aiLoading}
                            className="flex-1 py-1 rounded bg-indigo-600/30 hover:bg-indigo-600/50 text-[11px] font-semibold text-indigo-200 inline-flex items-center justify-center gap-1"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>AI Scene</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PRODUCTION BREAKDOWN & STRIPBOARD */}
      {activeTab === 'breakdown' && (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Production Breakdown, Tagging & Stripboard
                </h2>
                <p className="text-xs text-slate-400">
                  15-category scene tagging with color-coded INT/EXT Day/Night production strips.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleAutoScanBreakdown}
                  className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Auto-Scan Script Tags</span>
                </button>
                <button
                  onClick={handleExportBreakdownCsv}
                  className="px-3.5 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Schedule CSV</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Manual Element Tagger */}
              <div className="rounded-2xl bg-[#0b0f20] border border-white/10 p-5 space-y-4">
                <h3 className="text-sm font-bold text-white">Tag Breakdown Elements</h3>
                <div className="space-y-2.5">
                  <select
                    value={effectiveTagSceneId}
                    onChange={(e) => setSelectedSceneForTag(e.target.value)}
                    className="w-full bg-[#050711] border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    {scenes.map((s) => (
                      <option key={s.id} value={s.id}>
                        SC {s.sceneNumber}: {s.heading}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newTagCategory}
                    onChange={(e) => setNewTagCategory(e.target.value as BreakdownCategory)}
                    className="w-full bg-[#050711] border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    {(Object.keys(BREAKDOWN_CATEGORY_COLORS) as BreakdownCategory[]).map((cat) => (
                      <option key={cat}>{cat}</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input
                      value={newTagItem}
                      onChange={(e) => setNewTagItem(e.target.value)}
                      placeholder="Prop, vehicle, SFX, stunt..."
                      className="flex-1 bg-[#050711] border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <button
                      onClick={addManualTag}
                      className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
                    >
                      Tag
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 max-h-80 overflow-y-auto pt-2 border-t border-white/10">
                  {project.breakdownTags
                    .filter((t) => !t.sceneId || t.sceneId === effectiveTagSceneId)
                    .map((tag) => (
                      <div
                        key={tag.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#050711] border border-white/5 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: BREAKDOWN_CATEGORY_COLORS[tag.category] }}
                          />
                          <span className="font-semibold text-slate-300 shrink-0">{tag.category}:</span>
                          <span className="text-white truncate">{tag.item}</span>
                        </div>
                        <button
                          onClick={() =>
                            setProject((p) => ({
                              ...p,
                              breakdownTags: p.breakdownTags.filter((x) => x.id !== tag.id),
                            }))
                          }
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                </div>
              </div>

              {/* Industry Stripboard Schedule */}
              <div className="lg:col-span-2 rounded-2xl bg-[#0b0f20] border border-white/10 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Production Stripboard</h3>
                  <div className="text-[11px] font-mono text-slate-400">
                    White=INT DAY · Blue=INT NIGHT · Yellow=EXT DAY · Green=EXT NIGHT
                  </div>
                </div>
                <div className="space-y-2">
                  {stripboard.map((strip) => (
                    <div
                      key={strip.id}
                      className="rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border border-black/20"
                      style={{ backgroundColor: strip.stripBg, color: strip.stripText }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono font-black text-xs tabular-nums">
                          SC {strip.sceneNumber}
                        </span>
                        <span className="text-xs font-bold truncate">{strip.heading}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono shrink-0">
                        <span className="tabular-nums">{strip.eighths}/8 pg</span>
                        <span>Cast: {strip.cast.length || 0}</span>
                        <label className="flex items-center gap-1">
                          <span>Day</span>
                          <input
                            type="number"
                            min={1}
                            max={60}
                            value={strip.shootDay}
                            onChange={(e) =>
                              setShootDayOverrides((prev) => ({
                                ...prev,
                                [strip.sceneId]: Math.max(1, Number(e.target.value) || 1),
                              }))
                            }
                            className="w-11 px-1 py-0.5 rounded bg-black/15 text-center font-bold outline-none tabular-nums"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: REVISIONS, LOCKING & DIFF COMPARE */}
      {activeTab === 'revisions' && (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Revision Color & Lock Controls */}
              <div className="rounded-2xl bg-[#0b0f20] border border-white/10 p-5 space-y-4">
                <h3 className="text-sm font-bold text-white">Revision Sets & Production Locks</h3>
                <div className="grid grid-cols-2 gap-2">
                  {project.revisions.map((rev) => (
                    <button
                      key={rev.id}
                      onClick={() =>
                        setProject((p) => ({ ...p, activeRevisionId: rev.id as RevisionColorId }))
                      }
                      className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 ${
                        project.activeRevisionId === rev.id
                          ? 'border-cyan-400 ring-1 ring-cyan-400'
                          : 'border-white/10 hover:border-white/25'
                      }`}
                      style={{ backgroundColor: rev.hex, color: rev.textHex }}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{rev.name}</div>
                        <div className="text-[10px] opacity-80">{rev.date}</div>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="space-y-2 pt-3 border-t border-white/10">
                  <button
                    onClick={() => setProject((p) => ({ ...p, scenesLocked: !p.scenesLocked }))}
                    className={`w-full px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between border ${
                      project.scenesLocked
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    <span>Lock Scene Numbers (12A, 12B)</span>
                    {project.scenesLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => setProject((p) => ({ ...p, pagesLocked: !p.pagesLocked }))}
                    className={`w-full px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between border ${
                      project.pagesLocked
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    <span>Lock Script Pages (A-Pages)</span>
                    {project.pagesLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                  <label className="flex items-center justify-between text-xs text-slate-300 pt-1">
                    <span>Show Scene Numbers (L & R)</span>
                    <input
                      type="checkbox"
                      checked={project.showSceneNumbers}
                      onChange={(e) =>
                        setProject((p) => ({ ...p, showSceneNumbers: e.target.checked }))
                      }
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-slate-300">
                    <span>Show Margin Revision Asterisks (*)</span>
                    <input
                      type="checkbox"
                      checked={project.showRevisionMarks}
                      onChange={(e) =>
                        setProject((p) => ({ ...p, showRevisionMarks: e.target.checked }))
                      }
                    />
                  </label>
                </div>
              </div>

              {/* Snapshots & Line Diff Inspector */}
              <div className="lg:col-span-2 rounded-2xl bg-[#0b0f20] border border-white/10 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-white">Draft Snapshots & Diff Compare</h3>
                  <div className="flex items-center gap-2">
                    <input
                      value={snapshotLabel}
                      onChange={(e) => setSnapshotLabel(e.target.value)}
                      placeholder="Snapshot label..."
                      className="bg-[#050711] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white w-44"
                    />
                    <button
                      onClick={saveSnapshot}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white whitespace-nowrap"
                    >
                      Save Snapshot
                    </button>
                  </div>
                </div>

                {project.snapshots.length === 0 ? (
                  <div className="p-8 rounded-xl bg-[#050711] border border-white/5 text-center text-xs text-slate-400">
                    Save a draft snapshot before making revisions to inspect line-by-line added and removed script changes.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <select
                      value={compareSnapshotId}
                      onChange={(e) => setCompareSnapshotId(e.target.value)}
                      className="w-full bg-[#050711] border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                    >
                      <option value="">Select a baseline snapshot to diff against current script...</option>
                      {project.snapshots.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label} — {s.pageCount} pgs ({s.createdAt})
                        </option>
                      ))}
                    </select>
                    <div className="max-h-96 overflow-y-auto rounded-xl bg-[#050711] border border-white/10 p-4 font-mono text-xs space-y-1">
                      {diffLines.map((line, i) => (
                        <div
                          key={i}
                          className={
                            line.kind === 'added'
                              ? 'text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded'
                              : line.kind === 'removed'
                              ? 'text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded line-through'
                              : 'text-slate-400 px-2 py-0.5'
                          }
                        >
                          {line.kind === 'added' ? '+ ' : line.kind === 'removed' ? '- ' : '  '}
                          {line.text}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: COVERAGE, ANALYTICS & CHARACTER BIBLE */}
      {activeTab === 'analytics' && (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#0b0f20] border border-white/10">
                <div className="text-[11px] text-slate-400">Dialogue Ratio</div>
                <div className="text-2xl font-bold text-cyan-400 font-mono tabular-nums mt-1">
                  {analytics.dialogueRatioPct}%
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {analytics.dialogueLines} dialogue / {analytics.actionLines} action
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#0b0f20] border border-white/10">
                <div className="text-[11px] text-slate-400">INT / EXT Split</div>
                <div className="text-2xl font-bold text-white font-mono tabular-nums mt-1">
                  {analytics.intCount} / {analytics.extCount}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Location mix</div>
              </div>
              <div className="p-4 rounded-xl bg-[#0b0f20] border border-white/10">
                <div className="text-[11px] text-slate-400">DAY / NIGHT Split</div>
                <div className="text-2xl font-bold text-amber-300 font-mono tabular-nums mt-1">
                  {analytics.dayCount} / {analytics.nightCount}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Lighting schedule load</div>
              </div>
              <div className="p-4 rounded-xl bg-[#0b0f20] border border-white/10">
                <div className="text-[11px] text-slate-400">Est. Runtime</div>
                <div className="text-2xl font-bold text-emerald-400 font-mono tabular-nums mt-1">
                  {analytics.estimatedMinutes} min
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">1 min/page industry rule</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Character Speaking Share & Diagnostics */}
              <div className="rounded-2xl bg-[#0b0f20] border border-white/10 p-5 space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-400" />
                    <span>Character Dialogue Share & Screen Time</span>
                  </h3>
                  <div className="space-y-2.5">
                    {analytics.characterStats.map((c) => {
                      const maxLines = analytics.characterStats[0]?.lines || 1;
                      const pct = Math.round((c.lines / maxLines) * 100);
                      return (
                        <div key={c.name} className="space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="font-bold text-white">{c.name}</span>
                            <span className="text-slate-400 tabular-nums">
                              {c.lines} lines · {c.words} words · {c.scenes} scenes
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#050711] overflow-hidden">
                            <div
                              className="h-full bg-indigo-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <h3 className="text-sm font-bold text-white mb-2">Pacing & Readability Diagnostics</h3>
                  {analytics.diagnostics.length === 0 ? (
                    <div className="text-xs text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>All action blocks and dialogue speeches follow tight industry pacing.</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {analytics.diagnostics.map((d, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2"
                        >
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                          <div>
                            {d.sceneHeading && (
                              <div className="font-mono text-[10px] text-amber-300">{d.sceneHeading}</div>
                            )}
                            <span>{d.message}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* AI Coverage Report + Character Bible */}
              <div className="rounded-2xl bg-[#0b0f20] border border-white/10 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Executive Script Coverage</h3>
                  <button
                    onClick={handleAiCoverageReport}
                    disabled={aiLoading}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{aiLoading ? 'Analyzing Script...' : 'Run Studio Coverage'}</span>
                  </button>
                </div>

                {aiCoverageReport ? (
                  <div className="p-4 rounded-xl bg-[#050711] border border-white/10 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                    {aiCoverageReport}
                  </div>
                ) : (
                  <div className="p-6 rounded-xl bg-[#050711] border border-white/10 text-xs text-slate-400 text-center">
                    Run Studio Coverage to evaluate your screenplay logline, dramatic structure, dialogue subtext, and rewrite priorities.
                  </div>
                )}

                <div className="pt-3 border-t border-white/10 space-y-2">
                  <h4 className="text-xs font-bold text-slate-200">Character Arc Profiles</h4>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {smartType.characters.map((ch) => {
                      const profile: CharacterBibleEntry = project.characterBible[ch] || {
                        name: ch,
                        age: '',
                        archetype: '',
                        goal: '',
                        flaw: '',
                        voiceNote: '',
                      };
                      return (
                        <div key={ch} className="p-3 rounded-lg bg-[#050711] border border-white/10 space-y-1.5">
                          <div className="text-xs font-bold text-indigo-300">{ch}</div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              value={profile.goal}
                              onChange={(e) =>
                                setProject((p) => ({
                                  ...p,
                                  characterBible: {
                                    ...p.characterBible,
                                    [ch]: { ...profile, goal: e.target.value },
                                  },
                                }))
                              }
                              placeholder="External Goal..."
                              className="bg-[#0b0f20] border border-white/10 rounded px-2 py-1 text-[11px] text-white"
                            />
                            <input
                              value={profile.voiceNote}
                              onChange={(e) =>
                                setProject((p) => ({
                                  ...p,
                                  characterBible: {
                                    ...p.characterBible,
                                    [ch]: { ...profile, voiceNote: e.target.value },
                                  },
                                }))
                              }
                              placeholder="Voice Cadence..."
                              className="bg-[#0b0f20] border border-white/10 rounded px-2 py-1 text-[11px] text-white"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: TITLE PAGE & PRINT / WATERMARK STUDIO */}
      {activeTab === 'titlepage' && (
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl bg-[#0b0f20] border border-white/10 p-6 space-y-4">
              <h2 className="text-base font-bold text-white">Title Page & Export Configuration</h2>
              {(
                [
                  ['title', 'Title'],
                  ['credit', 'Credit'],
                  ['author', 'Author(s)'],
                  ['source', 'Based On / Source'],
                  ['draftDate', 'Draft Date'],
                  ['contact', 'Contact / Representation'],
                  ['copyright', 'Copyright Notice'],
                ] as [keyof typeof project.titlePage, string][]
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    {label}
                  </label>
                  <input
                    value={project.titlePage[field]}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        titlePage: { ...p.titlePage, [field]: e.target.value },
                      }))
                    }
                    className="w-full bg-[#050711] border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              ))}

              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Paper Standard</span>
                  <div className="flex gap-1 bg-[#050711] p-1 rounded-lg border border-white/10 text-xs">
                    {(['letter', 'a4'] as const).map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setProject((p) => ({ ...p, paperSize: sz }))}
                        className={`px-3 py-1 rounded uppercase ${
                          project.paperSize === sz ? 'bg-indigo-600 text-white' : 'text-slate-400'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between text-xs text-slate-300">
                  <span>Enable Diagonal PDF Watermark</span>
                  <input
                    type="checkbox"
                    checked={project.watermarkEnabled}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, watermarkEnabled: e.target.checked }))
                    }
                  />
                </label>
                {project.watermarkEnabled && (
                  <div className="space-y-2">
                    <input
                      value={project.watermarkText}
                      onChange={(e) =>
                        setProject((p) => ({ ...p, watermarkText: e.target.value }))
                      }
                      className="w-full bg-[#050711] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <input
                      type="range"
                      min={0.05}
                      max={0.35}
                      step={0.01}
                      value={project.watermarkOpacity}
                      onChange={(e) =>
                        setProject((p) => ({ ...p, watermarkOpacity: Number(e.target.value) }))
                      }
                      className="w-full"
                    />
                  </div>
                )}

                <button
                  onClick={handleExportPrintableHtml}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download Formatted Print Sheet (PDF Ready)</span>
                </button>
              </div>
            </div>

            {/* Live Hollywood Title Page Sheet Preview */}
            <div
              className="relative rounded-md shadow-2xl border border-black/20 p-12 flex flex-col justify-between min-h-[680px]"
              style={{
                backgroundColor: activeRevision.hex,
                color: '#111827',
                fontFamily: '"Courier Prime", "Courier New", Courier, monospace',
              }}
            >
              {project.watermarkEnabled && (
                <div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
                  style={{ opacity: project.watermarkOpacity }}
                >
                  <span className="-rotate-45 text-2xl font-black tracking-widest text-slate-900 uppercase text-center">
                    {project.watermarkText}
                  </span>
                </div>
              )}
              <div />
              <div className="text-center space-y-3 relative z-10">
                <div className="text-base font-bold uppercase underline">
                  {project.titlePage.title || 'UNTITLED'}
                </div>
                <div className="text-sm">{project.titlePage.credit}</div>
                <div className="text-sm">{project.titlePage.author}</div>
                {project.titlePage.source && (
                  <div className="text-xs pt-2">{project.titlePage.source}</div>
                )}
              </div>
              <div className="flex justify-between items-end text-xs relative z-10">
                <div className="whitespace-pre-line">{project.titlePage.contact}</div>
                <div className="text-right">
                  <div>{project.titlePage.draftDate}</div>
                  <div>{activeRevision.name}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrueArtAvatarSStudio;
