import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  Calculator,
  Globe,
  MessageSquare,
  Phone,
  X,
  ChevronRight
} from 'lucide-react';
import { IPhoneAppId, IPhoneContact } from './types';

interface SpotlightSearchProps {
  onClose: () => void;
  onLaunchApp: (appId: IPhoneAppId) => void;
  contacts: IPhoneContact[];
}

export const SpotlightSearch: React.FC<SpotlightSearchProps> = ({
  onClose,
  onLaunchApp,
  contacts
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const allApps: Array<{ id: IPhoneAppId; name: string; category: string }> = [
    { id: 'phone', name: 'Phone', category: 'Communication' },
    { id: 'messages', name: 'Messages', category: 'Communication' },
    { id: 'camera', name: 'Camera', category: 'Creativity' },
    { id: 'photos', name: 'Photos', category: 'Creativity' },
    { id: 'safari', name: 'TrueArt Browser', category: 'Utilities' },
    { id: 'music', name: 'Music', category: 'Entertainment' },
    { id: 'notes', name: 'Notes', category: 'Productivity' },
    { id: 'reminders', name: 'Reminders', category: 'Productivity' },
    { id: 'clock', name: 'Clock', category: 'Utilities' },
    { id: 'calculator', name: 'Calculator', category: 'Utilities' },
    { id: 'weather', name: 'Weather', category: 'Information' },
    { id: 'maps', name: 'Maps', category: 'Navigation' },
    { id: 'stocks', name: 'Stocks', category: 'Finance' },
    { id: 'health', name: 'Health', category: 'Fitness' },
    { id: 'voicememos', name: 'Voice Memos', category: 'Utilities' },
    { id: 'wallet', name: 'Wallet', category: 'Finance' },
    { id: 'files', name: 'Files', category: 'Productivity' },
    { id: 'podcasts', name: 'Podcasts', category: 'Entertainment' },
    { id: 'translate', name: 'Translate', category: 'Utilities' },
    { id: 'compass', name: 'Compass', category: 'Navigation' },
    { id: 'measure', name: 'Measure', category: 'Utilities' },
    { id: 'appstore', name: 'App Store', category: 'Utilities' },
    { id: 'findmy', name: 'Find My', category: 'Utilities' },
    { id: 'shortcuts', name: 'Shortcuts', category: 'Productivity' },
    { id: 'contacts', name: 'Contacts', category: 'Communication' },
    { id: 'tips', name: 'Tips', category: 'Information' },
    { id: 'settings', name: 'Settings', category: 'System' }
  ];

  const filteredApps = searchQuery
    ? allApps.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : allApps.slice(0, 6);

  const filteredContacts = searchQuery
    ? contacts.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-3xl p-5 z-50 flex flex-col justify-between overflow-y-auto custom-scrollbar select-none animate-in fade-in zoom-in-95 duration-200">
      <div className="space-y-4">
        {/* Search Input Bar */}
        <div className="flex items-center gap-2 bg-slate-900/90 border border-white/20 rounded-2xl px-4 py-2.5 shadow-2xl">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search apps, contacts, web, or math..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            autoFocus
            className="flex-1 bg-transparent text-sm text-white focus:outline-none placeholder-slate-500"
          />
          {searchQuery ? (
            <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={onClose} className="text-xs font-bold text-blue-400 hover:text-blue-300">
              Cancel
            </button>
          )}
        </div>

        {/* Siri Smart Suggestions */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 px-1">
            <span className="flex items-center gap-1 text-purple-400">
              <Sparkles className="w-3.5 h-3.5" /> TrueArt Assist Suggestions
            </span>
            <span>TrueArtOS 18</span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {allApps.slice(0, 4).map(app => (
              <button
                key={app.id}
                onClick={() => {
                  onLaunchApp(app.id);
                  onClose();
                }}
                className="p-2.5 rounded-2xl bg-slate-900/70 border border-white/10 flex flex-col items-center gap-1.5 hover:bg-slate-800 transition"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-xs text-white">
                  {app.name[0]}
                </div>
                <span className="text-[10px] font-bold text-slate-200 truncate w-full text-center">{app.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search Results: Apps */}
        {filteredApps.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-black text-slate-500 uppercase px-1">Applications</div>
            <div className="bg-slate-900/60 rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden">
              {filteredApps.map(app => (
                <div
                  key={app.id}
                  onClick={() => {
                    onLaunchApp(app.id);
                    onClose();
                  }}
                  className="p-2.5 flex items-center justify-between cursor-pointer hover:bg-white/5 px-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-[10px] text-white">
                      {app.name[0]}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{app.name}</div>
                      <div className="text-[9px] text-slate-400">{app.category}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search Results: Contacts */}
        {filteredContacts.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-black text-slate-500 uppercase px-1">Contacts</div>
            <div className="bg-slate-900/60 rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden">
              {filteredContacts.map(contact => (
                <div
                  key={contact.id}
                  onClick={() => {
                    onLaunchApp('contacts');
                    onClose();
                  }}
                  className="p-2.5 flex items-center justify-between cursor-pointer hover:bg-white/5 px-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${contact.avatarColor} flex items-center justify-center font-bold text-[10px] text-white`}>
                      {contact.name[0]}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{contact.name}</div>
                      <div className="text-[9px] text-slate-400">{contact.phone}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="text-center pt-2">
        <button
          onClick={onClose}
          className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-bold transition"
        >
          Close Spotlight
        </button>
      </div>
    </div>
  );
};
