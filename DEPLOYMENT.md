# Deployment & Local Development Guide (Supabase + Cloudflare Workers `cf` CLI)

This project runs on **vinext** (Next.js App Router on Vite) with **Supabase** (PostgreSQL + Google OAuth via `@supabase/ssr`) and deploys to **Cloudflare Workers** via the **`cf` CLI**.

---

## 1. Local Development

### Prerequisites
- Node.js **22.18+** (or v24/v26)
- Dependencies installed: `npm install`

### Environment Setup
Ensure `.env` (gitignored) contains your keys:
- `TMDB_READ_ACCESS_TOKEN` (and/or `TMDB_API_KEY`)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `ADMIN_EMAILS` (optional, comma-separated Google emails for admin access)
- `ADMIN_USER_IDS` (optional, comma-separated Supabase user UUIDs for admin access)
- `RESEND_API_KEY` (optional)

Start local development (automatically syncs `.env` → `.dev.vars` for the local `workerd` runtime):

```bash
npm run dev
```

Or run with the Cloudflare CLI local Worker simulator:

```bash
npm run dev:cf
```

---

## 2. First-Time Supabase Setup (Database Schema + Google Sign-In)

Supabase hosts your **PostgreSQL database** and **Google OAuth authentication** (the Next.js/`vinext` app itself deploys to Cloudflare Workers).

### A. Push Database Schema to Your New Supabase Project
Option 1 — **Supabase CLI** (recommended):
```bash
# 1. Authenticate Supabase CLI
supabase login

# 2. Initialize local supabase/ config if not already present, then link to your project
supabase init
supabase link --project-ref <YOUR_SUPABASE_PROJECT_REF>

# 3. Apply the full idempotent schema & RLS policies to your remote database
supabase db query --remote -f db-setup.sql
```
Option 2 — **Supabase Dashboard**: Open **SQL Editor** in your Supabase project and run [`db-setup.sql`](./db-setup.sql).

### B. Enable Google Sign-In in Supabase Auth
1. In **Google Cloud Console -> APIs & Services / Google Auth Platform -> Clients**, create a **Web application** OAuth Client ID:
   - **Authorized JavaScript origins**: `http://localhost:3000` and your deployed Worker URL (`https://moviessuggestions.dheerajcarpenter21.workers.dev`).
   - **Authorized redirect URIs**: copy your Supabase callback URL (`https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`) from **Supabase Dashboard -> Authentication -> Providers -> Google**.
2. In **Supabase Dashboard -> Authentication -> Providers -> Google**, enable Google and paste your Google **Client ID** and **Client Secret**.
3. In **Supabase Dashboard -> Authentication -> URL Configuration**:
   - Set **Site URL** to your production URL (or `http://localhost:3000` while testing locally).
   - Add both `http://localhost:3000/auth/callback` and `https://moviessuggestions.dheerajcarpenter21.workers.dev/auth/callback` to **Redirect URLs**.

---

## 3. First-Time Deploy to Cloudflare Workers (`cf` CLI)

All Worker configuration lives in [`cloudflare.config.ts`](./cloudflare.config.ts) and [`vite.config.ts`](./vite.config.ts).

```bash
# 1. Log in to Cloudflare
npx cf auth login

# 2. Sync .env -> .dev.vars and build the Worker bundle
cp -f .env .dev.vars
npm run build

# 3. First deploy (creates the "moviessuggestions" Worker and uploads secrets from .dev.vars)
npx cf deploy --secrets-file .dev.vars

# 4. Subsequent code deploys
npm run deploy
```
