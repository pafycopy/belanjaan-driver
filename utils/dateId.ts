const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const toWib = (iso: string) => new Date(new Date(iso).getTime() + 7 * 60 * 60 * 1000);
const pad = (n: number) => String(n).padStart(2, "0");

// "2026-12-12T01:30:00Z" -> "12 Des 2026"
export function formatDateWib(iso: string | null): string {
  if (!iso) return "-";
  const d = toWib(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// "2026-12-12T01:30:00Z" -> "12 Des • 08:30 WIB"
export function formatDayTimeWib(iso: string | null): string {
  if (!iso) return "-";
  const d = toWib(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} • ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} WIB`;
}

export function isTodayWib(iso: string | null): boolean {
  if (!iso) return false;
  const a = toWib(iso);
  const b = toWib(new Date().toISOString());
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

// "15/08/2025" -> "Agu 2025"
export function monthYearFromInput(value: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return value;
  return `${MONTHS[Number(match[2]) - 1] ?? match[2]} ${match[3]}`;
}
