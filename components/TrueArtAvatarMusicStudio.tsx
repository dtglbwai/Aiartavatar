import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Music,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  RotateCcw,
  Mic,
  MicOff,
  Sliders,
  SlidersHorizontal,
  Layers,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Check,
  Copy,
  Download,
  RefreshCw,
  Search,
  Gauge,
  Clock,
  Radio,
  Eye,
  Settings2,
  BookOpen,
  Disc,
  HelpCircle,
  Activity,
  CircleDot,
  Zap,
  Info,
  Maximize2,
  Minimize2,
  ArrowRight,
  Flame,
  Shuffle
} from 'lucide-react';

// ==========================================
// MUSIC THEORY CONSTANTS & SCALES / CHORDS DATA
// ==========================================

export const CHROMATIC_NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
export type NoteName = typeof CHROMATIC_NOTES[number];

const ENHARMONIC_MAP: Record<string, NoteName> = {
  'Db': 'C#',
  'D#': 'Eb',
  'Gb': 'F#',
  'G#': 'Ab',
  'A#': 'Bb',
  'B#': 'C',
  'Cb': 'B',
  'E#': 'F',
  'Fb': 'E'
};

export function normalizeNote(note: string): NoteName {
  const clean = note.trim();
  if ((CHROMATIC_NOTES as readonly string[]).includes(clean)) {
    return clean as NoteName;
  }
  return ENHARMONIC_MAP[clean] || 'C';
}

export type InstrumentType = 'guitar' | 'piano' | 'bass' | 'ukulele' | 'mandolin';

export interface TuningConfig {
  name: string;
  strings: { note: NoteName; octave: number; baseMidi: number }[];
}

export const INSTRUMENT_TUNINGS: Record<InstrumentType, Record<string, TuningConfig>> = {
  guitar: {
    standard: {
      name: 'Standard (E A D G B E)',
      strings: [
        { note: 'E', octave: 4, baseMidi: 64 }, // High E (String 1)
        { note: 'B', octave: 3, baseMidi: 59 }, // B (String 2)
        { note: 'G', octave: 3, baseMidi: 55 }, // G (String 3)
        { note: 'D', octave: 3, baseMidi: 50 }, // D (String 4)
        { note: 'A', octave: 2, baseMidi: 45 }, // A (String 5)
        { note: 'E', octave: 2, baseMidi: 40 }, // Low E (String 6)
      ]
    },
    drop_d: {
      name: 'Drop D (D A D G B E)',
      strings: [
        { note: 'E', octave: 4, baseMidi: 64 },
        { note: 'B', octave: 3, baseMidi: 59 },
        { note: 'G', octave: 3, baseMidi: 55 },
        { note: 'D', octave: 3, baseMidi: 50 },
        { note: 'A', octave: 2, baseMidi: 45 },
        { note: 'D', octave: 2, baseMidi: 38 },
      ]
    },
    dadgad: {
      name: 'DADGAD (Celtic / Folk)',
      strings: [
        { note: 'D', octave: 4, baseMidi: 62 },
        { note: 'A', octave: 3, baseMidi: 57 },
        { note: 'G', octave: 3, baseMidi: 55 },
        { note: 'D', octave: 3, baseMidi: 50 },
        { note: 'A', octave: 2, baseMidi: 45 },
        { note: 'D', octave: 2, baseMidi: 38 },
      ]
    },
    open_g: {
      name: 'Open G (D G D G B D)',
      strings: [
        { note: 'D', octave: 4, baseMidi: 62 },
        { note: 'B', octave: 3, baseMidi: 59 },
        { note: 'G', octave: 3, baseMidi: 55 },
        { note: 'D', octave: 3, baseMidi: 50 },
        { note: 'G', octave: 2, baseMidi: 43 },
        { note: 'D', octave: 2, baseMidi: 38 },
      ]
    }
  },
  bass: {
    standard_4: {
      name: 'Standard 4-String (E A D G)',
      strings: [
        { note: 'G', octave: 2, baseMidi: 43 },
        { note: 'D', octave: 2, baseMidi: 38 },
        { note: 'A', octave: 1, baseMidi: 33 },
        { note: 'E', octave: 1, baseMidi: 28 },
      ]
    },
    standard_5: {
      name: 'Standard 5-String (B E A D G)',
      strings: [
        { note: 'G', octave: 2, baseMidi: 43 },
        { note: 'D', octave: 2, baseMidi: 38 },
        { note: 'A', octave: 1, baseMidi: 33 },
        { note: 'E', octave: 1, baseMidi: 28 },
        { note: 'B', octave: 0, baseMidi: 23 },
      ]
    }
  },
  ukulele: {
    standard: {
      name: 'Standard Soprano/Concert (G C E A)',
      strings: [
        { note: 'A', octave: 4, baseMidi: 69 },
        { note: 'E', octave: 4, baseMidi: 64 },
        { note: 'C', octave: 4, baseMidi: 60 },
        { note: 'G', octave: 4, baseMidi: 67 },
      ]
    },
    baritone: {
      name: 'Baritone (D G B E)',
      strings: [
        { note: 'E', octave: 4, baseMidi: 64 },
        { note: 'B', octave: 3, baseMidi: 59 },
        { note: 'G', octave: 3, baseMidi: 55 },
        { note: 'D', octave: 3, baseMidi: 50 },
      ]
    }
  },
  mandolin: {
    standard: {
      name: 'Standard (G D A E)',
      strings: [
        { note: 'E', octave: 5, baseMidi: 76 },
        { note: 'A', octave: 4, baseMidi: 69 },
        { note: 'D', octave: 4, baseMidi: 62 },
        { note: 'G', octave: 3, baseMidi: 55 },
      ]
    }
  },
  piano: {
    standard: {
      name: '88-Key Acoustic Piano',
      strings: []
    }
  }
};

// Scale Definitions
export interface ScaleDef {
  id: string;
  name: string;
  category: 'Pentatonic & Blues' | 'Major & Modes' | 'Harmonic & Melodic' | 'Exotic & Bebop';
  intervals: number[]; // semitone offsets from root
  formula: string;
  description: string;
}

export const SCALE_DEFINITIONS: ScaleDef[] = [
  // Pentatonics & Blues
  { id: 'minor-pentatonic', name: 'Minor Pentatonic', category: 'Pentatonic & Blues', intervals: [0, 3, 5, 7, 10], formula: '1 - b3 - 4 - 5 - b7', description: 'The undisputed king of rock, blues, and guitar soloing.' },
  { id: 'major-pentatonic', name: 'Major Pentatonic', category: 'Pentatonic & Blues', intervals: [0, 2, 4, 7, 9], formula: '1 - 2 - 3 - 5 - 6', description: 'Warm, uplifting, and country/southern rock classic.' },
  { id: 'blues', name: 'Blues (Hexatonic)', category: 'Pentatonic & Blues', intervals: [0, 3, 5, 6, 7, 10], formula: '1 - b3 - 4 - b5 - 5 - b7', description: 'Minor pentatonic plus the crying blue note (diminished fifth).' },
  { id: 'major-blues', name: 'Major Blues', category: 'Pentatonic & Blues', intervals: [0, 2, 3, 4, 7, 9], formula: '1 - 2 - b3 - 3 - 5 - 6', description: 'Gospel and country blues standard with chromatic major/minor passing tone.' },
  { id: 'major-b6-pentatonic', name: 'Major ♭6 Pentatonic', category: 'Pentatonic & Blues', intervals: [0, 2, 4, 7, 8], formula: '1 - 2 - 3 - 5 - b6', description: 'Melodic resolution scale commonly used over minor IV changes.' },
  { id: 'minor-6-pentatonic', name: 'Minor 6 Pentatonic', category: 'Pentatonic & Blues', intervals: [0, 3, 5, 7, 9], formula: '1 - b3 - 4 - 5 - 6', description: 'Jazz and Dorian staple; gives minor chords a bright, vintage sheen.' },

  // Major & Modes
  { id: 'major', name: 'Major (Ionian)', category: 'Major & Modes', intervals: [0, 2, 4, 5, 7, 9, 11], formula: '1 - 2 - 3 - 4 - 5 - 6 - 7', description: 'The fundamental diatonic scale of Western music theory.' },
  { id: 'natural-minor', name: 'Natural Minor (Aeolian)', category: 'Major & Modes', intervals: [0, 2, 3, 5, 7, 8, 10], formula: '1 - 2 - b3 - 4 - 5 - b6 - b7', description: 'The relative minor of the major scale; emotional, somber, cinematic.' },
  { id: 'dorian', name: 'Dorian Mode', category: 'Major & Modes', intervals: [0, 2, 3, 5, 7, 9, 10], formula: '1 - 2 - b3 - 4 - 5 - 6 - b7', description: 'Minor with natural 6th. Legendary in Santana, Pink Floyd, and funk/jazz.' },
  { id: 'phrygian', name: 'Phrygian Mode', category: 'Major & Modes', intervals: [0, 1, 3, 5, 7, 8, 10], formula: '1 - b2 - b3 - 4 - 5 - b6 - b7', description: 'Dark, Spanish flamenco character driven by the flat 2nd.' },
  { id: 'lydian', name: 'Lydian Mode', category: 'Major & Modes', intervals: [0, 2, 4, 6, 7, 9, 11], formula: '1 - 2 - 3 - #4 - 5 - 6 - 7', description: 'Dreamy, ethereal film score mood fueled by the raised 4th.' },
  { id: 'mixolydian', name: 'Mixolydian Mode', category: 'Major & Modes', intervals: [0, 2, 4, 5, 7, 9, 10], formula: '1 - 2 - 3 - 4 - 5 - 6 - b7', description: 'Major with flat 7th. Perfect over dominant 7th chords and classic rock jams.' },
  { id: 'locrian', name: 'Locrian Mode', category: 'Major & Modes', intervals: [0, 1, 3, 5, 6, 8, 10], formula: '1 - b2 - b3 - 4 - b5 - b6 - b7', description: 'Unstable, tense, and unresolved; matches half-diminished m7b5 chords.' },

  // Harmonic & Melodic
  { id: 'harmonic-minor', name: 'Harmonic Minor', category: 'Harmonic & Melodic', intervals: [0, 2, 3, 5, 7, 8, 11], formula: '1 - 2 - b3 - 4 - 5 - b6 - 7', description: 'Exotic leading-tone classical and neoclassical metal staple (Yngwie style).' },
  { id: 'melodic-minor', name: 'Melodic Minor (Jazz Minor)', category: 'Harmonic & Melodic', intervals: [0, 2, 3, 5, 7, 9, 11], formula: '1 - 2 - b3 - 4 - 5 - 6 - 7', description: 'Ascending jazz minor; the mother of Altered and Lydian Dominant modes.' },
  { id: 'phrygian-dominant', name: 'Phrygian Dominant (Spanish Gypsy)', category: 'Harmonic & Melodic', intervals: [0, 1, 4, 5, 7, 8, 10], formula: '1 - b2 - 3 - 4 - 5 - b6 - b7', description: '5th mode of harmonic minor. Traditional Middle Eastern and Flamenco sound.' },
  { id: 'altered', name: 'Altered Scale (Super Locrian)', category: 'Harmonic & Melodic', intervals: [0, 1, 3, 4, 6, 8, 10], formula: '1 - b2 - #2 - 3 - b5 - #5 - b7', description: 'Max tension scale for resolving dominant 7alt chords into tonic.' },
  { id: 'lydian-dominant', name: 'Lydian Dominant', category: 'Harmonic & Melodic', intervals: [0, 2, 4, 6, 7, 9, 10], formula: '1 - 2 - 3 - #4 - 5 - 6 - b7', description: '4th mode of melodic minor. Famous Simpson theme and fusion chord color.' },

  // Exotic & Bebop
  { id: 'whole-tone', name: 'Whole Tone', category: 'Exotic & Bebop', intervals: [0, 2, 4, 6, 8, 10], formula: '1 - 2 - 3 - #4 - #5 - b7', description: 'Symmetrical 6-note scale with no semi-tones; dreamy transition effect.' },
  { id: 'diminished-half-whole', name: 'Half-Whole Diminished', category: 'Exotic & Bebop', intervals: [0, 1, 3, 4, 6, 7, 9, 10], formula: '1 - b2 - #2 - 3 - #4 - 5 - 6 - b7', description: '8-note octatonic scale for dominant 7(b9) jazz harmony.' },
  { id: 'major-bebop', name: 'Major Bebop', category: 'Exotic & Bebop', intervals: [0, 2, 4, 5, 7, 8, 9, 11], formula: '1 - 2 - 3 - 4 - 5 - b6 - 6 - 7', description: 'Major scale with chromatic passing tone for seamless 8-beat swing lines.' },
  { id: 'dominant-bebop', name: 'Dominant Bebop', category: 'Exotic & Bebop', intervals: [0, 2, 4, 5, 7, 9, 10, 11], formula: '1 - 2 - 3 - 4 - 5 - 6 - b7 - 7', description: 'Mixolydian with added major 7th passing note.' },
  { id: 'hungarian-minor', name: 'Hungarian Minor', category: 'Exotic & Bebop', intervals: [0, 2, 3, 6, 7, 8, 11], formula: '1 - 2 - b3 - #4 - 5 - b6 - 7', description: 'Double harmonic minor; dramatic European gypsy violin flavor.' },
  { id: 'chromatic', name: 'Full Chromatic', category: 'Exotic & Bebop', intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], formula: 'All 12 Semitones', description: 'All notes in existence; exercises complete fingerboard mapping.' },
];

