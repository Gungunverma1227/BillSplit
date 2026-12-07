import { Expense, Settlement, Member, DebtRelation } from '../types';

export interface MemberBalance {
  member: Member;
  totalPaid: number;
  totalOwed: number;
  netBalance: number; // Positive = gets back money, Negative = owes money
}

export function calculateBalances(
  members: Member[],
  expenses: Expense[],
  settlements: Settlement[]
): {
  balances: Map<string, MemberBalance>;
  totalSpending: number;
  simplifiedDebts: DebtRelation[];
} {
  const balanceMap = new Map<string, MemberBalance>();

  members.forEach(member => {
    balanceMap.set(member.id, {
      member,
      totalPaid: 0,
      totalOwed: 0,
      netBalance: 0,
    });
  });

  let totalSpending = 0;

  // 1. Process Expenses
  expenses.forEach(exp => {
    totalSpending += exp.amount;

    // Credit the payer
    const payer = balanceMap.get(exp.paidByMemberId);
    if (payer) {
      payer.totalPaid += exp.amount;
      payer.netBalance += exp.amount;
    }

    // Debit the members who split
    exp.splits.forEach(split => {
      const debtor = balanceMap.get(split.memberId);
      if (debtor) {
        debtor.totalOwed += split.amount;
        debtor.netBalance -= split.amount;
      }
    });
  });

  // 2. Process Settlements (person A paid person B directly)
  settlements.forEach(stl => {
    const fromMember = balanceMap.get(stl.fromMemberId);
    const toMember = balanceMap.get(stl.toMemberId);

    if (fromMember) {
      // From member paid, so their debt decreases (netBalance increases)
      fromMember.netBalance += stl.amount;
    }
    if (toMember) {
      // To member received, so what they are owed decreases (netBalance decreases)
      toMember.netBalance -= stl.amount;
    }
  });

  // 3. Debt Simplification Algorithm (Minimizing Cash Flow)
  // Separate into debtors (netBalance < -0.01) and creditors (netBalance > 0.01)
  const debtors: { id: string; amount: number }[] = [];
  const creditors: { id: string; amount: number }[] = [];

  balanceMap.forEach((val, id) => {
    // Round to 2 decimal places to avoid float precision issues
    const rounded = Math.round(val.netBalance * 100) / 100;
    val.netBalance = rounded;
    if (rounded < -0.01) {
      debtors.push({ id, amount: -rounded });
    } else if (rounded > 0.01) {
      creditors.push({ id, amount: rounded });
    }
  });

  const simplifiedDebts: DebtRelation[] = [];
  let dIdx = 0;
  let cIdx = 0;

  while (dIdx < debtors.length && cIdx < creditors.length) {
    const debtor = debtors[dIdx];
    const creditor = creditors[cIdx];

    const settledAmount = Math.min(debtor.amount, creditor.amount);

    if (settledAmount > 0.01) {
      simplifiedDebts.push({
        fromMemberId: debtor.id,
        toMemberId: creditor.id,
        amount: Math.round(settledAmount * 100) / 100,
        currency: expenses[0]?.currency || 'INR',
      });
    }

    debtor.amount -= settledAmount;
    creditor.amount -= settledAmount;

    if (debtor.amount < 0.01) {
      dIdx++;
    }
    if (creditor.amount < 0.01) {
      cIdx++;
    }
  }

  return {
    balances: balanceMap,
    totalSpending,
    simplifiedDebts,
  };
}
