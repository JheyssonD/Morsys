# MORSYS API

Backend structured with **Vertical Slice Architecture**: feature folders with `Endpoint`, request models, validators, and handlers (no thick controllers/repositories).

## Stack

- .NET 10
- EF Core (SQL Server)
- Minimal APIs
- FluentValidation
- ASP.NET Core Identity + JWT

## Run locally

1. Start SQL Server (recommended via Compose from repo root):

   ```bash
   docker compose up -d sql-server
   ```

2. Development connection string is in `appsettings.Development.json`:

   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=localhost,14333;Database=MorsysDb;User Id=sa;Password=Morsys@Dev2024!;TrustServerCertificate=True"
   }
   ```

3. Run:

   ```bash
   dotnet run --launch-profile http
   ```

   Migrations and demo users are applied on startup. Health: http://localhost:5161/health

### Demo users (seeded)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@morsys.com` | `Admin@Morsys2024!` |
| Supervisor | `sup@morsys.com` | `Sup@Morsys2024!` |
| Operator | `op@morsys.com` | `Op@Morsys2024!` |

Locations `A1` / `A2` / `B1` / `B2` are seeded via EF `HasData`.

## Docker

From the repository root:

```bash
docker compose up -d --build
```

API: http://localhost:5000/health

## Tests

```bash
# Unit (validators) — no SQL required
dotnet test ../../tests/Morsys.Tests.Unit

# Integration — requires SQL on localhost:14333
dotnet test ../../tests/Morsys.Tests.Integration
```

Integration connection string can be overridden with `MORSYS_TEST_CONNECTION`.
