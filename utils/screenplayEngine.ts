export type ScreenplayElementType =
  | 'scene_heading'
  | 'action'
  | 'character'
  | 'parenthetical'
  | 'dialogue'
  | 'dual_character'
  | 'dual_parenthetical'
  | 'dual_dialogue'
  | 'transition'
  | 'shot'
  | 'centered'
  | 'section'
  | 'synopsis'
  | 'lyrics'
  | 'page_break';

export type RevisionColorId =
  | 'white'
  | 'blue'
  | 'pink'
  | 'yellow'
  | 'green'
  | 'goldenrod'
  | 'buff'
  | 'salmon'
  | 'cherry'
  | 'tan';

export interface RevisionSet {
  id: RevisionColorId;
  name: string;
  hex: string;
  textHex: string;
  date: string;
  active: boolean;
}

export const HOLLYWOOD_REVISION_COLORS: RevisionSet[] = [
  { id: 'white', name: 'White (Full Draft)', hex: '#ffffff', textHex: '#111827', date: 'Draft 1', active: true },
  { id: 'blue', name: 'Blue Revisions', hex: '#dbeafe', textHex: '#1e3a8a', date: 'Rev 1', active: false },
  { id: 'pink', name: 'Pink Revisions', hex: '#fce7f3', textHex: '#831843', date: 'Rev 2', active: false },
  { id: 'yellow', name: 'Yellow Revisions', hex: '#fef9c3', textHex: '#713f12', date: 'Rev 3', active: false },
  { id: 'green', name: 'Green Revisions', hex: '#dcfce7', textHex: '#14532d', date: 'Rev 4', active: false },
  { id: 'goldenrod', name: 'Goldenrod Revisions', hex: '#fef08a', textHex: '#78350f', date: 'Rev 5', active: false },
  { id: 'buff', name: 'Buff Revisions', hex: '#ffedd5', textHex: '#7c2d12', date: 'Rev 6', active: false },
  { id: 'salmon', name: 'Salmon Revisions', hex: '#fee2e2', textHex: '#7f1d1d', date: 'Rev 7', active: false },
  { id: 'cherry', name: 'Cherry Revisions', hex: '#fecdd3', textHex: '#881337', date: 'Rev 8', active: false },
  { id: 'tan', name: 'Tan Revisions', hex: '#f5f5f4', textHex: '#44403c', date: 'Rev 9', active: false },
];

export type BreakdownCategory =
  | 'Cast'
  | 'Extras'
  | 'Stunts'
  | 'Vehicles'
  | 'Props'
  | 'Wardrobe'
  | 'Makeup/Hair'
  | 'VFX'
  | 'SFX'
  | 'Sound/Music'
  | 'Camera/Grip'
  | 'Set Dressing'
  | 'Animals'
  | 'Greenery'
  | 'Special Equip';

export const BREAKDOWN_CATEGORY_COLORS: Record<BreakdownCategory, string> = {
  Cast: '#ef4444',
  Extras: '#eab308',
  Stunts: '#f97316',
  Vehicles: '#ec4899',
  Props: '#8b5cf6',
  Wardrobe: '#06b6d4',
  'Makeup/Hair': '#f43f5e',
  VFX: '#3b82f6',
  SFX: '#6366f1',
  'Sound/Music': '#a855f7',
  'Camera/Grip': '#64748b',
  'Set Dressing': '#14b8a6',
  Animals: '#84cc16',
  Greenery: '#10b981',
  'Special Equip': '#f59e0b',
};

export interface ScriptNote {
  id: string;
  elementId: string;
  author: string;
  category: 'Director' | 'Rewrite' | 'Producer' | 'Continuity' | 'General';
  color: string;
  text: string;
  resolved: boolean;
  createdAt: string;
}

export interface ScreenplayElement {
  id: string;
  type: ScreenplayElementType;
  text: string;
  sceneNumber?: string;
  omitted?: boolean;
  revisionId?: RevisionColorId;
  revised?: boolean;
  dualSide?: 'left' | 'right';
}

export interface TitlePageData {
  title: string;
  credit: string;
  author: string;
  source: string;
  draftDate: string;
  contact: string;
  copyright: string;
  notes: string;
}

export interface BeatCard {
  id: string;
  act: 'Act I' | 'Act II-A' | 'Act II-B' | 'Act III';
  title: string;
  summary: string;
  color: string;
  linkedSceneId?: string;
  durationMins: number;
}

export interface IndexCardMeta {
  sceneId: string;
  color: string;
  plotline: string;
  synopsis: string;
  lockedNumber?: string;
  omitted?: boolean;
}

export interface BreakdownTag {
  id: string;
  sceneId: string;
  category: BreakdownCategory;
  item: string;
  notes?: string;
}

export interface CharacterBibleEntry {
  name: string;
  age: string;
  archetype: string;
  goal: string;
  flaw: string;
  voiceNote: string;
}

export interface DraftSnapshot {
  id: string;
  label: string;
  revisionId: RevisionColorId;
  createdAt: string;
  fountainText: string;
  elementCount: number;
  pageCount: number;
}

export interface StripboardEntry {
  id: string;
  sceneId: string;
  sceneNumber: string;
  intExt: 'INT' | 'EXT' | 'INT/EXT';
  dayNight: 'DAY' | 'NIGHT' | 'DAWN' | 'DUSK' | 'OTHER';
  heading: string;
  eighths: number;
  shootDay: number;
  cast: string[];
  stripBg: string;
  stripText: string;
}

export interface ScreenplayProject {
  id: string;
  formatVersion: string;
  paperSize: 'letter' | 'a4';
  titlePage: TitlePageData;
  elements: ScreenplayElement[];
  beatBoard: BeatCard[];
  indexCards: Record<string, IndexCardMeta>;
  breakdownTags: BreakdownTag[];
  scriptNotes: ScriptNote[];
  characterBible: Record<string, CharacterBibleEntry>;
  revisions: RevisionSet[];
  activeRevisionId: RevisionColorId;
  pagesLocked: boolean;
  scenesLocked: boolean;
  showSceneNumbers: boolean;
  showRevisionMarks: boolean;
  watermarkEnabled: boolean;
  watermarkText: string;
  watermarkOpacity: number;
  snapshots: DraftSnapshot[];
}

