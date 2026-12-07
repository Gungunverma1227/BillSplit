import React, { useState } from 'react';
import { X, Check, ArrowRight, DollarSign, CreditCard } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Member, Group, Settlement, PaymentMethod } from '../types';
import { formatCurrency } from '../utils/currencyFormatter';
import { getTranslation } from '../data/languages';

interface SettleUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  fromMember: Member;
  toMember: Member;
  suggestedAmount: number;
  group: Group;
  onRecordSettlement: (settlement: Settlement) => void;
  lang: string;
}

export const SettleUpModal: React.FC<SettleUpModalProps> = ({
  isOpen,
  onClose,
  fromMember,
  toMember,
  suggestedAmount,
  group,
  onRecordSettlement,
  lang,
}) => {
  const [amountStr, setAmountStr] = useState(suggestedAmount.toFixed(2));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI (GPay / PhonePe / Paytm)');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const amount = parseFloat(amountStr) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    const settlement: Settlement = {
      id: `stl_${Date.now()}`,
      groupId: group.id,
      fromMemberId: fromMember.id,
      toMemberId: toMember.id,
      amount,
      currency: group.currency,
      date: new Date().toISOString().split('T')[0],
      paymentMethod,
      notes: notes.trim() || undefined,
    };

    onRecordSettlement(settlement);

    // Fire confetti celebration!
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#2563EB', '#F59E0B', '#10B981', '#EADBCE'],
      });
    } catch (e) {
      // safe fallback
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white rounded-3xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-beige-200 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between">
          <h3 className="text-base font-bold">
            {getTranslation(lang, 'settle_up')}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Members Transfer Banner */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-beige-50 border border-beige-200">
            <div className="text-center">
              <img
                src={fromMember.avatar}
                alt={fromMember.name}
                className="w-12 h-12 rounded-full mx-auto mb-1.5 object-cover ring-2 ring-emerald-400"
                onError={e => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <span className="text-xs font-bold text-slate-800 block truncate max-w-[90px]">
                {fromMember.name}
              </span>
              <span className="text-[10px] text-slate-500">Payer</span>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider mb-1">
                Paying
              </span>
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-2xs">
                <ArrowRight className="w-5 h-5" />
              </div>
            </div>

            <div className="text-center">
              <img
                src={toMember.avatar}
                alt={toMember.name}
                className="w-12 h-12 rounded-full mx-auto mb-1.5 object-cover ring-2 ring-brand-400"
                onError={e => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <span className="text-xs font-bold text-slate-800 block truncate max-w-[90px]">
                {toMember.name}
              </span>
              <span className="text-[10px] text-slate-500">Receiver</span>
            </div>
          </div>

          {/* Amount Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Settlement Amount
            </label>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-slate-700 px-3 py-2 bg-beige-100 rounded-xl">
                {group.currency}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amountStr}
                onChange={e => setAmountStr(e.target.value)}
                className="w-full text-xl font-black text-slate-900 bg-white border border-beige-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Payment Source / Method
            </label>
            <select
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full text-xs font-semibold bg-beige-50 border border-beige-200 rounded-xl px-3 py-2.5 text-slate-800"
            >
              <option value="UPI (GPay / PhonePe / Paytm)">UPI (GPay / PhonePe / Paytm)</option>
              <option value="Cash">Cash Handover</option>
              <option value="Net Banking">Net Banking / IMPS</option>
              <option value="Debit Card">Debit Card</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <input
              type="text"
              placeholder="Notes (optional, e.g. Sent via PhonePe to UPI ID)"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full text-xs bg-white border border-beige-200 rounded-xl px-3 py-2 text-slate-700"
            />
          </div>

          {/* Submit */}
          <div className="flex space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-2.5 text-xs font-semibold text-slate-600 hover:bg-beige-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={amount <= 0}
              className="w-1/2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              Record Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
