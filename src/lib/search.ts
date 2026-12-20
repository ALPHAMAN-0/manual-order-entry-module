import { stripPhone } from "./phone";

export function containsPattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, "\\$&")}%`;
}

export function phoneDigits(text: string): string | null {
  const stripped = stripPhone(text);
  return /^\d+$/.test(stripped) ? stripped : null;
}
