'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users, Search, Plus, Download, Upload, Filter,
  Eye, Edit, MoreHorizontal, UserCheck, UserX,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, memberStatusLabel, statusColor, formatCurrency } from '@/utils/formatters';
import { getOfflineDB } from '@/lib/offline/db';
import type { Member } from '@/types';

const PAGE_SIZE = 15;

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [filtered, setFiltered] = useState<Member[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      const db = getOfflineDB();
      const all = await db.members.toArray();
      setMembers(all);
      setFiltered(all);
    } catch {
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = members;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(m =>
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.memberNumber.toLowerCase().includes(q) ||
        (m.phone && m.phone.includes(q))
      );
    }
    if (statusFilter) {
      result = result.filter(m => m.status === statusFilter);
    }
    setFiltered(result);
    setPage(1);
  }, [search, statusFilter, members]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const statuses = ['ACTIVE', 'PROBATIONARY', 'SUSPENDED', 'WITHDRAWN', 'APPLICANT'];
  const stats = {
    total: members.length,
    active: members.filter(m => m.status === 'ACTIVE').length,
    probationary: members.filter(m => m.status === 'PROBATIONARY').length,
    goodStanding: members.filter(m => m.goodStanding).length,
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-apex-gold" />
            Members
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage syndicate membership, KYC, and status tracking
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted transition-colors">
            <Upload className="h-4 w-4" /> Import
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted transition-colors">
            <Download className="h-4 w-4" /> Export
          </button>
          <Link href="/members/register">
            <span className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light transition-colors cursor-pointer">
              <Plus className="h-4 w-4" /> Register Member
            </span>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Members', value: stats.total, color: 'text-foreground' },
          { label: 'Active', value: stats.active, color: 'text-emerald-500' },
          { label: 'Probationary', value: stats.probationary, color: 'text-amber-500' },
          { label: 'Good Standing', value: stats.goodStanding, color: 'text-blue-500' },
        ].map(s => (
          <div key={s.label} className="apex-card p-4 text-center">
            <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="apex-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email, member number..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="">All Statuses</option>
            {statuses.map(s => <option key={s} value={s}>{memberStatusLabel(s)}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="apex-card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-muted-foreground">
            <div className="h-8 w-8 border-2 border-apex-gold/30 border-t-apex-gold rounded-full animate-spin mx-auto mb-3" />
            Loading members...
          </div>
        ) : paginated.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <div className="text-muted-foreground font-medium">No members found</div>
            <div className="text-sm text-muted-foreground/60 mt-1">
              {search || statusFilter ? 'Try adjusting your filters' : 'Register your first member to get started'}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="apex-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th className="hidden md:table-cell">Number</th>
                  <th>Status</th>
                  <th className="hidden lg:table-cell">Joined</th>
                  <th className="hidden lg:table-cell">Good Standing</th>
                  <th className="hidden md:table-cell">Units</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(member => (
                  <tr key={member.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-primary text-xs font-bold">
                            {member.fullName.charAt(0)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-sm truncate">{member.fullName}</div>
                          <div className="text-xs text-muted-foreground truncate">{member.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden md:table-cell">
                      <span className="font-mono text-xs text-muted-foreground">{member.memberNumber}</span>
                    </td>
                    <td>
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                        statusColor(member.status)
                      )}>
                        {memberStatusLabel(member.status)}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell text-sm text-muted-foreground">
                      {formatDate(member.joinDate)}
                    </td>
                    <td className="hidden lg:table-cell">
                      {member.goodStanding ? (
                        <span className="flex items-center gap-1 text-xs text-emerald-500">
                          <UserCheck className="h-3.5 w-3.5" /> Yes
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-red-500">
                          <UserX className="h-3.5 w-3.5" /> No
                        </span>
                      )}
                    </td>
                    <td className="hidden md:table-cell text-sm">
                      {member.totalUnits ? `${member.totalUnits} units` : '—'}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Link href={`/members/${member.id}`}>
                          <span className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                            <Eye className="h-3.5 w-3.5" />
                          </span>
                        </Link>
                        <Link href={`/members/${member.id}/edit`}>
                          <span className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                            <Edit className="h-3.5 w-3.5" />
                          </span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t">
            <div className="text-xs text-muted-foreground">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </div>
            <div className="flex items-center gap-1">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="p-1.5 rounded hover:bg-muted disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={cn(
                    'h-7 w-7 rounded text-xs font-medium transition-colors',
                    page === p ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                  )}
                >
                  {p}
                </button>
              ))}
              <button
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                className="p-1.5 rounded hover:bg-muted disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
