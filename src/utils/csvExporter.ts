import { Expense, Group, Member } from '../types';
import { calculateBalances } from './debtSimplifier';
import { Settlement } from '../types';

export function exportGroupExpensesToCSV(
  group: Group,
  expenses: Expense[],
  settlements: Settlement[]
): void {
  const memberMap = new Map<string, string>();
  group.members.forEach(m => memberMap.set(m.id, m.name));

  const { balances, simplifiedDebts, totalSpending } = calculateBalances(
    group.members,
    expenses,
    settlements
  );

  let csvContent = '\uFEFF'; // UTF-8 BOM for Excel

  // Header Section
  csvContent += `BillSplit Expense Report - ${group.name}\n`;
  csvContent += `Generated On,${new Date().toLocaleString()}\n`;
  csvContent += `Total Group Spending,${group.currency} ${totalSpending.toFixed(2)}\n`;
  csvContent += `Total Expenses Count,${expenses.length}\n\n`;

  // Expenses Table
  csvContent += '--- EXPENSES BREAKDOWN ---\n';
  csvContent += [
    'Date',
    'Expense Description',
    'Category',
    'Total Amount',
    'Currency',
    'Paid By',
    'Payment Method (Paid Via)',
    'Payment Reference',
    'Split Type',
    'Split Among',
    'Per Person Share',
    'Notes / Details'
  ].map(h => `"${h}"`).join(',') + '\n';

  expenses.forEach(exp => {
    const payerName = memberMap.get(exp.paidByMemberId) || 'Unknown';
    const splitMembers = exp.splits.map(s => memberMap.get(s.memberId) || 'Unknown').join('; ');
    const shareDetails = exp.splits.map(s => `${memberMap.get(s.memberId)}: ${s.amount}`).join('; ');

    const row = [
      exp.date,
      `"${exp.title.replace(/"/g, '""')}"`,
      `"${exp.category}"`,
      exp.amount.toFixed(2),
      exp.currency,
      `"${payerName}"`,
      `"${exp.paymentMethod}"`,
      `"${exp.paymentReference || 'N/A'}"`,
      exp.splitType,
      `"${splitMembers}"`,
      `"${shareDetails}"`,
      `"${(exp.notes || '').replace(/"/g, '""')}"`
    ];

    csvContent += row.join(',') + '\n';
  });

  csvContent += '\n--- GROUP BALANCES SUMMARY ---\n';
  csvContent += ['Member Name', 'Total Paid Upfront', 'Total Share Owed', 'Net Balance', 'Status'].map(h => `"${h}"`).join(',') + '\n';

  group.members.forEach(m => {
    const b = balances.get(m.id);
    if (b) {
      const status = b.netBalance > 0.01 
        ? `Gets back ${b.netBalance.toFixed(2)}` 
        : b.netBalance < -0.01 
        ? `Owes ${Math.abs(b.netBalance).toFixed(2)}` 
        : 'Settled Up (₹0)';

      csvContent += [
        `"${m.name}"`,
        b.totalPaid.toFixed(2),
        b.totalOwed.toFixed(2),
        b.netBalance.toFixed(2),
        `"${status}"`
      ].join(',') + '\n';
    }
  });

  csvContent += '\n--- RECOMMENDED SETTLEMENTS (WHO PAYS WHOM) ---\n';
  csvContent += ['Payer (Owes)', 'Receiver (Gets Paid)', 'Amount', 'Currency'].map(h => `"${h}"`).join(',') + '\n';

  if (simplifiedDebts.length === 0) {
    csvContent += '"No pending settlements. Everyone is settled up!","","",""\n';
  } else {
    simplifiedDebts.forEach(debt => {
      const fromName = memberMap.get(debt.fromMemberId) || 'Unknown';
      const toName = memberMap.get(debt.toMemberId) || 'Unknown';
      csvContent += [
        `"${fromName}"`,
        `"${toName}"`,
        debt.amount.toFixed(2),
        debt.currency
      ].join(',') + '\n';
    });
  }

  // Trigger download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const sanitizedGroupName = group.name.replace(/[^a-zA-Z0-9_-]/g, '_');
  const dateStr = new Date().toISOString().split('T')[0];
  link.setAttribute('href', url);
  link.setAttribute('download', `BillSplit_${sanitizedGroupName}_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
