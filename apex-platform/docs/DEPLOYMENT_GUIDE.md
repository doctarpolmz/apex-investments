# APEX INVESTMENT SYNDICATE PLATFORM
## Complete Deployment & Operations Manual

---

## SECTION 1: ARCHITECTURE OVERVIEW

```
┌──────────────────────────────────────────────────────────────────┐
│                    PRODUCTION ARCHITECTURE                        │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │   WEB APP       │  │   DESKTOP APP   │  │   MOBILE        │  │
│  │  (Vercel/       │  │  (Electron)     │  │  (Future)       │  │
│  │   Netlify)      │  │  Win/Mac/Linux  │  │  React Native   │  │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘  │
│           │                   │                    │            │
│           └───────────────────┼────────────────────┘            │
│                               ▼                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   SUPABASE BACKEND                        │   │
│  │                                                           │   │
│  │  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │   │
│  │  │ PostgreSQL  │  │ Supabase     │  │ Supabase       │  │   │
│  │  │ (Primary DB)│  │ Auth (JWT)   │  │ Storage        │  │   │
│  │  └─────────────┘  └──────────────┘  └────────────────┘  │   │
│  │                                                           │   │
│  │  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │   │
│  │  │ Realtime    │  │ Edge         │  │ Row Level      │  │   │
│  │  │ WebSockets  │  │ Functions    │  │ Security (RLS) │  │   │
│  │  └─────────────┘  └──────────────┘  └────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                               │                                  │
│  ┌────────────────────────────▼─────────────────────────────┐   │
│  │                   OFFLINE LAYER                           │   │
│  │          Dexie.js (IndexedDB) + Sync Engine               │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
```

---

## SECTION 2: PRE-DEPLOYMENT CHECKLIST

### 2.1 Supabase Setup
- [ ] Create Supabase project at https://app.supabase.com
- [ ] Copy Project URL and anon key
- [ ] Copy Service Role Key (keep secret!)
- [ ] Run `prisma/migrations/001_initial_schema.sql` in SQL Editor
- [ ] Run `prisma/migrations/002_functions_triggers.sql` in SQL Editor
- [ ] Enable Realtime for: elections, votes, notifications, contributions, meetings
- [ ] Configure Row Level Security (RLS) policies
- [ ] Create `apex-documents` storage bucket (public read, auth write)
- [ ] Set up Auth providers (Email/Password enabled)

### 2.2 Environment Variables Required
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres
DIRECT_URL=postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres
JWT_SECRET=your-minimum-32-character-secret-key
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### 2.3 Optional Services
```
# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=Apex Syndicate <noreply@apex.ug>

# WhatsApp Business API
WHATSAPP_API_URL=https://graph.facebook.com/v18.0
WHATSAPP_PHONE_NUMBER_ID=1234567890
WHATSAPP_API_TOKEN=your-whatsapp-token

# Firebase (Push Notifications)
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

---

## SECTION 3: VERCEL DEPLOYMENT

### 3.1 Deploy via CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy preview
vercel

# Set environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add DATABASE_URL production
vercel env add JWT_SECRET production
vercel env add NEXT_PUBLIC_APP_URL production

# Deploy to production
vercel --prod
```

### 3.2 Deploy via GitHub Integration
1. Push repository to GitHub
2. Import project at https://vercel.com/new
3. Add all environment variables in Settings → Environment Variables
4. Deploy

### 3.3 Vercel Project Settings
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "installCommand": "npm install",
  "framework": "nextjs"
}
```

---

## SECTION 4: NETLIFY DEPLOYMENT

### 4.1 Deploy via CLI
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login
netlify login

# Initialize and deploy
netlify init
netlify deploy --build --prod
```

### 4.2 Netlify Environment Variables
Go to Site Settings → Environment Variables and add all variables from Section 2.2.

### 4.3 Required Netlify Plugin
```bash
npm install @netlify/plugin-nextjs
```
The `netlify.toml` file handles this automatically.

---

## SECTION 5: DESKTOP (ELECTRON) BUILD

### 5.1 Development
```bash
# Start Next.js + Electron simultaneously
npm run electron:dev
```

### 5.2 Production Build
```bash
# Build Next.js for static export
ELECTRON=true npm run build

# Package with Electron Builder
npm run electron:build

# Outputs to: dist-electron/
# Windows: dist-electron/Apex Investment Syndicate Setup.exe
# macOS:   dist-electron/Apex Investment Syndicate.dmg
# Linux:   dist-electron/Apex Investment Syndicate.AppImage
```

### 5.3 Code Signing (Production)
```bash
# Windows (EV Certificate)
export CSC_LINK=path/to/certificate.p12
export CSC_KEY_PASSWORD=your-password

# macOS (Apple Developer Certificate)
export CSC_LINK=path/to/certificate.p12
export CSC_KEY_PASSWORD=your-password
export APPLE_ID=your@apple.com
export APPLE_APP_SPECIFIC_PASSWORD=your-app-specific-password

npm run electron:build
```

