# Supabase Setup Guide — AI VIDEO MASTERY

1. Create a new Supabase project at https://supabase.com.
2. Open the **SQL Editor** in your Supabase Dashboard and execute these files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_storage_buckets.sql`
   - `supabase/seed.sql`
3. Copy your Project URL, Anon Key, and Service Role Key into `web/.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   AUTH_SECRET=your-long-random-secret
   ANDROID_APP_CLIENT_SECRET=avm-android-v1-client-secret
   ```
4. Never put `SUPABASE_SERVICE_ROLE_KEY` or AI API keys in client-side `NEXT_PUBLIC_*` variables.
5. For the Flutter Android App (`android_app/`), update `lib/core/config/app_config.dart` with your deployed backend URL (e.g. `https://your-domain.com` or `http://10.0.2.2:3000` for Android Emulator).
