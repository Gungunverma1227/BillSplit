import React, { useState, useMemo } from 'react';
import { Search, X, Check, Languages } from 'lucide-react';
import { LANGUAGES, getTranslation } from '../data/languages';
import { LanguageItem } from '../types';

interface LanguageSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeLanguage: string;
  onSelectLanguage: (code: string) => void;
}

export const LanguageSearchModal: React.FC<LanguageSearchModalProps> = ({
  isOpen,
  onClose,
  activeLanguage,
  onSelectLanguage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLanguages = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      l =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white rounded-2xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col max-h-[80vh] animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-beige-200 bg-beige-50 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                {getTranslation(activeLanguage, 'choose_language')}
              </h3>
              <p className="text-xs text-slate-500">
                Switch app language / भाषा बदलें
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

        {/* Search Bar */}
        <div className="p-4 border-b border-beige-200 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={getTranslation(activeLanguage, 'search_language')}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-beige-50 border border-beige-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-slate-800 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Languages List */}
        <div className="flex-1 overflow-y-auto p-3 divide-y divide-beige-100">
          {filteredLanguages.map(lang => {
            const isSelected = activeLanguage.toLowerCase() === lang.code.toLowerCase();
            return (
              <button
                key={lang.code}
                onClick={() => {
                  onSelectLanguage(lang.code);
                  onClose();
                }}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl transition-all text-left ${
                  isSelected
                    ? 'bg-amber-50/80 text-amber-950 font-semibold border border-amber-200/80'
                    : 'hover:bg-beige-50 text-slate-700'
                }`}
              >
                <div className="flex items-center space-x-3.5">
                  <span className="text-2xl leading-none">{lang.flag}</span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{lang.nativeName}</p>
                    <p className="text-xs text-slate-500">{lang.name}</p>
                  </div>
                </div>

                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center shadow-sm">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
