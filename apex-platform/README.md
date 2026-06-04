# APEX INVESTMENT SYNDICATE PLATFORM

## Institutional-Grade Hybrid Investment Governance System

```
 ████████████████████████████████████████████████████████████
 ██  APEX INVESTMENT SYNDICATE PLATFORM  v1.0.0            ██
 ██  Online · Offline · Desktop · Web · Enterprise         ██
 ████████████████████████████████████████████████████████████
```

A complete, production-ready, hybrid (online + offline) investment syndicate management platform built for the Apex Investment Syndicate. Suitable for investment clubs, SACCOs, cooperative societies, and private investment groups.

---

## Table of Contents
1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Architecture](#architecture)
5. [Getting Started](#getting-started)
6. [Deployment (Vercel)](#deployment-vercel)
7. [Deployment (Netlify)](#deployment-netlify)
8. [Desktop (Electron)](#desktop-electron)
9. [Database Setup](#database-setup)
10. [Environment Variables](#environment-variables)
11. [Module Guide](#module-guide)
12. [Security](#security)
13. [Offline Mode](#offline-mode)
14. [Roles & Permissions](#roles--permissions)
15. [Financial Logic](#financial-logic)
16. [API Reference](#api-reference)
17. [Contributing](#contributing)

---

## Overview

The Apex Investment Syndicate Platform is a full-scale, enterprise-grade management system that operates in **hybrid mode** — supporting real-time online collaboration via Supabase and fully offline-capable local operations with automatic synchronisation.

### Who It's For
- Investment clubs and syndicates
- SACCOs (Savings and Credit Cooperative Organisations)
- Cooperative societies
- Private investment groups
- Financial associations

### Core Capabilities
- 📊 Full financial management (contributions, NAV, dividends, units)
- 🗳️ Encrypted digital elections and live voting
- 👥 Member lifecycle management with KYC
- 🏛️ Governance, committees, and resolutions
- 📈 Investment portfolio tracking and proposals
- 📅 Hybrid meeting management (in-person + virtual)
- 🔒 Compliance, ethics, and disciplinary tracking
- 🔍 Immutable audit logs and forensics
- 📄 Document repository with version control
- 📱 Offline-first with automatic sync

---

## Features

### 18 Platform Modules

| Module | Description |
|--------|-------------|
| 🔐 Authentication | MFA/2FA, role-based access, session tracking |
| 👥 Members | Registration, KYC, lifecycle, good standing |
| 🏛️ Governance | Committees, resolutions, constitutional compliance |
| 🗳️ Elections | Live voting, secret ballot, results, tally |
| 💰 Finance | Contributions, NAV, dividends, bank accounts |
| 📊 Units | Share ledger, ownership, exposure caps |
| 📈 Investments | Proposals, due diligence, portfolio tracking |
| 📅 Meetings | AGM/SGM, hybrid, attendance, minutes |
| 📁 Documents | Repository, upload, version control |
| ⚖️ Compliance | Conflicts, disciplinary, ethics |
| 🔍 Audit | Immutable logs, tamper detection |
| 📋 Reports | Financial, NAV, members, AGM packs |
| 🔔 Notifications | Email, SMS, WhatsApp, push |
| 🖥️ Dashboard | Executive, treasurer, auditor views |
| 🔄 Sync Engine | Offline queue, conflict resolution |
| 📤 Exports | PDF, Excel, CSV generation |
| ⚙️ Settings | Profile, security, appearance |
| 🖥️ Desktop | Electron app for Windows/Mac/Linux |

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 14 | React framework, routing, SSR |
| React | 18 | UI library |
| TypeScript | 5 | Type safety |
| TailwindCSS | 3 | Styling |
| shadcn/ui + Radix | Latest | Component library |
| Zustand | 4 | Global state management |
| TanStack Query | 5 | Server state, caching |
| Recharts | 2 | Charts and analytics |
| Framer Motion | 11 | Animations |

### Backend & Database
| Technology | Purpose |
|-----------|---------|
| Supabase | PostgreSQL, Auth, Storage, Realtime |
| Prisma ORM | Type-safe DB access, migrations |
| PostgreSQL | Primary production database |
| SQLite + Dexie.js | Local offline database |
| Supabase Realtime | WebSocket live updates |

### Desktop
| Technology | Purpose |
|-----------|---------|
| Electron | Desktop packaging (Win/Mac/Linux) |
| electron-builder | Distribution builds |

### File Generation
| Library | Purpose |
|---------|---------|
| jsPDF + jspdf-autotable | PDF reports, statements |
| ExcelJS + SheetJS | Excel exports and imports |
| pdf-lib | PDF manipulation |

### Auth & Security
| Technology | Purpose |
|-----------|---------|
| Supabase Auth | Authentication provider |
| JWT | Token-based sessions |
| otpauth (TOTP) | MFA/2FA implementation |
| bcryptjs | Password hashing |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    APEX PLATFORM ARCHITECTURE                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────┐    ┌──────────────────────────────┐   │
│  │   WEB BROWSER   │    │    ELECTRON DESKTOP APP      │   │
│  │  (Next.js/React)│    │    (Next.js + Electron)      │   │
│  └────────┬────────┘    └──────────────┬───────────────┘   │
│           │                            │                    │
│           ▼                            ▼                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              NEXT.JS APPLICATION LAYER              │   │
│  │  Auth │ Members │ Finance │ Elections │ Investments  │   │
│  │  Meetings │ Documents │ Compliance │ Audit          │   │
│  └──────────────────────┬──────────────────────────────┘   │
│                         │                                   │
│           ┌─────────────┴────────────┐                     │
│           ▼                          ▼                      │
│  ┌─────────────────┐    ┌─────────────────────────────┐   │
│  │   SUPABASE      │    │    DEXIE.JS (IndexedDB)     │   │
│  │  (Online Mode)  │    │    (Offline Mode)           │   │
│  │                 │    │                             │   │
│  │ PostgreSQL      │    │ Local SQLite cache          │   │
│  │ Auth            │◄───┤ Offline queue               │   │
│  │ Storage         │    │ Conflict resolution         │   │
│  │ Realtime WS     │    │ Sync engine                 │   │
│  └─────────────────┘    └─────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Hybrid Mode Logic
```
App Start
    │
    ├── Check connectivity
    │       │
    │   Online? ──Yes──► Use Supabase PostgreSQL
    │       │                   │
    │      No                   ▼
    │       │            Pull latest data
    │       ▼            Push offline queue
    │   Use Dexie.js      Resolve conflicts
    │   (Local DB)               │
    │       │                   ▼
    │       └────────► Live collaboration
    │                   Realtime updates
    │
    └── Background sync every 30s
```

---

## Getting Started

### Prerequisites
- Node.js v20+
- npm v10+
- A Supabase account (free tier works for development)
- Git

### 1. Clone & Install

```bash
git clone https://github.com/your-org/apex-investment-syndicate-platform.git
cd apex-investment-syndicate-platform
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

Required variables:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-min-32-chars
```

### 3. Set Up Database

Run the migration in your Supabase SQL Editor:
```bash
# Open Supabase Dashboard > SQL Editor
# Paste contents of: prisma/migrations/001_initial_schema.sql
# Click Run
```

Or using Prisma:
```bash
npm run db:push       # Push schema to Supabase
npm run db:generate   # Generate Prisma client
npm run db:seed       # Optional: seed demo data
```

### 4. Run Development Server

```bash
npm run dev
# Open http://localhost:3000
```

### 5. Demo Mode (No Supabase Required)

Enable Demo Mode on the login page — no backend required. Uses local IndexedDB with pre-seeded data.

**Demo accounts:**
| Email | Role | Password |
|-------|------|----------|
| `chairperson@apex.ug` | Chairperson | `demo1234` |
| `treasurer@apex.ug` | Treasurer | `demo1234` |
| `auditor@apex.ug` | Auditor | `demo1234` |
| `member@apex.ug` | Active Member | `demo1234` |

---

## Deployment (Vercel)

### Automatic Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-org/apex-platform)

### Manual Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add DATABASE_URL
vercel env add JWT_SECRET

# Deploy to production
vercel --prod
```

### Vercel Configuration
The `vercel.json` file is pre-configured with:
- Security headers (XSS, clickjacking protection)
- API route rewrites
- Build optimisations

---

## Deployment (Netlify)

### Deploy Button

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/your-org/apex-platform)

### Manual Deploy

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --build

# Set environment variables in Netlify dashboard:
# Site Settings > Environment Variables
```

### Required Netlify Plugin
The `netlify.toml` includes `@netlify/plugin-nextjs`. Install it:
```bash
npm install @netlify/plugin-nextjs
```

---

## Desktop (Electron)

### Development
```bash
# Run web + Electron together
npm run electron:dev
```

### Build Desktop App

```bash
# Build Next.js for static export, then package with Electron
npm run electron:build

# Outputs to: dist-electron/
# - Windows: .exe installer
# - macOS: .dmg
# - Linux: .AppImage
```

### Platform Requirements
- **Windows**: Windows 10+ (64-bit)
- **macOS**: macOS 11+ (Intel + Apple Silicon)
- **Linux**: Ubuntu 20.04+ / equivalent

### Electron Features
- Native file save/open dialogs
- Offline-first SQLite storage
- System notifications
- Auto-updater (configurable)
- Biometric auth hooks (platform-dependent)

---

## Database Setup

### Schema Overview

The database has 30+ tables covering all modules:

```
users, roles, permissions          → Auth & Access
members, member_kyc                → Membership
committees, committee_memberships  → Governance
meetings, agendas, attendance      → Meetings
resolutions                        → Resolutions
elections, election_positions      → Elections
candidates, votes                  → Voting
contributions, penalties           → Finance
transactions, bank_accounts        → Accounting
nav_records, units                 → Unitization
dividends, dividend_payments       → Dividends
withdrawals, share_transfers       → Exit/Transfer
investment_proposals               → Investment Pipeline
investments, investment_returns    → Portfolio
due_diligence_reports              → Due Diligence
documents                          → Repository
conflicts, disciplinary_cases      → Compliance
audit_logs                         → Audit
notifications                      → Notifications
sync_logs, offline_queue           → Sync Engine
```

### Running Migrations

```bash
# Using Prisma
npx prisma migrate dev --name initial

# Using raw SQL (Supabase)
# Copy prisma/migrations/001_initial_schema.sql
# Paste in Supabase SQL Editor and execute
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | JWT signing secret (32+ chars) |
| `SMTP_HOST` | No | Email server hostname |
| `SMTP_USER` | No | SMTP username |
| `SMTP_PASS` | No | SMTP password |
| `WHATSAPP_API_TOKEN` | No | WhatsApp Business API token |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | No | Firebase push notifications |

---

## Module Guide

### Authentication Module
- Email/password login with Supabase Auth
- TOTP-based MFA via `otpauth` library
- Session tracking with device info and IP
- Role-based access control (13 roles)
- Demo mode for offline/testing use

### Member Management
- Multi-step registration form (4 steps)
- KYC document uploads to Supabase Storage
- Probationary period tracking (3 months per Constitution)
- Good standing calculation based on contribution compliance
- Bulk Excel import via template

### Finance Module
- UGX currency primary; multi-currency supported
- Monthly contribution: **UGX 100,000/member**
- Registration fee: **UGX 200,000**
- Late penalty: **10% of contribution amount**
- NAV recalculated quarterly
- Unit value = Total NAV ÷ Total Units

### Elections & Voting
- Supports secret ballot, show of hands, unitized voting
- End-to-end encrypted ballot storage
- Anti-double-voting via unique constraint on `(election_id, position_id, voter_id)`
- Live tally dashboard with Supabase Realtime
- Quorum validation: 60% of eligible members
- Tie-break by Electoral Officer ruling

### Investment Module
- Proposal → Technical Screening → Due Diligence → Member Vote → Acquisition
- Diversification limits enforced per Constitution:
  - Government securities: max 50% of NAV
  - Real estate: max 40% of NAV
  - Agribusiness: max 30% of NAV
  - Private/startup equity: max 20% of NAV
- Physical asset verification workflow
- ROI tracking and performance reporting

### Meetings Module
- AGM requires **21-day notice** (enforced)
- SGM requires **7-day notice**
- Quorum: 60% of active members
- Hybrid meeting support (in-person + video)
- Collaborative live minutes
- Resolution tracking linked to meetings

---

## Security

### Authentication
- Passwords hashed with bcrypt (cost factor 12)
- JWT tokens with configurable expiry
- TOTP MFA with 30-second window
- Session fingerprinting (IP + device)
- Brute-force protection (Supabase built-in)

### Data
- Encryption at rest: Supabase/PostgreSQL TDE
- Encryption in transit: TLS 1.3
- Local offline DB encrypted via device keychain
- Row Level Security (RLS) on all sensitive tables

### Audit Trail
- Every action creates an immutable `audit_logs` entry
- SHA-256 hash of log entry for tamper detection
- Logs include: user, action, old values, new values, IP, timestamp
- Logs cannot be deleted (RLS policy + no DELETE grant)

### Votes
- Ballots encrypted before storage
- Voter identity separated from ballot choice
- Results only decryptable after voting closes
- Complete audit trail without exposing individual votes

---

## Offline Mode

### How It Works

1. **First load**: App syncs all data from Supabase to local Dexie.js (IndexedDB)
2. **Offline**: All reads/writes go to local DB; actions queued in `offlineQueue`
3. **Reconnect**: Sync engine pushes queue, pulls updates, resolves conflicts
4. **Conflict resolution**: Server timestamp wins; local changes flagged for review

### Offline-Supported Operations
- ✅ View all members, finances, investments
- ✅ Record contributions (queued for sync)
- ✅ Register new members (queued)
- ✅ Write meeting minutes (queued)
- ✅ Draft voting (synced when online)
- ✅ Generate PDF/Excel reports from local data
- ❌ Live elections (requires online)
- ❌ Real-time dashboards (requires online)

### Sync Engine
```typescript
// Automatic sync every 30 seconds when online
// Manual sync via UI button
// Conflict detection via updated_at timestamps
// Queue items retried up to 5 times
```

---

## Roles & Permissions

| Role | Level | Key Permissions |
|------|-------|----------------|
| Super Admin | 100 | Full access |
| Chairperson | 90 | All modules, approvals |
| Vice Chairperson | 85 | Most modules |
| Secretary | 80 | Members, meetings, documents |
| Treasurer | 80 | Finance, reports |
| Investment Officer | 75 | Investments, proposals |
| Compliance Officer | 75 | Compliance, ethics |
| Auditor | 70 | Read-only audit, finance |
| Committee Member | 60 | Read most, limited write |
| Active Member | 40 | Self-service, voting |
| Probationary Member | 30 | Limited self-service |
| Viewer | 10 | Public documents only |

---

## Financial Logic

### NAV Calculation
```
Total NAV = Bank Balance + Sovereign Bond Value + Property Value + Other Assets − Total Liabilities
Unit Value = Total NAV ÷ Total Units Issued
```

### Unit Allocation
```
Units from Contribution = Contribution Amount ÷ Unit Value at time of payment
```

### Dividend Calculation
```
Distributable = Net Profit × 70%  (30% reinvested per Constitution)
Per-Unit Dividend = Distributable ÷ Total Units
Member Dividend = Member Units × Per-Unit Dividend
```

### Withdrawal
```
Notice period: 90 days
Exit valuation: At end of notice period
Payment: 3 equal monthly instalments
Deductions: Outstanding penalties, transfer fees
```

### Exposure Cap
```
Max per member: 20% of total units
Max transfer size: Capped to not exceed 20%
```

---

## API Reference

The platform uses Next.js API Routes. Key endpoints:

```
POST   /api/auth/login          Login with email + password
POST   /api/auth/logout         Revoke session
GET    /api/auth/session        Get current session

GET    /api/members             List all members
POST   /api/members             Register new member
GET    /api/members/[id]        Get member details
PUT    /api/members/[id]        Update member

GET    /api/finance/nav         Latest NAV record
POST   /api/finance/nav         Record new NAV
GET    /api/finance/contributions Get contributions
POST   /api/finance/contributions Record payment

GET    /api/elections           List elections
POST   /api/elections           Create election
POST   /api/elections/[id]/vote Cast ballot

GET    /api/investments         Portfolio
POST   /api/investments/proposals Submit proposal

POST   /api/reports/pdf         Generate PDF report
POST   /api/reports/excel       Generate Excel report
```

---

## Project Structure

```
apex-platform/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── auth/login/         # Login page
│   │   ├── dashboard/          # Main dashboard
│   │   ├── members/            # Member management
│   │   ├── governance/         # Committees, resolutions
│   │   ├── elections/          # Voting system
│   │   ├── finance/            # Financial management
│   │   ├── investments/        # Portfolio management
│   │   ├── meetings/           # Meeting management
│   │   ├── documents/          # Document repository
│   │   ├── compliance/         # Ethics & compliance
│   │   ├── audit/              # Audit logs
│   │   ├── reports/            # Report generation
│   │   ├── notifications/      # Notifications
│   │   └── settings/           # User settings
│   ├── components/
│   │   ├── layout/             # AppLayout, Sidebar, Header
│   │   ├── modules/            # Module-specific components
│   │   ├── shared/             # Shared UI components
│   │   └── charts/             # Chart components
│   ├── lib/
│   │   ├── supabase/           # Supabase client
│   │   ├── offline/            # Dexie.js offline DB
│   │   ├── sync/               # Sync engine
│   │   ├── auth/               # Auth helpers
│   │   ├── pdf/                # PDF generation
│   │   └── excel/              # Excel export
│   ├── store/                  # Zustand stores
│   ├── types/                  # TypeScript types
│   ├── hooks/                  # Custom React hooks
│   └── utils/
│       ├── formatters/         # Display formatters
│       └── calculations/       # Financial calculations
├── prisma/
│   ├── schema.prisma           # Full database schema
│   └── migrations/             # SQL migrations
├── electron/
│   ├── main.js                 # Electron main process
│   └── preload.js              # Context bridge
├── public/                     # Static assets
├── docs/                       # Additional documentation
├── .env.example                # Environment template
├── vercel.json                 # Vercel deployment config
├── netlify.toml                # Netlify deployment config
├── next.config.js              # Next.js config
├── tailwind.config.ts          # Tailwind config
└── package.json                # Dependencies
```

---

## Future Roadmap

- [ ] Mobile app (React Native)
- [ ] Multi-branch / multi-syndicate support
- [ ] CMA regulatory compliance module
- [ ] E-signature integration (DocuSign / Adobe Sign)
- [ ] Bank API integrations (Stanbic, Equity, Centenary)
- [ ] Mobile money integration (MTN MoMo, Airtel Money)
- [ ] Blockchain audit verification
- [ ] AI-powered financial insights
- [ ] AI meeting transcription and summarisation
- [ ] SACCO operations module

---

## License

Proprietary — Apex Investment Syndicate. All rights reserved.

Built with ❤️ for institutional investment governance in Uganda.

---

## Support

For technical support, contact the platform administrator or refer to the internal helpdesk.
  "@radix-ui/react-badge": "^1.0.0",
  
"@radix-ui/react-calendar": "^0.0.1",
  "@radix-ui/react-sheet": "^1.0.0",
  npx shadcn@latest init
npx shadcn@latest add badge calendar sheet
verify environment variables and cors issues, create supabase aith login flow, sync supabase auth users to app database, add comprehensive error logging, document auth flow changes and esting guide, update prisma schema for supabase integraation