const TZ = "Asia/Kolkata";

/** Today's date in India as YYYY-MM-DD (tokens reset daily). */
export function todayIST(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function formatTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).format(date);
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function formatDateTime(date: Date) {
  return `${formatDate(date)}, ${formatTime(date)}`;
}

export function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function daysAgo(days: number) {
  return new Date(Date.now() - days * 86_400_000);
}
