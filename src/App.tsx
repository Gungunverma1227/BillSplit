import React, { useState, useEffect, useMemo } from 'react';
import { 
  Split, 
  Receipt, 
  TrendingUp, 
  Users, 
  Plus, 
  Camera, 
  Download, 
  UserPlus, 
  Search, 
  Filter, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  Layers,
  CreditCard
} from 'lucide-react';
import { Group, Expense, Settlement, Member } from './types';
import { CURRENT_USER } from './data/sampleData';
import { 
  loadStoredData, 
  saveGroups, 
  saveExpenses, 
  saveSettlements, 
  saveCurrentGroupId, 
  saveActiveCurrency, 
  saveActiveLanguage 
} from './utils/storage';
import { calculateBalances } from './utils/debtSimplifier';
import { formatCurrency } from './utils/currencyFormatter';
import { getTranslation } from './data/languages';

// Components
import { Navbar } from './components/Navbar';
import { ExpenseCard } from './components/ExpenseCard';
import { AddExpenseModal } from './components/AddExpenseModal';
import { BillScannerModal } from './components/BillScannerModal';
import { CurrencySearchModal } from './components/CurrencySearchModal';
import { LanguageSearchModal } from './components/LanguageSearchModal';
import { GroupInviteModal } from './components/GroupInviteModal';
import { SpreadsheetExportModal } from './components/SpreadsheetExportModal';
import { SendReminderModal } from './components/SendReminderModal';
import { SettleUpModal } from './components/SettleUpModal';
import { GroupMembersList } from './components/GroupMembersList';
import { MonthlyTrendAnalytics } from './components/MonthlyTrendAnalytics';
import { CreateGroupModal } from './components/CreateGroupModal';
import { JoinGroupModal } from './components/JoinGroupModal';

