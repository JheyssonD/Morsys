# Morsys UI

This frontend aligns with Angular 22 best practices: Fully standalone (`No NgModules`), modern Reactivity (`Signals`), Mobile-First BEM SCSS `styles`, and uses `Vitest` for the testing layer.

## 🚀 How to Run Locally

1. **Install Dependencies:**
   Ensure Node 22+ is installed, then run:
   ```bash
   npm install
   ```
2. **Start the Development Server:**
   ```bash
   npm start
   ```
   Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## 🔗 Proxy Configuration
For local development, API requests should proxy to your local `.NET 10 API`. 
If you use `docker-compose` at the root directory, `localhost:4200/api/*` routing works via the reverse proxy Nginx container rules!

## 🧪 Testing

This project uses **Vitest** for incredibly fast component testing with a Jasmine-layer syntax interface (`describe`, `it`, `vi.fn()`, `vi.spyOn`).
```bash
npm run test
```

## 🐋 How to Deploy
The application runs behind a clean `nginx:alpine` multi-stage container when deployed via Docker.
1. Form the root of the repository:
   ```bash
   docker-compose up -d morsys-ui
   ```
2. The UI will hit localhost `http://localhost:4200` directly exposed by docker networking.
