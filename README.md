# AquaTrack

A web-based ordering and delivery tracking system for AquaJ Water Refilling Station, Panabo City. Customers order refills for delivery or pickup, staff process orders and manage the station, and delivery personnel complete deliveries. Final Project for IT 415.

## Features

Work in progress. Planned: customer ordering and tracking, staff order processing and inventory, delivery completion, FAQ management with a chatbot, and a sales summary.

## Tech stack

- Next.js (App Router, TypeScript), Tailwind CSS v4, lucide-react
- Supabase (PostgreSQL, Auth, Row Level Security)
- GitHub for version control, Vercel for deployment

## Roles

- **Customer:** browse products, place orders, track status, cancel while Pending.
- **Station Staff:** process orders, assign deliveries, manage products and stock, manage FAQ entries, view sales.
- **Delivery Personnel:** view assigned deliveries, mark Out for Delivery and Delivered.

## Run locally

1. Install Node.js and clone the repository.
2. Install dependencies:
   ```
   npm install
   ```
3. Copy `.env.example` to `.env.local` and fill in your Supabase values (see below).
4. Start the dev server and open http://localhost:3000:
   ```
   npm run dev
   ```

## Environment variables

| Name                            | Where to find it                 |
| ------------------------------- | -------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase: Project Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase: Project Settings > API |

The service role key is never used.

## Database setup

Run `supabase/schema.sql` in the Supabase SQL Editor of a new project, then `supabase/migrations/002_pricing_and_products.sql` for the product data. Migrations `003` and `004` are already included in `schema.sql` and are kept for history. Order and stock changes go through the functions `place_order`, `change_order_status` and `assign_delivery`.

## Test accounts

New sign-ups are customers. Promote an account in the SQL Editor:

```
update profiles set role = 'staff' where full_name = 'Test Staff';
```

## Workflow

Branches: `main` (deployed), `dev` (integration), `feature/*` (one per task). Each feature merges into `dev` through a pull request.

## Deployment

Deployed on Vercel from GitHub. Set both environment variables in Vercel for Production and Preview, and add the Vercel URL to the redirect URLs in Supabase.

## AI-assisted development

See `AI_PROMPTS.md`.

## Team

Add team member names and roles here.
