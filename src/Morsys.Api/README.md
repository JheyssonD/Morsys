# MORSYS API - Backend

This backend is structured using **Vertical Slice Architecture**, removing thick controllers and repositories in favor of isolated feature handlers (`Endpoint`, `Request`, `Validator`, `Handler`).

## 🛠️ Stack
- .NET 10
- EF Core (SQL Server)
- Minimal APIs
- FluentValidation

## 🚀 How to Run Locally

1. Update the connection string in `appsettings.Development.json` to point to a valid SQL server (e.g., your default local instance or the docker `sql-server` instance).
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=localhost,14333;Database=MorsysDb;User Id=sa;Password=Morsys@Dev2024!;TrustServerCertificate=True"
   }
   ```
2. Apply Entity Framework migrations (ensure the `dotnet-ef` global tool is installed):
   ```bash
   dotnet ef migrations add InitialCreate
   dotnet ef database update
   ```
   *(This will also instantiate base seed data like 'A1' and 'A2' locations).*
3. Run the application:
   ```bash
   dotnet run
   ```

## 🐋 How to Deploy
The API uses a multi-stage Dockerfile located at the `src` level. The easiest way to deploy it alongside its DB is via `docker-compose` at the project root:
```bash
cd ../../
docker-compose up -d morsys-api
```

## 🧪 Tests
Tests use **xUnit** and integration tests use `WebApplicationFactory`. To test the integration suite, ensure you run from the `Morsys.slnx` context.
```bash
dotnet test
```
