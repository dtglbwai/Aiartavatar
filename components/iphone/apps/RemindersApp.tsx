import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Calendar,
  Flag,
  Clock,
  Inbox,
  Sparkles
} from 'lucide-react';
import { IPhoneReminder } from '../types';

interface RemindersAppProps {
  reminders: IPhoneReminder[];
  onUpdateReminders: (reminders: IPhoneReminder[]) => void;
}

export const RemindersApp: React.FC<RemindersAppProps> = ({ reminders, onUpdateReminders }) => {
  const [activeList, setActiveList] = useState<'Today' | 'Scheduled' | 'All' | 'Flagged'>('Today');
  const [newReminderTitle, setNewReminderTitle] = useState('');

  const toggleReminder = (id: string) => {
    onUpdateReminders(
      reminders.map(r => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminderTitle.trim()) return;
    const newRem: IPhoneReminder = {
      id: `r-${Date.now()}`,
      title: newReminderTitle.trim(),
      completed: false,
      list: activeList,
      priority: 'medium',
      dueDate: 'Today, 5:00 PM'
    };
    onUpdateReminders([...reminders, newRem]);
    setNewReminderTitle('');
  };

  const counts = {
    Today: reminders.filter(r => r.list === 'Today' && !r.completed).length,
    Scheduled: reminders.filter(r => r.list === 'Scheduled' && !r.completed).length,
    All: reminders.filter(r => !r.completed).length,
    Flagged: reminders.filter(r => r.priority === 'high' && !r.completed).length
  };

  const filteredReminders = activeList === 'All'
    ? reminders
    : activeList === 'Flagged'
    ? reminders.filter(r => r.priority === 'high')
    : reminders.filter(r => r.list === activeList);

  return (
    <div className="flex-1 flex flex-col bg-black text-white p-4 overflow-hidden justify-between">
      {/* 2x2 Smart List Tiles */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => setActiveList('Today')}
          className={`p-3 rounded-2xl flex flex-col justify-between border transition ${
            activeList === 'Today' ? 'bg-blue-600/30 border-blue-500' : 'bg-[#1c1c1e] border-white/10'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="p-1.5 rounded-full bg-blue-500 text-white">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="text-xl font-black text-white">{counts.Today}</span>
          </div>
          <span className="text-xs font-bold text-slate-300 mt-2 text-left">Today</span>
        </button>

        <button
          onClick={() => setActiveList('Scheduled')}
          className={`p-3 rounded-2xl flex flex-col justify-between border transition ${
            activeList === 'Scheduled' ? 'bg-red-600/30 border-red-500' : 'bg-[#1c1c1e] border-white/10'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="p-1.5 rounded-full bg-red-500 text-white">
              <Clock className="w-4 h-4" />
            </div>
            <span className="text-xl font-black text-white">{counts.Scheduled}</span>
          </div>
          <span className="text-xs font-bold text-slate-300 mt-2 text-left">Scheduled</span>
        </button>

        <button
          onClick={() => setActiveList('All')}
          className={`p-3 rounded-2xl flex flex-col justify-between border transition ${
            activeList === 'All' ? 'bg-slate-600/30 border-slate-400' : 'bg-[#1c1c1e] border-white/10'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="p-1.5 rounded-full bg-slate-600 text-white">
              <Inbox className="w-4 h-4" />
            </div>
            <span className="text-xl font-black text-white">{counts.All}</span>
          </div>
          <span className="text-xs font-bold text-slate-300 mt-2 text-left">All</span>
        </button>

        <button
          onClick={() => setActiveList('Flagged')}
          className={`p-3 rounded-2xl flex flex-col justify-between border transition ${
            activeList === 'Flagged' ? 'bg-amber-600/30 border-amber-500' : 'bg-[#1c1c1e] border-white/10'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="p-1.5 rounded-full bg-amber-500 text-white">
              <Flag className="w-4 h-4" />
            </div>
            <span className="text-xl font-black text-white">{counts.Flagged}</span>
          </div>
          <span className="text-xs font-bold text-slate-300 mt-2 text-left">Flagged</span>
        </button>
      </div>

      {/* Reminders List */}
      <div className="flex-1 my-3 bg-[#1c1c1e] rounded-3xl p-4 border border-white/10 overflow-y-auto custom-scrollbar flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-black text-white mb-2">{activeList} Reminders</h3>
          <div className="divide-y divide-white/10">
            {filteredReminders.map(rem => (
              <div
                key={rem.id}
                onClick={() => toggleReminder(rem.id)}
                className="py-2.5 flex items-start gap-3 cursor-pointer hover:bg-white/5 px-2 rounded-xl"
              >
                <button className="mt-0.5 text-blue-400">
                  {rem.completed ? (
                    <CheckCircle2 className="w-5 h-5 fill-blue-500 text-white" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400" />
                  )}
                </button>
                <div className="flex-1">
                  <div className={`text-xs font-semibold ${rem.completed ? 'line-through text-slate-500' : 'text-white'}`}>
                    {rem.title}
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                    <span>{rem.dueDate}</span>
                    {rem.priority === 'high' && <span className="text-red-400 font-bold">!!! High Priority</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Add Input */}
        <form onSubmit={handleAddReminder} className="flex items-center gap-2 pt-2 border-t border-white/10">
          <Plus className="w-4 h-4 text-blue-400" />
          <input
            type="text"
            placeholder="New Reminder..."
            value={newReminderTitle}
            onChange={e => setNewReminderTitle(e.target.value)}
            className="flex-1 bg-transparent text-xs text-white focus:outline-none placeholder-slate-500"
          />
          <button type="submit" className="text-xs font-bold text-blue-400 hover:text-blue-300">
            Add
          </button>
        </form>
      </div>
    </div>
  );
};
