import { getCurrencySymbol } from '../data/currencies';

export function formatCurrency(amount: number, currencyCode: string = 'INR'): string {
  const symbol = getCurrencySymbol(currencyCode);
  
  // Format with localized thousands separator
  const formattedNumber = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  const sign = amount < 0 ? '-' : '';
  return `${sign}${symbol}${formattedNumber}`;
}
