import React from 'react';
import { 
  Split, 
  Globe, 
  Languages, 
  UserPlus, 
  Download, 
  Camera, 
  Plus, 
  ChevronDown,
  Layers
} from 'lucide-react';
import { Group, Member } from '../types';
import { getCurrencySymbol } from '../data/currencies';
import { LANGUAGES, getTranslation } from '../data/languages';

interface NavbarProps {
  groups: Group[];
  currentGroup: Group;
  onSelectGroup: (groupId: string) => void;
  onOpenCreateGroupModal: () => void;
  onOpenJoinGroupModal: () => void;
  activeCurrency: string;
  onOpenCurrencyModal: () => void;
  activeLanguage: string;
  onOpenLanguageModal: () => void;
  onOpenInviteModal: () => void;
  onOpenExportModal: () => void;
  onOpenScannerModal: () => void;
  onOpenAddExpenseModal: () => void;
  currentUser: Member;
}

export const Navbar: React.FC<NavbarProps> = ({
  groups,
  currentGroup,
  onSelectGroup,
  onOpenCreateGroupModal,
  onOpenJoinGroupModal,
  activeCurrency,
  onOpenCurrencyModal,
  activeLanguage,
  onOpenLanguageModal,
  onOpenInviteModal,
  onOpenExportModal,
  onOpenScannerModal,
  onOpenAddExpenseModal,
  currentUser,
}) => {
  const currentLangObj = LANGUAGES.find(l => l.code === activeLanguage) || LANGUAGES[0];
  const currencySymbol = getCurrencySymbol(activeCurrency);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-beige-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 shrink-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 text-white flex items-center justify-center shadow-md shadow-brand-900/10 border border-brand-800">
              <Split className="w-5 h-5 sm:w-6 sm:h-6 rotate-45 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-lg sm:text-xl font-black tracking-tight text-brand-950 font-sans">
                  Bill<span className="text-brand-600">Split</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-beige-200 text-beige-800 border border-beige-300 hidden sm:inline-block">
                  PRO
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium hidden sm:block">
                Blue & Beige Edition
              </p>
            </div>
          </div>

          {/* Group Selector Dropdown */}
          <div className="relative flex items-center">
            <div className="flex items-center bg-beige-100/80 hover:bg-beige-200/80 rounded-2xl p-1.5 pl-3 border border-beige-200 transition-colors">
              <span className="text-base mr-2">{currentGroup.emoji || '👥'}</span>
              <select
                value={currentGroup.id}
                onChange={e => {
                  if (e.target.value === '__new__') {
                    onOpenCreateGroupModal();
                  } else if (e.target.value === '__join__') {
                    onOpenJoinGroupModal();
                  } else {
                    onSelectGroup(e.target.value);
                  }
                }}
                className="bg-transparent text-xs sm:text-sm font-bold text-slate-800 focus:outline-none cursor-pointer pr-2 appearance-none"
              >
                {groups.map(g => (
                  <option key={g.id} value={g.id} className="text-slate-800 py-1 font-semibold">
                    {g.name}
                  </option>
                ))}
                <option value="__join__" className="text-amber-800 font-bold">
                  🔑 Join Group with Code...
                </option>
                <option value="__new__" className="text-brand-600 font-bold">
                  + Create New Group...
                </option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* Center-Right: Currency, Language, Invite & Export Buttons */}
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {/* Currency Search Button */}
            <button
              onClick={onOpenCurrencyModal}
              title="Search Currency"
              className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-beige-50 hover:bg-beige-100 border border-beige-200 hover:border-beige-300 transition-all shadow-2xs"
            >
              <span className="text-sm">🪙</span>
              <span className="font-mono">{activeCurrency}</span>
              <span className="text-slate-400 font-mono hidden sm:inline">({currencySymbol})</span>
            </button>

            {/* Language Search Button */}
            <button
              onClick={onOpenLanguageModal}
              title="Change Language"
              className="flex items-center space-x-1 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-beige-50 hover:bg-beige-100 border border-beige-200 hover:border-beige-300 transition-all shadow-2xs"
            >
              <span className="text-sm">{currentLangObj.flag}</span>
              <span className="hidden md:inline">{currentLangObj.name}</span>
            </button>

            {/* Invite Group Button */}
            <button
              onClick={onOpenInviteModal}
              title="Invite Group Members"
              className="hidden lg:flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 transition-all shadow-2xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{getTranslation(activeLanguage, 'invite_members')}</span>
            </button>

            {/* Export Spreadsheet Button */}
            <button
              onClick={onOpenExportModal}
              title="Export as Spreadsheet"
              className="hidden md:flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{getTranslation(activeLanguage, 'export_spreadsheet')}</span>
            </button>

            {/* Scan Bill OCR Button */}
            <button
              onClick={onOpenScannerModal}
              className="flex items-center space-x-1.5 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-xs font-bold text-slate-800 bg-amber-400 hover:bg-amber-300 border border-amber-500/30 transition-all shadow-2xs"
            >
              <Camera className="w-4 h-4 text-slate-900" />
              <span className="hidden sm:inline">{getTranslation(activeLanguage, 'scan_receipt')}</span>
              <span className="sm:hidden">Scan</span>
            </button>

            {/* Add Expense Button */}
            <button
              onClick={onOpenAddExpenseModal}
              className="flex items-center space-x-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{getTranslation(activeLanguage, 'add_expense')}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
