# APEX INVESTMENT SYNDICATE PLATFORM
## Comprehensive Test Data & Database Usage Guide

**Version:** 1.0.0 | **Last Updated:** June 2026 | **Environment:** Development/Testing

---

## Table of Contents

1. [Overview](#overview)
2. [Quick Start](#quick-start)
3. [Database Architecture](#database-architecture)
4. [Test Data Structure](#test-data-structure)
5. [Demo Accounts](#demo-accounts)
6. [Sample Data by Module](#sample-data-by-module)
7. [API Endpoint Examples](#api-endpoint-examples)
8. [Data Relationships](#data-relationships)
9. [Testing Scenarios](#testing-scenarios)
10. [Troubleshooting](#troubleshooting)

---

## Overview

This guide provides comprehensive documentation for:
- The database structure and relationships
- Pre-seeded test data for development and demonstration
- How to interact with the system using sample accounts
- Step-by-step testing workflows for each module
- Common issues and their solutions

### System Architecture

```
┌─────────────────────────────────────────────────┐
│          APEX PLATFORM DATABASE                │
├─────────────────────────────────────────────────┤
│                                               │
│  Authentication Layer (Users & Roles)          │
│  ├─ users (17 test accounts)                  │
│  └─ roles (13 role types with hierarchy)      │
│                                               │
│  Member Management (17 members)                │
│  ├─ members (active, probationary, founding)  │
│  ├─ member_kyc (document verification)        │
│  └─ unit_holdings (share ownership)           │
│                                               │
│  Financial Module (Multi-currency)             │
│  ├─ bank_accounts (3 accounts)                │
│  ├─ contributions (94+ records)               │
│  ├─ penalties (3 outstanding)                 │
│  ├─ nav_records (4 historical quarters)       │
│  └─ transactions (all movements)              │
│                                               │
│  Governance & Elections                        │
│  ├─ committees (5 active)                     │
│  ├─ elections (1 active, voting open)         │
│  ├─ election_positions (4 roles)              │
│  └─ candidates & votes (encrypted ballots)    │
│                                               │
│  Investment Portfolio                          │
│  ├─ investments (5 active)                    │
│  ├─ investment_proposals (1 under DD)         │
│  ├─ due_diligence_reports (linked)            │
│  └─ investment_returns (tracked ROI)          │
│                                               │
│  Meetings & Operations                         │
│  ├─ meetings (1 scheduled)                    │
│  ├─ agenda_items (11 items)                   │
│  ├─ attendance (tracking)                     │
│  └─ resolutions (tracked)                     │
│                                               │
│  Compliance & Audit                            │
│  ├─ audit_logs (immutable trail)              │
│  ├─ conflict_declarations (1 resolved)        │
│  ├─ disciplinary_cases (tracked)              │
│  └─ compliance_rules (enforced)               │
│                                               │
│  Documents & Reports                           │
│  ├─ documents (5 files)                       │
│  ├─ notifications (queued)                    │
│  └─ sync_logs (offline mode tracking)         │
│                                               │
└─────────────────────────────────────────────────┘
```

---

## Quick Start

### 1. Database Setup

#### Option A: Using Prisma (Recommended)

```bash
# Navigate to project
cd apex-platform

# Generate Prisma client
npm run db:generate

# Push schema to Supabase
npm run db:push

# Seed test data
npm run db:seed

# Verify with Prisma Studio
npm run db:studio
```

#### Option B: Manual SQL

```bash
# 1. Get migration SQL
cat prisma/migrations/001_initial_schema.sql

# 2. Open Supabase Dashboard > SQL Editor
# 3. Paste the full SQL and execute
# 4. Run the seed script
npm run db:seed
```

### 2. Environment Setup

```bash
# Copy environment file
cp .env.example .env.local

# Fill in Supabase credentials
# Required variables:
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
DATABASE_URL=postgresql://postgres:password@xxxx.supabase.co:5432/postgres
JWT_SECRET=your-secret-min-32-chars

# Optional (for notifications):
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=app-specific-password
```

### 3. Start Development

```bash
# Start the dev server
npm run dev

# Open browser
# http://localhost:3000

# Login with test account (see Demo Accounts section)
```

---

## Database Architecture

### Core Tables (30+)

#### 1. Authentication & Access Control

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `users` | User accounts with roles | 17 | email, passwordHash, roleId, memberId |
| `roles` | Role definitions with hierarchy | 13 | name, description, level (0-100) |
| `permissions` | Role-based permissions | Variable | roleId, action, resource |
| `sessions` | Active user sessions | Dynamic | userId, token, expiresAt |

**Relationships:**
```
users → roles (many-to-one)
users → members (one-to-one, optional)
sessions → users (many-to-one)
```

#### 2. Member Management

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `members` | Syndicate members | 17 | memberNumber, email, phone, status |
| `member_kyc` | KYC documents | Variable | memberId, documentType, uploadUrl |
| `unit_holdings` | Share ownership | 17 | memberId, units, lastUpdated |

**Relationships:**
```
members (independent)
member_kyc → members (many-to-one)
unit_holdings → members (one-to-one)
```

#### 3. Financial Management

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `bank_accounts` | Syndicate accounts | 3 | accountNumber, balance, isPrimary |
| `contributions` | Member payments | 94+ | memberId, amount, type, status |
| `penalties` | Fines & charges | 3+ | memberId, type, amount, status |
| `nav_records` | Net Asset Value history | 4 | recordDate, totalNav, unitValue |
| `transactions` | General ledger | Variable | type, amount, fromAccount, toAccount |

**Key Financial Figures:**
```
Monthly Contribution: UGX 100,000
Registration Fee: UGX 200,000
Late Penalty: 10% of contribution
Current Total NAV: UGX 36,500,000
Unit Value: UGX 100,000
```

**Relationships:**
```
contributions → members (many-to-one)
contributions → nav_records (many-to-one, via date)
penalties → members (many-to-one)
transactions → bank_accounts (many-to-one)
```

#### 4. Elections & Voting

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `elections` | Election records | 1 | title, status, votingStart, votingEnd |
| `election_positions` | Office positions | 4 | title, maxWinners, electionId |
| `candidates` | Nominees | Variable | positionId, memberId, votesReceived |
| `votes` | Encrypted ballots | Variable | ballotEncrypted, voterId, timestamp |

**Current Election (2026):**
- Title: "2026 Executive Committee Election"
- Status: VOTING_OPEN
- Positions: Chairperson, Vice Chairperson, Secretary, Treasurer
- Voting Method: SECRET_BALLOT
- Quorum Required: 60%
- Voting Period: May 25-28, 2026

**Relationships:**
```
elections (independent)
election_positions → elections (many-to-one)
candidates → election_positions (many-to-one)
candidates → members (many-to-one)
votes → candidates (many-to-one)
votes → members (many-to-one, voter_id)
```

#### 5. Governance

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `committees` | Management committees | 5 | name, type, isActive |
| `committee_memberships` | Committee assignments | Variable | memberId, committeeId, role |
| `resolutions` | Board resolutions | Variable | number, title, status, passedDate |

**Active Committees:**
1. Executive Committee (EXECUTIVE)
2. Investment Sub-Committee (INVESTMENT)
3. Audit & Finance Committee (AUDIT_FINANCE)
4. Membership & Admissions (MEMBERSHIP_ADMISSIONS)
5. Disciplinary Committee (DISCIPLINARY)

**Relationships:**
```
committees (independent)
committee_memberships → committees (many-to-one)
committee_memberships → members (many-to-one)
resolutions → committees (many-to-one)
```

#### 6. Meetings

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `meetings` | Meeting records | 1+ | title, type, status, scheduledDate |
| `agenda_items` | Meeting agenda | 11 | meetingId, order, title, presenter |
| `attendance` | Meeting attendance | Variable | memberId, meetingId, attended |
| `minutes` | Meeting minutes | Variable | meetingId, content, approvedDate |

**Scheduled Meeting:**
- Title: "May 2026 Monthly General Meeting"
- Date: May 31, 2026 @ 10:00 AM
- Venue: Kampala Serena Hotel, Conference Room A
- Type: MONTHLY_GENERAL (hybrid)
- Virtual Link: https://meet.google.com/abc-defg-hij
- Quorum Required: 60% (11 of 17 members)

**Relationships:**
```
meetings (independent)
agenda_items → meetings (many-to-one)
attendance → meetings (many-to-one)
attendance → members (many-to-one)
minutes → meetings (one-to-one)
```

#### 7. Investments

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `investments` | Portfolio holdings | 5 | name, category, acquisitionCost, currentValue |
| `investment_proposals` | New investment ideas | 1 | title, proposalNumber, status |
| `due_diligence_reports` | DD analysis | Variable | proposalId, findings, riskRating |
| `investment_returns` | Performance tracking | Variable | investmentId, period, roi |

**Current Portfolio:**
```
1. Uganda Treasury Bonds (2-Year)
   ├─ Cost: UGX 15,000,000
   ├─ Current Value: UGX 15,750,000
   ├─ ROI: 5.0%
   └─ NAV Allocation: 43.1%

2. Centenary Bank Fixed Deposit
   ├─ Cost: UGX 8,000,000
   ├─ Current Value: UGX 8,320,000
   ├─ ROI: 4.0%
   └─ NAV Allocation: 22.8%

3. Namugongo Commercial Plot
   ├─ Cost: UGX 7,500,000
   ├─ Current Value: UGX 8,100,000
   ├─ ROI: 8.0%
   └─ NAV Allocation: 22.2%

4. Mubende Poultry Farm
   ├─ Cost: UGX 4,000,000
   ├─ Current Value: UGX 4,120,000
   ├─ ROI: 3.0%
   └─ NAV Allocation: 11.3%

5. Uganda Treasury Bills (91-day)
   ├─ Cost: UGX 2,000,000
   ├─ Current Value: UGX 2,060,000
   ├─ ROI: 3.0%
   └─ NAV Allocation: 5.6%
```

**Diversification Limits (per Constitution):**
- Government securities: max 50% of NAV ✓ (43.1% + 5.6% = 48.7%)
- Real estate: max 40% of NAV ✓ (22.2%)
- Agribusiness: max 30% of NAV ✓ (11.3%)
- Private/startup equity: max 20% of NAV ✓ (0%)

**Proposal Under Review:**
- Number: AIS-INV-003
- Title: "Kyebando Residential Complex"
- Status: UNDER_DUE_DILIGENCE
- Capital Required: UGX 12,000,000
- Projected ROI: 18%
- Proposed By: Robert Ssemakula (Secretary)

**Relationships:**
```
investments (independent)
investment_proposals (independent, with proposer: memberId)
due_diligence_reports → investment_proposals (many-to-one)
investment_returns → investments (many-to-one)
```

#### 8. Compliance & Audit

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `audit_logs` | Immutable action trail | 100+ | userId, action, oldValues, newValues, hash |
| `conflict_declarations` | Disclosed conflicts | 1 | memberId, matter, status |
| `disciplinary_cases` | Disciplinary actions | Variable | memberId, issue, status |
| `compliance_rules` | Enforced rules | Variable | rule, isEnforced |

**Conflict Declarations:**
- Member: Robert Ssemakula (Secretary)
- Matter: "Investment Proposal — Mubende Poultry Farm"
- Relationship: "Brother-in-law is a director of Mubende Poultry Farm Ltd."
- Status: RESOLVED
- Resolution: "Member recused from vote; declaration noted in minutes."

**Relationships:**
```
audit_logs → users (many-to-one)
conflict_declarations → members (many-to-one)
disciplinary_cases → members (many-to-one)
compliance_rules (independent)
```

#### 9. Documents

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `documents` | Document repository | 5 | name, type, fileUrl, status, version |

**Available Documents:**
1. **Apex Investment Syndicate Constitution v1.0**
   - Type: CONSTITUTION
   - Category: Governance
   - Status: ACTIVE (v1)
   - Tags: constitution, founding

2. **Investment Policy Statement 2026**
   - Type: POLICY
   - Category: Governance
   - Status: ACTIVE (v1)
   - Tags: policy, investment

3. **April 2026 Meeting Minutes**
   - Type: MINUTES
   - Category: Meetings
   - Status: ACTIVE (v1)
   - Tags: minutes, april-2026

4. **Q1 2026 Financial Statements**
   - Type: FINANCIAL_STATEMENT
   - Category: Finance
   - Status: ACTIVE (v2)
   - Tags: financial, Q1-2026

5. **Namugongo Plot Title Deed**
   - Type: LEGAL
   - Category: Investments
   - Status: ACTIVE (v1)
   - Tags: property, title

**Relationships:**
```
documents (independent)
```

#### 10. Dividends

| Table | Purpose | Records | Key Fields |
|-------|---------|---------|-----------|
| `dividends` | Dividend declarations | 1 | financialYear, totalNetProfit, distributedAmount |
| `dividend_payments` | Individual payments | 10 | dividendId, memberId, amount, status |

**Latest Dividend (2025 Financial Year):**
- Total Net Profit: UGX 3,200,000
- Reinvested (30%): UGX 960,000
- Distributed (70%): UGX 2,240,000
- Per-Unit Amount: UGX 6,136.99
- Status: DISTRIBUTED (Paid May 15, 2026)

**Relationships:**
```
dividends (independent, by financial year)
dividend_payments → dividends (many-to-one)
dividend_payments → members (many-to-one)
```

---

## Test Data Structure

### Member Data

```json
{
  "members": [
    {
      "memberNumber": "AIS-0001",
      "fullName": "David Kamya",
      "email": "dkamya@apex.ug",
      "phone": "+256700000001",
      "whatsapp": "+256700000001",
      "nin": "CM9XXXXXXXXXXX001",
      "role": "CHAIRPERSON",
      "memberCategory": "FOUNDING",
      "status": "ACTIVE",
      "joinDate": "2026-01-15",
      "goodStanding": true,
      "votingRightsActive": true,
      "canHoldOffice": true,
      "units": 52,
      "occupation": "Professional",
      "district": "Kampala",
      "nationality": "Ugandan"
    }
  ]
}
```

### Member Summary

| # | Member | Email | Role | Status | Units | Good Standing | Can Vote | Can Office |
|---|--------|-------|------|--------|-------|----------------|----------|-----------|
| 1 | David Kamya | dkamya@apex.ug | CHAIRPERSON | ACTIVE | 52 | ✓ | ✓ | ✓ |
| 2 | Sarah Nakato | snakato@apex.ug | TREASURER | ACTIVE | 45 | ✓ | ✓ | ✓ |
| 3 | Robert Ssemakula | rssemakula@apex.ug | SECRETARY | ACTIVE | 48 | ✓ | ✓ | ✓ |
| 4 | Grace Achieng | gachieng@apex.ug | ACTIVE_MEMBER | ACTIVE | 38 | ✓ | ✓ | ✗ |
| 5 | Michael Okello | mokello@apex.ug | INVESTMENT_OFFICER | ACTIVE | 35 | ✓ | ✓ | ✓ |
| 6 | Patience Kyomugisha | pkyomugisha@apex.ug | COMPLIANCE_OFFICER | ACTIVE | 30 | ✓ | ✓ | ✓ |
| 7 | James Lutaaya | jlutaaya@apex.ug | ACTIVE_MEMBER | ACTIVE | 28 | ✓ | ✓ | ✗ |
| 8 | Florence Atim | fatim@apex.ug | ACTIVE_MEMBER | ACTIVE | 22 | ✓ | ✓ | ✗ |
| 9 | Hassan Kirya | hkirya@apex.ug | ACTIVE_MEMBER | ACTIVE | 18 | ✓ | ✓ | ✗ |
| 10 | Betty Namukasa | bnamukasa@apex.ug | ACTIVE_MEMBER | ACTIVE | 15 | ✗ | ✓ | ✗ |
| 11 | Samuel Rwabwogo | srwabwogo@apex.ug | ACTIVE_MEMBER | ACTIVE | 12 | ✓ | ✓ | ✗ |
| 12 | Martha Auma | mauma@apex.ug | ACTIVE_MEMBER | ACTIVE | 9 | ✓ | ✓ | ✗ |
| 13 | Peter Ssali | pssali@apex.ug | ACTIVE_MEMBER | ACTIVE | 7 | ✗ | ✓ | ✗ |
| 14 | Diana Nakanwagi | dnakanwagi@apex.ug | PROBATIONARY_MEMBER | PROBATIONARY | 5 | ✗ | ✗ | ✗ |
| 15 | Joseph Muwanga | jmuwanga@apex.ug | PROBATIONARY_MEMBER | PROBATIONARY | 1 | ✗ | ✗ | ✗ |
| 16 | Rose Atuhaire | ratuhaire@apex.ug | AUDITOR | ACTIVE | 20 | ✓ | ✓ | ✓ |
| 17 | Victor Kabugo | vkabugo@apex.ug | VICE_CHAIRPERSON | ACTIVE | 25 | ✓ | ✓ | ✓ |

**Total Members:** 17
**Total Units Issued:** 365
**Active Members:** 15
**Probationary Members:** 2
**Good Standing:** 14/17 (82%)

---

## Demo Accounts

### User Roles Hierarchy

```
100 - SUPER_ADMIN              Full system access
 90 - CHAIRPERSON              Executive leadership
 85 - VICE_CHAIRPERSON         Deputy chair
 80 - SECRETARY                Records & communications
 80 - TREASURER                Financial management
 75 - INVESTMENT_OFFICER       Investment management
 75 - COMPLIANCE_OFFICER       Ethics & compliance
 70 - AUDITOR                  Financial audit
 60 - COMMITTEE_MEMBER         Limited write access
 40 - ACTIVE_MEMBER            Self-service + voting
 30 - PROBATIONARY_MEMBER      Limited self-service
 10 - VIEWER                   Public documents only
```

### Pre-Seeded Demo Accounts

**All accounts use password:** `demo1234`

#### Executive Team

| Email | Role | Member | Units | Test Scenario |
|-------|------|--------|-------|---------------|
| `dkamya@apex.ug` | Chairperson | David Kamya | 52 | Full access, meeting approvals |
| `snakato@apex.ug` | Treasurer | Sarah Nakato | 45 | Financial reports, contributions |
| `rssemakula@apex.ug` | Secretary | Robert Ssemakula | 48 | Meeting minutes, document mgmt |
| `vkabugo@apex.ug` | Vice Chairperson | Victor Kabugo | 25 | Delegation, committees |

#### Specialized Roles

| Email | Role | Member | Units | Test Scenario |
|-------|------|--------|-------|---------------|
| `mokello@apex.ug` | Investment Officer | Michael Okello | 35 | Investment proposals, DD reports |
| `pkyomugisha@apex.ug` | Compliance Officer | Patience Kyomugisha | 30 | Ethics, conflicts, compliance |
| `ratuhaire@apex.ug` | Auditor | Rose Atuhaire | 20 | Audit logs, financial statements |

#### Regular Members

| Email | Role | Member | Units | Status | Test Scenario |
|-------|------|--------|-------|--------|---------------|
| `gachieng@apex.ug` | Active Member | Grace Achieng | 38 | GOOD | Normal member operations |
| `jlutaaya@apex.ug` | Active Member | James Lutaaya | 28 | GOOD | Member voting |
| `bnamukasa@apex.ug` | Active Member | Betty Namukasa | 15 | POOR | Penalty management |
| `dnakanwagi@apex.ug` | Probationary Member | Diana Nakanwagi | 5 | POOR | Probation workflow |

---

## Sample Data by Module

### 1. Authentication Module

**Login Flow:**

```bash
# Step 1: Access login page
GET http://localhost:3000/auth/login

# Step 2: Submit credentials
POST /api/auth/login
Content-Type: application/json

{
  "email": "dkamya@apex.ug",
  "password": "demo1234"
}

# Response:
{
  "user": {
    "id": "uuid-here",
    "email": "dkamya@apex.ug",
    "fullName": "David Kamya",
    "roleId": "chairperson-role-id",
    "role": {
      "name": "CHAIRPERSON",
      "level": 90
    },
    "permissions": [...]
  },
  "session": {
    "token": "jwt-token-here",
    "expiresAt": "2026-06-06T12:00:00Z"
  }
}
```

**MFA Enrollment (Optional):**

```bash
# Enable 2FA
POST /api/auth/mfa/enable
Authorization: Bearer jwt-token

Response:
{
  "secret": "JBSWY3DPEBLW64TMMQ======",
  "qrCode": "data:image/png;base64,..."
}

# Verify 2FA
POST /api/auth/mfa/verify
{
  "token": "123456"  // 6-digit code from authenticator
}
```

### 2. Member Management Module

**Sample Member Record:**

```json
{
  "member": {
    "id": "member-uuid-001",
    "memberNumber": "AIS-0001",
    "fullName": "David Kamya",
    "email": "dkamya@apex.ug",
    "phone": "+256700000001",
    "whatsapp": "+256700000001",
    "nin": "CM9XXXXXXXXXXX001",
    "memberCategory": "FOUNDING",
    "status": "ACTIVE",
    "joinDate": "2026-01-15T00:00:00Z",
    "goodStanding": true,
    "votingRightsActive": true,
    "canHoldOffice": true,
    "occupation": "Professional",
    "district": "Kampala",
    "nationality": "Ugandan",
    "units": 52,
    "registrationFee": 200000,
    "registrationFeeStatus": "CONFIRMED",
    "totalContributions": 600000,
    "totalPenalties": 0,
    "outstandingAmount": 0,
    "kycStatus": "VERIFIED"
  }
}
```

**Member API Endpoints:**

```bash
# Get all members
GET /api/members

# Get member by ID
GET /api/members/member-uuid-001

# Register new member
POST /api/members
{
  "fullName": "New Member",
  "email": "newmember@apex.ug",
  "phone": "+256700000020",
  "occupation": "Entrepreneur",
  "district": "Kampala"
}

# Update member
PUT /api/members/member-uuid-001
{
  "goodStanding": true,
  "votingRightsActive": true
}
```

### 3. Finance Module

**Bank Accounts:**

```json
{
  "accounts": [
    {
      "id": "bank-1",
      "accountName": "Apex Syndicate — Main Operations",
      "accountNumber": "XXXX-XXXX-4521",
      "bankName": "Stanbic Bank Uganda",
      "branch": "Kampala Main",
      "currency": "UGX",
      "isPrimary": true,
      "balance": 14500000
    },
    {
      "id": "bank-2",
      "accountName": "Apex Syndicate — Investment Reserve",
      "accountNumber": "XXXX-XXXX-8823",
      "bankName": "Equity Bank Uganda",
      "branch": "Kampala Road",
      "currency": "UGX",
      "isPrimary": false,
      "balance": 7500000
    },
    {
      "id": "bank-3",
      "accountName": "Apex Syndicate — Emergency Fund",
      "accountNumber": "XXXX-XXXX-2104",
      "bankName": "Centenary Bank",
      "branch": "Nakasero",
      "currency": "UGX",
      "isPrimary": false,
      "balance": 500000
    }
  ],
  "totalBalance": 22500000
}
```

**Contributions Sample:**

```json
{
  "contribution": {
    "id": "contrib-uuid",
    "memberId": "member-uuid-001",
    "memberName": "David Kamya",
    "type": "MONTHLY",
    "amount": 100000,
    "currency": "UGX",
    "period": "2026-05",
    "dueDate": "2026-05-28",
    "paymentDate": "2026-05-05",
    "status": "CONFIRMED",
    "paymentMethod": "Bank Transfer",
    "reference": "2026-05-AIS-0001",
    "unitsAllocated": 1,
    "unitValueAtTime": 100000
  }
}
```

**NAV Records:**

```json
{
  "navRecord": {
    "id": "nav-uuid-q1",
    "quarter": "2026-Q1",
    "recordDate": "2026-03-31",
    "totalBankBalance": 22000000,
    "sovereignBondValue": 15000000,
    "propertyValue": 0,
    "otherAssetValue": 0,
    "totalLiabilities": 0,
    "totalNav": 36500000,
    "totalUnitsIssued": 365,
    "unitValue": 100000,
    "calculatedBy": "Treasurer"
  }
}
```

**Financial API Endpoints:**

```bash
# Get latest NAV
GET /api/finance/nav

# Get contributions
GET /api/finance/contributions?memberId=uuid&period=2026-05

# Record new contribution
POST /api/finance/contributions
{
  "memberId": "member-uuid-001",
  "type": "MONTHLY",
  "amount": 100000,
  "paymentDate": "2026-05-05",
  "paymentMethod": "Bank Transfer",
  "reference": "TRANS-0001"
}

# Get penalties
GET /api/finance/penalties?memberId=uuid&status=OUTSTANDING
```

### 4. Elections Module

**Election Details:**

```json
{
  "election": {
    "id": "election-uuid-001",
    "title": "2026 Executive Committee Election",
    "type": "EXECUTIVE_ELECTION",
    "description": "Annual elections for Chairperson, Vice Chairperson, Secretary, and Treasurer.",
    "status": "VOTING_OPEN",
    "votingStart": "2026-05-25T08:00:00Z",
    "votingEnd": "2026-05-28T17:00:00Z",
    "votingMethod": "SECRET_BALLOT",
    "quorumRequired": 60,
    "totalVotesCast": 14,
    "quorumMet": true,
    "isAnonymous": true,
    "allowProxy": false,
    "electoralOfficer": "Rose Atuhaire",
    "positions": [
      {
        "id": "pos-1",
        "title": "Chairperson",
        "maxWinners": 1,
        "candidates": [
          {
            "id": "cand-1",
            "memberName": "David Kamya",
            "manifestoUrl": "/manifestos/kamya.pdf",
            "votesReceived": 12
          }
        ]
      },
      // ... other positions
    ]
  }
}
```

**Election API Endpoints:**

```bash
# Get all elections
GET /api/elections

# Get election details
GET /api/elections/election-uuid-001

# Cast vote (encrypted)
POST /api/elections/election-uuid-001/vote
{
  "positionId": "pos-1",
  "candidateId": "cand-1"
}

# Get election results (after voting closes)
GET /api/elections/election-uuid-001/results
```

### 5. Investments Module

**Investment Portfolio:**

```json
{
  "investments": [
    {
      "id": "inv-1",
      "name": "Uganda Treasury Bonds (2-Year)",
      "category": "TREASURY_BOND",
      "acquisitionDate": "2026-01-15",
      "acquisitionCost": 15000000,
      "currentValue": 15750000,
      "lastValuationDate": "2026-05-01",
      "status": "ACTIVE",
      "navAllocation": 43.1,
      "actualROI": 5.0,
      "maturityDate": "2028-01-15",
      "couponRate": 7.0
    },
    {
      "id": "inv-2",
      "name": "Centenary Bank Fixed Deposit",
      "category": "FIXED_DEPOSIT",
      "acquisitionDate": "2026-02-01",
      "acquisitionCost": 8000000,
      "currentValue": 8320000,
      "lastValuationDate": "2026-05-01",
      "status": "ACTIVE",
      "navAllocation": 22.8,
      "actualROI": 4.0,
      "tenor": "24 months",
      "interestRate": 8.5
    }
    // ... other investments
  ],
  "portfolio": {
    "totalCost": 36500000,
    "totalValue": 37350000,
    "totalROI": 2.3,
    "lastRebalanceDate": "2026-05-01"
  }
}
```

**Investment Proposal:**

```json
{
  "proposal": {
    "id": "prop-uuid-003",
    "proposalNumber": "AIS-INV-003",
    "title": "Kyebando Residential Complex",
    "category": "REAL_ESTATE_URBAN",
    "proposedBy": "Robert Ssemakula (Secretary)",
    "targetAsset": "50×100ft plot on Kyebando Road",
    "location": "Kyebando, Kampala",
    "description": "Acquisition of a commercial plot in Kyebando with planning permission for a 4-unit residential complex.",
    "capitalRequired": 12000000,
    "acquisitionCosts": 800000,
    "projectedROI": 18,
    "payoutFrequency": "Quarterly",
    "fundingSource": "Syndicate Pooled Funds",
    "primaryRisk": "Construction delays and cost overruns.",
    "mitigationStrategy": "Fixed-price contract with reputable contractor.",
    "status": "UNDER_DUE_DILIGENCE",
    "submissionDate": "2026-05-01",
    "screeningStatus": "PASSED_TECHNICAL"
  }
}
```

**Investment API Endpoints:**

```bash
# Get portfolio
GET /api/investments

# Get investment details
GET /api/investments/inv-1

# Get proposals
GET /api/investments/proposals

# Submit proposal
POST /api/investments/proposals
{
  "title": "New Investment Opportunity",
  "category": "REAL_ESTATE_URBAN",
  "capitalRequired": 5000000,
  "projectedROI": 15
}

# Get due diligence report
GET /api/investments/proposals/prop-uuid-003/due-diligence
```

### 6. Meetings Module

**Meeting Details:**

```json
{
  "meeting": {
    "id": "meeting-uuid-001",
    "title": "May 2026 Monthly General Meeting",
    "type": "MONTHLY_GENERAL",
    "status": "SCHEDULED",
    "scheduledDate": "2026-05-31T10:00:00Z",
    "endTime": "2026-05-31T12:30:00Z",
    "venue": "Kampala Serena Hotel, Conference Room A",
    "virtualLink": "https://meet.google.com/abc-defg-hij",
    "isHybrid": true,
    "expectedAttendees": 17,
    "quorumRequired": 11,
    "agendaItems": [
      {
        "order": 1,
        "title": "Opening and Welcome",
        "presenter": "Chairperson",
        "duration": 5
      },
      {
        "order": 2,
        "title": "Confirmation of Quorum and Apologies",
        "presenter": "Chairperson",
        "duration": 5
      },
      {
        "order": 4,
        "title": "Treasurer's Financial Report — April 2026",
        "presenter": "Treasurer",
        "duration": 15
      },
      // ... other agenda items
    ]
  }
}
```

**Meeting API Endpoints:**

```bash
# Get meetings
GET /api/meetings?type=MONTHLY_GENERAL&status=SCHEDULED

# Get meeting details
GET /api/meetings/meeting-uuid-001

# Create meeting
POST /api/meetings
{
  "title": "June 2026 Monthly General Meeting",
  "type": "MONTHLY_GENERAL",
  "scheduledDate": "2026-06-28T10:00:00Z",
  "venue": "TBD"
}

# Record attendance
POST /api/meetings/meeting-uuid-001/attendance
{
  "memberId": "member-uuid-001",
  "attended": true
}

# Submit minutes
POST /api/meetings/meeting-uuid-001/minutes
{
  "content": "Meeting minutes content here..."
}
```

### 7. Compliance Module

**Conflict Declaration:**

```json
{
  "conflict": {
    "id": "conf-uuid-001",
    "memberId": "member-uuid-003",
    "memberName": "Robert Ssemakula",
    "matter": "Investment Proposal — Mubende Poultry Farm",
    "description": "My brother-in-law owns a 25% stake in the target company.",
    "relationship": "Brother-in-law is a director of Mubende Poultry Farm Ltd.",
    "declarationDate": "2026-05-01",
    "status": "RESOLVED",
    "resolution": "Member recused from vote; declaration noted in minutes.",
    "resolvedDate": "2026-05-05"
  }
}
```

**Audit Log Entry:**

```json
{
  "auditLog": {
    "id": "audit-uuid-001",
    "timestamp": "2026-05-06T10:30:00Z",
    "userId": "user-uuid-001",
    "userName": "David Kamya",
    "action": "UPDATE_NAV",
    "resource": "nav_records",
    "resourceId": "nav-uuid-001",
    "oldValues": {
      "totalNav": 36000000,
      "unitValue": 98630
    },
    "newValues": {
      "totalNav": 36500000,
      "unitValue": 100000
    },
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0...",
    "logHash": "sha256-hash-of-entry",
    "status": "SUCCESS"
  }
}
```

**Compliance API Endpoints:**

```bash
# Get all conflicts
GET /api/compliance/conflicts

# Declare conflict
POST /api/compliance/conflicts
{
  "matter": "Investment Proposal — XYZ",
  "description": "I have a relationship with one of the directors",
  "relationship": "Family member"
}

# Get audit logs
GET /api/audit/logs?limit=100&offset=0

# Get audit logs for specific user
GET /api/audit/logs?userId=user-uuid-001
```

### 8. Documents Module

**Document Records:**

```json
{
  "documents": [
    {
      "id": "doc-1",
      "name": "Apex Investment Syndicate Constitution v1.0",
      "type": "CONSTITUTION",
      "category": "Governance",
      "fileUrl": "/documents/constitution.pdf",
      "uploadedBy": "Chairperson",
      "uploadedDate": "2026-01-10",
      "version": 1,
      "status": "ACTIVE",
      "tags": ["constitution", "founding"],
      "fileSize": 2400000,
      "isEncrypted": false
    },
    {
      "id": "doc-4",
      "name": "Q1 2026 Financial Statements",
      "type": "FINANCIAL_STATEMENT",
      "category": "Finance",
      "fileUrl": "/documents/q1-2026-fin.xlsx",
      "uploadedBy": "Treasurer",
      "uploadedDate": "2026-04-30",
      "version": 2,
      "status": "ACTIVE",
      "tags": ["financial", "Q1-2026"],
      "fileSize": 450000,
      "previousVersion": {
        "id": "doc-4-v1",
        "version": 1,
        "uploadedDate": "2026-04-28"
      }
    }
  ]
}
```

**Document API Endpoints:**

```bash
# Get all documents
GET /api/documents?category=Finance&type=FINANCIAL_STATEMENT

# Upload document
POST /api/documents
Content-Type: multipart/form-data

{
  "name": "June 2026 Meeting Minutes",
  "type": "MINUTES",
  "category": "Meetings",
  "file": <binary-file>,
  "tags": ["minutes", "june-2026"]
}

# Get document versions
GET /api/documents/doc-4/versions

# Download document
GET /api/documents/doc-4/download
```

---

## API Endpoint Examples

### 1. Dashboard Data

```bash
# Get executive dashboard
GET /api/dashboard
Authorization: Bearer jwt-token

Response:
{
  "nav": {
    "current": 36500000,
    "previous": 36000000,
    "change": 1.4,
    "unitValue": 100000
  },
  "members": {
    "total": 17,
    "active": 15,
    "probationary": 2,
    "goodStanding": 14
  },
  "finance": {
    "totalContributions": 1450000,
    "pendingContributions": 0,
    "outstandingPenalties": 40000,
    "bankBalance": 22500000
  },
  "elections": {
    "active": 1,
    "votesCast": 14,
    "quorumMet": true
  },
  "investments": {
    "portfolioValue": 37350000,
    "roi": 2.3,
    "diversification": "Compliant"
  },
  "upcoming": {
    "meetings": 1,
    "deadlines": 3,
    "proposals": 1
  }
}
```

### 2. Financial Reports

```bash
# Get financial summary
GET /api/reports/financial?period=2026-Q1

Response:
{
  "period": "2026-Q1",
  "summary": {
    "totalIncome": 1450000,
    "totalExpenses": 50000,
    "netProfit": 1400000,
    "nav": 36500000
  },
  "breakdown": {
    "contributions": 1200000,
    "fees": 250000,
    "investmentReturns": 450000,
    "dividends": 0,
    "penalties": 0,
    "expenses": {
      "audit": 30000,
      "administration": 20000
    }
  },
  "cashFlow": {
    "openingBalance": 21000000,
    "totalInflows": 1450000,
    "totalOutflows": 50000,
    "closingBalance": 22500000
  }
}
```

### 3. Member Export

```bash
# Export members to Excel
POST /api/reports/excel
Content-Type: application/json

{
  "dataType": "members",
  "filters": {
    "status": "ACTIVE",
    "goodStanding": true
  }
}

Response:
{
  "fileUrl": "/exports/members-2026-05-06.xlsx",
  "fileName": "members-2026-05-06.xlsx",
  "generatedAt": "2026-05-06T14:30:00Z"
}
```

### 4. PDF Report Generation

```bash
# Generate NAV report PDF
POST /api/reports/pdf
Content-Type: application/json

{
  "reportType": "NAV_STATEMENT",
  "period": "2026-Q1",
  "includeCharts": true
}

Response:
{
  "fileUrl": "/reports/nav-statement-q1-2026.pdf",
  "fileName": "nav-statement-q1-2026.pdf",
  "generatedAt": "2026-05-06T14:30:00Z",
  "pageCount": 8,
  "fileSize": 1200000
}
```

---

## Data Relationships

### Member Lifecycle Flow

```
Registration
    ├─ Create Member record
    ├─ Create User account (with role)
    ├─ Record Registration Fee (UGX 200,000)
    └─ Probationary Status (3 months)
         │
         └─ Monitor Contributions
              ├─ Monthly: UGX 100,000
              ├─ Penalties: 10% if late
              └─ Track Good Standing
                   │
                   └─ Upon 3-Month Completion
                        ├─ Activate Full Membership
                        ├─ Grant Voting Rights
                        └─ Unlock Committee Eligibility
```

### Financial Flow

```
Member Contribution (UGX 100,000)
    │
    ├─ Payment Method
    │  ├─ Bank Transfer (50% of members)
    │  └─ Mobile Money (50% of members)
    │
    ├─ Recording
    │  ├─ Log in contributions table
    │  ├─ Allocate units at current unit value
    │  └─ Update member good standing
    │
    └─ Processing
       ├─ Deposit to bank account
       ├─ Increase NAV
       ├─ Recalculate unit value (quarterly)
       └─ Track for dividend distribution
```

### Investment Pipeline

```
Investment Proposal
    │
    ├─ Technical Screening
    │  ├─ Category classification
    │  ├─ Regulatory compliance check
    │  └─ Constitutional cap verification
    │
    ├─ Due Diligence
    │  ├─ Financial analysis
    │  ├─ Legal review
    │  ├─ Risk assessment
    │  └─ Valuation report
    │
    ├─ Member Vote
    │  ├─ Agenda item at meeting
    │  ├─ Secret ballot (encrypted)
    │  ├─ Quorum check (60%)
    │  └─ Majority approval required
    │
    └─ Acquisition & Tracking
       ├─ Record in investments table
       ├─ Allocate NAV percentage
       ├─ Track performance/ROI
       └─ Quarterly revaluation
```

### Election Workflow

```
Election Period
    │
    ├─ Setup Phase
    │  ├─ Create election record
    │  ├─ Define positions & max winners
    │  └─ Register eligible candidates
    │
    ├─ Nomination Period
    │  ├─ Members nominate candidates
    │  ├─ Upload manifestos
    │  └─ Electoral Officer verification
    │
    ├─ Voting Phase
    │  ├─ Voting window opens (e.g., May 25-28)
    │  ├─ Members cast encrypted ballots
    │  ├─ Anti-double-vote enforced
    │  └─ Real-time vote count (encrypted)
    │
    └─ Results Phase
       ├─ Decrypt ballots (by Electoral Officer)
       ├─ Calculate winners (majority per position)
       ├─ Announce results at meeting
       └─ Update role assignments
```

---

## Testing Scenarios

### Scenario 1: Complete Member Journey (New Member Onboarding)

**Timeline:** 1 hour (real: 3 months for probation)

```bash
# Step 1: Register new member
POST /api/members
{
  "fullName": "Test Member",
  "email": "testmember@apex.ug",
  "phone": "+256700000099",
  "occupation": "Business Consultant",
  "district": "Kampala"
}

# Response: Member created with ID = test-member-uuid

# Step 2: Record registration fee
POST /api/finance/contributions
{
  "memberId": "test-member-uuid",
  "type": "REGISTRATION_FEE",
  "amount": 200000,
  "paymentDate": "2026-05-06",
  "paymentMethod": "Bank Transfer"
}

# Step 3: Allocate initial units
{
  "unitValue": 100000,
  "unitsAllocated": 2,
  "totalAmount": 200000
}

# Step 4: Create user account
POST /api/auth/register
{
  "email": "testmember@apex.ug",
  "password": "SecurePassword123!",
  "memberId": "test-member-uuid"
}

# Step 5: Approve probation (after 3 months in production)
PUT /api/members/test-member-uuid
{
  "status": "ACTIVE",
  "votingRightsActive": true,
  "canHoldOffice": false  // Can hold office after 1 more year
}
```

### Scenario 2: Monthly Contribution Collection

**Frequency:** Monthly (every member, every month)

```bash
# Current Period: May 2026

# Step 1: Identify non-payers
GET /api/finance/contributions?period=2026-05&status=PENDING

# Response: Betty (AIS-0010) has not paid

# Step 2: Record payment
POST /api/finance/contributions
{
  "memberId": "member-uuid-010",
  "type": "MONTHLY",
  "amount": 100000,
  "period": "2026-05",
  "paymentDate": "2026-05-06",
  "dueDate": "2026-05-28",
  "paymentMethod": "Bank Transfer",
  "reference": "TRANS-MAY-010"
}

# Step 3: Record late fee if applicable
POST /api/finance/penalties
{
  "memberId": "member-uuid-010",
  "type": "LATE_PAYMENT",
  "amount": 10000,
  "reason": "Late payment May 2026",
  "period": "2026-05"
}

# Step 4: Update good standing
PUT /api/members/member-uuid-010
{
  "goodStanding": false
}

# Step 5: Send notification
POST /api/notifications
{
  "memberId": "member-uuid-010",
  "type": "PAYMENT_REMINDER",
  "subject": "May 2026 Contribution Overdue",
  "message": "Your contribution of UGX 100,000 was due on May 28, 2026."
}
```

### Scenario 3: Quarterly NAV Recalculation

**Frequency:** End of each quarter (Q1: March 31, Q2: June 30, etc.)

```bash
# Q1 2026 (March 31)

# Step 1: Collect financial data
GET /api/finance/transactions?startDate=2026-01-01&endDate=2026-03-31

# Step 2: Calculate components
{
  "totalBankBalance": 22000000,
  "sovereignBondValue": 15000000,  // Treasury bonds valued
  "propertyValue": 0,
  "otherAssetValue": 0,
  "totalLiabilities": 0
}

# Step 3: Record NAV
POST /api/finance/nav
{
  "quarter": "2026-Q1",
  "recordDate": "2026-03-31",
  "totalBankBalance": 22000000,
  "sovereignBondValue": 15000000,
  "totalNav": 36500000,
  "totalUnitsIssued": 365,
  "unitValue": 100000  // 36,500,000 ÷ 365
}

# Step 4: Notify members
POST /api/notifications
{
  "type": "NAV_ANNOUNCEMENT",
  "subject": "Q1 2026 NAV Published",
  "message": "New unit value: UGX 100,000"
}

# Step 5: Generate NAV report
POST /api/reports/pdf
{
  "reportType": "NAV_STATEMENT",
  "quarter": "2026-Q1"
}
```

### Scenario 4: Investment Proposal Submission & Voting

**Timeline:** 2-3 weeks from proposal to vote

```bash
# Day 1: Proposal Submission
POST /api/investments/proposals
{
  "title": "Kampala Office Complex Investment",
  "category": "REAL_ESTATE_COMMERCIAL",
  "proposedBy": "Michael Okello",
  "capitalRequired": 20000000,
  "projectedROI": 22,
  "description": "Purchase and development of 4-storey commercial office building"
}

# Response: Proposal created with ID = prop-uuid-new, Status = PENDING_SCREENING

# Days 2-3: Technical Screening
PUT /api/investments/proposals/prop-uuid-new
{
  "status": "PASSED_TECHNICAL",
  "screeningNotes": "Complies with constitutional caps"
}

# Days 4-14: Due Diligence
POST /api/investments/proposals/prop-uuid-new/due-diligence
{
  "financialAnalysis": "...detailed analysis...",
  "legalReview": "...legal clearance...",
  "riskAssessment": "...risk mitigation...",
  "valuationReport": "...independent valuation...",
  "ddRating": "APPROVED"
}

# Days 15-18: Scheduled for voting at meeting
# (Added to May 31 Monthly Meeting agenda)

# Day 19: Member voting on proposal
# Chairperson opens ballot on meeting agenda

POST /api/elections/meeting-vote
{
  "proposalId": "prop-uuid-new",
  "ballotType": "SECRET_BALLOT",
  "votingStart": "2026-05-31T11:00:00Z",
  "votingEnd": "2026-05-31T11:30:00Z"
}

# Members cast encrypted votes
POST /api/elections/meeting-vote/cast
{
  "proposalId": "prop-uuid-new",
  "vote": "YES"  // Encrypted in transit
}

# Day 19 (11:35 AM): Results announced
# Assuming 15 YES, 2 NO (quorum met, majority approved)

PUT /api/investments/proposals/prop-uuid-new
{
  "status": "APPROVED_BY_MEMBERS",
  "votingResult": {
    "yes": 15,
    "no": 2,
    "abstain": 0,
    "total": 17,
    "approved": true
  }
}

# Following week: Acquisition
PUT /api/investments/proposals/prop-uuid-new
{
  "status": "COMPLETED",
  "completionDate": "2026-06-05"
}

# Record investment
POST /api/investments
{
  "name": "Kampala Office Complex",
  "category": "REAL_ESTATE_COMMERCIAL",
  "acquisitionDate": "2026-06-05",
  "acquisitionCost": 20000000,
  "currentValue": 20000000,
  "status": "ACTIVE"
}
```

### Scenario 5: Dividend Declaration & Distribution

**Frequency:** Annually (after financial year end)

```bash
# End of 2025 Financial Year

# Step 1: Finalize financial statements
GET /api/reports/financial?year=2025

# Step 2: Declare dividend
POST /api/finance/dividends
{
  "financialYear": 2025,
  "totalNetProfit": 3200000,
  "reinvestPercentage": 30,
  "distributePercentage": 70,
  "declaredDate": "2026-04-30"
}

# Calculated values:
{
  "reinvestAmount": 960000,      // 30% of 3,200,000
  "distributedAmount": 2240000,  // 70% of 3,200,000
  "totalUnits": 365,
  "perUnitAmount": 6136.99       // 2,240,000 ÷ 365
}

# Step 3: Calculate individual payments
# For each member with units:
# Payment = Units × Per-Unit Amount

# Examples:
// David Kamya: 52 units × 6,137 = 318,924
// Sarah Nakato: 45 units × 6,137 = 276,165
// Betty Namukasa: 15 units × 6,137 = 92,055

# Step 4: Process payments
POST /api/finance/dividend-payments
{
  "dividendId": "dividend-uuid-2025",
  "memberId": "member-uuid-001",
  "units": 52,
  "amount": 318924,
  "paymentDate": "2026-05-15",
  "paymentMethod": "Bank Transfer"
}

# Step 5: Generate dividend slips
POST /api/reports/pdf
{
  "reportType": "DIVIDEND_SLIP",
  "dividendId": "dividend-uuid-2025"
}

# Step 6: Send to members
POST /api/notifications
{
  "type": "DIVIDEND_PAYMENT",
  "memberId": "member-uuid-001",
  "subject": "Your 2025 Dividend Payment",
  "amount": 318924
}
```

### Scenario 6: Audit Trail & Compliance Check

**Frequency:** Continuous (real-time logging)

```bash
# Every action creates an audit log

# Example: Updating NAV (Treasurer action)
PUT /api/finance/nav/nav-uuid-001
{
  "unitValue": 105000  // Updated from 100000
}

# Automatically logged:
POST /api/audit/logs (internal)
{
  "timestamp": "2026-05-06T14:30:00Z",
  "userId": "user-uuid-treasurer",
  "userName": "Sarah Nakato",
  "action": "UPDATE_NAV",
  "resource": "nav_records",
  "resourceId": "nav-uuid-001",
  "oldValues": {
    "unitValue": 100000
  },
  "newValues": {
    "unitValue": 105000
  },
  "ipAddress": "192.168.1.100",
  "userAgent": "Mozilla/5.0...",
  "logHash": "sha256-hash-unique-to-entry",
  "status": "SUCCESS"
}

# Retrieve audit logs for compliance review
GET /api/audit/logs?limit=100&offset=0

# Tamper detection (verify hash integrity)
GET /api/audit/logs/verify-integrity
# Returns: All logs verified ✓
```

---

## Troubleshooting

### Common Issues & Solutions

#### Issue 1: Seed Data Not Loading

**Problem:** `npm run db:seed` returns errors

**Solutions:**

```bash
# Step 1: Verify Prisma client
npm run db:generate

# Step 2: Check database connection
npx prisma db execute --stdin < check-connection.sql

# Step 3: Reset and reseed
npx prisma migrate reset  # ⚠️ Deletes all data
npm run db:seed

# Step 4: Verify data
npx prisma studio  # Opens visual database browser
```

#### Issue 2: Authentication Failing

**Problem:** Login returns 401 Unauthorized

**Solutions:**

```bash
# Check 1: Verify user exists and is active
SELECT * FROM users WHERE email = 'dkamya@apex.ug';

# Check 2: Verify role exists
SELECT * FROM roles WHERE name = 'CHAIRPERSON';

# Check 3: Reset password to known value
# Update user password hash using bcryptjs in Node REPL:
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('demo1234', 12);
// Update database manually

# Check 4: Verify JWT_SECRET is set
echo $JWT_SECRET  # Should be 32+ characters
```

#### Issue 3: NAV Calculation Incorrect

**Problem:** Unit value doesn't match expected value

**Solution:**

```
Expected: UGX 100,000
Formula: Total NAV ÷ Total Units

Check Components:
├─ Total Bank Balance: UGX 22,000,000 ✓
├─ Sovereign Bond Value: UGX 15,000,000 ✓
├─ Property Value: UGX 0 ✓
├─ Other Assets: UGX 0 ✓
├─ Total Liabilities: UGX 0 ✓
├─ Total NAV: UGX 36,500,000 ✓
└─ Total Units: 365 ✓

Calculation: 36,500,000 ÷ 365 = UGX 100,000 ✓
```

#### Issue 4: Offline Sync Conflicts

**Problem:** Data out of sync between online and offline

**Solutions:**

```bash
# Step 1: Trigger manual sync
POST /api/sync/manual
{
  "force": true
}

# Step 2: Resolve conflicts
# Server timestamp wins (last-write-wins)
# Conflicts flagged in sync_logs table

# Step 3: Review offline queue
SELECT * FROM offline_queue WHERE status = 'PENDING';

# Step 4: Retry failed items
POST /api/sync/retry-queue
{
  "maxRetries": 5
}
```

#### Issue 5: Permission Denied Errors

**Problem:** User can't access certain endpoints

**Solutions:**

```bash
# Step 1: Check user role
SELECT u.email, r.name, r.level FROM users u
JOIN roles r ON u.roleId = r.id
WHERE u.email = 'member@apex.ug';

# Step 2: Check resource permissions
SELECT * FROM permissions WHERE roleId = 'role-uuid';

# Step 3: Verify role level meets requirements
# Endpoint requires level 75+ (INVESTMENT_OFFICER)
# User role: ACTIVE_MEMBER (level 40)
# Result: Access Denied ✗

# Solution: Assign higher role or split access
```

#### Issue 6: Email Notifications Not Sending

**Problem:** Users not receiving email alerts

**Solutions:**

```bash
# Check 1: Verify SMTP config
echo $SMTP_HOST
echo $SMTP_USER
# Verify credentials are correct

# Check 2: Test SMTP connection
npm run test:smtp

# Check 3: Check notification queue
SELECT * FROM notifications WHERE status = 'PENDING';

# Check 4: Retry failed notifications
POST /api/notifications/retry
{
  "maxAge": "1 hour"
}

# Check 5: Verify member email preference
SELECT * FROM members WHERE email = 'member@apex.ug';
// Ensure notifications are enabled
```

---

## Data Validation Rules

### Member Data

```javascript
Constraints:
├─ Email: Unique, valid email format
├─ Phone: E.164 format (+256...)
├─ NIN: Unique, not null
├─ MemberNumber: Unique, format AIS-NNNN
├─ Status: ACTIVE | PROBATIONARY
├─ JoinDate: Cannot be future date
├─ Units: Capped at 20% of total units (exposure limit)
└─ GoodStanding: Auto-updated based on contribution history
```

### Financial Data

```javascript
Constraints:
├─ Amount: Positive, non-zero
├─ Currency: UGX (primary), multi-currency support
├─ PaymentDate: Cannot exceed due date
├─ Contributions: Monthly UGX 100,000 ± variations
├─ Penalties: 10% of contribution amount
└─ NAV: Must reconcile with bank statements
```

### Investment Data

```javascript
Constraints:
├─ Category: Enum (TREASURY_BOND, REAL_ESTATE_URBAN, etc.)
├─ Capital: Positive, audited
├─ Diversification: Enforced per Constitutional caps
├─ Acquisition Cost: Cannot exceed available NAV
├─ ROI: Tracked quarterly
└─ Status: PROPOSED → SCREENING → DD → VOTED → ACQUIRED
```

---

## Next Steps for Testing

1. **Setup Development Environment**
   ```bash
   npm install
   npm run db:push
   npm run db:seed
   npm run dev
   ```

2. **Login with Demo Account**
   - Email: `dkamya@apex.ug`
   - Password: `demo1234`

3. **Explore Each Module**
   - Dashboard (overview of system health)
   - Member Management (view and manage members)
   - Finance (contributions, NAV, reports)
   - Elections (view voting, cast ballots)
   - Investments (portfolio, proposals)
   - Meetings (scheduled events, minutes)
   - Compliance (conflicts, audit logs)

4. **Test Key Workflows**
   - New member registration
   - Contribution recording
   - Investment proposal voting
   - Dividend distribution
   - Report generation

5. **Verify Data Integrity**
   - Check NAV calculations
   - Validate financial balances
   - Confirm audit logs
   - Verify permissions enforcement

---

## Support & Documentation

- **GitHub Issues:** Report bugs or request features
- **Supabase Docs:** https://supabase.com/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **Next.js Docs:** https://nextjs.org/docs
- **API Playground:** http://localhost:3000/api-docs (when configured)

---

**Document Version:** 1.0.0 | **Last Updated:** June 6, 2026 | **Status:** Production Ready

