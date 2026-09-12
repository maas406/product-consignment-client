# 🛍️ ConsignHub — Product Consignment Client Dashboard

A modern, high-performance web dashboard built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS**. ConsignHub seamlessly connects **Product Consignors (Suppliers)** and **Retail Consignees (Retailers)** with real-time consignment tracking, cash payment logging, bidirectional product returns, and inventory control.

---

## 🌟 Overview & Core Functionality

ConsignHub simplifies product consignment management through tailored role-based portals:

### 📦 Consignor (Supplier) Portal
- **Dashboard Overview**: Key metrics including total earnings, active dispatches, and total supplied items.
- **My Products Catalog**: Manage products with custom unit prices, SKU, barcodes, and stock levels.
- **Add New Product**: Register items with categories, custom commission rates, and photos.
- **Category Management**: Organize products into structured categories.
- **Consignments & Requests**: Create consignment batches and dispatch products directly to retail consignees.
- **Cash Payments & Balances**: Record cash payments received from consignees for sold goods, view audit trails, and monitor outstanding balance settlements.
- **Product Returns & Restocking**: Review return requests from consignees, approve/reject/complete returns with automated inventory restock, or initiate stock recalls.
- **Profile & Bank Settings**: Update profile details, payout bank account info (Bank Name, Account Number, Account Name), and change account passwords.

### 🏪 Consignee (Retailer) Portal
- **Dashboard Overview**: Track retail commission earnings, pending incoming stock batches, POS checkout totals, and a real-time **Cash Payment & Balance Reflection Card**.
- **Browse Products to Sell**: Explore available consignor catalog items and request consignment dispatches.
- **My Accepted Inventory**: Manage accepted consignment batches available for retail sale.
- **Cash Payments Ledger**: View read-only cash receipts logged by consignors upon receiving cash handovers, with transparent unpaid balance calculations.
- **Product Returns**: Initiate stock return requests for unsold, expired, or damaged items back to consignors and track approval statuses.
- **Profile Settings**: Manage personal account information and update security passwords.

---

## 🛠️ Tech Stack & Styling Architecture

- **Core**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS utilizing strict CSS variable tokens (`bg-card`, `border-border`, `text-card-foreground`, `bg-input`, `bg-primary`, `bg-secondary`) for light/dark mode adaptation.
- **Icons**: Lucide React
- **Routing**: React Router v7
- **HTTP Client**: Axios with centralized request/response interceptors & JWT authentication header injection
- **Notifications**: React Hot Toast

---

## 📂 Project Structure

```text
client/src/
├── api/                    # Modular API services (auth, products, consignments, payments, returns, etc.)
├── components/
│   └── common/             # Reusable UI components (Sidebar, Navbar, Modal, StatCard, Badge, LoadingSpinner, ReceiptModal)
├── context/                # React contexts (AuthContext, NotificationContext)
├── layouts/                # App layout wrappers (DashboardLayout, AuthLayout)
├── pages/
│   ├── admin/              # Shared category management
│   ├── consignee/          # Consignee dashboard, browse, inventory, payments, returns, profile
│   ├── consignor/          # Consignor dashboard, products, consignments, payments, returns, profile
│   └── public/             # Landing page, login, registration
├── routes/                 # App routing definitions (ProtectedRoute, RoleRoute, AppRoutes)
├── types/                  # TypeScript interfaces & enums
└── utils/                  # Formatter helpers & currency formatters
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The app will run locally at `http://localhost:5173`.

### 3. Build for Production
```bash
npm run build
```

This compiles TypeScript and outputs production assets to `dist/`.

---

## 🔒 User Roles & Navigation Summary

| Feature | Consignor Link | Consignee Link |
| :--- | :--- | :--- |
| **Dashboard** | `/consignor/dashboard` | `/consignee/dashboard` |
| **Product Catalog / Browse** | `/consignor/products` | `/consignee/browse` |
| **Add Product / Inventory** | `/consignor/products/new` | `/consignee/inventory` |
| **Categories** | `/consignor/categories` | — |
| **Consignments** | `/consignor/consignments` | — |
| **Cash Payments** | `/consignor/payments` *(Record Payment Received)* | `/consignee/payments` *(View Cash Audit Log)* |
| **Product Returns** | `/consignor/returns` *(Review/Approve/Restock)* | `/consignee/returns` *(Initiate Stock Return)* |
| **Profile Settings** | `/consignor/profile` *(Bank & Payout info)* | `/consignee/profile` *(Account Info)* |
