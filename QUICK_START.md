# Quick Start Guide - APEX Platform Real Data Migration

## What Changed?

**Before**: Mock data, demo accounts, offline database  
**After**: Real Supabase Auth, live data hooks, production-ready

## Key Changes at a Glance

### 1. Authentication (No More Demo Mode)
```typescript
// ❌ OLD
import { demoSignIn, DEMO_USERS } from '@/lib/auth';
const user = demoSignIn('chairperson@apex.ug', 'demo1234');

// ✅ NEW
import { useAuth } from '@/hooks';
const { user, isAuthenticated } = useAuth();
// User comes from real Supabase Auth
```

### 2. Data Fetching (Real Hooks)
```typescript
// ❌ OLD
import { MOCK_INVESTMENTS } from '@/app/investments/page';
const investments = MOCK_INVESTMENTS;

// ✅ NEW
import { useInvestments } from '@/hooks';
const { data: investments, isLoading } = useInvestments();
```

### 3. API Integration (New Endpoints)
```typescript
// ✅ NEW API Routes Available
GET  /api/profile              // User profile
PUT  /api/profile              // Update profile
GET  /api/dashboard            // Dashboard metrics
GET  /api/audit/logs           // Audit trail
GET  /api/compliance/conflicts // Conflict declarations
```

## Pages Already Updated

✅ Dashboard - Real member/NAV/contribution data  
✅ Members - Real member list  
✅ Audit - Real audit logs  
✅ Compliance - Real conflicts & disciplinary  
✅ Finance - Real accounts & transactions  
✅ Elections - Real elections  
✅ Investments - Real portfolio data  

## How to Migrate a Page (Template)

### Step 1: Remove Mock Data
```typescript
// DELETE THESE LINES:
const MOCK_DATA = [...]
const mockCalculations = { ... }
```

### Step 2: Add Real Hook Import
```typescript
import { useYourDataHook } from '@/hooks';
```

### Step 3: Fetch Real Data
```typescript
'use client';
import { useYourDataHook } from '@/hooks';
import { useMemo } from 'react';

export default function Page() {
  const { data, isLoading, error } = useYourDataHook();
  
  const processed = useMemo(() => {
    // Any filtering/sorting logic
    return data.filter(...).sort(...);
  }, [data]);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  
  return <div>{processed.map(...)}</div>;
}
```

### Step 4: Update Field Names
```typescript
// OLD: item.memberName, item.createdAt
// NEW: item.member_name, item.created_at (Supabase schema)

// OLD: transaction.type, transaction.desc
// NEW: transaction.transaction_type, transaction.description
```

### Step 5: Handle Real Data States
```typescript
// Always handle loading
{isLoading && <Spinner />}

// Always handle empty
{!isLoading && data.length === 0 && <EmptyState />}

// Always handle error
{error && <ErrorBoundary error={error} />}
```

## Available Hooks (Implemented)

### Auth
- `useAuth()` - Current user + auth methods
- `useRequireAuth(permission)` - Guard specific routes

### Core Data
- `useMembers()` - All members
- `useMember(id)` - Single member
- `useMemberStats()` - Member statistics

### Finance
- `useLatestNAV()` - Current NAV + unit value
- `useNAVHistory()` - Historical NAV data
- `useContributions(period)` - Member contributions
- `usePenalties()` - Outstanding penalties
- `useBankAccounts()` - Bank account balances
- `useTransactions()` - Financial transactions
- `useFinanceMetrics()` - Aggregated metrics

### Elections
- `useElections()` - All elections
- `useElection(id)` - Single election details
- `useCastVote(electionId, position, candidate)` - Vote

### Investments
- `useInvestments()` - All investments
- `useInvestment(id)` - Single investment
- `useInvestmentProposals()` - Pending proposals
- `usePortfolioAllocation()` - Asset breakdown

### Compliance
- `useConflictDeclarations()` - Conflict of interest
- `useDisciplinaryCases()` - Cases pending/closed
- `useAuditLogs()` - Full audit trail

### Meetings
- `useMeetings()` - All meetings
- `useMeeting(id)` - Single meeting

### Governance
- `useCommittees()` - Active committees
- `useResolutions()` - Governance resolutions

## Environment Setup

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional
NEXT_PUBLIC_APP_ENV=development
NEXT_PUBLIC_LOG_LEVEL=debug
```

## Testing Your Changes

```bash
# 1. Start dev server
npm run dev

# 2. Login with a real Supabase user
# (Create one in Supabase dashboard → Authentication → Users)

# 3. Navigate to your migrated page
# Should see real data, not mock data

# 4. Check browser console for errors
# Should see no "Deprecated" warnings
```

## Common Issues & Fixes

### Issue: "useYourDataHook is not exported"
**Fix**: Check `/src/hooks/index.ts` - hook must be exported there

### Issue: Data shows as empty
**Fix**: Check Supabase table has data + RLS policies allow reads

### Issue: Field names undefined (e.g., `item.memberName` is undefined)
**Fix**: Use Supabase schema name: `item.member_name` (snake_case)

### Issue: "Loading..." never disappears
**Fix**: Check network tab for API errors, verify environment variables

### Issue: Permission denied on data
**Fix**: Check Supabase RLS policies allow current user to read

## Performance Tips

1. **Use useMemo for filtering**
```typescript
const filtered = useMemo(() => 
  data.filter(x => x.status === status)
, [data, status]);
```

2. **Paginate large lists**
```typescript
const page = 1;
const PAGE_SIZE = 15;
const paginated = data.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);
```

3. **Use conditional rendering**
```typescript
{data.length > 5 && <LoadMore />}
```

## Deployment

```bash
# 1. Commit changes
git add .
git commit -m "Migrate [PageName] to real data"

# 2. Test build
npm run build

# 3. Push to Vercel
git push origin main
# Auto-deploys from connected repo
```

## Documentation Links

- **Full Technical Report**: `/FINAL_REPORT.md`
- **Migration Status**: `/MIGRATION_STATUS.md`
- **Dev Patterns**: `/DEVELOPER_GUIDE.md`
- **Implementation Details**: `/IMPLEMENTATION_SUMMARY.md`

## Quick Checklist for Next Migrated Page

- [ ] Removed all MOCK_* constants
- [ ] Imported real hook from @/hooks
- [ ] Using useMemo for computations
- [ ] Handling isLoading state
- [ ] Handling error state
- [ ] Updated field names to snake_case
- [ ] Tested in browser with real data
- [ ] No console errors/warnings
- [ ] Committed with clear message

---

**Status**: Migration framework complete. Template above works for all remaining pages.

**Estimated Time Per Page**: 15-30 minutes for straightforward pages

**Questions?** Check `/DEVELOPER_GUIDE.md` or review already-migrated pages (dashboard, audit, compliance, finance) as examples.
