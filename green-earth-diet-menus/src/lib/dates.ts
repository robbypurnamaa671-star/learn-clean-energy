// Local-date helpers. Dates are stored as 'YYYY-MM-DD' strings in the device's local time zone.

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function isDayKey(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = parseDay(v);
  return dayKey(d) === v;
}

export function addDays(key: string, n: number): string {
  const d = parseDay(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

export function diffDays(a: string, b: string): number {
  // whole days from a to b
  const ms = parseDay(b).getTime() - parseDay(a).getTime();
  return Math.round(ms / 86400000);
}

/** Monday-based start of week. */
export function startOfWeek(key: string, weekStartsOn: 0 | 1 = 1): string {
  const d = parseDay(key);
  const day = d.getDay();
  const diff = (day - weekStartsOn + 7) % 7;
  return addDays(key, -diff);
}

export function weekDays(start: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function startOfMonth(key: string): string {
  return key.slice(0, 8) + '01';
}
export function monthKey(key: string) {
  return key.slice(0, 7);
}
export function addMonths(key: string, n: number): string {
  const d = parseDay(startOfMonth(key));
  d.setMonth(d.getMonth() + n);
  return dayKey(d);
}
export function daysInMonth(key: string): number {
  const d = parseDay(startOfMonth(key));
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

export function fmtDay(key: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) {
  return parseDay(key).toLocaleDateString(undefined, opts);
}
export function fmtMonth(key: string) {
  return parseDay(key).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}
export function fmtWeekday(key: string, style: 'short' | 'narrow' | 'long' = 'short') {
  return parseDay(key).toLocaleDateString(undefined, { weekday: style });
}

/** "Today", "Tomorrow", "Yesterday", or a short date. */
export function relativeDay(key: string, today = dayKey()) {
  const d = diffDays(today, key);
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d === -1) return 'Yesterday';
  return fmtDay(key);
}

export function fmtDateTime(ts: number) {
  return new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
export function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** ISO week key, used for weekly stats. */
export function weekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${pad(week)}`;
}
