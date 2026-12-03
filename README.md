# AquaTrack

A web-based ordering and delivery tracking system for AquaJ Water Refilling Station, Panabo City. Customers order refills for delivery or pickup, staff process orders and manage the station, and delivery personnel complete deliveries. Final Project for IT 415.

Live site: https://aquatrack-ordering-system.vercel.app

## Features

**Customer**

- Browse the catalog (refills, new containers, new containers with water, add-ons) and use a cart.
- Check out for pickup (free) or delivery (30 peso fee) with a date and one of four delivery slots: 8-10 AM, 10 AM-12 PM, 1-3 PM and 3-5 PM. A duplicate-submission key stops the same order from being placed twice.
- Track each order with its status history, and cancel it while it is Pending.
- Ask the FAQ chatbot for quick answers.

**Station staff**

- Process orders: confirm, preparing, ready for pickup, completed, or reject with a reason. Assign delivery orders to delivery personnel.
- Manage inventory: add, edit, deactivate and reactivate products. Products are never deleted. Low stock is 5 or less.
- Manage FAQ entries (add, edit, delete) and review chat logs (all, unanswered, flagged).
- View the sales summary for the last 7 days, the last 30 days or all time. Only delivered and completed orders count, dates use Philippine time, and no customer names are shown.

**Delivery personnel**

- See assigned deliveries in Active and Finished tabs.
- Open the delivery details (address, phone, date and slot, items, total, history; no customer name), mark Out for Delivery, and mark Delivered after a confirmation.

**Rules enforced in the database**

- The delivery fee is 30 pesos for delivery only. Pickup is free.
- Add-ons can only be ordered with a refill or a container with water.
- Stock is reserved when an order is placed and returned when it is rejected or cancelled.
- A deactivated product cannot be ordered, even if it is already in a cart.

**Order flow**

- Pickup: Pending, Confirmed, Preparing, Ready for pickup, Completed.
- Delivery: Pending, Confirmed, Preparing, Out for delivery, Delivered.
- An order can also end as Rejected (by staff, with a reason) or Cancelled (by the customer).

## Tech stack

- Next.js (App Router, TypeScript), Tailwind CSS v4, lucide-react
- Supabase (PostgreSQL, Auth, Row Level Security)
- GitHub for version control, Vercel for deployment

## Roles

- **Customer:** browse products, place orders, track status, cancel while Pending.
- **Station Staff:** process orders, assign deliveries, manage products and stock, manage FAQ entries, view chat logs and sales.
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

The live Supabase project is the source of truth. The files in `supabase/` were reconstructed from the live database and have not been run from scratch on a new project, so treat them as a reference.

For a new project, run `supabase/schema.sql` in the Supabase SQL Editor, then `supabase/migrations/002_pricing_and_products.sql` for the product data. Migrations `003` and `004` (cleanup and security, sales summary security) and `005` (sales summary by Manila date, with delivery fees shown separately) were applied to the live project in order. Migration `005` uses `create or replace`, so run it last on a new project.

Order and stock changes go through the functions `place_order`, `change_order_status` and `assign_delivery`. Only these functions write orders.

## Test accounts

New sign-ups are customers. Promote an account in the SQL Editor:

```
update profiles set role = 'staff' where full_name = 'Test Staff';
```

The demo uses the accounts Venice Everdeen (customer), Test Staff and Test Delivery. Passwords are not stored in this repository.

## Testing

Role access, price and stock rules, and the deactivated-product case are recorded in `TESTING.md`. The order status buttons, delivery pages, inventory, FAQ and chatbot were tested by hand when each feature was built.

## Workflow

Branches: `main` (deployed), `dev` (integration), `feature/*` (one per task). Each feature is merged into `dev` through a pull request, and `dev` is merged into `main` for deployment. Review of pull requests by teammates was postponed until the web app was developed. The pull request from `dev` into `main` (#14) was merged with the review requirement bypassed by the repository owner.

## Deployment

Deployed on Vercel from GitHub. Merging into `main` starts a Production build.

1. In Vercel (Project Settings, Environment Variables), add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Set the type to Config, because Vercel does not allow a secret value with a `NEXT_PUBLIC_` name. The anon key is meant to be public, and the data is protected by Row Level Security.
2. In Supabase (Authentication, URL Configuration), set the Site URL to the Vercel address and add the Vercel address followed by `/**` to the Redirect URLs. Keep `http://localhost:3000/**` for local work.

## Known limitations

- The cart is kept in memory and is lost when the page is refreshed.
- Order numbers are the first 8 characters of the order's UUID.
- The 404 page is the Next.js default.
- The staff orders list, the delivery list and the chat logs show at most 100 rows, and the sales page shows at most the latest 366 days.
- Sales are counted on the Philippine day an order was marked Delivered or Completed, and they include delivery fees.
- The catalog and cart do not refresh while open. Price or stock changes show after a refresh, but `place_order` always uses the database price.
- Staff cannot set product photos. `image_url` is set with SQL after the file is in `public/products`.
- Two products can have the same name.
- Stock changes are not recorded in a history. Editing stock overwrites the number, and stock means available to sell now.
- The FAQ edit page does not show who last changed an entry. FAQ categories are a fixed list in the app, but the database accepts any text.
- The chatbot uses no AI model. It matches English words in FAQ question text only, answers with the fallback when two entries match about equally, resets its conversation on refresh, and unanswered questions are found by the exact fallback text.
- Chat logs cannot be deleted in the app, and a flag is only a marker.
- The delivery hours text on the customer home page must be changed by hand if the slots change.
- Email verification with real addresses has not been set up for a pilot.
- Hosting: the Vercel Hobby plan is for personal, non-commercial use and cannot add team members. Free Supabase projects can pause after a period without use.

## Business rules still to confirm with the station owner

- Pickup is free of the 30 peso delivery fee, and whether the fee counts as station income.
- Whether add-ons must match the container type.
- Real stock numbers, what "stock" means (shelf count or free to sell), and the real price and stock of Round Handle Lifters.
- Whether same-day delivery is allowed (today can be selected, and the slot time is not checked) and the final delivery slots.
- Whether customers pay on delivery (the delivery details page shows the order total).
- Whether the delivery person may mark Delivered without proof.

## AI-assisted development

See `AI_PROMPTS.md`.

## Team

Add team member names and roles here.
