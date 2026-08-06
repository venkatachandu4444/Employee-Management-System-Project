// Date & Time Formatters
export function formatDate(date?: string | null, options?: Intl.DateTimeFormatOptions): string {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', ...options
  });
}

export function formatTime(time?: string | null): string {
  if (!time) return '—';
  // Handle "HH:mm:ss" format from backend
  const parts = time.split(':');
  const hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h = hours % 12 || 12;
  return `${h}:${minutes} ${ampm}`;
}

export function formatDateTime(datetime?: string | null): string {
  if (!datetime) return '—';
  return new Date(datetime).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit'
  });
}

export function formatDistanceToNow(datetime: string): string {
  const now = Date.now();
  const then = new Date(datetime).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatDate(datetime);
}

// Currency
export function formatCurrency(amount?: number | null, currency = 'USD'): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Numbers
export function formatNumber(num?: number | null): string {
  if (num == null) return '—';
  return new Intl.NumberFormat('en-US').format(num);
}

// Role display names
export function formatRole(role: string): string {
  return role.replace('ROLE_', '').replace(/_/g, ' ');
}

// Status display names
export function formatStatus(status: string): string {
  return status.replace(/_/g, ' ');
}

// Tenure calculation
export function calculateTenure(joiningDate: string): string {
  const start = new Date(joiningDate);
  const now = new Date();
  const years = now.getFullYear() - start.getFullYear();
  const months = now.getMonth() - start.getMonth();
  const totalMonths = years * 12 + months;
  if (totalMonths < 1) return 'Less than a month';
  if (totalMonths < 12) return `${totalMonths} month${totalMonths > 1 ? 's' : ''}`;
  const y = Math.floor(totalMonths / 12);
  const m = totalMonths % 12;
  return m > 0 ? `${y}yr ${m}mo` : `${y} year${y > 1 ? 's' : ''}`;
}

// File size
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Skills parsing
export function parseSkills(skills?: string | null): string[] {
  if (!skills) return [];
  try {
    const parsed = JSON.parse(skills);
    return Array.isArray(parsed) ? parsed : [skills];
  } catch {
    return skills.split(',').map((s) => s.trim()).filter(Boolean);
  }
}

// Get initials
export function getInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}
