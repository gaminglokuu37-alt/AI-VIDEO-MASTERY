# AI VIDEO MASTERY — System Architecture

**Brand:** AI VIDEO MASTERY  
**Tagline:** Create Better. Create Smarter.

## 1. Platform Overview

AI VIDEO MASTERY is a unified, full-stack creator and business advertising platform consisting of:

1. **Web Application (`web/`)**: Next.js 15 (App Router) + TypeScript + Tailwind CSS v4. Serves public SEO marketing pages, Prompt Marketplace preview, Service previews, Portfolio, Tutorials, Blog, Contact, Authentication, APK Download & Update Center, Customer Dashboard, and Admin Dashboard.
2. **Android Application (`android_app/`)**: Flutter (Material 3) mobile application sharing the exact same backend API and authentication system, unlocking the full creator experience.
3. **Backend API (`web/src/app/api/**`)**: Secure Next.js route handlers providing authentication, database CRUD, file uploads, AI Creator Tools integration, APK versioning, and server-side platform permission enforcement.
4. **Database & Storage (`supabase/`)**: PostgreSQL schema, Row Level Security (RLS), and Storage buckets (`uploads`, `deliverables`, `media`, `apk-releases`).

## 2. Dual-Adapter Persistence Strategy

The backend repository layer (`web/src/lib/db/repository.ts`) supports two modes through one unified interface:

- **Supabase Cloud Mode**: Activated automatically when `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are configured. Uses Supabase Auth, PostgreSQL, and Supabase Storage.
- **Local Development Mode**: Active when Supabase credentials are not yet provided. Uses a persistent local file-backed database (`web/data/local-db.json`) with scrypt password hashing, HMAC-SHA256 session tokens, and local disk storage (`web/storage/uploads/`), allowing full testing of every flow offline/locally without mock shortcuts.

## 3. Server-Side Web vs. Android App Permission System

Feature gating is enforced **on the server** (`web/src/lib/permissions.ts`), not by hiding UI buttons alone:

- Every protected endpoint checks `feature_permissions` (configurable live from the Admin Dashboard) against the verified request platform (`web` vs `android-app`).
- Android App requests supply `x-avm-platform: android-app` along with a client signature/token verified on the backend.
- Web clients attempting to invoke app-only endpoints (e.g., full prompt unlocks, full AI Creator Tools suite, full Video Ad/Creative Service order submission, project deliverable downloads) receive `HTTP 403` with `code: "APP_ONLY_FEATURE"` and `downloadUrl: "/download-app"`, prompting a clean app-download invitation modal.

## 4. Launch Monetization & AI Integration

- **Zero Paywall at Launch**: `monetization_config` defaults to `subscriptions_enabled: false` and `one_time_payments_enabled: false`. Tables `subscription_plans` and `payments` are ready in PostgreSQL for future activation via Admin Settings.
- **Real AI API Integration**: AI Creator Tools (`web/src/lib/ai/provider.ts`) connect to configured Gemini or OpenAI-compatible APIs. If no API key is configured, the API returns an explicit `503 AI_NOT_CONFIGURED` state and the UI displays setup instructions—never fake hardcoded outputs.
