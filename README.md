# NOVAMART

Responsive Next.js storefront and NestJS commerce API.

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
