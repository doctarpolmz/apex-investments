# Real User Registration Guide - APEX Platform

**Date:** June 6, 2026  
**Status:** All demo users removed | Clean system ready  
**Method:** Real user registration via Supabase

---

## Overview

Your APEX platform is now configured for **real user registration** through Supabase. All 17 demo users have been removed from the seed file. The system will now:

1. Accept new user registrations via the web UI
2. Create Supabase authentication automatically
3. Store member data in your database
4. Issue member numbers automatically

---

## Step 1: Clean Database (Delete Demo Users)

Before registering new users, remove any existing demo data:

### Option A: Delete all members (Recommended)

```sql
-- Run in Supabase SQL Editor

-- Delete all contributions first (foreign key constraint)
DELETE FROM contributions;
DELETE FROM penalties;
DELETE FROM unit_holdings;
DELETE FROM members;
DELETE FROM users;
```

### Option B: Keep existing data and just add new users

Skip this step if you want to keep any existing data.

---

## Step 2: Start Fresh Seed

Run the updated seed file that creates only roles and infrastructure:

```bash
cd /vercel/share/v0-project/apex-platform

# Pull latest changes
git pull origin main

# Install dependencies
npm install

# Run the new clean seed
npm run db:seed
```

**Output should show:**
```
✅ 11 roles created
✅ Bank accounts created
✅ Committees created

🎉 Seeding complete! Platform infrastructure ready.

📝 Note: No demo users seeded. Members register via the web UI.
```

---

## Step 3: Register Your First Real User

### Via Web UI (Recommended for Testing)

1. Go to: `http://localhost:3000/members/register` (local) or `your-domain.com/members/register` (production)

2. Fill out the 4-step registration form:

   **Step 1 - Personal Info:**
   - Full Name: Your actual name
   - Email: Your real email (unique)
   - Phone: Uganda number (e.g., +256700123456)
   - WhatsApp: Same or different number
   - Member Category: ACTIVE (or FOUNDING if founding member)

   **Step 2 - Identity & KYC:**
   - Choose at least ONE ID type:
     - National ID Number (NIN)
     - Passport Number
     - Taxpayer ID (TIN)
   - Enter the ID number

   **Step 3 - Employment:**
   - Occupation: Your job title
   - Employer: Company name
   - Address: Physical address
   - District: Select from list
   - LC1 Area: Locality (optional)

   **Step 4 - Review & Confirm:**
   - Review all information
   - Click "Complete Registration"
   - Member number will be auto-generated (APX-2026-XXX)

3. **Automatic Actions:**
   - ✅ Supabase user account created
   - ✅ Member record created
   - ✅ Email sent to confirm registration
   - ✅ Status: PROBATIONARY (3-month probation)
   - ✅ Initial units allocated (from registration fee)

---

## Step 4: Bulk Register Multiple Users (Programmatically)

### Using TypeScript Script

Create a file `/apex-platform/scripts/bulk-register.ts`:

```typescript
import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface NewMember {
  fullName: string;
  email: string;
  phone: string;
  nin?: string;
  passport?: string;
  tin?: string;
  occupation: string;
  employer: string;
  address: string;
  district: string;
}

const newMembers: NewMember[] = [
  {
    fullName: 'John Ssekamatte',
    email: 'john.ssekamatte@example.com',
    phone: '+256701234567',
    nin: 'CM9X000000001',
    occupation: 'Software Engineer',
    employer: 'Tech Corp Uganda',
    address: '123 Muwema Road',
    district: 'Kampala',
  },
  {
    fullName: 'Grace Otim',
    email: 'grace.otim@example.com',
    phone: '+256702345678',
    passport: 'A12345678',
    occupation: 'Accountant',
    employer: 'KPMG Uganda',
    address: '456 Kololo Road',
    district: 'Kampala',
  },
  {
    fullName: 'Michael Kabuye',
    email: 'michael.kabuye@example.com',
    phone: '+256703456789',
    tin: '1234567890',
    occupation: 'Business Owner',
    employer: 'Self-Employed',
    address: '789 Mutesa Road',
    district: 'Wakiso',
  },
];

async function registerMembers() {
  console.log(`📝 Registering ${newMembers.length} members...`);

  for (const member of newMembers) {
    try {
      // 1. Create Supabase auth user
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: member.email,
        password: Math.random().toString(36).slice(-12), // Random password
        email_confirm: true, // Auto-confirm email
      });

      if (authError) throw new Error(`Auth failed: ${authError.message}`);

      // 2. Create member record
      const memberRecord = await prisma.member.create({
        data: {
          fullName: member.fullName,
          email: member.email,
          phone: member.phone,
          nin: member.nin,
          passportNumber: member.passport,
          tin: member.tin,
          occupation: member.occupation,
          employer: member.employer,
          address: member.address,
          district: member.district,
          memberCategory: 'ACTIVE',
          status: 'PROBATIONARY',
          joinDate: new Date(),
          nationality: 'Ugandan',
        },
      });

      // 3. Create user account linked to member
      await prisma.user.create({
        data: {
          email: member.email,
          fullName: member.fullName,
          supabaseId: authData?.user?.id,
          memberId: memberRecord.id,
          roleId: (await prisma.role.findUnique({ where: { name: 'PROBATIONARY_MEMBER' } }))?.id!,
          isActive: true,
          isVerified: true,
        },
      });

      console.log(`✅ ${member.fullName} (${member.email}) registered`);
    } catch (error) {
      console.error(`❌ ${member.fullName}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  console.log('\n🎉 Bulk registration complete!');
}

