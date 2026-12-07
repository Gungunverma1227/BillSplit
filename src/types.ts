export type PaymentMethod = 
  | 'UPI (GPay / PhonePe / Paytm)'
  | 'Credit Card'
  | 'Debit Card'
  | 'Cash'
  | 'Net Banking'
  | 'Apple Pay'
  | 'Other';

export interface Member {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  upiId?: string;
  avatar: string;
  color: string;
}

export interface SplitShare {
  memberId: string;
  amount: number;
  percentage?: number;
  shares?: number;
  paid: boolean;
}

export interface ExpenseItem {
  id: string;
  title: string;
  price: number;
  assignedMemberIds: string[];
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  currency: string;
  category: 'Food & Drinks' | 'Groceries' | 'Rent & Utilities' | 'Travel & Transport' | 'Entertainment' | 'Shopping' | 'Health' | 'General';
  paidByMemberId: string;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  date: string;
  splitType: 'equal' | 'exact' | 'percentage' | 'itemized';
  splits: SplitShare[];
  scannedReceiptUrl?: string;
  receiptItems?: ExpenseItem[];
  notes?: string;
  settled?: boolean;
}

export interface Group {
  id: string;
  name: string;
  category: 'Trip' | 'Home / Flat' | 'Couple' | 'Project / Team' | 'Other';
  emoji: string;
  coverColor: string;
  members: Member[];
  inviteCode: string;
  currency: string;
  createdDate: string;
}

export interface DebtRelation {
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  currency: string;
}

export interface Settlement {
  id: string;
  groupId: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  currency: string;
  date: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface CurrencyItem {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  country: string;
}

export interface LanguageItem {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}
