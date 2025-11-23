## De Smikkelclub — Smikkel Management System

Minimalist admin dashboard built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4**, and **Supabase** to run our Rotterdam supper club. Payments, email flows, and automations live in **n8n**, so this app focuses on event + guest management.

### Getting Started

1. Copy `.env.local.example` to `.env.local` and add your Supabase credentials.
2. Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Visit [http://localhost:3000/admin/events](http://localhost:3000/admin/events) for the admin panel.

### Supabase

- Schema lives in `supabase/schema.sql`.
- Run the SQL inside the Supabase SQL editor (enables UUID IDs + RLS).
- Public read policies are enabled for now; tighten them once auth is in place.

### Admin Dashboard

- `/admin/events` lists all events and includes a form to create new dinners.
- Menu items are stored as structured JSON (`menu_items` column).
- Form uses `react-hook-form` + `zod` and persists via a Next.js Server Action.

### Tech Stack

- UI: Next.js 16 App Router, Server Components first.
- Styling: Tailwind CSS 4, serif headings (Playfair) + sans body (Inter).
- Data: Supabase via `@supabase/ssr` helpers (`src/utils/supabase/*`).
- Icons: `lucide-react`.
- Forms: `react-hook-form`, `@hookform/resolvers`, `zod`.
