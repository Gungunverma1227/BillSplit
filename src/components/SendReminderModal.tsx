import React, { useState } from 'react';
import { X, MessageCircle, Copy, Check, Bell, Smartphone, Send, Sparkles } from 'lucide-react';
import { Member, Group } from '../types';
import { formatCurrency } from '../utils/currencyFormatter';
import { getTranslation } from '../data/languages';

interface SendReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  debtor: Member;
  creditor: Member;
  amount: number;
  group: Group;
  lang: string;
  onReminderSent?: (debtorId: string) => void;
}

export const SendReminderModal: React.FC<SendReminderModalProps> = ({
  isOpen,
  onClose,
  debtor,
  creditor,
  amount,
  group,
  lang,
  onReminderSent,
}) => {
  const [tone, setTone] = useState<'friendly' | 'hinglish' | 'polite'>('friendly');
  const [copied, setCopied] = useState(false);
  const [customNote, setCustomNote] = useState('');

  if (!isOpen) return null;

  const formattedAmount = formatCurrency(amount, group.currency);
  const upiInfo = creditor.upiId ? `\n💳 Pay directly via UPI: ${creditor.upiId}` : '';

  const messages = {
    friendly: `Hey ${debtor.name.split(' ')[0]}! 👋 Just a friendly reminder from BillSplit about ${formattedAmount} for "${group.name}".${upiInfo}\nWhenever you get a chance, thanks! 🙌`,
    hinglish: `Bhai ${debtor.name.split(' ')[0]}! 👋 "${group.name}" ka ${formattedAmount} ka hisaab pending hai BillSplit pe.${upiInfo}\nFree hoke bhej dio please! 🤝`,
    polite: `Hi ${debtor.name}, hope you're having a great week! Sharing a quick note regarding your pending balance of ${formattedAmount} for ${group.name}.${upiInfo}\nThank you!`,
  };

  const finalMessage = customNote ? `${messages[tone]}\nNote: ${customNote}` : messages[tone];

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(finalMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    if (onReminderSent) onReminderSent(debtor.id);
  };

  const handleWhatsAppSend = () => {
    let cleanPhone = debtor.phone ? debtor.phone.replace(/[^0-9]/g, '') : '';
    const waUrl = cleanPhone 
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(finalMessage)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(finalMessage)}`;

    window.open(waUrl, '_blank');
    if (onReminderSent) onReminderSent(debtor.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-white rounded-3xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col max-h-[90vh] animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-beige-200 bg-gradient-to-r from-amber-500 to-amber-600 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">
              <Bell className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {getTranslation(lang, 'send_reminder')}
              </h3>
              <p className="text-xs text-amber-100">
                Remind {debtor.name} to settle {formattedAmount}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-amber-100 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Debt Summary Banner */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img
                src={debtor.avatar}
                alt={debtor.name}
                className="w-11 h-11 rounded-full object-cover ring-2 ring-white shadow-2xs"
                onError={e => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <div>
                <p className="text-xs font-bold text-slate-800">{debtor.name}</p>
                <p className="text-xs text-slate-500">owes you in {group.name}</p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-lg font-black font-mono text-amber-900 block">
                {formattedAmount}
              </span>
              {creditor.upiId && (
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  UPI: {creditor.upiId}
                </span>
              )}
            </div>
          </div>

          {/* Tone Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Choose Reminder Tone</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'friendly', label: 'Friendly 😊' },
                { id: 'hinglish', label: 'Hinglish 🇮🇳' },
                { id: 'polite', label: 'Polite 🤝' },
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id as any)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    tone === t.id
                      ? 'bg-amber-500 text-white border-amber-600 shadow-2xs'
                      : 'bg-beige-50 text-slate-700 border-beige-200 hover:bg-beige-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Message Preview */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Generated Message Preview
            </label>
            <div className="p-3.5 rounded-2xl bg-beige-50 border border-beige-200 text-xs text-slate-800 font-sans leading-relaxed whitespace-pre-line shadow-2xs">
              {finalMessage}
            </div>
          </div>

          {/* Optional Note */}
          <div>
            <input
              type="text"
              placeholder="Add optional note (e.g. 'From Goa Seafood dinner')"
              value={customNote}
              onChange={e => setCustomNote(e.target.value)}
              className="w-full text-xs bg-white border border-beige-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleWhatsAppSend}
              className="flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send via WhatsApp</span>
            </button>

            <button
              onClick={handleCopyMessage}
              className="flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-beige-100 hover:bg-beige-200/80 text-slate-800 text-xs font-bold border border-beige-300 transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-600" />
                  <span>Copy Message Text</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-beige-200 bg-beige-50 flex items-center justify-between text-xs text-slate-500">
          <span>Direct notification link with payment details</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
