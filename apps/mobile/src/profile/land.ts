const LAND_PATTERN = /^\d{1,5}(\.\d{1,2})?$/;

/** Land is optional. When given it must be a positive number of acres with at most two decimals. */
export function parseLandAcres(text: string): { valid: boolean; value: number | null } {
  const trimmed = text.trim();
  if (trimmed === '') return { valid: true, value: null };
  const value = Number(trimmed);
  if (!LAND_PATTERN.test(trimmed) || !(value > 0)) return { valid: false, value: null };
  return { valid: true, value };
}
