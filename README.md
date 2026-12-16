# BACHAT CLUB — Buy Together. Save Together.

Community group-buying platform launching in **Peshawar, Pakistan**.

## Quick Start (Zero-Config Demo Mode)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Without Supabase environment variables, the app runs in **DEMO MODE** using `localStorage` and `BroadcastChannel` for cross-tab realtime simulation.

## Scripts
- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run test` — Run Vitest unit tests
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check

## Environment Variables
Copy `.env.example` to `.env.local` to connect a Supabase project:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)
