## Project Overview
- Name: De Smikkelclub — fine dining supper club management for hobby chefs in Rotterdam.
- Audience: Rotterdam yuppen who appreciate value-for-money menus, natural wines, fermentation.

## Tech & Architecture
- Next.js 16 (App Router) with TypeScript and Tailwind CSS 4.
- Supabase (PostgreSQL) accessed via `@supabase/ssr` helpers under `src/utils/supabase` (server + browser clients). Mutations flow through Server Actions.
- UI utilities: `lucide-react`, `react-hook-form`, `zod`, `clsx` + `tailwind-merge` helper (`src/lib/utils.ts`).
- Automation (payments/email) lives in n8n; DB stores payment status + webhook IDs.

## Design & UX Principles
- Minimalist, high-end aesthetic: serif headings (Merriweather/Playfair Display), sans-serif body (Inter/Geist).
- Palette: white/off-white backgrounds, dark brown/black text, beetroot red accents.
- Layout: centered content, generous whitespace, max-width containers.

## Business & Content Guidelines
- Payments paid upfront or via n8n-generated deposit links.
- Dietary policy: vegetarian ok, vegan unsupported, dislikes ignored, severe allergies flagged via “Medical Allergy” checkbox.
- Primary copy tone: direct Rotterdam no-nonsense; highlight smikkelen, fermentatie, seizoen, wijn, gezelligheid; avoid corporate tone.

## Current Features
- Next.js scaffold with serif/sans typography + hero landing copy.
- `.env.local.example` for Supabase config.
- Supabase schema (`supabase/schema.sql`) defining `events`, `bookings`, `guests`, UUID PKs, defaults, and public-read RLS policies.
- Admin dashboard at `/admin/events` listing Supabase events and providing a dynamic menu builder form that saves via a Server Action.

## Open Questions / Next Steps
- Hook bookings + guests UI into dashboard (list + edit status).
- Build n8n webhook endpoints to update booking/payment state.
- Add authentication (Supabase or NextAuth) to lock down `/admin/*`.

