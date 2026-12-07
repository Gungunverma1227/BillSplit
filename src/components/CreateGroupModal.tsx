import React, { useState } from 'react';
import { X, Plus, Users, Sparkles } from 'lucide-react';
import { Group, Member } from '../types';
import { CURRENCIES } from '../data/currencies';
import { getTranslation } from '../data/languages';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: Member;
  onCreateGroup: (group: Group) => void;
  lang: string;
}

const EMOJI_OPTIONS = ['🌴', '🏠', '🍱', '🚗', '✈️', '🍿', '☕', '🏕️', '🎉', '💼'];

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onCreateGroup,
  lang,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Group['category']>('Trip');
  const [emoji, setEmoji] = useState('🌴');
  const [currency, setCurrency] = useState('INR');
  const [extraMembers, setExtraMembers] = useState<string>('Priya, Aman, Rohan');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Parse member names
    const memberNames = extraMembers
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const colors = ['#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED', '#DB2777', '#0891B2'];

    const members: Member[] = [
      currentUser,
      ...memberNames.map((mName, idx) => ({
        id: `usr_${Date.now()}_${idx}`,
        name: mName,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(mName)}`,
        color: colors[idx % colors.length],
      })),
    ];

    const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const newGroup: Group = {
      id: `grp_${Date.now()}`,
      name: name.trim(),
      category,
      emoji,
      coverColor: '#1E3A8A',
      members,
      inviteCode: randomCode,
      currency,
      createdDate: new Date().toISOString().split('T')[0],
    };

    onCreateGroup(newGroup);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white rounded-3xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-beige-200 bg-beige-50 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-800">
            Create New BillSplit Group
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-beige-200/60 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Emoji Picker */}
          <div>
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
              Group Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map(em => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEmoji(em)}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all ${
                    emoji === em
                      ? 'bg-brand-50 border-brand-500 scale-105 shadow-2xs'
                      : 'bg-white border-beige-200 hover:bg-beige-50'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Group Name */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Group Name</label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g. Manali Adventure, Flat 301, Weekend Party"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full text-sm font-semibold bg-white border border-beige-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Category & Currency */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as any)}
                className="w-full text-xs font-semibold bg-white border border-beige-200 rounded-xl px-3 py-2.5"
              >
                <option value="Trip">Trip / Vacation</option>
                <option value="Home / Flat">Home / Flat</option>
                <option value="Couple">Couple</option>
                <option value="Project / Team">Project / Team</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Currency</label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className="w-full text-xs font-semibold bg-white border border-beige-200 rounded-xl px-3 py-2.5"
              >
                {CURRENCIES.slice(0, 15).map(c => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Extra Members */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              Add Friends / Members (Comma separated)
            </label>
            <input
              type="text"
              placeholder="e.g. Priya, Aman, Sneha, Rohan"
              value={extraMembers}
              onChange={e => setExtraMembers(e.target.value)}
              className="w-full text-xs bg-white border border-beige-200 rounded-xl px-3.5 py-2.5"
            />
            <p className="text-[11px] text-slate-400">
              You are automatically included as the group admin.
            </p>
          </div>

          {/* Submit */}
          <div className="flex justify-end space-x-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-beige-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-sm"
            >
              Create Group
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
