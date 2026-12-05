import React, { useState } from 'react';
import {
  Send,
  Plus,
  Video,
  Phone,
  Smile,
  Mic,
  Image as ImageIcon,
  Heart,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  ChevronLeft
} from 'lucide-react';
import { IPhoneContact } from '../types';

interface MessagesAppProps {
  contacts: IPhoneContact[];
  onStartCall: (name: string, phone: string) => void;
}

export const MessagesApp: React.FC<MessagesAppProps> = ({ contacts, onStartCall }) => {
  const [selectedContact, setSelectedContact] = useState<string>('Rohan Kapoor');
  const [inThread, setInThread] = useState<boolean>(true);
  const [messageInput, setMessageInput] = useState('');
  const [messagesList, setMessagesList] = useState<Record<string, Array<{ sender: 'me' | 'them'; text: string; time: string; reaction?: string }>>>({
    'Rohan Kapoor': [
      { sender: 'them', text: 'Hey! Did you check the new T18 Pro neural engine benchmarks?', time: '9:30 AM' },
      { sender: 'me', text: 'Yes! 38 TOPS is awesome for on-device TrueArtAvatar Intelligence models.', time: '9:32 AM', reaction: '❤️' },
      { sender: 'them', text: 'Wait until you test the new Camera Control visual intelligence!', time: '9:34 AM' }
    ],
    'Aarav Mehta': [
      { sender: 'them', text: 'Good morning team. Ready for the keynote rehearsal?', time: '8:45 AM' },
      { sender: 'me', text: 'All hardware and software demos are running with 100% reliability.', time: '8:50 AM', reaction: '👍' }
    ],
    'Devika Nair': [
      { sender: 'them', text: 'The Grade 5 Titanium micro-blasted texture came out beautifully.', time: 'Yesterday' }
    ]
  });

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    const newMsg = {
      sender: 'me' as const,
      text: messageInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessagesList(prev => ({
      ...prev,
      [selectedContact]: [...(prev[selectedContact] || []), newMsg]
    }));
    setMessageInput('');

    // Simulate smart auto-reply from contact after 1.2s
    setTimeout(() => {
      const autoReply = {
        sender: 'them' as const,
        text: `Got it! Let's review this in the design lab shortly. 👍`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessagesList(prev => ({
        ...prev,
        [selectedContact]: [...(prev[selectedContact] || []), autoReply]
      }));
    }, 1200);
  };

  const handleAddReaction = (msgIndex: number, reaction: string) => {
    setMessagesList(prev => {
      const thread = [...(prev[selectedContact] || [])];
      if (thread[msgIndex]) {
        thread[msgIndex] = { ...thread[msgIndex], reaction };
      }
      return { ...prev, [selectedContact]: thread };
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-white overflow-hidden">
      {!inThread ? (
        // CONVERSATIONS LIST
        <div className="flex-1 flex flex-col p-4 overflow-y-auto custom-scrollbar space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <h2 className="text-xl font-black text-white">Messages</h2>
            <button className="p-2 rounded-full bg-blue-600 text-white font-bold">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-white/10">
            {Object.keys(messagesList).map(name => {
              const lastMsg = messagesList[name][messagesList[name].length - 1];
              return (
                <div
                  key={name}
                  onClick={() => {
                    setSelectedContact(name);
                    setInThread(true);
                  }}
                  className="py-3 flex items-center gap-3 cursor-pointer hover:bg-white/5 px-2 rounded-2xl"
                >
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-sm">
                    {name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-xs text-white">{name}</span>
                      <span className="text-[10px] text-slate-400">{lastMsg?.time || ''}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 truncate mt-0.5">{lastMsg?.text || 'No messages'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        // ACTIVE THREAD VIEW
        <div className="flex-1 flex flex-col justify-between">
          {/* Header */}
          <div className="p-3 border-b border-white/10 bg-slate-900/70 backdrop-blur-md flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={() => setInThread(false)} className="text-blue-400 flex items-center text-xs font-bold">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-xs">
                {selectedContact[0]}
              </div>
              <div>
                <h4 className="text-xs font-bold text-white leading-tight">{selectedContact}</h4>
                <span className="text-[10px] text-emerald-400 font-semibold">TrueArt Msg • Encrypted</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-blue-400">
              <button onClick={() => onStartCall(selectedContact, '+1 (408) 555-0199')} className="p-1 hover:text-white">
                <Video className="w-4 h-4" />
              </button>
              <button onClick={() => onStartCall(selectedContact, '+1 (408) 555-0199')} className="p-1 hover:text-white">
                <Phone className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Bubble Thread */}
          <div className="flex-1 p-4 overflow-y-auto custom-scrollbar space-y-3">
            {(messagesList[selectedContact] || []).map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'} group relative`}
              >
                <div
                  className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-xs font-medium relative ${
                    msg.sender === 'me'
                      ? 'bg-blue-600 text-white rounded-br-xs shadow-md'
                      : 'bg-[#2c2c2e] text-slate-100 rounded-bl-xs'
                  }`}
                >
                  {msg.text}
                  {msg.reaction && (
                    <span className="absolute -bottom-2 -right-1 px-1.5 py-0.5 bg-slate-900 border border-white/20 rounded-full text-[10px]">
                      {msg.reaction}
                    </span>
                  )}
                </div>

                {/* Tapback Reaction Popup on hover */}
                <div className="hidden group-hover:flex items-center gap-1 bg-slate-900/90 border border-white/20 rounded-full px-2 py-0.5 mt-1 shadow-lg">
                  {['❤️', '👍', '👎', '😆', '‼️', '❓'].map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => handleAddReaction(idx, emoji)}
                      className="text-xs hover:scale-125 transition px-0.5"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <span className="text-[9px] text-slate-500 mt-0.5 px-1">{msg.time}</span>
              </div>
            ))}
          </div>

          {/* Input Bar with Voice & Emoji */}
          <div className="p-3 border-t border-white/10 bg-slate-950 flex items-center gap-2">
            <button className="p-1.5 rounded-full bg-white/10 text-slate-300 hover:text-white">
              <Plus className="w-4 h-4" />
            </button>
            <input
              type="text"
              placeholder="TrueArt Msg"
              value={messageInput}
              onChange={e => setMessageInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 bg-[#1c1c1e] border border-white/15 rounded-full px-4 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
            {messageInput.trim() ? (
              <button
                onClick={handleSendMessage}
                className="p-2 rounded-full bg-blue-600 text-white hover:bg-blue-500 transition"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button className="p-2 rounded-full bg-white/10 text-slate-300 hover:text-white">
                <Mic className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
