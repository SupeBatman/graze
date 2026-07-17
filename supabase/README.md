# Supabase setup

Run these in order in the Supabase SQL Editor for your project.

1. [`migrations/001_initial.sql`](migrations/001_initial.sql) — tables, RLS, `get_suggestions` function
2. [`seed.sql`](seed.sql) — 54 meals (6 AM–11 PM catalog)

## Auth providers

- **Email:** Authentication → Providers → Email → enable OTP/magic link
- **Apple (iOS):** Authentication → Providers → Apple → configure with Apple Developer credentials

## Redirect URLs

Add to Authentication → URL Configuration:

- `http://localhost:5173/**` (local dev)
- `capacitor://localhost/**` (iOS WebView)
- `app.graze.mvp://**` (optional deep link scheme)

## Verify

After seeding, run:

```sql
SELECT count(*) FROM meals;          -- expect 54
SELECT * FROM get_suggestions(7, ARRAY['Dairy-free']);
```
