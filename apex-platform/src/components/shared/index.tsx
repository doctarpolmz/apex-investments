'use client';
import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle, Clock, XCircle, Shield, Activity } from 'lucide-react';

// ── StatusBadge ───────────────────────────────────────────────
const STATUS_MAP: Record<string, { label: string; className: string; icon?: React.ElementType }> = {
  // Member statuses
  ACTIVE:          { label: 'Active',         className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400', icon: CheckCircle },
  PROBATIONARY:    { label: 'Probationary',   className: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',         icon: Clock },
  SUSPENDED:       { label: 'Suspended',      className: 'bg-red-500/15 text-red-600 dark:text-red-400',            icon: XCircle },
  EXPELLED:        { label: 'Expelled',       className: 'bg-red-700/15 text-red-700 dark:text-red-500',            icon: XCircle },
  WITHDRAWN:       { label: 'Withdrawn',      className: 'bg-gray-500/15 text-gray-500',                            icon: XCircle },
  UNDER_REVIEW:    { label: 'Under Review',   className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',      icon: Clock },
  APPLICANT:       { label: 'Applicant',      className: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',   icon: Clock },
  // Payment statuses
  CONFIRMED:       { label: 'Confirmed',      className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400', icon: CheckCircle },
  PENDING:         { label: 'Pending',        className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',      icon: Clock },
  FAILED:          { label: 'Failed',         className: 'bg-red-500/15 text-red-600 dark:text-red-400',            icon: XCircle },
  REVERSED:        { label: 'Reversed',       className: 'bg-orange-500/15 text-orange-600',                        icon: AlertTriangle },
  PARTIAL:         { label: 'Partial',        className: 'bg-yellow-500/15 text-yellow-600',                        icon: AlertTriangle },
  // Election statuses
  VOTING_OPEN:     { label: 'Voting Open',    className: 'bg-emerald-500/15 text-emerald-500 animate-pulse',        icon: Activity },
  VOTING_CLOSED:   { label: 'Voting Closed',  className: 'bg-gray-500/15 text-gray-500',                            icon: XCircle },
  RESULTS_DECLARED:{ label: 'Results Declared', className: 'bg-blue-500/15 text-blue-500',                          icon: CheckCircle },
  NOMINATIONS_OPEN:{ label: 'Nominations Open', className: 'bg-purple-500/15 text-purple-500',                      icon: Activity },
  DRAFT:           { label: 'Draft',          className: 'bg-gray-500/15 text-gray-400' },
  CANCELLED:       { label: 'Cancelled',      className: 'bg-red-500/15 text-red-500',                              icon: XCircle },
  // KYC
  VERIFIED:        { label: 'Verified',       className: 'bg-emerald-500/15 text-emerald-500',                      icon: Shield },
  REJECTED:        { label: 'Rejected',       className: 'bg-red-500/15 text-red-500',                              icon: XCircle },
  // Proposals
  APPROVED:        { label: 'Approved',       className: 'bg-emerald-500/15 text-emerald-500',                      icon: CheckCircle },
  SUBMITTED:       { label: 'Submitted',      className: 'bg-blue-500/15 text-blue-500',                            icon: Clock },
  OUTSTANDING:     { label: 'Outstanding',    className: 'bg-red-500/15 text-red-500',                              icon: AlertTriangle },
  WAIVED:          { label: 'Waived',         className: 'bg-gray-500/15 text-gray-400',                            icon: CheckCircle },
  PAID:            { label: 'Paid',           className: 'bg-emerald-500/15 text-emerald-500',                      icon: CheckCircle },
};

interface StatusBadgeProps {
  status: string;
  className?: string;
  showIcon?: boolean;
  size?: 'xs' | 'sm' | 'md';
  customLabel?: string;
}

export function StatusBadge({ status, className, showIcon = true, size = 'sm', customLabel }: StatusBadgeProps) {
  const config = STATUS_MAP[status] ?? { label: status.replace(/_/g, ' '), className: 'bg-muted text-muted-foreground' };
  const Icon = config.icon;
  const sizeClass = size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : size === 'md' ? 'text-sm px-3 py-1' : 'text-xs px-2 py-0.5';

  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full font-medium', sizeClass, config.className, className)}>
      {showIcon && Icon && <Icon className={cn(size === 'xs' ? 'h-2.5 w-2.5' : 'h-3 w-3')} />}
      {customLabel ?? config.label}
    </span>
  );
}

// ── ConfirmDialog ─────────────────────────────────────────────
interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'default';
  loading?: boolean;
}

export function ConfirmDialog({
  open, onClose, onConfirm, title, description,
  confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  variant = 'default', loading = false,
}: ConfirmDialogProps) {
  if (!open) return null;
  const Icon = variant === 'danger' ? XCircle : variant === 'warning' ? AlertTriangle : CheckCircle;
  const iconColor = variant === 'danger' ? 'text-red-500 bg-red-500/10' : variant === 'warning' ? 'text-amber-500 bg-amber-500/10' : 'text-apex-gold bg-apex-gold/10';
  const btnColor = variant === 'danger' ? 'bg-red-600 hover:bg-red-500' : variant === 'warning' ? 'bg-amber-600 hover:bg-amber-500' : 'bg-apex-gold hover:bg-apex-gold-light text-apex-navy';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative apex-card p-6 max-w-md w-full z-10 space-y-4 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0', iconColor)}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-base">{title}</h3>
            {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
          </div>
        </div>
        <div className="flex gap-3 pt-1">
          <button onClick={onClose} disabled={loading}
            className="flex-1 py-2.5 rounded-lg border text-sm font-medium hover:bg-muted disabled:opacity-50">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} disabled={loading}
            className={cn('flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2', btnColor)}>
            {loading && <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── LoadingSkeleton ───────────────────────────────────────────
interface SkeletonProps { className?: string }
export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn('animate-pulse rounded-md bg-muted', className)} />;
}

export function CardSkeleton() {
  return (
    <div className="apex-card p-5 space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="apex-card overflow-hidden">
      <div className="p-4 border-b">
        <Skeleton className="h-8 w-64" />
      </div>
      <table className="w-full">
        <thead className="border-b">
          <tr>{Array.from({ length: cols }).map((_, i) => (
            <th key={i} className="p-4"><Skeleton className="h-4 w-full" /></th>
          ))}</tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i} className="border-b last:border-0">
              {Array.from({ length: cols }).map((_, j) => (
                <td key={j} className="p-4"><Skeleton className={cn('h-4', j === 0 ? 'w-full' : 'w-3/4')} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="apex-card p-5 lg:col-span-2 space-y-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-48 w-full" />
        </div>
        <div className="apex-card p-5 space-y-3">
          <Skeleton className="h-5 w-32" />
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
        </div>
      </div>
    </div>
  );
}

// ── MetricCard ─────────────────────────────────────────────────
interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: number;
  changeLabel?: string;
  icon: React.ElementType;
  iconColor?: string;
  iconBg?: string;
  href?: string;
  loading?: boolean;
  trend?: 'up' | 'down' | 'neutral';
}

export function MetricCard({
  title, value, subtitle, change, changeLabel,
  icon: Icon, iconColor = 'text-apex-gold', iconBg = 'bg-apex-gold/10',
  loading = false,
}: MetricCardProps) {
  if (loading) return <CardSkeleton />;
  const isPositive = change !== undefined ? change >= 0 : null;

  return (
    <div className="apex-card p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0', iconBg)}>
          <Icon className={cn('h-5 w-5', iconColor)} />
        </div>
        {change !== undefined && (
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full',
            isPositive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500')}>
            {isPositive ? '▲' : '▼'} {Math.abs(change).toFixed(1)}%
          </span>
        )}
      </div>
      <div className="space-y-0.5">
        <div className="text-xs font-medium text-muted-foreground">{title}</div>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        {(subtitle || changeLabel) && (
          <div className="text-xs text-muted-foreground">{subtitle ?? changeLabel}</div>
        )}
      </div>
    </div>
  );
}

// ── EmptyState ─────────────────────────────────────────────────
interface EmptyStateProps {
  icon?: React.ElementType;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {Icon && <Icon className="h-12 w-12 text-muted-foreground/20 mb-4" />}
      <h3 className="font-semibold text-muted-foreground">{title}</h3>
      {description && <p className="text-sm text-muted-foreground/60 mt-1 max-w-sm">{description}</p>}
      {action && (
        <button onClick={action.onClick}
          className="mt-4 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy text-sm font-semibold hover:bg-apex-gold-light">
          {action.label}
        </button>
      )}
    </div>
  );
}

// ── PageHeader ────────────────────────────────────────────────
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  actions?: React.ReactNode;
  breadcrumb?: Array<{ label: string; href?: string }>;
}

export function PageHeader({ title, subtitle, icon: Icon, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="h-10 w-10 rounded-xl bg-apex-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Icon className="h-5 w-5 text-apex-gold" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}
