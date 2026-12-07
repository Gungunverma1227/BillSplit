import React from 'react';
import { X, Download, FileSpreadsheet, Check, Printer, FileText } from 'lucide-react';
import { Group, Expense, Settlement } from '../types';
import { exportGroupExpensesToCSV } from '../utils/csvExporter';
import { formatCurrency } from '../utils/currencyFormatter';
import { getTranslation } from '../data/languages';

interface SpreadsheetExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: Group;
  expenses: Expense[];
  settlements: Settlement[];
  lang: string;
}

export const SpreadsheetExportModal: React.FC<SpreadsheetExportModalProps> = ({
  isOpen,
  onClose,
  group,
  expenses,
  settlements,
  lang,
}) => {
  if (!isOpen) return null;

  const handleExportCSV = () => {
    exportGroupExpensesToCSV(group, expenses, settlements);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-4xl bg-white rounded-3xl shadow-elevated border border-beige-200 overflow-hidden flex flex-col max-h-[90vh] animate-scaleUp"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-beige-200 bg-gradient-to-r from-emerald-800 to-teal-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl">
              <FileSpreadsheet className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {getTranslation(lang, 'export_title')}
              </h3>
              <p className="text-xs text-emerald-200">
                Download itemized Excel / Google Sheets CSV or print report
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body with Table Preview */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Spreadsheet Preview ({expenses.length} Records)
            </span>
            <span className="text-xs text-slate-500">
              Compatible with Microsoft Excel, Google Sheets, Numbers & LibreOffice
            </span>
          </div>

          <div className="border border-beige-200 rounded-2xl overflow-x-auto shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-beige-100/80 text-slate-700 font-bold border-b border-beige-200">
                <tr>
                  <th className="py-2.5 px-3 whitespace-nowrap">Date</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Description</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Category</th>
                  <th className="py-2.5 px-3 whitespace-nowrap text-right">Amount</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Paid By</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Payment Source</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Split Between</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100 bg-white">
                {expenses.slice(0, 8).map(exp => {
                  const payer = group.members.find(m => m.id === exp.paidByMemberId);
                  return (
                    <tr key={exp.id} className="hover:bg-beige-50/60 transition-colors">
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono text-slate-500">{exp.date}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{exp.title}</td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{exp.category}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 text-right whitespace-nowrap">
                        {formatCurrency(exp.amount, exp.currency)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{payer?.name || 'Unknown'}</td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-beige-100 text-[11px] font-semibold">
                          {exp.paymentMethod.split(' ')[0]}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                        {exp.splits.length} members
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {expenses.length > 8 && (
            <p className="text-[11px] text-slate-400 text-center italic">
              Showing first 8 items in preview. Download full file to see all {expenses.length} records.
            </p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-beige-200 bg-beige-50 flex items-center justify-between">
          <button
            onClick={handlePrint}
            className="px-4 py-2 border border-beige-300 text-slate-700 hover:bg-beige-200/60 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Print Report</span>
          </button>

          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-beige-200/60 rounded-xl"
            >
              Close
            </button>
            <button
              onClick={handleExportCSV}
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>{getTranslation(lang, 'download_csv')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
