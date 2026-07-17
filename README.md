# Graze

Mobile-first meal timing app. Know what to eat at any hour of the day.

## Quick start (local database)

No Supabase or Docker required. Data lives in **IndexedDB** in the browser/WebView.

```bash
npm install
cp .env.example .env   # VITE_DATA_MODE=local is the default
npm run dev
```

Sign in with any email, then use code **`123456`**.

On iOS simulator:

```bash
npm run ios
```

Sign in with Apple works in local mode (creates a dev user instantly).

## Data modes

| Mode | Env | Storage |
|------|-----|---------|
| **Local** (default) | `VITE_DATA_MODE=local` | IndexedDB in browser |
| **Supabase** | `VITE_DATA_MODE=supabase` + keys | Cloud Postgres |

If `VITE_DATA_MODE` is unset and Supabase keys are missing, local mode is used automatically.

## Features

- Email OTP auth (local: fixed code `123456`; Supabase: real email)
- Sign in with Apple (iOS; local: instant dev login)
- Dietary restriction filtering on meal suggestions
- Today's meal plan persisted per user
- Loading, error, and empty states

## Switch to Supabase (when ready)

1. Create a project at [supabase.com](https://supabase.com)
2. Run [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql) and [`supabase/seed.sql`](supabase/seed.sql)
3. Update `.env`:

```
VITE_DATA_MODE=supabase
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

See [`supabase/README.md`](supabase/README.md) for details.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Web dev server (local DB) |
| `npm run build` | Production build |
| `npm run ios` | iOS simulator |

Design reference: [`design_handoff_graze/`](design_handoff_graze/)
