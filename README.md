# همسفر — Domestic Tour Booking Platform (University MVP)

A Persian (RTL) web application that connects travellers with tour leaders for domestic tours in Iran.
Travellers discover tours, choose optional services and book with a **simulated** payment; tour leaders
create, publish and manage their tours and see their passengers. All data lives in PostgreSQL.

> **Payments are simulated.** There is no payment gateway and no money is ever transferred.
> This is a university demonstration project, not a production service.

**New to the project and want to run it on your own computer from zero?** Read **[GUIDE.md](GUIDE.md)** — it walks through every step, including installing Node.js and PostgreSQL.

---

## Contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Quick start](#quick-start)
4. [Demo accounts](#demo-accounts)
5. [npm scripts](#npm-scripts)
6. [Folder structure and the purpose of each file](#folder-structure-and-the-purpose-of-each-file)
7. [How the main flows work](#how-the-main-flows-work)
8. [Business rules](#business-rules)
9. [Testing](#testing)
10. [Recording the demo](#recording-the-demo)
11. [Photo credits](#photo-credits)

---

## Features

**Guests** can browse the homepage, search and filter tours (origin, destination, date, price range), and read tour details.

**Travellers (`USER`)** can register, sign in, complete their profile, pick optional services, see the final price update live, book with a simulated payment, see their bookings, and cancel a booking up to 5 days before departure.

**Tour leaders (`TOUR_LEADER`)** can create tours (saved as drafts), publish them, edit them, add optional services and a day-by-day itinerary, see booking counts and remaining capacity, see the passenger list, and cancel a tour (which also cancels its active bookings).

There is no admin panel. A tour leader account is created by the seed script, or by changing a user's role directly in the database (see [Demo accounts](#demo-accounts)).

## Tech stack

| Part | Choice |
|------|--------|
| Framework | Next.js 16 (App Router, Server Components, Server Actions) |
| Language | TypeScript |
| Styling | SCSS (global tokens + CSS Modules), iranSans font, RTL |
| Database | PostgreSQL (tested on 18) |
| ORM | Prisma 7 with the `@prisma/adapter-pg` driver |
| Auth | Email + password, `bcryptjs` hashing, signed JWT session cookie (`jose`) |
| Validation | `zod` |

## Quick start

Requirements: **Node.js 20 or newer**, **npm**, and a running **PostgreSQL** server. (Step-by-step installation of these is in [GUIDE.md](GUIDE.md).)

```bash
# 1. Install dependencies (also generates the Prisma client)
npm install

# 2. Create your environment file and edit it
cp .env.example .env
#    - DATABASE_URL: put your PostgreSQL password in place of YOUR_PASSWORD
#    - SESSION_SECRET: any random string of 32+ characters

# 3. Create the tables and load the demo data
npm run db:setup

# 4a. Run in development mode (auto-reload)
npm run dev

# 4b. …or run the production build (faster, best for the presentation)
npm run build
npm start
```

Open **http://localhost:3000**.

To reset all data back to the demo state at any time: `npm run db:seed` (it deletes everything first).

## Demo accounts

All demo passwords are **`demo1234`**.

| Role | Email | Notes |
|------|-------|-------|
| Traveller | `user@demo.ir` | Complete profile, one earlier booking (Kashan) |
| Tour leader | `leader@demo.ir` | علی رضایی — owns Isfahan, Shiraz, Masuleh, Mesr and a draft tour |
| Tour leader | `leader2@demo.ir` | مریم کاظمی — owns Yazd, Kashan, Tabriz |
| Travellers | `traveller1@demo.ir` … `traveller15@demo.ir` | Fill tours with sample bookings |

New sign-ups are always travellers. To turn an account into a tour leader, run this SQL (for example in pgAdmin or `psql`):

```sql
UPDATE "User" SET role = 'TOUR_LEADER' WHERE email = 'someone@example.com';
```

## npm scripts

| Script | What it does |
|--------|--------------|
| `npm run dev` | Development server on http://localhost:3000 with hot reload |
| `npm run build` | Production build |
| `npm start` | Runs the production build (run `npm run build` first) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type check without emitting files |
| `npm test` | Unit checks for date/duration formatting, price calculation and the 5-day cancellation rule |
| `npm run e2e` | End-to-end checks over HTTP against a **running** app (reseed first; set `BASE_URL` if not on port 3000). It creates test data, so reseed afterwards |
| `npm run db:migrate` | Create/apply a new migration during development (`prisma migrate dev`) |
| `npm run db:seed` | Wipe the database and load the demo data |
| `npm run db:setup` | Apply all migrations, then seed — use this on a fresh database |
| `postinstall` | Runs automatically after `npm install`: generates the Prisma client |

## Folder structure and the purpose of each file

The code is organised by feature: `app/` holds the pages (routes), `features/` holds the logic and UI for each domain (auth, account, tours, bookings), `components/` holds small shared UI pieces, and `lib/` holds shared server utilities.

```
tour-leader/
├── app/                      Pages (Next.js App Router). Each folder is a URL.
├── components/               Shared UI used on many pages
├── features/                 Domain logic + domain UI
│   ├── account/              Profile editing
│   ├── auth/                 Login, registration, logout
│   ├── bookings/             Booking, simulated payment, cancellation
│   └── tours/                Tour discovery, tour management for leaders
├── lib/                      Database client, auth/session, formatting, form helpers
├── prisma/                   Database schema, migrations and seed data
├── public/tours/             Tour cover photos
├── scripts/                  End-to-end test script
├── booking-design/           Reference design system the UI follows (not used at runtime)
└── (config files)
```

### Root configuration files

| File | Purpose |
|------|---------|
| `package.json` / `package-lock.json` | Dependencies and npm scripts. `allowScripts` lists the packages permitted to run install scripts (Prisma, esbuild). |
| `next.config.ts` | Next.js config. Cache Components is deliberately off so every page shows live database data. |
| `prisma.config.ts` | Prisma CLI config: schema path, migrations folder, seed command, and `DATABASE_URL` from `.env`. |
| `tsconfig.json` | TypeScript config; `@/` is an alias for the project root. |
| `eslint.config.mjs` | ESLint rules (Next.js preset). |
| `.env.example` | Template for `.env` (`DATABASE_URL`, `SESSION_SECRET`). The real `.env` is git-ignored. |
| `.gitignore` | Ignores `node_modules`, `.next`, `.env`, the generated Prisma client, screenshots. |
| `AGENTS.md` | Notes for AI coding agents, generated by Next.js. |
| `PROJECT_SPEC.md` | The project specification this app was built from. |
| `README.md` | This file. |
| `GUIDE.md` | Beginner, from-scratch installation and run guide. |

### `app/` — pages and routes

| File | URL | Purpose |
|------|-----|---------|
| `layout.tsx` | all | Root layout: `lang="fa" dir="rtl"`, loads the iranSans font, renders the header and footer around every page. |
| `globals.scss` | all | Design tokens (colours, radii, shadows, easing) and shared classes: buttons, form fields, alerts, badges, page layout, motion, reduced-motion rule. |
| `fonts/iranSans-*.woff2` | — | The Persian font files (regular and bold), loaded by `layout.tsx`. |
| `favicon.ico` | — | Browser tab icon. |
| `page.tsx` + `page.module.scss` | `/` | Homepage: photo hero, search panel, upcoming tours, destinations strip. |
| `tours/page.tsx` + `.module.scss` | `/tours` | Public tour listing with filters (origin, destination, from date, price range). Filters live in the URL. |
| `tours/[id]/page.tsx` + `.module.scss` | `/tours/:id` | Tour details: route and stops, facts, description, itinerary timeline, requirements, leader, booking panel; sticky price bar on mobile. |
| `login/page.tsx` | `/login` | Sign-in page. Supports `?next=` to return to the previous page. |
| `register/page.tsx` | `/register` | Traveller registration page. |
| `dashboard/page.tsx` + `.module.scss` | `/dashboard` | Traveller dashboard: own bookings with status, account details, profile-completeness warning. |
| `dashboard/profile/page.tsx` | `/dashboard/profile` | Edit profile (name, email, mobile, birth date, gender). Required before booking. |
| `bookings/[id]/page.tsx` + `.module.scss` | `/bookings/:id` | Booking detail / success page: tour summary, price breakdown snapshot, cancel button. Only the owner can see it. |
| `leader/page.tsx` + `.module.scss` | `/leader` | Tour leader dashboard: own tours, status, bookings vs capacity, remaining seats, publish/edit/passengers. |
| `leader/tours/new/page.tsx` | `/leader/tours/new` | Create a tour. |
| `leader/tours/[id]/edit/page.tsx` | `/leader/tours/:id/edit` | Edit an own tour. |
| `leader/tours/[id]/page.tsx` + `.module.scss` | `/leader/tours/:id` | Passengers of a tour, totals, cancel tour. |
| `not-found.tsx` | any unknown URL | Persian 404 page. |
| `error.tsx` | — | Persian error page shown if something unexpected fails. |

### `components/` — shared UI

| File | Purpose |
|------|---------|
| `Header.tsx` + `Header.module.scss` | Top bar: wordmark, navigation, account area (sign in/up or name + sign out). Shows «پنل تورلیدر» for leaders. |
| `NavLink.tsx` | Navigation link that highlights the current page. |
| `Footer.tsx` + `Footer.module.scss` | Footer with links and the "university project / simulated payment" note. |
| `Icon.tsx` | The project's single SVG icon set. |
| `SubmitButton.tsx` | Submit button that shows a spinner and blocks double submits while a form is saving. |
| `FieldError.tsx` | Shows the validation message under a form field. |

### `features/auth/` — sign in, register, sign out

| File | Purpose |
|------|---------|
| `actions.ts` | Server actions `login`, `register`, `logout`. Validates input, checks the bcrypt hash, starts/ends the session. New accounts are always `USER`. |
| `AuthForms.tsx` | Client forms for login and registration (inline errors, keeps typed values). |
| `AuthShell.tsx` + `AuthShell.module.scss` | Split layout for the auth pages (form + photo). |

### `features/account/` — profile

| File | Purpose |
|------|---------|
| `actions.ts` | Server action `updateProfile`: validates mobile (accepts Persian digits), birth date, gender, unique email; updates only the signed-in user. |
| `ProfileForm.tsx` + `ProfileForm.module.scss` | The profile form. |

### `features/tours/` — discovery and tour management

| File | Purpose |
|------|---------|
| `queries.ts` | Public read queries: published + public + upcoming tours, filter options, popular destinations, tour detail (drafts visible only to their owner), remaining-seats helper. |
| `filters.ts` | Turns URL search parameters into safe filter values (invalid values are ignored). |
| `TourSearch.tsx` + `.module.scss` | The search/filter form used on the homepage and the listing. |
| `TourCard.tsx` + `.module.scss` | Tour card (cover, route, date, duration, price, remaining seats badge). |
| `images.ts` | The list of bundled cover photos leaders can choose from. |
| `actions.ts` | Leader server actions: `saveTour` (create/edit, draft or publish, services, itinerary), `publishTour`, `cancelTour`. All check the leader owns the tour. |
| `leader-queries.ts` | Leader-only reads: own tours with booking counts; one own tour with its passengers. |
| `TourForm.tsx` + `.module.scss` | The create/edit tour form (itinerary rows, service rows, visibility, cover picker). |
| `tour-form-defaults.ts` | Empty defaults for a new tour and conversion of a saved tour into form values. |
| `LeaderTourActions.tsx` | «انتشار» (publish) and «لغو تور» (cancel tour, with inline confirmation) buttons. |
| `TourStatusBadge.tsx` | Persian label for a tour's status (draft, published, private, cancelled, finished). |

### `features/bookings/` — booking and cancellation

| File | Purpose |
|------|---------|
| `actions.ts` | `createBooking` (simulated payment: one transaction with a row lock on the tour, capacity and duplicate checks, price/service snapshot) and `cancelBooking` (5-day rule). |
| `pricing.ts` | `calcTotal`: base price + selected services. Used by both the live UI total and the server. |
| `status.tsx` | Booking status labels, `canUserCancel` (5-day cutoff). |
| `queries.ts` | The signed-in user's own bookings (list and single). |
| `BookingPanel.tsx` + `.module.scss` | The booking box on the tour page: services, live total, and the right button for guests, incomplete profiles, already-booked, full tours and leaders. |
| `CancelBooking.tsx` | Cancel-booking button with inline confirmation. |
| `rules.test.ts` | Unit checks for pricing and the cancellation cutoff. |

### `lib/` — shared server utilities

| File | Purpose |
|------|---------|
| `db.ts` | The single Prisma client (PostgreSQL driver adapter). |
| `auth.ts` | Session cookie (signed JWT), `getCurrentUser` (role always read from the database), `requireUser`, `requireLeader`, profile-completeness check, safe redirect helper. |
| `format.ts` | Persian number, Toman price and Gregorian date formatting (Tehran time), duration labels, date-input conversion. |
| `forms.ts` | Shared form-state type, validation-error helper, Persian→ASCII digit conversion. |
| `format.test.ts` | Unit checks for duration labels. |

### `prisma/` — database

| File | Purpose |
|------|---------|
| `schema.prisma` | Data model: `User` (with profile fields and role), `Tour`, `TourOptionalService`, `Booking`, `BookingSelectedService`, and the enums. |
| `migrations/20261220073419_init/migration.sql` | Creates all tables, plus: a partial unique index (one active booking per user per tour) and CHECK constraints for capacity, dates and prices. |
| `migrations/migration_lock.toml` | Prisma bookkeeping (database provider). |
| `seed.ts` | Wipes the database and creates demo accounts, 8 tours with dates relative to today, services and sample bookings. |

The Prisma client is generated into `generated/prisma/` (git-ignored) by `npm install`.

### Other folders

| Path | Purpose |
|------|---------|
| `public/tours/*.jpg` | Cover photos (see [Photo credits](#photo-credits)). |
| `scripts/e2e.mjs` | End-to-end checks that drive the real forms over HTTP: auth, ownership, booking, a 12-way booking race for 7 seats, cancellation, leader flows. |
| `booking-design/` | The reference design system (tokens, fonts, screenshot) the UI was styled from. Not loaded by the app. |

## How the main flows work

- **Pages read data on the server.** Every page is rendered on request, so what you see is always the current database state.
- **Forms post to Server Actions** (`features/*/actions.ts`). Each action re-checks who the user is and what they are allowed to do before touching the database, then redirects or returns validation errors.
- **Sessions** are an httpOnly cookie holding a signed token with the user id. The role is read from the database on every request, so a role change in the database applies immediately.
- **Booking** runs inside one database transaction that locks the tour row (`SELECT … FOR UPDATE`), counts active bookings and only then inserts — so two people cannot take the last seat at the same time.

## Business rules

- Only **published, public, upcoming** tours appear in listings. Private tours are reachable by direct link only. Drafts are visible only to their leader.
- Only `USER` accounts book, for themselves (one booking = one participant), with a **complete profile** (mobile, birth date, gender).
- **Final price = base price + selected optional services.** The booking stores a snapshot of the base price, each service's title and price, and the total; later tour edits never change it.
- **Maximum capacity is never exceeded** and a user cannot hold two active bookings for the same tour (checked in code and enforced by a database index).
- Travellers can **cancel up to 5 days before departure**. Cancelled bookings stay in history and free the seat.
- Leaders can **cancel their own tours** before departure; all active bookings are cancelled with it.
- A leader cannot lower maximum capacity below the current number of active bookings.

## Testing

```bash
npm test            # unit checks
npm run lint
npm run typecheck

# end-to-end (needs the app running)
npm run db:seed
npm run build && npm start      # in one terminal
npm run e2e                     # in another terminal
npm run db:seed                 # restore clean demo data afterwards
```

## Recording the demo

Before recording: `npm run db:seed` (fresh demo data), then `npm run build && npm start` and open http://localhost:3000.
Use two browser windows (or one normal + one private) so the traveller and the tour leader can stay signed in.

**A — Discover a tour (guest)**
1. Homepage → hero search, «نزدیک‌ترین حرکت‌ها», destinations strip.
2. «تورها» → filter by destination «اصفهان» (or a max price) → «جستجوی تور».
3. Open «اصفهان، نصف جهان» → itinerary, capacity, optional services, tour leader.

**B — Book a tour (traveller `user@demo.ir`)**
1. On the tour page click «برای رزرو وارد شوید» and sign in; you return to the tour.
2. Tick «اتاق یک‌نفره» and «بیمه‌ی مسافرتی تکمیلی» → final price updates to ۶٬۲۰۰٬۰۰۰ تومان.
3. «پرداخت آزمایشی و رزرو» → success page (states clearly that the payment is simulated).
4. «سفرهای من» → the new booking is listed with status «قطعی».

**C — Create a tour (leader `leader@demo.ir`)**
1. «پنل تورلیدر» → «تور جدید».
2. Fill the details, add a day, add an optional service, pick a cover.
3. «ذخیره و انتشار» → success notice → «مشاهده‌ی صفحه‌ی تور», or open «تورها» to show it in public discovery.

**D — Database integration**
1. With the leader: «پنل تورلیدر» shows Isfahan at «۱۲ از ۲۰» after B (was ۱۱), and «مسافران» lists سارا with her services.
2. Stop the server (Ctrl+C), run `npm start` again, refresh both windows → the booking and the new tour are still there.

Optional extras: cancel the booking from its detail page (allowed until 5 days before departure), or cancel a tour from its «مسافران» page to show bookings being cancelled with it.

## Photo credits

Cover photos come from Wikimedia Commons:

| File | Source | Author | License |
|------|--------|--------|---------|
| isfahan.jpg | Naqsh-e Jahan Square from the gheisariye Vault | Amir Pashaei | CC BY-SA 4.0 |
| shiraz.jpg | Mezquita de Nasirolmolk, Shiraz, Irán, 2016-09-24, DD 57-59 HDR | Diego Delso | CC BY-SA 4.0 |
| persepolis.jpg | Persépolis, Irán, 2016-09-24, DD 15 | Diego Delso | CC BY-SA 4.0 |
| kashan.jpg | Jardín de Fin, Kashan, Irán, 2016-09-19, DD 17 | Diego Delso | CC BY-SA 4.0 |
| yazd.jpg | Dolat Abad Garden - Pavilion 01 | Bernard Gagnon | CC BY-SA 4.0 |
| masuleh.jpg | Masuleh Village | Mojtaba Matboyi | CC BY-SA 4.0 |
| kandovan.jpg | Kəndovan kəndi, Üskü - 202209 (1) | Rəcəb Yaxşı | CC BY-SA 4.0 |
| mesr.jpg | Mesr desert - panoramio | Alireza Javaheri | CC BY 3.0 |

Visual tokens follow the reference design system in `booking-design/`. The app does not use that brand's name or logo.
