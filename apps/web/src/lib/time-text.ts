const relative = (
  value: number,
  unit: 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year',
  locale: string,
) =>
  new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(value, unit);

/** "in 40 seconds", "in 3 minutes". Rounds up, so nobody comes back too early. */
export function waitText(seconds: number, locale: string) {
  if (seconds < 60)
    return relative(Math.max(1, Math.ceil(seconds)), 'second', locale);
  if (seconds < 3600)
    return relative(Math.ceil(seconds / 60), 'minute', locale);
  return relative(Math.ceil(seconds / 3600), 'hour', locale);
}

/** "today", "3 days ago", "2 years ago". */
export function agoText(days: number, locale: string) {
  if (days < 1) return relative(0, 'day', locale);
  if (days < 60) return relative(-Math.round(days), 'day', locale);
  if (days < 730) return relative(-Math.round(days / 30), 'month', locale);
  return relative(-Math.round(days / 365), 'year', locale);
}
