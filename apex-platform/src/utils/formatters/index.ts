// ── Currency ──────────────────────────────────────────────────
export function formatCurrency(amount: number, currency = 'UGX'): string {
  if (currency === 'UGX') {
    return new Intl.NumberFormat('en-UG', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount) + ' UGX';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatCompactCurrency(amount: number, currency = 'UGX'): string {
  if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(2)}B ${currency}`;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(2)}M ${currency}`;
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(1)}K ${currency}`;
  return formatCurrency(amount, currency);
}

// ── Dates ─────────────────────────────────────────────────────
export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-UG', options ?? { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-UG', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(d);
}

export function formatPeriod(period: string): string {
  // "2026-05" → "May 2026"
  if (!period) return '';
  const [year, month] = period.split('-');
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString('en-UG', { month: 'long', year: 'numeric' });
}

// ── Numbers ───────────────────────────────────────────────────
export function formatNumber(n: number, decimals = 0): string {
  return new Intl.NumberFormat('en-UG', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

export function formatPercent(n: number, decimals = 1): string {
  return `${n >= 0 ? '+' : ''}${n.toFixed(decimals)}%`;
}

export function formatUnits(units: number): string {
  return `${formatNumber(units, 2)} units`;
}

// ── Status labels ─────────────────────────────────────────────
export function memberStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    APPLICANT: 'Applicant',
    UNDER_REVIEW: 'Under Review',
    PROBATIONARY: 'Probationary',
    ACTIVE: 'Active',
    SUSPENDED: 'Suspended',
    EXPELLED: 'Expelled',
    WITHDRAWN: 'Withdrawn',
    DECEASED: 'Deceased',
  };
  return labels[status] ?? status;
}

export function paymentStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    FAILED: 'Failed',
    REVERSED: 'Reversed',
    PARTIAL: 'Partial',
  };
  return labels[status] ?? status;
}

export function electionStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    DRAFT: 'Draft',
    NOMINATIONS_OPEN: 'Nominations Open',
    NOMINATIONS_CLOSED: 'Nominations Closed',
    VOTING_OPEN: 'Voting Open',
    VOTING_CLOSED: 'Voting Closed',
    COUNTING: 'Counting',
    RESULTS_DECLARED: 'Results Declared',
    APPEALED: 'Under Appeal',
    CANCELLED: 'Cancelled',
  };
  return labels[status] ?? status;
}

export function investmentCategoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    TREASURY_BOND: 'Treasury Bond',
    TREASURY_BILL: 'Treasury Bill',
    FIXED_DEPOSIT: 'Fixed Deposit',
    REAL_ESTATE_URBAN: 'Urban Real Estate',
    REAL_ESTATE_PERI_URBAN: 'Peri-Urban Real Estate',
    AGRICULTURAL_PROPERTY: 'Agricultural Property',
    AGRIBUSINESS: 'Agribusiness',
    PRIVATE_EQUITY: 'Private Equity',
    STARTUP_EQUITY: 'Startup / Equity',
    JOINT_VENTURE: 'Joint Venture',
    OTHER: 'Other',
  };
  return labels[cat] ?? cat;
}

// ── File sizes ────────────────────────────────────────────────
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ── Member number generation ──────────────────────────────────
export function generateMemberNumber(sequence: number): string {
  return `AIS-${String(sequence).padStart(4, '0')}`;
}

// ── Color helpers ─────────────────────────────────────────────
export function statusColor(status: string): string {
  const map: Record<string, string> = {
    ACTIVE: 'badge-active',
    CONFIRMED: 'badge-active',
    PASSED: 'badge-active',
    APPROVED: 'badge-active',
    RESULTS_DECLARED: 'badge-active',
    PENDING: 'badge-pending',
    UNDER_REVIEW: 'badge-pending',
    VOTING_OPEN: 'badge-pending',
    PROBATIONARY: 'badge-info',
    NOMINATIONS_OPEN: 'badge-info',
    SUSPENDED: 'badge-danger',
    EXPELLED: 'badge-danger',
    FAILED: 'badge-danger',
    REJECTED: 'badge-danger',
    CANCELLED: 'badge-inactive',
    WITHDRAWN: 'badge-inactive',
    DRAFT: 'badge-inactive',
  };
  return map[status] ?? 'badge-inactive';
}

export function categoryColor(cat: string): string {
  const map: Record<string, string> = {
    TREASURY_BOND: '#10B981',
    TREASURY_BILL: '#3B82F6',
    FIXED_DEPOSIT: '#8B5CF6',
    REAL_ESTATE_URBAN: '#F59E0B',
    REAL_ESTATE_PERI_URBAN: '#F97316',
    AGRICULTURAL_PROPERTY: '#84CC16',
    AGRIBUSINESS: '#22C55E',
    PRIVATE_EQUITY: '#EC4899',
    STARTUP_EQUITY: '#06B6D4',
    JOINT_VENTURE: '#A855F7',
    OTHER: '#6B7280',
  };
  return map[cat] ?? '#6B7280';
}
