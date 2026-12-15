# MORSYS

**Manufacturing Order Receiving System** — a production-oriented MVP for receiving, tracking, and auditing manufacturing orders.

[![CI](https://github.com/JheyssonD/Morsys/actions/workflows/ci.yml/badge.svg)](https://github.com/JheyssonD/Morsys/actions/workflows/ci.yml)
[![.NET](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![SQL Server](https://img.shields.io/badge/SQL%20Server-2022-CC2927?logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/sql-server)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Stack: **.NET 10** Minimal APIs (Vertical Slice Architecture) + **Angular 21** (standalone components, Signals) + SQL Server + JWT Identity.

> **Portfolio / demo MVP.** All passwords and JWT keys in this repo are **demo-only**. See [SECURITY.md](SECURITY.md).

---

## Quick start (one command)

```bash
docker compose up -d --build
```

| Service | URL |
|---------|-----|
| UI | http://localhost:4200 |
| API health | http://localhost:5000/health |
| SQL Server | `localhost:14333` |

> Requires Docker Desktop (or Engine). The UI Nginx container proxies `/api/*` to the API. Optional overrides: copy [`.env.example`](.env.example) to `.env`.

---

## Demo credentials (local / Docker only)

Seeded automatically on API startup. **Do not use these values in production.**

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@morsys.com` | `Admin@Morsys2024!` |
| Supervisor | `sup@morsys.com` | `Sup@Morsys2024!` |
| Operator | `op@morsys.com` | `Op@Morsys2024!` |

| Resource | User | Password |
|----------|------|----------|
| SQL Server (`sa`) | `sa` | `Morsys@Dev2024!` |

---

## Screenshots

| Login | Orders list |
|-------|-------------|
| ![Login](docs/screenshots/login.png) | ![Orders](docs/screenshots/orders-list.png) |

| Create order | Receive order |
|--------------|---------------|
| ![Create](docs/screenshots/create-order.png) | ![Receive](docs/screenshots/receive-order.png) |

| Order history / audit trail | Mobile layout |
|-----------------------------|---------------|
| ![History](docs/screenshots/order-history.png) | ![Mobile](docs/screenshots/mobile.png) |

| Dark mode |
|-----------|
| ![Dark mode](docs/screenshots/dark-mode.png) |

---

## Architecture

```mermaid
flowchart TB
  subgraph client [Angular_21_UI]
    Login[Login_JWT]
    Orders[Orders_list_modals]
    Theme[Dark_light_i18n]
  end

  subgraph api [NET_10_Minimal_API]
    Endpoints[Feature_endpoints]
    Validators[FluentValidation]
    Handlers[Slice_handlers]
    Identity[ASP_NET_Identity_JWT]
  end

  subgraph data [SQL_Server]
    OrdersTable[Orders]
    Events[OrderEvents_audit]
    Locations[Locations]
  end

  Login --> Identity
  Orders --> Endpoints
  Endpoints --> Validators --> Handlers
  Handlers --> OrdersTable
  Handlers --> Events
  Handlers --> Locations
```

**Vertical Slice flow:** HTTP request → endpoint → FluentValidation → handler → EF Core → `OrderEvent` audit trail on every state change.

See [ARCHITECTURE.md](ARCHITECTURE.md) for design notes.

---

## Local development

### Database only (Docker)

```bash
docker compose up -d sql-server
```

Connection string (also in `src/Morsys.Api/appsettings.Development.json`):

```
Server=localhost,14333;Database=MorsysDb;User Id=sa;Password=Morsys@Dev2024!;TrustServerCertificate=True
```

### Backend (.NET 10)

```bash
cd src/Morsys.Api
dotnet run --launch-profile http
```

API: http://localhost:5161 — migrations and demo users run on startup. Override JWT with env `Jwt__Key` (see `.env.example`).

### Frontend (Angular 21)

```bash
cd ui/morsys-ui
npm install
npm start
```

UI: http://localhost:4200 — `proxy.conf.json` forwards `/api` to the local API.

---

## Testing

### Automatic CI (push / PR)

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) builds the API, runs **unit** tests, and builds/tests the Angular app.

```bash
dotnet test tests/Morsys.Tests.Unit
cd ui/morsys-ui && npm run test
```

### Integration tests (manual)

[`.github/workflows/integration.yml`](.github/workflows/integration.yml) runs on **workflow_dispatch** with a SQL Server service container.

Locally (SQL on `localhost:14333`):

```bash
dotnet test tests/Morsys.Tests.Integration
```

Optional override: `MORSYS_TEST_CONNECTION` environment variable.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| API | .NET 10, Minimal APIs, EF Core, FluentValidation, ASP.NET Identity + JWT |
| UI | Angular 21, Signals, standalone components, Tailwind, ngx-translate, Vitest |
| Data | SQL Server 2022 |
| Ops | Docker Compose, Nginx reverse proxy, GitHub Actions |

---

## GitHub repository About

- **URL:** https://github.com/JheyssonD/Morsys
- **Description:** `Manufacturing Order Receiving System — .NET 10 Minimal APIs + Angular 21, Vertical Slice Architecture, JWT, Docker Compose`
- **Topics:** `dotnet`, `csharp`, `angular`, `minimal-apis`, `vertical-slice-architecture`, `sql-server`, `jwt`, `docker`, `docker-compose`, `manufacturing`, `ef-core`, `fluentvalidation`, `portfolio`

---

## License

[MIT](LICENSE) — portfolio / demo MVP. Demo credentials and JWT signing keys are for **local use only** ([SECURITY.md](SECURITY.md)).
