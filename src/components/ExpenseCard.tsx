import React from 'react';
import { Tag, CreditCard, ChevronRight, Users, Trash2 } from 'lucide-react';
import { Expense, Group, Member } from '../types';
import { formatCurrency } from '../utils/currencyFormatter';
import { getTranslation } from '../data/languages';

interface ExpenseCardProps {
  expense: Expense;
  group: Group;
  currentUser: Member;
  onDeleteExpense: (expenseId: string) => void;
  lang: string;
}

export const ExpenseCard: React.FC<ExpenseCardProps> = ({
  expense,
  group,
  currentUser,
  onDeleteExpense,
  lang,
}) => {
  const payer = group.members.find(m => m.id === expense.paidByMemberId);
  const isPayerMe = expense.paidByMemberId === currentUser.id;

  // Find user's split in this expense
  const mySplit = expense.splits.find(s => s.memberId === currentUser.id);

  // Compute what you lent or borrowed
  let lendBorrowText = '';
  let lendBorrowAmount = 0;
  let statusColor = 'text-slate-500';

  if (isPayerMe) {
    // You paid: you lent the difference between total amount and your share
    const myShare = mySplit ? mySplit.amount : 0;
    lendBorrowAmount = expense.amount - myShare;
    if (lendBorrowAmount > 0) {
      lendBorrowText = `You lent ${formatCurrency(lendBorrowAmount, expense.currency)}`;
      statusColor = 'text-emerald-700 font-bold';
    } else {
      lendBorrowText = 'You paid for yourself';
      statusColor = 'text-slate-600 font-medium';
    }
  } else if (mySplit) {
    // Someone else paid, and you owe a share
    lendBorrowAmount = mySplit.amount;
    lendBorrowText = `You borrowed ${formatCurrency(lendBorrowAmount, expense.currency)}`;
    statusColor = 'text-amber-800 font-bold';
  } else {
    lendBorrowText = 'Not involved';
    statusColor = 'text-slate-400';
  }

  const categoryIcons: Record<string, string> = {
    'Food & Drinks': '🍕',
    'Groceries': '🛒',
    'Rent & Utilities': '🏠',
    'Travel & Transport': '🚕',
    'Entertainment': '🍿',
    'Shopping': '🛍️',
    'Health': '💊',
    'General': '📦',
  };

  return (
    <div className="p-4 rounded-2xl bg-white border border-beige-200 hover:border-brand-300 hover:shadow-soft transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
      {/* Left side: Icon, title, payer and payment source */}
      <div className="flex items-start space-x-3.5">
        <div className="w-11 h-11 rounded-2xl bg-beige-100 flex items-center justify-center text-xl shrink-0 border border-beige-200 shadow-2xs">
          {categoryIcons[expense.category] || '💸'}
        </div>

        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h4 className="text-sm font-bold text-slate-900 group-hover:text-brand-700 transition-colors">
              {expense.title}
            </h4>
            {expense.receiptItems && (
              <span className="text-[10px] bg-brand-50 text-brand-700 border border-brand-200 font-bold px-1.5 py-0.5 rounded-md">
                OCR Scanned
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{expense.date}</span>
            <span>&bull;</span>
            <span className="flex items-center space-x-1">
              <span>{getTranslation(lang, 'paid_by')}</span>
              <strong className="text-slate-700">{payer?.name || 'Unknown'}</strong>
            </span>
            <span>&bull;</span>
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-beige-100 text-slate-700 font-medium text-[11px] border border-beige-200">
              <CreditCard className="w-3 h-3 text-slate-500" />
              <span>{expense.paymentMethod}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Right side: Total amount and user's lending status */}
      <div className="flex items-center justify-between sm:justify-end space-x-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-beige-100">
        <div className="text-left sm:text-right">
          <span className="text-base font-black font-mono text-slate-900 block">
            {formatCurrency(expense.amount, expense.currency)}
          </span>
          <span className={`text-xs block ${statusColor}`}>
            {lendBorrowText}
          </span>
        </div>

        <button
          onClick={() => onDeleteExpense(expense.id)}
          title="Delete expense"
          className="text-slate-300 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
