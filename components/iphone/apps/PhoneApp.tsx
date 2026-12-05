import React, { useState } from 'react';
import {
  Phone,
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  Plus,
  Video,
  Grid,
  Clock,
  User,
  Voicemail,
  Delete,
  Search,
  Star
} from 'lucide-react';
import { IPhoneContact } from '../types';

interface PhoneAppProps {
  contacts: IPhoneContact[];
  onStartCall: (contactName: string, number: string) => void;
  activeCall: { name: string; number: string; duration: number } | null;
  onEndCall: () => void;
}

export const PhoneApp: React.FC<PhoneAppProps> = ({
  contacts,
  onStartCall,
  activeCall,
  onEndCall
}) => {
  const [phoneTab, setPhoneTab] = useState<'favorites' | 'recents' | 'contacts' | 'keypad' | 'voicemail'>('keypad');
  const [dialNumber, setDialNumber] = useState('');
  const [callMuted, setCallMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(false);
  const [searchContact, setSearchContact] = useState('');

  const recentsLog = [
    { name: 'Rohan Kapoor', time: '9:24 AM', type: 'incoming', missed: false },
    { name: 'Aarav Mehta', time: 'Yesterday', type: 'outgoing', missed: false },
    { name: '+1 (408) 555-0199', time: 'Wednesday', type: 'missed', missed: true },
    { name: 'Devika Nair', time: 'Tuesday', type: 'incoming', missed: false }
  ];

  const handleDialPress = (num: string) => {
    if (dialNumber.length < 15) {
      setDialNumber(prev => prev + num);
    }
  };

  // If there's an active call in progress
  if (activeCall) {
    const mins = Math.floor(activeCall.duration / 60);
    const secs = (activeCall.duration % 60).toString().padStart(2, '0');

    return (
      <div className="flex-1 flex flex-col justify-between bg-gradient-to-b from-slate-900 via-stone-900 to-black p-6 text-white select-none">
        <div className="text-center pt-8 space-y-2">
          <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-blue-600 to-indigo-700 flex items-center justify-center text-3xl font-black shadow-2xl border-2 border-white/20">
            {activeCall.name[0]}
          </div>
          <h2 className="text-xl font-black text-white">{activeCall.name}</h2>
          <p className="text-xs text-emerald-400 font-mono font-bold tracking-wider">{mins}:{secs}</p>
        </div>

        {/* 3x2 In-Call Grid Controls */}
        <div className="grid grid-cols-3 gap-5 max-w-xs mx-auto my-auto text-xs font-semibold">
          <button
            onClick={() => setCallMuted(m => !m)}
            className={`w-16 h-16 rounded-full flex flex-col items-center justify-center gap-1 mx-auto transition ${
              callMuted ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {callMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            <span className="text-[9px]">mute</span>
          </button>

          <button
            onClick={() => setPhoneTab('keypad')}
            className="w-16 h-16 rounded-full bg-white/10 text-white hover:bg-white/20 flex flex-col items-center justify-center gap-1 mx-auto"
          >
            <Grid className="w-6 h-6" />
            <span className="text-[9px]">keypad</span>
          </button>

          <button
            onClick={() => setSpeakerOn(s => !s)}
            className={`w-16 h-16 rounded-full flex flex-col items-center justify-center gap-1 mx-auto transition ${
              speakerOn ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Volume2 className="w-6 h-6" />
            <span className="text-[9px]">speaker</span>
          </button>

          <button className="w-16 h-16 rounded-full bg-white/10 text-white hover:bg-white/20 flex flex-col items-center justify-center gap-1 mx-auto">
            <Plus className="w-6 h-6" />
            <span className="text-[9px]">add call</span>
          </button>

          <button className="w-16 h-16 rounded-full bg-white/10 text-white hover:bg-white/20 flex flex-col items-center justify-center gap-1 mx-auto">
            <Video className="w-6 h-6" />
            <span className="text-[9px]">VideoCall</span>
          </button>

          <button className="w-16 h-16 rounded-full bg-white/10 text-white hover:bg-white/20 flex flex-col items-center justify-center gap-1 mx-auto">
            <User className="w-6 h-6" />
            <span className="text-[9px]">contacts</span>
          </button>
        </div>

        {/* End Call Button */}
        <div className="flex justify-center pb-6">
          <button
            onClick={onEndCall}
            className="w-18 h-18 rounded-full bg-rose-600 hover:bg-rose-500 active:scale-95 text-white flex items-center justify-center shadow-xl transition"
          >
            <PhoneOff className="w-8 h-8" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-black text-white justify-between overflow-hidden">
      {/* 1. KEYPAD VIEW */}
      {phoneTab === 'keypad' && (
        <div className="flex-1 flex flex-col justify-between p-5">
          <div className="text-center pt-2 min-h-[50px] flex flex-col items-center justify-center">
            <div className="text-3xl font-light tracking-wider font-mono text-white select-all">
              {dialNumber || ''}
            </div>
            {dialNumber && (
              <button
                onClick={() => onStartCall('Unknown', dialNumber)}
                className="text-[11px] font-bold text-blue-400 mt-1"
              >
                Add Number to Contacts
              </button>
            )}
          </div>

          {/* Dialpad 3x4 Grid */}
          <div className="grid grid-cols-3 gap-3.5 max-w-[280px] mx-auto my-auto">
            {[
              { num: '1', sub: '' },
              { num: '2', sub: 'ABC' },
              { num: '3', sub: 'DEF' },
              { num: '4', sub: 'GHI' },
              { num: '5', sub: 'JKL' },
              { num: '6', sub: 'MNO' },
              { num: '7', sub: 'PQRS' },
              { num: '8', sub: 'TUV' },
              { num: '9', sub: 'WXYZ' },
              { num: '*', sub: '' },
              { num: '0', sub: '+' },
              { num: '#', sub: '' }
            ].map(item => (
              <button
                key={item.num}
                onClick={() => handleDialPress(item.num)}
                className="w-18 h-18 rounded-full bg-[#2c2c2e] hover:bg-[#3a3a3c] active:bg-[#636366] transition flex flex-col items-center justify-center text-white"
              >
                <span className="text-2xl font-light leading-none">{item.num}</span>
                {item.sub && <span className="text-[9px] font-bold tracking-widest text-slate-400 mt-0.5">{item.sub}</span>}
              </button>
            ))}
          </div>

          {/* Action Row: Call Button + Backspace */}
          <div className="flex items-center justify-center relative py-2">
            <button
              onClick={() => onStartCall(dialNumber || 'Rohan Kapoor', dialNumber || '+1 (408) 555-0199')}
              className="w-18 h-18 rounded-full bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-white flex items-center justify-center shadow-lg transition"
            >
              <PhoneCall className="w-8 h-8 fill-white" />
            </button>
            {dialNumber && (
              <button
                onClick={() => setDialNumber(prev => prev.slice(0, -1))}
                className="absolute right-8 p-3 text-slate-400 hover:text-white"
              >
                <Delete className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. RECENTS VIEW */}
      {phoneTab === 'recents' && (
        <div className="flex-1 flex flex-col p-4 overflow-y-auto custom-scrollbar">
          <h2 className="text-lg font-black text-white pb-3 border-b border-white/10">Recents</h2>
          <div className="divide-y divide-white/10">
            {recentsLog.map((log, i) => (
              <div
                key={i}
                onClick={() => onStartCall(log.name, '+1 (408) 555-0199')}
                className="py-3 flex items-center justify-between cursor-pointer hover:bg-white/5 px-2 rounded-xl"
              >
                <div className="space-y-0.5">
                  <div className={`font-bold text-xs ${log.missed ? 'text-rose-500' : 'text-white'}`}>
                    {log.name}
                  </div>
                  <div className="text-[10px] text-slate-400 capitalize">{log.type}</div>
                </div>
                <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                  <span>{log.time}</span>
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. CONTACTS VIEW */}
      {phoneTab === 'contacts' && (
        <div className="flex-1 flex flex-col p-4 overflow-y-auto custom-scrollbar space-y-3">
          <h2 className="text-lg font-black text-white">Contacts</h2>
          <div className="flex items-center gap-2 bg-slate-900 border border-white/15 rounded-xl px-3 py-1.5 text-xs">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchContact}
              onChange={e => setSearchContact(e.target.value)}
              className="bg-transparent flex-1 text-white focus:outline-none"
            />
          </div>

          <div className="divide-y divide-white/10">
            {contacts
              .filter(c => c.name.toLowerCase().includes(searchContact.toLowerCase()))
              .map(contact => (
                <div
                  key={contact.id}
                  onClick={() => onStartCall(contact.name, contact.phone)}
                  className="py-2.5 flex items-center justify-between cursor-pointer hover:bg-white/5 px-2 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${contact.avatarColor} flex items-center justify-center font-bold text-xs`}>
                      {contact.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white">{contact.name}</div>
                      <div className="text-[10px] text-slate-400">{contact.role}</div>
                    </div>
                  </div>
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 4. FAVORITES VIEW */}
      {phoneTab === 'favorites' && (
        <div className="flex-1 flex flex-col p-4 overflow-y-auto custom-scrollbar space-y-3">
          <h2 className="text-lg font-black text-white">Favorites</h2>
          <div className="grid grid-cols-1 gap-2">
            {contacts.filter(c => c.favorite).map(c => (
              <div
                key={c.id}
                onClick={() => onStartCall(c.name, c.phone)}
                className="p-3 bg-slate-900 rounded-2xl border border-white/10 flex items-center justify-between cursor-pointer hover:border-emerald-500/50"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full bg-gradient-to-tr ${c.avatarColor} flex items-center justify-center font-bold text-xs`}>
                    {c.name[0]}
                  </div>
                  <div>
                    <div className="font-bold text-xs text-white">{c.name}</div>
                    <div className="text-[10px] text-slate-400">{c.phone}</div>
                  </div>
                </div>
                <div className="p-2 rounded-full bg-emerald-500/20 text-emerald-400">
                  <Phone className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. VOICEMAIL VIEW */}
      {phoneTab === 'voicemail' && (
        <div className="flex-1 flex flex-col p-5 items-center justify-center text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-slate-900 border border-white/15 flex items-center justify-center text-slate-300">
            <Voicemail className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-sm text-white">No New Voicemails</h3>
          <p className="text-xs text-slate-400 max-w-xs">
            Visual Voicemail is active with on-device TrueArtAvatar Intelligence live transcription.
          </p>
        </div>
      )}

      {/* Bottom Phone App Tab Bar */}
      <div className="bg-[#1c1c1e] border-t border-white/10 px-3 py-2 flex items-center justify-around text-[10px] font-semibold text-slate-400">
        <button
          onClick={() => setPhoneTab('favorites')}
          className={`flex flex-col items-center gap-0.5 ${phoneTab === 'favorites' ? 'text-blue-400 font-bold' : ''}`}
        >
          <Star className="w-4 h-4" />
          <span>Favorites</span>
        </button>
        <button
          onClick={() => setPhoneTab('recents')}
          className={`flex flex-col items-center gap-0.5 ${phoneTab === 'recents' ? 'text-blue-400 font-bold' : ''}`}
        >
          <Clock className="w-4 h-4" />
          <span>Recents</span>
        </button>
        <button
          onClick={() => setPhoneTab('contacts')}
          className={`flex flex-col items-center gap-0.5 ${phoneTab === 'contacts' ? 'text-blue-400 font-bold' : ''}`}
        >
          <User className="w-4 h-4" />
          <span>Contacts</span>
        </button>
        <button
          onClick={() => setPhoneTab('keypad')}
          className={`flex flex-col items-center gap-0.5 ${phoneTab === 'keypad' ? 'text-blue-400 font-bold' : ''}`}
        >
          <Grid className="w-4 h-4" />
          <span>Keypad</span>
        </button>
        <button
          onClick={() => setPhoneTab('voicemail')}
          className={`flex flex-col items-center gap-0.5 ${phoneTab === 'voicemail' ? 'text-blue-400 font-bold' : ''}`}
        >
          <Voicemail className="w-4 h-4" />
          <span>Voicemail</span>
        </button>
      </div>
    </div>
  );
};
