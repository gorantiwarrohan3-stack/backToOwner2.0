/** Lock-screen clock, "2:41" (12-hour, no am/pm). */
export function formatClock(at: number = Date.now()): string {
  const d = new Date(at);
  const h = d.getHours() % 12 || 12;
  return `${h}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Lock-screen date, "Monday, November 9". */
export function formatLockDate(at: number = Date.now()): string {
  return new Date(at).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/** "3h ago", "1d ago", "just now". */
export function relativeTime(at: number, now: number = Date.now()): string {
  const mins = Math.max(0, Math.round((now - at) / 60_000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