export interface ParsedSceneSummary {
  id: string;
  index: number;
  sceneNumber: string;
  heading: string;
  intExt: 'INT' | 'EXT' | 'INT/EXT';
  location: string;
  timeOfDay: string;
  startElementIndex: number;
  endElementIndex: number;
  lineCount: number;
  eighths: number;
  characters: string[];
  synopsis: string;
  color: string;
  plotline: string;
  omitted: boolean;
}

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// --- Sample Master Feature Screenplay (TrueArtAvatarS Demo) ---
export const SAMPLE_FOUNTAIN_SCRIPT = `Title: THE GLASS FREQUENCY
Credit: Written by
Author: TrueArtAvatarS Writers Room
Source: Original Screenplay
Draft date: December 2026
Contact: TrueArtAvatarS Studio Production Unit

# ACT I

= Opening hook: Mara intercepts an impossible acoustic echo inside a decommissioned observatory.

INT. MOUNT WILSON OBSERVATORY - DOME - NIGHT

Rain hammers the rusted steel shutter. Moonlight fractures through a cracked telescope aperture onto rows of analog tape reels.

MARA CHEN (30s), grease-stained parka, headphones clamped tight over one ear, leans over an oscilloscope. A thin emerald sine wave trembles — then splits into two identical harmonics.

MARA
(under her breath)
That shouldn't loop. The dish isn't even powered.

DEVON REID (40s) steps up from the stairwell, carrying two steaming paper cups and a laminated clipboard.

DEVON
Power grid on Ridge Four dropped six minutes ago. Whatever you're hearing is coming out of the valley floor.

MARA
Listen to the carrier tone. Three beats, three second pause. Same cipher my brother transmitted before the blackout.

DEVON
Wait — you mean—

MARA ^
(urgent)
Record channel four right now.

DEVON ^
(skeptical)
We don't have clearance on channel four!

Devon lunges for the magnetic reel console and throws the brass toggle. The tape spools spin up with a heavy mechanical CLACK.

EXT. MOUNT WILSON ACCESS ROAD - CONTINUOUS

Headlights stab through thick pine fog. A matte-black UTILITY VAN climbs the hairpin turn, tires spitting wet gravel.

> CUT TO:

INT. SIGNAL LAB - CORRIDOR - NIGHT

CLOSE ON a reinforced steel door. A red LED reader blinks once, twice, then turns solid amber.

MARA (O.S.)
If the array still holds a residual charge, we have forty seconds before the storm grounds the tower.

# ACT II

INT. MOUNT WILSON OBSERVATORY - BASEMENT VAULT - NIGHT

Mara pries open a dusty floor hatch. Pale blue server racks hum beneath decades of cobwebs.

DEVON
Nobody logged this sub-level on the county blueprint.
(beat)
Mara, the timestamp on these drives is tomorrow's date.

MARA
Then we already sent the reply.

> FADE OUT.
`;

export function createInitialScreenplayProject(): ScreenplayProject {
  const parsed = parseFountainToProjectData(SAMPLE_FOUNTAIN_SCRIPT);
  return {
    id: `tuas-${uid()}`,
    formatVersion: 'trueartavatarS-1.0',
    paperSize: 'letter',
    titlePage: parsed.titlePage,
    elements: parsed.elements,
    beatBoard: [
      {
        id: 'beat-1',
        act: 'Act I',
        title: 'Opening Image: Silent Dish',
        summary: 'Mara monitors analog reels during a storm blackout and discovers an impossible harmonic signal.',
        color: '#6366f1',
        durationMins: 4,
      },
      {
        id: 'beat-2',
        act: 'Act I',
        title: 'Inciting Incident: The Cipher',
        summary: 'The carrier frequency matches her missing brother’s acoustic cipher while an unmarked van ascends the ridge.',
        color: '#ec4899',
        durationMins: 6,
      },
      {
        id: 'beat-3',
        act: 'Act II-A',
        title: 'Break into Two: Sub-Level Vault',
        summary: 'Mara and Devon breach an unmapped basement server vault pulsing beneath the observatory floor.',
        color: '#06b6d4',
        durationMins: 12,
      },
      {
        id: 'beat-4',
        act: 'Act II-B',
        title: 'Midpoint: Tomorrow’s Timestamp',
        summary: 'The vault drives hold logs dated 24 hours in the future, proving the transmission is a temporal loop.',
        color: '#f59e0b',
        durationMins: 14,
      },
      {
        id: 'beat-5',
        act: 'Act III',
        title: 'Climax & Resonance Lock',
        summary: 'Before the ridge array grounds out, Mara transmits the counter-harmonic to rescue the lost crew.',
        color: '#10b981',
        durationMins: 15,
      },
    ],
    indexCards: {},
    breakdownTags: [
      { id: 'tag-1', sceneId: '', category: 'Props', item: 'Oscilloscope & Analog Tape Reels', notes: 'Hero practical prop' },
      { id: 'tag-2', sceneId: '', category: 'Wardrobe', item: 'Grease-stained Parka & Headphones', notes: 'Mara continuity' },
      { id: 'tag-3', sceneId: '', category: 'Vehicles', item: 'Matte-Black Utility Van', notes: 'Night exterior driving' },
      { id: 'tag-4', sceneId: '', category: 'SFX', item: 'Heavy Pine Fog & Rain Towers', notes: 'Atmospheric rig' },
    ],
    scriptNotes: [
      {
        id: 'note-1',
        elementId: parsed.elements[1]?.id || '',
        author: 'Director',
        category: 'Director',
        color: '#f59e0b',
        text: 'Emphasize tactile analog click of tape toggles to contrast the eerie sine wave.',
        resolved: false,
        createdAt: new Date().toISOString(),
      },
    ],
    characterBible: {
      MARA: {
        name: 'MARA CHEN',
        age: '32',
        archetype: 'Obsessive Acoustic Engineer',
        goal: 'Decode the lost transmission and locate her brother',
        flaw: 'Refuses help until the clock runs down',
        voiceNote: 'Crisp, technical, clipped phrasing under pressure',
      },
      DEVON: {
        name: 'DEVON REID',
        age: '44',
        archetype: 'Pragmatic Site Ops Lead',
        goal: 'Keep the facility off federal radar before dawn',
        flaw: 'Follows protocol even when protocol fails',
        voiceNote: 'Measured, dry realism, protective',
      },
    },
    revisions: HOLLYWOOD_REVISION_COLORS,
    activeRevisionId: 'white',
    pagesLocked: false,
    scenesLocked: false,
    showSceneNumbers: true,
    showRevisionMarks: true,
    watermarkEnabled: false,
    watermarkText: 'CONFIDENTIAL — TRUEARTAVATARS DRAFT',
    watermarkOpacity: 0.12,
    snapshots: [],
  };
}

// --- Fountain 1.1 Parser ---
const SCENE_HEADING_RE = /^(\.(?!\.)|(?:INT|EXT|EST|INT\.\/EXT|INT\/EXT|I\/E)(?:\.|\/|\s))/i;
const TRANSITION_RE = /^(?:>[^<]|(?:CUT TO:|FADE IN:|FADE OUT\.|FADE TO BLACK\.|DISSOLVE TO:|SMASH CUT TO:|MATCH CUT TO:|WIPE TO:|TIME CUT:|BACK TO:|INTERCUT WITH:))$/i;
const SHOT_RE = /^(?:CLOSE ON|ANGLE ON|WIDE ON|POV|INSERT|BACK TO SCENE|TRACKING|PAN TO|ON |MED\. SHOT)/i;

