# NOVAMART

Responsive Next.js storefront and NestJS commerce API.

## Webapp coverage

The frontend now includes the customer-facing commerce shell:

- Discovery: landing page, category hub, catalog search/filter/sort, deals and product detail.
- Decision support: wishlist, side-by-side comparison, and the NOVA assistant with an explicit cart-approval step. NOVA never pays, refunds or transfers money.
- Checkout preview: basket, delivery details, payment-method selection (MTN MoMo, Airtel Money, Visa/Mastercard, bank transfer), order confirmation and order tracking.
- Marketplaces: digital products, professional services, social/live commerce previews, and a seller hub.
- Account and trust: demo sign-in, account preferences, admin portal entry point, payment/security guardrails, loading/error/404 states and responsive navigation.

Cart, wishlist, orders and demo profile are stored in the browser. No payment is charged and no raw card details or CVV are collected. Live payments, real authentication, seller APIs, digital delivery, scheduling, logistics, streaming, AI provider calls and admin operations still require their backend services and provider credentials.

## Start infrastructure

```powershell
docker compose up -d
```

## Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run db:generate
npm run dev
```

API documentation is available at http://localhost:4000/docs.

The admin portal is at http://localhost:3000/admin. The local admin credentials are
configured in `backend/.env`; the password is stored as a bcrypt hash, not plaintext.
For deployments, set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (bcrypt), and a unique
`JWT_SECRET` of at least 32 random characters in the backend environment.

## Frontend

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

The conventional `npm run dev` command works for both projects. `npm run de` is also accepted as a convenience alias.

## Production containers

Docker Desktop or Docker Engine must be installed.

```powershell
npm start
```

Stop the stack with:

```powershell
npm run stop
```
