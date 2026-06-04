'use client';
import { useState, useMemo } from 'react';
import {
  FileText, Upload, Search, Download, Eye, FolderOpen,
  File, FileSpreadsheet, Image, Lock, Tag, Plus, Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatFileSize } from '@/utils/formatters';
import { AppLayout } from '@/components/layout/AppLayout';
import type { Document, DocumentType } from '@/types';
import { useDocuments } from '@/hooks';

const DOC_TYPE_ICONS: Partial<Record<DocumentType | string, React.ElementType>> = {
  CONSTITUTION: FileText,
  MINUTES: FileText,
  FINANCIAL_STATEMENT: FileSpreadsheet,
  AUDIT_REPORT: FileText,
  KYC: Lock,
  CONTRACT: FileText,
  SHARE_CERTIFICATE: File,
  INVESTMENT_REPORT: FileSpreadsheet,
  AGM_DOCUMENT: FileText,
  LEGAL: Lock,
  POLICY: FileText,
  CORRESPONDENCE: FileText,
  OTHER: File,
};

const DOC_TYPE_COLORS: Partial<Record<DocumentType | string, string>> = {
  CONSTITUTION: 'text-apex-gold bg-apex-gold/10',
  MINUTES: 'text-blue-500 bg-blue-500/10',
  FINANCIAL_STATEMENT: 'text-emerald-500 bg-emerald-500/10',
  AUDIT_REPORT: 'text-purple-500 bg-purple-500/10',
  LEGAL: 'text-red-500 bg-red-500/10',
  SHARE_CERTIFICATE: 'text-cyan-500 bg-cyan-500/10',
  AGM_DOCUMENT: 'text-amber-500 bg-amber-500/10',
  POLICY: 'text-indigo-500 bg-indigo-500/10',
  KYC: 'text-gray-400 bg-gray-500/10',
  OTHER: 'text-muted-foreground bg-muted',
};

const MIME_ICONS: Record<string, React.ElementType> = {
  'application/pdf': FileText,
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': FileSpreadsheet,
  'image/jpeg': Image,
  'image/png': Image,
};



