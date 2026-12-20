const BD_MOBILE = /^01[3-9]\d{8}$/;

export function stripPhone(phone: string): string {
  return phone.replace(/[\s()-]/g, "").replace(/^\+?88(?=0)/, "");
}

export function normalizePhone(phone: string): string | null {
  const stripped = stripPhone(phone);
  return BD_MOBILE.test(stripped) ? stripped : null;
}
