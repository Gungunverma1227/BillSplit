# BillSplit 💸

> **Smarter, Simpler Bill Splitting** — An improved alternative to Splitwise designed with a sophisticated **Blue & Warm Beige** palette, frictionless checkbox-based splitting, intelligent receipt OCR scanning, payment source tracking, instant WhatsApp reminders, monthly trend analytics, multi-currency search, multilingual support, and spreadsheet export.

---

## 🌟 Key Features

### 1. 🎨 Blue & Beige Aesthetic
- Built with a warm, modern palette:
  - **Royal Indigo & Deep Navy**: `#1E3A8A`, `#1E40AF`, `#2563EB`
  - **Warm Sand & Beige Surfaces**: `#FAF8F5`, `#F5EFEB`, `#EADBCE`, `#D5C3B2`
  - **Emerald & Amber Accents**: For clear debt and lending visibility.

### 2. 👥 Groups & Quick Invite
- Group management for trips (e.g. *Goa Vacation 🌴*), roommates (*Flat 402 🏠*), team lunches, and projects.
- **Invite Modal**:
  - One-click copyable invite link.
  - 6-character group invite code (e.g. `GOA-7821`).
  - **Share via WhatsApp** button with pre-filled friendly invite text.
  - Add members manually with custom UPI IDs and contact details.

### 3. ☑️ Effortless Checkbox Bill Splitting
- **Zero manual mental math**: Check or uncheck member checkboxes to dynamically calculate per-person shares in real-time.
- One-click **"Select All"** or **"Only Me"** presets.
- Supports equal checkbox splits, exact custom amounts, and itemized splits.

### 4. 📸 Smart Receipt OCR Scanning & Bill Split
- Upload a bill photo, snap with camera, or test with **1-click instant sample receipts** (Italian Restaurant, Supermarket Groceries, Third Wave Cafe).
- Intelligent client-side OCR extraction parses:
  - Store/Merchant Name
  - Line items & item prices
  - Taxes, GST, Service Charge, and Tip
- **Item-by-item checkbox split**: Assign each scanned item to specific friends with checkboxes (e.g. Pizza shared by Gungun & Aman, Pasta shared by Priya & Sneha).

### 5. 💳 Payment Source Tracking ("Kha se payment kri")
- Track the exact payment method for every expense:
  - **UPI** (Google Pay, PhonePe, Paytm)
  - **Credit Card**
  - **Debit Card**
  - **Cash**
  - **Net Banking / IMPS**
  - **Apple Pay**
- Includes optional payment reference (e.g., *HDFC CC 4092*, *GPay Txn ID*).

### 6. 🔔 Smart Reminders ("Reminder send krne ka option")
- If someone owes you money, click **"Send Reminder"**:
  - Tone options: **Friendly 😊**, **Hinglish 🇮🇳**, **Polite 🤝**.
  - **Direct WhatsApp Reminder**: Opens WhatsApp with pre-composed message including the exact amount owed, group name, and your UPI ID for zero friction payment!
  - One-click **"Copy Message Text"** for SMS, Slack, or Instagram DM.

### 7. 📈 This Month Trends & Analytics
- Monthly spending dashboard:
  - **Total Group Spending** & personal share.
  - **Daily average burn rate** and top spending category.
  - **Interactive Daily Trend Chart**: High-definition bar/curve chart with day-by-day hover tooltips.
  - **Category Breakdown**: Food & Drinks, Groceries, Rent, Transport, Entertainment, Shopping with percentage progress bars.
  - **Top Bills of the Month**: Highest single spends.

### 8. 🪙 Searchable Multi-Currency Picker
- Instant search filter across **45+ global currencies**:
  - `INR (₹)`, `USD ($)`, `EUR (€)`, `GBP (£)`, `AED (د.إ)`, `CAD (CA$)`, `AUD (AU$)`, `JPY (¥)`, `SGD (S$)`, `CHF (CHF)`, `THB (฿)`, etc.
- Switches display formatting across all expense cards, balances, and reports.

### 9. 🌐 Searchable Multilingual Support
- Multilingual interface with searchable language selector:
  - **English (US)**
  - **Hindi (हिंदी)**
  - **Hinglish (Colloquial Indian)**
  - **Spanish (Español)**
  - **French (Français)**
  - **German (Deutsch)**
  - **Japanese (日本語)**
  - **Arabic (العربية)**

### 10. 📊 Export as Spreadsheet (CSV & Excel)
- One-click export to CSV spreadsheet with UTF-8 BOM:
  - Compatible with **Microsoft Excel**, **Google Sheets**, **Apple Numbers**, and **LibreOffice**.
  - Includes full itemized expenses, payers, payment sources, member splits, and simplified settlement balance sheet.
  - Print-ready format.

### 11. 🤝 Debt Simplification & Settle Up
- Graph-based cash-flow minimization algorithm to eliminate circular debts.
- **Settle Up Modal**: Record payments between members with confetti animation!

---

## 🚀 Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Build for production
npm run build
```

Open **`http://localhost:5173/`** in your browser!
