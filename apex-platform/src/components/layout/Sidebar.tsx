'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard, Users, Vote, DollarSign, TrendingUp,
  Calendar, FileText, Shield, Search, Bell, Settings,
  ChevronDown, ChevronRight, LogOut, Building2,
  Scale, ClipboardList, BarChart3, Menu, X, Wifi, WifiOff,
  RefreshCw, AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore, useSyncStore, useUIStore } from '@/store';
import { signOut } from '@/lib/auth';
import { useRouter } from 'next/navigation';

interface NavItem {
  label: string;
  href?: string;
  icon: React.ElementType;
  children?: NavItem[];
  badge?: string | number;
  roles?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  {
    label: 'Members', icon: Users,
    children: [
      { label: 'All Members', href: '/members', icon: Users },
      { label: 'Applications', href: '/members/applications', icon: ClipboardList },
      { label: 'KYC Management', href: '/members/kyc', icon: Shield },
      { label: 'Register Member', href: '/members/register', icon: Users },
    ],
  },
  {
    label: 'Governance', icon: Building2,
    children: [
      { label: 'Committees', href: '/governance/committees', icon: Building2 },
      { label: 'Resolutions', href: '/governance/resolutions', icon: ClipboardList },
      { label: 'Constitution', href: '/governance/constitution', icon: FileText },
    ],
  },
  {
    label: 'Elections & Voting', icon: Vote,
    children: [
      { label: 'All Elections', href: '/elections', icon: Vote },
      { label: 'Active Voting', href: '/elections/active', icon: Vote },
      { label: 'Create Election', href: '/elections/create', icon: Vote },
      { label: 'Results', href: '/elections/results', icon: BarChart3 },
    ],
  },
  {
    label: 'Finance', icon: DollarSign,
    children: [
      { label: 'Overview', href: '/finance', icon: DollarSign },
      { label: 'Contributions', href: '/finance/contributions', icon: DollarSign },
      { label: 'Penalties', href: '/finance/penalties', icon: AlertTriangle },
      { label: 'Transactions', href: '/finance/transactions', icon: DollarSign },
      { label: 'Bank Accounts', href: '/finance/accounts', icon: Building2 },
      { label: 'NAV Records', href: '/finance/nav', icon: TrendingUp },
      { label: 'Dividends', href: '/finance/dividends', icon: DollarSign },
      { label: 'Unit Ledger', href: '/finance/units', icon: BarChart3 },
    ],
  },
  {
    label: 'Investments', icon: TrendingUp,
    children: [
      { label: 'Portfolio', href: '/investments', icon: TrendingUp },
      { label: 'Proposals', href: '/investments/proposals', icon: ClipboardList },
      { label: 'Due Diligence', href: '/investments/due-diligence', icon: Search },
      { label: 'Assets', href: '/investments/assets', icon: Building2 },
    ],
  },
  {
    label: 'Meetings', icon: Calendar,
    children: [
      { label: 'All Meetings', href: '/meetings', icon: Calendar },
      { label: 'Schedule Meeting', href: '/meetings/create', icon: Calendar },
      { label: 'Attendance', href: '/meetings/attendance', icon: Users },
    ],
  },
  {
    label: 'Documents', icon: FileText,
    children: [
      { label: 'Repository', href: '/documents', icon: FileText },
      { label: 'Upload Document', href: '/documents/upload', icon: FileText },
    ],
  },
  {
    label: 'Compliance', icon: Scale,
    children: [
      { label: 'Overview', href: '/compliance', icon: Scale },
      { label: 'Conflict of Interest', href: '/compliance/conflicts', icon: AlertTriangle },
      { label: 'Disciplinary', href: '/compliance/disciplinary', icon: Shield },
    ],
  },
  {
    label: 'Audit', icon: Search,
    children: [
      { label: 'Audit Logs', href: '/audit', icon: Search },
      { label: 'Activity Monitor', href: '/audit/activity', icon: BarChart3 },
    ],
  },
  {
    label: 'Reports', icon: BarChart3,
    children: [
      { label: 'Financial Reports', href: '/reports/financial', icon: DollarSign },
      { label: 'Member Reports', href: '/reports/members', icon: Users },
      { label: 'Investment Reports', href: '/reports/investments', icon: TrendingUp },
      { label: 'AGM Reports', href: '/reports/agm', icon: Calendar },
    ],
  },
  { label: 'Notifications', href: '/notifications', icon: Bell },
  { label: 'Settings', href: '/settings', icon: Settings },
];

