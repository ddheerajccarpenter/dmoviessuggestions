# Deployment Guide for DRecom

This document provides a step-by-step guide to push the **DRecom** repository to GitHub and deploy the application to production.

---

## 1. Pushing Code to GitHub

### Step 1: Initialize and Commit Locally
Ensure all files are saved and `.env` is ignored:

```bash
# Verify git status (confirm .env and .env.local are NOT staged)
git status

# Stage all files
git add .

# Commit changes
git commit -m "feat: complete DRecom movie & series platform ready for deployment"
```

### Step 2: Create a New GitHub Repository
1. Go to [github.com/new](https://github.com/new).
2. Repository Name: `dmoviessuggestions`.
3. Set Visibility: **Public** or **Private**.
4. Leave "Initialize this repository with a README" **unchecked** (we already have one).
5. Click **Create repository**.

### Step 3: Link and Push to GitHub
Run the following commands in your terminal:

```bash
# Set default branch name
git branch -M main

# Add your GitHub remote (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/dmoviessuggestions.git

# Push code to GitHub
git push -u origin main
```

---

## 2. Cloud Services & API Keys Setup

Before deploying, configure your required backend services:

### A. Supabase (Database & Persistence)
1. Log in or create a project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** -> **New query**.
3. Copy the entire contents of [`db-setup.sql`](./db-setup.sql) and paste it into the editor.
4. Click **Run** to provision tables (`profiles`, `watchlists`, `watchlist_items`, `swipe_history`, `collections`, `room_preferences`, `platform_analytics`, etc.) and Row Level Security policies.
5. In **Project Settings** -> **API**, copy:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **service_role secret key** (`SUPABASE_SERVICE_ROLE_KEY`)

### B. Clerk (Authentication)
1. Go to [dashboard.clerk.com](https://dashboard.clerk.com) and create an application.
2. Under **Configure** -> **API Keys**, copy:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_...`)
   - `CLERK_SECRET_KEY` (`sk_...`)
3. Under **Paths** (or URL routing), ensure paths match:
   - Sign-in URL: `/sign-in`
   - Sign-up URL: `/sign-up`
   - After sign-in URL: `/`
   - After sign-up URL: `/`

### C. TMDB (The Movie Database)
1. Sign in at [themoviedb.org](https://www.themoviedb.org).
2. Go to **Settings** -> **API** -> Create / view your API credentials.
3. Copy:
   - `TMDB_READ_ACCESS_TOKEN` (v4 Read Access Bearer Token - recommended)
   - Or `TMDB_API_KEY` (v3 API key)

### D. Google Gemini (AI Search & Recommendations)
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Create an API Key and copy `GEMINI_API_KEY`.

---

## 3. Deploying to Vercel (Recommended)

Vercel is the optimal hosting platform for Next.js 16 App Router (with Server Actions, Partial Prerendering, and Middleware).

### Option A: Import via Vercel Dashboard (Fastest)

1. Go to [vercel.com/new](https://vercel.com/new) and log in with your GitHub account.
2. Select **Import Git Repository** and choose your `dmoviessuggestions` repository.
3. Framework Preset: **Next.js** (automatically detected).
4. Expand the **Environment Variables** section and add:

| Key | Example / Format | Required |
| :--- | :--- | :---: |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOi...` | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOi...` | Yes |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_live_...` or `pk_test_...` | Yes |
| `CLERK_SECRET_KEY` | `sk_live_...` or `sk_test_...` | Yes |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` | Yes |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` | Yes |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`| `/` | Yes |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL`| `/` | Yes |
| `TMDB_READ_ACCESS_TOKEN` | `eyJhbGciOi...` | Yes |
| `TMDB_API_KEY` | `af86870e...` | Optional (if access token provided) |
| `GEMINI_API_KEY` | `AQ...` | Yes |
| `RESEND_API_KEY` | `re_...` | Optional |
| `ADMIN_CLERK_IDS` | `user_...` | Optional (for admin dashboard access) |

5. Click **Deploy**. Vercel will automatically build and assign a production URL (e.g. `https://dmoviessuggestions.vercel.app`).
6. Every time you push to `main` / `master`, Vercel will automatically trigger a new zero-downtime production deployment.

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Link and deploy
vercel

# Deploy to production
vercel --prod
```

---

## 4. Post-Deployment Configuration

### Update Clerk Allowed Redirect Origins
1. In your **Clerk Dashboard** -> **Configure** -> **Domains / API Keys**.
2. Add your production domain (e.g., `https://your-domain.vercel.app`).

### Verify Production Features
- [ ] Visit home page `/` and ensure movie carousels load from TMDB.
- [ ] Test Clerk sign-in at `/sign-in`.
- [ ] Test watchlist additions and swipe mode `/swipe`.
- [ ] Test "What should I watch tonight?" flow at `/watch-tonight`.
- [ ] Test AI search at `/search`.
- [ ] Verify dark / light theme toggle persistence.

---

## 5. Alternative Hosting (Docker / Node Server)

If you prefer self-hosting on a VPS or cloud container (e.g. Railway, Render, Fly.io, AWS EC2):

### Running with Node.js:
```bash
# Build the application
npm run build

# Start production server on port 3000
npm run start
```
