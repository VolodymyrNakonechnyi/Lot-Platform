const money = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  maximumFractionDigits: 2,
});

const dateTime = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatMoney(value: string | number): string {
  return money.format(Number(value));
}

export function formatDate(value: string | Date): string {
  return dateTime.format(new Date(value));
}

export function timeLeft(end: string | Date, now = Date.now()): string {
  const ms = new Date(end).getTime() - now;
  if (ms <= 0) return 'ended';
  const minutes = Math.floor(ms / 60_000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `${days} d ${hours} h left`;
  if (hours > 0) return `${hours} h ${minutes % 60} min left`;
  return `${minutes} min left`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
}

export function isFuture(value: string | Date, now = Date.now()): boolean {
  return new Date(value).getTime() > now;
}
