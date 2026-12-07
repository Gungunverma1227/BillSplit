import React from 'react';
import { Bell, Check, ArrowRight, ShieldCheck, Smartphone, Send } from 'lucide-react';
import { Group, Member, DebtRelation, Settlement } from '../types';
import { MemberBalance } from '../utils/debtSimplifier';
import { formatCurrency } from '../utils/currencyFormatter';
import { getTranslation } from '../data/languages';

interface GroupMembersListProps {
  group: Group;
  currentUser: Member;
  balances: Map<string, MemberBalance>;
  simplifiedDebts: DebtRelation[];
  settlements: Settlement[];
  onOpenReminderModal: (debtor: Member, creditor: Member, amount: number) => void;
  onOpenSettleModal: (fromMember: Member, toMember: Member, amount: number) => void;
  lang: string;
}

export const GroupMembersList: React.FC<GroupMembersListProps> = ({
  group,
  currentUser,
  balances,
  simplifiedDebts,
  settlements,
  onOpenReminderModal,
  onOpenSettleModal,
  lang,
}) => {
  const memberMap = new Map<string, Member>();
  group.members.forEach(m => memberMap.set(m.id, m));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* SIMPLIFIED WHO OWES WHOM DEBTS */}
      <div className="p-6 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <span>{getTranslation(lang, 'balances_settle')}</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                Optimized Transfers
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Minimizes transactions needed so everyone settles directly
            </p>
          </div>
        </div>

        {simplifiedDebts.length === 0 ? (
          <div className="py-8 text-center rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-emerald-950">
              {getTranslation(lang, 'settled_up')}
            </h4>
            <p className="text-xs text-emerald-700">
              No outstanding debts in this group.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {simplifiedDebts.map((debt, idx) => {
              const fromMember = memberMap.get(debt.fromMemberId);
              const toMember = memberMap.get(debt.toMemberId);
              if (!fromMember || !toMember) return null;

              const isUserInvolved = debt.fromMemberId === currentUser.id || debt.toMemberId === currentUser.id;
              const isUserCreditor = debt.toMemberId === currentUser.id; // User is owed money

              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isUserInvolved
                      ? 'bg-amber-50/50 border-amber-200 shadow-2xs'
                      : 'bg-white border-beige-200'
                  }`}
                >
                  {/* Left: avatars and debtor -> creditor flow */}
                  <div className="flex items-center space-x-3">
                    <img
                      src={fromMember.avatar}
                      alt={fromMember.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-rose-200"
                      onError={e => { (e.target as HTMLElement).style.display = 'none'; }}
                    />

                    <div>
                      <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800">
                        <span>{fromMember.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                        <span>{toMember.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {toMember.upiId ? `Pay to UPI: ${toMember.upiId}` : 'Direct payment pending'}
                      </p>
                    </div>
                  </div>

                  {/* Right: Amount & Action Buttons (Send Reminder & Settle) */}
                  <div className="flex items-center justify-between sm:justify-end space-x-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-beige-100">
                    <span className="text-base font-black font-mono text-slate-900 mr-2">
                      {formatCurrency(debt.amount, group.currency)}
                    </span>

                    {/* SEND REMINDER BUTTON ("reminder send krke ka option") */}
                    {isUserCreditor && (
                      <button
                        onClick={() => onOpenReminderModal(fromMember, toMember, debt.amount)}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center space-x-1 shadow-2xs transition-all"
                        title="Send WhatsApp or SMS reminder"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        <span>{getTranslation(lang, 'send_reminder')}</span>
                      </button>
                    )}

                    {/* SETTLE UP BUTTON */}
                    <button
                      onClick={() => onOpenSettleModal(fromMember, toMember, debt.amount)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1 shadow-2xs transition-all"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{getTranslation(lang, 'settle_up')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* INDIVIDUAL MEMBER FINANCIAL SUMMARY CARDS */}
      <div className="p-6 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-4">
        <h3 className="text-base font-bold text-slate-900">
          Member Balance Sheets
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {group.members.map(member => {
            const b = balances.get(member.id);
            if (!b) return null;

            const isPositive = b.netBalance > 0.01;
            const isNegative = b.netBalance < -0.01;

            return (
              <div
                key={member.id}
                className="p-4 rounded-2xl bg-beige-50/70 border border-beige-200 space-y-2.5"
              >
                <div className="flex items-center space-x-2.5">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-white shadow-2xs"
                    onError={e => { (e.target as HTMLElement).style.display = 'none'; }}
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      {member.name} {member.id === currentUser.id ? '(You)' : ''}
                    </h4>
                    {member.upiId && (
                      <span className="text-[10px] text-emerald-700 font-mono">
                        {member.upiId}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px] pt-1 border-t border-beige-200/80">
                  <div>
                    <span className="text-slate-400 block">Paid upfront:</span>
                    <span className="font-mono font-bold text-slate-700">
                      {formatCurrency(b.totalPaid, group.currency)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Total share:</span>
                    <span className="font-mono font-bold text-slate-700">
                      {formatCurrency(b.totalOwed, group.currency)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-beige-200 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500">
                    Net Balance:
                  </span>
                  <span
                    className={`text-xs font-black font-mono ${
                      isPositive
                        ? 'text-emerald-700'
                        : isNegative
                        ? 'text-rose-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {formatCurrency(b.netBalance, group.currency)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RECORDED SETTLEMENTS HISTORY */}
      {settlements.length > 0 && (
        <div className="p-6 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            Settlement Payment History
          </h3>

          <div className="divide-y divide-beige-100">
            {settlements.map(stl => {
              const fromM = memberMap.get(stl.fromMemberId);
              const toM = memberMap.get(stl.toMemberId);
              return (
                <div key={stl.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {fromM?.name} paid {toM?.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {stl.date} &bull; via {stl.paymentMethod}
                        {stl.notes ? ` (${stl.notes})` : ''}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-black font-mono text-emerald-800">
                    {formatCurrency(stl.amount, stl.currency)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
