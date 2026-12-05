import React, { useState } from 'react';
import {
  User,
  Phone,
  MessageSquare,
  Video,
  Mail,
  Share2,
  Sparkles,
  ChevronLeft,
  Search,
  Radio
} from 'lucide-react';
import { IPhoneContact } from '../types';

interface ContactsAppProps {
  contacts: IPhoneContact[];
  onStartCall: (name: string, phone: string) => void;
  onOpenMessagesWith: (name: string) => void;
}

export const ContactsApp: React.FC<ContactsAppProps> = ({
  contacts,
  onStartCall,
  onOpenMessagesWith
}) => {
  const [selectedContact, setSelectedContact] = useState<IPhoneContact | null>(null);
  const [nameDropActive, setNameDropActive] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleTriggerNameDrop = () => {
    setNameDropActive(true);
    setTimeout(() => setNameDropActive(false), 2600);
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-y-auto custom-scrollbar justify-between select-none">
      {selectedContact ? (
        // CONTACT POSTER & DETAIL VIEW
        <div className="flex-1 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSelectedContact(null)}
              className="flex items-center gap-1 text-blue-400 text-xs font-bold"
            >
              <ChevronLeft className="w-4 h-4" /> Contacts
            </button>
            <button
              onClick={handleTriggerNameDrop}
              className="px-2.5 py-1 rounded-full bg-white/10 text-white text-[10px] font-bold flex items-center gap-1 hover:bg-white/20"
            >
              <Radio className="w-3 h-3 text-emerald-400" /> NameDrop NFC
            </button>
          </div>

          {/* Contact Poster Card with TrueArtOS 18 Full-Bleed Typography */}
          <div className={`p-6 rounded-3xl bg-gradient-to-b ${selectedContact.posterBg} border border-white/20 text-center space-y-3 shadow-2xl relative overflow-hidden`}>
            {nameDropActive && (
              <div className="absolute inset-0 bg-blue-600/40 backdrop-blur-md flex items-center justify-center text-xs font-bold text-white animate-pulse">
                Hold phones together to share Contact Poster...
              </div>
            )}
            <div className={`w-20 h-20 mx-auto rounded-full bg-gradient-to-tr ${selectedContact.avatarColor} flex items-center justify-center text-2xl font-black shadow-xl border-2 border-white/30`}>
              {selectedContact.name[0]}
            </div>
            <div>
              <h2 className="text-xl font-black text-white">{selectedContact.name}</h2>
              <p className="text-xs text-slate-300">{selectedContact.role}</p>
            </div>

            {/* Quick Contact Action Buttons */}
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => onOpenMessagesWith(selectedContact.name)}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-blue-400 transition"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
              <button
                onClick={() => onStartCall(selectedContact.name, selectedContact.phone)}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-emerald-400 transition"
              >
                <Phone className="w-4 h-4" />
              </button>
              <button
                onClick={() => onStartCall(selectedContact.name, selectedContact.phone)}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-sky-400 transition"
              >
                <Video className="w-4 h-4" />
              </button>
              <button className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-amber-400 transition">
                <Mail className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Details Card */}
          <div className="p-4 bg-[#1c1c1e] rounded-2xl border border-white/10 space-y-3 text-xs">
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Phone</div>
              <div className="font-mono text-white text-sm mt-0.5">{selectedContact.phone}</div>
            </div>
            <div className="pt-2 border-t border-white/10">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Email</div>
              <div className="text-blue-400 text-sm mt-0.5">{selectedContact.email}</div>
            </div>
          </div>
        </div>
      ) : (
        // CONTACTS INDEX LIST
        <div className="flex-1 flex flex-col space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-white/10">
            <h2 className="text-xl font-black text-white">Contacts</h2>
            <button
              onClick={handleTriggerNameDrop}
              className="px-2.5 py-1 rounded-full bg-white/10 text-white text-[10px] font-bold flex items-center gap-1"
            >
              <Radio className="w-3 h-3 text-emerald-400" /> NameDrop
            </button>
          </div>

          <div className="flex items-center gap-2 bg-[#1c1c1e] border border-white/10 rounded-xl px-3 py-1.5 text-xs">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-transparent flex-1 text-white focus:outline-none"
            />
          </div>

          <div className="divide-y divide-white/10 overflow-y-auto custom-scrollbar">
            {contacts
              .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map(contact => (
                <div
                  key={contact.id}
                  onClick={() => setSelectedContact(contact)}
                  className="py-3 flex items-center gap-3 cursor-pointer hover:bg-white/5 px-2 rounded-2xl"
                >
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-tr ${contact.avatarColor} flex items-center justify-center font-bold text-xs`}>
                    {contact.name[0]}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">{contact.name}</div>
                    <div className="text-[10px] text-slate-400">{contact.role}</div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
