# NOVAMART — Full Project Documentation

> Working document for the local development build (December 2026).
> Covers architecture, setup, API, database, admin portal, security, what is implemented, what is missing, and the implementation roadmap.

---

## 1. Executive Summary

NOVAMART is a full-stack commerce platform built with **Next.js 16 (App Router, Turbopack)** on the frontend and **NestJS 12 + Prisma + PostgreSQL** on the backend.

Currently implemented:
- Public storefront with catalog, categories, deals, digital goods, services, cart, wishlist, comparison, checkout, order history, seller/account pages.
- Local PostgreSQL persistence for users, stores, categories, products, orders, and order items.
- Admin portal (`/admin`) with private cookie-based authentication, full product CRUD, image upload and image URL support, order status management, and analytics/graphs for catalog, inventory, purchases, revenue, and customers.
- Full, unclipped NOVAMART logo in header, footer, and admin workspace, with responsive layout rules.

Currently **not** production-ready: demo checkout does not charge real money, storefront cart/orders still rely partly on browser localStorage, no payments/shipping/email/SMS/object storage integration, no automated tests, no CI/CD, and several storefront pages remain demo placeholders.

---

## 2. Technology Stack

### Frontend (`frontend/`)
| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.5.3 (App Router, Turbopack, `output: "standalone"`) |
| Language | TypeScript (strict) |
| Styling | Global CSS (`app/globals.css`, `app/marketplace.css`) — no CSS framework |
| Images | `next/image` with configured `remotePatterns` for Unsplash and backend `/uploads/**` |
| State | React Context (`components/store-provider.tsx`) + `localStorage` for cart/wishlist/orders |
| Environment | `frontend/.env.local` (`NEXT_PUBLIC_API_URL=http://localhost:4000`) |

