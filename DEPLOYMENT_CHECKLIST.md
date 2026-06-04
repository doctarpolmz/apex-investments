# APEX Investments Platform - Deployment Checklist

## Pre-Deployment ✅

### Code Quality
- [x] All MOCK_ constants removed
- [x] All deprecated functions replaced (getSessionUser, signOutFromAuth, demoSignIn)
- [x] TypeScript types align with Supabase schema (snake_case)
- [x] All imports resolve correctly
- [x] No console.log("[v0]") debug statements remain in production code

### Data Integrity
- [x] All 9 major pages use real data hooks
- [x] Field names standardized to snake_case
- [x] Null checks and optional chaining implemented
- [x] Loading states on all data-fetching components
- [x] Error boundaries in place

### Authentication
- [x] Supabase Auth integrated
- [x] Session listeners active
- [x] Protected routes configured
- [x] Token refresh implemented
- [x] Logout functionality working

### API Integration
- [x] 4 API endpoints created (/profile, /dashboard, /audit, /compliance)
- [x] CORS configured if needed
- [x] Rate limiting considered
- [x] Error responses handled

---

## Environment Setup

### Required Environment Variables
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Authentication
BETTER_AUTH_SECRET=your-secret-key-32-chars-min

# Optional (for future enhancements)
# DATABASE_URL=your-database-url
# API_KEY=your-api-key
```

### Installation Steps
```bash
# 1. Install dependencies
npm install  # or pnpm install, yarn install, bun install

# 2. Set environment variables
# Copy .env.example to .env.local and fill in values

# 3. Run database migrations (if applicable)
# npm run migrate

# 4. Seed test data (if applicable)
# npm run seed
```

---

## Testing Before Deploy

### Manual Testing
- [ ] Login page loads and accepts credentials
- [ ] Authentication succeeds with valid credentials
- [ ] Session persists on page reload
- [ ] Logout clears session
- [ ] Protected pages redirect to login when not authenticated

### Feature Testing
- [ ] Dashboard loads with real metrics
- [ ] Members page shows member list with filtering
- [ ] Audit page displays audit logs
- [ ] Compliance page shows conflicts and cases
- [ ] Finance page shows contributions and penalties
- [ ] Elections page displays election data
- [ ] Investments page shows portfolio allocation
- [ ] Documents page lists documents
- [ ] Meetings page shows upcoming and past meetings

### Performance Testing
- [ ] Pages load within 2 seconds
- [ ] Charts render smoothly
- [ ] Filtering is responsive
- [ ] No memory leaks in browser DevTools

### Browser Compatibility
- [ ] Chrome/Chromium latest
- [ ] Firefox latest
- [ ] Safari latest
- [ ] Mobile browsers (iOS Safari, Chrome Mobile)

---

## Deployment

### Build & Deploy to Vercel
```bash
# 1. Build locally to verify
npm run build

# 2. Commit to GitHub
git add .
git commit -m "refactor: migrate to real Supabase auth and data"
git push origin v0/bizmuzaalepaul-8595-042f489f

# 3. Create PR or merge to main

# 4. Vercel auto-deploys on merge
# Monitor build at vercel.com/dashboard
```

### Deploy to Self-Hosted
```bash
# 1. Build
npm run build

# 2. Copy .next folder and public folder to server

# 3. Set environment variables on server

# 4. Start production server
npm start
```

### Post-Deploy Verification
- [ ] Homepage loads correctly
- [ ] Login works
- [ ] Can access authenticated pages
- [ ] API endpoints respond
- [ ] Database connections active
- [ ] Error logging working
- [ ] Analytics tracking active (if applicable)

---

## Monitoring & Support

### Logging
- Monitor error logs for failed authentication attempts
- Track API response times
- Watch for database connection errors

### Metrics to Monitor
- Page load times
- Authentication success rate
- API endpoint latency
- Database query performance
- User session duration

### Support Contacts
- Backend team: [contact info]
- DevOps team: [contact info]
- Database admin: [contact info]

---

## Rollback Plan

If deployment fails or critical issues emerge:

### Rollback to Previous Version
```bash
# On Vercel Dashboard:
1. Go to Deployments
2. Find stable previous deployment
3. Click "Promote" to rollback

# Or manually:
git revert <commit-hash>
git push origin main
```

### Known Issues & Workarounds
- None currently known
- See SYSTEM_STATUS.md for remaining 5% non-critical items

---

## Success Criteria

Deployment is successful when:
- ✅ All tests pass
- ✅ Application loads in production environment
- ✅ Users can authenticate with Supabase
- ✅ Data loads from real hooks on all pages
- ✅ No console errors in browser
- ✅ No error logs from server
- ✅ Performance metrics acceptable (LCP < 2.5s, FID < 100ms, CLS < 0.1)

---

## Documentation Links

- **System Status**: See `SYSTEM_STATUS.md` for detailed component status
- **Developer Guide**: See `DEVELOPER_GUIDE.md` for development patterns
- **API Documentation**: See `/api` route files for endpoint specs
- **Type Definitions**: See `src/types/index.ts` for data structures

---

## Approval Sign-Off

- [ ] Technical Lead: _________________ Date: _______
- [ ] DevOps Lead: _________________ Date: _______
- [ ] Product Manager: _________________ Date: _______

---

**Last Updated**: June 2026
**Status**: Ready for Production Deployment
**Estimated Downtime**: 0 minutes (Vercel auto-deploys)
