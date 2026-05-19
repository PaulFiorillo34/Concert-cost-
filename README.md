# Concert Cost Tracker

A local web app to log concerts you attend, track costs, rate how fun they were, and see summaries on a dashboard.

Built with Next.js, Tailwind CSS, daisyUI, Supabase, and Recharts.

## Setup (first time)

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment variables**

   Copy `.env.local.example` to `.env.local` and add your Supabase keys:

   - Open [Supabase Dashboard](https://supabase.com/dashboard)
   - Open your **Concerts** project (ConcertCosts)
   - Go to **Connect** or **Settings → API Keys**
   - Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - Copy the **publishable** key (`sb_publishable_...`) or the legacy **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Do **not** use the service role or secret key

3. **Run the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

   If you change `.env.local`, stop the server (`Ctrl+C`) and run `npm run dev` again.

## Using the app

1. **Sign up** or **log in** on the home page
2. **Add Concert** — fill in details, costs, and fun rating
3. **My Concerts** — see your saved shows
4. **Dashboard** — stats and charts

Use the **Theme** dropdown to change the app’s look (daisyUI themes).

## Email confirmation

If sign-up does not let you log in right away, check your email for a confirmation link, or in Supabase turn off **Confirm email** under Authentication → Providers → Email (for local testing only).

## Database

The `concerts` table lives in Supabase with Row Level Security so each user only sees their own data. SQL is in `supabase/migrations/`.