function NavItemComponent({ item, depth = 0 }: { item: NavItem; depth?: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(
    item.children?.some(c => c.href && pathname.startsWith(c.href)) ?? false
  );

  const isActive = item.href ? pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href)) : false;

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setOpen(v => !v)}
          className={cn(
            'nav-item w-full justify-between',
            open && 'text-sidebar-foreground bg-sidebar-accent/50'
          )}
        >
          <span className="flex items-center gap-3">
            <item.icon className={cn('h-4 w-4 nav-icon', open && 'text-apex-gold')} />
            <span>{item.label}</span>
          </span>
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </button>
        {open && (
          <div className="ml-3 mt-0.5 border-l border-sidebar-border pl-3 space-y-0.5">
            {item.children.map(child => (
              <NavItemComponent key={child.href ?? child.label} item={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link href={item.href!}>
      <span className={cn('nav-item', isActive && 'active')}>
        <item.icon className="h-4 w-4 nav-icon" />
        <span>{item.label}</span>
        {item.badge && (
          <span className="ml-auto text-xs bg-apex-gold text-apex-navy px-1.5 py-0.5 rounded-full font-semibold">
            {item.badge}
          </span>
        )}
      </span>
    </Link>
  );
}

export function Sidebar() {
  const { user, logout } = useAuthStore();
  const { syncState } = useSyncStore();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    logout();
    router.push('/auth/login');
  };

  const SyncIcon = syncState.status === 'ONLINE' ? Wifi
    : syncState.status === 'SYNCING' ? RefreshCw
    : syncState.status === 'ERROR' ? AlertTriangle
    : WifiOff;

  const syncColor = syncState.status === 'ONLINE' ? 'text-emerald-500'
    : syncState.status === 'SYNCING' ? 'text-blue-500 animate-spin'
    : syncState.status === 'ERROR' ? 'text-red-500'
    : 'text-amber-500';

  return (
    <>
      {/* Mobile overlay */}
      {!sidebarCollapsed && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside className={cn(
        'fixed left-0 top-0 z-50 flex h-full flex-col transition-all duration-300',
        'bg-sidebar border-r border-sidebar-border',
        sidebarCollapsed ? 'w-0 overflow-hidden' : 'w-64',
        'lg:relative lg:z-auto lg:w-64 lg:flex',
        sidebarCollapsed && 'lg:w-16'
      )}>
        {/* Logo / Brand */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-apex-gold flex items-center justify-center flex-shrink-0">
                <span className="text-apex-navy font-black text-sm">A</span>
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-sidebar-foreground truncate">APEX SYNDICATE</div>
                <div className="text-[10px] text-sidebar-foreground/50 truncate">Investment Platform</div>
              </div>
            </div>
          )}
          <button onClick={toggleSidebar} className="p-1.5 rounded-md hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-foreground">
            {sidebarCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {NAV_ITEMS.map(item => (
            <NavItemComponent key={item.href ?? item.label} item={item} />
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-sidebar-border p-3 space-y-2">
          {/* Sync status */}
          <div className="flex items-center gap-2 px-2 py-1">
            <SyncIcon className={cn('h-3.5 w-3.5', syncColor)} />
            {!sidebarCollapsed && (
              <span className="text-xs text-sidebar-foreground/50 truncate">
                {syncState.status === 'ONLINE' ? 'Connected'
                  : syncState.status === 'SYNCING' ? 'Syncing...'
                  : syncState.status === 'ERROR' ? 'Sync Error'
                  : `Offline${syncState.pendingChanges ? ` (${syncState.pendingChanges} pending)` : ''}`}
              </span>
            )}
          </div>

          {/* User */}
          {user && (
            <div className="flex items-center gap-2 px-2">
              <div className="h-7 w-7 rounded-full bg-apex-gold/20 border border-apex-gold/40 flex items-center justify-center flex-shrink-0">
                <span className="text-apex-gold text-xs font-bold">
                  {user.fullName.charAt(0)}
                </span>
              </div>
              {!sidebarCollapsed && (
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-sidebar-foreground truncate">{user.fullName}</div>
                  <div className="text-[10px] text-sidebar-foreground/50 truncate">{user.role.replace(/_/g, ' ')}</div>
                </div>
              )}
              <button
                onClick={handleLogout}
                className="p-1 rounded hover:bg-sidebar-accent text-sidebar-foreground/40 hover:text-red-400 transition-colors"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
