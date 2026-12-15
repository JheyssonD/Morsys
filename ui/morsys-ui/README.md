# Morsys UI

Angular **21** frontend for MORSYS: standalone components (no NgModules), Signals, Tailwind + BEM-friendly SCSS, ngx-translate (ES/EN), and Vitest.

## Prerequisites

- Node.js **22+**
- Running MORSYS API (Docker Compose or `dotnet run` in `src/Morsys.Api`)

## Run locally

```bash
npm install
npm start
```

Open http://localhost:4200/

`proxy.conf.json` forwards `/api/*` to `http://localhost:5161` (API http launch profile).

## Build & test

```bash
npm run build
npm run test
```

## Docker

From the repository root:

```bash
docker compose up -d --build
```

UI: http://localhost:4200 — Nginx proxies `/api/*` to the API container.

## Demo login

Seeded by the API (local/demo only):

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@morsys.com` | `Admin@Morsys2024!` |
| Supervisor | `sup@morsys.com` | `Sup@Morsys2024!` |
| Operator | `op@morsys.com` | `Op@Morsys2024!` |
