# Notice Watch

> **Production-Ready Full-Stack Web Application for Monitoring Opportunity Notices**  
> Private, strictly confined website monitoring for internships, scholarships, exams, and career opportunities with exact keyword and semantic relevance matching.

---

## 🔒 Core Architecture & Privacy Boundary Rule

**Notice Watch never searches the whole internet by default.**  
Every check runs **only** on the user-selected URL, or on pages strictly within the user-approved domain if domain tracking is explicitly chosen. It will never crawl unrelated websites, follow external redirect chains off-domain, or bypass access controls.

---

## ✨ Key Features

### 1. Authentication & Private Workspaces
- **Secure Authentication:** Sign-up, sign-in, sign-out, password reset flow with secure token validation, and password hashing using `bcryptjs` (salt rounds 10).
- **Multi-Tenant Workspace Isolation:** Every watch, alert, notification, and saved opportunity belongs strictly to the authenticated user. User A can never inspect or alter User B's watches or alerts.
- **Customizable Preferences:** Configurable notification delivery channels (In-App, Email, Browser Web Push), delivery timing (Immediate vs Daily Digest), and timezone-aware quiet hours.

### 2. Website Watches Management
- **Single Page Mode:** Checks strictly the exact public URL.
- **Track Domain Mode:** Crawls discovered pages strictly within the same approved domain with hard boundaries (`maxDepth = 2`, `maxPages = 12`).
- **Flexible Keywords:** Word-boundary exact keyword matching (e.g. `intern` matches `intern`, never false-matches `internal`).
- **Natural-Language Interest:** Natural-language criteria (e.g., *"software engineering internships for 2027 graduates in India"*).
- **Check Frequency:** Daily, every 6 hours, or hourly.
- **Controls & Diagnostics:** Pause, resume, edit, delete, and manual **"Scan Now"** trigger with live change history logs (`pagesScanned`, `matchesFound`, `durationMs`, errors).

### 3. Compliant & Polite Monitoring Engine
- **Robots.txt Adherence:** Automatically fetches and respects website `robots.txt` disallow rules and `Crawl-delay` directives using `robots-parser`.
- **Identifiable User-Agent:** Polite bot identity:  
  `NoticeWatchBot/1.0 (+http://localhost:3000/bot; opportunity-checker)`
- **Shared Fetch Cache:** If multiple users monitor the same public page, it is fetched only once per interval and cached in `MonitoredPage`, preventing redundant server traffic.
- **Conditional HTTP Requests:** Sends `If-None-Match` (ETag) and `If-Modified-Since` to process `304 Not Modified` responses without re-downloading page content.
- **Multi-Format Extraction:** Automatically extracts text from HTML (Cheerio), PDF documents (`pdf-parse`), and RSS/Atom feeds (`rss-parser`).
- **Exponential Backoff:** Progressively delays checks on consecutive connection errors and displays errors clearly.

### 4. Matching, Semantic Expansion & Deduplication
- **Exact Keyword & Phrase Matching:** Case-insensitive word boundary regex matching and contextual excerpt generation with surrounding text.
- **Deadline Extraction:** Scans and extracts deadlines using regex patterns (e.g., *"Deadline: December 25, 2026"*).
- **Semantic Synonym Expansion:** Automatically maps opportunity concepts (e.g. `software internship` matches `SDE Intern`, `SWE Intern`, `Software Development Intern`, `Graduate Trainee`).
- **Feedback Loop:** Marking an alert as *"Irrelevant"* records negative patterns to downrank or filter similar false positives for that user in future scans.
- **Alert Fingerprinting:** Generates deterministic SHA-256 fingerprints (`hash(userId, watchId, sourceUrl, matchedKeyword, snippet)`) to prevent repeated alert notifications for the same notice.

