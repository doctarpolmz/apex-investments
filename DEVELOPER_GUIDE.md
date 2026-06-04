# Developer Guide - APEX Platform Real Data Integration

## Quick Start

### Prerequisites
1. Supabase project with tables created
2. `.env.local` configured with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Users created in Supabase Auth

### Running the App
```bash
cd apex-platform
npm install
npm run dev
# Open http://localhost:3000/auth/login
```

### Testing Auth
1. Create users in Supabase → Authentication → Users
2. Go to `/auth/login`
3. Enter email/password
4. Dashboard loads with real data

---

## Architecture Overview

```
Supabase Auth
    ↓
useAuth hook (React 19.2)
    ↓
useAuthStore (Zustand)
    ↓
Protected Routes + API Calls
    ↓
useMembers, useMeetings, etc.
    ↓
Real Components (Dashboard, Members, etc.)
```

---

## Key Patterns

### 1. Protected Page Pattern
```tsx
'use client';
import { useRequireAuth } from '@/hooks';

export default function ProtectedPage() {
  const auth = useRequireAuth('permission:needed');
  
  if (auth.isLoading) return <Loading />;
  if (!auth.user) return null; // useRequireAuth handles redirect
  
  return <div>Content for {auth.user.fullName}</div>;
}
```

### 2. Data Fetching Pattern
```tsx
'use client';
import { useMembers } from '@/hooks';

export default function MembersPage() {
  const { data: members = [], isLoading, error } = useMembers();
  
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBanner error={error} />;
  
  return (
    <div>
      {members.map(m => (
        <div key={m.id}>{m.fullName}</div>
      ))}
    </div>
  );
}
```

### 3. Filtering + Pagination Pattern
```tsx
'use client';
import { useState, useMemo } from 'react';

export default function FilteredPage() {
  const { data } = useYourHook();
  const [search, setSearch] = useState('');
  
  const filtered = useMemo(() => {
    return data.filter(item => 
      item.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);
  
  return (
    <>
      <input value={search} onChange={e => setSearch(e.target.value)} />
      {filtered.map(item => <Item key={item.id} {...item} />)}
    </>
  );
}
```

### 4. Mutation Pattern (Create/Update)
```tsx
const { mutate: updateMember } = useUpdateMember();

const handleUpdate = async (data) => {
  updateMember(data, {
    onSuccess: () => toast.success('Updated'),
    onError: (err) => toast.error(err.message),
  });
};
```

---

## Migrating a Page (Template)

### Step 1: Remove Mock Data
```diff
- const MOCK_USERS = [...]
- const MOCK_STATS = [...]
```

### Step 2: Import Hook
```tsx
import { useMembers } from '@/hooks';
```

### Step 3: Fetch Data
```tsx
const { data = [], isLoading, error } = useMembers();
```

### Step 4: Update Render
```tsx
// Before
{MOCK_USERS.map(u => ...)}

// After
{isLoading ? <Spinner /> : data.map(u => ...)}
```

### Step 5: Update Field Names
Match Supabase schema (snake_case):
```
fullName → full_name
memberNumber → member_number
createdAt → created_at
```

---

## All Available Hooks

Located in `/src/hooks/index.ts`:

### Auth
- `useAuth()` - Current user + auth state
- `useRequireAuth(permission?)` - Guard hook with redirect

### Members
- `useMembers()` - All members
- `useMember(id)` - Single member
- `useMemberStats()` - Aggregate stats
- `useCreateMember()` - Create mutation
- `useUpdateMember()` - Update mutation

### Finance
- `useLatestNAV()` - Current NAV
- `useNAVHistory()` - NAV trend data
- `useContributions(period?, memberId?)` - Filter contributions
- `useRecordContribution()` - Record payment
- `usePenalties()` - Penalty records
- `useFinancialSummary()` - Aggregates

### Elections
- `useElections()` - All elections
- `useElection(id)` - Single election details
- `useCastVote()` - Vote mutation
- `useHasVoted(electionId)` - Check if user voted
- `useCreateElection()` - Create mutation
- `useElectionRealtime(id)` - Live vote updates

### Meetings
- `useMeetings()` - All meetings
- `useMeeting(id)` - Single meeting
- `useRecordAttendance()` - Mark attendance
- `useCreateMeeting()` - Create mutation
- `useUpcomingMeetings()` - Filtered

