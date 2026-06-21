# Workshop Manager

A web app for CNC / metal workshops with three tools in one:

- **Metal Weight Calculator** — 16 shapes (round, sheet, tube, hex, I-beam,
  channel, angle, and more) across 20 metals, with forward (weight from
  dimensions) and reverse (length from target weight) calculation.
- **Job Cards** — digital version of the paper job card, with party/job
  details, schedule, machine & operator info, material sizes, an operations
  table, and custom extra fields.
- **Billing** — itemized bills with auto-calculated tax/discount/total, up
  to 5 finished-product photos per bill, and custom extra fields.

Multi-user: a manager sets up the workshop and shares a join code with
workers. Workers log in with just their name and a 4-digit PIN — no email or
phone number needed. The manager controls which of the three tools each
worker can access.

Everything (printing job cards, bills, or both together) works from any
phone or computer browser, and the app can be "installed" to a phone's home
screen like a native app.

## Quick start

See **SETUP_GUIDE.md** for full step-by-step instructions (create a free
database, get your live link, install on phones). In short:

```bash
npm install
cp .env.example .env   # then fill in your Supabase keys
npm run dev             # local development
npm run build            # production build → dist/
```

## Tech stack

React + Vite + Tailwind CSS, Supabase (Postgres database, file storage),
deployable to Netlify as a static site / installable PWA.
