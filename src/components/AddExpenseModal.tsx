import React, { useState } from 'react';
import { X, Check, DollarSign, Calendar, Tag, CreditCard, Users, CheckSquare, Square, Smartphone } from 'lucide-react';
import { Group, Member, Expense, PaymentMethod, SplitShare } from '../types';
import { formatCurrency } from '../utils/currencyFormatter';
import { getTranslation } from '../data/languages';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: Group;
  currentUser: Member;
  onSaveExpense: (expense: Expense) => void;
  lang: string;
}

const PAYMENT_METHODS: { id: PaymentMethod; label: string; icon: string }[] = [
  { id: 'UPI (GPay / PhonePe / Paytm)', label: 'UPI (GPay / PhonePe / Paytm)', icon: '📱' },
  { id: 'Credit Card', label: 'Credit Card', icon: '💳' },
  { id: 'Debit Card', label: 'Debit Card', icon: '🏧' },
  { id: 'Cash', label: 'Cash', icon: '💵' },
  { id: 'Net Banking', label: 'Net Banking', icon: '🏦' },
  { id: 'Apple Pay', label: 'Apple Pay', icon: '🍎' },
];

const CATEGORIES: { label: Expense['category']; icon: string }[] = [
  { label: 'Food & Drinks', icon: '🍕' },
  { label: 'Groceries', icon: '🛒' },
  { label: 'Rent & Utilities', icon: '🏠' },
  { label: 'Travel & Transport', icon: '🚕' },
  { label: 'Entertainment', icon: '🍿' },
  { label: 'Shopping', icon: '🛍️' },
  { label: 'Health', icon: '💊' },
  { label: 'General', icon: '📦' },
];

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  isOpen,
  onClose,
  group,
  currentUser,
  onSaveExpense,
  lang,
}) => {
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<Expense['category']>('Food & Drinks');
  const [paidByMemberId, setPaidByMemberId] = useState<string>(currentUser.id);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI (GPay / PhonePe / Paytm)');
  const [paymentRef, setPaymentRef] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  // Checkbox-based splitting: member IDs that are checked
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(
    group.members.map(m => m.id)
  );

  // Custom split amounts toggle (optional, default is automatic equal checkbox split)
  const [isCustomSplit, setIsCustomSplit] = useState(false);
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const totalAmount = parseFloat(amountStr) || 0;
  const checkedCount = selectedMemberIds.length;
  const equalSharePerPerson = checkedCount > 0 && totalAmount > 0 
    ? Math.round((totalAmount / checkedCount) * 100) / 100 
    : 0;

  const handleToggleMember = (memberId: string) => {
    if (selectedMemberIds.includes(memberId)) {
      // Keep at least one member checked
      if (selectedMemberIds.length > 1) {
        setSelectedMemberIds(selectedMemberIds.filter(id => id !== memberId));
      }
    } else {
      setSelectedMemberIds([...selectedMemberIds, memberId]);
    }
  };

  const handleSelectAll = () => {
    setSelectedMemberIds(group.members.map(m => m.id));
  };

  const handleClearAllExceptMe = () => {
    setSelectedMemberIds([currentUser.id]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || totalAmount <= 0 || selectedMemberIds.length === 0) return;

    let splits: SplitShare[] = [];

    if (!isCustomSplit) {
      // Calculate exact equal splits
      let remaining = totalAmount;
      splits = selectedMemberIds.map((mId, index) => {
        let share = equalSharePerPerson;
        if (index === selectedMemberIds.length - 1) {
          // ensure last member takes any rounding fraction
          share = Math.round((remaining) * 100) / 100;
        } else {
          remaining -= share;
        }
        return {
          memberId: mId,
          amount: share,
          paid: mId === paidByMemberId,
        };
      });
    } else {
      splits = selectedMemberIds.map(mId => ({
        memberId: mId,
        amount: parseFloat(customAmounts[mId] || '0') || 0,
        paid: mId === paidByMemberId,
      }));
    }

    const newExpense: Expense = {
      id: `exp_${Date.now()}`,
      groupId: group.id,
      title: title.trim(),
      amount: totalAmount,
      currency: group.currency,
      category,
      paidByMemberId,
      paymentMethod,
      paymentReference: paymentRef.trim() || undefined,
      date,
      splitType: isCustomSplit ? 'exact' : 'equal',
      splits,
      notes: notes.trim() || undefined,
    };

    onSaveExpense(newExpense);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-xl bg-white rounded-3xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col max-h-[92vh] animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-beige-200 bg-gradient-to-r from-brand-900 to-brand-800 text-white flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">
              {getTranslation(lang, 'add_expense')}
            </h3>
            <p className="text-xs text-blue-200">
              {group.name} &bull; Checkbox Auto-Split
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Amount & Title Input */}
          <div className="bg-beige-50/80 p-4 rounded-2xl border border-beige-200 space-y-3">
            <div className="flex items-center space-x-3">
              <span className="text-2xl font-bold text-brand-800 px-3 py-1.5 bg-white rounded-xl border border-beige-200 shadow-sm">
                {group.currency}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                autoFocus
                placeholder="0.00"
                value={amountStr}
                onChange={e => setAmountStr(e.target.value)}
                className="w-full text-2xl font-black text-slate-800 bg-white border border-beige-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder:text-slate-300"
              />
            </div>

            <div>
              <input
                type="text"
                required
                placeholder={getTranslation(lang, 'expense_title')}
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full text-sm font-semibold text-slate-800 bg-white border border-beige-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Payment Method / Source ("Kha se payment kri") */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
              <CreditCard className="w-3.5 h-3.5 text-brand-600" />
              <span>{getTranslation(lang, 'payment_source_label')}</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PAYMENT_METHODS.map(pm => {
                const isSelected = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`flex items-center space-x-2 p-2.5 rounded-xl text-left border text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-brand-600 text-white border-brand-700 shadow-sm'
                        : 'bg-beige-50 text-slate-700 border-beige-200 hover:bg-beige-100'
                    }`}
                  >
                    <span>{pm.icon}</span>
                    <span className="truncate">{pm.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              placeholder="Payment reference (optional: e.g. GPay UPI Txn, HDFC CC)"
              value={paymentRef}
              onChange={e => setPaymentRef(e.target.value)}
              className="w-full text-xs text-slate-600 bg-white border border-beige-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          {/* Who Paid Upfront */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                {getTranslation(lang, 'who_paid')}
              </label>
              <select
                value={paidByMemberId}
                onChange={e => setPaidByMemberId(e.target.value)}
                className="w-full text-xs font-semibold bg-beige-50 border border-beige-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {group.members.map(member => (
                  <option key={member.id} value={member.id}>
                    {member.name} {member.id === currentUser.id ? '(You)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full text-xs font-semibold bg-beige-50 border border-beige-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Category Pills */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
              <Tag className="w-3.5 h-3.5 text-brand-600" />
              <span>{getTranslation(lang, 'category')}</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map(cat => {
                const isSelected = category === cat.label;
                return (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => setCategory(cat.label)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                      isSelected
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'bg-beige-50 text-slate-600 border border-beige-200 hover:bg-beige-100'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CHECKBOX BILL SPLITTING SECTION ("no manual adding just check boxes and bill splitting") */}
          <div className="p-4 rounded-2xl bg-brand-50/60 border border-brand-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-brand-950 uppercase tracking-wider flex items-center space-x-1.5">
                  <CheckSquare className="w-4 h-4 text-brand-600" />
                  <span>Split With (Checkboxes)</span>
                </h4>
                <p className="text-[11px] text-brand-700">
                  {checkedCount} of {group.members.length} members checked &bull;{' '}
                  <span className="font-bold">
                    {formatCurrency(equalSharePerPerson, group.currency)}
                  </span>{' '}
                  per person
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-[11px] font-bold text-brand-700 hover:text-brand-900 bg-white px-2 py-1 rounded-md border border-brand-200 shadow-2xs"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={handleClearAllExceptMe}
                  className="text-[11px] font-medium text-slate-500 hover:text-slate-800 bg-white px-2 py-1 rounded-md border border-beige-200"
                >
                  Only Me
                </button>
              </div>
            </div>

            {/* Checkbox Member List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {group.members.map(member => {
                const isChecked = selectedMemberIds.includes(member.id);
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => handleToggleMember(member.id)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                      isChecked
                        ? 'bg-white border-brand-400 shadow-sm ring-1 ring-brand-400/20'
                        : 'bg-white/60 border-beige-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                        isChecked ? 'bg-brand-600 text-white' : 'border border-slate-300 bg-white'
                      }`}>
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-7 h-7 rounded-full object-cover ring-1 ring-beige-200"
                        onError={e => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                      <span className="text-xs font-bold text-slate-800 truncate max-w-[90px]">
                        {member.name}
                      </span>
                    </div>

                    <span className="text-xs font-mono font-bold text-brand-700">
                      {isChecked ? formatCurrency(equalSharePerPerson, group.currency) : '-'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-beige-200 bg-beige-50 flex items-center justify-between">
          <div className="text-xs text-slate-600">
            Total: <span className="font-bold text-slate-900">{formatCurrency(totalAmount, group.currency)}</span>
          </div>

          <div className="flex space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-beige-200/70 rounded-xl transition-colors"
            >
              {getTranslation(lang, 'cancel')}
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={totalAmount <= 0 || !title.trim() || selectedMemberIds.length === 0}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              {getTranslation(lang, 'save_expense')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