registerMembers()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
```

Run it:

```bash
npm run tsx scripts/bulk-register.ts
```

---

## Step 5: Verify Users Are Created

### Check in Supabase

1. Go to supabase.com → Your Project
2. Click **Authentication → Users**
3. See all registered members

### Check in Database

```sql
-- See all members
SELECT id, full_name, email, phone, status, member_number, join_date 
FROM members 
ORDER BY join_date DESC;

-- See user accounts
SELECT u.email, u.full_name, r.name as role, m.member_number, m.status
FROM users u
JOIN roles r ON u.role_id = r.id
LEFT JOIN members m ON u.member_id = m.id
ORDER BY u.created_at DESC;
```

---

## User Lifecycle After Registration

### Timeline

```
Day 0:     Member registers via UI
           ↓
           Status: PROBATIONARY
           Role: PROBATIONARY_MEMBER
           Rights: Can see dashboard (read-only)

Day 90:    Probation ends
           Committee reviews member
           ↓
           Status: ACTIVE or REJECTED
           Role: ACTIVE_MEMBER
           Rights: Can vote, participate, contribute

Day 100+:  If in good standing
           Status: ACTIVE (GOOD_STANDING: true)
           Rights: Full member privileges
```

### Initial Status

- **PROBATIONARY**: First 3 months (no voting, no office holding)
- **ACTIVE**: Approved members (can vote, hold office if elected)
- **SUSPENDED**: Disciplinary action
- **INACTIVE**: Left the group

---

## Member Roles Available

| Role | Level | Permissions |
|------|-------|-------------|
| SUPER_ADMIN | 100 | Full system access |
| CHAIRPERSON | 90 | Executive decisions |
| VICE_CHAIRPERSON | 85 | Deputy leadership |
| SECRETARY | 80 | Records & communications |
| TREASURER | 80 | Financial management |
| INVESTMENT_OFFICER | 75 | Investment decisions |
| COMPLIANCE_OFFICER | 75 | Ethics oversight |
| AUDITOR | 70 | Financial audit |
| ACTIVE_MEMBER | 40 | Full member rights |
| PROBATIONARY_MEMBER | 30 | Limited member rights |
| VIEWER | 10 | Read-only access |

---

## What Happens When Users Register

### Automatically

1. **Email Confirmation**
   - User gets confirmation email
   - Must click to verify email (auto-confirmed for bulk script)

2. **Member Number Generated**
   - Format: `APX-2026-001`, `APX-2026-002`, etc.
   - Auto-incremented

3. **Database Records Created**
   - `members` table entry
   - `users` table entry (linked to Supabase auth)
   - `unit_holdings` table entry (initially 0 units)

4. **Status Set**
   - Default: PROBATIONARY
   - Duration: 3 months
   - Cannot vote or hold office

5. **Dashboard Access**
   - User can login immediately
   - Can view member information
   - Can see contribution requirements
   - Cannot vote or participate yet

### Registration Fee

When committee approves member (after probation):
- Status changes to ACTIVE
- Member can contribute
- First contribution triggers unit allocation
- Default registration fee: UGX 200,000
- First monthly contribution: UGX 100,000

---

## Bulk Registration Data Format

If importing from CSV/Excel:

```csv
Full Name,Email,Phone,NIN,Passport,TIN,Occupation,Employer,Address,District
John Ssekamatte,john.ssekamatte@example.com,+256701234567,CM9X000000001,,Ssekamatte,Software Engineer,Tech Corp Uganda,123 Muwema Road,Kampala
Grace Otim,grace.otim@example.com,+256702345678,,A12345678,,Accountant,KPMG Uganda,456 Kololo Road,Kampala
Michael Kabuye,michael.kabuye@example.com,+256703456789,,,1234567890,Business Owner,Self-Employed,789 Mutesa Road,Wakiso
```

---

## Troubleshooting

### Issue: Email already exists

**Problem:** User tries to register with email that already exists

**Solution:**
```sql
-- Delete the old incomplete registration
DELETE FROM members WHERE email = 'user@example.com';
DELETE FROM users WHERE email = 'user@example.com';

-- Then retry registration
```

### Issue: Member number not generating

**Problem:** Member number stuck or not assigned

**Solution:** Check if generateMemberNumber function is working:

```typescript
// In /src/utils/calculations.ts
export function generateMemberNumber(): string {
  const timestamp = Date.now().toString().slice(-6);
  return `APX-${new Date().getFullYear()}-${timestamp}`;
}
```

### Issue: User can't login after registration

**Problem:** Member registered but can't access dashboard

**Solution:**
1. Check email is verified in Supabase
2. Verify member status is not SUSPENDED
3. Check user role is assigned
4. Try password reset

---

## Production Deployment Checklist

Before going live with real users:

- [ ] Database backups enabled in Supabase
- [ ] Email confirmations working
- [ ] Password reset working
- [ ] Member number generation tested
- [ ] Probation workflow configured
- [ ] Committee approval process documented
- [ ] Initial member approved for testing
- [ ] Contribution tracking verified
- [ ] Dividend calculation working
- [ ] Audit logging enabled

---

## Quick Commands

```bash
# Register members from UI
# Visit: http://localhost:3000/members/register

# Bulk register from script
npm run tsx scripts/bulk-register.ts

# View all members in database
npm run prisma studio

# Generate test data
npm run db:seed

# Check Supabase users
# Supabase Dashboard → Authentication → Users
```

---

## Support & Next Steps

1. **Register your first member** - Test the flow
2. **Set up committee approval** - Configure probation workflow
3. **Enable contributions** - Set up bank accounts
4. **Track investments** - Start recording investments
5. **Calculate NAV** - Setup quarterly recalculation
6. **Distribute dividends** - Setup dividend payouts

All features work with real users registered through this system!

---

**Status:** System ready for real user registrations  
**Next Step:** Register your first member via /members/register
