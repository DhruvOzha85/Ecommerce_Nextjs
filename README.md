# Kanso Market — Next.js E-commerce Web Application

A full-stack E-commerce web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4** (Warm Alabaster, Deep Indigo & Amber theme), **MongoDB (Mongoose)**, **Auth.js v5**, and **Zustand**.

**Repository:** [https://github.com/DhruvOzha85/Ecommerce_Nextjs.git](https://github.com/DhruvOzha85/Ecommerce_Nextjs.git)

It solves the end-to-end storefront and store-management workflow: guest & authenticated shopping, persistent local-to-MongoDB cart synchronization, Cash on Delivery (COD) checkout with atomic stock validation, a server-enforced 9-state order lifecycle, verified-purchase product reviews, and an Admin console backed by a `RevenueEntry` financial ledger.

---

## Features

### User Side
- **Shopping & Browsing:** Storefront homepage with Featured Products, Categories, and New Arrivals; ISR-cached product catalog (`/products`), one-click **Quick Add to Cart** on product cards, and nested category pages (`/categories`, `/categories/[...slug]`).
- **Search & Filtering:** Search by keyword, filter by category, subcategory, brand, and price range, and sort by newest, price (low-to-high / high-to-low), or rating.
- **Cart & Promo Codes (Zustand + MongoDB):** Persistent guest cart in `localStorage`, automatic merge & synchronization to MongoDB upon login, database-backed cart updates while signed in, and server-validated promo codes (`WELCOME10` for 10% off; `FESTIVE20` for 20% off orders \$100+).
- **Wishlist (Zustand):** Toggle wishlist from product cards or product detail pages and manage saved items on `/wishlist`.
- **Checkout & COD Orders:** React Hook Form + Zod validated shipping form on `/checkout` with Cash on Delivery (COD) payment and server-side price/stock verification.
- **Order Tracking, Cancellation & Returns:** View order history on `/orders`, inspect full status timelines on `/orders/[id]`, cancel `PENDING`/`CONFIRMED` orders with a reason, and request returns on `DELIVERED` orders within 7 days of delivery.
- **Verified Reviews:** Submit, edit, and delete product reviews (restricted on the server to customers with a `DELIVERED` order for that product).

### Admin Side
- **Dashboard (`/admin`):** Live MongoDB aggregation metrics for orders (total, pending, confirmed/shipped, delivered, cancelled/rejected, return requests), revenue (today, yesterday, this week, last week, total net), recent orders, and low-stock products (`stock <= 5`).
- **Revenue Ledger:** Immutable `RevenueEntry` records (`+order.total` `SALE` on `DELIVERED`, `-order.total` `REFUND` on `RETURNED`) with unique `(order, type)` constraints.
- **Order Management (`/admin/orders`):** Filter by status (defaults to `PENDING`), search by order number or customer email, inspect order details, and execute validated transitions (`Confirm`, `Ship`, `Mark Delivered`, `Reject`, `Approve Return`, `Reject Return`).
- **Product Management (`/admin/products`):** Search, category filter, pagination, React Hook Form + Zod creation/editing, active/featured toggles, and automatic soft-deletion (`isActive: false`) when a product is referenced by historical orders.
- **Users & Reviews Moderation (`/admin/users`):** View registered customers with order counts and total spend, and moderate/remove customer reviews with automatic product rating recalculation.

---

## Technology Stack

- **Framework:** Next.js `16.5.0` (App Router, Server Components, Server Actions, Route Handlers, Turbopack, React Compiler)
- **UI & Styling:** React `19.3.1`, TypeScript `^5`, Tailwind CSS `4.3.3`
- **Database & ODM:** MongoDB (Atlas) with Mongoose `^9.13.2`
- **Authentication:** Auth.js / NextAuth `v5` (`next-auth@beta`) with Credentials + Google OAuth providers and `bcryptjs` password hashing
- **State Management:** Zustand (`persist` middleware) for Cart and Wishlist
- **Forms & Validation:** React Hook Form `^7.93.0`, `@hookform/resolvers`, Zod `^4.6.7`
- **Linting:** ESLint `^10` with `eslint-config-next`

---

## Project Structure

```text
ecommerce/
├── public/images/              # Store logo & static assets
├── scripts/
│   └── seed.ts                 # Idempotent MongoDB seeder (admin + product.json)
├── server/                     # Optional legacy Express 5 JSON API
├── src/
│   ├── actions/                # Server Actions (auth, cart, order, review)
│   ├── app/
│   │   ├── (account)/          # Protected user routes (account, checkout, orders, wishlist)
│   │   ├── (store)/            # Public storefront (products, categories, shop, store)
│   │   ├── (support)/          # Static pages (about, contact, terms)
│   │   ├── admin/              # ADMIN-only console (dashboard, orders, products)
│   │   ├── api/                # Route Handlers (auth, cart, orders, products, reviews, admin/stats)
│   │   ├── login/ & register/  # Guest-only authentication pages
│   │   └── layout.tsx & page.tsx
│   ├── components/             # UI, auth, cart, wishlist, order, product, and admin components
│   ├── lib/
│   │   ├── services/           # Shared business logic (product, cart, order, review, stats)
│   │   ├── stores/             # Zustand stores (cart.store.ts, wishlist.store.ts)
│   │   ├── validations/        # Shared Zod schemas (auth, cart, order, product, review)
│   │   ├── auth-helpers.ts     # Session, auth, and role helpers
│   │   ├── date-ranges.ts      # Local-time date range helpers
│   │   ├── mongodb.ts          # Cached Mongoose connection
│   │   ├── order-status.ts     # Single shared order transition map
│   │   └── pricing.ts          # Shared shipping & order total calculation
│   ├── models/                 # Mongoose schemas (User, Product, Cart, Order, Review, RevenueEntry)
│   ├── types/                  # TypeScript declarations
│   └── auth.ts                 # Auth.js configuration
├── .env.example
└── package.json
```

---

## Setup Instructions

1. **Clone the repository** and enter the project directory:
   ```bash
   cd ecommerce
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your MongoDB Atlas URI and Auth.js secret (see [Environment Variables](#environment-variables)).
4. **Configure MongoDB Atlas:**
   Ensure your MongoDB cluster is running and your IP address is allowlisted in Atlas Network Access.
5. **Run the seed script:**
   ```bash
   npm run seed
   ```
   This idempotently imports products from `server/data/product.json` and creates the test admin account.
6. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
7. **Build for production:**
   ```bash
   npm run build
   npm run start
   ```

---

## Environment Variables

See `.env.example` for the required variable names (never commit `.env.local` or real secrets):

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `AUTH_SECRET` | Random secret used by Auth.js to sign session JWTs |
| `AUTH_GOOGLE_ID` | *(Optional)* Google OAuth Client ID |
| `AUTH_GOOGLE_SECRET` | *(Optional)* Google OAuth Client Secret |
| `NEXT_PUBLIC_STORE_NAME` | Public storefront display name |
| `STORE_NAME` | Server-side store name |
| `API_BASE_URL` | Optional legacy Express server URL (`http://localhost:4000`) |

---

## Admin Testing Account

Created automatically by `npm run seed` (`scripts/seed.ts`) for local evaluation:

- **Email:** `admin@myecommerce.test`
- **Password:** `Admin@12345`
- **Role:** `ADMIN`

*(Change or override via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env.local` if desired.)*

---

## Order Status Workflow

All transitions are enforced by the single shared transition map in `src/lib/order-status.ts`:

| From | To | Allowed Role | Reason Required | Side Effects |
| --- | --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | No | — |
| `PENDING` | `REJECTED` | Admin | Yes | Restores stock once |
| `PENDING` | `CANCELLED` | User / Admin | Yes | Restores stock once |
| `CONFIRMED` | `SHIPPED` | Admin | No | — |
| `CONFIRMED` | `REJECTED` | Admin | Yes | Restores stock once |
| `CONFIRMED` | `CANCELLED` | User / Admin | Yes | Restores stock once |
| `SHIPPED` | `DELIVERED` | Admin | No | Sets `deliveredAt`, creates `SALE` revenue entry |
| `DELIVERED` | `RETURN_REQUESTED` | User (≤ 7 days) | Yes | — |
| `RETURN_REQUESTED` | `RETURNED` | Admin | No | Restores stock once, creates `REFUND` revenue entry |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Yes | — |

Terminal states (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) allow no further transitions. Any invalid or unauthorized transition is rejected on the server with HTTP `403` or `409`.

---

## Revenue Rules

Revenue is computed exclusively from the `RevenueEntry` collection (`src/models/RevenueEntry.ts`):

- **SALE (`+order.total`):** Recorded once when an order transitions to `DELIVERED`.
- **REFUND (`-order.total`):** Recorded once when an order transitions to `RETURNED`.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`, `RETURN_REQUESTED`, and `RETURN_REJECTED` do not create revenue entries.
- **Date Ranges (`src/lib/date-ranges.ts`):** Calculated in **server local time**:
  - **Today:** `00:00:00.000` today → now
  - **Yesterday:** `00:00:00.000` yesterday → `00:00:00.000` today
  - **This Week:** Monday `00:00:00.000` of the current week → now
  - **Last Week:** Monday `00:00:00.000` of the previous week → Monday `00:00:00.000` of this week

---

## State Management — Assignment 14

1. **Why Zustand is used for cart and wishlist:** Zustand provides lightweight, selector-based client state with built-in `persist` middleware for `localStorage`, avoiding boilerplate while keeping cart/wishlist updates instant across the navbar, product pages, and cart view.
2. **Why local UI state stays local:** Transient component state (selected variant, quantity input, form errors, dropdown open state, edit toggles) belongs in local `useState` so it resets naturally when components unmount and doesn't pollute global stores.
3. **Why no additional global Provider is required for Zustand:** Zustand stores live outside the React component tree via module-scoped hooks, so components subscribe directly without wrapping the app in extra Context Providers.
4. **Why backend product data is not treated as the source of truth inside the cart store:** Client-side `localStorage` can become stale or be tampered with; therefore, prices, active status, and available stock are always re-verified against MongoDB on cart sync and checkout.
5. **Why guest carts use `localStorage`:** Guests have no authenticated user record in MongoDB, so `localStorage` preserves their cart across page refreshes without creating orphan database documents.
6. **How cart synchronization works after login:** `CartSyncManager` (in `AuthProvider`) and `LoginForm` read the guest cart from Zustand and call `PUT /api/cart` (`mode: "merge"`). The server merges matching `productId + variant` quantities, caps quantities at current stock, drops inactive/deleted products, saves to MongoDB, and updates Zustand via `setItems()`.
7. **Why MongoDB becomes the source of truth for authenticated users:** Once signed in, every cart mutation updates Zustand and persists to `CartModel` via `PUT /api/cart`, ensuring consistency across devices and sessions.
8. **How logout preserves the database cart while clearing the local cart:** Signing out calls `clearCart()` on the Zustand store so the next user on the same browser doesn't inherit the previous user's items, while the user's MongoDB `Cart` document remains intact for their next login.

---

## Screenshots

Run the application locally (`npm run dev`) to capture and attach screenshots of the implemented pages:
- Home page (`/`)
- Product listing (`/products`) & Product detail (`/products/[id]`)
- Cart (`/cart`) & Checkout (`/checkout`)
- My Orders (`/orders`) & Order details (`/orders/[id]`)
- Admin Dashboard (`/admin`), Admin Orders (`/admin/orders`), and Admin Products (`/admin/products`)
