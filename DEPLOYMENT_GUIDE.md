# MEENPrep — Deployment Guide (GitHub + Vercel + Supabase · ₦0 Starter)

1. Push the repository to your GitHub account (never commit `.env.local`).
2. Import the repository on https://vercel.com/new (Free Hobby plan).
3. Framework Preset: **Vite** · Build Command: `npm run build` · Output Directory: `dist`.
4. Add Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Ensure `vercel.json` SPA rewrite (`/* -> /index.html`) is present (included in this repo).
6. After deployment, add your Vercel URL (`https://your-app.vercel.app/**`) to Supabase **Authentication → URL Configuration → Redirect URLs**.
7. Deploy the Edge Function (`grade-attempt`) using Supabase CLI once your project schema is approved:
   ```bash
   supabase functions deploy grade-attempt
   ```