### Backend (`backend/`)
| Layer | Technology |
| --- | --- |
| Framework | NestJS 12 (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`) |
| ORM | Prisma (`@prisma/client`) |
| Database | PostgreSQL (`novamart`, `localhost:5432`) |
| Auth | `@nestjs/jwt`, `bcryptjs`, `cookie-parser`, `helmet`, `@nestjs/throttler` |
| Uploads | Multer (`@nestjs/platform-express` `FileInterceptor`) writing to local `backend/uploads/` |
| Docs | Swagger (`/docs`, non-production only) |
| Observability | `@nestjs/observe` (installed, optional via `OBSERVE_APP_KEY` / `OBSERVE_APP_SECRET`) |
| Runtime | ESM (`"type": "module"`), compiled with `nest build` to `dist/` |

---

## 3. Repository Layout

```
NOVAMART/
├── backend/
│   ├── .env                          # GITIGNORED — secrets, DB URL, admin hash
│   ├── .env.example                  # Safe template
│   ├── prisma/
│   │   ├── schema.prisma             # User, Store, Category, Product, Order, OrderItem, enums
│   │   └── seed.ts                   # Prisma seed (optional manual seed)
│   ├── src/
│   │   ├── main.ts                   # Bootstrap, helmet, cookieParser, CORS, /uploads static
│   │   ├── app.module.ts             # Root module + global ThrottlerGuard
│   │   ├── app.controller.ts         # Root welcome route
│   │   ├── app.service.ts
│   │   ├── health/                   # GET /api/health (DB connectivity probe)
│   │   ├── prisma/                   # PrismaService singleton
│   │   ├── categories/               # GET /api/categories
│   │   ├── products/                 # GET /api/products, /api/products/:id; DB startup seed
│   │   ├── orders/                   # POST /api/orders (checkout persistence)
│   │   ├── uploads/                  # POST /api/admin/uploads/image; local disk storage
│   │   └── admin/
│   │       ├── admin-auth.controller.ts  # /api/auth/login, /me, /logout
│   │       ├── admin-auth.service.ts     # bcrypt verify + JWT sign/verify
│   │       ├── admin-auth.guard.ts       # Cookie-based AdminAuthGuard
│   │       └── admin.controller.ts       # Overview analytics, orders, product CRUD
│   └── uploads/                      # Runtime-uploaded product images (gitignored)
└── frontend/
    ├── .env.local                    # NEXT_PUBLIC_API_URL
    ├── next.config.ts                # remotePatterns for Unsplash + API /uploads
    ├── public/
    │   ├── novamart.logo.png             # Original 1536x1024 with transparent margins
    │   └── novamart-logo-clear.png       # Trimmed 900x311 full-visibility logo
    ├── lib/
    │   ├── catalog.ts                # Fetches /api/products and merges demo extras
    │   ├── format.ts                 # Deterministic money/date formatting (no hydration mismatch)
    │   ├── types.ts
    │   └── demo-data.ts
    ├── components/
    │   ├── store-provider.tsx        # Cart/wishlist/orders context + localStorage
    │   ├── site-header.tsx           # Logo, nav, search, currency picker
    │   ├── site-footer.tsx           # Logo and footer link groups
    │   └── ...
    └── app/
        ├── globals.css               # Base brand/admin-brand/sidebar rules
        ├── marketplace.css           # Storefront + admin + responsive rules
        ├── admin/page.tsx            # Admin portal (login, analytics, CRUD, orders)
        ├── checkout/page.tsx         # Demo checkout + POST /api/orders sync
        └── ... (storefront routes)
```

---

## 4. Environment & Setup

### Prerequisites
- Node.js 20+ and npm
- PostgreSQL 15+ running locally on `localhost:5432`

### Backend setup
```bash
cd backend
npm install
cp .env.example .env      # then fill in real values
npx prisma generate
npx prisma db push
npm run build
npm run start:prod        # http://localhost:4000
```

`backend/.env` (private, gitignored) contains:
- `DATABASE_URL` — PostgreSQL connection string
- `PORT=4000`
- `FRONTEND_URL=http://localhost:3000`
- `ADMIN_EMAIL` — administrator login email
- `ADMIN_PASSWORD_HASH` — bcrypt hash of the admin password (never plaintext)
- `JWT_SECRET` — secret for signing admin session JWTs

### Frontend setup
```bash
cd frontend
npm install
# .env.local: NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev              # http://localhost:3000
```

### Verification
- `GET http://localhost:4000/api/health` → `{"status":"ok","service":"novamart-api","database":"connected",...}`
- `GET http://localhost:3000` and `GET http://localhost:3000/admin` → 200
- `GET http://localhost:3000/novamart-logo-clear.png` → 200

---

## 5. Database Schema (Prisma / PostgreSQL)

Models in `backend/prisma/schema.prisma`:

| Model | Key fields | Notes |
| --- | --- | --- |
| `User` | `id`, `name`, `email` (unique), `password`, `role` (`ADMIN`, `CUSTOMER`, `SELLER`) | Admin stored here or in env; customer/seller rows created for orders and products. Non-admin passwords are placeholder `'not-used'` today. |
| `Store` | `id`, `name`, `slug` (unique), `ownerId` → `User` | Seller storefront identity. |
| `Category` | `id`, `name`, `slug` (unique) | Used for category analytics and filtering. |
| `Product` | `id`, `name`, `slug`, `description`, `price` (`Decimal`), `compareAt?`, `stock`, `imageUrl`, `featured`, `categoryId`, `storeId`, `createdAt`, `updatedAt` | `imageUrl` may be an external URL or `/uploads/<filename>`. |
| `Order` | `id`, `userId`, `status`, `total` (`Decimal`), `createdAt`, `updatedAt` | Status enum: `PENDING`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `REFUNDED`. |
| `OrderItem` | `id`, `orderId`, `productId`, `quantity`, `price` | Line item snapshot price at purchase time. |

**Current seeded state:** 1 admin user + 5 sample customers, 7 categories, 8 catalog products, 10 sample historical orders (used to populate analytics immediately), 182 stock units, RWF 3,283,400 tracked revenue.

**Data-integrity note:** `Backend/src/admin/admin.controller.ts` deletes `OrderItem` rows when a product is deleted, which silently mutates historical orders. Better approach: soft-delete products (`deletedAt`) or keep an immutable snapshot `productName` on `OrderItem` and use foreign-key `onDelete: Restrict`.

---

## 6. API Reference

Base: `http://localhost:4000` (CORS allows `FRONTEND_URL`, `credentials: true`).

### Public endpoints
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns service status + live DB connectivity. |
| `GET` | `/api/products` | All DB products with category/store included (seeded on first boot if empty). |
| `GET` | `/api/products/:id` | Single product detail. |
| `GET` | `/api/categories` | Category list with counts. |
| `POST` | `/api/orders` | Create order from checkout: validates items, checks stock, decrements stock in a transaction, upserts customer by email, returns order summary. Body: `{ customerName?, customerEmail?, paymentMethod?, delivery?, items: [{ productId, quantity }] }`. Rate-limited (20/min). |

### Admin authentication (`@Throttle` 5/min on login)
| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Verifies email + password against `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH`, sets `httpOnly`, `sameSite=lax` cookie `novamart_admin` (8h). |
| `GET` | `/api/auth/me` | Returns `{ admin: { email, role: "ADMIN" } }` if cookie valid. |
| `POST` | `/api/auth/logout` | Clears the admin cookie. |

### Admin endpoints (all guarded by `AdminAuthGuard`)
| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/admin/overview` | Full analytics payload: `catalog` (products, counts), `users`, `orders`, `revenue`, `totalStock`, `inventoryValue`, `categoryBreakdown`, `statusBreakdown`, `salesTrend` (14-day UTC buckets), `topProducts`, `customers`, `lowStock`, `recentOrders`, `generatedAt`. |
| `GET` | `/api/admin/orders` | Up to 200 orders with item lines and customer names. |
| `PATCH` | `/api/admin/orders/:id/status` | Update order status; only values in the 7-status enum accepted. |
| `POST` | `/api/admin/products` | Create product; auto-upserts category and seller store; `imageUrl` required. |
| `PATCH` | `/api/admin/products/:id` | Partial product update; removes replaced uploaded image file from disk. |
| `DELETE` | `/api/admin/products/:id` | Deletes product, removes uploaded image, deletes associated `OrderItem` rows. |
| `POST` | `/api/admin/uploads/image` | Multipart form field `file`; validates MIME + magic bytes (PNG/JPG/WEBP/GIF), max 5 MB, stores in `backend/uploads/`, returns `{ url: "/uploads/<file>", filename, size, mimeType }`. |

Swagger UI available at `/docs` when `NODE_ENV !== 'production'`.

---

## 7. Admin Portal (`/admin`) — Features

- **Private login** with no credentials in source or UI; admin email/password hash live only in gitignored `backend/.env`.
- **9 KPI cards:** catalog products, featured, categories, users, orders, tracked revenue, stock units, inventory value, database status.
- **Analysis graphs and tables:**
  - 14-day revenue trend (SVG bars + trend line with tooltips)
  - Inventory value by category (bar chart)
  - Products by category (bar chart)
  - Top-selling items by revenue (bar chart)
  - Order status breakdown (bar chart)
  - Top customers by spend (table)
  - Low-stock alerts (table)
- **Product management:** create/edit/delete/feature with either **file upload (drag & drop or file picker)** or **image URL**, live preview, client- and server-side validation of type/size/magic bytes.
- **Order management:** search by customer/item/order ID, status filter, full purchased-item lines, inline status update.
- **Responsive layout:** sidebar becomes a top bar under 900px, stats collapse 4→2→1 columns, forms and tables stack cleanly, buttons maintain touch-friendly hit targets.

---

## 8. Logo & Alignment Details

`novamart.logo.png` is 1536×1024 with transparent whitespace (visible content bounding box `36,212`–`1480,668`), causing clipping when combined with `overflow:hidden` and `translateY(-16px)`.

Fix: `frontend/public/novamart-logo-clear.png` is cropped to `(12,188,1492,516)` and resized to `900×311`, retaining full transparent padding around the artwork. Header, footer, and admin brand use this asset with `width` set and `height: auto`, no `overflow:hidden`, no `transform`. Verified 200 on both pages and the image route.

---

## 9. Implemented vs. Missing — Gap Analysis

### 9.1 Implemented ✅
- Local PostgreSQL connection, Prisma schema, startup seeding of catalog and historical orders.
- Public catalog/category/health APIs.
- Admin login/logout/me with bcrypt + JWT httpOnly cookie.
- Admin overview analytics (revenue, orders, stock, categories, customers, top items, statuses, 14-day trend).
- Admin product CRUD + feature toggle + image upload (local disk) and image URL fallback.
- Admin order listing, search/filter, and status transitions.
- Checkout order sync to PostgreSQL with stock decrement.
- Full-logo visibility and responsive header/footer/admin styling.
- Deterministic formatting to avoid React hydration mismatches.

### 9.2 Missing / Needs to Be Implemented 🔴

#### P0 — Security & Data Integrity (do before any deployment)
1. **Customer authentication.** There is no customer signup/login/session. Checkout accepts an arbitrary email and upserts a `User` with placeholder password `'not-used'`. Need proper customer registration, bcrypt hashing, login, JWT/session, and authorization for `/orders`, `/account`.
2. **Authorization on orders.** `POST /api/orders` is public; `GET /api/admin/orders` is admin-only. Add `GET /api/orders/me` for customers and never expose all orders to a non-admin.
3. **Order item immutability.** Currently deleting a product deletes its `OrderItem` rows, corrupting historical revenue/analytics. Add `productName` snapshot to `OrderItem`, `onDelete: Restrict`, and soft delete on products (`deletedAt`).
4. **Secrets & config.** Replace local `JWT_SECRET`, admin hash, and DB password with secure generated production secrets via a secret manager. Never commit `backend/.env`.
5. **Upload hardening.** Add rate limiting on `/api/admin/uploads/image`, image dimension/size validation, virus scanning or S3-backed storage, and a cleanup job for orphaned files when products are edited/deleted.
6. **Input validation layer.** DTOs with `class-validator` / Zod across all endpoints instead of ad-hoc `asString`/`asNumber` checks. Add `ValidationPipe({ whitelist: true, transform: true })`.
7. **CSRF protection.** Cookie-based admin auth with `sameSite=lax` needs CSRF tokens or `Origin` checking for state-changing requests in production.

#### P1 — Core Commerce Functionality
8. **Real payment processing.** Checkout is demo-only ("No payment is charged"). Integrate Stripe / Flutterwave / local RWF payment provider with webhooks, idempotency, and `PAID` status transitions.
9. **Storefront catalog unification.** `frontend/lib/catalog.ts` merges ~24 demo-only products from `demo-data.ts` with 8 DB products. Storefront items not in Postgres cannot be purchased through `/api/orders`, and admin analytics only see the 8 DB items. **Fix:** seed all demo products into Postgres and remove client-side mock merging, or make all demo items DB-backed.
10. **Persistent cart and wishlist.** Cart/wishlist/order history currently live in `localStorage`; add `Cart`, `CartItem`, `Wishlist` tables and APIs so carts work across devices.
11. **Inventory concurrency.** Stock decrement is transactional but not atomic against concurrent checkouts; use `updateMany` with `stock: { gte: quantity }` conditional check or row-level locking to prevent overselling.
12. **Shipping & delivery.** Delivery fee is a flat client-supplied number. Add shipping zones/rates, carrier integration, tracking numbers, and delivery estimates.
13. **Order lifecycle automation.** Stock restoration on cancellation/refund; automatic status notifications; partial refunds and returns.
14. **Seller module.** `/seller` is largely demo; add seller onboarding, KYC, store management, commission calculation, payouts, and seller-scoped permissions.

#### P2 — Platform & Operations
15. **Transactional email / SMS.** Order confirmations, status updates, password resets, low-stock admin alerts (Resend/SendGrid/Twilio).
16. **Object storage & CDN.** Replace local `backend/uploads/` with S3/Cloudflare R2; local disk is ephemeral on most hosts and lost between deploys.
17. **Search & filtering.** Full-text search, facets, sorting, price ranges; move filter logic from client demo data to Postgres queries.
18. **Automated tests.** Zero unit/e2e tests currently. Add Vitest unit tests for services/analytics and Playwright E2E for login, product CRUD, upload, checkout.
19. **CI/CD & migrations.** Add GitHub Actions (lint, typecheck, build, test), Prisma migration history (`prisma migrate dev` → committed migrations), and staging/production pipelines.
20. **Rate limiting & DDoS protection.** Global throttler exists (30 req/min) but tune per route and put a WAF/CDN in front for production.
21. **Logging, metrics, alerting.** Structured logging (`pino`), request IDs, error tracking (Sentry), and `@nestjs/observe` linkage (`npx @nestjs/observe link` + env keys).
22. **Admin RBAC & audit log.** Single admin today; add roles/permissions and an `AuditLog` table recording who changed what (products, prices, statuses).
23. **Accessibility & i18n.** Keyboard-focus audits, ARIA labels on icon buttons, currency/language switching beyond the demo picker.
24. **Legal & compliance.** Terms/privacy pages, GDPR data export/deletion, tax calculation, invoice generation.
25. **Database backups.** Scheduled `pg_dump` backups and a documented restore procedure.

---

## 10. Known Technical Debt & Caveats

| Area | Current behavior | Risk |
| --- | --- | --- |
| `frontend/lib/catalog.ts` | Merges live `/api/products` with `demoProducts` | Demo-only items cannot be checked out; admin stats omit them |
| `admin.controller.ts` `deleteProduct` | Deletes `OrderItem` rows | Historical order totals/lines lose data |
| `orders.service.ts` `seedSampleOrders` | Runs only when `order.count() === 0` | Fine locally; must be disabled or made explicit for production |
| `backend/uploads/` | Local filesystem | Lost on redeploy; not shared across replicas |
| `store-provider.tsx` | `localStorage` cart/orders | Not authoritative; can be tampered with |
| `products.service.ts` startup seed | Seeds 8 products if empty | Should be replaced with `prisma migrate deploy && prisma db seed` |
| Admin icons | Text glyphs (`O`, `#`, `U`) | Placeholder; replace with an icon set (Lucide) |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Must be set to the real API origin in production; image `remotePatterns` derives from it |

---

## 11. Recommended Implementation Roadmap

### Phase 1 — Production foundation (1–2 weeks)
- Seed full catalog into Postgres; remove client demo-product merge.
- Add Prisma migrations; fix `OrderItem` immutability (soft delete + snapshot fields).
- Add customer auth, DTO validation, CSRF/Origin checks, atomic stock decrement.
- Switch uploads to S3/R2; secure production secrets.

### Phase 2 — Real commerce (2–4 weeks)
- Integrate payment provider + webhooks + receipt emails.
- Persistent cart/wishlist APIs; shipping zones and order tracking.
- Seller onboarding, payouts, commission logic.

### Phase 3 — Scale & quality (2–3 weeks)
- Vitest unit tests + Playwright E2E + GitHub Actions CI.
- Structured logging, Sentry, `@nestjs/observe`, backups.
- Full-text search, admin audit log & RBAC, accessibility pass.

---

## 12. Quick Command Reference

```bash
# Backend
cd backend
npm run build && npm run start:prod      # http://localhost:4000
npx prisma db push                       # sync schema
npx prisma studio                        # inspect DB
npm run lint                             # oxlint

# Frontend
cd frontend
npm run dev                              # http://localhost:3000
npx tsc --noEmit
npm run build

# Health / admin smoke test
curl http://localhost:4000/api/health
curl http://localhost:4000/api/admin/overview   # requires admin cookie
```

---

## 13. Security Note

`backend/.env` contains the PostgreSQL credentials, admin password hash, and JWT secret. It is gitignored and must never be committed, logged, or exposed in frontend code. Admin credentials are intentionally not reproduced in documentation or the UI.
