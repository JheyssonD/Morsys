# MORSYS - Manufacturing Order Receiving System

MORSYS is a production-ready MVP application built using **.NET 10** (Minimal APIs, Vertical Slice Architecture) and **Angular 22** (Standalone Components, Signals).

---

## 🚀 Deployment (Docker)

The easiest way to run the entire stack (SQL Server, Backend API, and Angular UI) is using Docker Compose. The environment is multi-stage dockerized for production efficiency.

### Prerequisites
- Docker Desktop or Docker Engine installed.

### Steps to Deploy
1. Open a terminal at the root of the repository (`/Morsys`).
2. Run the stack:
   ```bash
   docker-compose up -d --build
   ```
3. Test the connectivity:
   - **Frontend UI:** `http://localhost:4200`
   - **Backend API Health:** `http://localhost:5000/health`
   - **SQL Server:** Exposed on `localhost:14333` (Credentials: `sa` / `Morsys@Dev2024!`)

*Note: The frontend UI uses Nginx as a reverse proxy, forwarding API requests seamlessly to the backend container under `/api/*`.*

---

## 🔒 Authentication (JWT)

The MORSYS platform is secured using ASP.NET Core Identity with JWT Bearer authentication. All application endpoints (Orders, Locations) are protected.

On application startup, the database automatically seeds role structures and test accounts. 
You can log into the MVP portal using the following default administrator credentials:
- **Email**: `admin@morsys.com`
- **Password**: `Admin@Morsys2024!`

---

## 💻 Local Development

If you prefer to run the components independently for development:

### 1. Database
Ensure you have a local SQL Server instance or use the Docker one:
```bash
docker-compose up -d sql-server
```

### 2. Backend API (.NET 10)
Navigate to the API folder, ensure the database is generated (if first time), and run:
```bash
cd src/Morsys.Api
dotnet ef database update
dotnet run
```
*The API will be available at `https://localhost:5001` or `http://localhost:5000` depending on `launchSettings.json`.*

### 3. Frontend UI (Angular 22)
Navigate to the UI folder, install dependencies, and start the development server:
```bash
cd ui/morsys-ui
npm install
npm start
```
*The UI will be available at `http://localhost:4200` with hot-reload enabled.*

---

## 🧪 Testing

### Backend (xUnit)
```bash
cd tests/Morsys.Tests.Integration
dotnet test
```

### Frontend (Unit / Vitest)
```bash
cd ui/morsys-ui
npm run test
```

### Visual & Acceptance Testing (Browser)
To visually test the application, layouts, and data interactions directly in a browser:
1. Ensure the backend and frontend are running (via Docker or locally).
2. Open your preferred browser and navigate to `http://localhost:4200`.
3. Open the **Developer Tools (F12)** to test responsiveness (e.g., 1080p, 2K) and track XHR Network requests to the `/api/*` endpoints.
4. **Locales**: Use the Language Switcher in the top header to instantly verify i18n translations across the components.
