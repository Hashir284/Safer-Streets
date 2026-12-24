# SAFEROUTE KARACHI — Report. Respond. Protect.

**Safer Streets. Smarter Karachi.**

A complete urban road & street safety platform: citizens report hazards with photo
evidence and a map pin, municipal authorities verify and assign field teams, field
teams document before/after proof, and resolution is only marked **Verified Resolved**
after authority inspection.

## Stack

- Next.js 15 (App Router) · React 19 · **JavaScript / JSX only** (no TypeScript)
- Tailwind CSS — mandatory **ONYX + CRIMSON** theme
  (`#111111 #1F1F1F #292929 #DC2626 #FF6B6B #FFFFFF #F8F8F8 #A1A1AA #333333`, amber `#F59E0B` warnings only)
- Fonts: Manrope · Inter · Space Grotesk · Font Awesome icons
- MongoDB Atlas + Mongoose (14+ models) with an honest seeded in-memory demo fallback
- GSAP + ScrollTrigger motion system (reduced-motion respected)
- Leaflet + OpenStreetMap (clustering, risk zones) · OSRM safe-route assistance
- OpenRouter AI hazard intelligence (graceful labelled basic mode without a key)
- Cloudinary media uploads (honest local-preview mode without credentials)
- Recharts analytics · PWA (manifest, service worker, offline fallback, install prompt)

## Run locally

```bash
npm install
cp .env.example .env.local   # fill AUTH_SECRET at minimum
npm run dev                  # http://localhost:3000
```

Production:

```bash
npm run build
npm start
npm run lint
BASE_URL=http://localhost:3000 npm run test:smoke
```

## Environment variables

| Variable | Purpose | Required |
|---|---|---|
| `AUTH_SECRET` | Signs session JWTs (long random string) | Yes |
| `MONGODB_URI` | MongoDB Atlas connection string | For production persistence |
| `NEXT_PUBLIC_APP_URL` | Public app URL | Recommended |
| `OPENROUTER_API_KEY` | Real AI hazard analysis | Optional |
| `OPENROUTER_MODEL` | OpenRouter model id (default `openai/gpt-4o-mini`) | Optional |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Evidence media storage | Optional |
| `EMAIL_PROVIDER` / `EMAIL_FROM` | Email verification, reset & notifications | Optional |
| `WEB_PUSH_PUBLIC_KEY` / `WEB_PUSH_PRIVATE_KEY` | Web Push notifications | Optional |
| `OSRM_BASE_URL` | Routing provider (default public OSRM) | Optional |

**Data honesty:** without `MONGODB_URI` the app runs on a seeded in-memory demo store
(28 clearly-labelled seed reports across Karachi areas) so every workflow is testable;
data resets on restart and the UI shows a demo-mode banner. With `MONGODB_URI` set,
the same APIs persist to Atlas via Mongoose (write-through). Run `npm run seed` once
to seed an empty Atlas database (it never overwrites existing data).

**AI honesty:** without `OPENROUTER_API_KEY`, analysis is a clearly-labelled basic
keyword classifier — never presented as AI. AI suggestions never close complaints or
certify locations as safe.

## Demo accounts (one-tap cards on the login page, owner-ordered)

| Role | Email | Password |
|---|---|---|
| Super Admin | `admin@saferoute.pk` | `SEED_ADMIN_PASSWORD` env var |
| Municipal Authority | `authority@saferoute.pk` | `SEED_AUTHORITY_PASSWORD` env var |
| Field Team Lead | `fieldteam@saferoute.pk` | `SEED_FIELD_TEAM_PASSWORD` env var |
| Citizen | `citizen@saferoute.pk` | `SEED_CITIZEN_PASSWORD` env var |

Set the `SEED_*_PASSWORD` environment variables (see `.env.example`) before seeding/deployment; passwords are never committed to this repository. The login page shows one-tap demo cards for all four roles when the matching `NEXT_PUBLIC_DEMO_*_PASSWORD` env vars are set in the hosting dashboard (same values as the seed passwords); cards hide automatically when unset. If seed passwords are unset, seed accounts get random unusable passwords. Public registration only creates
Citizen accounts; Authority/Field Team accounts are provisioned by the Super Admin.

## Routes

- Public: `/` `/about` `/how-it-works` `/safety-map` `/features` `/safety-reports`
  `/faq` `/contact` `/privacy` `/terms`
- Auth: `/login` `/register` `/forgot-password` `/reset-password` `/verify-email` `/unauthorized`
- Citizen: dashboard, report-hazard, my-reports, nearby-hazards, safety-map,
  notifications, saved-locations, profile, help
- Authority: dashboard, reports, assignments, teams, areas, priority-queue,
  verification, analytics, notifications, activity-logs, profile
- Field Team: dashboard, assignments, today, task, completed, notifications, profile
- Super Admin: dashboard, users, citizens, authorities, field-teams, reports,
  assignments, categories, areas, verification, analytics, notifications,
  integrations, ai-settings, system-settings, audit-logs

## API (Route Handlers)

`/api/auth/*` · `/api/reports` (+ `/[id]`, `/[id]/action` lifecycle) · `/api/stats` ·
`/api/analytics` (JSON + CSV) · `/api/notifications` · `/api/users` (+ `/[id]`) ·
`/api/teams` · `/api/categories` · `/api/areas` · `/api/saved-locations` ·
`/api/ai/analyze` · `/api/route` (OSRM) · `/api/upload` (Cloudinary) ·
`/api/contact` · `/api/search` · `/api/audit` · `/api/admin/settings` · `/api/health`

Lifecycle: Submitted → Under Review → Verified → Assigned → In Progress →
Work Completed → Awaiting Verification → Resolved (+ Rejected / Duplicate /
On Hold / Reopened). Every transition is RBAC-checked, recorded in status history
and audit logs, and notified in-app.

## Deploy (Vercel)

1. Push to GitHub (create the empty repo first, then push this folder).
2. Import into Vercel as a Next.js project.
3. Set `AUTH_SECRET` and `MONGODB_URI` (plus optional integration keys) in
   Vercel → Settings → Environment Variables.
4. Deploy, run `npm run seed` against Atlas once, then change demo passwords.

## Notes

- Statistics are always computed from platform records — no invented city-wide claims,
  traffic, closures, sensors or partnerships.
- Route assistance never guarantees a route is safe.
- Service worker never caches auth, dashboards or API responses.

SafeRoute Karachi — Report. Respond. Protect.