### Investments
- `useInvestments()` - All investments
- `useInvestmentProposals()` - Active proposals
- `useSubmitProposal()` - Submit mutation
- `usePortfolioSummary()` - Allocation data

### Documents
- `useDocuments()` - All documents
- `useUploadDocument()` - Upload mutation
- `useDeleteDocument()` - Delete mutation

### Audit & Compliance
- `useAuditLogs()` - Audit trail
- `writeAuditLog()` - Record action
- `useConflictDeclarations()` - COI records
- `useDisciplinaryCases()` - Cases
- `useComplianceReport()` - Summary

### Governance
- `useCommittees()` - All committees
- `useResolutions()` - All resolutions
- `useCreateResolution()` - Create mutation
- `useConstitutionalProvisions()` - Rules

---

## API Routes

All routes handle auth via `Authorization: Bearer <token>` header.

### Profile
- `GET /api/profile` - Fetch authenticated user's profile
- `PUT /api/profile` - Update authenticated user's profile

### Dashboard
- `GET /api/dashboard` - Aggregated metrics

### Audit
- `GET /api/audit` - Audit logs with pagination

### Compliance
- `GET /api/compliance?type=conflicts` - Conflict declarations
- `GET /api/compliance?type=disciplinary` - Disciplinary cases

---

## Debugging Tips

### Check Auth State
```tsx
const auth = useAuth();
console.log('User:', auth.user);
console.log('Token:', auth.token);
console.log('Is loading:', auth.isLoading);
```

### Check Data Loading
```tsx
const { data, isLoading, error } = useMembers();
console.log('Loading:', isLoading);
console.log('Error:', error);
console.log('Data count:', data?.length);
```

### Verify Permissions
```tsx
const auth = useAuth();
if (auth.can('finance:approve')) {
  // Show approve button
}
```

### Monitor Store
Open DevTools → Application → localStorage → search "apex-auth"

---

## Common Issues

### "Unauthorized" Error
- Check Supabase auth token is valid
- Verify `NEXT_PUBLIC_SUPABASE_*` env vars
- Check user exists in Supabase

### Data Not Loading
- Check network tab for API errors
- Verify Supabase RLS policies allow reads
- Check table exists and has data

### Type Errors
- Ensure field names match Supabase schema (snake_case)
- Check `@/types` for type definitions
- Use `as any` as temporary workaround

### Hook Not Found
- Import from `/src/hooks/index.ts` not subdirectories
- Check hook is exported from barrel file
- Verify hook exists in `/src/hooks/useYourHook.ts`

---

## Environment Variables

Required in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Optional:
```
NEXT_PUBLIC_APP_ENV=development
NEXT_PUBLIC_LOG_LEVEL=debug
```

---

## Testing Checklist

- [ ] Login works with Supabase credentials
- [ ] Session persists after refresh
- [ ] Protected pages redirect to login when not authenticated
- [ ] Dashboard shows real member count
- [ ] Members page filters work
- [ ] Audit page shows real logs
- [ ] Permission checks work for different roles
- [ ] Logout clears session
- [ ] API endpoints return correct structure

---

## Deploying Changes

1. **Local Testing**
   ```bash
   npm run dev
   # Test all pages
   ```

2. **Build Verification**
   ```bash
   npm run build
   # Check for TypeScript errors
   ```

3. **Supabase Setup** (if schema changed)
   - Run migrations via Supabase CLI
   - Configure RLS policies
   - Test with sample data

4. **Deploy to Vercel**
   ```bash
   git add .
   git commit -m "Integrate real Supabase auth and data"
   git push origin main
   ```

---

## Performance Tips

1. **Use `useMemo` for Filtering**
   ```tsx
   const filtered = useMemo(() => {
     return data.filter(...)
   }, [data, searchTerm])
   ```

2. **Pagination for Large Lists**
   ```tsx
   const PAGE_SIZE = 15;
   const paginated = data.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);
   ```

3. **Lazy Load Images**
   ```tsx
   <img loading="lazy" src={url} />
   ```

4. **Check React Query Devtools**
   - Inspect cache state
   - Manually refetch data
   - Monitor staleTime

---

## Resources

- Supabase Docs: https://supabase.com/docs
- React Query: https://tanstack.com/query/latest
- Next.js App Router: https://nextjs.org/docs
- TypeScript: https://www.typescriptlang.org/docs

---

**Last Updated**: June 4, 2026