export const App: React.FC = () => {
  // Load data from localStorage
  const initialData = useMemo(() => loadStoredData(), []);

  const [groups, setGroups] = useState<Group[]>(initialData.groups);
  const [currentGroupId, setCurrentGroupId] = useState<string>(initialData.currentGroupId);
  const [expenses, setExpenses] = useState<Expense[]>(initialData.expenses);
  const [settlements, setSettlements] = useState<Settlement[]>(initialData.settlements);
  const [activeCurrency, setActiveCurrency] = useState<string>(initialData.activeCurrency);
  const [activeLanguage, setActiveLanguage] = useState<string>(initialData.activeLanguage);

  // Active Tab: 'expenses' | 'balances' | 'trends'
  const [activeTab, setActiveTab] = useState<'expenses' | 'balances' | 'trends'>('expenses');

  // Search & Filter within expenses
  const [expenseSearch, setExpenseSearch] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');

  // Modals state
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isJoinGroupOpen, setIsJoinGroupOpen] = useState(false);

  // Contextual modals
  const [reminderTarget, setReminderTarget] = useState<{
    debtor: Member;
    creditor: Member;
    amount: number;
  } | null>(null);

  const [settleTarget, setSettleTarget] = useState<{
    fromMember: Member;
    toMember: Member;
    amount: number;
  } | null>(null);

  // Notifications toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Sync state to LocalStorage
  useEffect(() => {
    saveGroups(groups);
  }, [groups]);

  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    saveSettlements(settlements);
  }, [settlements]);

  useEffect(() => {
    saveCurrentGroupId(currentGroupId);
  }, [currentGroupId]);

  useEffect(() => {
    saveActiveCurrency(activeCurrency);
  }, [activeCurrency]);

  useEffect(() => {
    saveActiveLanguage(activeLanguage);
  }, [activeLanguage]);

  // Check URL parameters for invite links (e.g. ?join=grp_goa&code=GOA-7821)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const joinId = params.get('join');
      const code = params.get('code');

      if (joinId || code) {
        const matched = groups.find(g => 
          (joinId && g.id === joinId) || (code && g.inviteCode.toUpperCase() === code.toUpperCase())
        );

        if (matched) {
          setCurrentGroupId(matched.id);
          showToast(`Welcome! Switched to invited group: ${matched.name} ${matched.emoji}`);
        }
      }
    } catch (e) {
      // safe fallback
    }
  }, [groups]);

  // Current active group
  const currentGroup = useMemo(() => {
    const found = groups.find(g => g.id === currentGroupId);
    return found || groups[0];
  }, [groups, currentGroupId]);

  // Filter expenses and settlements for current group
  const groupExpenses = useMemo(() => {
    return expenses.filter(e => e.groupId === currentGroup.id);
  }, [expenses, currentGroup.id]);

  const groupSettlements = useMemo(() => {
    return settlements.filter(s => s.groupId === currentGroup.id);
  }, [settlements, currentGroup.id]);

  // Calculate Balances & Simplified Debts
  const { balances, totalSpending, simplifiedDebts } = useMemo(() => {
    return calculateBalances(currentGroup.members, groupExpenses, groupSettlements);
  }, [currentGroup.members, groupExpenses, groupSettlements]);

  // User's personal net balance in current group
  const myBalance = balances.get(CURRENT_USER.id);
  const myNetBalance = myBalance ? myBalance.netBalance : 0;
  const isUserOwed = myNetBalance > 0.01;
  const isUserOwing = myNetBalance < -0.01;

  // Filtered expense list for display
  const filteredExpenses = useMemo(() => {
    return groupExpenses.filter(exp => {
      const matchesSearch = exp.title.toLowerCase().includes(expenseSearch.toLowerCase()) ||
        exp.paymentMethod.toLowerCase().includes(expenseSearch.toLowerCase());
      const matchesCat = selectedCategoryFilter === 'All' || exp.category === selectedCategoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [groupExpenses, expenseSearch, selectedCategoryFilter]);

  // Handlers
  const handleSaveExpense = (newExpense: Expense) => {
    setExpenses(prev => [newExpense, ...prev]);
    showToast('Expense added & split successfully!');
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    showToast('Expense removed.');
  };

  const handleRecordSettlement = (newSettlement: Settlement) => {
    setSettlements(prev => [newSettlement, ...prev]);
    showToast(getTranslation(activeLanguage, 'settlement_success'));
  };

  const handleCreateGroup = (newGroup: Group) => {
    setGroups(prev => [newGroup, ...prev]);
    setCurrentGroupId(newGroup.id);
    showToast(`Group "${newGroup.name}" created!`);
  };

  const handleAddMemberToGroup = (newMember: Member) => {
    setGroups(prev =>
      prev.map(g =>
        g.id === currentGroup.id
          ? { ...g, members: [...g.members, newMember] }
          : g
      )
    );
    showToast(`${newMember.name} joined ${currentGroup.name}!`);
  };

  return (
    <div className="min-h-screen bg-beige-50 flex flex-col font-sans text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-elevated border border-slate-700 flex items-center space-x-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP NAVBAR */}
      <Navbar
        groups={groups}
        currentGroup={currentGroup}
        onSelectGroup={id => setCurrentGroupId(id)}
        onOpenCreateGroupModal={() => setIsCreateGroupOpen(true)}
        onOpenJoinGroupModal={() => setIsJoinGroupOpen(true)}
        activeCurrency={activeCurrency}
        onOpenCurrencyModal={() => setIsCurrencyModalOpen(true)}
        activeLanguage={activeLanguage}
        onOpenLanguageModal={() => setIsLanguageModalOpen(true)}
        onOpenInviteModal={() => setIsInviteModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenScannerModal={() => setIsScannerOpen(true)}
        onOpenAddExpenseModal={() => setIsAddExpenseOpen(true)}
        currentUser={CURRENT_USER}
      />

      {/* MAIN CONTENT CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* GROUP HERO HEADER & FINANCIAL BALANCE BAR */}
        <section className="bg-gradient-to-r from-brand-900 via-brand-800 to-brand-900 text-white rounded-3xl p-6 sm:p-8 shadow-elevated border border-brand-800 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left: Group Info */}
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <span className="text-3xl sm:text-4xl">{currentGroup.emoji || '👥'}</span>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center space-x-2">
                    <span>{currentGroup.name}</span>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-brand-200 border border-white/15 font-semibold">
                      {currentGroup.category}
                    </span>
                  </h1>
                  <p className="text-xs sm:text-sm text-blue-200/90 font-medium">
                    {currentGroup.members.length} members &bull; Group code: <span className="font-mono text-white font-bold">{currentGroup.inviteCode}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Right: 3 Financial KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {/* Total Group Expenses */}
              <div className="bg-white/10 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-white/10">
                <span className="text-[11px] font-bold text-blue-200 uppercase tracking-wider block">
                  {getTranslation(activeLanguage, 'total_group_spending')}
                </span>
                <span className="text-lg sm:text-2xl font-black font-mono text-white mt-1 block">
                  {formatCurrency(totalSpending, currentGroup.currency)}
                </span>
                <span className="text-[10px] text-blue-300 block">
                  {groupExpenses.length} total bills
                </span>
              </div>

              {/* Your Net Status */}
              <div className={`p-3.5 sm:p-4 rounded-2xl border backdrop-blur-md ${
                isUserOwed
                  ? 'bg-emerald-500/20 border-emerald-400/30'
                  : isUserOwing
                  ? 'bg-rose-500/20 border-rose-400/30'
                  : 'bg-white/10 border-white/10'
              }`}>
                <span className="text-[11px] font-bold text-blue-200 uppercase tracking-wider block">
                  {isUserOwed 
                    ? getTranslation(activeLanguage, 'you_are_owed') 
                    : isUserOwing 
                    ? getTranslation(activeLanguage, 'you_owe') 
                    : getTranslation(activeLanguage, 'net_balance')}
                </span>
                <span className={`text-lg sm:text-2xl font-black font-mono mt-1 block ${
                  isUserOwed
                    ? 'text-emerald-300'
                    : isUserOwing
                    ? 'text-rose-300'
                    : 'text-white'
                }`}>
                  {formatCurrency(myNetBalance, currentGroup.currency)}
                </span>
                <span className="text-[10px] text-blue-200/80 block">
                  {isUserOwed
                    ? 'Friends will pay you'
                    : isUserOwing
                    ? 'You have pending dues'
                    : 'All settled up!'}
                </span>
              </div>

              {/* Pending Settlements Count */}
              <div className="bg-white/10 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-white/10 col-span-2 sm:col-span-1">
                <span className="text-[11px] font-bold text-blue-200 uppercase tracking-wider block">
                  Active Transfers
                </span>
                <span className="text-lg sm:text-2xl font-black font-mono text-amber-300 mt-1 block">
                  {simplifiedDebts.length} pending
                </span>
                <button
                  onClick={() => setActiveTab('balances')}
                  className="text-[10px] text-brand-200 underline hover:text-white font-semibold block"
                >
                  View who owes whom &rarr;
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* PRIMARY TAB NAVIGATION */}
        <div className="flex items-center justify-between border-b border-beige-200 pb-1">
          <div className="flex space-x-2 sm:space-x-4">
            {/* Tab 1: All Expenses */}
            <button
              onClick={() => setActiveTab('expenses')}
              className={`pb-3 px-3 sm:px-4 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all ${
                activeTab === 'expenses'
                  ? 'border-brand-600 text-brand-900 font-black'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>{getTranslation(activeLanguage, 'all_expenses')}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-beige-200 text-slate-700">
                {groupExpenses.length}
              </span>
            </button>

            {/* Tab 2: Balances & Settle */}
            <button
              onClick={() => setActiveTab('balances')}
              className={`pb-3 px-3 sm:px-4 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all ${
                activeTab === 'balances'
                  ? 'border-brand-600 text-brand-900 font-black'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>{getTranslation(activeLanguage, 'balances_settle')}</span>
              {simplifiedDebts.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-200 text-amber-900 font-bold">
                  {simplifiedDebts.length}
                </span>
              )}
            </button>

            {/* Tab 3: This Month Trends */}
            <button
              onClick={() => setActiveTab('trends')}
              className={`pb-3 px-3 sm:px-4 text-xs sm:text-sm font-bold flex items-center space-x-2 border-b-2 transition-all ${
                activeTab === 'trends'
                  ? 'border-brand-600 text-brand-900 font-black'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>{getTranslation(activeLanguage, 'trends_analytics')}</span>
            </button>
          </div>

          {/* Quick Action Button in Tab Bar */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsScannerOpen(true)}
              className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 rounded-xl text-xs font-bold border border-amber-300 transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{getTranslation(activeLanguage, 'scan_receipt')}</span>
            </button>
            <button
              onClick={() => setIsAddExpenseOpen(true)}
              className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{getTranslation(activeLanguage, 'add_expense')}</span>
            </button>
          </div>
        </div>

        {/* TAB 1: ALL EXPENSES VIEW */}
        {activeTab === 'expenses' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Search and Category Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-beige-200 shadow-2xs">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={expenseSearch}
                  onChange={e => setExpenseSearch(e.target.value)}
                  placeholder="Search expenses by title or payment method..."
                  className="w-full pl-9 pr-4 py-2 text-xs bg-beige-50 border border-beige-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={selectedCategoryFilter}
                  onChange={e => setSelectedCategoryFilter(e.target.value)}
                  className="text-xs font-semibold bg-beige-50 border border-beige-200 rounded-xl px-3 py-2 text-slate-700"
                >
                  <option value="All">All Categories</option>
                  <option value="Food & Drinks">Food & Drinks</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Rent & Utilities">Rent & Utilities</option>
                  <option value="Travel & Transport">Travel & Transport</option>
                  <option value="Entertainment">Entertainment</option>
                </select>

                <button
                  onClick={() => setIsExportModalOpen(true)}
                  title="Download CSV"
                  className="p-2 rounded-xl bg-beige-50 hover:bg-beige-100 border border-beige-200 text-slate-600"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Expenses List */}
            {filteredExpenses.length === 0 ? (
              <div className="py-16 text-center p-8 rounded-3xl bg-white border border-beige-200 shadow-soft space-y-4">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-beige-100 text-slate-400 flex items-center justify-center">
                  <Receipt className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-800">
                  {getTranslation(activeLanguage, 'no_expenses_yet')}
                </h3>
                <div className="flex justify-center space-x-3 pt-2">
                  <button
                    onClick={() => setIsScannerOpen(true)}
                    className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-900 rounded-xl text-xs font-bold shadow-2xs transition-colors flex items-center space-x-1.5"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Scan Receipt / OCR</span>
                  </button>
                  <button
                    onClick={() => setIsAddExpenseOpen(true)}
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center space-x-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Expense (Checkboxes)</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredExpenses.map(expense => (
                  <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    group={currentGroup}
                    currentUser={CURRENT_USER}
                    onDeleteExpense={handleDeleteExpense}
                    lang={activeLanguage}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BALANCES & SETTLE UP VIEW */}
        {activeTab === 'balances' && (
          <GroupMembersList
            group={currentGroup}
            currentUser={CURRENT_USER}
            balances={balances}
            simplifiedDebts={simplifiedDebts}
            settlements={groupSettlements}
            onOpenReminderModal={(debtor, creditor, amount) => {
              setReminderTarget({ debtor, creditor, amount });
            }}
            onOpenSettleModal={(fromMember, toMember, amount) => {
              setSettleTarget({ fromMember, toMember, amount });
            }}
            lang={activeLanguage}
          />
        )}

        {/* TAB 3: THIS MONTH TRENDS & ANALYTICS VIEW */}
        {activeTab === 'trends' && (
          <MonthlyTrendAnalytics
            expenses={groupExpenses}
            group={currentGroup}
            currentUser={CURRENT_USER}
            lang={activeLanguage}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="mt-12 py-8 bg-white border-t border-beige-200 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-black text-brand-950 font-sans">BillSplit</span>
            <span>&bull;</span>
            <span>Smarter, Simpler Bill Splitting with Checkboxes, OCR & Instant Reminders</span>
          </div>

          <div className="flex items-center space-x-4 text-xs font-semibold text-slate-600">
            <button onClick={() => setIsInviteModalOpen(true)} className="hover:text-brand-600">
              Invite Group
            </button>
            <button onClick={() => setIsExportModalOpen(true)} className="hover:text-brand-600">
              Export Spreadsheet
            </button>
            <button onClick={() => setIsCurrencyModalOpen(true)} className="hover:text-brand-600">
              Currencies ({activeCurrency})
            </button>
            <button onClick={() => setIsLanguageModalOpen(true)} className="hover:text-brand-600">
              Languages
            </button>
          </div>
        </div>
      </footer>

      {/* ALL MODALS */}
      {/* 1. Add Expense Modal */}
      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        group={currentGroup}
        currentUser={CURRENT_USER}
        onSaveExpense={handleSaveExpense}
        lang={activeLanguage}
      />

      {/* 2. Bill Scanner & OCR Modal */}
      <BillScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        group={currentGroup}
        currentUser={CURRENT_USER}
        onSaveExpense={handleSaveExpense}
        lang={activeLanguage}
      />

      {/* 3. Currency Search Modal */}
      <CurrencySearchModal
        isOpen={isCurrencyModalOpen}
        onClose={() => setIsCurrencyModalOpen(false)}
        activeCurrency={activeCurrency}
        onSelectCurrency={code => {
          setActiveCurrency(code);
          showToast(`Active currency updated to ${code}`);
        }}
        lang={activeLanguage}
      />

      {/* 4. Language Search Modal */}
      <LanguageSearchModal
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
        activeLanguage={activeLanguage}
        onSelectLanguage={code => {
          setActiveLanguage(code);
          showToast(`Language switched!`);
        }}
      />

      {/* 5. Group Invite Modal */}
      <GroupInviteModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        group={currentGroup}
        onAddMember={handleAddMemberToGroup}
        lang={activeLanguage}
      />

      {/* 6. Spreadsheet Export Modal */}
      <SpreadsheetExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        group={currentGroup}
        expenses={groupExpenses}
        settlements={groupSettlements}
        lang={activeLanguage}
      />

      {/* 7. Create Group Modal */}
      <CreateGroupModal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        currentUser={CURRENT_USER}
        onCreateGroup={handleCreateGroup}
        lang={activeLanguage}
      />

      {/* 7b. Join Group with Code Modal */}
      <JoinGroupModal
        isOpen={isJoinGroupOpen}
        onClose={() => setIsJoinGroupOpen(false)}
        groups={groups}
        currentUser={CURRENT_USER}
        onJoinSuccess={groupId => {
          setCurrentGroupId(groupId);
          showToast('Successfully joined group!');
        }}
      />

      {/* 8. Send Reminder Modal (Contextual) */}
      {reminderTarget && (
        <SendReminderModal
          isOpen={!!reminderTarget}
          onClose={() => setReminderTarget(null)}
          debtor={reminderTarget.debtor}
          creditor={reminderTarget.creditor}
          amount={reminderTarget.amount}
          group={currentGroup}
          lang={activeLanguage}
          onReminderSent={debtorId => {
            showToast(`Reminder sent to ${reminderTarget.debtor.name}!`);
          }}
        />
      )}

      {/* 9. Settle Up Modal (Contextual) */}
      {settleTarget && (
        <SettleUpModal
          isOpen={!!settleTarget}
          onClose={() => setSettleTarget(null)}
          fromMember={settleTarget.fromMember}
          toMember={settleTarget.toMember}
          suggestedAmount={settleTarget.amount}
          group={currentGroup}
          onRecordSettlement={handleRecordSettlement}
          lang={activeLanguage}
        />
      )}
    </div>
  );
};

export default App;
