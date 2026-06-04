# APEX Investments Platform - Complete Technical Guide

A comprehensive explanation of all technical aspects of the project for developers at any level.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Architecture](#project-architecture)
4. [Directory Structure](#directory-structure)
5. [Database Schema](#database-schema)
6. [Authentication System](#authentication-system)
7. [Frontend Data Flow](#frontend-data-flow)
8. [API Endpoints](#api-endpoints)
9. [React Hooks & State Management](#react-hooks--state-management)
10. [Component Patterns](#component-patterns)
11. [Development Workflow](#development-workflow)
12. [Common Tasks & How-To](#common-tasks--how-to)
13. [Best Practices](#best-practices)
14. [Troubleshooting](#troubleshooting)

---

## 1. Project Overview

### What is APEX Investments Platform?

APEX is a **web-based investment syndicate management system** designed for organizing and managing collective investments. It allows members to:
- Join investment groups
- Make contributions
- Vote on investment decisions
- Track portfolio performance
- Manage meetings and elections
- Maintain audit trails

### Key Features

| Feature | Purpose |
|---------|---------|
| **Member Management** | Register, track, and manage syndicate members |
| **Finance Tracking** | Record contributions, penalties, and financial history |
| **Investment Portfolio** | Track multiple investments with real-time valuation |
| **Elections** | Democratic voting on key decisions |
| **Meetings** | Schedule and document syndicate meetings |
| **Audit Trail** | Complete history of all system activities |
| **Compliance** | Manage conflicts of interest and disciplinary cases |

---

## 2. Technology Stack

### Frontend

**Framework: Next.js 16 (React 19)**
- Next.js handles server-side rendering, static generation, and API routes
- React powers the user interface with components and hooks
- TypeScript ensures type safety throughout the application

**Styling: Tailwind CSS**
- Utility-first CSS framework for rapid UI development
- Customizable design tokens for consistent theming
- Responsive design patterns built-in

**UI Components: Shadcn/ui**
- Pre-built, customizable React components
- Built on Radix UI primitives for accessibility
- Examples: Button, Dialog, Table, Select, Input

**Data Fetching: SWR (Stale-While-Revalidate)**
- Client-side data fetching library with caching
- Automatic revalidation when data becomes stale
- Hooks pattern for easy integration in React components

**Charting: Recharts**
- React component library for creating charts
- Used for portfolio visualization, NAV trends, contributions history

### Backend

**Database: Supabase (PostgreSQL)**
- Managed PostgreSQL database
- Real-time subscriptions
- Row-Level Security (RLS) for data protection
- Built-in authentication system

**Authentication: Supabase Auth**
- Email/password authentication
- Session management with JWT tokens
- Built-in MFA support (not yet enabled)

**Runtime: Node.js**
- Server-side code execution
- API route handlers in Next.js

---

## 3. Project Architecture

### High-Level System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                              │
├─────────────────────────────────────────────────────────────────┤
│                     React Application                            │
│  (Pages, Components, Hooks for data fetching)                   │
└─────────────────────┬───────────────────────────────────────────┘
                      │ HTTP/HTTPS
┌─────────────────────▼───────────────────────────────────────────┐
│                    NEXT.JS SERVER                                │
├─────────────────────────────────────────────────────────────────┤
│  API Routes (/api/*)        │     Server Components            │
│  - Authentication endpoints  │     - Page rendering            │
│  - Data CRUD operations      │     - Session management        │
└─────────────────────┬───────────────────────────────────────────┘
                      │ SQL Queries
┌─────────────────────▼───────────────────────────────────────────┐
│                  SUPABASE DATABASE                               │
├─────────────────────────────────────────────────────────────────┤
│  Tables: members, contributions, investments, meetings, etc.    │
│  Auth System: Handles user login/logout                         │
│  RLS Policies: Controls data access per user                    │
└─────────────────────────────────────────────────────────────────┘
```

### Architectural Layers

#### 1. **Presentation Layer** (Frontend)
- React components that users interact with
- Located in `/src/app` (pages) and `/src/components`
- Handles UI rendering and user interactions

#### 2. **API Layer** (Backend)
- Next.js API routes in `/src/app/api`
- Handles HTTP requests from frontend
- Validates input data
- Calls database layer
- Returns JSON responses

#### 3. **Data Access Layer** (Database)
- Supabase PostgreSQL database
- Tables store all application data
- Row-Level Security ensures data privacy
- Triggers handle automatic updates

#### 4. **Business Logic Layer** (Hooks & Utilities)
- Custom React hooks in `/src/hooks`
- Utility functions in `/src/utils`
- Calculations and formatting logic
- Data transformation

---

## 4. Directory Structure

```
apex-platform/
├── src/
│   ├── app/                          # Next.js app directory (pages & API routes)
│   │   ├── page.tsx                  # Home page
│   │   ├── layout.tsx                # Root layout (applies to all pages)
│   │   ├── auth/
│   │   │   └── login/
│   │   │       └── page.tsx          # Login page
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Main dashboard
│   │   ├── members/
│   │   │   └── page.tsx              # Members list
│   │   ├── api/                      # Backend API routes
│   │   │   ├── auth/
│   │   │   │   ├── login/
│   │   │   │   │   └── route.ts      # Supabase login endpoint
│   │   │   │   └── logout/
│   │   │   │       └── route.ts      # Logout endpoint
│   │   │   ├── members/
│   │   │   │   └── route.ts          # Members CRUD operations
│   │   │   └── dashboard/
│   │   │       └── route.ts          # Dashboard metrics
│   │   └── [other pages]/
│   │
│   ├── components/                   # Reusable React components
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx         # Main layout wrapper
│   │   │   ├── Navigation.tsx        # Top navbar
│   │   │   └── Sidebar.tsx           # Left sidebar
│   │   ├── ui/
│   │   │   └── [shadcn components]/  # Pre-built UI components
│   │   └── [custom components]/
│   │
│   ├── hooks/                        # Custom React hooks
│   │   ├── useAuth.ts                # Authentication state
│   │   ├── useMembers.ts             # Members data fetching
│   │   ├── useContributions.ts       # Contributions data
│   │   ├── useInvestments.ts         # Investments data
│   │   └── index.ts                  # Export all hooks
│   │
│   ├── lib/                          # Utility libraries & helpers
│   │   ├── auth/
│   │   │   ├── index.ts              # Permission system
│   │   │   └── supabase-auth.ts      # Supabase auth helpers
│   │   ├── supabase/
│   │   │   └── client.ts             # Supabase client setup
│   │   └── utils.ts                  # General utilities (cn() for CSS)
│   │
│   ├── store/                        # State management (Zustand)
│   │   └── index.ts                  # Global auth store
│   │
│   ├── utils/                        # Helper functions
│   │   ├── calculations.ts           # Math utilities (ROI, etc.)
│   │   ├── formatters.ts             # Data formatting (currency, dates)
│   │   └── validators.ts             # Input validation
│   │
│   └── types/                        # TypeScript type definitions
│       └── index.ts                  # All TypeScript interfaces/types
│
├── public/                           # Static assets (images, etc.)
├── package.json                      # Project dependencies
├── tsconfig.json                     # TypeScript configuration
├── tailwind.config.js                # Tailwind CSS configuration
├── next.config.js                    # Next.js configuration
└── .env.local                        # Environment variables (local)
```

---

## 5. Database Schema

### Overview

The Supabase database contains 15+ tables that store all application data. Here's how they connect:

### Core Tables

#### **users** (Built-in Supabase Table)
Managed by Supabase Auth - stores user accounts
```
┌─────────────────────┐
│      users          │
├─────────────────────┤
│ id (UUID)           │ Primary key
│ email               │ User's email
│ encrypted_password  │ Hashed password
│ created_at          │ Account creation date
│ last_sign_in_at     │ Last login time
└─────────────────────┘
```

#### **members** (Custom Table)
Stores syndicate member information
```
┌────────────────────────────────┐
│      members                   │
├────────────────────────────────┤
│ id (UUID)                      │ Primary key
│ user_id (UUID)                 │ Foreign key to users
│ member_number (String)         │ Unique ID (e.g., "AIS-0001")
│ full_name (String)             │ Member's full name
│ email (String)                 │ Email address
│ phone (String)                 │ Phone number
│ date_of_birth (Date)           │ Birth date
│ id_number (String)             │ National ID
│ role (Enum)                    │ Position (CHAIRPERSON, MEMBER, etc.)
│ status (Enum)                  │ ACTIVE, PROBATIONARY, SUSPENDED
│ good_standing (Boolean)        │ Paid all dues?
│ join_date (Date)               │ When joined syndicate
│ created_at (Timestamp)         │ Record creation
│ updated_at (Timestamp)         │ Last update
└────────────────────────────────┘
```

#### **contributions** (Financial Table)
Tracks member payments/contributions
```
┌────────────────────────────────┐
│   contributions                │
├────────────────────────────────┤
│ id (UUID)                      │ Primary key
│ member_id (UUID)               │ Foreign key to members
│ amount (Decimal)               │ Contribution amount
│ period (String)                │ Month (e.g., "2026-05")
│ payment_date (Date)            │ When paid
│ status (Enum)                  │ PAID, PENDING, OVERDUE
│ reference (String)             │ Transaction reference
│ created_at (Timestamp)         │ Record creation
└────────────────────────────────┘
```

#### **investments** (Portfolio Table)
Stores syndicate investment assets
```
┌────────────────────────────────┐
│   investments                  │
├────────────────────────────────┤
│ id (UUID)                      │ Primary key
│ name (String)                  │ Investment name
│ category (Enum)                │ Type: TREASURY_BOND, REAL_ESTATE, etc.
│ acquisition_cost (Decimal)     │ Purchase price
│ current_value (Decimal)        │ Current market value
│ acquisition_date (Date)        │ Purchase date
│ status (Enum)                  │ ACTIVE, MATURED, CLOSED
│ created_at (Timestamp)         │ Record creation
└────────────────────────────────┘
```

#### **meetings** (Events Table)
Stores syndicate meeting records
```
┌────────────────────────────────┐
│   meetings                     │
├────────────────────────────────┤
│ id (UUID)                      │ Primary key
│ title (String)                 │ Meeting title
│ type (Enum)                    │ MONTHLY_GENERAL, AGM, COMMITTEE
│ scheduled_date (Timestamp)     │ Meeting date/time
│ venue (String)                 │ Physical location
│ virtual_link (String)          │ Zoom/Google Meet link
│ is_hybrid (Boolean)            │ Both in-person & online?
│ status (Enum)                  │ SCHEDULED, COMPLETED, CANCELLED
│ attendance_count (Integer)     │ People who attended
│ created_at (Timestamp)         │ Record creation
└────────────────────────────────┘
```

#### **elections** (Voting Table)
Stores election/voting records
```
┌────────────────────────────────┐
│   elections                    │
├────────────────────────────────┤
│ id (UUID)                      │ Primary key
│ title (String)                 │ Election title
│ type (Enum)                    │ EXECUTIVE_ELECTION, INVESTMENT_APPROVAL
│ status (Enum)                  │ VOTING_OPEN, COMPLETED, RESULTS_DECLARED
│ voting_start (Timestamp)       │ Voting begins
│ voting_end (Timestamp)         │ Voting ends
│ total_votes_cast (Integer)     │ Votes received
│ created_at (Timestamp)         │ Record creation
└────────────────────────────────┘
```

### Table Relationships

```
users (from Supabase Auth)
   │
   └─→ members (one user = one member)
        │
        ├─→ contributions (one member can have many)
        │
        ├─→ votes (member can vote multiple times)
        │
        └─→ attendance (member attends multiple meetings)

elections (independent)
   │
   └─→ votes (one election = many votes)

meetings (independent)
   │
   └─→ attendance (one meeting = many attendees)

investments (independent)
   │
   └─→ NAV history (price tracking over time)

audit_logs (tracks all changes to above tables)
```

### Data Types Explained

- **UUID**: Unique identifier (128-bit, looks like: `550e8400-e29b-41d4-a716-446655440000`)
- **String**: Text (any length)
- **Decimal**: Money amounts (precise decimal numbers)
- **Boolean**: True/False
- **Date**: Calendar date (2026-05-28)
- **Timestamp**: Date + Time (2026-05-28T14:30:00Z)
- **Enum**: Fixed set of values (e.g., status can only be: ACTIVE, INACTIVE, etc.)

---

## 6. Authentication System

### How Login Works (Step-by-Step)

#### Step 1: User Enters Credentials
```
Browser → Login Page
   User types: email & password
```

#### Step 2: Frontend Sends to Backend
```
React Component calls:
fetch('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password })
})
```

#### Step 3: Backend Validates with Supabase
```
API Route (/api/auth/login):
1. Receives email & password
2. Calls: supabase.auth.signInWithPassword()
3. Supabase checks if email exists
4. Supabase verifies password (hashed comparison)
5. Returns JWT token if successful
```

#### Step 4: JWT Token Sent to Frontend
```
Backend returns:
{
  user: {
    id: "550e8400-e29b-41d4-a716-446655440000",
    email: "user@example.com",
    fullName: "John Doe",
    role: "MEMBER"
  },
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Step 5: Frontend Stores Session
```
Zustand Store (Global State):
- Save token to memory
- Save user info to memory
- Set isAuthenticated = true
```

#### Step 6: User Can Access Protected Pages
```
Next.js checks useAuth hook:
- if (!user) → redirect to /auth/login
- else → show protected page
```

### Session Management

**How the System Remembers You**

1. **JWT Token**: When logged in, you receive a token
2. **localStorage**: Browser stores the token
3. **Zustand Store**: React app keeps user info in memory
4. **Supabase Session**: Supabase also tracks your session

**When Token Expires**:
- Old token becomes invalid
- Supabase returns "Unauthorized" error
- System redirects you to login page
- You enter credentials again

### User Permissions System

Each user has a **role** which grants specific **permissions**.

```typescript
// roles and their permissions:
SUPER_ADMIN = All permissions (*)
CHAIRPERSON = Can approve, create, manage members
TREASURER = Can manage finance
MEMBER = Can view reports, vote on elections
AUDITOR = Can view all audit logs
```

When user tries to do something:
```typescript
const canApprove = hasPermission(user, 'investments:approve');
if (!canApprove) {
  alert('You do not have permission');
}
```

---

## 7. Frontend Data Flow

### How Data Moves Through the App

#### Scenario: User Views Members List

```
Step 1: User Navigates to /members
   ↓
Step 2: React Page Component Renders
   ↓
Step 3: Hook Triggers: useMembers()
   ↓
Step 4: SWR Library Starts Fetching
   fetch('/api/members')
   ↓
Step 5: Backend API Route Receives Request
   - Checks if user is authenticated
   - Checks if user has 'members:read' permission
   - Queries database:
     SELECT * FROM members WHERE status = 'ACTIVE'
   ↓
Step 6: Backend Returns JSON
   {
     data: [
       { id: "123", full_name: "John", email: "john@..." },
       { id: "456", full_name: "Jane", email: "jane@..." }
     ],
     error: null
   }
   ↓
Step 7: SWR Caches the Data
   - Stores in memory
   - Sets revalidation timer (5 minutes)
   ↓
Step 8: React Component Re-renders with Data
   {members.map(member => (
     <MemberCard key={member.id} member={member} />
   ))}
   ↓
Step 9: User Sees Members List on Screen
```

### Three Types of Data Fetching

#### 1. **Server-Side Rendering (SSR)**
```typescript
// In page.tsx
async function Page() {
  const members = await db.members.findAll(); // Runs on server
  return <MembersList members={members} />;
}
```
- Happens on server before page loads
- Data is included in initial HTML
- Fast page loads, good for SEO

#### 2. **Client-Side Rendering (CSR)**
```typescript
// In component.tsx
export function MembersList() {
  const { data: members } = useMembers(); // Runs in browser
  return <div>{members.map(...)}</div>;
}
```
- Happens after page loads
- Hook makes HTTP request
- More flexible, better for real-time updates

#### 3. **Incremental Static Regeneration (ISR)**
```typescript
// In page.tsx
export const revalidate = 3600; // Regenerate every hour
async function Page() {
  const members = await db.members.findAll();
  return <MembersList members={members} />;
}
```
- Pre-generates pages at build time
- Revalidates periodically
- Best for large datasets

---

## 8. API Endpoints

### What are API Endpoints?

An **API endpoint** is a URL where your frontend can send requests to get/send data.

### Format

```
METHOD /api/[resource]/[action]
Example: GET /api/members/list
```

### Main Endpoints

#### **Authentication**

| Endpoint | Method | Purpose | Input |
|----------|--------|---------|-------|
| `/api/auth/login` | POST | Log user in | `{ email, password }` |
| `/api/auth/logout` | POST | Log user out | None |
| `/api/auth/me` | GET | Get current user | None |

#### **Members**

| Endpoint | Method | Purpose | Input |
|----------|--------|---------|-------|
| `/api/members` | GET | List all members | Query: `?status=ACTIVE&page=1` |
| `/api/members` | POST | Create member | `{ fullName, email, phone }` |
| `/api/members/[id]` | GET | Get one member | None |
| `/api/members/[id]` | PUT | Update member | `{ fullName, email }` |
| `/api/members/[id]` | DELETE | Delete member | None |

#### **Contributions**

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/contributions` | GET | List contributions |
| `/api/contributions` | POST | Record new contribution |
| `/api/contributions/[id]` | PUT | Update contribution |

#### **Investments**

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/investments` | GET | List investments |
| `/api/investments` | POST | Create investment |
| `/api/investments/[id]` | PUT | Update investment |

### Example API Request & Response

**Request from Frontend**:
```javascript
const response = await fetch('/api/members?status=ACTIVE', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});

const data = await response.json();
```

**Response from Backend**:
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "full_name": "John Doe",
      "email": "john@apex.ug",
      "status": "ACTIVE",
      "join_date": "2026-01-15"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "full_name": "Jane Smith",
      "email": "jane@apex.ug",
      "status": "ACTIVE",
      "join_date": "2026-02-20"
    }
  ],
  "count": 2,
  "error": null
}
```

### Error Responses

When something goes wrong:

```json
{
  "data": null,
  "error": "Unauthorized: User does not have permission to view members",
  "code": "PERMISSION_DENIED"
}
```

Common error codes:
- `UNAUTHORIZED` - Not logged in
- `FORBIDDEN` - Logged in but no permission
- `NOT_FOUND` - Resource doesn't exist
- `VALIDATION_ERROR` - Invalid input data

---

## 9. React Hooks & State Management

### What are React Hooks?

**Hooks** are functions that let you use React features in functional components. They let you manage:
- State (data that changes)
- Side effects (API calls, timers)
- Context (global data)

### Built-in React Hooks

#### `useState` - Store Data

```typescript
const [count, setCount] = useState(0);

// count = current value (0)
// setCount = function to update it
// useState(0) = initial value is 0

return (
  <button onClick={() => setCount(count + 1)}>
    Count: {count}
  </button>
);
```

#### `useEffect` - Run Code After Render

```typescript
useEffect(() => {
  console.log('Component mounted or dependencies changed');
  
  // Cleanup function (optional)
  return () => {
    console.log('Component will unmount or re-render');
  };
}, [dependency1, dependency2]); // Dependencies array
```

**Dependencies array**:
- `[]` = Run once on mount
- `[user]` = Run when user changes
- Omit = Run after every render (be careful!)

#### `useMemo` - Optimize Performance

```typescript
const expensiveValue = useMemo(() => {
  // This calculation only runs when dependencies change
  return calculateSomethingExpensive(data);
}, [data]);
```

Uses: Avoid recalculating the same value over and over

#### `useCallback` - Optimize Function References

```typescript
const handleClick = useCallback(() => {
  console.log('Clicked');
}, [dependency]);
```

Uses: Prevent unnecessary re-renders of child components

### Custom Hooks (In This Project)

#### `useAuth` - Authentication State

```typescript
export function useAuth() {
  const { user, token, isLoading, isAuthenticated } = useAuthStore();
  
  return {
    user,           // Current logged-in user object
    token,          // JWT token
    isLoading,      // Are we checking auth?
    isAuthenticated,// Is user logged in?
    signOut,        // Function to logout
    can,            // Function to check permissions
    requireAuth     // Function to force login
  };
}

// Usage in component:
const { user, isAuthenticated } = useAuth();
if (!isAuthenticated) return <Redirect to="/login" />;
```

#### `useMembers` - Fetch Members Data

```typescript
export function useMembers() {
  const { data: members, isLoading, error } = useSWR(
    '/api/members',
    fetcher
  );
  
  return { data: members, isLoading, error };
}

// Usage:
const { data: members } = useMembers();
members.map(m => <MemberCard key={m.id} member={m} />)
```

#### `useContributions` - Fetch Contributions

```typescript
export function useContributions(period: string) {
  const { data, isLoading, error } = useSWR(
    `/api/contributions?period=${period}`,
    fetcher
  );
  
  return { data, isLoading, error };
}

// Usage:
const { data: contribs } = useContributions('2026-05');
```

### State Management with Zustand

**Zustand** is a simple state management library (like Redux but easier).

```typescript
// store/index.ts
import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  // State
  user: null,
  token: null,
  isLoading: true,
  
  // Actions (functions that change state)
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, token: null })
}));

// Usage in component:
const { user, setUser } = useAuthStore();
```

---

## 10. Component Patterns

### Page Components

Pages are the top-level components for each route.

```typescript
// src/app/dashboard/page.tsx
export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const { data: members } = useMembers();
  
  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }
  
  return (
    <AppLayout>
      <div className="space-y-6">
        <h1>Dashboard</h1>
        {/* Page content */}
      </div>
    </AppLayout>
  );
}
```

### Reusable Components

Smaller components that are used in multiple places.

```typescript
// src/components/MemberCard.tsx
interface MemberCardProps {
  member: Member;
  onClick?: () => void;
}

export function MemberCard({ member, onClick }: MemberCardProps) {
  return (
    <div className="p-4 border rounded-lg cursor-pointer" onClick={onClick}>
      <h3>{member.full_name}</h3>
      <p className="text-sm text-gray-600">{member.email}</p>
      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
        {member.status}
      </span>
    </div>
  );
}
```

### Layout Components

Wrap pages with consistent structure.

```typescript
// src/components/layout/AppLayout.tsx
export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```

### Form Components

Handle user input and validation.

```typescript
// src/components/MemberForm.tsx
export function MemberForm({ onSubmit }: { onSubmit: (data: MemberData) => void }) {
  const [formData, setFormData] = useState({ fullName: '', email: '' });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.fullName && formData.email) {
      onSubmit(formData);
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Full name"
        value={formData.fullName}
        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
      />
      <input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
      />
      <button type="submit">Add Member</button>
    </form>
  );
}
```

---

## 11. Development Workflow

### Local Development Setup

#### Step 1: Install Dependencies
```bash
cd apex-platform
npm install
# or
yarn install
```

#### Step 2: Set Environment Variables
Create `.env.local` file:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

#### Step 3: Start Development Server
```bash
npm run dev
```

Open browser: `http://localhost:3000`

### Making Changes

#### Adding a New Page

1. Create file: `src/app/new-feature/page.tsx`
2. Import dependencies
3. Create component
4. Export as default

```typescript
// src/app/new-feature/page.tsx
import { useAuth } from '@/hooks';

export default function NewFeaturePage() {
  const { user } = useAuth();
  
  return (
    <div>
      <h1>New Feature</h1>
      <p>Hello {user?.fullName}</p>
    </div>
  );
}
```

#### Adding a New API Endpoint

1. Create file: `src/app/api/new-resource/route.ts`
2. Handle GET, POST, etc.

```typescript
// src/app/api/new-resource/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const data = { message: 'Success' };
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  // Process data
  return NextResponse.json({ success: true });
}
```

#### Adding a New Hook

1. Create file: `src/hooks/useNewData.ts`
2. Use SWR to fetch data

```typescript
// src/hooks/useNewData.ts
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useNewData() {
  const { data, error, isLoading } = useSWR('/api/new-data', fetcher);
  
  return {
    data: data?.data ?? [],
    isLoading,
    error: error?.message
  };
}
```

Then add to `src/hooks/index.ts`:
```typescript
export { useNewData } from './useNewData';
```

### Building for Production

```bash
npm run build
npm start
```

This creates an optimized version ready for deployment.

---

## 12. Common Tasks & How-To

### Task: Display a List of Members

```typescript
// 1. Create the page
// src/app/members-demo/page.tsx

import { useMembers } from '@/hooks';
import { AppLayout } from '@/components/layout/AppLayout';

export default function MembersDemoPage() {
  const { data: members, isLoading } = useMembers();
  
  return (
    <AppLayout>
      <h1 className="text-2xl font-bold mb-6">Members</h1>
      
      {isLoading && <p>Loading...</p>}
      
      {!isLoading && members.length === 0 && (
        <p className="text-gray-500">No members found</p>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {members.map(member => (
          <div key={member.id} className="p-4 border rounded-lg">
            <h3 className="font-semibold">{member.full_name}</h3>
            <p className="text-sm text-gray-600">{member.email}</p>
            <p className="text-xs text-gray-500 mt-2">
              Joined: {new Date(member.join_date).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
```

### Task: Create a Form to Add New Member

```typescript
import { useState } from 'react';
import { useAuth } from '@/hooks';

export function AddMemberForm() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        setMessage('Member added successfully!');
        setFormData({ fullName: '', email: '', phone: '' });
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div>
        <label className="block text-sm font-medium mb-1">Full Name</label>
        <input
          type="text"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          className="w-full px-3 py-2 border rounded-lg"
          required
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full px-3 py-2 border rounded-lg"
          required
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-1">Phone</label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="w-full px-3 py-2 border rounded-lg"
        />
      </div>
      
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Adding...' : 'Add Member'}
      </button>
      
      {message && <p className="text-sm text-center">{message}</p>}
    </form>
  );
}
```

### Task: Check User Permissions

```typescript
import { useAuth } from '@/hooks';

export function ApproveButton() {
  const { can } = useAuth();
  
  const canApprove = can('investments:approve');
  
  return (
    <button
      onClick={() => approveInvestment()}
      disabled={!canApprove}
      className="px-4 py-2 bg-green-600 text-white rounded-lg disabled:opacity-50"
    >
      Approve Investment
    </button>
  );
}
```

---

## 13. Best Practices

### 1. Always Use TypeScript Types

```typescript
// ✓ Good
interface Member {
  id: string;
  fullName: string;
  email: string;
}

function displayMember(member: Member) {
  return <div>{member.fullName}</div>;
}

// ✗ Bad
function displayMember(member) {  // No type - could be anything
  return <div>{member.fullName}</div>;
}
```

### 2. Handle Loading & Error States

```typescript
// ✓ Good
const { data: members, isLoading, error } = useMembers();

if (isLoading) return <LoadingSpinner />;
if (error) return <ErrorMessage error={error} />;

return <MembersList members={members} />;

// ✗ Bad
const { data: members } = useMembers();
return <MembersList members={members} />; // Might be undefined!
```

### 3. Use Component Composition

```typescript
// ✓ Good - break into smaller components
function MembersList() {
  const { data } = useMembers();
  return (
    <div>
      {data.map(member => (
        <MemberCard key={member.id} member={member} />
      ))}
    </div>
  );
}

// ✗ Bad - huge component
function MembersList() {
  const { data } = useMembers();
  return (
    <div>
      {data.map(member => (
        <div key={member.id} className="...">
          {/* 100 lines of JSX */}
        </div>
      ))}
    </div>
  );
}
```

### 4. Validate Input Data

```typescript
// ✓ Good
async function addMember(email: string) {
  if (!email || !email.includes('@')) {
    return { error: 'Invalid email' };
  }
  // Process...
}

// ✗ Bad
async function addMember(email: string) {
  // Assume email is valid
  // Process...
}
```

### 5. Use Consistent Naming

```typescript
// ✓ Good - consistent naming convention
const members = [];
const users = [];
const memberCount = 0;
const hasPermission = true;
const fetchMembers = () => {};

// ✗ Bad - inconsistent
const mbrs = [];
const user_list = [];
const cnt = 0;
const perms = true;
const get_members = () => {};
```

### 6. Avoid Duplicate Code

```typescript
// ✓ Good - create reusable function
function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

const price1 = formatMoney(100);
const price2 = formatMoney(200);

// ✗ Bad - repeat formatting
const price1 = `$${(100).toFixed(2)}`;
const price2 = `$${(200).toFixed(2)}`;
```

### 7. Use Environment Variables for Secrets

```typescript
// ✓ Good
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// ✗ Bad
const supabaseUrl = 'https://my-secret-url.supabase.co'; // Don't hardcode!
```

### 8. Add Comments for Complex Logic

```typescript
// ✓ Good
// Calculate ROI as (current - initial) / initial
const roi = (currentValue - initialValue) / initialValue;

// ✗ Bad
const roi = (cv - iv) / iv; // What does this do?
```

---

## 14. Troubleshooting

### Problem: "Cannot find module"

**Cause**: Missing import or wrong path

**Solution**:
```typescript
// Wrong
import { useAuth } from '@/hooks'; // File might not export useAuth

// Solution: Check export in @/hooks/index.ts
export { useAuth } from './useAuth';
```

### Problem: "undefined is not a function"

**Cause**: Trying to call something that isn't a function

**Solution**:
```typescript
// Wrong
const member = null;
member.name; // Error!

// Solution: Check if exists first
if (member) {
  console.log(member.name);
}
```

### Problem: Data Not Updating

**Cause**: Component not re-rendering when state changes

**Solution**:
```typescript
// Wrong
const members = []; // Create array each render
useEffect(() => {
  members.push(newMember); // Doesn't trigger re-render
}, []);

// Solution: Use state
const [members, setMembers] = useState([]);
useEffect(() => {
  setMembers([...members, newMember]); // Triggers re-render
}, []);
```

### Problem: API Returns 401 Unauthorized

**Cause**: Missing or invalid authentication token

**Solution**:
```typescript
// Check that token is being sent
const response = await fetch('/api/members', {
  headers: {
    'Authorization': `Bearer ${token}` // Make sure token exists
  }
});
```

### Problem: Slow Page Load

**Cause**: Fetching too much data or not using caching

**Solution**:
```typescript
// Use SWR (has built-in caching)
const { data } = useSWR('/api/members', fetcher);

// Or use incremental static regeneration
export const revalidate = 3600; // Cache for 1 hour
```

---

## Summary

This guide covers the entire APEX Investments Platform from database to frontend. Key takeaways:

1. **Architecture**: Client (React) → API Routes (Next.js) → Database (Supabase)
2. **Auth**: Supabase Auth handles login, JWT tokens manage sessions
3. **Data Flow**: Components use hooks, hooks fetch from API, API queries database
4. **Hooks**: Custom hooks encapsulate data fetching logic
5. **State**: Zustand for global state, React hooks for local state
6. **Best Practices**: Type everything, handle errors, compose components, avoid repetition

For further learning, check out:
- Next.js docs: https://nextjs.org/docs
- React docs: https://react.dev
- Supabase docs: https://supabase.com/docs
- TypeScript docs: https://www.typescriptlang.org/docs
