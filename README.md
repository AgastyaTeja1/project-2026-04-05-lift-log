# LiftLog — Strength Training Tracker

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?style=flat-square&logo=prisma)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat-square&logo=sqlite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=flat-square&logo=tailwind-css)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker)

> A production-ready strength training tracker with automatic PR detection, progress analytics, workout templates, and body measurement tracking.

## Problem Statement

Serious gym-goers and strength athletes lack a simple, self-hosted tool to accurately track their strength progression over time. Most fitness apps are mobile-only, require subscriptions, or are buried under unnecessary social features.

LiftLog solves this by providing a clean, fast, dark-themed web app that runs anywhere via Docker. You own your data (SQLite), can track every set you have ever done, and immediately see progress charts per exercise - no subscriptions, no accounts, no bloat.

## Features

- **Workout Logging** - Create sessions from templates or from scratch; log sets with weight, reps, RPE
- **Automatic PR Detection** - Calculates estimated 1RM via Epley formula; flags new PRs in real-time
- **Progress Charts** - Per-exercise area charts showing 1RM or weight progression over 30/90/180/365 days
- **Workout Templates** - 4 pre-built programs (Push/Pull/Legs/Upper Body) with target sets/reps
- **Exercise Library** - 33+ exercises pre-seeded across 7 muscle groups with equipment tagging
- **Personal Records Board** - All-time PRs per exercise sorted by estimated 1RM
- **Body Measurements** - Track weight, body fat %, and 8 body measurements over time
- **Live Workout Timer** - Elapsed time shown during active workouts
- **Volume Tracking** - Total kg lifted per session and cumulative stats on dashboard
- **Warmup Set Support** - Mark sets as warmup to exclude from volume and PR calculations

## Tech Stack

| Technology | Purpose | Why Chosen |
|---|---|---|
| Next.js 16 (App Router) | Full-stack framework | SSR + API routes in one repo |
| TypeScript 5 (strict) | Type safety | Catch errors at compile time |
| Prisma 5 + SQLite | ORM + Database | Zero-config, portable, single file DB |
| Tailwind CSS 4 | Styling | Utility-first, dark theme system |
| Recharts | Progress charts | React-native charting, responsive |
| Zod 4 | Input validation | Runtime schema validation on all APIs |
| Jest + ts-jest | Testing | 42 unit tests for utils and validation |

## Architecture

```
Browser
   |
   v
Next.js App Router (Port 3000)
   |-- /app/(app)/*       -- Client + Server components (UI)
   |-- /app/api/*         -- REST API routes
       |-- /dashboard     -- Aggregated stats + auto-seed
       |-- /workouts      -- CRUD for workout sessions
       |-- /sets          -- Add/delete sets + PR detection
       |-- /exercises     -- Exercise library CRUD
       |-- /templates     -- Workout template library
       |-- /records       -- Personal records history
       |-- /progress      -- Per-exercise 1RM over time
       |-- /measurements  -- Body measurement history
   |
   v
Prisma ORM (v5) -> SQLite Database
```

## Project Structure

```
app/(app)/            -- All UI pages (dashboard, workouts, exercises, etc.)
app/api/              -- REST API routes (Zod-validated)
components/ui/        -- Button, Card, Input, Select, Badge, Skeleton
components/layout/    -- Sidebar, Header
components/charts/    -- ProgressChart, VolumeChart
lib/db.ts             -- Prisma singleton
lib/utils.ts          -- 1RM calc, formatters, sanitizer
lib/validations.ts    -- Zod schemas
lib/seed.ts           -- Auto-seed 33 exercises + 4 templates
prisma/schema.prisma  -- 6 data models
types/index.ts        -- TypeScript interfaces
__tests__/            -- 42 unit tests
Dockerfile            -- Multi-stage build
docker-compose.yml    -- Production stack
docker-compose.dev.yml -- Dev with hot reload
```

## Quick Start (Docker)

```bash
git clone https://github.com/AgastyaTeja1/project-2026-04-05-lift-log.git
cd project-2026-04-05-lift-log
cp .env.example .env
docker-compose up -d
# Open http://localhost:3000
```

The database is automatically created and seeded on first launch.

## Local Development

```bash
git clone https://github.com/AgastyaTeja1/project-2026-04-05-lift-log.git
cd project-2026-04-05-lift-log
npm install
cp .env.example .env
npx prisma db push
npm run dev
# Open http://localhost:3000
```

```bash
npm test    # Run 42 unit tests
npm run build   # Type-check + production build
```

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | Yes | `file:./prisma/dev.db` | SQLite database file path |
| `NEXT_PUBLIC_APP_URL` | Yes | `http://localhost:3000` | App base URL for API calls |

## API Documentation

### Workouts
- `GET /api/workouts?limit=20&offset=0` - List workouts
- `POST /api/workouts` - Create `{ name, templateId? }`
- `GET /api/workouts/:id` - Get workout with sets
- `PATCH /api/workouts/:id` - Complete `{ action: "complete" }`
- `DELETE /api/workouts/:id` - Delete workout

### Sets
- `POST /api/sets` - Add set (auto-detects PR) `{ workoutId, exerciseId, setNumber, reps, weight, rpe?, isWarmup }`
- `DELETE /api/sets?id=:id` - Delete set

### Other Endpoints
- `GET /api/exercises?category=&search=` - Exercise library
- `POST /api/exercises` - Create exercise
- `GET /api/templates` - Workout templates
- `GET /api/records?exerciseId=` - Personal records
- `GET /api/progress?exerciseId=&days=90` - Progression data
- `GET /api/measurements` - Body measurements
- `POST /api/measurements` - Log measurements

## Database Schema

```
Exercise: id, name(unique), category, muscleGroup, equipment
WorkoutTemplate: id, name, category -> TemplateExercise[]
Workout: id, name, startedAt, completedAt? -> WorkoutSet[]
WorkoutSet: id, workoutId, exerciseId, reps, weight, isPR
PersonalRecord: id, exerciseId, weight, reps, oneRepMax
BodyMeasurement: id, date, weight?, bodyFat?, chest?, waist?...
```

## Design System

The UI implements glassmorphism with dark mode:
- Background: `#070711` deep navy-black
- Cards: `bg-white/5 backdrop-blur-xl border-white/10`
- Primary accent: Violet-to-Indigo gradient
- Skeleton loaders on all async operations
- Custom violet scrollbars

## Security

- Zod runtime validation on all API inputs
- Input sanitization (strips HTML, truncates)
- Parameterized queries via Prisma (no SQL injection)
- Proper HTTP status codes (400, 404, 409, 422, 500)
- No secrets in code - all config via environment variables

## Known Limitations

- Single-user by design (no authentication) - add NextAuth for multi-user
- No mobile native app - responsive web only
- No built-in rest timer between sets
- No exercise form videos/GIFs

## License

MIT
