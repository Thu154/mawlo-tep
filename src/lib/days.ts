/** Whole days from today in Bangkok to an exam date written as YYYY-MM-DD. */
export function daysUntil(examDate: string, now = new Date()): number {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(now);
  return Math.round((Date.parse(examDate) - Date.parse(today)) / 86_400_000);
}

export function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