---

## SECTION 6: DATABASE MANAGEMENT

### 6.1 Run Migrations
```bash
# Push schema to Supabase (development)
npx prisma db push

# Create production migration
npx prisma migrate dev --name initial

# Apply to production
npx prisma migrate deploy

# Seed demo data
npm run db:seed
```

### 6.2 Database Backup
```bash
# Via Supabase Dashboard: Settings → Database → Backups
# Point-in-time recovery available on Pro plan

# Manual backup via pg_dump
pg_dump "postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres" \
  --clean --if-exists -F c -f apex-backup-$(date +%Y%m%d).dump
```

### 6.3 Database Restore
```bash
pg_restore -d "postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres" \
  apex-backup-20260101.dump
```

---

## SECTION 7: SUPABASE EDGE FUNCTIONS

### 7.1 Setup
```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref YOUR_PROJECT_REF
```

### 7.2 Deploy Email Function
```bash
# Copy the edge function from docs/
cp docs/edge-function-send-email.ts supabase/functions/send-email/index.ts

# Set SMTP secrets
supabase secrets set SMTP_HOST=smtp.gmail.com
supabase secrets set SMTP_PORT=587
supabase secrets set SMTP_USER=your@gmail.com
supabase secrets set SMTP_PASS=your-password
supabase secrets set EMAIL_FROM="Apex Syndicate <noreply@apex.ug>"

# Deploy
supabase functions deploy send-email
```

---

## SECTION 8: SECURITY CONFIGURATION

### 8.1 Row Level Security Policies
Add these in Supabase SQL Editor:

```sql
-- Members: authenticated users can read, only admins can write
CREATE POLICY "Authenticated read members" ON members
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin can modify members" ON members
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() 
    AND role_id IN (SELECT id FROM roles WHERE level >= 80))
  );

-- Votes: users can only read/write their own votes
CREATE POLICY "Insert own votes" ON votes
  FOR INSERT TO authenticated WITH CHECK (voter_id = auth.uid());

CREATE POLICY "Cannot read others votes during election" ON votes
  FOR SELECT TO authenticated USING (
    voter_id = auth.uid() OR
    EXISTS (SELECT 1 FROM elections WHERE id = votes.election_id AND status = 'RESULTS_DECLARED')
  );

-- Contributions: members can read their own, admins read all
CREATE POLICY "Read own contributions" ON contributions
  FOR SELECT TO authenticated USING (
    member_id IN (SELECT member_id FROM users WHERE id = auth.uid())
    OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id IN (SELECT id FROM roles WHERE level >= 70))
  );
```

### 8.2 Storage Bucket Policies
```sql
-- Allow authenticated users to upload documents
CREATE POLICY "Authenticated upload" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'apex-documents');

-- Allow public read for non-KYC documents
CREATE POLICY "Public read non-kyc" ON storage.objects
  FOR SELECT USING (bucket_id = 'apex-documents' AND NOT (name LIKE '%kyc%'));
```

---

## SECTION 9: MONITORING & MAINTENANCE

### 9.1 Health Checks
```bash
# Check API health
curl https://your-domain.com/api/health

# Check Supabase connection
curl https://xxx.supabase.co/rest/v1/ -H "apikey: YOUR_ANON_KEY"
```

### 9.2 Performance Monitoring
- Vercel Analytics: Enable in Vercel Dashboard → Analytics
- Supabase Logs: Dashboard → Logs → API
- Database performance: Dashboard → Database → Performance

### 9.3 Regular Maintenance Tasks

**Monthly:**
- [ ] Review audit logs for anomalies
- [ ] Update member good standing status (auto via trigger)
- [ ] Generate monthly penalty report
- [ ] Send contribution reminders (via Notifications module)

**Quarterly:**
- [ ] Recalculate NAV (Finance → NAV Records → New Calculation)
- [ ] Review and update unit values
- [ ] Generate dividend report if applicable
- [ ] Security audit review

**Annually:**
- [ ] AGM report generation
- [ ] Full database backup
- [ ] Review and update investment diversification limits
- [ ] Election for executive positions

---

## SECTION 10: TROUBLESHOOTING

### 10.1 Common Issues

**Offline sync not working:**
```javascript
// Force sync via browser console
import { syncEngine } from '@/lib/sync/engine';
await syncEngine.sync();
```

**Database connection timeout:**
- Check DATABASE_URL connection string format
- Verify Supabase project is not paused (free tier pauses after inactivity)
- Use DIRECT_URL for migrations, DATABASE_URL for runtime

**Authentication errors:**
- Verify NEXT_PUBLIC_SUPABASE_ANON_KEY is correct
- Check JWT_SECRET is at least 32 characters
- Ensure user exists in both `auth.users` AND `users` table

**MFA not working:**
- Verify otpauth package is installed: `npm install otpauth`
- TOTP window is 30 seconds — ensure server and client clocks are synchronized