### 5. Multi-Channel Notifications & Quiet Hours
- **In-App Notification Center:** Unread counters, live status badges, batch mark-all-read.
- **Email Notifications:** Formatted responsive HTML emails with direct *"Open Original Source"* links and opportunity highlights.
- **Browser Web Push:** Desktop notifications via browser Notification API.
- **Timezone-Aware Quiet Hours:** Midnight-spanning quiet hours (e.g., 22:00 to 08:00 in user's timezone) suppress nighttime emails and push notifications until daytime.
- **Daily Digest Aggregator:** Bundles 24-hour notices into a single morning digest email for users selecting digest mode.

### 6. Interactive Mock Opportunity Portals
- Includes built-in mock public notice boards (`/api/demo-sources?site=university` and `/api/demo-sources?site=techcareers`) and an interactive notice publisher at `/dashboard/demo-sources`.
- Evaluators can publish test notices on the fly and click **"Scan Watches Now"** to see live alert detection without needing external internet access!

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, Turbopack, TypeScript) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) & Lucide React Icons |
| **Database & ORM** | [Prisma ORM 6.4](https://www.prisma.io/) with SQLite (zero-config local) / PostgreSQL |
| **Authentication** | Built-in JWT + HttpOnly Cookies + Bcrypt password hashing |
| **Scraping & Parsing** | Cheerio, Robots-Parser, RSS-Parser, PDF-Parse |
| **Notifications** | Nodemailer (SMTP / dev stream), Web Push API |
| **AI Integration** | Google Gemini 1.5 Flash API + Intelligent local heuristic fallback |
| **Testing** | [Vitest](https://vitest.dev/) (23 automated unit and integration tests) |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js:** v18.0.0 or higher (v20+ recommended)
- **npm:** v9.0.0 or higher

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default `.env` settings:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="notice_watch_production_ready_jwt_secret_key_2026_salt"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
WORKER_SECRET="notice_watch_worker_token_secret_89234"
BOT_USER_AGENT="NoticeWatchBot/1.0 (+http://localhost:3000/bot; opportunity-checker)"
```

### 4. Initialize Database & Seed Demo Data
```bash
# Push schema and create database tables
npx prisma db push

# Seed demo users, watches, mock portals, and initial alerts
npm run seed
```

### 5. Start the Web Application
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Pre-Seeded Demo Accounts

You can immediately sign in or use the 1-click **"Fill Demo Credentials"** button on `/auth/signin`:

| Role | Email | Password | Purpose |
|---|---|---|---|
| **Demo User** | `demo@noticewatch.local` | `Password123!` | Pre-populated with watches, alerts, and settings |
| **Isolated User** | `sarah@noticewatch.local` | `Password123!` | Test private workspace isolation (0 watches visible from Demo) |

---

## 🔄 Running the Background Worker

Notice Watch includes a standalone background worker that continuously checks due watches:

```bash
# Run the background worker loop (polls every 60s)
npm run worker
```

You can also trigger a manual background check at any time:
- In the UI: Click **"Scan All Watches Now"** on the dashboard header or **"Scan Now"** on any watch card.
- Via API: `POST /api/worker/run` (authenticated with your session or `Authorization: Bearer <WORKER_SECRET>`).

---

## 🧪 Running Automated Tests

Run the full test suite with Vitest:
```bash
npm run test
```

### Test Coverage Highlights:
- `tests/matching.test.ts`: Exact word boundary matches, phrases, contextual excerpts, deadline extraction, semantic synonym expansions, and interest description scoring.
- `tests/crawler-boundary.test.ts`: Strict confinement to domain, rejection of third-party domains, link resolution, and URL parameter normalization.
- `tests/deduplication.test.ts`: SHA-256 alert fingerprinting, whitespace normalization, and duplicate suppression.
- `tests/quiet-hours.test.ts`: Daytime quiet windows, midnight-spanning quiet windows (e.g. 22:00 to 08:00), and disabled quiet hours.
- `tests/authorization.test.ts`: Multi-tenant boundary verification, bcrypt password hashing, and JWT signature tamper rejection.

---

## 🗄️ Database Schema & Production PostgreSQL Migration

Notice Watch defaults to SQLite (`file:./dev.db`) for immediate zero-config local execution.

To switch to PostgreSQL in production:
1. Update `datasource db` in `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Update `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/noticewatch?schema=public"
   ```
3. Run migrations:
   ```bash
   npx prisma migrate dev --name init
   ```

### Core Relational Models:
- `User`: Private workspace credentials, role, and reset tokens.
- `NotificationPreference`: Delivery channels, quiet hours times & timezone, digest mode, semantic AI thresholds.
- `Watch`: Scoped target URL, domain, tracking mode (SINGLE_PAGE vs DOMAIN), keywords, check frequency, error counters.
- `MonitoredPage`: Global shared fetch cache ensuring each public page is fetched at most once per interval across all users.
- `PageVersion`: SHA-256 content change tracking and diff history.
- `Alert`: Detected matches with matched keyword, relevance score, excerpt, extracted deadline, AI structured data, and fingerprint.
- `SavedOpportunity`: User application tracking pipeline (Saved, Applied, Interview, Offer, Closed).
- `NotificationLog`: History of in-app, email, and push dispatches.

---

## 🌐 Public Bot Transparency & Opt-Out

When webmasters inspect incoming requests from Notice Watch, the User-Agent directs them to:
`http://localhost:3000/bot`

This page documents:
- NoticeWatchBot identity and compliance standards.
- Respect for `robots.txt` Disallow and Crawl-delay rules.
- Guarantee that requests originate only from explicit user requests.
- Webmaster opt-out instructions via `robots.txt`.

---

## 📦 Production Deployment

```bash
# Build optimized production bundle
npm run build

# Start production server
npm run start
```
For production process management:
- Web app: Run with PM2 or Docker (`npm run start`).
- Worker: Run `npm run worker` as a background systemd service or cron job.
