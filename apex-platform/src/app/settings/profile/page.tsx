'use client';
import { useState } from 'react';
import { User, Save, Key, Shield, Smartphone, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { useAuthStore } from '@/store';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: user?.fullName??'', email: user?.email??'', phone: '+256700000001', whatsapp: '+256700000001' });
  const set = (k:string,v:string) => setForm(f=>({...f,[k]:v}));

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto pb-8 space-y-6">
        <PageHeader title="My Profile" subtitle="Personal information and account settings" icon={User}/>
        <div className="apex-card p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-apex-gold/20 border-2 border-apex-gold/40 flex items-center justify-center flex-shrink-0">
              <span className="text-apex-gold text-2xl font-bold">{user?.fullName?.charAt(0)}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold">{user?.fullName}</h2>
              <p className="text-sm text-muted-foreground">{user?.role?.replace(/_/g,' ')}</p>
              {user?.memberId && <p className="text-xs text-apex-gold mt-0.5">Member Account</p>}
            </div>
            <button onClick={()=>setEditing(e=>!e)} className="ml-auto flex items-center gap-2 px-4 py-2 rounded-lg border text-sm hover:bg-muted">
              {editing?'Cancel':'Edit Profile'}
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[{l:'Full Name',k:'fullName'},{l:'Email',k:'email'},{l:'Phone',k:'phone'},{l:'WhatsApp',k:'whatsapp'}].map(f=>(
              <div key={f.k}>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">{f.l}</label>
                <input disabled={!editing} value={form[f.k as keyof typeof form]} onChange={e=>set(f.k,e.target.value)}
                  className={cn('w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring', !editing&&'opacity-70 cursor-not-allowed')}/>
              </div>
            ))}
          </div>
          {editing && (
            <button onClick={()=>{toast.success('Profile updated');setEditing(false);}}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
              <Save className="h-4 w-4"/>Save Changes
            </button>
          )}
        </div>
        <div className="apex-card p-5 space-y-4">
          <h3 className="font-semibold flex items-center gap-2"><Key className="h-4 w-4 text-apex-gold"/>Security</h3>
          <div className="space-y-3">
            {[
              {label:'Password',desc:'Last changed: Never',action:'Change Password',variant:'border'},
              {label:'Two-Factor Auth (MFA)',desc:'Additional security via authenticator app',action:'Enable MFA',variant:'bg-emerald-600 text-white'},
            ].map(s=>(
              <div key={s.label} className="flex items-center justify-between py-3 border-b last:border-0">
                <div><div className="text-sm font-medium">{s.label}</div><div className="text-xs text-muted-foreground">{s.desc}</div></div>
                <button onClick={()=>toast.info(s.action+' — navigate to Settings → Security')} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium',s.variant==='border'?'border hover:bg-muted':s.variant)}>{s.action}</button>
              </div>
            ))}
          </div>
        </div>
        <div className="apex-card p-5">
          <h3 className="font-semibold mb-3">Account Information</h3>
          <div className="space-y-2">
            {[['Role',user?.role?.replace(/_/g,' ')??'—'],['Member ID',user?.memberId??'System User'],['Email Verified','Yes'],['MFA Enabled',user?.mfaEnabled?'Yes':'No']].map(([k,v])=>(
              <div key={k} className="flex justify-between py-1.5 border-b last:border-0 text-sm">
                <span className="text-muted-foreground">{k}</span><span className="font-medium">{String(v)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
