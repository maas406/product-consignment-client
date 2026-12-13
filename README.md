# ConsignHub — Product Consignment Client Dashboard

A web dashboard for managing product consignment between **Consignors (suppliers)** and **Consignees (retailers)**. Built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS**, it provides role-based portals for consignment requests, inventory, cash payments, balances, and returns.

## Features

### Consignor (Supplier) Portal

- **Dashboard** — consigned batch and supplied product totals plus balance overview.
- **Product Catalog** — create and manage products with SKU, barcode, unit price, categories, and photos.
- **Categories** — organize products into structured categories.
- **Consignments & Requests** — dispatch consignment batches and accept, reject, or complete consignee requests.
- **Cash Payments & Balances** — record cash received and track outstanding balances. The balance is calculated as the value of accepted consignments minus cash received and returned goods, so both parties see the same outstanding balance; overpayments become advance credit.
- **Product Returns** — review return requests, approve/reject/complete returns with automatic restocking, or recall stock.
- **Profile & Bank Settings** — update profile details, payout bank account information, and password.

### Consignee (Retailer) Portal

- **Dashboard** — pending requests, active consignments, accepted goods value, and a cash payment/balance card.
- **Browse Products** — explore consignor catalogs and request consignment dispatches.
- **My Requests** — track the status of consignment requests sent to consignors.
- **Accepted Inventory** — manage accepted batches available for sale.
- **Cash Payments** — view read-only cash receipts logged by consignors and the resulting outstanding balance.
- **Product Returns** — initiate return requests for unsold, expired, or damaged items and track approval.
- **Profile Settings** — manage account information and password.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build tool:** Vite
- **Styling:** Tailwind CSS v4 using CSS variable design tokens (`bg-card`, `border-border`, `text-card-foreground`, `bg-input`, `bg-primary`, `bg-secondary`) for light/dark adaptation
- **Routing:** React Router v7
- **HTTP client:** Axios with JWT header injection and centralized interceptors
- **Icons:** Lucide React
- **Notifications:** React Hot Toast

## Project Structure

```text
client/
├── public/                  # Static assets (favicon, icons)
├── src/
│   ├── api/                 # Axios instance + modular API services
│   ├── components/common/   # Reusable UI (Sidebar, Navbar, Modal, StatCard, Badge, LoadingSpinner)
│   ├── context/             # AuthContext, NotificationContext
│   ├── layouts/             # AuthLayout, DashboardLayout
│   ├── pages/
│   │   ├── public/          # Landing, Login, Register
│   │   ├── consignor/       # Dashboard, products, consignments, payments, returns, profile
│   │   ├── consignee/       # Dashboard, browse, requests, inventory, payments, returns, profile
│   │   └── shared/          # Shared category management
│   ├── routes/              # AppRoutes, ProtectedRoute, RoleRoute
│   ├── types/               # TypeScript interfaces and enums
│   └── utils/               # Currency/date formatters and helpers
├── index.html
├── vite.config.ts
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 20+ (or Bun)
- A running instance of the backend API

### Install Dependencies

```bash
npm install
# or
bun install
```

### Environment Variables

The API base URL is read from `VITE_API_URL`.

| Variable       | Default                     | Description                         |
| :------------- | :-------------------------- | :---------------------------------- |
| `VITE_API_URL` | `http://localhost:3000/api` | Base URL for all backend API calls  |

- **Development:** create a `.env.local` if you need to point at a different API, e.g. `VITE_API_URL=http://localhost:3000/api`.
- **Production:** `.env.production` sets `VITE_API_URL=/api`, so the built app calls the API on the same origin it is served from.

### Run the Development Server

```bash
npm run dev
```

The app runs at `http://localhost:5173`.

### Build for Production

```bash
npm run build
```

Type-checks with `tsc -b` and outputs the production bundle to `dist/`.

### Preview the Production Build

```bash
npm run preview
```

## Available Scripts

| Script            | Description                              |
| :---------------- | :--------------------------------------- |
| `npm run dev`     | Start the Vite development server        |
| `npm run build`   | Type-check and build for production      |
| `npm run preview` | Preview the production build locally     |
| `npm run lint`    | Run ESLint across the project            |

## Serving the App from the Backend

In production the backend can serve the built frontend and uploaded product images from the same origin, so image paths such as `/uploads/...` resolve correctly.

```bash
# from the client directory
npm run build

# copy the bundle into the server's public folder
rm -rf ../server/public && cp -r dist ../server/public

# start the server (serves API + frontend + uploads)
cd ../server && bun run src/index.ts
```

Open `http://localhost:3000`. Set `CLIENT_DIST_DIR` (default `public`) to serve from a different folder inside the server. The `public/` folder is git-ignored.

## Authentication & Roles

- Authentication uses JWT tokens stored in `localStorage` and injected into requests via an Axios request interceptor.
- A `401` response clears the stored token and user (except on the login page).
- `ProtectedRoute` guards authenticated areas; `RoleRoute` restricts pages by role (`CONSIGNOR` or `CONSIGNEE`).
- Shared category management is available to consignors at `/consignor/categories`.

## Routes

| Feature                    | Consignor                          | Consignee                        |
| :------------------------- | :--------------------------------- | :------------------------------- |
| Dashboard                  | `/consignor/dashboard`             | `/consignee/dashboard`           |
| Product Catalog / Browse   | `/consignor/products`              | `/consignee/browse`              |
| Add Product / Requests     | `/consignor/products/new`          | `/consignee/requests`            |
| Categories / Inventory     | `/consignor/categories`            | `/consignee/inventory`           |
| Consignments               | `/consignor/consignments`          | —                                |
| Cash Payments              | `/consignor/payments`              | `/consignee/payments`            |
| Product Returns            | `/consignor/returns`               | `/consignee/returns`             |
| Profile Settings           | `/consignor/profile`               | `/consignee/profile`             |

Public routes: `/` (landing), `/login`, `/register`.
