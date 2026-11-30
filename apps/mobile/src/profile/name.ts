const MAX_NAME_LENGTH = 64;

/** A name is trimmed. The first name is required; the last name may be left empty. */
export function parsePersonName(text: string, required: boolean): { valid: boolean; value: string | null } {
  const name = text.trim().replace(/\s+/g, ' ');
  if (name === '') return { valid: !required, value: null };
  if (name.length > MAX_NAME_LENGTH) return { valid: false, value: null };
  return { valid: true, value: name };
}
