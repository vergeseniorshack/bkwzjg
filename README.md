> 📈 **free trading signals — daily picks** — [subscribe here](https://194-242-56-10.sslip.io/m/gh)

# 📦 Inventory-Ledger (InvLedger)
### *A Dual-Track Trade & Accounting Management Platform for Middleman Wholesalers*

> **Key Value Proposition:** *"Know exactly what you have in inventory AND exactly what you are owed."*

---

## 🌟 Overview

**Inventory-Ledger** is a dual-track trade management system built for middleman wholesalers who work with the **Buy → Process → Sell → Collect** model. Conventional accounting software tends to ignore physical stock, while inventory tools often overlook credit and collection terms. Inventory-Ledger brings both together:
1. **Physical Quantity Lifecycle**: Opening + Purchases - Processed Intake + Processed Output - Resales = Current On-Hand Stock (per category & UoM).
2. **Financial Debt Lifecycle**: Supplier Payables, Trader Receivables, Upfront Cash, and Debt Collections.
3. **Processing & Wastage Loss**: Tracks conversion yield efficiency, smelting/mortality losses, and overhead costs.

---

## 🚀 Key Features

- **Dual-Track Dual Engine**: Balances physical inventory (kg, pieces, headcount, bars, liters) and accounts payable/receivable simultaneously.
- **Executive Monthly Dashboard**: The default view summarizes Total Purchases, Total Sales, Gross Margin, Net Cash Flow, Low Stock alerts, and Interactive Recharts.
- **Real-Time Physical Inventory**: Provides stock valuation, minimum threshold warning badges, and a chronological item movement ledger.
- **Purchase Batch Ledger**: Records suppliers, upfront cash payments, and automatically calculates remaining accounts payable (`PAID` | `PARTIAL` | `PENDING`).
- **Batch Processing & Conversion Engine**: Converts raw materials into finished goods, enforces single-use batch rules, and computes wastage loss and yield percentage.
- **Resale to Traders (Wholesale Sales)**: Sales records include real-time stock-availability guards (prevents negative inventory) and trader credit limits.
- **Debt Collection Receipts**: Atomically reduces open invoice receivables and marks settled invoices as `PAID`.
- **Comprehensive Reports**: Multi-filter period selection (Daily, Weekly, Monthly default, Yearly, Custom) with instant **PDF** (jsPDF) and **Excel XLSX** (SheetJS) exports.
- **Master Data Portals**: Full CRUD management for Categories & Units of Measure, Suppliers, and Wholesale Traders.

---

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, Recharts, jsPDF, SheetJS (XLSX), Axios.
- **Backend**: NestJS, Prisma ORM, SQLite (zero-config local) / PostgreSQL, TypeScript, Passport.js + JWT, Swagger OpenAPI, Helmet.

---

## ⚡ Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
npx prisma db push
npm run prisma:seed    # Populates Ahmed's sample scenarios (Gold & Goats trading)
npm run start:dev      # Starts API server on http://localhost:4000
```
- Swagger API Docs: [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev            # Starts web app on http://localhost:3000
```
- Web Application: [http://localhost:3000](http://localhost:3000)

### 3. Demo Credentials
- **Email**: `ahmed@invledger.com`
- **Password**: `password123`
- *(Alternatively, click the **Quick Access: Demo Trader** button on the login page)*

---

## 📊 Sample Scenarios in the Seed Data

### Scenario 1: Gold Trading (Metals)
1. **Purchase** (01-Feb-2026): Purchased 20kg Gold Raw at $1,000/kg ($20,000 Total, $10,000 Paid, $10,000 Payable).
2. **Processing** (05-Feb-2026): Convert 20kg Gold Raw → 18kg Gold Refined (Wastage: 2kg, 10% furnace loss).
3. **Resale** (10-Feb-2026): Sell 10kg Gold Refined @ $1,500/kg to Al-Noor Jewelers ($15,000 Total, $5,000 Received, $10,000 Receivable).
4. **Collection** (20-Feb-2026): Collect $5,000 from Al-Noor Jewelers via Bank Transfer (Receivable drops to $5,000).

### Scenario 2: Goats Trading (Livestock)
1. **Purchase** (01-Mar-2026): Buy 50 Live Goats @ $120/head ($6,000 Total, $2,000 Paid, $4,000 Payable).
2. **Processing** (20-Mar-2026): Vaccinate & fatten 50 intake goats → 49 Processed Goats (1 mortality, $500 vet cost).
3. **Resale** (22-Mar-2026): Sell 30 Processed Goats @ $180/head to Al-Barka ($5,400 Total, $2,000 Received, $3,400 Receivable).
4. **Collection** (28-Mar-2026): Collect $2,000 cash from Al-Barka (Receivable drops to $1,400).


---

### 📡 Daily signals

- free trading signals — daily picks → https://194-242-56-10.sslip.io/m/gh
- [Get the picks →](https://194-242-56-10.sslip.io/m/gh)
