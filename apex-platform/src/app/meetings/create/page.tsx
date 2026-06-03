'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { toast } from 'sonner';

const MEETING_TYPES = [
  { value: 'MONTHLY_GENERAL', label: 'Monthly General Meeting' },
  { value: 'AGM', label: 'Annual General Meeting (AGM)' },
  { value: 'SGM', label: 'Special General Meeting (SGM)' },
  { value: 'EXECUTIVE', label: 'Executive Committee Meeting' },
  { value: 'COMMITTEE', label: 'Sub-Committee Meeting' },
  { value: 'EMERGENCY', label: 'Emergency Meeting' },
];

export default function CreateMeetingPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '', type: 'MONTHLY_GENERAL', date: '', time: '10:00',
    venue: '', virtualLink: '', isHybrid: false, notes: '',
  });
  const [agendaItems, setAgendaItems] = useState([
    { title: 'Opening and Welcome', presenter: 'Chairperson', duration: 5 },
    { title: "Confirmation of Quorum and Apologies", presenter: 'Secretary', duration: 3 },
    { title: "Confirmation of Previous Minutes", presenter: 'Secretary', duration: 10 },
    { title: "Matters Arising", presenter: 'All', duration: 15 },
  ]);

  const addAgenda = () => setAgendaItems(a => [...a, { title: '', presenter: '', duration: 10 }]);
  const removeAgenda = (i: number) => setAgendaItems(a => a.filter((_, idx) => idx !== i));
  const updateAgenda = (i: number, k: string, v: string | number) =>
    setAgendaItems(a => a.map((item, idx) => idx === i ? { ...item, [k]: v } : item));

  const handleSubmit = () => {
    if (!form.title || !form.date) { toast.error('Title and date are required'); return; }
    toast.success('Meeting scheduled successfully');
    router.push('/meetings');
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto pb-8 space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-muted">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Calendar className="h-6 w-6 text-apex-gold" /> Schedule Meeting
            </h1>
            <p className="text-sm text-muted-foreground">Create a new syndicate meeting with agenda</p>
          </div>
        </div>

        {/* Meeting details */}
        <div className="apex-card p-6 space-y-4">
          <h3 className="font-semibold apex-accent">Meeting Details</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Meeting Title *</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. May 2026 Monthly General Meeting"
                className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Meeting Type</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border bg-background text-sm">
                {MEETING_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Date *</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border bg-background text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Time</label>
              <input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border bg-background text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Physical Venue</label>
              <input value={form.venue} onChange={e => setForm(f => ({ ...f, venue: e.target.value }))}
                placeholder="Hotel, boardroom address..."
                className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
            </div>
            <div className="flex items-center gap-3 pt-5">
              <button
                onClick={() => setForm(f => ({ ...f, isHybrid: !f.isHybrid }))}
                className={cn('relative h-6 w-12 rounded-full transition-colors', form.isHybrid ? 'bg-apex-gold' : 'bg-muted-foreground/30')}
              >
                <span className={cn('absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform', form.isHybrid ? 'translate-x-7' : 'translate-x-1')} />
              </button>
              <span className="text-sm font-medium">Hybrid Meeting (Online + In-person)</span>
            </div>
            {form.isHybrid && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Virtual Meeting Link</label>
                <input value={form.virtualLink} onChange={e => setForm(f => ({ ...f, virtualLink: e.target.value }))}
                  placeholder="https://meet.google.com/... or Zoom link"
                  className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
              </div>
            )}
          </div>
        </div>

        {/* Agenda builder */}
        <div className="apex-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold apex-accent">Agenda Items</h3>
            <button onClick={addAgenda} className="flex items-center gap-1.5 text-xs text-apex-gold hover:underline">
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          </div>
          <div className="space-y-3">
            {agendaItems.map((item, i) => (
              <div key={i} className="flex gap-3 items-start p-3 rounded-lg bg-muted/50 border">
                <span className="text-xs font-bold text-muted-foreground mt-2.5 w-5 text-center">{i + 1}</span>
                <div className="flex-1 grid sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2">
                    <input value={item.title} onChange={e => updateAgenda(i, 'title', e.target.value)}
                      placeholder="Agenda item title"
                      className="w-full px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                  <div className="flex gap-2">
                    <input value={item.presenter} onChange={e => updateAgenda(i, 'presenter', e.target.value)}
                      placeholder="Presenter"
                      className="flex-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                    <input type="number" value={item.duration} onChange={e => updateAgenda(i, 'duration', +e.target.value)}
                      placeholder="Min" min={1} max={120}
                      className="w-16 px-2 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                  </div>
                </div>
                <button onClick={() => removeAgenda(i)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-red-500 mt-1">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="text-xs text-muted-foreground">
            Total estimated duration: {agendaItems.reduce((s, i) => s + (i.duration || 0), 0)} minutes
          </div>
        </div>

        <div className="flex justify-between">
          <button onClick={() => router.back()} className="px-4 py-2 rounded-lg border text-sm hover:bg-muted">Cancel</button>
          <button onClick={handleSubmit}
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
            <Save className="h-4 w-4" /> Schedule Meeting
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
