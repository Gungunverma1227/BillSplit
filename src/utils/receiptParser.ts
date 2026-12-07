import { ExpenseItem } from '../types';

export interface ParsedReceipt {
  merchantName: string;
  date: string;
  items: ExpenseItem[];
  subtotal: number;
  tax: number;
  tip: number;
  total: number;
  rawText?: string;
}

export const SAMPLE_RECEIPTS: {
  id: string;
  title: string;
  category: string;
  total: number;
  currency: string;
  data: ParsedReceipt;
  imagePlaceholder: string;
}[] = [
  {
    id: 'sample_italian',
    title: 'Trattoria Bella Napoli (Dinner)',
    category: 'Food & Drinks',
    total: 3850,
    currency: 'INR',
    imagePlaceholder: '🍕 Trattoria Bella Napoli — Table 4 Receipt',
    data: {
      merchantName: 'Trattoria Bella Napoli',
      date: '2026-11-18',
      subtotal: 3350,
      tax: 300,
      tip: 200,
      total: 3850,
      items: [
        { id: 'item_it_1', title: 'Woodfired Truffle Mushroom Pizza', price: 950, assignedMemberIds: [] },
        { id: 'item_it_2', title: 'Penne Alla Vodka Pasta', price: 750, assignedMemberIds: [] },
        { id: 'item_it_3', title: 'Crispy Calamari & Garlic Aioli', price: 650, assignedMemberIds: [] },
        { id: 'item_it_4', title: 'Classic Tiramisu & Espresso', price: 450, assignedMemberIds: [] },
        { id: 'item_it_5', title: '2x Italian Soda & Mineral Water', price: 550, assignedMemberIds: [] },
        { id: 'item_it_6', title: 'GST & Service Charge (5%)', price: 500, assignedMemberIds: [] },
      ]
    }
  },
  {
    id: 'sample_groceries',
    title: 'Nature’s Basket Supermarket',
    category: 'Groceries',
    total: 2480,
    currency: 'INR',
    imagePlaceholder: '🛒 Nature’s Basket — Supermarket Receipt',
    data: {
      merchantName: 'Nature’s Basket Gourmet',
      date: '2026-11-17',
      subtotal: 2360,
      tax: 120,
      tip: 0,
      total: 2480,
      items: [
        { id: 'item_gr_1', title: 'Farm Fresh Organic Milk & Greek Yogurt', price: 340, assignedMemberIds: [] },
        { id: 'item_gr_2', title: 'Artisan Sourdough Loaf & Butter', price: 390, assignedMemberIds: [] },
        { id: 'item_gr_3', title: 'Avocados, Cherry Tomatoes & Greens', price: 520, assignedMemberIds: [] },
        { id: 'item_gr_4', title: 'Imported Dark Roast Coffee Beans', price: 680, assignedMemberIds: [] },
        { id: 'item_gr_5', title: 'Granola & Almond Milk', price: 430, assignedMemberIds: [] },
        { id: 'item_gr_6', title: 'Eco Bag & Taxes', price: 120, assignedMemberIds: [] },
      ]
    }
  },
  {
    id: 'sample_cafe',
    title: 'Third Wave Coffee Roasters',
    category: 'Food & Drinks',
    total: 1240,
    currency: 'INR',
    imagePlaceholder: '☕ Third Wave Coffee — Order #42',
    data: {
      merchantName: 'Third Wave Coffee Roasters',
      date: '2026-11-19',
      subtotal: 1180,
      tax: 60,
      tip: 0,
      total: 1240,
      items: [
        { id: 'item_cf_1', title: 'Iced Sea Salt Caramel Mocha', price: 340, assignedMemberIds: [] },
        { id: 'item_cf_2', title: 'Classic Oat Milk Flat White', price: 290, assignedMemberIds: [] },
        { id: 'item_cf_3', title: 'Almond Croissant', price: 280, assignedMemberIds: [] },
        { id: 'item_cf_4', title: 'Hummus & Pita Snack Plate', price: 270, assignedMemberIds: [] },
        { id: 'item_cf_5', title: 'GST (5%)', price: 60, assignedMemberIds: [] },
      ]
    }
  }
];

/**
 * Intelligent client-side parser that analyzes text lines
 * extracted by OCR or user input to find items, prices, and totals.
 */
export function parseReceiptText(text: string): ParsedReceipt {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const items: ExpenseItem[] = [];
  let merchantName = 'Receipt / Store';
  let total = 0;
  let tax = 0;
  let subtotal = 0;

  // The first clean alphabetic line is often merchant name
  for (const line of lines.slice(0, 4)) {
    if (/[a-zA-Z]{3,}/.test(line) && !line.toLowerCase().includes('receipt') && !line.toLowerCase().includes('welcome')) {
      merchantName = line.replace(/[^a-zA-Z0-9\s&'-]/g, '').trim();
      break;
    }
  }

  // Regex to detect price at end of line (e.g. "Pizza 12.50" or "Beer Rs. 350" or "Burger $8.99")
  const priceRegex = /(?:[$€£₹Rs.]*\s*)(\d+(?:[.,]\d{1,2})?)\s*$/i;

  let itemIdCounter = 1;

  for (const line of lines) {
    const lower = line.toLowerCase();

    // Check if line is Total
    if (lower.includes('total') || lower.includes('grand total') || lower.includes('amount due') || lower.includes('net payable')) {
      const match = line.match(/(\d+(?:[.,]\d{1,2})?)/);
      if (match) {
        total = parseFloat(match[1].replace(',', '.'));
      }
      continue;
    }

    // Check if line is Tax
    if (lower.includes('tax') || lower.includes('gst') || lower.includes('vat')) {
      const match = line.match(/(\d+(?:[.,]\d{1,2})?)/);
      if (match) {
        tax = parseFloat(match[1].replace(',', '.'));
      }
      continue;
    }

    // Check if line has item and price
    const match = line.match(priceRegex);
    if (match) {
      const priceVal = parseFloat(match[1].replace(',', '.'));
      const title = line.replace(match[0], '').replace(/[^\w\s&'-]/g, '').trim();

      if (title.length >= 2 && priceVal > 0 && !lower.includes('cash') && !lower.includes('card') && !lower.includes('change')) {
        items.push({
          id: `ocr_item_${itemIdCounter++}`,
          title: title.charAt(0).toUpperCase() + title.slice(1),
          price: priceVal,
          assignedMemberIds: [],
        });
        subtotal += priceVal;
      }
    }
  }

  if (total === 0) {
    total = subtotal + tax;
  }

  return {
    merchantName,
    date: new Date().toISOString().split('T')[0],
    items,
    subtotal,
    tax,
    tip: 0,
    total: total > 0 ? total : subtotal,
    rawText: text
  };
}
