const EARLIEST_YEAR = 1900;

/** Keeps up to 8 digits and shows them as DD/MM/YYYY while the farmer types. */
export function formatDobInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/** Turns a saved ISO date into the DD/MM/YYYY shown in the form. */
export function displayDateOfBirth(iso: string | null | undefined): string {
  if (!iso) return '';
  const [year, month, day] = iso.split('-');
  if (!year || !month || !day) return '';
  return `${day}/${month}/${year}`;
}

/**
 * Date of birth is optional. When given it must be a real day, not in the future,
 * and not before 1900. The stored value is ISO (YYYY-MM-DD).
 */
export function parseDateOfBirth(text: string, today = new Date()): { valid: boolean; value: string | null } {
  const trimmed = text.trim();
  if (trimmed === '') return { valid: true, value: null };
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!match) return { valid: false, value: null };
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  const real = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!real || year < EARLIEST_YEAR || date > startOfToday) return { valid: false, value: null };
  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return { valid: true, value: iso };
}
