// Minimal timezone list plus helper filter. Expand as needed.
export const TIMEZONES: string[] = [
  'UTC',
  'Africa/Cairo',
  'Africa/Johannesburg',
  'America/Chicago',
  'America/Los_Angeles',
  'America/New_York',
  'America/Sao_Paulo',
  'Asia/Dubai',
  'Asia/Hong_Kong',
  'Asia/Jakarta',
  'Asia/Kolkata',
  'Asia/Manila',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Europe/Amsterdam',
  'Europe/Berlin',
  'Europe/Istanbul',
  'Europe/London',
  'Europe/Madrid',
  'Europe/Paris',
  'Pacific/Auckland',
];

export function filterTimezones(query: string): string[] {
  const q = (query || '').toLowerCase();
  if (!q) return TIMEZONES;
  return TIMEZONES.filter((tz) => tz.toLowerCase().includes(q));
}