// Chord Definitions
export interface ChordDef {
  id: string;
  name: string;
  symbol: string;
  category: 'Triads & Power' | '7th Chords' | 'Extensions & 9ths' | 'Suspended & Altered';
  intervals: number[];
  formula: string;
  description: string;
}

export const CHORD_DEFINITIONS: ChordDef[] = [
  // Triads & Power
  { id: 'major', name: 'Major Triad', symbol: '', category: 'Triads & Power', intervals: [0, 4, 7], formula: '1 - 3 - 5', description: 'Pure, consonant, foundational major triad.' },
  { id: 'minor', name: 'Minor Triad', symbol: 'm', category: 'Triads & Power', intervals: [0, 3, 7], formula: '1 - b3 - 5', description: 'Melancholic, emotive minor triad.' },
  { id: 'power', name: 'Power Chord (5)', symbol: '5', category: 'Triads & Power', intervals: [0, 7], formula: '1 - 5', description: 'Rock and metal staple with no third; punchy and heavy.' },
  { id: 'diminished', name: 'Diminished Triad', symbol: 'dim', category: 'Triads & Power', intervals: [0, 3, 6], formula: '1 - b3 - b5', description: 'Unstable, dark triad wanting resolution.' },
  { id: 'augmented', name: 'Augmented Triad', symbol: 'aug', category: 'Triads & Power', intervals: [0, 4, 8], formula: '1 - 3 - #5', description: 'Dreamlike, floating whole-tone symmetry.' },

  // 7th Chords
  { id: 'dom7', name: 'Dominant 7th', symbol: '7', category: '7th Chords', intervals: [0, 4, 7, 10], formula: '1 - 3 - 5 - b7', description: 'The engine of blues, funk, and dominant V-to-I movement.' },
  { id: 'maj7', name: 'Major 7th', symbol: 'maj7', category: '7th Chords', intervals: [0, 4, 7, 11], formula: '1 - 3 - 5 - 7', description: 'Lush, breezy, sophisticated jazz and bossa nova sound.' },
  { id: 'min7', name: 'Minor 7th', symbol: 'm7', category: '7th Chords', intervals: [0, 3, 7, 10], formula: '1 - b3 - 5 - b7', description: 'Smooth, soul, R&B, and neo-soul foundation.' },
  { id: 'm7b5', name: 'Half-Diminished', symbol: 'm7b5', category: '7th Chords', intervals: [0, 3, 6, 10], formula: '1 - b3 - b5 - b7', description: 'Essential ii chord in minor ii-V-i progressions.' },
  { id: 'dim7', name: 'Diminished 7th', symbol: 'dim7', category: '7th Chords', intervals: [0, 3, 6, 9], formula: '1 - b3 - b5 - bb7', description: 'Fully symmetrical minor thirds; suspenseful transition chord.' },
  { id: 'm-maj7', name: 'Minor-Major 7th', symbol: 'm(maj7)', category: '7th Chords', intervals: [0, 3, 7, 11], formula: '1 - b3 - 5 - 7', description: 'Spy movie, noir mystery chord (James Bond chord).' },

  // Suspended & Altered
  { id: 'sus2', name: 'Suspended 2nd', symbol: 'sus2', category: 'Suspended & Altered', intervals: [0, 2, 7], formula: '1 - 2 - 5', description: 'Open, chime-like acoustic voicing without third.' },
  { id: 'sus4', name: 'Suspended 4th', symbol: 'sus4', category: 'Suspended & Altered', intervals: [0, 5, 7], formula: '1 - 4 - 5', description: 'High tension waiting to resolve into major third.' },
  { id: '7sus4', name: '7 Suspended 4th', symbol: '7sus4', category: 'Suspended & Altered', intervals: [0, 5, 7, 10], formula: '1 - 4 - 5 - b7', description: 'Fusion and gospel suspended dominant harmony.' },
  { id: '6', name: 'Major 6th', symbol: '6', category: 'Suspended & Altered', intervals: [0, 4, 7, 9], formula: '1 - 3 - 5 - 6', description: 'Vintage swing, country, and Hawaiian sweet harmony.' },
  { id: 'm6', name: 'Minor 6th', symbol: 'm6', category: 'Suspended & Altered', intervals: [0, 3, 7, 9], formula: '1 - b3 - 5 - 6', description: 'Bittersweet Dorian chord popular in gypsy jazz.' },

  // Extensions & 9ths
  { id: 'add9', name: 'Add 9', symbol: 'add9', category: 'Extensions & 9ths', intervals: [0, 4, 7, 14], formula: '1 - 3 - 5 - 9', description: 'Acoustic pop ballad shine (think The Police & John Mayer).' },
  { id: 'dom9', name: 'Dominant 9th', symbol: '9', category: 'Extensions & 9ths', intervals: [0, 4, 7, 10, 14], formula: '1 - 3 - 5 - b7 - 9', description: 'Funky, biting 9th chord popular in James Brown grooves.' },
  { id: 'maj9', name: 'Major 9th', symbol: 'maj9', category: 'Extensions & 9ths', intervals: [0, 4, 7, 11, 14], formula: '1 - 3 - 5 - 7 - 9', description: 'Deep, rich, high-end studio jazz and R&B warmth.' },
  { id: 'min9', name: 'Minor 9th', symbol: 'm9', category: 'Extensions & 9ths', intervals: [0, 3, 7, 10, 14], formula: '1 - b3 - 5 - b7 - 9', description: 'Late-night chillout, neo-soul and lofi staple.' },
];

export const CIRCLE_OF_FIFTHS_KEYS = [
  { major: 'C', minor: 'Am', sharps: 0, flats: 0, degreeName: 'No ♯ / ♭' },
  { major: 'G', minor: 'Em', sharps: 1, flats: 0, degreeName: '1 ♯ (F♯)' },
  { major: 'D', minor: 'Bm', sharps: 2, flats: 0, degreeName: '2 ♯ (F♯, C♯)' },
  { major: 'A', minor: 'F#m', sharps: 3, flats: 0, degreeName: '3 ♯ (F♯, C♯, G♯)' },
  { major: 'E', minor: 'C#m', sharps: 4, flats: 0, degreeName: '4 ♯ (F♯, C♯, G♯, D♯)' },
  { major: 'B', minor: 'G#m', sharps: 5, flats: 0, degreeName: '5 ♯ (F♯, C♯, G♯, D♯, A♯)' },
  { major: 'F#', minor: 'D#m', sharps: 6, flats: 0, degreeName: '6 ♯ / 6 ♭' },
  { major: 'Db', minor: 'Bbm', sharps: 0, flats: 5, degreeName: '5 ♭ (B♭, E♭, A♭, D♭, G♭)' },
  { major: 'Ab', minor: 'Fm', sharps: 0, flats: 4, degreeName: '4 ♭ (B♭, E♭, A♭, D♭)' },
  { major: 'Eb', minor: 'Cm', sharps: 0, flats: 3, degreeName: '3 ♭ (B♭, E♭, A♭)' },
  { major: 'Bb', minor: 'Gm', sharps: 0, flats: 2, degreeName: '2 ♭ (B♭, E♭)' },
  { major: 'F', minor: 'Dm', sharps: 0, flats: 1, degreeName: '1 ♭ (B♭)' },
];

// Presets for Practice Studio and Chord Progressions
export interface ChordProgressionPreset {
  id: string;
  name: string;
  genre: string;
  chords: string[];
  bpm: number;
  timeSignature: string;
  description: string;
}

