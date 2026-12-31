export const C = {
  brand: '#1b6ef5',
  brandDark: '#142857',
  brandLight: '#eef7ff',
  bg: '#f4f7fb',
  card: '#ffffff',
  text: '#1e293b',
  sub: '#64748b',
  faint: '#94a3b8',
  border: '#e2e8f0',
  green: '#059669',
  greenBg: '#d1fae5',
  amber: '#d97706',
  amberBg: '#fef3c7',
  rose: '#e11d48',
  roseBg: '#ffe4e6',
  blue: '#2563eb',
  blueBg: '#dbeafe',
  violet: '#7c3aed',
  violetBg: '#ede9fe',
};

export const STATUS_STYLE: Record<string, { fg: string; bg: string }> = {
  draft: { fg: C.sub, bg: '#f1f5f9' },
  sent: { fg: C.blue, bg: C.blueBg },
  partial: { fg: C.amber, bg: C.amberBg },
  paid: { fg: C.green, bg: C.greenBg },
  overdue: { fg: C.rose, bg: C.roseBg },
  cancelled: { fg: C.faint, bg: '#f1f5f9' },
  trialing: { fg: C.violet, bg: C.violetBg },
  active: { fg: C.green, bg: C.greenBg },
  past_due: { fg: C.rose, bg: C.roseBg },
};

export function displayStatus(status: string, dueDate: string): string {
  if ((status === 'sent' || status === 'partial') && dueDate < new Date().toISOString().slice(0, 10)) return 'overdue';
  return status;
}
