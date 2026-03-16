# 💚 Glowly Finance — Smart Financial Management

> A modern, minimalist, and stress-free financial management feature built into the Glowly wellbeing app. Designed for students, employees, freelancers, young couples, and small business owners.

---

## ✨ Feature Overview

**Glowly Finance** (menu: **Keuangan**) is a complete personal finance management module that helps users:

- Track income and expenses with zero friction
- Set and monitor monthly budgets per category
- Create visual savings goals with targets and deadlines
- Generate monthly/6-month reports with smart insights
- Export data to Excel, CSV, or PDF
- Manage fully customizable transaction categories

---

## 🗂️ Module Structure

```
Finance (Keuangan)
├── 📊 Overview (Dashboard)
├── 🧾 Transaksi (Transaction Management)
├── 📅 Budget (Monthly Budget Planner)
├── 🎯 Tabungan (Savings Goals)
├── 📈 Laporan (Reports & Insights)
└── ⚙️ Kategori (Category Settings)
```

---

## 📁 File Structure

```
src/
├── pages/
│   └── Finance.jsx                          # Main page with 6-tab navigation
├── components/Finance/
│   ├── FinanceDashboard.jsx                # Overview: balance, charts, insights, recent tx
│   ├── FinanceTransactions.jsx             # Transaction list with search, filter, edit, delete
│   ├── FinanceBudget.jsx                   # Budget planner with inline editing & alerts
│   ├── FinanceSavings.jsx                  # Savings goals with progress & contribution flow
│   ├── FinanceReports.jsx                  # Monthly bar chart, KPIs, category breakdown, export
│   ├── FinanceCategorySettings.jsx         # Full CRUD for transaction categories
│   ├── AddTransactionModal.jsx             # Add income/expense modal with emoji category grid
│   └── EditTransactionModal.jsx            # Edit existing transaction modal
├── context/
│   └── FinanceContext.jsx                  # Global state: transactions, budgets, savings, categories
└── services/
    └── financeExport.js                    # Export: Excel (.xlsx), CSV, PDF (print dialog)
```

---

## 🚀 Core Features

### 📊 Financial Dashboard
- **Hero Balance Card**: Large net cash flow with dark gradient premium card
- **Income vs Expense**: 6-day area chart with color-coded trend lines
- **Spending Donut Chart**: Top 5 categories by spending  
- **Smart Insights**: Auto-generated plain-language financial tips
- **Recent Transactions**: Last 5 entries with category icons and amounts
- **Empty State**: Welcoming CTA for first-time users

### 🧾 Transaction Management
- Add income or expense with a rich modal form
- **Category selection**: Emoji-based grid (13 default categories)
- **Fields**: amount, category, date, notes, payment method, tags (comma-separated), recurring toggle
- **Edit** inline via pencil icon (hover-reveal) — opens pre-filled EditTransactionModal
- **Delete** via trash icon (hover-reveal)
- **Filters**: type (income/expense), category chips, free-text search (searches notes + tags)
- **Grouping**: Transactions grouped by date with daily net total
- **Tags**: Display as pill badges on each transaction row

### 📅 Budget Planner
- **Overall budget health** — progress bar with percentage used
- **Per-category budget bars**: Animated progress bars (green → amber → red)
- **Inline limit editing**: Click pencil to set/change budget limit
- **Smart alerts**:
  - 🟡 Yellow warning at 80%+ usage
  - 🔴 Red alert at 100%+ usage

### 🎯 Savings Goals
- Create goals with: name, emoji icon, target amount (Rp), deadline date
- **Emoji picker** with 12 preset options
- **Progress bars** with percentage indicator
- **Goal status**: progress and remaining amount displayed
- **Add Funds** flow: quick modal with preset amounts (50rb, 100rb, 500rb)
- **Completion state**: Green checkmark with celebratory style when 100% reached
- **Deadline countdown**: Days remaining or "Sudah lewat deadline"

### 📈 Reports & Insights
- **KPI Cards**: Total income, total expense, savings rate (%)
- **Monthly Bar Chart**: Side-by-side income vs expense for last 6 months
- **Category Breakdown**: Horizontal bars showing % of total expense per category
- **Smart Insights**: Auto-computed tips:
  - Savings rate health assessment (≥20% = good)
  - Top spending category alert
  - Over-budget warnings
- **Export Menu** (dropdown):
  - 📊 Excel (.xlsx) — two sheets: Transactions + Summary
  - 📄 CSV — raw data with UTF-8 BOM for Excel compatibility
  - 🖨️ PDF — opens print-ready HTML in new tab

### ⚙️ Category Management
- View all default and custom categories
- Filter by type: All / Expense / Income
- **Add** custom categories with emoji, color, and type selection
- **Edit** any category inline
- **Delete** — removes from list
- **Reset** to factory defaults (with confirmation dialog)
- Default categories marked with badge, cannot be accidentally mass-wiped

