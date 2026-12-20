# همسفر — Domestic Tour Booking (University MVP)

A Persian (RTL) web app connecting travellers with tour leaders for domestic tours in Iran.
Built with Next.js 16, TypeScript, SCSS, PostgreSQL and Prisma 7.

> **Payments are simulated.** No real payment gateway exists and no money is ever transferred.

## Setup

Requirements: Node 20+ and a local PostgreSQL server.

```bash
npm install                 # also generates the Prisma client
cp .env.example .env        # then set your PostgreSQL password and a random SESSION_SECRET
npm run db:setup            # creates the database tables and loads demo data
npm run dev                 # http://localhost:3000
```

`npm run db:seed` resets all data back to the demo state (it deletes everything first).

## Demo accounts

All passwords: `demo1234`

| Role         | Email             |
|--------------|-------------------|
| Traveller    | `user@demo.ir`    |
| Tour leader  | `leader@demo.ir`  |
| Tour leader  | `leader2@demo.ir` |

New sign-ups are always travellers. To make someone a tour leader, set their role in the database:

```sql
UPDATE "User" SET role = 'TOUR_LEADER' WHERE email = 'someone@example.com';
```

## Scripts

| Script              | What it does                          |
|---------------------|---------------------------------------|
| `npm run dev`       | Development server                    |
| `npm run build`     | Production build                      |
| `npm test`          | Small assertion checks                |
| `npm run e2e`       | HTTP end-to-end checks against a running app (needs fresh seed; `BASE_URL` to override) |
| `npm run db:migrate`| Create/apply a migration (development)|
| `npm run db:setup`  | Apply migrations and seed             |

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
