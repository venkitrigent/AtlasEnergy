# DispatchHub - Trucking Operations & Task Assignment System

A modern web application for managing trucking operations, task assignments, and employee payment tracking. Built for supervisors to assign drivers to non-standard activities (equipment moves, heavy haul, training, yard work, etc.) and automatically calculate pay based on a master rate sheet.

## Tech Stack

- **Frontend:** Next.js 15 (App Router) + React 19
- **Styling:** Tailwind CSS v4 (navy/gold Trigent theme)
- **Database:** Supabase (PostgreSQL)
- **Icons:** Lucide React

## Getting Started

### 1. Install dependencies

```bash
cd dispatch-hub
npm install
```

### 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the schema from `supabase/schema.sql` in the Supabase SQL Editor
3. Copy your project URL and anon key into `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to the Dashboard.

## Pages

| Route | Description |
|-------|-------------|
| `/dashboard` | Operations overview with stats, recent activities, driver availability |
| `/activities` | Manage the activity/task list (add, filter, view) |
| `/assignments` | Core page: assign drivers + trucks to activities with auto rate lookup |
| `/employees` | Manage drivers and trainers |
| `/trucks` | Fleet management |
| `/rates` | Master rate sheet (activity type x duration x role = rate) |
| `/payments` | Daily payment report per employee |

## Key Features

- **Activity Management:** Manually add activities to the task list with type and priority
- **Smart Assignment:** Supervisor sees available drivers and trucks, selects an activity, and the system auto-looks up the correct rate from the master sheet
- **Rate Calculation:** Supports hourly, half-day, and full-day rates with different pricing for activity types and employee roles (driver vs trainer)
- **Payment Tracking:** Daily payment breakdown per employee with totals
- **Notification Badge:** Visual indicator for new pending activities

## Database Schema

See `supabase/schema.sql` for the full schema including seed data. Tables:

- `employees` — Drivers and trainers
- `trucks` — Fleet vehicles
- `activities` — Task/activity list
- `rate_master` — Pricing rates (activity_type × duration_type × role)
- `assignments` — Links activities to employees and trucks with pay calculation

## Development Notes

- The app currently uses **dummy data** (`src/lib/dummy-data.ts`) for development. To switch to Supabase, replace the dummy imports with Supabase queries using the client in `src/lib/supabase.ts`.
- The Supabase client and TypeScript types are already set up and ready to use.
