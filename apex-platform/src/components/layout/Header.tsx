'use client';
import { Bell, Moon, Sun, Search, Menu } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useAuthStore, useNotificationStore, useUIStore } from '@/store';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import Link from 'next/link';
import { formatRelativeTime } from '@/utils/formatters';

export function Header() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuthStore();
  const { notifications, unreadCount, markRead, markAllRead } = useNotificationStore();
  const { toggleSidebar } = useUIStore();
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur px-4 md:px-6">
      {/* Mobile menu toggle */}
      <button
        onClick={toggleSidebar}
        className="p-1.5 rounded-md hover:bg-muted lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Page title / breadcrumb area */}
      <div className="flex-1 min-w-0">
        <div className="text-sm text-muted-foreground hidden md:block">
          Apex Investment Syndicate Platform
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        {/* Search */}
        <button
          onClick={() => setSearchOpen(v => !v)}
          className="p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(v => !v)}
            className="relative p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-apex-gold text-apex-navy text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-80 z-50 rounded-xl border bg-popover shadow-xl">
                <div className="flex items-center justify-between p-4 border-b">
                  <span className="font-semibold text-sm">Notifications</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-xs text-muted-foreground hover:text-foreground">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground text-sm">
                      No notifications
                    </div>
                  ) : (
                    notifications.slice(0, 20).map(n => (
                      <button
                        key={n.id}
                        onClick={() => markRead(n.id)}
                        className={cn(
                          'w-full text-left p-4 border-b last:border-0 hover:bg-muted/50 transition-colors',
                          !n.isRead && 'bg-primary/5'
                        )}
                      >
                        <div className="flex items-start gap-3">
                          {!n.isRead && <span className="mt-1.5 h-2 w-2 rounded-full bg-apex-gold flex-shrink-0" />}
                          <div className={cn(!n.isRead && 'ml-0', 'flex-1 min-w-0')}>
                            <div className="text-sm font-medium truncate">{n.title}</div>
                            <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</div>
                            <div className="text-[10px] text-muted-foreground/60 mt-1">
                              {formatRelativeTime(n.createdAt)}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
                <div className="p-3 border-t">
                  <Link href="/notifications" onClick={() => setNotifOpen(false)}>
                    <span className="block text-center text-xs text-muted-foreground hover:text-foreground transition-colors">
                      View all notifications
                    </span>
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

        {/* User avatar */}
        {user && (
          <Link href="/settings/profile">
            <div className="h-8 w-8 rounded-full bg-apex-gold/20 border border-apex-gold/40 flex items-center justify-center ml-1 hover:bg-apex-gold/30 transition-colors cursor-pointer">
              <span className="text-apex-gold text-sm font-bold">
                {user.fullName.charAt(0)}
              </span>
            </div>
          </Link>
        )}
      </div>
    </header>
  );
}
