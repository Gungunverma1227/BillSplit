import { Group, Expense, Settlement, Member } from '../types';
import { INITIAL_GROUPS, INITIAL_EXPENSES, INITIAL_SETTLEMENTS, CURRENT_USER } from '../data/sampleData';

const STORAGE_KEYS = {
  GROUPS: 'billsplit_groups_v1',
  EXPENSES: 'billsplit_expenses_v1',
  SETTLEMENTS: 'billsplit_settlements_v1',
  CURRENT_GROUP_ID: 'billsplit_current_group_id_v1',
  ACTIVE_CURRENCY: 'billsplit_active_currency_v1',
  ACTIVE_LANGUAGE: 'billsplit_active_lang_v1',
};

export function loadStoredData(): {
  groups: Group[];
  expenses: Expense[];
  settlements: Settlement[];
  currentGroupId: string;
  activeCurrency: string;
  activeLanguage: string;
} {
  try {
    const rawGroups = localStorage.getItem(STORAGE_KEYS.GROUPS);
    const rawExpenses = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    const rawSettlements = localStorage.getItem(STORAGE_KEYS.SETTLEMENTS);
    const rawCurrentGroupId = localStorage.getItem(STORAGE_KEYS.CURRENT_GROUP_ID);
    const rawCurrency = localStorage.getItem(STORAGE_KEYS.ACTIVE_CURRENCY);
    const rawLang = localStorage.getItem(STORAGE_KEYS.ACTIVE_LANGUAGE);

    const loadedGroups: Group[] = rawGroups ? JSON.parse(rawGroups) : INITIAL_GROUPS;
    const loadedExpenses: Expense[] = rawExpenses ? JSON.parse(rawExpenses) : INITIAL_EXPENSES;
    const loadedSettlements: Settlement[] = rawSettlements ? JSON.parse(rawSettlements) : INITIAL_SETTLEMENTS;

    // Ensure the default owner usr_me is always updated to Gungun
    const groups: Group[] = loadedGroups.map(g => ({
      ...g,
      members: g.members.map(m =>
        m.id === 'usr_me' || m.name.toLowerCase().includes('rahul')
          ? { ...m, ...CURRENT_USER, id: 'usr_me' }
          : m
      )
    }));

    const settlements: Settlement[] = loadedSettlements.map(s => ({
      ...s,
      notes: s.notes ? s.notes.replace(/rahul/gi, 'gungun') : s.notes
    }));

    const expenses: Expense[] = loadedExpenses;

    const currentGroupId = rawCurrentGroupId && groups.some(g => g.id === rawCurrentGroupId)
      ? rawCurrentGroupId
      : groups[0]?.id || 'grp_goa';

    const activeCurrency = rawCurrency || 'INR';
    const activeLanguage = rawLang || 'en';

    return {
      groups,
      expenses,
      settlements,
      currentGroupId,
      activeCurrency,
      activeLanguage,
    };
  } catch (err) {
    console.error('Failed to load from localStorage:', err);
    return {
      groups: INITIAL_GROUPS,
      expenses: INITIAL_EXPENSES,
      settlements: INITIAL_SETTLEMENTS,
      currentGroupId: INITIAL_GROUPS[0].id,
      activeCurrency: 'INR',
      activeLanguage: 'en',
    };
  }
}

export function saveGroups(groups: Group[]) {
  localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
}

export function saveExpenses(expenses: Expense[]) {
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
}

export function saveSettlements(settlements: Settlement[]) {
  localStorage.setItem(STORAGE_KEYS.SETTLEMENTS, JSON.stringify(settlements));
}

export function saveCurrentGroupId(id: string) {
  localStorage.setItem(STORAGE_KEYS.CURRENT_GROUP_ID, id);
}

export function saveActiveCurrency(currency: string) {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_CURRENCY, currency);
}

export function saveActiveLanguage(lang: string) {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_LANGUAGE, lang);
}
