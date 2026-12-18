export function formatTaka(amount: number): string {
  return `৳ ${Math.round(amount).toLocaleString('en-US')}`;
}

export function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('8801') && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
}

export function formatPhoneDisplay(phone?: string): string {
  const normalized = normalizeBdPhone(phone || '');
  if (/^01[3-9][0-9]{8}$/.test(normalized)) {
    return `${normalized.slice(0, 5)}-${normalized.slice(5)}`;
  }
  return phone?.trim() || '01840-955009';
}

export function toTelHref(phone?: string): string {
  const normalized = normalizeBdPhone(phone || '');
  if (/^01[3-9][0-9]{8}$/.test(normalized)) {
    return `tel:+88${normalized}`;
  }
  return 'tel:+8801840955009';
}

export function isValidBdPhone(phone: string): boolean {
  return /^01[3-9][0-9]{8}$/.test(normalizeBdPhone(phone));
}

export function toWhatsappIntl(phone: string): string {
  const normalized = normalizeBdPhone(phone);
  if (normalized.startsWith('01')) {
    return `88${normalized}`;
  }
  return phone.replace(/\D/g, '') || '8801840955009';
}

export function buildWhatsappUrl(whatsappNumber: string, message: string): string {
  const intl = toWhatsappIntl(whatsappNumber);
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function isConfiguredPaymentNumber(val?: string): boolean {
  const trimmed = (val || '').trim();
  if (trimmed.length < 5) return false;
  if (trimmed.includes('অ্যাডমিন') || trimmed.includes('সেট করুন')) return false;
  return true;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100);
}

export function generateOrderNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `JSM-${yy}${mm}${dd}-${rand}`;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvBody = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatTimestamp(ts: unknown): string {
  if (!ts) return '—';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  if (ts instanceof Date) {
    return ts.toLocaleString('en-GB');
  }
  return '—';
}

export function isTodayTimestamp(ts: unknown): boolean {
  if (!ts) return false;
  let d: Date | null = null;
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    d = (ts as { toDate: () => Date }).toDate();
  } else if (ts instanceof Date) {
    d = ts;
  }
  if (!d) return false;
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}
