# Workshop Manager — Setup Guide

This app needs a free database (Supabase) so that every worker and manager
see the same live data. Follow these steps once. It takes about 5–10 minutes.

---

## STEP 1 — Create a free Supabase project

1. Go to https://supabase.com and click **Start your project**.
2. Sign up with your email or GitHub (free, no credit card needed).
3. Click **New Project**.
   - Name: anything, e.g. `workshop-manager`
   - Database password: choose any strong password and save it somewhere
   - Region: choose the one closest to you (e.g. Mumbai/Singapore for India)
4. Wait ~1 minute for the project to finish setting up.

## STEP 2 — Run the database setup script

1. In your new Supabase project, click **SQL Editor** in the left sidebar.
2. Click **New query**.
3. Open the file `supabase_schema.sql` (included with this project), copy
   **all** of it, and paste it into the SQL editor.
4. Click **Run** (bottom right). You should see "Success. No rows returned."
5. Click **Table Editor** in the sidebar — you should now see 7 tables:
   `workshops`, `members`, `job_cards`, `job_card_items`, `bills`,
   `bill_items`, `bill_photos`.

## STEP 3 — Get your API keys

1. In Supabase, click the **Settings** (gear icon) in the left sidebar.
2. Click **API**.
3. You'll see two values you need:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public** key (a long string under "Project API keys")

## STEP 4 — Add the keys to the app

1. In the project folder, find the file named `.env.example`.
2. Make a copy of it and rename the copy to `.env` (just `.env`, no
   "example").
3. Open `.env` and paste in your two values:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJI....(your long key)
   ```
4. Save the file.

## STEP 5 — Deploy to Netlify (get your live link)

### Option A: Drag-and-drop (easiest, no coding tools needed)
1. On your computer, open a terminal in the project folder and run:
   ```
   npm install
   npm run build
   ```
2. This creates a `dist` folder.
3. Go to https://app.netlify.com/drop
4. Drag the `dist` folder into the page.
5. Netlify gives you a live link immediately (e.g.
   `https://random-name-123.netlify.app`). Share this link with your team —
   it works on any phone or computer browser, and can be "installed" like an
   app (see below).

### Option B: Connect to GitHub (auto-deploys on every change)
1. Push this project to a GitHub repository.
2. Go to https://app.netlify.com and click **Add new site → Import an
   existing project**.
3. Connect your GitHub account and select the repository.
4. Netlify will detect the build settings automatically (from
   `netlify.toml`). Click **Deploy**.
5. **Important:** In Netlify, go to **Site settings → Environment
   variables** and add the same two variables from your `.env` file
   (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`), then redeploy.

## STEP 6 — Installing the app on a phone

Once you have your live link:
- **Android (Chrome):** Open the link → tap the menu (⋮) → **Add to Home
  screen** / **Install app**.
- **iPhone (Safari):** Open the link → tap the Share icon → **Add to Home
  Screen**.

It will appear as a normal app icon and open full-screen, with no browser
address bar — indistinguishable from an installed app, and works for anyone
you send the link to.

## STEP 7 — First-time use

1. Open the app. Tap **Set up a new workshop**.
2. Enter your workshop name, your name, and choose a 4-digit PIN. This makes
   you the **Manager**.
3. After setup, go to the **Manage** tab to find your **Workshop Code** —
   share this code with your workers.
4. Workers open the same link, tap **Worker — join with code**, enter the
   code, their name, and choose their own PIN.
5. As manager, use the **Manage** tab to turn on/off Calculator, Job Cards,
   or Billing access for each worker individually.

---

### Notes
- All data (job cards, bills, photos) is stored in your Supabase project —
  it's private to your workshop and not shared with anyone else.
- The free Supabase tier comfortably handles a workshop's daily use (500MB
  database, 1GB file storage, no time limit).
- If you ever see "Supabase env vars missing" in the browser console, it
  means Step 4 (or the Netlify environment variables in Step 5B) wasn't
  completed.
