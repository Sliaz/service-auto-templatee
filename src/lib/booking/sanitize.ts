/**
 * Strips control characters and normalizes whitespace in user-supplied strings
 * before persisting or rendering in confirmations/PDFs.
 */
export function sanitizeUserText(value: string, maxLength = 500): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}
