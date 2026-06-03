'use client';
import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Search, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  className?: string;
  headerClassName?: string;
  hidden?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  pageSize?: number;
  searchable?: boolean;
  searchKeys?: (keyof T)[];
  emptyMessage?: string;
  emptyIcon?: React.ElementType;
  loading?: boolean;
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  className?: string;
  stickyHeader?: boolean;
}

export function DataTable<T>({
  data, columns, pageSize = 15, searchable = false, searchKeys = [],
  emptyMessage = 'No records found', emptyIcon: EmptyIcon, loading = false,
  rowKey, onRowClick, className, stickyHeader = false,
}: DataTableProps<T>) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  };

  const filtered = useMemo(() => {
    let result = [...data];
    if (search && searchKeys.length) {
      const q = search.toLowerCase();
      result = result.filter(row =>
        searchKeys.some(k => String((row as Record<string, unknown>)[k as string] ?? '').toLowerCase().includes(q))
      );
    }
    if (sortKey) {
      result.sort((a, b) => {
        const av = String((a as Record<string, unknown>)[sortKey] ?? '');
        const bv = String((b as Record<string, unknown>)[sortKey] ?? '');
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      });
    }
    return result;
  }, [data, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const visibleColumns = columns.filter(c => !c.hidden);

  return (
    <div className={cn('apex-card overflow-hidden', className)}>
      {searchable && (
        <div className="p-4 border-b">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="apex-table">
          <thead className={cn(stickyHeader && 'sticky top-0 z-10 bg-card')}>
            <tr>
              {visibleColumns.map(col => (
                <th
                  key={String(col.key)}
                  className={cn(col.headerClassName, col.sortable && 'cursor-pointer select-none hover:bg-muted/50')}
                  onClick={() => col.sortable && handleSort(String(col.key))}
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && (
                      sortKey === String(col.key)
                        ? sortDir === 'asc'
                          ? <ChevronUp className="h-3 w-3 text-apex-gold" />
                          : <ChevronDown className="h-3 w-3 text-apex-gold" />
                        : <ChevronsUpDown className="h-3 w-3 text-muted-foreground/40" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {visibleColumns.map(col => (
                    <td key={String(col.key)}>
                      <div className="h-4 rounded shimmer bg-muted" />
                    </td>
                  ))}
                </tr>
              ))
            ) : paginated.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length} className="py-16 text-center">
                  {EmptyIcon && <EmptyIcon className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />}
                  <div className="text-muted-foreground font-medium">{emptyMessage}</div>
                  {search && (
                    <button onClick={() => setSearch('')} className="text-xs text-apex-gold hover:underline mt-1">
                      Clear search
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              paginated.map(row => (
                <tr
                  key={rowKey(row)}
                  onClick={() => onRowClick?.(row)}
                  className={cn(onRowClick && 'cursor-pointer')}
                >
                  {visibleColumns.map(col => (
                    <td key={String(col.key)} className={col.className}>
                      {col.render
                        ? col.render(row)
                        : String((row as Record<string, unknown>)[String(col.key)] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t">
          <div className="text-xs text-muted-foreground">
            {filtered.length} records · Page {page} of {totalPages}
          </div>
          <div className="flex items-center gap-1">
            <button disabled={page === 1} onClick={() => setPage(1)}
              className="px-2 py-1 text-xs rounded hover:bg-muted disabled:opacity-40">«</button>
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              className="p-1.5 rounded hover:bg-muted disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
              return p <= totalPages ? (
                <button key={p} onClick={() => setPage(p)}
                  className={cn('h-7 w-7 rounded text-xs font-medium transition-colors',
                    page === p ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>
                  {p}
                </button>
              ) : null;
            })}
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
              className="p-1.5 rounded hover:bg-muted disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
            <button disabled={page === totalPages} onClick={() => setPage(totalPages)}
              className="px-2 py-1 text-xs rounded hover:bg-muted disabled:opacity-40">»</button>
          </div>
        </div>
      )}
    </div>
  );
}
