# SawaSwap Website

## Local setup

1. Copy `.env.example` to `.env`.
2. In Supabase, open **Project Settings -> API Keys** and copy the Project URL and publishable key (or legacy `anon` key) into `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Run `npm install`.
4. Run `npm run dev`.

Use only the publishable/`anon` key in the browser app. Never put a `service_role` or secret key in a `VITE_` variable. For a deployed site, add the same two variables to its hosting provider and redeploy.

## Supabase auth redirect setup

This website now handles both email verification and password recovery on:

- `https://www.sawaswap.com/auth/verified`
- `http://localhost:5173/auth/verified`

Add both URLs to Supabase:

1. Supabase Dashboard -> Authentication -> URL Configuration.
2. Add the two URLs above under Redirect URLs.
3. Keep using `/auth/verified` as the `redirectTo` value when sending password reset emails from the app.

When Supabase sends a recovery link with `type=recovery`, the page shows the reset-password form. For normal verification links, it still shows the verified screen.

## Admin dashboard

This website now includes:

- `/admin/login` for admin sign-in
- `/admin/dashboard` for admin CRUD management

Admin access is gated by `profiles.is_admin = true`.

Before using the admin dashboard, run the SQL migration in:

- `supabase/migrations/20260518120000_admin_controls.sql`
- deploy the edge function in `supabase/functions/admin-reset-password`

That migration adds:

- `profiles.is_admin`
- `trade_offers.admin_review_status`
- `trade_offers.admin_reviewed_at`
- `trade_offers.admin_review_notes`

Use `trade_offers.admin_review_status = 'approved'` for offers that should be public. Admins can also set the value to `cancelled`.

For admin password resets, make sure the deployed edge function has access to:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