**Large file uploads failing:**
- Supabase Storage default limit: 5MB on free tier, 50MB on Pro
- Increase limit in Supabase Dashboard → Storage → Settings
- Check MAX_FILE_SIZE_MB environment variable

### 10.2 Log Locations
- Application logs: Vercel Dashboard → Logs
- Database logs: Supabase Dashboard → Logs → Database
- Function logs: Supabase Dashboard → Logs → Edge Functions
- Auth logs: Supabase Dashboard → Auth → Logs
- Local offline queue: Browser DevTools → Application → IndexedDB → ApexInvestmentSyndicateDB

### 10.3 Emergency Procedures

**Frozen election:**
```sql
-- Admin override to close voting
UPDATE elections SET status = 'VOTING_CLOSED' WHERE id = 'election-id';
```

**Corrupted offline data:**
```javascript
// Clear local IndexedDB
const db = await indexedDB.databases();
db.forEach(db => indexedDB.deleteDatabase(db.name));
// Reload — will re-sync from Supabase
```

**Restore member from accidental deletion:**
```sql
-- Soft-deleted members have exit_date set
UPDATE members SET status = 'ACTIVE', exit_date = NULL WHERE member_number = 'AIS-XXXX';
```

---

## SECTION 11: FINANCIAL OPERATIONS GUIDE

### 11.1 Monthly Workflow
1. **Day 1-5**: Members make contributions
2. **Day 6-10**: Record all payments (Finance → Contributions → Record Payment)
3. **Day 11**: Run good standing update (automatic via trigger)
4. **Day 15**: Issue penalties for defaulters (Finance → Penalties → Auto-generate)
5. **Day 25-30**: Send reminders for upcoming month

### 11.2 Quarterly NAV Recalculation
1. Navigate to Finance → NAV Records → New NAV Calculation
2. Enter: Bank balance, bond value, property value, other assets, liabilities
3. System auto-calculates NAV and new unit value
4. Review and save (requires Treasurer approval)
5. System auto-generates revised unit allocations

### 11.3 Dividend Declaration Process
1. Close financial year (mark in settings)
2. Calculate net profit (Income - Expenses)
3. Navigate to Finance → Dividends → Declare Dividend
4. Enter net profit — system auto-splits 70%/30%
5. Review per-member allocations
6. Get Chairperson and Treasurer dual approval
7. Distribute payments (manual bank transfers)
8. Mark each payment as paid in system
9. Generate dividend slips for members

### 11.4 Investment Approval Process
1. Member submits proposal (Investments → Submit Proposal)
2. Technical screening by Investment Officer (Investments → Due Diligence)
3. Due diligence by Investment Sub-Committee
4. Create vote in Elections module (type: INVESTMENT_APPROVAL)
5. Members vote (>50% required, unitized or headcount)
6. If approved: execute and record in portfolio

---

## SECTION 12: USER ROLES GUIDE

| Role               | Key Permissions                                              |
|--------------------|--------------------------------------------------------------|
| **SUPER_ADMIN**    | Full access to all modules and settings                     |
| **CHAIRPERSON**    | Approve investments, elections, governance decisions        |
| **VICE_CHAIRPERSON** | Deputy functions, committee oversight                     |
| **SECRETARY**      | Minutes, meetings, member records, documents                |
| **TREASURER**      | Financial records, NAV, contributions, dividends            |
| **INVESTMENT_OFFICER** | Proposals, due diligence, portfolio tracking           |
| **COMPLIANCE_OFFICER** | Ethics, conflicts, disciplinary cases                  |
| **AUDITOR**        | Read-only audit logs, financial reports, investigations     |
| **ACTIVE_MEMBER**  | View portfolio, vote, self-service contributions            |
| **PROBATIONARY_MEMBER** | Limited view, cannot vote or hold office              |

---

## SECTION 13: CONSTITUTIONAL COMPLIANCE REFERENCE

Key constitutional provisions enforced by the platform:

| Article | Provision                     | Platform Enforcement                          |
|---------|-------------------------------|-----------------------------------------------|
| 7       | 3-month probation             | Auto-sets probation end date, blocks voting   |
| 8       | UGX 100,000/month             | Contribution form defaults, penalty calc       |
| 8       | UGX 200,000 registration fee  | Registration form enforcement                  |
| 11      | Quarterly NAV recalc          | NAV module, reminder system                    |
| 14      | 20% max unit exposure         | Real-time exposure monitoring, transfer blocks |
| 15      | 60% quorum                    | Meeting module quorum tracking                 |
| 19      | Diversification limits        | Investment portfolio allocation monitoring     |
| 20      | 90-day exit notice            | Withdrawal module enforces notice period       |
| 22      | 75% majority for dissolution  | Dissolution vote type with elevated threshold  |

---

*Apex Investment Syndicate Platform — Operations Manual v1.0*
*Generated: 2026 | Kampala, Uganda*