export default function DocumentsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const { data: documents = [], isLoading } = useDocuments();

  const filtered = useMemo(() => documents.filter((d: any) => {
    const q = search.toLowerCase();
    return (
      (!search || d.name.toLowerCase().includes(q) || (d.tags || []).some((t: string) => t.includes(q)) || d.category.toLowerCase().includes(q)) &&
      (!category || d.category === category) &&
      (!type || d.type === type)
    );
  }), [documents, search, category, type]);

  const categories = useMemo(() => [...new Set(documents.map((d: any) => d.category))], [documents]);
  const types = useMemo(() => [...new Set(documents.map((d: any) => d.type))], [documents]);

  const byCategory = useMemo(() => categories.reduce<Record<string, any[]>>((acc, cat: any) => {
    acc[cat] = filtered.filter((d: any) => d.category === cat);
    return acc;
  }, {}), [categories, filtered]);

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FolderOpen className="h-6 w-6 text-apex-gold" /> Document Repository
            </h1>
            <p className="text-muted-foreground text-sm">Secure storage for all syndicate documents and records</p>
          </div>
          <button
            onClick={() => setUploadOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light w-fit"
          >
            <Upload className="h-4 w-4" /> Upload Document
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Documents', value: documents.length, color: 'text-foreground' },
            { label: 'Categories', value: categories.length, color: 'text-apex-gold' },
            { label: 'Total Size', value: documents.reduce((sum: number, d: any) => sum + (d.file_size ?? 0), 0) > 0 ? `${(documents.reduce((sum: number, d: any) => sum + (d.file_size ?? 0), 0) / 1024 / 1024).toFixed(1)} MB` : '0 MB', color: 'text-blue-500' },
            { label: 'Latest Upload', value: documents.length > 0 ? 'Recent' : 'None', color: 'text-emerald-500' },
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
                placeholder="Search documents, tags..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <select value={category} onChange={e => setCategory(e.target.value)}
              className="px-3 py-2 rounded-lg border bg-background text-sm">
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={type} onChange={e => setType(e.target.value)}
              className="px-3 py-2 rounded-lg border bg-background text-sm">
              <option value="">All Types</option>
              {TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
            </select>
            <div className="flex gap-1 p-1 bg-muted rounded-lg">
              {(['grid', 'list'] as const).map(v => (
                <button key={v} onClick={() => setView(v)}
                  className={cn('px-3 py-1 rounded text-xs font-medium transition-colors capitalize',
                    view === v ? 'bg-background shadow' : 'text-muted-foreground')}>
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid view */}
        {view === 'grid' && (
          <div className="space-y-8">
            {CATEGORIES.map(cat => {
              const docs = byCategory[cat];
              if (!docs?.length) return null;
              return (
                <div key={cat}>
                  <div className="flex items-center gap-2 mb-4">
                    <FolderOpen className="h-4 w-4 text-apex-gold" />
                    <h2 className="font-semibold">{cat}</h2>
                    <span className="text-xs text-muted-foreground">({docs.length})</span>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {docs.map(doc => {
                      const Icon = DOC_TYPE_ICONS[doc.type] ?? FileText;
                      const MimeIcon = doc.mimeType ? (MIME_ICONS[doc.mimeType] ?? FileText) : FileText;
                      return (
                        <div key={doc.id} className="apex-card p-4 hover:shadow-md transition-shadow group cursor-pointer">
                          <div className="flex items-start justify-between mb-3">
                            <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', DOC_TYPE_COLORS[doc.type] ?? 'bg-muted text-muted-foreground')}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="p-1.5 rounded hover:bg-muted text-muted-foreground">
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                              <button className="p-1.5 rounded hover:bg-muted text-muted-foreground">
                                <Download className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <h3 className="font-medium text-sm leading-tight line-clamp-2 mb-2">{doc.name}</h3>
                          <div className="flex flex-wrap gap-1 mb-3">
                            {doc.tags.slice(0, 3).map(tag => (
                              <span key={tag} className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                                {tag}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MimeIcon className="h-3 w-3" />
                              {doc.fileSize ? formatFileSize(doc.fileSize) : '—'}
                            </span>
                            <span>{formatDate(doc.createdAt)}</span>
                          </div>
                          {doc.version > 1 && (
                            <div className="mt-2 text-[10px] text-blue-500">v{doc.version}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* List view */}
        {view === 'list' && (
          <div className="apex-card overflow-hidden">
            <table className="apex-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th className="hidden md:table-cell">Type</th>
                  <th className="hidden lg:table-cell">Category</th>
                  <th className="hidden lg:table-cell">Tags</th>
                  <th className="hidden md:table-cell">Size</th>
                  <th className="hidden md:table-cell">Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(doc => {
                  const Icon = DOC_TYPE_ICONS[doc.type] ?? FileText;
                  return (
                    <tr key={doc.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0', DOC_TYPE_COLORS[doc.type] ?? 'bg-muted')}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-sm truncate max-w-[200px]">{doc.name}</div>
                            <div className="text-xs text-muted-foreground">{doc.uploadedBy}</div>
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell">
                        <span className={cn('text-xs px-2 py-0.5 rounded-full', DOC_TYPE_COLORS[doc.type] ?? 'bg-muted')}>
                          {doc.type.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="hidden lg:table-cell text-sm text-muted-foreground">{doc.category}</td>
                      <td className="hidden lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {doc.tags.slice(0, 2).map(t => (
                            <span key={t} className="text-[10px] bg-muted px-1.5 py-0.5 rounded">{t}</span>
                          ))}
                        </div>
                      </td>
                      <td className="hidden md:table-cell text-sm text-muted-foreground">
                        {doc.fileSize ? formatFileSize(doc.fileSize) : '—'}
                      </td>
                      <td className="hidden md:table-cell text-sm text-muted-foreground">
                        {formatDate(doc.createdAt)}
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button className="p-1.5 rounded hover:bg-muted text-muted-foreground">
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button className="p-1.5 rounded hover:bg-muted text-muted-foreground">
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Upload modal */}
        {uploadOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={() => setUploadOpen(false)} />
            <div className="relative apex-card p-6 max-w-md w-full z-10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2">
                  <Upload className="h-4 w-4 text-apex-gold" /> Upload Document
                </h3>
                <button onClick={() => setUploadOpen(false)} className="text-muted-foreground hover:text-foreground text-xl">×</button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">Document Name</label>
                  <input placeholder="Enter document name" className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">Document Type</label>
                  <select className="w-full px-3 py-2 rounded-lg border bg-background text-sm">
                    {TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">Category</label>
                  <select className="w-full px-3 py-2 rounded-lg border bg-background text-sm">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">Tags (comma separated)</label>
                  <input placeholder="e.g. governance, 2026, minutes" className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>
                <div className="p-6 border-2 border-dashed rounded-xl text-center hover:border-apex-gold/50 transition-colors cursor-pointer">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <div className="text-sm font-medium">Drop files here or click to browse</div>
                  <div className="text-xs text-muted-foreground mt-1">PDF, DOCX, XLSX, CSV, JPG, PNG (max 50MB)</div>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setUploadOpen(false)} className="flex-1 py-2 rounded-lg border text-sm hover:bg-muted">Cancel</button>
                <button className="flex-1 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                  Upload
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
