import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Share2,
  Folder,
  CheckSquare,
  Sparkles,
  Calculator,
  Edit3,
  Search
} from 'lucide-react';
import { IPhoneNote } from '../types';

interface NotesAppProps {
  notes: IPhoneNote[];
  onUpdateNotes: (notes: IPhoneNote[]) => void;
}

export const NotesApp: React.FC<NotesAppProps> = ({ notes, onUpdateNotes }) => {
  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || 'n-1');
  const [folderFilter, setFolderFilter] = useState<'All' | 'Math Notes' | 'Work' | 'Personal'>('All');
  const [mathExpression, setMathExpression] = useState('r = 8.5\narea = pi * r^2');

  const currentNote = notes.find(n => n.id === activeNoteId) || notes[0];

  const handleCreateNote = (isMath: boolean = false) => {
    const newNote: IPhoneNote = {
      id: `n-${Date.now()}`,
      title: isMath ? 'New Math Note' : 'New Note',
      content: isMath ? 'v = 60\nt = 2.5\ndistance = v * t = 150 km' : 'Start typing note here...',
      date: 'Just now',
      folder: isMath ? 'Math Notes' : 'Personal',
      isMathNote: isMath
    };
    onUpdateNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const handleContentChange = (val: string) => {
    const lines = val.split('\n');
    const title = lines[0] || 'Untitled Note';
    onUpdateNotes(
      notes.map(n => (n.id === activeNoteId ? { ...n, content: val, title } : n))
    );
  };

  const filteredNotes = folderFilter === 'All' ? notes : notes.filter(n => n.folder === folderFilter);

  return (
    <div className="flex-1 flex flex-col bg-[#1c1c1e] text-white p-4 overflow-hidden justify-between">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div>
          <h2 className="text-base font-black text-amber-400">Notes & Math Notes</h2>
          <p className="text-[10px] text-slate-400">iCloud Sync Active</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleCreateNote(true)}
            className="px-2.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1 shadow-md"
          >
            <Calculator className="w-3.5 h-3.5" /> Math
          </button>
          <button
            onClick={() => handleCreateNote(false)}
            className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-1 shadow-md"
          >
            <Plus className="w-3.5 h-3.5" /> Note
          </button>
        </div>
      </div>

      {/* Folder Chips */}
      <div className="flex gap-2 py-2 overflow-x-auto custom-scrollbar">
        {(['All', 'Math Notes', 'Work', 'Personal'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFolderFilter(f)}
            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition ${
              folderFilter === f ? 'bg-amber-500/30 text-amber-300 border border-amber-400/50' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Notes List Bar */}
      <div className="grid grid-cols-1 gap-2 max-h-36 overflow-y-auto custom-scrollbar my-1">
        {filteredNotes.map(note => (
          <button
            key={note.id}
            onClick={() => setActiveNoteId(note.id)}
            className={`text-left p-2.5 rounded-2xl transition border ${
              activeNoteId === note.id
                ? 'bg-amber-500/20 border-amber-400/40'
                : 'bg-white/5 border-white/5 hover:bg-white/10'
            }`}
          >
            <div className="font-bold text-xs text-white truncate flex items-center gap-1.5">
              {note.isMathNote && <Calculator className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
              <span>{note.title}</span>
            </div>
            <div className="text-[10px] text-slate-400 flex justify-between mt-1">
              <span>{note.date}</span>
              <span className="text-amber-300 font-medium">{note.folder}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Note Active Editor */}
      <div className="flex-1 bg-[#2c2c2e] rounded-3xl p-3.5 border border-white/10 flex flex-col space-y-2 mt-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400 pb-1 border-b border-white/10">
          <span className="font-mono">{currentNote?.folder}</span>
          {currentNote?.isMathNote && (
            <span className="text-purple-400 font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Math Solver Live
            </span>
          )}
        </div>
        <textarea
          value={currentNote?.content || ''}
          onChange={e => handleContentChange(e.target.value)}
          className="w-full flex-1 bg-transparent text-xs text-white resize-none focus:outline-none custom-scrollbar leading-relaxed font-sans"
        />
      </div>
    </div>
  );
};
