import React, { useState, useMemo } from 'react';
import { TrendingUp, PieChart, Calendar, DollarSign, ArrowUpRight, ShoppingBag, Utensils, Home, Car, Film, CreditCard } from 'lucide-react';
import { Expense, Group, Member } from '../types';
import { formatCurrency } from '../utils/currencyFormatter';
import { getTranslation } from '../data/languages';

interface MonthlyTrendAnalyticsProps {
  expenses: Expense[];
  group: Group;
  currentUser: Member;
  lang: string;
}

export const MonthlyTrendAnalytics: React.FC<MonthlyTrendAnalyticsProps> = ({
  expenses,
  group,
  currentUser,
  lang,
}) => {
  // Get unique months from expenses
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    expenses.forEach(e => {
      if (e.date) {
        set.add(e.date.substring(0, 7)); // YYYY-MM
      }
    });
    const currentMonthStr = new Date().toISOString().substring(0, 7);
    set.add(currentMonthStr);
    return Array.from(set).sort().reverse();
  }, [expenses]);

  const [selectedMonth, setSelectedMonth] = useState<string>(
    availableMonths[0] || new Date().toISOString().substring(0, 7)
  );

  // Filter expenses for selected month
  const monthlyExpenses = useMemo(() => {
    return expenses.filter(e => e.date && e.date.startsWith(selectedMonth));
  }, [expenses, selectedMonth]);

  // Total monthly spending
  const totalMonthSpending = useMemo(() => {
    return monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [monthlyExpenses]);

  // Current user's share in this month
  const myMonthlyShare = useMemo(() => {
    let sum = 0;
    monthlyExpenses.forEach(e => {
      const mySplit = e.splits.find(s => s.memberId === currentUser.id);
      if (mySplit) sum += mySplit.amount;
    });
    return sum;
  }, [monthlyExpenses, currentUser.id]);

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    monthlyExpenses.forEach(e => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });

    return Object.entries(map)
      .map(([cat, amount]) => ({
        category: cat,
        amount,
        percentage: totalMonthSpending > 0 ? Math.round((amount / totalMonthSpending) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [monthlyExpenses, totalMonthSpending]);

  // Daily trend data (days 1 to 31)
  const dailyData = useMemo(() => {
    const daysInMonth = 30; // standard month view
    const days: { day: number; dateStr: string; amount: number; expenses: Expense[] }[] = [];

    for (let i = 1; i <= daysInMonth; i++) {
      const dayStr = i < 10 ? `0${i}` : `${i}`;
      const dateStr = `${selectedMonth}-${dayStr}`;
      const exps = monthlyExpenses.filter(e => e.date === dateStr);
      const dayTotal = exps.reduce((s, e) => s + e.amount, 0);
      days.push({
        day: i,
        dateStr,
        amount: dayTotal,
        expenses: exps,
      });
    }
    return days;
  }, [monthlyExpenses, selectedMonth]);

  // Max daily amount for chart scaling
  const maxDailyAmount = useMemo(() => {
    const max = Math.max(...dailyData.map(d => d.amount), 100);
    return max * 1.15; // 15% headroom
  }, [dailyData]);

  // Active hover tooltip on chart
  const [hoveredDay, setHoveredDay] = useState<typeof dailyData[0] | null>(null);

  const monthLabel = useMemo(() => {
    const [year, month] = selectedMonth.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  }, [selectedMonth]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Month Selector Bar & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-beige-200 shadow-soft">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-800">
              {getTranslation(lang, 'monthly_trend_title')}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Spending trajectory, category insights, and daily burn rate for {monthLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="text-xs font-bold bg-beige-50 border border-beige-200 rounded-xl px-3.5 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {availableMonths.map(m => {
              const [y, mo] = m.split('-');
              const d = new Date(parseInt(y), parseInt(mo) - 1, 1);
              const name = d.toLocaleString('default', { month: 'short', year: 'numeric' });
              return (
                <option key={m} value={m}>
                  {name}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* 4 Overview KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Group Month Spending */}
        <div className="p-5 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Spent this Month
          </span>
          <div className="text-2xl font-black font-mono text-slate-900">
            {formatCurrency(totalMonthSpending, group.currency)}
          </div>
          <span className="text-[11px] font-semibold text-brand-600 block">
            {monthlyExpenses.length} total bills
          </span>
        </div>

        {/* Your Share */}
        <div className="p-5 rounded-3xl bg-brand-50/60 border border-brand-200/80 shadow-soft space-y-2">
          <span className="text-[11px] font-bold text-brand-800 uppercase tracking-wider block">
            Your Personal Share
          </span>
          <div className="text-2xl font-black font-mono text-brand-700">
            {formatCurrency(myMonthlyShare, group.currency)}
          </div>
          <span className="text-[11px] font-semibold text-brand-600 block">
            {totalMonthSpending > 0 ? Math.round((myMonthlyShare / totalMonthSpending) * 100) : 0}% of group total
          </span>
        </div>

        {/* Daily Average */}
        <div className="p-5 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Daily Average
          </span>
          <div className="text-2xl font-black font-mono text-slate-900">
            {formatCurrency(totalMonthSpending / 30, group.currency)}
          </div>
          <span className="text-[11px] text-slate-500 block">
            per day in {monthLabel.split(' ')[0]}
          </span>
        </div>

        {/* Top Spending Category */}
        <div className="p-5 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Top Category
          </span>
          <div className="text-lg font-black text-slate-900 truncate">
            {categoryBreakdown[0]?.category || 'None'}
          </div>
          <span className="text-[11px] font-semibold text-amber-600 block">
            {categoryBreakdown[0] ? formatCurrency(categoryBreakdown[0].amount, group.currency) : '₹0'}
          </span>
        </div>
      </div>

      {/* DAILY SPENDING TREND CHART (Interactive SVG Area & Bar Chart) */}
      <div className="p-6 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center space-x-2">
              <span>{getTranslation(lang, 'daily_breakdown')}</span>
              <span className="text-xs text-slate-500 font-normal">
                (Hover over bars to inspect)
              </span>
            </h4>
          </div>

          {hoveredDay && (
            <div className="text-right animate-fadeIn">
              <span className="text-xs font-bold text-slate-700 block">
                {hoveredDay.dateStr}: <span className="text-brand-600 font-mono">{formatCurrency(hoveredDay.amount, group.currency)}</span>
              </span>
              <span className="text-[10px] text-slate-500">
                {hoveredDay.expenses.length} transaction(s)
              </span>
            </div>
          )}
        </div>

        {/* Custom SVG Bar & Trend Visualizer */}
        <div className="pt-4 pb-2">
          <div className="h-44 flex items-end justify-between gap-1 border-b border-beige-200 px-1 relative">
            {dailyData.map(d => {
              const heightPercent = maxDailyAmount > 0 ? (d.amount / maxDailyAmount) * 100 : 0;
              const hasExpense = d.amount > 0;
              const isHovered = hoveredDay?.day === d.day;

              return (
                <div
                  key={d.day}
                  onMouseEnter={() => setHoveredDay(d)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group"
                >
                  {/* Tooltip badge on hover */}
                  {isHovered && hasExpense && (
                    <div className="absolute -top-10 bg-slate-900 text-white text-[10px] font-mono px-2 py-1 rounded shadow-lg z-20 whitespace-nowrap">
                      {formatCurrency(d.amount, group.currency)}
                    </div>
                  )}

                  {/* Bar */}
                  <div
                    style={{ height: `${Math.max(heightPercent, hasExpense ? 12 : 3)}%` }}
                    className={`w-full max-w-[14px] rounded-t-md transition-all duration-300 ${
                      hasExpense
                        ? isHovered
                          ? 'bg-brand-600 shadow-md scale-105'
                          : 'bg-gradient-to-t from-brand-500 to-brand-400 group-hover:from-brand-600 group-hover:to-brand-500'
                        : 'bg-beige-100 group-hover:bg-beige-200'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Day Numbers Axis */}
          <div className="flex justify-between text-[10px] font-mono text-slate-400 px-1 pt-2">
            <span>Day 1</span>
            <span>Day 5</span>
            <span>Day 10</span>
            <span>Day 15</span>
            <span>Day 20</span>
            <span>Day 25</span>
            <span>Day 30</span>
          </div>
        </div>
      </div>

      {/* CATEGORY SPENDING BREAKDOWN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown Progress */}
        <div className="p-6 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-4">
          <div className="flex items-center space-x-2">
            <PieChart className="w-5 h-5 text-brand-600" />
            <h4 className="text-sm font-bold text-slate-800">
              {getTranslation(lang, 'spending_by_category')}
            </h4>
          </div>

          <div className="space-y-3.5">
            {categoryBreakdown.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No expenses in this month.</p>
            ) : (
              categoryBreakdown.map(item => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 flex items-center space-x-1.5">
                      <span>{item.category}</span>
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-slate-900">
                        {formatCurrency(item.amount, group.currency)}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 w-8 text-right">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-beige-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${item.percentage}%` }}
                      className="bg-brand-500 h-full rounded-full"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Highest Bills of the Month */}
        <div className="p-6 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-4">
          <h4 className="text-sm font-bold text-slate-800">
            Top Expenses in {monthLabel}
          </h4>

          <div className="divide-y divide-beige-100">
            {monthlyExpenses.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No expenses recorded yet.</p>
            ) : (
              [...monthlyExpenses]
                .sort((a, b) => b.amount - a.amount)
                .slice(0, 5)
                .map(exp => {
                  const payer = group.members.find(m => m.id === exp.paidByMemberId);
                  return (
                    <div key={exp.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{exp.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {exp.date} &bull; Paid by {payer?.name} ({exp.paymentMethod.split(' ')[0]})
                        </p>
                      </div>
                      <span className="text-xs font-black font-mono text-slate-900">
                        {formatCurrency(exp.amount, group.currency)}
                      </span>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
