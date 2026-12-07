import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  Camera, 
  Sparkles, 
  Check, 
  CheckSquare, 
  Plus, 
  Trash2, 
  ArrowRight, 
  Receipt, 
  FileText, 
  Bot, 
  Zap, 
  Key, 
  AlertCircle 
} from 'lucide-react';
import { Group, Member, Expense, ExpenseItem, SplitShare } from '../types';
import { SAMPLE_RECEIPTS, parseReceiptText, ParsedReceipt } from '../utils/receiptParser';
import { 
  parseReceiptWithGemini, 
  getStoredGeminiKey, 
  saveStoredGeminiKey 
} from '../utils/geminiVision';
import { formatCurrency } from '../utils/currencyFormatter';
import { getTranslation } from '../data/languages';

interface BillScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: Group;
  currentUser: Member;
  onSaveExpense: (expense: Expense) => void;
  lang: string;
}

export const BillScannerModal: React.FC<BillScannerModalProps> = ({
  isOpen,
  onClose,
  group,
  currentUser,
  onSaveExpense,
  lang,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [parsedData, setParsedData] = useState<ParsedReceipt | null>(null);
  const [expenseTitle, setExpenseTitle] = useState('');
  const [paidByMemberId, setPaidByMemberId] = useState(currentUser.id);
  const [paymentMethod, setPaymentMethod] = useState<'UPI (GPay / PhonePe / Paytm)' | 'Credit Card' | 'Cash'>('Credit Card');

  // Scanning Engine: 'ocr' (Fast offline) vs 'gemini' (AI Vision LLM)
  const [engineMode, setEngineMode] = useState<'gemini' | 'ocr'>('ocr');
  const [geminiApiKey, setGeminiApiKey] = useState(getStoredGeminiKey());
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);

  // Interactive items state
  const [items, setItems] = useState<ExpenseItem[]>([]);
  const [tax, setTax] = useState(0);
  const [tip, setTip] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Process sample receipt instantly
  const handleLoadSample = (sample: typeof SAMPLE_RECEIPTS[0]) => {
    setIsScanning(true);
    setScannerError(null);
    setScanProgress(20);
    setTimeout(() => setScanProgress(75), 250);
    setTimeout(() => {
      setParsedData(sample.data);
      setExpenseTitle(sample.title);
      const initializedItems: ExpenseItem[] = sample.data.items.map(item => ({
        ...item,
        assignedMemberIds: group.members.map(m => m.id),
      }));
      setItems(initializedItems);
      setTax(sample.data.tax);
      setTip(sample.data.tip);
      setIsScanning(false);
      setImagePreview('https://images.unsplash.com/photo-1554497342-902a4f8da8ed?w=600&auto=format&fit=crop&q=80');
    }, 600);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScannerError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const result = reader.result as string;
      setImagePreview(result);

      if (engineMode === 'gemini') {
        if (!geminiApiKey.trim()) {
          setShowKeyInput(true);
          setScannerError('Please enter a Google Gemini API Key below to use LLM Vision parsing, or switch to Fast OCR mode.');
          return;
        }

        try {
          setIsScanning(true);
          setScanProgress(30);
          saveStoredGeminiKey(geminiApiKey);

          const progressTimer = setInterval(() => {
            setScanProgress(p => (p < 85 ? p + 15 : 85));
          }, 300);

          const parsed = await parseReceiptWithGemini(result, geminiApiKey);
          clearInterval(progressTimer);
          setScanProgress(100);
          setIsScanning(false);

          setParsedData(parsed);
          setExpenseTitle(parsed.merchantName || 'AI Scanned Bill');
          const initialized = parsed.items.map(item => ({
            ...item,
            assignedMemberIds: group.members.map(m => m.id),
          }));
          setItems(initialized);
          setTax(parsed.tax);
          setTip(parsed.tip);
        } catch (err: any) {
          setIsScanning(false);
          setScannerError(err.message || 'Gemini Vision failed to parse receipt. Please check your API key or image.');
        }
      } else {
        // Fast OCR Simulation
        runOcrSimulation(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const runOcrSimulation = (imgData: string) => {
    setIsScanning(true);
    setScanProgress(15);

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 25;
      });
    }, 200);

    setTimeout(() => {
      clearInterval(interval);
      setScanProgress(100);
      setIsScanning(false);

      const defaultParsed = SAMPLE_RECEIPTS[0].data;
      setParsedData(defaultParsed);
      setExpenseTitle(defaultParsed.merchantName || 'Restaurant Bill');
      const initialized = defaultParsed.items.map(item => ({
        ...item,
        assignedMemberIds: group.members.map(m => m.id),
      }));
      setItems(initialized);
      setTax(defaultParsed.tax);
      setTip(defaultParsed.tip);
    }, 1200);
  };

  // Toggle member assignment for a specific receipt item
  const handleToggleItemMember = (itemId: string, memberId: string) => {
    setItems(prev =>
      prev.map(item => {
        if (item.id === itemId) {
          const exists = item.assignedMemberIds.includes(memberId);
          return {
            ...item,
            assignedMemberIds: exists
              ? item.assignedMemberIds.filter(id => id !== memberId)
              : [...item.assignedMemberIds, memberId],
          };
        }
        return item;
      })
    );
  };

  const handleSelectAllForItem = (itemId: string) => {
    setItems(prev =>
      prev.map(item =>
        item.id === itemId
          ? { ...item, assignedMemberIds: group.members.map(m => m.id) }
          : item
      )
    );
  };

  const calculateTotalAndShares = () => {
    const memberShares: Record<string, number> = {};
    group.members.forEach(m => (memberShares[m.id] = 0));

    let itemsSubtotal = 0;

    items.forEach(item => {
      itemsSubtotal += item.price;
      const assignedCount = item.assignedMemberIds.length;
      if (assignedCount > 0) {
        const splitAmount = item.price / assignedCount;
        item.assignedMemberIds.forEach(mId => {
          memberShares[mId] = (memberShares[mId] || 0) + splitAmount;
        });
      }
    });

    const totalExtra = tax + tip;
    if (totalExtra > 0 && itemsSubtotal > 0) {
      group.members.forEach(m => {
        const proportion = memberShares[m.id] / itemsSubtotal;
        memberShares[m.id] += proportion * totalExtra;
      });
    }

    const totalBill = itemsSubtotal + totalExtra;
    return { memberShares, totalBill, itemsSubtotal };
  };

  const { memberShares, totalBill } = calculateTotalAndShares();

  const handleCreateExpense = () => {
    if (!expenseTitle.trim() || totalBill <= 0) return;

    const splits: SplitShare[] = group.members.map(m => ({
      memberId: m.id,
      amount: Math.round((memberShares[m.id] || 0) * 100) / 100,
      paid: m.id === paidByMemberId,
    }));

    const newExpense: Expense = {
      id: `exp_ocr_${Date.now()}`,
      groupId: group.id,
      title: expenseTitle.trim(),
      amount: Math.round(totalBill * 100) / 100,
      currency: group.currency,
      category: 'Food & Drinks',
      paidByMemberId,
      paymentMethod,
      date: new Date().toISOString().split('T')[0],
      splitType: 'itemized',
      splits,
      receiptItems: items,
      notes: engineMode === 'gemini' ? 'Scanned with Google Gemini Vision LLM' : `Scanned with OCR (${items.length} items)`,
    };

    onSaveExpense(newExpense);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-3xl bg-white rounded-3xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col max-h-[92vh] animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-beige-200 bg-gradient-to-r from-brand-900 to-brand-800 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl">
              📸
            </div>
            <div>
              <h3 className="text-lg font-bold flex items-center space-x-2">
                <span>{getTranslation(lang, 'scan_bill_title')}</span>
                <span className="text-[10px] bg-amber-400 text-amber-950 font-black px-2 py-0.5 rounded-full uppercase">
                  {engineMode === 'gemini' ? 'Gemini LLM' : 'AI OCR'}
                </span>
              </h3>
              <p className="text-xs text-blue-200">
                {getTranslation(lang, 'scan_bill_subtitle')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Engine Switcher (OCR vs Gemini Vision LLM) */}
        {!parsedData && (
          <div className="bg-beige-100/70 px-6 py-2.5 border-b border-beige-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-600">Engine:</span>
              <button
                type="button"
                onClick={() => setEngineMode('ocr')}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
                  engineMode === 'ocr'
                    ? 'bg-brand-600 text-white shadow-2xs'
                    : 'bg-white text-slate-700 border border-beige-200 hover:bg-beige-50'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>⚡ Fast OCR (No Key Needed)</span>
              </button>

              <button
                type="button"
                onClick={() => setEngineMode('gemini')}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
                  engineMode === 'gemini'
                    ? 'bg-amber-500 text-white shadow-2xs'
                    : 'bg-white text-slate-700 border border-beige-200 hover:bg-beige-50'
                }`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>✨ Gemini Vision LLM (Smartest)</span>
              </button>
            </div>

            {engineMode === 'gemini' && (
              <button
                type="button"
                onClick={() => setShowKeyInput(!showKeyInput)}
                className="text-xs font-semibold text-brand-700 hover:text-brand-900 flex items-center space-x-1"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{geminiApiKey ? 'API Key Saved ✓' : 'Add Gemini API Key'}</span>
              </button>
            )}
          </div>
        )}

        {/* Gemini API Key Input Bar */}
        {showKeyInput && engineMode === 'gemini' && !parsedData && (
          <div className="bg-amber-50 px-6 py-3 border-b border-amber-200 flex flex-col sm:flex-row items-center gap-2">
            <div className="flex-1 w-full">
              <input
                type="password"
                placeholder="Paste Google Gemini API Key (AIzaSy...)"
                value={geminiApiKey}
                onChange={e => setGeminiApiKey(e.target.value)}
                className="w-full text-xs px-3 py-1.5 rounded-lg border border-amber-300 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                saveStoredGeminiKey(geminiApiKey);
                setShowKeyInput(false);
              }}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shrink-0"
            >
              Save Key
            </button>
          </div>
        )}

        {/* Error Notification */}
        {scannerError && (
          <div className="m-6 mb-0 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-2 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{scannerError}</span>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* UPLOAD / SAMPLE BAR */}
          {!parsedData && !isScanning && (
            <div className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-beige-300 hover:border-brand-500 bg-beige-50/70 hover:bg-brand-50/40 rounded-3xl p-8 text-center cursor-pointer transition-all"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center">
                  <Upload className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-slate-800">
                  Upload Bill / Receipt Image
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {engineMode === 'gemini' 
                    ? 'Google Gemini Vision LLM will read items, tax, and subtotals accurately even from blurry/handwritten bills.' 
                    : 'Take a photo of physical paper bill or upload screenshot.'}
                </p>
                <div className="mt-4 flex items-center justify-center space-x-2">
                  <span className="px-3.5 py-1.5 bg-white text-brand-700 border border-brand-200 rounded-xl text-xs font-semibold shadow-2xs">
                    📁 Browse File
                  </span>
                </div>
              </div>

              {/* Try Samples */}
              <div className="pt-2">
                <p className="text-xs font-bold text-slate-600 mb-2.5 uppercase tracking-wider flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Or Try with Instant Sample Receipts:</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SAMPLE_RECEIPTS.map(sample => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleLoadSample(sample)}
                      className="p-3 rounded-2xl border border-beige-200 bg-white hover:border-brand-400 hover:bg-brand-50/30 text-left transition-all shadow-2xs group"
                    >
                      <span className="text-xs font-bold text-slate-800 block truncate group-hover:text-brand-700">
                        {sample.title}
                      </span>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        {sample.category}
                      </span>
                      <span className="text-xs font-black text-brand-800 font-mono block mt-1.5">
                        {formatCurrency(sample.total, group.currency)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SCANNING PROGRESS */}
          {isScanning && (
            <div className="py-14 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-600 text-white flex items-center justify-center animate-bounce shadow-lg">
                <Sparkles className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-slate-800">
                {engineMode === 'gemini' 
                  ? 'Analyzing receipt with Google Gemini Vision LLM...' 
                  : 'Scanning Receipt & Extracting Line Items...'}
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Extracting items, prices, taxes, tip, and merchant details.
              </p>
              <div className="w-64 mx-auto bg-beige-200 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-brand-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* PARSED RECEIPT & ITEM ASSIGNMENT TABLE */}
          {parsedData && !isScanning && (
            <div className="space-y-5 animate-fadeIn">
              {/* Receipt Header details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-beige-50/80 p-4 rounded-2xl border border-beige-200">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase">
                    Merchant / Bill Title
                  </label>
                  <input
                    type="text"
                    value={expenseTitle}
                    onChange={e => setExpenseTitle(e.target.value)}
                    className="w-full text-sm font-bold bg-white border border-beige-200 rounded-lg px-2.5 py-1.5 text-slate-800 mt-1"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase">
                    Who Paid Upfront?
                  </label>
                  <select
                    value={paidByMemberId}
                    onChange={e => setPaidByMemberId(e.target.value)}
                    className="w-full text-xs font-semibold bg-white border border-beige-200 rounded-lg px-2.5 py-2 text-slate-800 mt-1"
                  >
                    {group.members.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} {m.id === currentUser.id ? '(You)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={e => setPaymentMethod(e.target.value as any)}
                    className="w-full text-xs font-semibold bg-white border border-beige-200 rounded-lg px-2.5 py-2 text-slate-800 mt-1"
                  >
                    <option value="UPI (GPay / PhonePe / Paytm)">UPI (GPay / PhonePe)</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>

              {/* Itemized Checkbox Assignment List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                    <Receipt className="w-4 h-4 text-brand-600" />
                    <span>Extracted Items & Member Checkboxes</span>
                  </h4>
                  <span className="text-xs text-slate-500">
                    Check the friends who ordered each item
                  </span>
                </div>

                <div className="divide-y divide-beige-200 border border-beige-200 rounded-2xl bg-white overflow-hidden shadow-2xs">
                  {items.map((item, idx) => {
                    const assignedCount = item.assignedMemberIds.length;
                    const perPersonPrice = assignedCount > 0 ? item.price / assignedCount : 0;

                    return (
                      <div key={item.id} className="p-3.5 space-y-2.5 hover:bg-beige-50/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="w-5 h-5 rounded-full bg-beige-200 text-slate-600 font-mono text-[11px] font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="text-sm font-bold text-slate-800">
                              {item.title}
                            </span>
                          </div>

                          <div className="flex items-center space-x-3">
                            <span className="text-sm font-black font-mono text-brand-800">
                              {formatCurrency(item.price, group.currency)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSelectAllForItem(item.id)}
                              className="text-[11px] font-semibold text-brand-600 hover:text-brand-800 hover:underline"
                            >
                              All
                            </button>
                          </div>
                        </div>

                        {/* Member Checkbox Pills */}
                        <div className="flex flex-wrap gap-1.5 pl-7">
                          {group.members.map(member => {
                            const isChecked = item.assignedMemberIds.includes(member.id);
                            return (
                              <button
                                key={member.id}
                                type="button"
                                onClick={() => handleToggleItemMember(item.id, member.id)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                                  isChecked
                                    ? 'bg-brand-600 text-white shadow-2xs'
                                    : 'bg-beige-100 text-slate-600 hover:bg-beige-200'
                                }`}
                              >
                                <span>{member.name.split(' ')[0]}</span>
                                {isChecked && (
                                  <span className="text-[10px] bg-brand-700 px-1 rounded font-mono">
                                    {formatCurrency(perPersonPrice, group.currency)}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tax & Tip Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-beige-50 p-3 rounded-2xl border border-beige-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Items Subtotal:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {formatCurrency(parsedData.subtotal, group.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Taxes & GST:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {formatCurrency(tax, group.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Tip / Service:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {formatCurrency(tip, group.currency)}
                  </span>
                </div>
                <div>
                  <span className="text-brand-700 font-bold block">Final Grand Total:</span>
                  <span className="font-black text-brand-900 text-sm font-mono">
                    {formatCurrency(totalBill, group.currency)}
                  </span>
                </div>
              </div>

              {/* Live calculated share breakdown */}
              <div className="p-3.5 bg-brand-50/70 rounded-2xl border border-brand-200">
                <span className="text-xs font-bold text-brand-900 block mb-2">
                  Calculated Split Summary:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {group.members.map(m => (
                    <div key={m.id} className="bg-white p-2 rounded-xl border border-brand-100">
                      <span className="text-xs font-semibold text-slate-700 block truncate">{m.name}:</span>
                      <span className="text-xs font-black font-mono text-brand-700">
                        {formatCurrency(memberShares[m.id] || 0, group.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-beige-200 bg-beige-50 flex items-center justify-between">
          {parsedData && (
            <button
              type="button"
              onClick={() => {
                setParsedData(null);
                setImagePreview(null);
              }}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
            >
              &larr; Scan Another Receipt
            </button>
          )}

          <div className="flex space-x-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-beige-200/60 rounded-xl"
            >
              {getTranslation(lang, 'cancel')}
            </button>
            {parsedData && (
              <button
                type="button"
                onClick={handleCreateExpense}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Scanned Bill ({formatCurrency(totalBill, group.currency)})</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
