export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string | Date): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string | Date): string {
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  OPEN: 'Open',
  APPLICATIONS_RECEIVED: 'Applications Received',
  WORKER_SELECTED: 'Worker Selected',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  DISPUTED: 'Disputed',
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
  ACCEPTED: 'Accepted',
  INVESTIGATING: 'Investigating',
  RESOLVED: 'Resolved',
  DISMISSED: 'Dismissed',
  NORMAL: 'Normal',
  URGENT: 'Urgent',
  EMERGENCY: 'Emergency',
};

export const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-slate-100 text-slate-700',
  OPEN: 'bg-blue-50 text-blue-700 border border-blue-200',
  APPLICATIONS_RECEIVED: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  WORKER_SELECTED: 'bg-amber-50 text-amber-700 border border-amber-200',
  CONFIRMED: 'bg-sky-50 text-sky-700 border border-sky-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-800 border border-amber-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border border-rose-200',
  DISPUTED: 'bg-red-50 text-red-700 border border-red-200',
  PENDING: 'bg-amber-50 text-amber-700 border border-amber-200',
  UNDER_REVIEW: 'bg-blue-50 text-blue-700 border border-blue-200',
  VERIFIED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border border-rose-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  NORMAL: 'bg-slate-100 text-slate-700',
  URGENT: 'bg-amber-100 text-amber-800',
  EMERGENCY: 'bg-rose-100 text-rose-800',
};
