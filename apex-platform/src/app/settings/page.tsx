'use client';
import { useState } from 'react';
import {
  Settings, User, Shield, Bell, Palette, Database,
  Save, Eye, EyeOff, Smartphone, Key, LogOut, Wifi
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore, useSyncStore, useUIStore } from '@/store';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security & MFA', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'system', label: 'System & Sync', icon: Database },
];

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { syncState } = useSyncStore();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState('profile');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState({
    email: true, sms: false, whatsapp: true, push: true,
    contributions: true, meetings: true, elections: true, dividends: true,
  });

  const handleSaveProfile = () => toast.success('Profile updated successfully');
  const handleSavePassword = () => toast.success('Password changed successfully');
  const handleMfaToggle = () => {
    setMfaEnabled(v => !v);
    toast.success(mfaEnabled ? 'MFA disabled' : 'MFA setup initiated — check your authenticator app');
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto pb-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="h-6 w-6 text-apex-gold" /> Settings
          </h1>
          <p className="text-muted-foreground text-sm">Manage your account, security, and platform preferences</p>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <aside className="md:w-48 flex-shrink-0">
            <nav className="space-y-1">
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={cn('w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left',
                    tab === t.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}>
                  <t.icon className="h-4 w-4" />
                  {t.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1 space-y-4">
            {/* Profile */}
            {tab === 'profile' && (
              <div className="apex-card p-6 space-y-5">
                <h2 className="font-semibold text-lg">Profile Information</h2>
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-apex-gold/20 border-2 border-apex-gold/40 flex items-center justify-center">
                    <span className="text-apex-gold text-2xl font-bold">{user?.fullName.charAt(0)}</span>
                  </div>
                  <div>
                    <div className="font-semibold">{user?.fullName}</div>
                    <div className="text-sm text-muted-foreground">{user?.role.replace(/_/g, ' ')}</div>
                    <button className="text-xs text-apex-gold hover:underline mt-1">Change photo</button>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Full Name', defaultValue: user?.fullName, type: 'text' },
                    { label: 'Email Address', defaultValue: user?.email, type: 'email' },
                    { label: 'Phone Number', defaultValue: '+256 700 000 001', type: 'tel' },
                    { label: 'WhatsApp Number', defaultValue: '+256 700 000 001', type: 'tel' },
                  ].map(f => (
                    <div key={f.label}>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">{f.label}</label>
                      <input type={f.type} defaultValue={f.defaultValue}
                        className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                    </div>
                  ))}
                </div>
                <button onClick={handleSaveProfile} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                  <Save className="h-4 w-4" /> Save Profile
                </button>
              </div>
            )}

            {/* Security */}
            {tab === 'security' && (
              <div className="space-y-4">
                <div className="apex-card p-6 space-y-4">
                  <h2 className="font-semibold text-lg">Change Password</h2>
                  {[
                    { label: 'Current Password', show: showCurrentPwd, toggle: () => setShowCurrentPwd(v => !v) },
                    { label: 'New Password', show: showNewPwd, toggle: () => setShowNewPwd(v => !v) },
                    { label: 'Confirm New Password', show: showNewPwd, toggle: () => {} },
                  ].map(f => (
                    <div key={f.label}>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">{f.label}</label>
                      <div className="relative">
                        <input type={f.show ? 'text' : 'password'} placeholder="••••••••"
                          className="w-full px-3 py-2 pr-10 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                        <button type="button" onClick={f.toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                          {f.show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className="text-xs text-muted-foreground">
                    Password must be at least 12 characters with uppercase, number, and symbol.
                  </div>
                  <button onClick={handleSavePassword} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                    <Key className="h-4 w-4" /> Update Password
                  </button>
                </div>

                <div className="apex-card p-6 space-y-4">
                  <h2 className="font-semibold text-lg">Two-Factor Authentication (MFA)</h2>
                  <p className="text-sm text-muted-foreground">Add an extra layer of security using a time-based one-time password (TOTP) authenticator app.</p>
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border">
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-5 w-5 text-apex-gold" />
                      <div>
                        <div className="font-medium text-sm">Authenticator App</div>
                        <div className="text-xs text-muted-foreground">Google Authenticator, Authy, etc.</div>
                      </div>
                    </div>
                    <button
                      onClick={handleMfaToggle}
                      className={cn('relative h-6 w-12 rounded-full transition-colors', mfaEnabled ? 'bg-emerald-500' : 'bg-muted-foreground/30')}
                    >
                      <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform', mfaEnabled ? 'translate-x-7' : 'translate-x-1')} />
                    </button>
                  </div>
                  {mfaEnabled && (
                    <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-500 flex items-center gap-2">
                      <Shield className="h-4 w-4" /> MFA is active — your account is protected
                    </div>
                  )}
                </div>

                <div className="apex-card p-6">
                  <h2 className="font-semibold text-lg mb-4">Active Sessions</h2>
                  <div className="space-y-3">
                    {[
                      { device: 'Chrome on Windows', ip: '196.200.1.45', location: 'Kampala, UG', current: true, time: 'Now' },
                      { device: 'Mobile App — Android', ip: '196.200.2.88', location: 'Wakiso, UG', current: false, time: '2 days ago' },
                    ].map((s, i) => (
                      <div key={i} className="flex items-center justify-between py-3 border-b last:border-0">
                        <div>
                          <div className="font-medium text-sm">{s.device}</div>
                          <div className="text-xs text-muted-foreground">{s.ip} · {s.location} · {s.time}</div>
                        </div>
                        {s.current ? (
                          <span className="text-xs text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">Current</span>
                        ) : (
                          <button className="text-xs text-red-500 hover:underline flex items-center gap-1">
                            <LogOut className="h-3 w-3" /> Revoke
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Notifications */}
            {tab === 'notifications' && (
              <div className="apex-card p-6 space-y-5">
                <h2 className="font-semibold text-lg">Notification Preferences</h2>
                <div>
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground uppercase tracking-wide">Channels</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'email', label: 'Email Notifications', desc: 'Receive notifications via email' },
                      { key: 'sms', label: 'SMS Notifications', desc: 'Text messages for urgent alerts' },
                      { key: 'whatsapp', label: 'WhatsApp Notifications', desc: 'Messages via WhatsApp' },
                      { key: 'push', label: 'Push Notifications', desc: 'Browser/app push notifications' },
                    ].map(n => (
                      <div key={n.key} className="flex items-center justify-between py-3 border-b last:border-0">
                        <div>
                          <div className="text-sm font-medium">{n.label}</div>
                          <div className="text-xs text-muted-foreground">{n.desc}</div>
                        </div>
                        <button
                          onClick={() => setNotifPrefs(p => ({ ...p, [n.key]: !p[n.key as keyof typeof p] }))}
                          className={cn('relative h-6 w-12 rounded-full transition-colors', notifPrefs[n.key as keyof typeof notifPrefs] ? 'bg-apex-gold' : 'bg-muted-foreground/30')}
                        >
                          <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform', notifPrefs[n.key as keyof typeof notifPrefs] ? 'translate-x-7' : 'translate-x-1')} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium mb-3 text-muted-foreground uppercase tracking-wide">Event Types</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'contributions', label: 'Contribution Reminders' },
                      { key: 'meetings', label: 'Meeting Notices & Reminders' },
                      { key: 'elections', label: 'Election & Voting Alerts' },
                      { key: 'dividends', label: 'Dividend Declarations' },
                    ].map(n => (
                      <div key={n.key} className="flex items-center justify-between py-3 border-b last:border-0">
                        <span className="text-sm">{n.label}</span>
                        <button
                          onClick={() => setNotifPrefs(p => ({ ...p, [n.key]: !p[n.key as keyof typeof p] }))}
                          className={cn('relative h-6 w-12 rounded-full transition-colors', notifPrefs[n.key as keyof typeof notifPrefs] ? 'bg-apex-gold' : 'bg-muted-foreground/30')}
                        >
                          <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform', notifPrefs[n.key as keyof typeof notifPrefs] ? 'translate-x-7' : 'translate-x-1')} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <button onClick={() => toast.success('Notification preferences saved')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                  <Save className="h-4 w-4" /> Save Preferences
                </button>
              </div>
            )}

            {/* Appearance */}
            {tab === 'appearance' && (
              <div className="apex-card p-6 space-y-5">
                <h2 className="font-semibold text-lg">Appearance</h2>
                <div>
                  <label className="text-sm font-medium text-muted-foreground block mb-3">Theme</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'light', label: 'Light', preview: 'bg-white border-2' },
                      { value: 'dark', label: 'Dark', preview: 'bg-gray-900 border-2' },
                      { value: 'system', label: 'System', preview: 'bg-gradient-to-br from-white to-gray-900 border-2' },
                    ].map(t => (
                      <button
                        key={t.value}
                        onClick={() => setTheme(t.value)}
                        className={cn('p-4 rounded-xl border-2 transition-all text-center', theme === t.value ? 'border-apex-gold' : 'border-border hover:border-muted-foreground/50')}
                      >
                        <div className={cn('h-10 w-full rounded mb-2', t.preview, theme === t.value ? 'border-apex-gold' : 'border-border')} />
                        <span className="text-sm font-medium">{t.label}</span>
                        {theme === t.value && <div className="text-xs text-apex-gold mt-0.5">Active</div>}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* System & Sync */}
            {tab === 'system' && (
              <div className="space-y-4">
                <div className="apex-card p-6 space-y-4">
                  <h2 className="font-semibold text-lg">Sync & Offline Status</h2>
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 border">
                    <Wifi className={cn('h-5 w-5', syncState.status === 'ONLINE' ? 'text-emerald-500' : 'text-amber-500')} />
                    <div className="flex-1">
                      <div className="font-medium text-sm">
                        {syncState.status === 'ONLINE' ? 'Connected & Synced' : syncState.status === 'SYNCING' ? 'Syncing...' : 'Offline Mode'}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {syncState.lastSyncAt ? `Last sync: ${syncState.lastSyncAt}` : 'Never synced'}
                      </div>
                    </div>
                    {syncState.pendingChanges > 0 && (
                      <span className="text-xs text-amber-500">{syncState.pendingChanges} pending</span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>• All data is stored locally and synced automatically when connected</p>
                    <p>• Pending changes will sync when you go back online</p>
                    <p>• Conflict resolution uses server-side timestamp precedence</p>
                  </div>
                </div>

                <div className="apex-card p-6 space-y-4">
                  <h2 className="font-semibold text-lg">Platform Information</h2>
                  <div className="space-y-2 text-sm">
                    {[
                      ['Platform', 'Apex Investment Syndicate Platform'],
                      ['Version', '1.0.0'],
                      ['Build', 'Production'],
                      ['Database', 'Supabase PostgreSQL + SQLite (offline)'],
                      ['Storage', 'Supabase Storage'],
                      ['Auth', 'Supabase Auth + JWT + TOTP MFA'],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-1.5 border-b last:border-0">
                        <span className="text-muted-foreground">{k}</span>
                        <span className="font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
