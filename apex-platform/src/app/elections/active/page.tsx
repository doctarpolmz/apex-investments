'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Vote, Activity } from 'lucide-react';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/AppLayout';
import { cn } from '@/lib/utils';

const ACTIVE = [{ id: '1', title: '2026 Executive Committee Election', turnout: '14/20', timeLeft: '2d 14h' }];

export default function ActiveVotingPage() {
  return (
    <AppLayout>
      <div className="max-w-lg mx-auto pt-8 space-y-6">
        <div className="text-center">
          <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
            <Activity className="h-8 w-8 text-emerald-500 animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold">Active Elections</h1>
          <p className="text-muted-foreground text-sm mt-1">Elections currently open for voting</p>
        </div>
        {ACTIVE.length === 0 ? (
          <div className="apex-card p-8 text-center text-muted-foreground">
            <Vote className="h-10 w-10 mx-auto mb-3 opacity-20" />
            <p>No elections are currently open for voting.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {ACTIVE.map(e => (
              <div key={e.id} className="apex-card p-5 border-emerald-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex items-center gap-1.5 text-xs bg-emerald-500/20 text-emerald-500 px-2.5 py-1 rounded-full font-medium">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> LIVE
                  </span>
                </div>
                <h3 className="font-semibold">{e.title}</h3>
                <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                  <span>Turnout: <strong className="text-foreground">{e.turnout}</strong></span>
                  <span>Closes in: <strong className="text-amber-500">{e.timeLeft}</strong></span>
                </div>
                <Link href={`/elections/${e.id}`}>
                  <span className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500 cursor-pointer">
                    <Vote className="h-4 w-4" /> Cast Your Vote
                  </span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
