const BD_MOBILE = /^01[3-9]\d{8}$/;

/** Removes spaces, dashes, brackets and the +88 country code. */
export function stripPhone(phone: string): string {
  return phone.replace(/[\s()-]/g, "").replace(/^\+?88(?=0)/, "");
}

/**
 * Returns a Bangladeshi mobile number as 01XXXXXXXXX, or null if it is not one.
 * One stored format means "+880 1711-000001" and "01711000001" count as duplicates.
 */
export function normalizePhone(phone: string): string | null {
  const stripped = stripPhone(phone);
  return BD_MOBILE.test(stripped) ? stripped : null;
}
