export const formatCurrency = (amount: number | string | null | undefined): string => {
  if (amount === null || amount === undefined) return '₦0.00';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return '₦0.00';
  return `₦${num.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatDate = (dateString: string | Date | undefined | null): string => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'N/A';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const getImageUrl = (path: string | undefined | null): string => {
  if (!path) return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const baseUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
  return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const getStatusBadgeClass = (status: string): string => {
  switch (status.toUpperCase()) {
    case 'ACTIVE':
    case 'AVAILABLE':
    case 'ACCEPTED':
    case 'COMPLETED':
    case 'PAID':
    case 'APPROVED':
      return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    case 'PENDING':
    case 'RESTOCK':
    case 'REQUESTED':
      return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    case 'INACTIVE':
    case 'REJECTED':
    case 'FAILED':
    case 'OUT_OF_STOCK':
    case 'SUSPENDED':
    case 'DISCONTINUED':
      return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
    case 'CONSIGNMENT_OUT':
    case 'SALE':
    case 'RETURN':
    default:
      return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
  }
};
