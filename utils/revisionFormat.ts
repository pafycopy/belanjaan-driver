// "b4821tkv" -> "B 4821 TKV" (huruf wilayah, angka, huruf belakang)
export function formatPlate(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const match = /^([A-Z]{0,2})(\d{0,4})([A-Z]{0,3})/.exec(clean);
  if (!match) return "";
  return [match[1], match[2], match[3]].filter(Boolean).join(" ");
}

export const PLATE_PATTERN = /^[A-Z]{1,2} \d{1,4} [A-Z]{1,3}$/;

// "21042028" -> "21/04/2028"
export function formatDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join("/");
}

export function parseDateInput(value: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  const valid =
    date.getFullYear() === Number(yyyy) &&
    date.getMonth() === Number(mm) - 1 &&
    date.getDate() === Number(dd);
  return valid ? date : null;
}

// Tanggal harus valid dan belum lewat (hari ini masih boleh)
export function isFutureOrToday(date: Date): boolean {
  const today = new Date();
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return date.getTime() >= startToday;
}
