# AgriPulse AI — Frontend

Production-ready React 19 frontend for the AI-Powered Precision Agriculture Platform.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 + Shadcn UI (Radix)
- React Query + React Router v7
- Leaflet + Leaflet.draw (maps)
- Chart.js (analytics charts)
- Framer Motion (animations)
- i18next (English, Hindi, Punjabi)

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Demo Login (Mock Mode)

Mock mode is enabled by default (`VITE_USE_MOCK=true`).

| Role   | Email                 | Password |
|--------|-----------------------|----------|
| Farmer | any email             | 4+ chars |
| Admin  | admin@agripulse.ai    | 4+ chars |
| OTP    | any phone             | 123456   |

## Environment Variables

| Variable            | Default                        | Description              |
|---------------------|--------------------------------|--------------------------|
| VITE_API_BASE_URL   | http://localhost:8000/api/v1   | Backend API base URL     |
| VITE_USE_MOCK       | true                           | Use mock data (no API)   |
| VITE_APP_NAME       | AgriPulse AI                   | Application name         |

## Pages

### Auth
- Login, Register, Forgot Password, OTP Login, Email Verification, Admin Login

### Farmer
- Dashboard, Farms (list/create/edit/detail), Satellite Analytics, Analytics, Irrigation, Weather, Reports, Notifications, AI Chatbot

### Admin
- Dashboard, Users, Farms, Satellite Images, Predictions, Reports, Activity Logs

## Project Structure

```
src/
├── app/           # Router, providers, App entry
├── components/    # ui/, layout/, maps/, charts/, common/
├── features/      # Feature-sliced pages (auth, dashboard, farms, ...)
├── hooks/         # React Query hooks
├── lib/           # API client, utils, mock data, i18n
├── stores/        # Auth & theme context
├── styles/        # Global CSS + Tailwind
└── types/         # TypeScript interfaces
```

## Build & Deploy

```bash
npm run build    # Production build → dist/
npm run preview  # Preview production build
```

Deploy to Vercel — `vercel.json` included with SPA rewrites.
