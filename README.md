# 🪷 SY Tristate Rideshare

A simple, mobile-friendly rideshare coordination app for the Sahaja Yoga community. Yogis can offer seats in their cars or request rides for any event, and coordinate directly over WhatsApp.

## Features

- **Dashboard** with event filter, live stats, and side-by-side "Seats Available" / "Need a Ride" columns (stacks on mobile)
- **Post a ride** — offer a seat or request a lift, with country code, calendar date, and time pickers
- **Manage your post** — phone-verified editing, confirm a pickup (driver), or "I got a ride" (rider) which opens a polite WhatsApp message
- **Admin panel** (PIN protected) — add / edit / delete events with a calendar date picker, view and remove all ride posts
- **Cloud database** via Supabase (free tier). Runs in demo mode automatically if no database is configured.

## Quick Start (local testing)

```bash
npm install
npm run dev
```

Open the URL shown (usually http://localhost:5173). Without Supabase keys it runs in demo mode with sample data.

## Deploy to Production

See **SY-Rideshare-Deployment-Guide.docx** for full step-by-step instructions. In short:

1. Create a free Supabase project and run `supabase-schema.sql` in its SQL Editor
2. Push this folder to a GitHub repository
3. Import the repo into Vercel and add two environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy — share the live URL on WhatsApp

## Admin PIN

Default admin PIN is `23011923`. Change it in `src/App.jsx` (constant `PIN`) before going live if you wish.

## Tech Stack

- React 18 + Vite
- Supabase (Postgres) for storage
- Deployed free on Vercel

Jai Shri Mataji 🌸
