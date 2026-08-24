# DRecom — Modern Movie & Series Discovery Platform

[![CI Pipeline](https://github.com/dheer/dmoviessuggestions/actions/workflows/ci.yml/badge.svg)](https://github.com/dheer/dmoviessuggestions/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com/)
[![Clerk](https://img.shields.io/badge/Clerk-Auth-6C47FF?style=flat-square&logo=clerk)](https://clerk.com/)
[![Google Gemini](https://img.shields.io/badge/Google-Gemini_AI-4285F4?style=flat-square&logo=google)](https://aistudio.google.com/)

> **Find something worth watching in under 60 seconds.**

**DRecom** is a movie and TV series recommendation and discovery platform designed to eliminate decision fatigue. Built with a cinema-inspired design aesthetic, real-time TMDB metadata, AI-powered natural language recommendations, interactive swipe discovery, group decision rooms, and personalized taste profiles.

---

## ✨ Features

- 🎬 **Rich Media Browsing**: Dynamic trending rails, now playing, top rated, genre feeds, and hidden gems with rich TMDB metadata and backdrop art.
- ⚡ **Interactive Swipe Mode (`/swipe`)**: Tinder-style swipe cards to quickly like/dislike movies and continuously train your personal taste profile.
- 🧠 **"What Should I Watch Tonight?" (`/watch-tonight`)**: 5-step rapid decision engine that selects the perfect title based on mood, group size, time available, type, and language.
- 🤖 **AI-Powered Natural Language Search (`/search`)**: Powered by Google Gemini. Search with conversational queries like *"mind-bending thrillers like Shutter Island with a plot twist"* or filter by decade, runtime, and genre.
- 👥 **Group Decision Rooms (`/rooms`)**: Create or join synchronized rooms with friends to vote, submit preferences, and generate instant group consensus recommendations.
- 📚 **Curated Collections (`/collections`)**: Thematic collections and editorial picks with customizable list views.
- 👤 **Personalized Taste DNA & Watchlists (`/profile`, `/watchlist`)**: Track watched history, manage custom watchlists, and visualize your genre affinity breakdown.
- 🔒 **Role-Gated Admin Suite (`/admin`)**: Manage curated collections, view aggregate platform analytics, and monitor user stats.
- 🌓 **Cinema Dual-Theme Engine**: Seamless toggle between warm off-white and cinema gold dark mode with circular reveal animations via the View Transitions API.
- 📱 **Mobile-First PWA**: Installable progressive web app with responsive top navigation and one-handed bottom navigation.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router, Server Actions, Partial Prerendering, Turbopack)
- **UI & Styling**: React 19, Tailwind CSS v4, Radix UI primitives, Lucide Icons, Framer Motion
- **Authentication**: Clerk Authentication (Middleware-protected routes)
- **Database & Storage**: Supabase (PostgreSQL with Row Level Security)
- **AI & Recommendations**: Google Gemini Generative AI SDK
- **Data Source**: TMDB (The Movie Database) API v3/v4

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v20+
- [npm](https://npmjs.com/) or [pnpm](https://pnpm.io/)
- TMDB API key ([themoviedb.org](https://www.themoviedb.org/settings/api))
- Supabase project ([supabase.com](https://supabase.com))
- Clerk account ([clerk.com](https://clerk.com))
- Google AI Studio key ([aistudio.google.com](https://aistudio.google.com))

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/dmoviessuggestions.git
cd dmoviessuggestions
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env.local` and add your API credentials:

```bash
cp .env.example .env.local
```

### 4. Setup Database Schema
Execute the SQL schema located in [`db-setup.sql`](./db-setup.sql) inside your Supabase project's **SQL Editor**.

### 5. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚙️ Environment Variables

| Variable | Description | Required |
| :--- | :--- | :---: |
| `TMDB_READ_ACCESS_TOKEN` | TMDB API v4 Read Access Bearer Token | **Yes** |
| `TMDB_API_KEY` | TMDB API v3 Key (alternative/fallback) | Optional |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL | **Yes** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Anonymous Public Key | **Yes** |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Service Role Secret Key (Server-side) | **Yes** |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Publishable API Key | **Yes** |
| `CLERK_SECRET_KEY` | Clerk Secret Key | **Yes** |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Clerk sign-in path (`/sign-in`) | **Yes** |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Clerk sign-up path (`/sign-up`) | **Yes** |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`| Redirect after sign-in (`/`) | **Yes** |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL`| Redirect after sign-up (`/`) | **Yes** |
| `GEMINI_API_KEY` | Google Gemini API Key for AI Search | **Yes** |
| `RESEND_API_KEY` | Resend API Key for email notifications | Optional |
| `ADMIN_CLERK_IDS` | Comma-separated Clerk User IDs for admin access | Optional |

---

## 📜 Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `npm run dev` | Starts local Next.js dev server with Turbopack |
| `build` | `npm run build` | Creates optimized production build |
| `start` | `npm run start` | Starts production server |
| `type-check` | `npm run type-check` | Runs TypeScript type verification (`tsc --noEmit`) |
| `generate-icons` | `node scripts/generate-icons.js` | Generates PWA icons |

---

## 🚢 Deployment

For complete, step-by-step instructions on deploying to **Vercel** or self-hosting with **Docker / Node.js**, refer to the [**Deployment Guide (DEPLOYMENT.md)**](./DEPLOYMENT.md).

---

## 📂 Project Structure

```
dmoviessuggestions/
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI workflow
├── public/
│   ├── icons/                   # PWA application icons
│   └── manifest.webmanifest     # Web App Manifest
├── src/
│   ├── app/                     # Next.js App Router routes
│   │   ├── admin/               # Role-gated admin console
│   │   ├── collections/         # Curated lists & collections
│   │   ├── discover/            # Category & mood discovery
│   │   ├── movies/[id]/         # Movie detail pages
│   │   ├── profile/             # Taste profile & preferences
│   │   ├── rooms/               # Real-time group decision rooms
│   │   ├── search/              # Gemini AI & filtered search
│   │   ├── series/[id]/         # TV Series detail pages
│   │   ├── swipe/               # Tinder-style swipe discovery
│   │   ├── watch-tonight/       # 5-step quick decision flow
│   │   ├── watchlist/           # User watchlists
│   │   ├── layout.tsx           # Shell, providers, global fonts
│   │   └── page.tsx             # Home landing page
│   ├── components/              # Modular UI & feature components
│   │   ├── home/                # Hero banner, media rails, movie cards
│   │   ├── layout/              # TopNav, BottomNav, Logo
│   │   ├── movie/               # Media action buttons & cards
│   │   ├── theme/               # ThemeProvider & View Transition toggle
│   │   └── ui/                  # Accessible UI primitives (dialog, tabs, etc.)
│   ├── lib/                     # Core services & utilities
│   │   ├── actions.ts           # Next.js Server Actions
│   │   ├── env.ts               # Typed environment loader
│   │   ├── gemini.ts            # Gemini AI recommendation client
│   │   ├── rooms-actions.ts     # Room state & consensus calculations
│   │   ├── supabase.ts          # Supabase client & admin instances
│   │   ├── tmdb.ts              # Server-cached TMDB API client
│   │   └── utils.ts             # Tailwind class merger & helper utils
│   └── types/                   # TypeScript interfaces & types
├── .env.example                 # Environment template
├── .gitignore                   # Git ignore specifications
├── db-setup.sql                 # Complete Supabase PostgreSQL schema
├── DEPLOYMENT.md                # Cloud deployment guide
├── next.config.ts               # Next.js configuration & image domains
├── package.json                 # Project dependencies & scripts
└── tsconfig.json                # TypeScript compiler configuration
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
