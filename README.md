# AI VIDEO MASTERY

**Create Better. Create Smarter.**

AI VIDEO MASTERY is an all-in-one AI creator platform uniting **AI Video Creation**, a **11-Category Master Prompt Marketplace**, **Business Video Advertising Services**, **10 Creative Production Services**, and **11 AI Creator Tools** across a **Next.js** web platform and a **Flutter** Android application sharing one unified backend and database.

---

## Key Architecture & Features

- **Unified Web + Android Backend**: One user account works across both the website (`web/`) and Android app (`android_app/`).
- **Server-Side Platform Permissions**: Website visitors get previews, discovery, portfolio, tutorials, blog, contact, and limited starter tools; full creator tools, complete copyable prompts, service order submission with file uploads, and deliverable downloads are protected server-side for verified Android App sessions (`feature_permissions` table, toggleable from the Admin Dashboard).
- **Free Launch Model (Future-Ready Monetization)**: Subscriptions and one-time payments are disabled at launch (`subscriptions_enabled: false`, `one_time_payments_enabled: false`), while PostgreSQL tables (`subscription_plans`, `payments`) and Admin toggles are ready for future activation.
- **Real Configurable AI API**: AI Creator Tools connect to Google Gemini or OpenAI-compatible APIs configured via server-side environment variables or the Admin Dashboard. When unconfigured, tools display a clear setup state rather than fake outputs.
- **Customer & Admin Dashboards**:
  - **Customer Dashboard (`/dashboard`)**: Order tracking across 8 production stages (`Pending` → `Delivered`), project progress, saved prompts, notifications, support tickets, and profile/theme preferences.
  - **Admin Dashboard (`/admin`)**: Role-protected management for Users, Prompts, Products, Categories, Services, Orders, Files, Portfolio, Tutorials, Blog, Support Tickets, Web/App CMS, Feature Permissions, App Versions, AI Provider, and Monetization settings.

---

## Repository Structure

```text
ai-video-mastery/
├── web/                  # Next.js 15 (App Router) + TypeScript + Tailwind CSS + Backend APIs
├── android_app/          # Flutter (Material 3) Android application + Gradle release config
├── supabase/             # PostgreSQL migrations, RLS policies, Storage buckets, and seed SQL
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_rls_policies.sql
│   │   └── 003_storage_buckets.sql
│   └── seed.sql
└── docs/                 # Architecture, Supabase setup, and Android APK build guides
```

---

## Local Web Development Setup

### Prerequisites
- Node.js 20+ (LTS) and npm

### 1. Configure Environment Variables
```bash
cd web
cp .env.example .env.local
```
Edit `web/.env.local` as needed:
- Leave Supabase variables blank to run in **Local Persistent DB Mode** (`web/data/local-db.json`, excluded from Git).
- Fill `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to connect **Supabase Cloud**.
- Set `GEMINI_API_KEY` or `OPENAI_API_KEY` (or configure via Admin Dashboard) to enable live AI Creator Tools.
- Always set strong random values for `AUTH_SECRET`, `ANDROID_APP_CLIENT_SECRET`, and `DEFAULT_ADMIN_PASSWORD` in production.

### 2. Install & Run
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:3000`.

---

## Supabase Production Setup

See [docs/SUPABASE_SETUP_GUIDE.md](docs/SUPABASE_SETUP_GUIDE.md) for step-by-step instructions to execute the SQL migrations in `supabase/migrations/` and `supabase/seed.sql`.

---

## Android App & Release APK Build

See [docs/ANDROID_APK_BUILD_GUIDE.md](docs/ANDROID_APK_BUILD_GUIDE.md) for Flutter prerequisites, generating a release signing keystore (`android_app/android/key.properties`), and building a signed release APK.

---

## Security Notes

- Never commit `.env.local`, `key.properties`, `*.jks`, `*.keystore`, or `web/data/local-db.json`.
- Service role keys (`SUPABASE_SERVICE_ROLE_KEY`) and AI provider API keys are strictly server-side and never exposed to client bundles.
