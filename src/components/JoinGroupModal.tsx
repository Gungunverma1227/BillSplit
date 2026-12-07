import React, { useState } from 'react';
import { X, KeyRound, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Group, Member } from '../types';

interface JoinGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: Group[];
  currentUser: Member;
  onJoinSuccess: (groupId: string) => void;
}

export const JoinGroupModal: React.FC<JoinGroupModalProps> = ({
  isOpen,
  onClose,
  groups,
  currentUser,
  onJoinSuccess,
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return;

    // Search for group matching this invite code
    const matchedGroup = groups.find(
      g => g.inviteCode.toUpperCase() === cleanCode
    );

    if (matchedGroup) {
      setError(null);
      onJoinSuccess(matchedGroup.id);
      onClose();
    } else {
      setError(`No group found with code "${cleanCode}". Please check and try again!`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white rounded-3xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-beige-200 bg-gradient-to-r from-brand-900 to-brand-800 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
              <KeyRound className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold">Join Group with Code</h3>
              <p className="text-xs text-blue-200">Enter a 6-digit group invite code</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleJoin} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Enter Group Code
            </label>
            <input
              type="text"
              required
              autoFocus
              maxLength={12}
              placeholder="e.g. GOA-7821 or FLAT-4020"
              value={code}
              onChange={e => {
                setCode(e.target.value.toUpperCase());
                setError(null);
              }}
              className="w-full text-center text-xl font-mono font-black tracking-widest bg-beige-50 border border-beige-200 rounded-2xl py-3 text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-500 uppercase placeholder:text-slate-300"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3.5 rounded-2xl bg-beige-50/70 border border-beige-200 text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">💡 Available Demo Codes to Try:</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {groups.map(g => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setCode(g.inviteCode)}
                  className="px-2 py-1 bg-white border border-beige-300 rounded-lg font-mono font-bold text-brand-700 text-[11px] hover:border-brand-500"
                >
                  {g.inviteCode} ({g.name.split(' ')[0]})
                </button>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-beige-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!code.trim()}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-sm flex items-center space-x-1.5"
            >
              <span>Join Group</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
