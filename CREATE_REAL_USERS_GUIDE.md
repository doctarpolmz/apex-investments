# CREATE REAL USERS - COMPLETE STEP-BY-STEP GUIDE

## Table of Contents
1. [Method 1: Via Web UI (Recommended for Single Users)](#method-1-web-ui)
2. [Method 2: Programmatically (Best for Bulk Users)](#method-2-programmatic)
3. [User Lifecycle in APEX](#user-lifecycle)
4. [Data Requirements](#data-requirements)
5. [Troubleshooting](#troubleshooting)

---

## METHOD 1: VIA WEB UI (Recommended for Single/Few Users)

### Step 1: Access the Registration Page

Navigate to: `http://localhost:3000/members/register`

Or use the UI navigation:
- Login to dashboard
- Click **Members** in sidebar
- Click **Register New Member** button

### Step 2: Fill in Personal Information (Step 1/4)

| Field | Required | Format | Example |
|-------|----------|--------|---------|
| Full Legal Name | Yes | As on ID | John Paul Kabagambe |
| Email Address | Yes | Valid email | john.kabagambe@example.com |
| Phone Number | Yes | +256... or 07... | +256 701 234567 |
| WhatsApp Number | No | +256... or 07... | +256 701 234567 |
| District | No | Dropdown select | Kampala |
| LC1 Area/Village | No | Text | Makindye Division |
| Full Address | No | Text | Plot 123, Muyenga Road, Kampala |

**Example:**
```
Full Legal Name: Maria Ssewava
Email: maria.ssewava@email.com
Phone: +256 774 456789
WhatsApp: +256 774 456789
District: Wakiso
LC1 Area: Kira Division
Address: Mulago, Plot 45, Kampala
```

Click **Next →**

### Step 3: Fill in Identity & KYC (Step 2/4)

| Field | Required | Options | Example |
|-------|----------|---------|---------|
| National ID Number (NIN) | At least one | 17 chars | CM9U2023456789012 |
| Passport Number | At least one | Any format | PA12345678 |
| TIN (Tax ID) | No | 10 digits | 1234567890 |
| Member Category | Yes | Dropdown | Active Member |

**Important:** You must provide EITHER NIN OR Passport Number (per Constitution)

**Example:**
```
NIN: CM9U20230000456789
Passport: Not provided
TIN: 1200345678
Member Category: Active Member
```

**Document Uploads (Optional):**
- NIN / National ID Scan
- Passport Photo (2×2)
- Signed Membership Agreement
- LC1 Introductory Letter

*Note: Document uploads are optional in this version but recommended for compliance*

Click **Next →**

### Step 4: Fill in Employment & Referral (Step 3/4)

| Field | Required | Format | Example |
|-------|----------|--------|---------|
| Occupation | No | Text | Software Engineer |
| Employer/Business | No | Text | Tech Solutions Ltd |

**Fees Information:**
- Registration Fee: **UGX 200,000**
- Monthly Contribution: **UGX 100,000**

These fees will generate the initial unit allocation.

**Example:**
```
Occupation: Business Consultant
Employer: Independent
```

Click **Next →**

### Step 5: Review & Confirm (Step 4/4)

Review all entered information. The form shows:
- Full Name, Email, Phone
- NIN, Passport, TIN
- Occupation, District
- Member Category
- Initial Status: **Probationary (3 months)**

Make sure everything is correct. Then click **Register Member**

### Step 6: Success!

You'll see a confirmation message:
```
Member Registered!

The member has been added with Probationary status. 
They will become Active after the 3-month probation period 
and vote by the committee.
```

**New Member Details:**
- Status: `PROBATIONARY`
- Probation Period: 3 months
- Voting Rights: Not active yet
- Can Hold Office: Not yet
- Good Standing: No

Click **View All Members** to see the newly created member.

---

## METHOD 2: PROGRAMMATICALLY (Best for Bulk Users)

### Option A: Using the API Directly

#### Create a Single User via API

**Endpoint:** `POST /api/members`

**Request:**
```bash
curl -X POST http://localhost:3000/api/members \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "James Mukasa",
    "email": "james.mukasa@example.com",
    "phone": "+256 702 111111",
    "whatsapp": "+256 702 111111",
    "nin": "CM9U20230111111111",
    "tin": "1000111111",
    "passportNumber": "PA87654321",
    "occupation": "Financial Analyst",
    "employer": "Banking Solutions",
    "address": "Plot 50, Kololo",
    "district": "Kampala",
    "lc1Area": "Kololo Ward",
    "memberCategory": "ACTIVE"
  }'
```

**Response (Success):**
```json
{
  "data": {
    "id": "uuid-here",
    "memberNumber": "APX-2026-001",
    "fullName": "James Mukasa",
    "email": "james.mukasa@example.com",
    "phone": "+256 702 111111",
    "status": "PROBATIONARY",
    "joinDate": "2026-06-06",
    "probationEndDate": "2026-09-06",
    "goodStanding": false,
    "votingRightsActive": false,
    "canHoldOffice": false,
    "createdAt": "2026-06-06T10:30:00Z"
  }
}
```

#### Create Bulk Users via Script

Create a file: `scripts/create-bulk-users.ts`

```typescript
import { supabase } from '@/lib/supabase/client';
import { generateMemberNumber } from '@/utils/calculations';

interface UserData {
  fullName: string;
  email: string;
  phone: string;
  nin: string;
  occupation?: string;
  employer?: string;
  district?: string;
}

const users: UserData[] = [
  {
    fullName: "Alice Namuddu",
    email: "alice.namuddu@example.com",
    phone: "+256 701 222222",
    nin: "CM9U20230222222222",
    occupation: "Teacher",
    employer: "Kampala Senior School",
    district: "Kampala"
  },
  {
    fullName: "David Okello",
    email: "david.okello@example.com",
    phone: "+256 703 333333",
    nin: "CM9U20230333333333",
    occupation: "Farmer",
    employer: "Self-employed",
    district: "Mukono"
  },
  {
    fullName: "Grace Nansubuga",
    email: "grace.nansubuga@example.com",
    phone: "+256 704 444444",
    nin: "CM9U20230444444444",
    occupation: "Nurse",
    employer: "Mulago Hospital",
    district: "Kampala"
  },
];

async function createBulkUsers() {
  console.log(`Creating ${users.length} users...`);
  
  const { count } = await supabase
    .from('members')
    .select('*', { count: 'exact', head: true });
  
  let sequence = (count ?? 0) + 1;
  const probationEnd = new Date();
  probationEnd.setMonth(probationEnd.getMonth() + 3);
  
  for (const user of users) {
    try {
      const memberNumber = generateMemberNumber(sequence);
      
      const { data, error } = await supabase
        .from('members')
        .insert({
          member_number: memberNumber,
          full_name: user.fullName,
          email: user.email,
          phone: user.phone,
          nin: user.nin,
          occupation: user.occupation,
          employer: user.employer,
          district: user.district,
          status: 'PROBATIONARY',
          good_standing: false,
          voting_rights_active: false,
          can_hold_office: false,
          probation_end_date: probationEnd.toISOString().split('T')[0],
          join_date: new Date().toISOString().split('T')[0],
        })
        .select()
        .single();
      
      if (error) {
        console.error(`Failed to create ${user.fullName}:`, error.message);
      } else {
        console.log(`✓ Created ${memberNumber}: ${user.fullName}`);
      }
      
      sequence++;
    } catch (err) {
      console.error(`Error creating ${user.fullName}:`, err);
    }
  }
  
  console.log('Bulk user creation complete!');
}

createBulkUsers().catch(console.error);
```

**Run the script:**
```bash
npx ts-node scripts/create-bulk-users.ts
```

### Option B: Direct Database Insert (Advanced)

If you want to bypass the API and write directly to the database:

```sql
-- Insert a single member
INSERT INTO members (
  id,
  member_number,
  full_name,
  email,
  phone,
  nin,
  occupation,
  employer,
  district,
  status,
  good_standing,
  voting_rights_active,
  can_hold_office,
  probation_end_date,
  join_date,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'APX-2026-010',
  'Peter Kyambadde',
  'peter.kyambadde@example.com',
  '+256 705 666666',
  'CM9U20230666666666',
  'Accountant',
  'KPMG Uganda',
  'Kampala',
  'PROBATIONARY',
  false,
  false,
  false,
  NOW() + INTERVAL '3 months',
  NOW(),
  NOW(),
  NOW()
) RETURNING *;
```

---

## USER LIFECYCLE IN APEX

### Stages of a Member

```
REGISTRATION → PROBATIONARY → ACTIVE → GOOD_STANDING → (EXIT)
```

#### 1. PROBATIONARY (Initial Stage - 3 months)

**When:** Immediately after registration
**Duration:** 3 months
**Rights:**
- ❌ Cannot vote in elections
- ❌ Cannot hold office
- ✓ Can make contributions
- ✓ Profile visible to committee

**What Happens:**
- Member data validated by admin
- KYC documents reviewed
- Committee approval pending

**Transition to ACTIVE:**
- Manual committee approval after probation
- Must have good payment record
- Admin changes status to ACTIVE

#### 2. ACTIVE (Full Member - After Probation)

**When:** After 3-month probation (if approved)
**Rights:**
- ✓ Can vote in elections
- ✓ Can hold office
- ✓ Can make contributions
- ✓ Full member benefits

**What Happens:**
- Member participates in syndicate activities
- Contributes monthly payments
- Votes in elections
- Attends meetings

#### 3. GOOD_STANDING

**When:** Automatically when member meets criteria
**Criteria:**
- Active status confirmed
- No outstanding penalties
- All contributions current
- No disciplinary cases

**Benefits:**
- Priority in investments
- Enhanced voting weight
- Dividend preferences
- Leadership eligibility

#### 4. SUSPENDED/EXITED

**When:** Manual action by admin
**Reasons:**
- Non-payment of contributions
- Violation of by-laws
- Disciplinary action
- Member resignation

**Effects:**
- Cannot vote
- Cannot hold office
- Limited access
- May still receive dividends (depending on reason)

---

## DATA REQUIREMENTS

### Required Fields for User Creation

```
✓ REQUIRED (Must Provide):
  - Full Legal Name
  - Email Address (unique)
  - Phone Number (Uganda format)
  - At least one ID: NIN or Passport

✗ OPTIONAL (Nice to Have):
  - WhatsApp Number
  - Tax ID Number (TIN)
  - Occupation
  - Employer
  - District
  - LC1 Area
  - Full Address
  - Passport/Document Scans
```

### Data Validation Rules

| Field | Rule | Example |
|-------|------|---------|
| Email | Must be unique, valid format | user@example.com |
| Phone | Uganda format: +256XXXXXXXXX or 07XXXXXXXXX | +256 701 234567 |
| NIN | 17 characters | CM9U2026789012345 |
| TIN | 10 digits | 1234567890 |
| Member Number | Auto-generated: APX-YYYY-SEQ | APX-2026-001 |

### Sample Valid User Data

```json
{
  "fullName": "Sarah Komakech",
  "email": "sarah.komakech@example.com",
  "phone": "+256 702 987654",
  "whatsapp": "+256 702 987654",
  "nin": "CM9U20239876543210",
  "tin": "1200987654",
  "passportNumber": "PG12345678",
  "occupation": "Lawyer",
  "employer": "Justice & Co. Law Firm",
  "address": "Kampala, Uganda",
  "district": "Kampala",
  "lc1Area": "Makindye Division",
  "memberCategory": "ACTIVE"
}
```

---

## AFTER CREATING A USER

### Immediately Available

- Member Number (auto-generated: APX-2026-XXX)
- Dashboard access (if Supabase auth configured)
- Status: PROBATIONARY
- Join Date: Today
- Probation End Date: 3 months from today

### First Actions by Member

1. **Create Account Credentials** (if not auto-created)
   - Email confirmation
   - Set password
   - Enable MFA (optional)

2. **Complete KYC** (if required)
   - Upload documents
   - Verify identity
   - Provide additional info

3. **Make Initial Payment**
   - Registration Fee: UGX 200,000
   - First Monthly: UGX 100,000
   - Total: UGX 300,000
   - Generates first unit allocation

4. **Update Profile**
   - Add profile picture
   - Complete employment details
   - Verify contact info

### Admin Actions After Member Creation

1. **Review KYC Documents**
   - Check NIN/Passport
   - Verify LC1 letter
   - Validate employment

2. **Record Initial Payment**
   - Log registration fee
   - Log first monthly contribution
   - Allocate units

3. **Schedule Committee Review**
   - End of 3-month probation
   - Vote to approve as ACTIVE
   - Record decision in audit log

4. **Activate Member**
   - Change status from PROBATIONARY to ACTIVE
   - Enable voting rights
   - Update good standing if eligible

---

## TROUBLESHOOTING

### Problem: "Email already exists"

**Cause:** Email is already registered in system

**Solution:**
- Use a different email address
- Or retrieve the existing member record
- Contact admin to merge/update

### Problem: "Invalid phone number"

**Cause:** Phone doesn't match Uganda format

**Valid Formats:**
- ✓ +256 701 234567
- ✓ +256701234567
- ✓ 0701234567
- ❌ 256701234567 (missing +)
- ❌ 701234567 (missing country code)

### Problem: "Either NIN or passport required"

**Cause:** Didn't provide government-issued ID

**Solution:**
- Provide NIN: CM9U + 13 characters
- OR Passport: Any valid passport number
- Must be one of these two

### Problem: "Member registered but can't login"

**Cause:** Supabase auth user not created automatically

**Solution:**
1. Go to Supabase dashboard
2. Create auth user manually with same email
3. Send password reset link to member
4. Member sets own password

### Problem: "Cannot see newly created member in list"

**Cause:** 
- Database sync delay (up to 2 seconds)
- Offline mode (requires connection)
- Wrong filter applied

**Solution:**
1. Wait 2-3 seconds and refresh
2. Check your internet connection
3. Clear any active filters
4. Check member's actual status

### Problem: Bulk import fails partway through

**Cause:** One invalid record stops the process

**Solution:**
```typescript
// Add try-catch around each insert
for (const user of users) {
  try {
    // Insert logic
  } catch (err) {
    console.error(`Skipping ${user.email}: ${err.message}`);
    // Continue to next user
  }
}
```

---

## QUICK REFERENCE: API ENDPOINTS

### Member Management

```bash
# Create a member
POST /api/members
Body: { fullName, email, phone, nin, ... }

# Get all members
GET /api/members
Params: ?page=1&limit=50&status=PROBATIONARY

# Get single member
GET /api/members/[id]

# Update member
PUT /api/members/[id]
Body: { fullName, occupation, ... }

# Delete member (soft delete)
DELETE /api/members/[id]
```

### Member Search

```bash
# Search by name/email
GET /api/members?search=john

# Filter by status
GET /api/members?status=ACTIVE

# Filter by good standing
GET /api/members?goodStanding=true

# Paginate results
GET /api/members?page=2&limit=25
```

---

## BEST PRACTICES

1. **Always validate email uniqueness** before creating
2. **Require government ID** (NIN or Passport) for compliance
3. **Record initial payment** immediately after registration
4. **Set probation end date** to exactly 3 months
5. **Keep audit trail** of all member changes
6. **Send confirmation email** after registration
7. **Schedule committee review** before probation ends
8. **Document sponsor/seconder** if used
9. **Enable MFA** for security
10. **Backup member data** regularly

---

## NEXT STEPS

After creating users:

1. **Verify they appear in Members list** (`/members`)
2. **Check their status** (should be PROBATIONARY)
3. **Ensure probation date is 3 months away**
4. **Record their initial contributions** (`/api/finance?action=contribution`)
5. **Allocate units** based on contribution amount
6. **Schedule probation review** in your calendar
7. **Set up voting access** when they become ACTIVE

---

**Need help?** Refer back to this guide or check SYSTEM_AUDIT_REPORT.md for technical details.

**Ready to start?** Begin with Method 1 (Web UI) for testing, then use Method 2 (Programmatic) for bulk operations.