export function parseFountainToProjectData(rawFountain: string): {
  titlePage: TitlePageData;
  elements: ScreenplayElement[];
} {
  const titlePage: TitlePageData = {
    title: 'UNTITLED SCREENPLAY',
    credit: 'Written by',
    author: 'TrueArtAvatarS Author',
    source: '',
    draftDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    contact: '',
    copyright: '',
    notes: '',
  };

  // Strip boneyard /* ... */ cleanly
  const normalized = rawFountain.replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const lines = normalized.split('\n');

  // Parse Title Page block if present at top
  let bodyStartIdx = 0;
  const titleKeyMap: Record<string, keyof TitlePageData> = {
    title: 'title',
    credit: 'credit',
    author: 'author',
    authors: 'author',
    source: 'source',
    'draft date': 'draftDate',
    date: 'draftDate',
    contact: 'contact',
    copyright: 'copyright',
    notes: 'notes',
  };

  let inTitlePage = false;
  let lastKey: keyof TitlePageData | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i === 0 && /^[A-Za-z ]+:\s*/.test(line)) {
      inTitlePage = true;
    }
    if (!inTitlePage) break;

    if (line.trim() === '') {
      // Title page ends at first blank line followed by non-indented non-key text or scene
      bodyStartIdx = i + 1;
      const next = lines[i + 1] ?? '';
      if (!/^[A-Za-z ]+:\s*/.test(next) && !/^\s{2,}/.test(next)) {
        break;
      }
      continue;
    }

    const kv = line.match(/^([A-Za-z ]+):\s*(.*)$/);
    if (kv && titleKeyMap[kv[1].toLowerCase().trim()]) {
      const k = titleKeyMap[kv[1].toLowerCase().trim()];
      titlePage[k] = kv[2].trim();
      lastKey = k;
      bodyStartIdx = i + 1;
    } else if (/^\s{2,}/.test(line) && lastKey) {
      titlePage[lastKey] = `${titlePage[lastKey]}\n${line.trim()}`.trim();
      bodyStartIdx = i + 1;
    } else {
      break;
    }
  }

  const elements: ScreenplayElement[] = [];
  let inDialogueBlock = false;
  let sceneAutoCounter = 1;

  for (let i = bodyStartIdx; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      inDialogueBlock = false;
      continue;
    }

    // Page break ===
    if (/^={3,}$/.test(trimmed)) {
      elements.push({ id: uid(), type: 'page_break', text: '===' });
      inDialogueBlock = false;
      continue;
    }

    // Section #
    if (/^#{1,6}\s*/.test(trimmed)) {
      elements.push({ id: uid(), type: 'section', text: trimmed.replace(/^#+\s*/, '') });
      inDialogueBlock = false;
      continue;
    }

    // Synopsis =
    if (trimmed.startsWith('=') && !/^={3,}$/.test(trimmed)) {
      elements.push({ id: uid(), type: 'synopsis', text: trimmed.slice(1).trim() });
      inDialogueBlock = false;
      continue;
    }

    // Centered > text <
    if (trimmed.startsWith('>') && trimmed.endsWith('<') && trimmed.length > 2) {
      elements.push({ id: uid(), type: 'centered', text: trimmed.slice(1, -1).trim() });
      inDialogueBlock = false;
      continue;
    }

    // Lyrics ~
    if (trimmed.startsWith('~')) {
      elements.push({ id: uid(), type: 'lyrics', text: trimmed.slice(1).trim() });
      inDialogueBlock = false;
      continue;
    }

    // Scene Heading
    const prevBlank = i === bodyStartIdx || lines[i - 1].trim() === '';
    if (SCENE_HEADING_RE.test(trimmed) && (prevBlank || trimmed.startsWith('.'))) {
      let cleanHeading = trimmed.startsWith('.') ? trimmed.slice(1).trim() : trimmed;
      let explicitSceneNum: string | undefined;
      const numMatch = cleanHeading.match(/#([A-Za-z0-9.-]+)#\s*$/);
      if (numMatch) {
        explicitSceneNum = numMatch[1];
        cleanHeading = cleanHeading.replace(/#[A-Za-z0-9.-]+#\s*$/, '').trim();
      }
      elements.push({
        id: uid(),
        type: 'scene_heading',
        text: cleanHeading.toUpperCase(),
        sceneNumber: explicitSceneNum || String(sceneAutoCounter++),
      });
      inDialogueBlock = false;
      continue;
    }

    // Transition
    if (trimmed.startsWith('>') && !trimmed.endsWith('<')) {
      elements.push({ id: uid(), type: 'transition', text: trimmed.slice(1).trim().toUpperCase() });
      inDialogueBlock = false;
      continue;
    }
    if (TRANSITION_RE.test(trimmed) || (prevBlank && /^[A-Z0-9\s]+TO:$/.test(trimmed))) {
      elements.push({ id: uid(), type: 'transition', text: trimmed.toUpperCase() });
      inDialogueBlock = false;
      continue;
    }

    // Parenthetical inside dialogue
    if (inDialogueBlock && trimmed.startsWith('(') && trimmed.endsWith(')')) {
      const prevEl = elements[elements.length - 1];
      const isDual = prevEl && (prevEl.type === 'dual_character' || prevEl.type === 'dual_dialogue');
      elements.push({
        id: uid(),
        type: isDual ? 'dual_parenthetical' : 'parenthetical',
        text: trimmed,
        dualSide: prevEl?.dualSide,
      });
      continue;
    }

    // Dialogue continuation
    if (inDialogueBlock) {
      const prevEl = elements[elements.length - 1];
      const isDual =
        prevEl &&
        (prevEl.type === 'dual_character' ||
          prevEl.type === 'dual_parenthetical' ||
          prevEl.type === 'dual_dialogue');
      elements.push({
        id: uid(),
        type: isDual ? 'dual_dialogue' : 'dialogue',
        text: trimmed,
        dualSide: prevEl?.dualSide,
      });
      continue;
    }

    // Shot callout
    if (prevBlank && SHOT_RE.test(trimmed) && trimmed === trimmed.toUpperCase() && trimmed.length < 48) {
      elements.push({ id: uid(), type: 'shot', text: trimmed });
      continue;
    }

    // Character cue: forced @NAME or ALL CAPS line preceded by blank line and followed by non-blank line
    const nextLine = (lines[i + 1] ?? '').trim();
    const looksLikeCharacter =
      prevBlank &&
      nextLine !== '' &&
      (trimmed.startsWith('@') ||
        (/^[A-Z0-9\s.'\-()+/]+(?:\s*\^)?$/.test(trimmed) &&
          /[A-Z]/.test(trimmed) &&
          !SCENE_HEADING_RE.test(trimmed) &&
          trimmed.length <= 55));

    if (looksLikeCharacter) {
      const hasCaret = trimmed.endsWith('^');
      const charText = (trimmed.startsWith('@') ? trimmed.slice(1) : trimmed)
        .replace(/\^\s*$/, '')
        .trim();

      if (hasCaret) {
        // Mark previous single-column character block as dual left if adjacent
        for (let back = elements.length - 1; back >= 0; back--) {
          const el = elements[back];
          if (el.type === 'scene_heading' || el.type === 'action' || el.type === 'transition') break;
          if (el.type === 'character') {
            el.type = 'dual_character';
            el.dualSide = 'left';
            break;
          }
          if (el.type === 'parenthetical') {
            el.type = 'dual_parenthetical';
            el.dualSide = 'left';
          }
          if (el.type === 'dialogue') {
            el.type = 'dual_dialogue';
            el.dualSide = 'left';
          }
        }
      }

      elements.push({
        id: uid(),
        type: hasCaret ? 'dual_character' : 'character',
        text: charText,
        dualSide: hasCaret ? 'right' : undefined,
      });
      inDialogueBlock = true;
      continue;
    }

    // Default Action
    elements.push({ id: uid(), type: 'action', text: trimmed });
  }

  return { titlePage, elements };
}

// --- Serialize Back to Plain-Text Fountain ---
export function serializeProjectToFountain(
  titlePage: TitlePageData,
  elements: ScreenplayElement[],
  includeSceneNumbers = true
): string {
  const out: string[] = [];
  if (titlePage.title) out.push(`Title: ${titlePage.title}`);
  if (titlePage.credit) out.push(`Credit: ${titlePage.credit}`);
  if (titlePage.author) out.push(`Author: ${titlePage.author}`);
  if (titlePage.source) out.push(`Source: ${titlePage.source}`);
  if (titlePage.draftDate) out.push(`Draft date: ${titlePage.draftDate}`);
  if (titlePage.copyright) out.push(`Copyright: ${titlePage.copyright}`);
  if (titlePage.contact) out.push(`Contact: ${titlePage.contact}`);
  out.push('');

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const prev = elements[i - 1];

    switch (el.type) {
      case 'scene_heading': {
        const numSuffix = includeSceneNumbers && el.sceneNumber ? ` #${el.sceneNumber}#` : '';
        const text = SCENE_HEADING_RE.test(el.text) ? el.text : `.${el.text}`;
        out.push('', `${text.toUpperCase()}${numSuffix}`, '');
        break;
      }
      case 'action':
        out.push(el.text, '');
        break;
      case 'character':
        if (prev && prev.type !== 'scene_heading') out.push('');
        out.push(el.text.toUpperCase());
        break;
      case 'dual_character':
        if (prev && prev.type !== 'scene_heading' && el.dualSide !== 'right') out.push('');
        out.push(`${el.text.toUpperCase()}${el.dualSide === 'right' ? ' ^' : ''}`);
        break;
      case 'parenthetical':
      case 'dual_parenthetical':
        out.push(el.text.startsWith('(') ? el.text : `(${el.text})`);
        break;
      case 'dialogue':
      case 'dual_dialogue':
        out.push(el.text);
        if (
          !elements[i + 1] ||
          !['parenthetical', 'dialogue', 'dual_parenthetical', 'dual_dialogue'].includes(elements[i + 1].type)
        ) {
          out.push('');
        }
        break;
      case 'transition':
        out.push(`> ${el.text.toUpperCase()}`, '');
        break;
      case 'shot':
        out.push(el.text.toUpperCase(), '');
        break;
      case 'centered':
        out.push(`> ${el.text} <`, '');
        break;
      case 'section':
        out.push(`# ${el.text}`, '');
        break;
      case 'synopsis':
        out.push(`= ${el.text}`, '');
        break;
      case 'lyrics':
        out.push(`~${el.text}`, '');
        break;
      case 'page_break':
        out.push('===', '');
        break;
    }
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// --- XML Escaper Helper ---
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// --- FDX Standard XML Serializer & Parser (Final Draft XML Interop Spec) ---
export function serializeToFDX(titlePage: TitlePageData, elements: ScreenplayElement[]): string {
  const typeMap: Record<ScreenplayElementType, string> = {
    scene_heading: 'Scene Heading',
    action: 'Action',
    character: 'Character',
    parenthetical: 'Parenthetical',
    dialogue: 'Dialogue',
    dual_character: 'Character',
    dual_parenthetical: 'Parenthetical',
    dual_dialogue: 'Dialogue',
    transition: 'Transition',
    shot: 'Shot',
    centered: 'Action',
    section: 'Action',
    synopsis: 'Action',
    lyrics: 'Lyrics',
    page_break: 'Action',
  };

  const paragraphsXml: string[] = [];
  let i = 0;
  while (i < elements.length) {
    const el = elements[i];
    if (el.type === 'section' || el.type === 'synopsis' || el.type === 'page_break') {
      i++;
      continue;
    }
    if (el.type === 'dual_character' && el.dualSide === 'left') {
      const leftEls: ScreenplayElement[] = [el];
      let j = i + 1;
      while (j < elements.length && elements[j].dualSide === 'left') {
        leftEls.push(elements[j]);
        j++;
      }
      const rightEls: ScreenplayElement[] = [];
      while (j < elements.length && elements[j].dualSide === 'right') {
        rightEls.push(elements[j]);
        j++;
      }
      if (rightEls.length > 0) {
        const renderGroup = (grp: ScreenplayElement[]) =>
          grp
            .map(
              (item) =>
                `      <Paragraph Type="${typeMap[item.type]}"><Text>${escapeXml(item.text)}</Text></Paragraph>`
            )
            .join('\n');
        paragraphsXml.push(
          `    <Paragraph><DualDialogue>\n${renderGroup(leftEls)}\n${renderGroup(rightEls)}\n    </DualDialogue></Paragraph>`
        );
        i = j;
        continue;
      }
    }

    const numAttr = el.type === 'scene_heading' && el.sceneNumber ? ` Number="${escapeXml(el.sceneNumber)}"` : '';
    const alignAttr = el.type === 'centered' ? ' Alignment="Center"' : '';
    const revAttr = el.revised && el.revisionId ? ` RevisionID="${escapeXml(el.revisionId)}"` : '';
    paragraphsXml.push(
      `    <Paragraph Type="${typeMap[el.type]}"${numAttr}${alignAttr}${revAttr}><Text>${escapeXml(el.text)}</Text></Paragraph>`
    );
    i++;
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="no" ?>
<FinalDraft DocumentType="Script" Template="No" Version="5">
  <HeaderAndFooter HeaderFirstPage="No" HeaderVisible="Yes" FooterFirstPage="No" FooterVisible="No">
    <Header><Paragraph><Text>${escapeXml(titlePage.title)}</Text></Paragraph></Header>
  </HeaderAndFooter>
  <TitlePage>
    <Content>
      <Paragraph Alignment="Center"><Text Style="Bold+AllCaps">${escapeXml(titlePage.title)}</Text></Paragraph>
      <Paragraph Alignment="Center"><Text>${escapeXml(titlePage.credit)}</Text></Paragraph>
      <Paragraph Alignment="Center"><Text>${escapeXml(titlePage.author)}</Text></Paragraph>
      <Paragraph Alignment="Left"><Text>${escapeXml(titlePage.draftDate)}</Text></Paragraph>
      <Paragraph Alignment="Left"><Text>${escapeXml(titlePage.contact)}</Text></Paragraph>
    </Content>
  </TitlePage>
  <Content>
${paragraphsXml.join('\n')}
  </Content>
</FinalDraft>`;
}

export function parseFDX(xmlContent: string): { titlePage: TitlePageData; elements: ScreenplayElement[] } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlContent, 'text/xml');
  const titlePage: TitlePageData = {
    title: 'IMPORTED FDX SCRIPT',
    credit: 'Written by',
    author: 'TrueArtAvatarS Author',
    source: '',
    draftDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    contact: '',
    copyright: '',
    notes: '',
  };

  const titleTexts = Array.from(doc.querySelectorAll('TitlePage Content Paragraph Text')).map(
    (n) => n.textContent?.trim() || ''
  );
  if (titleTexts[0]) titlePage.title = titleTexts[0];
  if (titleTexts[1]) titlePage.credit = titleTexts[1];
  if (titleTexts[2]) titlePage.author = titleTexts[2];

  const reverseType: Record<string, ScreenplayElementType> = {
    'Scene Heading': 'scene_heading',
    Action: 'action',
    Character: 'character',
    Parenthetical: 'parenthetical',
    Dialogue: 'dialogue',
    Transition: 'transition',
    Shot: 'shot',
    Lyrics: 'lyrics',
  };

  const elements: ScreenplayElement[] = [];
  const topParas = Array.from(doc.querySelectorAll(':root > Content > Paragraph'));
  let sceneNum = 1;

  for (const para of topParas) {
    const dual = para.querySelector('DualDialogue');
    if (dual) {
      const innerParas = Array.from(dual.querySelectorAll('Paragraph'));
      let side: 'left' | 'right' = 'left';
      let charSeen = 0;
      for (const ip of innerParas) {
        const tName = ip.getAttribute('Type') || 'Dialogue';
        if (tName === 'Character') {
          charSeen++;
          if (charSeen > 1) side = 'right';
        }
        const mapped =
          tName === 'Character'
            ? 'dual_character'
            : tName === 'Parenthetical'
            ? 'dual_parenthetical'
            : 'dual_dialogue';
        const text = Array.from(ip.querySelectorAll('Text'))
          .map((t) => t.textContent || '')
          .join('');
        elements.push({ id: uid(), type: mapped, text, dualSide: side });
      }
      continue;
    }

    const tName = para.getAttribute('Type') || 'Action';
    const text = Array.from(para.querySelectorAll('Text'))
      .map((t) => t.textContent || '')
      .join('');
    if (!text.trim()) continue;
    const type = reverseType[tName] || 'action';
    elements.push({
      id: uid(),
      type,
      text: type === 'scene_heading' || type === 'character' || type === 'transition' ? text.toUpperCase() : text,
      sceneNumber: type === 'scene_heading' ? para.getAttribute('Number') || String(sceneNum++) : undefined,
    });
  }

  return { titlePage, elements };
}

// --- OSF (Open Screenplay Format — Fade In XML Spec) ---
export function serializeToOSF(titlePage: TitlePageData, elements: ScreenplayElement[]): string {
  const styleMap: Record<ScreenplayElementType, string> = {
    scene_heading: 'Scene Heading',
    action: 'Action',
    character: 'Character',
    parenthetical: 'Parenthetical',
    dialogue: 'Dialogue',
    dual_character: 'Character',
    dual_parenthetical: 'Parenthetical',
    dual_dialogue: 'Dialogue',
    transition: 'Transition',
    shot: 'Shot',
    centered: 'Centered',
    section: 'Synopsis',
    synopsis: 'Synopsis',
    lyrics: 'Lyrics',
    page_break: 'Action',
  };

  const paras = elements
    .filter((el) => el.type !== 'page_break')
    .map((el) => {
      const style = styleMap[el.type] || 'Action';
      const num = el.sceneNumber ? ` scenenumber="${escapeXml(el.sceneNumber)}"` : '';
      return `    <para style="${style}"${num}>${escapeXml(el.text)}</para>`;
    });

  return `<?xml version="1.0" encoding="UTF-8"?>
<OpenScreenplayFormat version="1.2" generator="TrueArtAvatarS">
  <info>
    <title>${escapeXml(titlePage.title)}</title>
    <credit>${escapeXml(titlePage.credit)}</credit>
    <author>${escapeXml(titlePage.author)}</author>
    <date>${escapeXml(titlePage.draftDate)}</date>
  </info>
  <paragraphs>
${paras.join('\n')}
  </paragraphs>
</OpenScreenplayFormat>`;
}

export function parseOSF(xmlContent: string): { titlePage: TitlePageData; elements: ScreenplayElement[] } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlContent, 'text/xml');
  const titlePage: TitlePageData = {
    title: doc.querySelector('info > title')?.textContent?.trim() || 'IMPORTED OSF SCRIPT',
    credit: doc.querySelector('info > credit')?.textContent?.trim() || 'Written by',
    author: doc.querySelector('info > author')?.textContent?.trim() || 'TrueArtAvatarS Author',
    source: '',
    draftDate: doc.querySelector('info > date')?.textContent?.trim() || '',
    contact: '',
    copyright: '',
    notes: '',
  };

  const styleMap: Record<string, ScreenplayElementType> = {
    'Scene Heading': 'scene_heading',
    Action: 'action',
    Character: 'character',
    Parenthetical: 'parenthetical',
    Dialogue: 'dialogue',
    Transition: 'transition',
    Shot: 'shot',
    Centered: 'centered',
    Synopsis: 'synopsis',
    Lyrics: 'lyrics',
  };

  const elements: ScreenplayElement[] = [];
  let sceneNum = 1;
  for (const p of Array.from(doc.querySelectorAll('paragraphs > para'))) {
    const text = p.textContent || '';
    if (!text.trim()) continue;
    const style = p.getAttribute('style') || 'Action';
    const type = styleMap[style] || 'action';
    elements.push({
      id: uid(),
      type,
      text,
      sceneNumber: type === 'scene_heading' ? p.getAttribute('scenenumber') || String(sceneNum++) : undefined,
    });
  }

  return { titlePage, elements };
}

// --- SmartType Extractor & Continuity Helpers ---
export interface SmartTypeDictionary {
  characters: string[];
  locations: string[];
  timesOfDay: string[];
  transitions: string[];
  extensions: string[];
}

export function buildSmartTypeDictionary(elements: ScreenplayElement[]): SmartTypeDictionary {
  const charCounts = new Map<string, number>();
  const locCounts = new Map<string, number>();
  const timeSet = new Set<string>(['DAY', 'NIGHT', 'DAWN', 'DUSK', 'CONTINUOUS', 'LATER', 'SAME TIME', 'MOMENTS LATER']);
  const transSet = new Set<string>(['CUT TO:', 'SMASH CUT TO:', 'MATCH CUT TO:', 'DISSOLVE TO:', 'FADE OUT.', 'FADE IN:', 'TIME CUT:']);

  for (const el of elements) {
    if (el.type === 'character' || el.type === 'dual_character') {
      const clean = el.text.replace(/\s*\([^)]+\)\s*/g, '').trim().toUpperCase();
      if (clean) charCounts.set(clean, (charCounts.get(clean) || 0) + 1);
    } else if (el.type === 'scene_heading') {
      const cleaned = el.text.replace(/^(?:INT\.\/EXT\.|INT\/EXT\.|I\/E\.|INT\.|EXT\.|EST\.)\s*/i, '');
      const parts = cleaned.split(/\s+-\s+/);
      if (parts[0]?.trim()) {
        const loc = parts[0].trim().toUpperCase();
        locCounts.set(loc, (locCounts.get(loc) || 0) + 1);
      }
      if (parts[1]?.trim()) {
        timeSet.add(parts[1].trim().toUpperCase());
      }
    } else if (el.type === 'transition' && el.text.trim()) {
      transSet.add(el.text.trim().toUpperCase());
    }
  }

  const characters = Array.from(charCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([c]) => c);
  const locations = Array.from(locCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([l]) => l);

  return {
    characters,
    locations,
    timesOfDay: Array.from(timeSet),
    transitions: Array.from(transSet),
    extensions: ['(V.O.)', '(O.S.)', '(O.C.)', "(CONT'D)", '(FILTERED)', '(ON PHONE)', '(SUBTITLE)'],
  };
}

// Apply auto-(CONT'D) for consecutive dialogue by same character within a scene
export function computeAutoContdIndices(elements: ScreenplayElement[]): Set<string> {
  const contdIds = new Set<string>();
  let lastSpeakerInScene = '';

  for (const el of elements) {
    if (el.type === 'scene_heading') {
      lastSpeakerInScene = '';
      continue;
    }
    if (el.type === 'character') {
      const base = el.text.replace(/\s*\([^)]+\)\s*/g, '').trim().toUpperCase();
      if (base && base === lastSpeakerInScene && !/\(CONT'D\)/i.test(el.text)) {
        contdIds.add(el.id);
      }
      lastSpeakerInScene = base;
    }
  }
  return contdIds;
}

// --- Scene Analysis, Pagination (1/8ths), Stripboard & Analytics ---
export function estimateElementLines(el: ScreenplayElement): number {
  const textLen = el.text.length || 1;
  switch (el.type) {
    case 'scene_heading':
      return 2 + Math.ceil(textLen / 58);
    case 'action':
      return 1 + Math.ceil(textLen / 60);
    case 'character':
    case 'dual_character':
      return 2;
    case 'parenthetical':
    case 'dual_parenthetical':
      return Math.ceil(textLen / 24);
    case 'dialogue':
    case 'dual_dialogue':
      return Math.ceil(textLen / 34) + 1;
    case 'transition':
    case 'shot':
    case 'centered':
      return 2;
    case 'section':
    case 'synopsis':
      return 0;
    case 'page_break':
      return 55;
    default:
      return 1;
  }
}

export function extractSceneSummaries(
  elements: ScreenplayElement[],
  indexCards: Record<string, IndexCardMeta>
): ParsedSceneSummary[] {
  const scenes: ParsedSceneSummary[] = [];
  let current: ParsedSceneSummary | null = null;

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    if (el.type === 'scene_heading') {
      if (current) {
        current.endElementIndex = i - 1;
        current.eighths = Math.max(1, Math.round((current.lineCount / 55) * 8));
        scenes.push(current);
      }
      const upper = el.text.toUpperCase();
      const intExt: 'INT' | 'EXT' | 'INT/EXT' = /^I\/E|^INT\.?\/EXT/i.test(upper)
        ? 'INT/EXT'
        : /^EXT/i.test(upper)
        ? 'EXT'
        : 'INT';
      const cleaned = upper.replace(/^(?:INT\.\/EXT\.|INT\/EXT\.|I\/E\.|INT\.|EXT\.|EST\.)\s*/i, '');
      const parts = cleaned.split(/\s+-\s+/);
      const location = parts[0]?.trim() || cleaned;
      const timeOfDay = parts[parts.length - 1]?.trim() || 'DAY';
      const meta = indexCards[el.id];

      current = {
        id: el.id,
        index: scenes.length,
        sceneNumber: meta?.lockedNumber || el.sceneNumber || String(scenes.length + 1),
        heading: upper,
        intExt,
        location,
        timeOfDay,
        startElementIndex: i,
        endElementIndex: i,
        lineCount: estimateElementLines(el),
        eighths: 1,
        characters: [],
        synopsis: meta?.synopsis || '',
        color: meta?.color || '#6366f1',
        plotline: meta?.plotline || 'Main Plot (A)',
        omitted: Boolean(el.omitted || meta?.omitted),
      };
    } else if (current) {
      current.lineCount += estimateElementLines(el);
      if (el.type === 'synopsis' && !current.synopsis) {
        current.synopsis = el.text;
      }
      if (el.type === 'character' || el.type === 'dual_character') {
        const cleanChar = el.text.replace(/\s*\([^)]+\)\s*/g, '').trim().toUpperCase();
        if (cleanChar && !current.characters.includes(cleanChar)) {
          current.characters.push(cleanChar);
        }
      }
    }
  }

  if (current) {
    current.endElementIndex = elements.length - 1;
    current.eighths = Math.max(1, Math.round((current.lineCount / 55) * 8));
    scenes.push(current);
  }

  return scenes;
}

export function paginateElements(elements: ScreenplayElement[], linesPerPage = 54): ScreenplayElement[][] {
  const pages: ScreenplayElement[][] = [[]];
  let lineCount = 0;

  for (const el of elements) {
    if (el.type === 'section' || el.type === 'synopsis') continue;
    if (el.type === 'page_break') {
      if (pages[pages.length - 1].length > 0) {
        pages.push([]);
        lineCount = 0;
      }
      continue;
    }

    const cost = el.type === 'dual_character' || el.type === 'dual_parenthetical' || el.type === 'dual_dialogue'
      ? el.dualSide === 'right'
        ? 0
        : estimateElementLines(el)
      : estimateElementLines(el);

    if (lineCount + cost > linesPerPage && pages[pages.length - 1].length > 0) {
      pages.push([]);
      lineCount = 0;
    }
    pages[pages.length - 1].push(el);
    lineCount += cost;
  }

  return pages.length ? pages : [[]];
}

export function buildStripboardFromScenes(scenes: ParsedSceneSummary[]): StripboardEntry[] {
  return scenes
    .filter((s) => !s.omitted)
    .map((s, idx) => {
      const tod = s.timeOfDay.toUpperCase();
      const dayNight: StripboardEntry['dayNight'] = tod.includes('NIGHT')
        ? 'NIGHT'
        : tod.includes('DAWN')
        ? 'DAWN'
        : tod.includes('DUSK')
        ? 'DUSK'
        : tod.includes('DAY') || tod.includes('CONTINUOUS') || tod.includes('LATER')
        ? 'DAY'
        : 'OTHER';

      // Standard Hollywood Stripboard Colors
      let stripBg = '#f8fafc';
      let stripText = '#0f172a';
      if (s.intExt === 'INT' && dayNight === 'NIGHT') {
        stripBg = '#1d4ed8';
        stripText = '#ffffff';
      } else if (s.intExt === 'EXT' && dayNight === 'DAY') {
        stripBg = '#fde047';
        stripText = '#1e293b';
      } else if (s.intExt === 'EXT' && dayNight === 'NIGHT') {
        stripBg = '#15803d';
        stripText = '#ffffff';
      } else if (dayNight === 'DAWN' || dayNight === 'DUSK') {
        stripBg = '#fdba74';
        stripText = '#1e293b';
      }

      return {
        id: `strip-${s.id}`,
        sceneId: s.id,
        sceneNumber: s.sceneNumber,
        intExt: s.intExt,
        dayNight,
        heading: s.heading,
        eighths: s.eighths,
        shootDay: Math.floor(idx / 3) + 1,
        cast: s.characters,
        stripBg,
        stripText,
      };
    });
}

export function autoScanBreakdownTags(
  elements: ScreenplayElement[],
  scenes: ParsedSceneSummary[]
): BreakdownTag[] {
  const discovered: BreakdownTag[] = [];
  const seen = new Set<string>();

  const patterns: { cat: BreakdownCategory; re: RegExp }[] = [
    { cat: 'Vehicles', re: /\b(van|sedan|truck|car|helicopter|motorcycle|suv|chopper|ambulance|cruiser)\b/gi },
    { cat: 'Props', re: /\b(oscilloscope|clipboard|gun|pistol|knife|phone|radio|laptop|keys|briefcase|tape|cups|toggle|flashlight)\b/gi },
    { cat: 'SFX', re: /\b(rain|storm|explosion|smoke|fog|fire|sparks|steam|thunder|wind)\b/gi },
    { cat: 'VFX', re: /\b(hologram|laser|hud|digital|portal|teleport|glow|monitor|waveform)\b/gi },
    { cat: 'Wardrobe', re: /\b(parka|suit|uniform|jacket|coat|boots|helmet|vest|glasses|gloves)\b/gi },
    { cat: 'Sound/Music', re: /\b(hum|clack|siren|alarm|footsteps|echo|static|ring|chime|sine wave)\b/gi },
  ];

  for (const scene of scenes) {
    for (const c of scene.characters) {
      const k = `${scene.id}:Cast:${c}`;
      if (!seen.has(k)) {
        seen.add(k);
        discovered.push({ id: uid(), sceneId: scene.id, category: 'Cast', item: c });
      }
    }
    const slice = elements.slice(scene.startElementIndex, scene.endElementIndex + 1);
    for (const el of slice) {
      for (const { cat, re } of patterns) {
        const matches = el.text.match(re);
        if (matches) {
          for (const m of matches) {
            const label = m.trim().replace(/^./, (ch) => ch.toUpperCase());
            const k = `${scene.id}:${cat}:${label.toLowerCase()}`;
            if (!seen.has(k)) {
              seen.add(k);
              discovered.push({ id: uid(), sceneId: scene.id, category: cat, item: label });
            }
          }
        }
      }
    }
  }
  return discovered;
}

// --- Screenplay Metrics & Pacing Diagnostics ---
export interface ScreenplayAnalytics {
  pageCount: number;
  estimatedMinutes: number;
  sceneCount: number;
  wordCount: number;
  actionLines: number;
  dialogueLines: number;
  dialogueRatioPct: number;
  intCount: number;
  extCount: number;
  dayCount: number;
  nightCount: number;
  characterStats: { name: string; lines: number; words: number; scenes: number }[];
  diagnostics: { level: 'info' | 'warn'; message: string; sceneHeading?: string }[];
}

export function computeScreenplayAnalytics(
  elements: ScreenplayElement[],
  scenes: ParsedSceneSummary[]
): ScreenplayAnalytics {
  const pages = paginateElements(elements);
  let wordCount = 0;
  let actionLines = 0;
  let dialogueLines = 0;
  const charMap = new Map<string, { lines: number; words: number; scenes: Set<string> }>();
  const diagnostics: ScreenplayAnalytics['diagnostics'] = [];

  let activeChar = '';
  let activeSceneId = scenes[0]?.id || '0';
  let currentSceneHeading = scenes[0]?.heading || '';

  for (const el of elements) {
    if (el.type === 'section' || el.type === 'synopsis' || el.type === 'page_break') continue;
    const words = el.text.trim() ? el.text.trim().split(/\s+/).length : 0;
    wordCount += words;

    if (el.type === 'scene_heading') {
      activeSceneId = el.id;
      currentSceneHeading = el.text;
    } else if (el.type === 'action') {
      actionLines++;
      if (words > 55) {
        diagnostics.push({
          level: 'warn',
          message: `Dense action block (${words} words) — consider breaking into <= 4-line beats for pacing.`,
          sceneHeading: currentSceneHeading,
        });
      }
    } else if (el.type === 'character' || el.type === 'dual_character') {
      activeChar = el.text.replace(/\s*\([^)]+\)\s*/g, '').trim().toUpperCase();
    } else if (el.type === 'dialogue' || el.type === 'dual_dialogue') {
      dialogueLines++;
      if (activeChar) {
        const entry = charMap.get(activeChar) || { lines: 0, words: 0, scenes: new Set<string>() };
        entry.lines += 1;
        entry.words += words;
        entry.scenes.add(activeSceneId);
        charMap.set(activeChar, entry);
      }
      if (words > 85) {
        diagnostics.push({
          level: 'warn',
          message: `Long monologue for ${activeChar || 'CHARACTER'} (${words} words) — check subtext/interrupts.`,
          sceneHeading: currentSceneHeading,
        });
      }
    }
  }

  let intCount = 0;
  let extCount = 0;
  let dayCount = 0;
  let nightCount = 0;
  for (const s of scenes) {
    if (s.intExt === 'EXT') extCount++;
    else intCount++;
    if (s.timeOfDay.includes('NIGHT')) nightCount++;
    else dayCount++;
  }

  const characterStats = Array.from(charMap.entries())
    .map(([name, val]) => ({ name, lines: val.lines, words: val.words, scenes: val.scenes.size }))
    .sort((a, b) => b.lines - a.lines);

  const totalTextBlocks = actionLines + dialogueLines || 1;
  return {
    pageCount: pages.length,
    estimatedMinutes: pages.length,
    sceneCount: scenes.length,
    wordCount,
    actionLines,
    dialogueLines,
    dialogueRatioPct: Math.round((dialogueLines / totalTextBlocks) * 100),
    intCount,
    extCount,
    dayCount,
    nightCount,
    characterStats,
    diagnostics: diagnostics.slice(0, 12),
  };
}

// --- Printable Industry-Formatted HTML/PDF Document Builder ---
export function buildPrintableScreenplayHtml(project: ScreenplayProject): string {
  const pages = paginateElements(project.elements);
  const revSet = project.revisions.find((r) => r.id === project.activeRevisionId) || project.revisions[0];
  const contdSet = computeAutoContdIndices(project.elements);

  const renderElement = (el: ScreenplayElement): string => {
    const revStar = project.showRevisionMarks && el.revised ? '<span class="rev-star">*</span>' : '';
    const escaped = escapeXml(el.text);

    switch (el.type) {
      case 'scene_heading': {
        const num = project.showSceneNumbers && el.sceneNumber ? escapeXml(el.sceneNumber) : '';
        return `<div class="el scene-heading"><span class="sc-num-l">${num}</span><span class="sc-text">${escaped}</span><span class="sc-num-r">${num}</span>${revStar}</div>`;
      }
      case 'action':
        return `<div class="el action">${escaped}${revStar}</div>`;
      case 'character': {
        const contd = contdSet.has(el.id) && !/\(CONT'D\)/i.test(el.text) ? " (CONT'D)" : '';
        return `<div class="el character">${escaped}${contd}${revStar}</div>`;
      }
      case 'parenthetical':
        return `<div class="el parenthetical">${escaped}${revStar}</div>`;
      case 'dialogue':
        return `<div class="el dialogue">${escaped}${revStar}</div>`;
      case 'transition':
        return `<div class="el transition">${escaped}${revStar}</div>`;
      case 'shot':
        return `<div class="el shot">${escaped}${revStar}</div>`;
      case 'centered':
        return `<div class="el centered">${escaped}${revStar}</div>`;
      case 'lyrics':
        return `<div class="el lyrics">${escaped}${revStar}</div>`;
      default:
        return `<div class="el action">${escaped}</div>`;
    }
  };

  const renderPageItems = (pageEls: ScreenplayElement[]): string => {
    const chunks: string[] = [];
    let i = 0;
    while (i < pageEls.length) {
      const el = pageEls[i];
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
        const renderDual = (list: ScreenplayElement[]) =>
          list
            .map((item) => {
              const cls = item.type.replace('dual_', '');
              return `<div class="dual-${cls}">${escapeXml(item.text)}</div>`;
            })
            .join('');
        chunks.push(
          `<div class="dual-row"><div class="dual-col">${renderDual(left)}</div><div class="dual-col">${renderDual(right)}</div></div>`
        );
        continue;
      }
      chunks.push(renderElement(el));
      i++;
    }
    return chunks.join('\n');
  };

  const watermarkHtml = project.watermarkEnabled
    ? `<div class="watermark">${escapeXml(project.watermarkText)}</div>`
    : '';

  const pageSizeCss = project.paperSize === 'a4' ? '210mm 297mm' : '8.5in 11in';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeXml(project.titlePage.title)} — TrueArtAvatarS Script</title>
  <style>
    @page { size: ${pageSizeCss}; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; background: #1e293b; font-family: "Courier Prime", "Courier New", Courier, monospace; font-size: 12pt; line-height: 1.05; color: #111; }
    .sheet { position: relative; width: 8.5in; min-height: 11in; margin: 0 auto 24px auto; padding: 1in 1in 1in 1.5in; background: ${revSet.hex}; color: #111; box-shadow: 0 10px 30px rgba(0,0,0,0.45); page-break-after: always; overflow: hidden; }
    .title-sheet { display: flex; flex-direction: column; justify-content: space-between; text-align: center; padding: 1in; }
    .title-center { margin-top: 3.2in; }
    .title-main { font-size: 14pt; font-weight: bold; text-transform: uppercase; text-decoration: underline; margin-bottom: 18pt; }
    .title-meta { font-size: 12pt; margin-bottom: 6pt; }
    .title-bottom { display: flex; justify-content: space-between; text-align: left; font-size: 11pt; }
    .page-header { position: absolute; top: 0.5in; right: 1in; left: 1.5in; display: flex; justify-content: space-between; font-size: 10pt; color: #475569; }
    .watermark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 36pt; font-weight: bold; color: rgba(15, 23, 42, ${project.watermarkOpacity}); transform: rotate(-38deg); pointer-events: none; text-align: center; }
    .el { position: relative; margin-bottom: 10pt; white-space: pre-wrap; }
    .scene-heading { font-weight: bold; text-transform: uppercase; margin-top: 14pt; display: flex; justify-content: space-between; }
    .sc-num-l { position: absolute; left: -0.65in; font-weight: bold; }
    .sc-num-r { font-weight: bold; }
    .character { margin-left: 2.2in; text-transform: uppercase; margin-top: 10pt; margin-bottom: 0; }
    .parenthetical { margin-left: 1.6in; margin-right: 2in; margin-bottom: 0; }
    .dialogue { margin-left: 1in; margin-right: 1.5in; }
    .transition { text-align: right; text-transform: uppercase; margin-top: 10pt; }
    .shot { text-transform: uppercase; font-weight: bold; }
    .centered { text-align: center; }
    .lyrics { font-style: italic; margin-left: 1in; }
    .dual-row { display: grid; grid-template-columns: 1fr 1fr; gap: 18pt; margin: 10pt 0; }
    .dual-character { text-align: center; text-transform: uppercase; }
    .dual-parenthetical { text-align: center; font-size: 11pt; }
    .dual-dialogue { text-align: left; }
    .rev-star { position: absolute; right: -0.45in; font-weight: bold; color: #0f172a; }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { box-shadow: none; margin: 0; }
    }
  </style>
</head>
<body>
  <section class="sheet title-sheet">
    ${watermarkHtml}
    <div class="title-center">
      <div class="title-main">${escapeXml(project.titlePage.title)}</div>
      <div class="title-meta">${escapeXml(project.titlePage.credit)}</div>
      <div class="title-meta">${escapeXml(project.titlePage.author)}</div>
      ${project.titlePage.source ? `<div class="title-meta">${escapeXml(project.titlePage.source)}</div>` : ''}
    </div>
    <div class="title-bottom">
      <div>${escapeXml(project.titlePage.contact).replace(/\n/g, '<br/>')}</div>
      <div>${escapeXml(project.titlePage.draftDate)}<br/>${escapeXml(revSet.name)}</div>
    </div>
  </section>
  ${pages
    .map(
      (pageEls, idx) => `
  <section class="sheet">
    ${watermarkHtml}
    <div class="page-header">
      <span>${escapeXml(revSet.id === 'white' ? '' : `${revSet.name.toUpperCase()} (${revSet.date})`)}</span>
      <span>${idx + 1}.</span>
    </div>
    ${renderPageItems(pageEls)}
  </section>`
    )
    .join('\n')}
</body>
</html>`;
}

// --- Line-by-Line Revision Diff Comparison ---
export interface DiffLine {
  kind: 'same' | 'added' | 'removed';
  text: string;
}

export function computeFountainDiff(previousText: string, currentText: string): DiffLine[] {
  const prevLines = previousText.split('\n');
  const currLines = currentText.split('\n');
  const prevSet = new Set(prevLines);
  const currSet = new Set(currLines);
  const diff: DiffLine[] = [];

  for (const line of prevLines) {
    if (line.trim() && !currSet.has(line)) {
      diff.push({ kind: 'removed', text: line });
    }
  }
  for (const line of currLines) {
    if (!line.trim()) continue;
    diff.push({ kind: prevSet.has(line) ? 'same' : 'added', text: line });
  }
  return diff;
}
