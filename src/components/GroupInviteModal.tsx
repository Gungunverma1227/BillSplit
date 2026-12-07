import React, { useState } from 'react';
import { X, Copy, Check, Share2, MessageCircle, UserPlus, Users, QrCode } from 'lucide-react';
import { Group, Member } from '../types';
import { getTranslation } from '../data/languages';

interface GroupInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: Group;
  onAddMember: (newMember: Member) => void;
  lang: string;
}

export const GroupInviteModal: React.FC<GroupInviteModalProps> = ({
  isOpen,
  onClose,
  group,
  onAddMember,
  lang,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [newMemberUpi, setNewMemberUpi] = useState('');

  if (!isOpen) return null;

  const inviteLink = `${window.location.origin}?join=${group.id}&code=${group.inviteCode}`;
  
  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(group.inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleWhatsAppShare = () => {
    const text = `Hey! Join our "${group.name}" group on BillSplit to split bills and track expenses together without any hassle: ${inviteLink} (Code: ${group.inviteCode})`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;

    const colors = ['#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED', '#DB2777', '#0891B2'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const created: Member = {
      id: `usr_${Date.now()}`,
      name: newMemberName.trim(),
      phone: newMemberPhone.trim() || undefined,
      upiId: newMemberUpi.trim() || undefined,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newMemberName.trim())}&backgroundColor=2563eb,059669,d97706`,
      color: randomColor,
    };

    onAddMember(created);
    setNewMemberName('');
    setNewMemberPhone('');
    setNewMemberUpi('');
    setShowAddForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-white rounded-3xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col max-h-[90vh] animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-beige-200 bg-gradient-to-r from-beige-100/90 to-beige-50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center text-2xl shadow-sm">
              {group.emoji || '👥'}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                {getTranslation(lang, 'invite_heading')}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {group.name} &bull; {group.members.length} members
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-beige-200/60 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Quick Invite Actions */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
              Shareable Invite Link
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                readOnly
                value={inviteLink}
                className="flex-1 bg-beige-50 border border-beige-200 text-xs text-slate-700 px-3.5 py-2.5 rounded-xl font-mono truncate select-all focus:outline-none"
              />
              <button
                onClick={handleCopyLink}
                className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-colors whitespace-nowrap"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            {window.location.hostname === 'localhost' && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                <span className="font-bold">📱 Dost ke phone par link kholna hai?</span>
                <p className="mt-0.5 text-amber-800">
                  Kyunki abhi app aapke computer par chal rahi hai (<code>localhost</code>), isliye dusre ke phone par sirf <code>localhost</code> type karne se page nahi khulega. Dost ko bolne ke liye unhe 6-digit Code batayein: <strong className="font-mono text-brand-900 bg-white px-1.5 py-0.5 rounded border border-amber-300">{group.inviteCode}</strong> ya dono same Wi-Fi/Hotspot se connect karein!
                </p>
              </div>
            )}
          </div>

          {/* Social Share Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleWhatsAppShare}
              className="flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </button>

            <button
              onClick={handleCopyCode}
              className="flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-beige-100 hover:bg-beige-200/80 text-slate-800 text-xs font-bold border border-beige-300 transition-all"
            >
              <Share2 className="w-4 h-4 text-brand-600" />
              <span>Code: <span className="font-mono text-brand-700 font-extrabold">{group.inviteCode}</span></span>
              {copiedCode && <Check className="w-3.5 h-3.5 text-emerald-600 ml-1" />}
            </button>
          </div>

          {/* Current Members List */}
          <div className="pt-2 border-t border-beige-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center space-x-1.5">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>Group Members ({group.members.length})</span>
              </span>

              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="text-xs text-brand-600 hover:text-brand-800 font-bold flex items-center space-x-1 hover:underline"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Add Manually</span>
              </button>
            </div>

            {/* Quick Add Member Form */}
            {showAddForm && (
              <form onSubmit={handleCreateMember} className="p-3.5 rounded-2xl bg-beige-50 border border-beige-200 mb-3 space-y-2.5 animate-fadeIn">
                <p className="text-xs font-semibold text-slate-700">Add Member to {group.name}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Member Name (e.g. Vikram)"
                    value={newMemberName}
                    onChange={e => setNewMemberName(e.target.value)}
                    className="px-3 py-2 text-xs bg-white border border-beige-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <input
                    type="text"
                    placeholder="UPI ID (optional, e.g. vikram@upi)"
                    value={newMemberUpi}
                    onChange={e => setNewMemberUpi(e.target.value)}
                    className="px-3 py-2 text-xs bg-white border border-beige-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                </div>
                <div className="flex justify-end space-x-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-bold"
                  >
                    Add Member
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {group.members.map(member => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-beige-50/70 border border-beige-100 hover:border-beige-200 transition-colors"
                >
                  <div className="flex items-center space-x-2.5">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-white"
                      onError={e => {
                        // Fallback avatar if url fails
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800">{member.name}</p>
                      {member.upiId ? (
                        <p className="text-[11px] font-mono text-emerald-700">UPI: {member.upiId}</p>
                      ) : (
                        <p className="text-[11px] text-slate-400">No UPI registered</p>
                      )}
                    </div>
                  </div>

                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-beige-200 text-slate-700">
                    Active
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-beige-200 bg-beige-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Anyone with the link can view and add expenses.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
