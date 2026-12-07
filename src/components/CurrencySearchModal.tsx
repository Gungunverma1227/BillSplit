import React, { useState, useMemo } from 'react';
import { Search, X, Check, Globe } from 'lucide-react';
import { CURRENCIES } from '../data/currencies';
import { CurrencyItem } from '../types';
import { getTranslation } from '../data/languages';

interface CurrencySearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCurrency: string;
  onSelectCurrency: (code: string) => void;
  lang: string;
}

export const CurrencySearchModal: React.FC<CurrencySearchModalProps> = ({
  isOpen,
  onClose,
  activeCurrency,
  onSelectCurrency,
  lang,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCurrencies = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return CURRENCIES;
    return CURRENCIES.filter(
      c =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.symbol.includes(q)
    );
  }, [searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-white rounded-2xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col max-h-[85vh] animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-beige-200 bg-beige-50 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center border border-brand-100">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                {getTranslation(lang, 'choose_currency')}
              </h3>
              <p className="text-xs text-slate-500">
                {CURRENCIES.length} world currencies supported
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

        {/* Search Input */}
        <div className="p-4 border-b border-beige-200 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={getTranslation(lang, 'search_placeholder')}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-beige-50 border border-beige-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-slate-800 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 px-1 py-0.5 rounded"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Currency List */}
        <div className="flex-1 overflow-y-auto p-3 divide-y divide-beige-100">
          {filteredCurrencies.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <p className="text-sm">No currencies matching "{searchQuery}"</p>
            </div>
          ) : (
            filteredCurrencies.map(currency => {
              const isSelected = activeCurrency.toUpperCase() === currency.code.toUpperCase();
              return (
                <button
                  key={currency.code}
                  onClick={() => {
                    onSelectCurrency(currency.code);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left ${
                    isSelected
                      ? 'bg-brand-50 text-brand-900 font-semibold'
                      : 'hover:bg-beige-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-3.5">
                    <span className="text-2xl leading-none">{currency.flag}</span>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-slate-900">{currency.code}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded bg-beige-200/80 font-mono text-slate-700">
                          {currency.symbol}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {currency.name} &bull; {currency.country}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center shadow-sm">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-beige-200 bg-beige-50/70 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-beige-200/60 rounded-lg transition-colors"
          >
            {getTranslation(lang, 'cancel')}
          </button>
        </div>
      </div>
    </div>
  );
};
