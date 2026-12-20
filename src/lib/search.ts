import { stripPhone } from "./phone";

/** Builds a "contains" pattern for LIKE, with %, _ and \ treated as normal characters. */
export function containsPattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, "\\$&")}%`;
}

/** The digits to look for when the text looks like (part of) a phone number, otherwise null. */
export function phoneDigits(text: string): string | null {
  const stripped = stripPhone(text);
  return /^\d+$/.test(stripped) ? stripped : null;
}