---

## 🎨 Design System

Consistent with the existing Glowly UI:

| Token | Value |
|---|---|
| Font (Body) | Inter |
| Font (Headings) | Outfit (font-display) |
| Card style | `.card` — white, border-slate-200, rounded-2xl, shadow |
| Primary button | `.btn-primary` — bg-slate-900, white text, shadow |
| Input | `.input-modern` — border-slate-200, focus:ring-indigo-500 |
| Animation | `animate-fade-in`, `animate-scale-in` |
| Colors | Emerald (income), Rose (expense), Indigo (primary), Amber (warning) |

---

## 💾 Data Persistence

All data is persisted to **localStorage** with the following keys:

| Key | Data |
|---|---|
| `gf_transactions` | Array of transaction objects |
| `gf_budgets` | Array of budget limits per category |
| `gf_savings` | Array of savings goal objects |
| `gf_categories` | Array of category objects (default + custom) |

### Transaction Object Schema

```json
{
  "id": "t_1710000000000",
  "type": "expense",
  "amount": 50000,
  "category": "food",
  "date": "2026-03-16",
  "notes": "Makan siang dengan tim",
  "paymentMethod": "Transfer Bank",
  "tags": ["kerja", "klien-a"],
  "isRecurring": false,
  "recurringPeriod": null,
  "createdAt": "2026-03-16T06:00:00.000Z"
}
```

### Savings Goal Schema

```json
{
  "id": "sg_1710000000000",
  "name": "Dana Darurat",
  "emoji": "🛡️",
  "target": 10000000,
  "saved": 3500000,
  "deadline": "2026-12-31",
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

---

## 📦 Dependencies Used

| Package | Version | Purpose |
|---|---|---|
| `recharts` | ^3.x | Area, Bar, Pie charts |
| `xlsx` | ^0.18.x | Excel export (.xlsx) |
| `lucide-react` | ^0.56x | All icons (Wallet, TrendingUp, etc.) |

All dependencies are already installed in the project.

---

## 🛡️ Default Categories

| ID | Label | Emoji | Type |
|---|---|---|---|
| food | Makan & Minum | 🍜 | expense |
| transport | Transportasi | 🚗 | expense |
| shopping | Belanja | 🛍️ | expense |
| bills | Tagihan | 💡 | expense |
| entertainment | Hiburan | 🎬 | expense |
| health | Kesehatan | 💊 | expense |
| education | Pendidikan | 📚 | expense |
| savings_cat | Tabungan | 🏦 | expense |
| investment | Investasi | 📈 | expense |
| salary | Gaji / Utama | 💰 | income |
| freelance | Freelance | 💻 | income |
| business | Bisnis | 🏢 | income |
| other | Lainnya | 📌 | both |

---

## 📝 Microcopy & CTA Examples

| Situation | Text |
|---|---|
| Empty dashboard | "Mulai perjalanan finansialmu! Catat pemasukan dan pengeluaran pertamamu untuk melihat ringkasan keuangan yang lengkap." |
| Empty savings | "Belum ada target tabungan. Mulai dengan menetapkan tujuan keuanganmu. Dana darurat, liburan, gadget baru — apapun itu!" |
| Empty transactions | "Mulai catat pengeluaran atau pemasukanmu." |
| Budget 80% | "Budget hampir habis. Pertimbangkan untuk membatasi pengeluaran ini." |
| Budget 100% | "Budget sudah melebihi batas bulan ini!" |
| Savings 100% | ✅ Completed badge displayed |
| Good savings rate | "Rasio tabunganmu 23%! Kamu mengelola keuangan dengan sangat baik." |
| Add first income CTA | "Catat Pemasukan" |
| Add first expense CTA | "Tambah Pengeluaran" |
| Start savings CTA | "Mulai Target Pertamamu" |

---

## 🔄 Adding to Other Apps

This feature is self-contained and can be ported to other React apps by:

1. Copying `src/context/FinanceContext.jsx`
2. Copying `src/components/Finance/` directory
3. Copying `src/services/financeExport.js`
4. Wrapping your app with `<FinanceProvider>`
5. Adding the route and nav item pointing to `<Finance />`

The only external dependency is `lucide-react`, `recharts`, and `xlsx`.

---

## 🗺️ Suggested Roadmap (v2)

- [ ] Firebase Firestore sync for cloud persistence
- [ ] Google Sheets export/backup
- [ ] Recurring transaction auto-execution
- [ ] Push notifications for bill reminders and budget warnings
- [ ] Family/Couple shared mode (multi-user)
- [ ] Transaction calendar view
- [ ] Weekly email summary digest
- [ ] Dark mode support
- [ ] Currency selector (multi-currency)

---

*Built for the Glowly wellbeing platform • March 2026*