export const PROGRESSION_PRESETS: ChordProgressionPreset[] = [
  { id: 'pop-classic', name: 'Axis of Awesome (I - V - vi - IV)', genre: 'Pop', chords: ['C', 'G', 'Am', 'F'], bpm: 110, timeSignature: '4/4', description: 'Used in over 100 hit songs from Journey to Taylor Swift.' },
  { id: 'sad-ballad', name: 'Emotive Minor Ballad (vi - IV - I - V)', genre: 'Pop / Ballad', chords: ['Am', 'F', 'C', 'G'], bpm: 85, timeSignature: '4/4', description: 'Touching, melancholic, and deeply memorable progression.' },
  { id: 'jazz-ii-v-i', name: 'Jazz Standard (ii - V - I - VI)', genre: 'Jazz', chords: ['Dm7', 'G7', 'Cmaj7', 'A7'], bpm: 120, timeSignature: '4/4', description: 'The absolute backbone of the Great American Songbook.' },
  { id: 'blues-12-bar', name: 'Texas Blues 12-Bar (I - IV - V)', genre: 'Blues', chords: ['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'], bpm: 100, timeSignature: '4/4', description: 'Authentic 12-bar blues turnaround in key of A.' },
  { id: 'neo-soul-groove', name: 'Neo-Soul Descending (IV - iii - ii - I)', genre: 'R&B / Soul', chords: ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'], bpm: 78, timeSignature: '4/4', description: 'Buttery, smooth Rhodes groove with rich 7th voicings.' },
  { id: 'flamenco-andalusian', name: 'Andalusian Cadence (i - VII - VI - V)', genre: 'Flamenco / Folk', chords: ['Am', 'G', 'F', 'E'], bpm: 95, timeSignature: '4/4', description: 'Traditional Spanish descending cadence full of tension.' },
  { id: 'rock-anthem', name: 'Classic Rock Power (I - bVII - IV)', genre: 'Rock', chords: ['D', 'C', 'G', 'D'], bpm: 128, timeSignature: '4/4', description: 'Southern rock and Lynyrd Skynyrd swagger.' },
  { id: 'lofi-sunset', name: 'Lo-Fi Nostalgia (ii9 - V13 - Imaj9)', genre: 'Lo-Fi Chill', chords: ['Dm9', 'G13', 'Cmaj9', 'Am9'], bpm: 72, timeSignature: '4/4', description: 'Cozy, vinyl-crackled evening beat progression.' },
];

// Presets for Tab Reader
export interface TabSong {
  id: string;
  title: string;
  artist: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  bpm: number;
  tabText: string;
}

export const PRESET_TABS: TabSong[] = [
  {
    id: 'ode-to-joy',
    title: 'Ode to Joy (Beethoven Theme)',
    artist: 'Ludwig van Beethoven',
    difficulty: 'Beginner',
    bpm: 105,
    tabText: `e|--0---0---1---3---|--3---1---0-------|------------------|--0---0-----------|
B|------------------|--------------3---|--1---1---3---3---|----------3---3---|
G|------------------|------------------|------------------|------------------|
D|------------------|------------------|------------------|------------------|
A|------------------|------------------|------------------|------------------|
E|------------------|------------------|------------------|------------------|`
  },
  {
    id: 'house-of-rising-sun',
    title: 'House of the Rising Sun (Arpeggio Intro)',
    artist: 'Traditional / The Animals',
    difficulty: 'Intermediate',
    bpm: 82,
    tabText: `e|------0-------0---|------1-------1---|------0-------0---|------2-------2---|
B|----1---1---1---1-|----1---1---1---1-|----1---1---1---1-|----3---3---3---3-|
G|--2-------2-------|--2-------2-------|--0-------0-------|--2-------2-------|
D|------------------|------------------|------------------|0-----------------|
A|0-----------------|------------------|3-----------------|------------------|
E|------------------|1-----------------|------------------|------------------|`
  },
  {
    id: 'blues-box1-solo',
    title: 'A Minor Pentatonic Box 1 Signature Lick',
    artist: 'Blues Masterclass',
    difficulty: 'Beginner',
    bpm: 96,
    tabText: `e|------------------|----------5-------|------------------|------------------|
B|------------------|------5-------8---|--5---------------|------------------|
G|------------------|--7b9-------------|------7---5-------|--7---5-----------|
D|----------5---7---|------------------|--------------7---|----------7---5---|
A|------7-----------|------------------|------------------|------------------|
E|--5---------------|------------------|------------------|------------------|`
  },
  {
    id: 'spanish-romance',
    title: 'Spanish Romance (Classical Romance)',
    artist: 'Anonymous / Classical',
    difficulty: 'Intermediate',
    bpm: 90,
    tabText: `e|--7---7---7---7---5---3---|--3---2---0---0---3---7---|--12--12--12--12--10--8---|
B|----0---0---0---0---0---0-|----0---0---0---0---0---0-|----0---0---0---0---0---0-|
G|--------------------------|--------------------------|--------------------------|
D|--------------------------|--------------------------|--------------------------|
A|--------------------------|--------------------------|--------------------------|
E|--0-----------------------|--0-----------------------|--0-----------------------|`
  }
];

// ==========================================
// AUDIO SYNTHESIZER UTILITY CLASS (Web Audio)
// ==========================================

class TrueArtAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterGain: GainNode | null = null;

  public init() {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMasterVolume(val: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : val, this.ctx.currentTime, 0.02);
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.8, this.ctx.currentTime, 0.02);
    }
  }

  // Play a single musical note (frequency or midi)
  public playPluck(frequency: number, type: 'guitar' | 'piano' | 'bass' | 'ukulele' | 'clean' = 'guitar', duration: number = 1.2) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const noteGain = this.ctx.createGain();

    if (type === 'bass') {
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(frequency, now);
      osc2.frequency.setValueAtTime(frequency * 0.5, now); // Sub bass

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.7, now + 0.015);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    } else if (type === 'piano') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(frequency, now);
      osc2.frequency.setValueAtTime(frequency * 2, now); // 1st harmonic overtone

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(600, now + duration);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.6, now + 0.008);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.5);
    } else {
      // Guitar / Plucked string
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(frequency, now);
      osc2.frequency.setValueAtTime(frequency * 1.002, now); // subtle chorus detune

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.frequency.exponentialRampToValueAtTime(800, now + duration * 0.4);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.65, now + 0.005);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    }

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.1);
    osc2.stop(now + duration + 0.1);
  }

  // Play Drum Hit
  public playDrum(type: 'kick' | 'snare' | 'hihat', timeOffset: number = 0) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const now = this.ctx.currentTime + timeOffset;

    if (type === 'kick') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(35, now + 0.15);
      gain.gain.setValueAtTime(0.9, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'snare') {
      // Noise burst + triangle snap
      const bufferSize = this.ctx.sampleRate * 0.15;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.setValueAtTime(800, now);
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.5, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.masterGain);
      noise.start(now);

      // Body snap
      const osc = this.ctx.createOscillator();
      const bodyGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.1);
      bodyGain.gain.setValueAtTime(0.4, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(bodyGain);
      bodyGain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'hihat') {
      const bufferSize = this.ctx.sampleRate * 0.05;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(7000, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
    }
  }

  // Play Metronome Click
  public playClick(accent: boolean = false) {
    this.init();
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1600 : 1000, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 800 : 500, now + 0.04);

    gain.gain.setValueAtTime(accent ? 0.7 : 0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

const audioEngine = new TrueArtAudioEngine();

// Frequency helper
export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function noteNameToMidi(note: NoteName, octave: number = 4): number {
  const noteIndex = CHROMATIC_NOTES.indexOf(note);
  return 12 * (octave + 1) + noteIndex;
}

// ==========================================
// MAIN COMPONENT: TrueArtAvatarMusicStudio
// ==========================================

export const TrueArtAvatarMusicStudio: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    'finder' | 'practice_studio' | 'tab_reader' | 'identifier' | 'circle_of_fifths' | 'progressions' | 'caged' | 'tuner' | 'metronome'
  >('finder');

  // Master Global Settings
  const [selectedInstrument, setSelectedInstrument] = useState<InstrumentType>('guitar');
  const [selectedTuningKey, setSelectedTuningKey] = useState<string>('standard');
  const [isLefty, setIsLefty] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // 1. Finder State (Scale & Chord Finder)
  const [finderMode, setFinderMode] = useState<'scales' | 'chords'>('scales');
  const [finderRoot, setFinderRoot] = useState<NoteName>('A');
  const [selectedScaleId, setSelectedScaleId] = useState<string>('minor-pentatonic');
  const [selectedChordId, setSelectedChordId] = useState<string>('minor');
  const [displayMode, setDisplayMode] = useState<'notes' | 'intervals' | 'degrees'>('notes');
  const [fretRange, setFretRange] = useState<{ start: number; end: number }>({ start: 0, end: 15 });
  const [selectedCagedBox, setSelectedCagedBox] = useState<number>(1); // 1 to 5

  // 2. Practice Studio State
  const [practiceChordsInput, setPracticeChordsInput] = useState<string>('Am F C G');
  const [practiceBpm, setPracticeBpm] = useState<number>(95);
  const [isPracticePlaying, setIsPracticePlaying] = useState<boolean>(false);
  const [activeChordIndex, setActiveChordIndex] = useState<number>(0);
  const [activeBeatInBar, setActiveBeatInBar] = useState<number>(0);
  const [speedTrainerActive, setSpeedTrainerActive] = useState<boolean>(false);
  const [speedIncrement, setSpeedIncrement] = useState<number>(2);
  const [targetBpm, setTargetBpm] = useState<number>(130);

  // Mixer Channels: Drums, Bass, Piano, Rhythm, Guide, Click
  const [mixerDrums, setMixerDrums] = useState<{ on: boolean; vol: number; solo: boolean }>({ on: true, vol: 80, solo: false });
  const [mixerBass, setMixerBass] = useState<{ on: boolean; vol: number; solo: boolean }>({ on: true, vol: 85, solo: false });
  const [mixerPiano, setMixerPiano] = useState<{ on: boolean; vol: number; solo: boolean }>({ on: true, vol: 75, solo: false });
  const [mixerRhythm, setMixerRhythm] = useState<{ on: boolean; vol: number; solo: boolean }>({ on: true, vol: 80, solo: false });
  const [mixerGuide, setMixerGuide] = useState<{ on: boolean; vol: number; solo: boolean }>({ on: true, vol: 70, solo: false });
  const [mixerClick, setMixerClick] = useState<{ on: boolean; vol: number; solo: boolean }>({ on: true, vol: 60, solo: false });

  // 3. Tab Reader State
  const [activeTabPreset, setActiveTabPreset] = useState<TabSong>(PRESET_TABS[0]);
  const [customTabText, setCustomTabText] = useState<string>(PRESET_TABS[0].tabText);
  const [isTabPlaying, setIsTabPlaying] = useState<boolean>(false);
  const [tabCursorColumn, setTabCursorColumn] = useState<number>(0);
  const [tabSpeedPercent, setTabSpeedPercent] = useState<number>(100);
  const [tabActiveNotes, setTabActiveNotes] = useState<Array<{ stringIndex: number; fret: number; note: NoteName }>>([]);

  // 4. Reverse Chord / Scale Identifier State
  const [clickedFretboardNotes, setClickedFretboardNotes] = useState<Array<{ stringIndex: number; fret: number; note: NoteName }>>([]);
  const [clickedPianoNotes, setClickedPianoNotes] = useState<NoteName[]>([]);

  // 5. Circle of Fifths State
  const [selectedCircleKeyIndex, setSelectedCircleKeyIndex] = useState<number>(0); // 0 = C

  // 6. Tuner State
  const [isMicTuning, setIsMicTuning] = useState<boolean>(false);
  const [detectedPitch, setDetectedPitch] = useState<{ freq: number; note: string; cents: number; inTune: boolean }>({
    freq: 440,
    note: 'A',
    cents: 0,
    inTune: true
  });
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const micAnimFrameRef = useRef<number | null>(null);

  // 7. Metronome State
  const [isMetronomeActive, setIsMetronomeActive] = useState<boolean>(false);
  const [metronomeBpm, setMetronomeBpm] = useState<number>(120);
  const [metronomeBeatsPerBar, setMetronomeBeatsPerBar] = useState<number>(4);
  const [metronomeCurrentBeat, setMetronomeCurrentBeat] = useState<number>(0);
  const tapTimesRef = useRef<number[]>([]);

  // Update volume in engine
  useEffect(() => {
    audioEngine.setMasterVolume(masterVolume);
    audioEngine.setMute(isMuted);
  }, [masterVolume, isMuted]);

  // Active scale definition
  const currentScale = useMemo(() => {
    return SCALE_DEFINITIONS.find(s => s.id === selectedScaleId) || SCALE_DEFINITIONS[0];
  }, [selectedScaleId]);

  // Active chord definition
  const currentChord = useMemo(() => {
    return CHORD_DEFINITIONS.find(c => c.id === selectedChordId) || CHORD_DEFINITIONS[0];
  }, [selectedChordId]);

  // Calculate active scale notes
  const activeScaleNotes = useMemo(() => {
    const rootIdx = CHROMATIC_NOTES.indexOf(finderRoot);
    return currentScale.intervals.map(interval => {
      const noteIdx = (rootIdx + interval) % 12;
      return CHROMATIC_NOTES[noteIdx];
    });
  }, [finderRoot, currentScale]);

  // Calculate active chord notes
  const activeChordNotes = useMemo(() => {
    const rootIdx = CHROMATIC_NOTES.indexOf(finderRoot);
    return currentChord.intervals.map(interval => {
      const noteIdx = (rootIdx + interval) % 12;
      return CHROMATIC_NOTES[noteIdx];
    });
  }, [finderRoot, currentChord]);

  // Current instrument tuning
  const currentTuning = useMemo(() => {
    const tuningsForInst = INSTRUMENT_TUNINGS[selectedInstrument] || INSTRUMENT_TUNINGS.guitar;
    return tuningsForInst[selectedTuningKey] || Object.values(tuningsForInst)[0];
  }, [selectedInstrument, selectedTuningKey]);

  // Fretboard Note Calculation Helper
  const getFretNote = useCallback((baseMidi: number, fret: number): { note: NoteName; octave: number; midi: number } => {
    const midi = baseMidi + fret;
    const note = CHROMATIC_NOTES[midi % 12];
    const octave = Math.floor(midi / 12) - 1;
    return { note, octave, midi };
  }, []);

  // Interval Label Calculator
  const getIntervalLabel = useCallback((note: NoteName, root: NoteName): string => {
    const rootIdx = CHROMATIC_NOTES.indexOf(root);
    const noteIdx = CHROMATIC_NOTES.indexOf(note);
    const semitones = (noteIdx - rootIdx + 12) % 12;
    const intervalNames: Record<number, string> = {
      0: 'R',
      1: '♭2',
      2: '2',
      3: '♭3',
      4: '3',
      5: '4',
      6: '♭5',
      7: '5',
      8: '♭6',
      9: '6',
      10: '♭7',
      11: '7'
    };
    return intervalNames[semitones] || 'R';
  }, []);

  // Scale Degree Calculator
  const getDegreeLabel = useCallback((note: NoteName, root: NoteName, intervals: number[]): string => {
    const rootIdx = CHROMATIC_NOTES.indexOf(root);
    const noteIdx = CHROMATIC_NOTES.indexOf(note);
    const semitones = (noteIdx - rootIdx + 12) % 12;
    const degreeIndex = intervals.indexOf(semitones);
    return degreeIndex !== -1 ? `${degreeIndex + 1}` : '•';
  }, []);

  // Play Scale Arpeggio
  const handlePlayScale = () => {
    activeScaleNotes.forEach((note, idx) => {
      setTimeout(() => {
        const midi = noteNameToMidi(note, 4);
        audioEngine.playPluck(midiToFreq(midi), selectedInstrument === 'piano' ? 'piano' : 'guitar', 0.8);
      }, idx * 220);
    });
  };

  // Strum Current Chord
  const handleStrumChord = () => {
    activeChordNotes.forEach((note, idx) => {
      setTimeout(() => {
        const midi = noteNameToMidi(note, 3 + Math.floor(idx / 3));
        audioEngine.playPluck(midiToFreq(midi), selectedInstrument === 'piano' ? 'piano' : 'guitar', 1.5);
      }, idx * 60);
    });
  };

  // Practice Studio Loop Timer
  useEffect(() => {
    if (!isPracticePlaying) return;

    const chordsList = practiceChordsInput
      .split(/[\s,-]+/)
      .map(c => c.trim())
      .filter(Boolean);

    if (chordsList.length === 0) return;

    const intervalMs = (60 / practiceBpm) * 1000;
    const timer = setInterval(() => {
      setActiveBeatInBar(prevBeat => {
        const nextBeat = (prevBeat + 1) % 4;

        if (nextBeat === 0) {
          // New bar, switch chord
          setActiveChordIndex(prevChordIdx => {
            const nextIdx = (prevChordIdx + 1) % chordsList.length;

            // Speed trainer logic: increase BPM every loop cycle
            if (speedTrainerActive && nextIdx === 0) {
              setPracticeBpm(curr => Math.min(targetBpm, curr + speedIncrement));
            }

            return nextIdx;
          });
        }

        // Sound Triggers for Backing Tracks
        const isMutedMaster = isMuted;
        if (!isMutedMaster) {
          // Metronome Click
          if (mixerClick.on && (!mixerClick.solo || mixerClick.solo)) {
            audioEngine.playClick(nextBeat === 0);
          }

          // Drums
          if (mixerDrums.on) {
            if (nextBeat === 0 || nextBeat === 2) audioEngine.playDrum('kick');
            if (nextBeat === 1 || nextBeat === 3) audioEngine.playDrum('snare');
            audioEngine.playDrum('hihat');
          }

          // Bass Note
          if (mixerBass.on && (nextBeat === 0 || nextBeat === 2)) {
            const currentChordStr = chordsList[activeChordIndex] || 'Am';
            const chordRoot = normalizeNote(currentChordStr.replace(/[^A-Ga-g#b]/g, '') as NoteName);
            const bassMidi = noteNameToMidi(chordRoot, 2);
            audioEngine.playPluck(midiToFreq(bassMidi), 'bass', 0.8);
          }

          // Piano / Rhythm Chords (stabs on beats 2 & 4 or offbeats)
          if ((mixerPiano.on || mixerRhythm.on) && (nextBeat === 1 || nextBeat === 3)) {
            const currentChordStr = chordsList[activeChordIndex] || 'Am';
            const chordRoot = normalizeNote(currentChordStr.replace(/[^A-Ga-g#b]/g, '') as NoteName);
            const chordNotes = [chordRoot, CHROMATIC_NOTES[(CHROMATIC_NOTES.indexOf(chordRoot) + 4) % 12], CHROMATIC_NOTES[(CHROMATIC_NOTES.indexOf(chordRoot) + 7) % 12]];
            chordNotes.forEach((n, i) => {
              const midi = noteNameToMidi(n, 4);
              audioEngine.playPluck(midiToFreq(midi), mixerPiano.on ? 'piano' : 'guitar', 0.9);
            });
          }
        }

        return nextBeat;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [
    isPracticePlaying,
    practiceBpm,
    practiceChordsInput,
    activeChordIndex,
    speedTrainerActive,
    speedIncrement,
    targetBpm,
    isMuted,
    mixerClick,
    mixerDrums,
    mixerBass,
    mixerPiano,
    mixerRhythm
  ]);

  // Tab Player Engine
  useEffect(() => {
    if (!isTabPlaying) return;

    // Parse tab columns
    const lines = customTabText.split('\n').filter(l => l.includes('|'));
    if (lines.length < 6) return;

    const maxCols = Math.max(...lines.map(l => l.length));
    const stepTimeMs = ((60 / activeTabPreset.bpm) * 1000 * 0.25) / (tabSpeedPercent / 100);

    const timer = setInterval(() => {
      setTabCursorColumn(prevCol => {
        const nextCol = (prevCol + 1) % maxCols;

        // Collect notes at this column across all 6 lines
        const notesAtCol: Array<{ stringIndex: number; fret: number; note: NoteName }> = [];
        const guitarTuning = INSTRUMENT_TUNINGS.guitar.standard.strings;

        lines.slice(0, 6).forEach((line, strIdx) => {
          const char = line[nextCol];
          if (char && /[0-9]/.test(char)) {
            const fret = parseInt(char, 10);
            const baseMidi = guitarTuning[strIdx]?.baseMidi || 64;
            const noteObj = getFretNote(baseMidi, fret);
            notesAtCol.push({ stringIndex: strIdx, fret, note: noteObj.note });

            // Sound Pluck
            audioEngine.playPluck(midiToFreq(noteObj.midi), 'guitar', 1.0);
          }
        });

        if (notesAtCol.length > 0) {
          setTabActiveNotes(notesAtCol);
        }

        return nextCol;
      });
    }, stepTimeMs);

    return () => clearInterval(timer);
  }, [isTabPlaying, customTabText, activeTabPreset.bpm, tabSpeedPercent, getFretNote]);

  // Metronome Timer
  useEffect(() => {
    if (!isMetronomeActive) return;

    const intervalMs = (60 / metronomeBpm) * 1000;
    const timer = setInterval(() => {
      setMetronomeCurrentBeat(prev => {
        const next = (prev + 1) % metronomeBeatsPerBar;
        audioEngine.playClick(next === 0);
        return next;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isMetronomeActive, metronomeBpm, metronomeBeatsPerBar]);

  // Tap Tempo Handler
  const handleTapTempo = () => {
    const now = performance.now();
    const taps = tapTimesRef.current;
    taps.push(now);
    if (taps.length > 4) taps.shift();

    if (taps.length >= 2) {
      const diffs = [];
      for (let i = 1; i < taps.length; i++) {
        diffs.push(taps[i] - taps[i - 1]);
      }
      const avgMs = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      const bpm = Math.round(60000 / avgMs);
      if (bpm >= 30 && bpm <= 300) {
        setMetronomeBpm(bpm);
        setPracticeBpm(bpm);
      }
    }
  };

  // Live Microphone Pitch Detection (Autocorrelation)
  const startMicTuning = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      micStreamRef.current = stream;

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      micAnalyserRef.current = analyser;
      setIsMicTuning(true);

      const buffer = new Float32Array(analyser.fftSize);

      const updatePitch = () => {
        if (!analyser) return;
        analyser.getFloatTimeDomainData(buffer);

        // Autocorrelation algorithm
        let sum = 0;
        for (let i = 0; i < buffer.length; i++) {
          sum += buffer[i] * buffer[i];
        }
        const rms = Math.sqrt(sum / buffer.length);

        if (rms > 0.015) {
          // Sufficient signal level
          let r1 = 0,
            r2 = buffer.length - 1,
            th = 0.2;
          for (let i = 0; i < buffer.length / 2; i++) {
            if (Math.abs(buffer[i]) < th) {
              r1 = i;
              break;
            }
          }
          for (let i = 1; i < buffer.length / 2; i++) {
            if (Math.abs(buffer[buffer.length - i]) < th) {
              r2 = buffer.length - i;
              break;
            }
          }

          const bufTrimmed = buffer.slice(r1, r2);
          const c = new Array(bufTrimmed.length).fill(0);
          for (let i = 0; i < bufTrimmed.length; i++) {
            for (let j = 0; j < bufTrimmed.length - i; j++) {
              c[i] = c[i] + bufTrimmed[j] * bufTrimmed[j + i];
            }
          }

          let d = 0;
          while (c[d] > c[d + 1]) d++;
          let maxval = -1,
            maxpos = -1;
          for (let i = d; i < bufTrimmed.length; i++) {
            if (c[i] > maxval) {
              maxval = c[i];
              maxpos = i;
            }
          }

          let T0 = maxpos;
          if (T0 > 0) {
            const freq = audioCtx.sampleRate / T0;
            if (freq >= 50 && freq <= 1200) {
              // Convert freq to note and cents
              const midi = Math.round(12 * (Math.log(freq / 440) / Math.log(2)) + 69);
              const note = CHROMATIC_NOTES[midi % 12];
              const standardFreq = midiToFreq(midi);
              const cents = Math.round(1200 * (Math.log(freq / standardFreq) / Math.log(2)));
              const inTune = Math.abs(cents) <= 4;

              setDetectedPitch({
                freq: Math.round(freq * 10) / 10,
                note,
                cents,
                inTune
              });
            }
          }
        }

        micAnimFrameRef.current = requestAnimationFrame(updatePitch);
      };

      micAnimFrameRef.current = requestAnimationFrame(updatePitch);
    } catch (err) {
      console.error('Failed to access microphone for tuner:', err);
      setIsMicTuning(false);
    }
  };

  const stopMicTuning = () => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }
    if (micAnimFrameRef.current) {
      cancelAnimationFrame(micAnimFrameRef.current);
    }
    setIsMicTuning(false);
  };

  // Reverse Chord Solver Algorithm
  const detectedChordAnalysis = useMemo(() => {
    const activeNotes = Array.from(new Set([...clickedFretboardNotes.map(n => n.note), ...clickedPianoNotes]));

    if (activeNotes.length < 2) return null;

    // Check against CHORD_DEFINITIONS
    const matches: Array<{ name: string; root: NoteName; score: number; formula: string }> = [];

    CHROMATIC_NOTES.forEach(root => {
      const rootIdx = CHROMATIC_NOTES.indexOf(root);
      const noteOffsets = activeNotes.map(n => (CHROMATIC_NOTES.indexOf(n) - rootIdx + 12) % 12);

      CHORD_DEFINITIONS.forEach(def => {
        const required = def.intervals;
        const matchingCount = required.filter(int => noteOffsets.includes(int)).length;
        const extraCount = noteOffsets.filter(int => !required.includes(int)).length;

        if (matchingCount >= required.length - 1 && extraCount <= 1) {
          const score = Math.round((matchingCount / (required.length + extraCount)) * 100);
          matches.push({
            name: `${root}${def.symbol}`,
            root,
            score,
            formula: def.formula
          });
        }
      });
    });

    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 4);
  }, [clickedFretboardNotes, clickedPianoNotes]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050711] text-slate-100 overflow-hidden font-sans select-none">
      {/* ============================================================== */}
      {/* 1. TOP HEADER & STUDIO IDENTITY                              */}
      {/* ============================================================== */}
      <header className="px-6 py-4 bg-[#090c1a] border-b border-white/10 flex flex-wrap items-center justify-between gap-4 shrink-0 shadow-xl">
        <div className="flex items-center gap-4">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-colors"
              title="Return to Dashboard"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-sky-500 text-white shadow-lg shadow-indigo-600/30">
                <Music className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                TrueArtAvatar <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-indigo-300 to-sky-400">Music Studio</span>
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Overchords Pro Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Scales, Chords, Interactive Fretboard, 6-Track Practice Studio, Tab Player & Tuner
            </p>
          </div>
        </div>

        {/* Global Instrument & Audio Controls */}
        <div className="flex items-center gap-3">
          {/* Instrument Selector */}
          <div className="flex items-center bg-black/40 p-1 rounded-xl border border-white/10">
            {(['guitar', 'piano', 'bass', 'ukulele', 'mandolin'] as InstrumentType[]).map(inst => (
              <button
                key={inst}
                onClick={() => {
                  setSelectedInstrument(inst);
                  setSelectedTuningKey(Object.keys(INSTRUMENT_TUNINGS[inst])[0] || 'standard');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                  selectedInstrument === inst
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {inst}
              </button>
            ))}
          </div>

          {/* Left-Handed Toggle (Guitar/Bass/Uke) */}
          {selectedInstrument !== 'piano' && (
            <button
              onClick={() => setIsLefty(!isLefty)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 ${
                isLefty
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
              }`}
              title="Left-Handed Fretboard Orientation"
            >
              Lefty {isLefty ? 'ON' : 'OFF'}
            </button>
          )}

          {/* Master Volume Slider & Mute */}
          <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-1 text-slate-400 hover:text-white transition-colors ${isMuted ? 'text-rose-400' : ''}`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : masterVolume}
              onChange={e => {
                setMasterVolume(parseFloat(e.target.value));
                if (isMuted) setIsMuted(false);
              }}
              className="w-16 accent-indigo-500 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </header>

      {/* ============================================================== */}
      {/* 2. SUB-STUDIO WORKFLOW NAVIGATION TABS                         */}
      {/* ============================================================== */}
      <nav className="px-6 py-2 bg-[#060815] border-b border-white/5 flex items-center gap-2 overflow-x-auto shrink-0 custom-scrollbar">
        {[
          { id: 'finder', label: 'Scale & Chord Finder', icon: Music, badge: 'Visualizer' },
          { id: 'practice_studio', label: 'Practice Studio', icon: Sliders, badge: 'Backing Band' },
          { id: 'tab_reader', label: 'Tab Reader & Player', icon: BookOpen, badge: 'Realtime' },
          { id: 'identifier', label: 'Reverse Identifier', icon: Search, badge: 'Chord/Scale' },
          { id: 'circle_of_fifths', label: 'Circle of Fifths', icon: Disc, badge: 'Interactive' },
          { id: 'progressions', label: 'Chord Progressions', icon: Sparkles, badge: 'Presets' },
          { id: 'caged', label: 'CAGED System', icon: Layers, badge: '5 Forms' },
          { id: 'tuner', label: 'Instrument Tuner', icon: Mic, badge: 'Live Mic' },
          { id: 'metronome', label: 'Pro Metronome', icon: Clock, badge: 'Tap Tempo' },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-gradient-to-r from-violet-600/30 to-indigo-600/30 text-white border-indigo-500/50 shadow-lg shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border-transparent'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`px-1.5 py-0.2 rounded text-[9px] font-mono ${
                    isActive ? 'bg-indigo-500/30 text-indigo-300' : 'bg-white/5 text-slate-500'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ============================================================== */}
      {/* 3. DYNAMIC WORKSPACE VIEW CONTENT                              */}
      {/* ============================================================== */}
      <main className="flex-1 overflow-y-auto bg-[#050711] p-6 space-y-6 custom-scrollbar">

        {/* ------------------------------------------------------------ */}
        {/* TAB 1: SCALE & CHORD FINDER                                  */}
        {/* ------------------------------------------------------------ */}
        {activeTab === 'finder' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Finder Control Bar */}
            <div className="bg-[#0b0e22] p-5 rounded-3xl border border-white/10 shadow-2xl flex flex-wrap items-center justify-between gap-6">
              {/* Category Toggle: Scales vs Chords */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFinderMode('scales')}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                    finderMode === 'scales'
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Music className="w-4 h-4" /> Scales & Modes
                </button>
                <button
                  onClick={() => setFinderMode('chords')}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                    finderMode === 'chords'
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4" /> Chords & Voicings
                </button>
              </div>

              {/* Root Note Picker (All 12 Chromatic Roots) */}
              <div className="flex items-center gap-1.5 bg-black/40 p-1.5 rounded-2xl border border-white/10 overflow-x-auto">
                {CHROMATIC_NOTES.map(note => (
                  <button
                    key={note}
                    onClick={() => setFinderRoot(note)}
                    className={`w-9 h-9 rounded-xl text-xs font-black transition-all ${
                      finderRoot === note
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40 scale-105'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {note}
                  </button>
                ))}
              </div>

              {/* Display Options: Notes / Intervals / Degrees */}
              <div className="flex items-center gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10">
                <span className="text-[10px] font-bold text-slate-500 uppercase px-2">Label:</span>
                {(['notes', 'intervals', 'degrees'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setDisplayMode(mode)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                      displayMode === mode
                        ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Type Picker Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {finderMode === 'scales'
                ? SCALE_DEFINITIONS.map(scale => {
                    const isSelected = selectedScaleId === scale.id;
                    return (
                      <button
                        key={scale.id}
                        onClick={() => setSelectedScaleId(scale.id)}
                        className={`p-3.5 rounded-2xl text-left border transition-all ${
                          isSelected
                            ? 'bg-gradient-to-br from-indigo-900/40 to-violet-900/40 border-indigo-500 text-white shadow-xl shadow-indigo-600/20 ring-1 ring-indigo-500'
                            : 'bg-[#090c1a] border-white/5 text-slate-400 hover:bg-white/5 hover:text-slate-200'
                        }`}
                      >
                        <div className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 font-bold">
                          {scale.category}
                        </div>
                        <div className="text-xs font-bold text-white mt-1 line-clamp-1">{scale.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{scale.formula}</div>
                      </button>
                    );
                  })
                : CHORD_DEFINITIONS.map(chord => {
                    const isSelected = selectedChordId === chord.id;
                    return (
                      <button
                        key={chord.id}
                        onClick={() => setSelectedChordId(chord.id)}
                        className={`p-3.5 rounded-2xl text-left border transition-all ${
                          isSelected
                            ? 'bg-gradient-to-br from-indigo-900/40 to-violet-900/40 border-indigo-500 text-white shadow-xl shadow-indigo-600/20 ring-1 ring-indigo-500'
                            : 'bg-[#090c1a] border-white/5 text-slate-400 hover:bg-white/5 hover:text-slate-200'
                        }`}
                      >
                        <div className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 font-bold">
                          {chord.category}
                        </div>
                        <div className="text-xs font-bold text-white mt-1 line-clamp-1">
                          {finderRoot}
                          {chord.symbol} ({chord.name})
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{chord.formula}</div>
                      </button>
                    );
                  })}
            </div>

            {/* Active Formula & Action Strip */}
            <div className="bg-[#0e122b] p-5 rounded-3xl border border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <span>{finderRoot} {finderMode === 'scales' ? currentScale.name : currentChord.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300">
                    {finderMode === 'scales' ? currentScale.formula : currentChord.formula}
                  </span>
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-slate-400">Notes in {finderMode === 'scales' ? 'Scale' : 'Chord'}:</span>
                  <div className="flex gap-1.5">
                    {(finderMode === 'scales' ? activeScaleNotes : activeChordNotes).map((note, i) => (
                      <span
                        key={i}
                        className={`px-2 py-0.5 rounded-lg text-xs font-bold font-mono ${
                          note === finderRoot
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40'
                            : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Audio Audition Buttons */}
              <div className="flex items-center gap-3">
                {finderMode === 'scales' ? (
                  <button
                    onClick={handlePlayScale}
                    className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs shadow-xl shadow-indigo-600/30 transition-all flex items-center gap-2 group"
                  >
                    <Play className="w-4 h-4 fill-white group-hover:scale-110 transition-transform" />
                    Audition Scale Run
                  </button>
                ) : (
                  <button
                    onClick={handleStrumChord}
                    className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs shadow-xl shadow-indigo-600/30 transition-all flex items-center gap-2 group"
                  >
                    <Play className="w-4 h-4 fill-white group-hover:scale-110 transition-transform" />
                    Strum Chord
                  </button>
                )}

                <button
                  onClick={() => {
                    setPracticeChordsInput(
                      finderMode === 'chords' ? `${finderRoot}${currentChord.symbol}` : `${finderRoot}m F C G`
                    );
                    setActiveTab('practice_studio');
                  }}
                  className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors flex items-center gap-2"
                >
                  <Sliders className="w-4 h-4 text-indigo-400" /> Practise in Studio
                </button>
              </div>
            </div>

            {/* Fretboard or Piano Visualizer */}
            {selectedInstrument === 'piano' ? (
              /* Piano Visualizer (3 Octaves C3 to B5) */
              <div className="bg-[#0b0e22] p-6 rounded-3xl border border-white/10 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Interactive Piano Keyboard (3 Octaves)
                  </span>
                  <span className="text-[10px] text-slate-500">Click any key to play tone</span>
                </div>
                <div className="relative flex justify-center overflow-x-auto pb-4 pt-2">
                  <div className="flex relative">
                    {[3, 4, 5].map(octave => (
                      <div key={octave} className="flex relative">
                        {['C', 'D', 'E', 'F', 'G', 'A', 'B'].map(whiteKeyNote => {
                          const fullNote = normalizeNote(whiteKeyNote);
                          const isTarget = (finderMode === 'scales' ? activeScaleNotes : activeChordNotes).includes(fullNote);
                          const isRoot = fullNote === finderRoot;
                          const midi = noteNameToMidi(fullNote, octave);

                          return (
                            <button
                              key={`${whiteKeyNote}-${octave}`}
                              onClick={() => audioEngine.playPluck(midiToFreq(midi), 'piano', 1.2)}
                              className={`w-10 sm:w-12 h-44 rounded-b-xl border border-slate-700 relative flex flex-col justify-end items-center pb-3 transition-colors ${
                                isTarget
                                  ? isRoot
                                    ? 'bg-gradient-to-t from-indigo-500 to-indigo-400 text-white shadow-lg'
                                    : 'bg-gradient-to-t from-sky-400 to-sky-300 text-slate-900 font-bold'
                                  : 'bg-white text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              <span className="text-xs font-black">{whiteKeyNote}</span>
                              <span className="text-[9px] opacity-75">{octave}</span>
                            </button>
                          );
                        })}

                        {/* Black Keys */}
                        <div className="absolute top-0 left-0 right-0 pointer-events-none flex">
                          {[
                            { note: 'C#', offsetPercent: '10%' },
                            { note: 'Eb', offsetPercent: '24.5%' },
                            { note: 'F#', offsetPercent: '53%' },
                            { note: 'Ab', offsetPercent: '67.5%' },
                            { note: 'Bb', offsetPercent: '82%' },
                          ].map(blackKey => {
                            const fullNote = normalizeNote(blackKey.note);
                            const isTarget = (finderMode === 'scales' ? activeScaleNotes : activeChordNotes).includes(fullNote);
                            const isRoot = fullNote === finderRoot;
                            const midi = noteNameToMidi(fullNote, octave);

                            return (
                              <button
                                key={`${blackKey.note}-${octave}`}
                                onClick={e => {
                                  e.stopPropagation();
                                  audioEngine.playPluck(midiToFreq(midi), 'piano', 1.2);
                                }}
                                style={{ left: blackKey.offsetPercent }}
                                className={`absolute top-0 w-6 sm:w-7 h-28 rounded-b-lg border border-black pointer-events-auto flex flex-col justify-end items-center pb-2 z-10 transition-colors ${
                                  isTarget
                                    ? isRoot
                                      ? 'bg-indigo-600 text-white shadow-md'
                                      : 'bg-sky-400 text-slate-900 font-bold'
                                    : 'bg-[#18181b] text-slate-300 hover:bg-slate-800'
                                }`}
                              >
                                <span className="text-[10px] font-bold">{blackKey.note}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Fretboard Visualizer (Guitar, Bass, Ukulele, Mandolin) */
              <div className="bg-[#0b0e22] p-6 rounded-3xl border border-white/10 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {currentTuning.name}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Frets {fretRange.start} – {fretRange.end}
                    </span>
                  </div>

                  {/* Fret Range Quick Presets */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Positions:</span>
                    {[
                      { label: 'All (0-15)', start: 0, end: 15 },
                      { label: 'Open (0-3)', start: 0, end: 3 },
                      { label: 'Frets 3-7', start: 3, end: 7 },
                      { label: 'Frets 7-12', start: 7, end: 12 },
                      { label: 'Frets 12-15', start: 12, end: 15 },
                    ].map(p => (
                      <button
                        key={p.label}
                        onClick={() => setFretRange({ start: p.start, end: p.end })}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                          fretRange.start === p.start && fretRange.end === p.end
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive SVG Fretboard */}
                <div className="overflow-x-auto pb-4">
                  <div className="min-w-[850px] relative bg-[#1f1b18] p-4 rounded-2xl border-4 border-[#3a332d] shadow-2xl">
                    {/* Fretboard Nut */}
                    <div className="absolute left-[54px] top-4 bottom-4 w-3 bg-[#e2d7c5] rounded shadow-md z-10" />

                    {/* Strings and Frets Grid */}
                    <div className="space-y-4">
                      {currentTuning.strings.map((str, strIdx) => {
                        const stringGaugeHeight = Math.max(1.5, (currentTuning.strings.length - strIdx) * 0.9);

                        return (
                          <div key={strIdx} className="flex items-center relative h-8">
                            {/* String Tuning Head Label */}
                            <button
                              onClick={() => audioEngine.playPluck(midiToFreq(str.baseMidi), selectedInstrument as any, 1.2)}
                              className="w-12 h-7 rounded-lg bg-black/60 border border-white/20 text-white font-mono text-xs font-black flex items-center justify-center hover:bg-indigo-600 transition-colors z-20"
                            >
                              {str.note}
                              <span className="text-[9px] opacity-60 ml-0.5">{str.octave}</span>
                            </button>

                            {/* Metal String Line */}
                            <div
                              style={{ height: `${stringGaugeHeight}px` }}
                              className="absolute left-12 right-0 bg-gradient-to-r from-slate-400 via-slate-200 to-slate-400 shadow-sm pointer-events-none"
                            />

                            {/* Frets for this string */}
                            <div className="flex-1 flex ml-4">
                              {Array.from({ length: fretRange.end - fretRange.start + 1 }).map((_, fIdx) => {
                                const fret = fretRange.start + fIdx;
                                const noteData = getFretNote(str.baseMidi, fret);
                                const isTarget = (finderMode === 'scales' ? activeScaleNotes : activeChordNotes).includes(noteData.note);
                                const isRoot = noteData.note === finderRoot;

                                let labelText = noteData.note;
                                if (displayMode === 'intervals') {
                                  labelText = getIntervalLabel(noteData.note, finderRoot) as NoteName;
                                } else if (displayMode === 'degrees') {
                                  labelText = getDegreeLabel(noteData.note, finderRoot, currentScale.intervals) as NoteName;
                                }

                                return (
                                  <div
                                    key={fret}
                                    className="flex-1 flex items-center justify-center relative border-r-2 border-slate-600/80 h-8"
                                  >
                                    {/* Fret Inlay Dots (3, 5, 7, 9, 12, 15) on middle string */}
                                    {strIdx === Math.floor(currentTuning.strings.length / 2) &&
                                      [3, 5, 7, 9, 15].includes(fret) && (
                                        <div className="absolute w-2 h-2 rounded-full bg-slate-400/40 pointer-events-none" />
                                      )}
                                    {strIdx === Math.floor(currentTuning.strings.length / 2) && fret === 12 && (
                                      <div className="absolute flex gap-2 pointer-events-none">
                                        <div className="w-2 h-2 rounded-full bg-amber-400/70" />
                                        <div className="w-2 h-2 rounded-full bg-amber-400/70" />
                                      </div>
                                    )}

                                    {/* Note Bubble Indicator */}
                                    {isTarget && (
                                      <button
                                        onClick={() => audioEngine.playPluck(midiToFreq(noteData.midi), selectedInstrument as any, 1.2)}
                                        className={`w-6 h-6 rounded-full font-bold text-[10px] font-mono flex items-center justify-center transition-all shadow-md z-20 ${
                                          isRoot
                                            ? 'bg-gradient-to-tr from-indigo-600 to-violet-500 text-white ring-2 ring-indigo-300 scale-110'
                                            : 'bg-sky-400 text-slate-900 hover:scale-105'
                                        }`}
                                      >
                                        {labelText}
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Fret Numbers Foot Strip */}
                    <div className="flex ml-16 mt-2 pt-1 border-t border-white/10 text-slate-400 text-[10px] font-mono">
                      {Array.from({ length: fretRange.end - fretRange.start + 1 }).map((_, fIdx) => {
                        const fret = fretRange.start + fIdx;
                        return (
                          <div key={fret} className="flex-1 text-center font-bold">
                            {fret === 0 ? 'Open' : fret}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* TAB 2: PRACTICE STUDIO (Backing Band Mixer & Speed Trainer)  */}
        {/* ------------------------------------------------------------ */}
        {activeTab === 'practice_studio' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Top Loop & Progression Bar */}
            <div className="bg-[#0b0e22] p-6 rounded-3xl border border-white/10 shadow-2xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-indigo-400" />
                    Practice Studio • 6-Track Backing Band Engine
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Loop any chord progression, adjust multi-track mix, and master fretboard target notes.
                  </p>
                </div>

                {/* Transport Controls */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsPracticePlaying(!isPracticePlaying)}
                    className={`px-6 py-3.5 rounded-2xl font-black text-xs shadow-xl transition-all flex items-center gap-2.5 ${
                      isPracticePlaying
                        ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                    }`}
                  >
                    {isPracticePlaying ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                    {isPracticePlaying ? 'Stop Practice Loop' : 'Start Backing Band'}
                  </button>

                  <div className="flex items-center gap-1.5 bg-black/40 px-3 py-2 rounded-2xl border border-white/10 font-mono">
                    <span className="text-xs text-slate-400">BPM:</span>
                    <button
                      onClick={() => setPracticeBpm(b => Math.max(40, b - 5))}
                      className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                    >
                      -
                    </button>
                    <span className="text-sm font-black text-indigo-300 w-10 text-center">{practiceBpm}</span>
                    <button
                      onClick={() => setPracticeBpm(b => Math.min(260, b + 5))}
                      className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={handleTapTempo}
                    className="px-4 py-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold font-mono transition-colors"
                  >
                    Tap Tempo
                  </button>
                </div>
              </div>

              {/* Chord Progression Inputs & Genre Quick Presets */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={practiceChordsInput}
                    onChange={e => setPracticeChordsInput(e.target.value)}
                    placeholder="Enter chord progression e.g. Am F C G or Dm7 G7 Cmaj7"
                    className="flex-1 bg-black/50 border border-white/15 rounded-2xl px-4 py-3 text-sm text-indigo-300 font-mono font-bold focus:outline-none focus:border-indigo-500 transition shadow-inner"
                  />
                  <div className="flex gap-2">
                    {PROGRESSION_PRESETS.slice(0, 4).map(preset => (
                      <button
                        key={preset.id}
                        onClick={() => {
                          setPracticeChordsInput(preset.chords.join(' '));
                          setPracticeBpm(preset.bpm);
                        }}
                        className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-bold text-slate-300 border border-white/10 whitespace-nowrap transition-colors"
                      >
                        {preset.name.split('(')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Visual Chord Measure Strips with Playhead */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {practiceChordsInput
                    .split(/[\s,-]+/)
                    .filter(Boolean)
                    .map((chord, idx) => {
                      const isActive = isPracticePlaying && activeChordIndex === idx;

                      return (
                        <div
                          key={idx}
                          className={`p-4 rounded-2xl border text-center transition-all ${
                            isActive
                              ? 'bg-gradient-to-br from-indigo-600/40 to-violet-600/40 border-indigo-500 shadow-xl ring-2 ring-indigo-400 scale-[1.02]'
                              : 'bg-black/30 border-white/5 text-slate-400'
                          }`}
                        >
                          <div className="text-[10px] font-mono text-slate-500">Measure {idx + 1}</div>
                          <div className={`text-2xl font-black mt-1 ${isActive ? 'text-white' : 'text-slate-300'}`}>
                            {chord}
                          </div>
                          {/* 4 Beat LED Dots */}
                          <div className="flex justify-center gap-1.5 mt-2">
                            {[0, 1, 2, 3].map(beat => (
                              <div
                                key={beat}
                                className={`w-2 h-2 rounded-full transition-all ${
                                  isActive && activeBeatInBar === beat
                                    ? 'bg-emerald-400 scale-125 shadow-lg shadow-emerald-400/50'
                                    : 'bg-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* 6-Track Backing Band Mixer Strip */}
            <div className="bg-[#0b0e22] p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
                Backing Band Multi-Track Mixer
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                {[
                  { name: 'Drums', state: mixerDrums, setter: setMixerDrums, icon: '🥁' },
                  { name: 'Bass', state: mixerBass, setter: setMixerBass, icon: '🎸' },
                  { name: 'Piano', state: mixerPiano, setter: setMixerPiano, icon: '🎹' },
                  { name: 'Rhythm Chords', state: mixerRhythm, setter: setMixerRhythm, icon: '🎼' },
                  { name: 'Guide Lead', state: mixerGuide, setter: setMixerGuide, icon: '✨' },
                  { name: 'Metronome', state: mixerClick, setter: setMixerClick, icon: '⏱️' },
                ].map(track => (
                  <div key={track.name} className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white flex items-center gap-1.5">
                        <span>{track.icon}</span> {track.name}
                      </span>
                      <input
                        type="checkbox"
                        checked={track.state.on}
                        onChange={e => track.setter({ ...track.state, on: e.target.checked })}
                        className="accent-indigo-500 w-4 h-4 cursor-pointer"
                      />
                    </div>

                    {/* Volume Slider */}
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={track.state.vol}
                      onChange={e => track.setter({ ...track.state, vol: parseInt(e.target.value, 10) })}
                      className="w-full accent-indigo-500 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                    />

                    {/* Solo and Mute Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => track.setter({ ...track.state, solo: !track.state.solo })}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold font-mono transition-colors ${
                          track.state.solo ? 'bg-amber-500 text-black' : 'bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        S
                      </button>
                      <button
                        onClick={() => track.setter({ ...track.state, on: !track.state.on })}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold font-mono transition-colors ${
                          !track.state.on ? 'bg-rose-600 text-white' : 'bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        M
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Speed Trainer & Auto Acceleration Widget */}
            <div className="bg-gradient-to-r from-violet-950/40 via-indigo-950/40 to-black/40 p-5 rounded-3xl border border-indigo-500/30 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/40">
                  <Gauge className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Speed Trainer & Drift Eliminator</div>
                  <div className="text-xs text-slate-400">
                    Gradually accelerates tempo (+{speedIncrement} BPM every loop cycle) up to target {targetBpm} BPM.
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSpeedTrainerActive(!speedTrainerActive)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    speedTrainerActive ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  Speed Trainer {speedTrainerActive ? 'ACTIVE' : 'OFF'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* TAB 3: TAB READER & SYNCHRONIZED PLAYER                      */}
        {/* ------------------------------------------------------------ */}
        {activeTab === 'tab_reader' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="bg-[#0b0e22] p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-indigo-400" />
                    Interactive Tab Reader & Player
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Paste any ASCII guitar tab or pick a song. Watch every note light up on the neck in real-time.
                  </p>
                </div>

                {/* Tab Player Transport */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      if (isTabPlaying) {
                        setIsTabPlaying(false);
                      } else {
                        setTabCursorColumn(0);
                        setIsTabPlaying(true);
                      }
                    }}
                    className={`px-5 py-3 rounded-2xl font-black text-xs shadow-xl transition-all flex items-center gap-2 ${
                      isTabPlaying
                        ? 'bg-rose-600 hover:bg-rose-500 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                    }`}
                  >
                    {isTabPlaying ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                    {isTabPlaying ? 'Pause Tab' : 'Play Tab'}
                  </button>

                  <button
                    onClick={() => {
                      setIsTabPlaying(false);
                      setTabCursorColumn(0);
                    }}
                    className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10"
                    title="Rewind to start"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  {/* Playback Speed */}
                  <div className="flex items-center gap-1 bg-black/40 p-1.5 rounded-xl border border-white/10 text-xs font-mono font-bold">
                    {[50, 75, 100, 125].map(speed => (
                      <button
                        key={speed}
                        onClick={() => setTabSpeedPercent(speed)}
                        className={`px-2 py-1 rounded-lg transition-colors ${
                          tabSpeedPercent === speed ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {speed}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tab Preset Buttons */}
              <div className="flex flex-wrap gap-2 pt-2">
                {PRESET_TABS.map(song => (
                  <button
                    key={song.id}
                    onClick={() => {
                      setActiveTabPreset(song);
                      setCustomTabText(song.tabText);
                      setIsTabPlaying(false);
                      setTabCursorColumn(0);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      activeTabPreset.id === song.id
                        ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-md'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {song.title}
                  </button>
                ))}
              </div>

              {/* ASCII Tab Editor / Real-time Sheet View */}
              <div className="relative bg-black/60 p-4 rounded-2xl border border-white/10 font-mono text-xs overflow-x-auto">
                <textarea
                  value={customTabText}
                  onChange={e => setCustomTabText(e.target.value)}
                  rows={8}
                  className="w-full bg-transparent text-emerald-400 font-mono text-xs leading-relaxed focus:outline-none resize-y"
                  placeholder="Paste ASCII guitar tab here..."
                />
              </div>

              {/* Active Tab Notes Display */}
              <div className="p-3 bg-indigo-950/20 rounded-2xl border border-indigo-500/20 flex items-center justify-between text-xs">
                <span className="text-slate-400">Current Notes Playing:</span>
                <div className="flex gap-2">
                  {tabActiveNotes.map((n, i) => (
                    <span key={i} className="px-2.5 py-0.5 rounded-md bg-indigo-600 text-white font-mono font-bold">
                      Str {n.stringIndex + 1}: Fret {n.fret} ({n.note})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* TAB 4: REVERSE CHORD & SCALE IDENTIFIER                      */}
        {/* ------------------------------------------------------------ */}
        {activeTab === 'identifier' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="bg-[#0b0e22] p-6 rounded-3xl border border-white/10 shadow-2xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <Search className="w-5 h-5 text-indigo-400" />
                    Reverse Chord & Scale Identifier
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Click any frets on the neck or piano keys to instantly discover what chord or scale you are playing.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setClickedFretboardNotes([]);
                    setClickedPianoNotes([]);
                  }}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold transition-colors"
                >
                  Clear Notes
                </button>
              </div>

              {/* Detected Results Panel */}
              <div className="p-5 bg-gradient-to-br from-indigo-950/30 to-black/60 rounded-2xl border border-indigo-500/30 space-y-3">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Analyzed Harmonies ({clickedFretboardNotes.length + clickedPianoNotes.length} notes clicked):
                </div>

                {detectedChordAnalysis && detectedChordAnalysis.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {detectedChordAnalysis.map((res, i) => (
                      <div key={i} className="bg-black/50 p-4 rounded-xl border border-white/10 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-black text-white">{res.name}</span>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                            {res.score}% Match
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-mono">Root: {res.root}</div>
                        <div className="text-[10px] text-slate-500 font-mono">Formula: {res.formula}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 italic py-3">
                    Click 2 or more notes on the fretboard below to detect chords and matching scales...
                  </div>
                )}
              </div>

              {/* Clickable Fretboard for Input */}
              <div className="p-4 bg-black/40 rounded-2xl border border-white/10 overflow-x-auto">
                <div className="min-w-[800px] space-y-3">
                  {INSTRUMENT_TUNINGS.guitar.standard.strings.map((str, strIdx) => (
                    <div key={strIdx} className="flex items-center h-7 relative">
                      <div className="w-10 text-xs font-mono font-bold text-slate-400">Str {strIdx + 1}</div>
                      <div className="flex-1 flex gap-1">
                        {Array.from({ length: 13 }).map((_, fret) => {
                          const noteObj = getFretNote(str.baseMidi, fret);
                          const isClicked = clickedFretboardNotes.some(
                            n => n.stringIndex === strIdx && n.fret === fret
                          );

                          return (
                            <button
                              key={fret}
                              onClick={() => {
                                if (isClicked) {
                                  setClickedFretboardNotes(prev =>
                                    prev.filter(n => !(n.stringIndex === strIdx && n.fret === fret))
                                  );
                                } else {
                                  setClickedFretboardNotes(prev => [
                                    ...prev,
                                    { stringIndex: strIdx, fret, note: noteObj.note }
                                  ]);
                                  audioEngine.playPluck(midiToFreq(noteObj.midi), 'guitar', 1.0);
                                }
                              }}
                              className={`flex-1 h-7 rounded text-[10px] font-mono font-bold flex items-center justify-center transition-all ${
                                isClicked
                                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-300'
                                  : 'bg-white/5 text-slate-400 hover:bg-white/15'
                              }`}
                            >
                              {fret === 0 ? '0' : fret}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* TAB 5: CIRCLE OF FIFTHS INTERACTIVE WHEEL                    */}
        {/* ------------------------------------------------------------ */}
        {activeTab === 'circle_of_fifths' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="bg-[#0b0e22] p-6 rounded-3xl border border-white/10 shadow-2xl flex flex-col md:flex-row items-center gap-8">
              {/* Interactive SVG Circle of Fifths */}
              <div className="w-full md:w-1/2 flex justify-center">
                <svg viewBox="0 0 400 400" className="w-full max-w-[360px] aspect-square">
                  <circle cx="200" cy="200" r="190" fill="#090c1a" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />

                  {/* 12 Sectors */}
                  {CIRCLE_OF_FIFTHS_KEYS.map((keyObj, i) => {
                    const angle = (i * 30 - 90) * (Math.PI / 180);
                    const isSelected = selectedCircleKeyIndex === i;
                    const rOuter = 145;
                    const rInner = 85;

                    const xOuter = 200 + rOuter * Math.cos(angle);
                    const yOuter = 200 + rOuter * Math.sin(angle);
                    const xInner = 200 + rInner * Math.cos(angle);
                    const yInner = 200 + rInner * Math.sin(angle);

                    return (
                      <g
                        key={keyObj.major}
                        onClick={() => setSelectedCircleKeyIndex(i)}
                        className="cursor-pointer group"
                      >
                        {/* Major Outer Node */}
                        <circle
                          cx={xOuter}
                          cy={yOuter}
                          r="22"
                          className={`transition-all duration-300 ${
                            isSelected
                              ? 'fill-indigo-600 stroke-indigo-300 stroke-2 filter drop-shadow-[0_0_8px_rgba(99,102,241,0.6)]'
                              : 'fill-slate-800 stroke-slate-700 hover:fill-slate-700'
                          }`}
                        />
                        <text
                          x={xOuter}
                          y={yOuter + 4}
                          textAnchor="middle"
                          className="fill-white font-bold text-xs pointer-events-none"
                        >
                          {keyObj.major}
                        </text>

                        {/* Relative Minor Inner Node */}
                        <circle
                          cx={xInner}
                          cy={yInner}
                          r="17"
                          className={`transition-all duration-300 ${
                            isSelected ? 'fill-sky-500 text-black' : 'fill-slate-900 stroke-slate-800 hover:fill-slate-700'
                          }`}
                        />
                        <text
                          x={xInner}
                          y={yInner + 3}
                          textAnchor="middle"
                          className="fill-slate-300 font-bold text-[9px] pointer-events-none"
                        >
                          {keyObj.minor}
                        </text>
                      </g>
                    );
                  })}

                  <circle cx="200" cy="200" r="45" fill="#0f132e" stroke="rgba(255,255,255,0.15)" />
                  <text x="200" y="196" textAnchor="middle" className="fill-indigo-300 font-bold text-[10px] uppercase">
                    Circle of
                  </text>
                  <text x="200" y="212" textAnchor="middle" className="fill-white font-black text-xs">
                    Fifths
                  </text>
                </svg>
              </div>

              {/* Diatonic Chords Breakdown for Selected Key */}
              <div className="w-full md:w-1/2 space-y-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400 font-bold">
                    Key Profile
                  </span>
                  <h3 className="text-2xl font-black text-white mt-1">
                    Key of {CIRCLE_OF_FIFTHS_KEYS[selectedCircleKeyIndex].major} Major /{' '}
                    {CIRCLE_OF_FIFTHS_KEYS[selectedCircleKeyIndex].minor} Minor
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Key Signature: {CIRCLE_OF_FIFTHS_KEYS[selectedCircleKeyIndex].degreeName}
                  </p>
                </div>

                {/* 7 Diatonic Chords Matrix */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-400">7 Diatonic Chords in this Key:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { degree: 'I (Tonic)', chord: `${CIRCLE_OF_FIFTHS_KEYS[selectedCircleKeyIndex].major}` },
                      { degree: 'ii (Supertonic)', chord: 'ii' },
                      { degree: 'iii (Mediant)', chord: 'iii' },
                      { degree: 'IV (Subdominant)', chord: 'IV' },
                      { degree: 'V (Dominant)', chord: 'V' },
                      { degree: 'vi (Relative Minor)', chord: `${CIRCLE_OF_FIFTHS_KEYS[selectedCircleKeyIndex].minor}` },
                    ].map((d, idx) => (
                      <div key={idx} className="bg-black/40 p-3 rounded-xl border border-white/10">
                        <div className="text-[10px] text-indigo-400 font-mono">{d.degree}</div>
                        <div className="text-sm font-bold text-white mt-0.5">{d.chord}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    onClick={() => {
                      setFinderRoot(normalizeNote(CIRCLE_OF_FIFTHS_KEYS[selectedCircleKeyIndex].major));
                      setActiveTab('finder');
                    }}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg"
                  >
                    Load in Scale Finder
                  </button>
                  <button
                    onClick={() => {
                      setPracticeChordsInput(
                        `${CIRCLE_OF_FIFTHS_KEYS[selectedCircleKeyIndex].major} ${CIRCLE_OF_FIFTHS_KEYS[selectedCircleKeyIndex].minor}`
                      );
                      setActiveTab('practice_studio');
                    }}
                    className="flex-1 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition"
                  >
                    Jam in Practice Studio
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* TAB 6: CHORD PROGRESSIONS ENGINE                             */}
        {/* ------------------------------------------------------------ */}
        {activeTab === 'progressions' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="bg-[#0b0e22] p-6 rounded-3xl border border-white/10 shadow-2xl space-y-4">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  Curated Chord Progressions Library
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Famous harmonic frameworks used in rock, jazz, pop, blues, flamenco, and neo-soul.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PROGRESSION_PRESETS.map(prog => (
                  <div
                    key={prog.id}
                    className="bg-black/40 p-5 rounded-2xl border border-white/10 space-y-3 hover:border-indigo-500/40 transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                        {prog.genre}
                      </span>
                      <span className="text-xs font-mono text-slate-500">{prog.bpm} BPM</span>
                    </div>

                    <h4 className="text-base font-black text-white group-hover:text-indigo-300 transition-colors">
                      {prog.name}
                    </h4>

                    {/* Chord Badges */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {prog.chords.map((chord, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 rounded-xl bg-white/10 text-white font-mono font-bold text-xs"
                        >
                          {chord}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">{prog.description}</p>

                    <button
                      onClick={() => {
                        setPracticeChordsInput(prog.chords.join(' '));
                        setPracticeBpm(prog.bpm);
                        setActiveTab('practice_studio');
                        setIsPracticePlaying(true);
                      }}
                      className="w-full py-2.5 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Open in Practice Studio
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* TAB 7: CAGED SYSTEM EXPLORER                                 */}
        {/* ------------------------------------------------------------ */}
        {activeTab === 'caged' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="bg-[#0b0e22] p-6 rounded-3xl border border-white/10 shadow-2xl space-y-5">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-400" />
                  CAGED System Interactive Explorer
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Master the 5 interlocking chord shapes (C - A - G - E - D) that connect chords and pentatonic boxes across the entire fretboard.
                </p>
              </div>

              {/* 5 CAGED Position Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { form: 'C Shape', box: 1, rootStrings: '5th & 2nd', frets: 'Frets 0-3 / 12-15' },
                  { form: 'A Shape', box: 2, rootStrings: '5th & 3rd', frets: 'Frets 2-5' },
                  { form: 'G Shape', box: 3, rootStrings: '6th, 3rd, 1st', frets: 'Frets 4-7' },
                  { form: 'E Shape', box: 4, rootStrings: '6th, 4th, 1st', frets: 'Frets 7-10' },
                  { form: 'D Shape', box: 5, rootStrings: '4th & 2nd', frets: 'Frets 9-13' },
                ].map(caged => (
                  <button
                    key={caged.form}
                    onClick={() => setSelectedCagedBox(caged.box)}
                    className={`p-4 rounded-2xl text-left border transition-all ${
                      selectedCagedBox === caged.box
                        ? 'bg-gradient-to-br from-indigo-600/30 to-violet-600/30 border-indigo-500 text-white shadow-xl'
                        : 'bg-black/40 border-white/10 text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="text-sm font-black text-white">{caged.form}</div>
                    <div className="text-[10px] text-indigo-400 font-mono mt-1">Roots: {caged.rootStrings}</div>
                    <div className="text-[9px] text-slate-500 mt-0.5">{caged.frets}</div>
                  </button>
                ))}
              </div>

              <div className="p-4 bg-indigo-950/20 rounded-2xl border border-indigo-500/20 text-xs text-slate-300 leading-relaxed">
                <strong>Why CAGED matters:</strong> Every chord shape has an identical pentatonic and major scale box wrapped around it. When you memorize the root note anchor on strings 6, 5, or 4, you can instantaneously solo anywhere on the neck without getting lost.
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* TAB 8: INSTRUMENT TUNER (Live Mic & Pitch Reference)        */}
        {/* ------------------------------------------------------------ */}
        {activeTab === 'tuner' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="bg-[#0b0e22] p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6 text-center">
              <div>
                <h3 className="text-2xl font-black text-white flex items-center justify-center gap-2">
                  <Mic className="w-6 h-6 text-indigo-400" />
                  Instrument Chromatic Tuner
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  High-accuracy Web Audio pitch detection needle with real-time cents display and audible reference notes.
                </p>
              </div>

              {/* Tuning Needle Visualizer */}
              <div className="max-w-md mx-auto bg-black/60 p-6 rounded-3xl border border-white/15 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>-50 Cents (Flat)</span>
                  <span className={detectedPitch.inTune ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                    0 Cents (In Tune)
                  </span>
                  <span>+50 Cents (Sharp)</span>
                </div>

                {/* Meter Gauge */}
                <div className="relative h-6 bg-slate-800 rounded-full overflow-hidden border border-white/10 flex items-center">
                  <div className="absolute left-1/2 -ml-0.5 top-0 bottom-0 w-1 bg-emerald-400 z-10" />
                  <div
                    style={{
                      left: `${Math.min(95, Math.max(5, 50 + detectedPitch.cents))}%`
                    }}
                    className={`absolute w-3 h-6 rounded -ml-1.5 transition-all duration-100 ${
                      detectedPitch.inTune ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]' : 'bg-rose-500'
                    }`}
                  />
                </div>

                {/* Detected Note & Frequency */}
                <div className="pt-2">
                  <div
                    className={`text-6xl font-black tracking-tight ${
                      detectedPitch.inTune ? 'text-emerald-400' : 'text-white'
                    }`}
                  >
                    {detectedPitch.note}
                  </div>
                  <div className="text-xs font-mono text-slate-400 mt-1">
                    {detectedPitch.freq} Hz · {detectedPitch.cents > 0 ? `+${detectedPitch.cents}` : detectedPitch.cents} cents
                  </div>
                </div>

                <div className="pt-2">
                  {isMicTuning ? (
                    <button
                      onClick={stopMicTuning}
                      className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold text-xs shadow-lg transition flex items-center justify-center gap-2"
                    >
                      <MicOff className="w-4 h-4" /> Stop Microphone Tuner
                    </button>
                  ) : (
                    <button
                      onClick={startMicTuning}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg transition flex items-center justify-center gap-2"
                    >
                      <Mic className="w-4 h-4" /> Start Live Microphone Tuner
                    </button>
                  )}
                </div>
              </div>

              {/* Reference Audio Pitch Buttons */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Or Hear Reference Pitch Tones:
                </span>
                <div className="flex flex-wrap justify-center gap-2">
                  {currentTuning.strings.map((str, idx) => (
                    <button
                      key={idx}
                      onClick={() => audioEngine.playPluck(midiToFreq(str.baseMidi), 'guitar', 2.0)}
                      className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-indigo-600 text-white font-mono font-bold text-xs border border-white/10 transition-colors"
                    >
                      String {idx + 1}: {str.note} ({midiToFreq(str.baseMidi).toFixed(1)} Hz)
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* TAB 9: PRO METRONOME                                         */}
        {/* ------------------------------------------------------------ */}
        {activeTab === 'metronome' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="bg-[#0b0e22] p-8 rounded-3xl border border-white/10 shadow-2xl space-y-6 text-center max-w-lg mx-auto">
              <div>
                <h3 className="text-2xl font-black text-white flex items-center justify-center gap-2">
                  <Clock className="w-6 h-6 text-indigo-400" />
                  Pro Precision Metronome
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Rock-solid Web Audio timing clock with zero drift and dynamic beat accents.
                </p>
              </div>

              {/* Metronome Beat LED Dots */}
              <div className="flex justify-center gap-3">
                {Array.from({ length: metronomeBeatsPerBar }).map((_, b) => (
                  <div
                    key={b}
                    className={`w-5 h-5 rounded-full transition-all duration-75 ${
                      isMetronomeActive && metronomeCurrentBeat === b
                        ? b === 0
                          ? 'bg-rose-500 scale-125 shadow-lg shadow-rose-500/50'
                          : 'bg-indigo-400 scale-125 shadow-lg shadow-indigo-400/50'
                        : 'bg-slate-800 border border-white/10'
                    }`}
                  />
                ))}
              </div>

              {/* BPM Big Display */}
              <div className="space-y-2">
                <div className="text-6xl font-black text-white font-mono tracking-tight">{metronomeBpm}</div>
                <div className="text-xs uppercase font-bold text-slate-400">Beats Per Minute</div>
              </div>

              {/* BPM Controls */}
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setMetronomeBpm(b => Math.max(20, b - 5))}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-bold"
                >
                  -5
                </button>
                <button
                  onClick={() => setMetronomeBpm(b => Math.max(20, b - 1))}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-bold"
                >
                  -1
                </button>
                <input
                  type="range"
                  min="20"
                  max="280"
                  value={metronomeBpm}
                  onChange={e => setMetronomeBpm(parseInt(e.target.value, 10))}
                  className="w-48 accent-indigo-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
                />
                <button
                  onClick={() => setMetronomeBpm(b => Math.min(300, b + 1))}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-bold"
                >
                  +1
                </button>
                <button
                  onClick={() => setMetronomeBpm(b => Math.min(300, b + 5))}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-bold"
                >
                  +5
                </button>
              </div>

              {/* Time Signatures */}
              <div className="flex justify-center gap-2">
                {[2, 3, 4, 5, 6, 7].map(beats => (
                  <button
                    key={beats}
                    onClick={() => setMetronomeBeatsPerBar(beats)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-colors ${
                      metronomeBeatsPerBar === beats
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {beats}/4
                  </button>
                ))}
              </div>

              {/* Start / Stop & Tap */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setIsMetronomeActive(!isMetronomeActive)}
                  className={`flex-1 py-4 rounded-2xl font-black text-xs shadow-xl transition-all flex items-center justify-center gap-2 ${
                    isMetronomeActive
                      ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                  }`}
                >
                  {isMetronomeActive ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                  {isMetronomeActive ? 'Stop Metronome' : 'Start Metronome'}
                </button>

                <button
                  onClick={handleTapTempo}
                  className="px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
                >
                  Tap Tempo
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default TrueArtAvatarMusicStudio;
