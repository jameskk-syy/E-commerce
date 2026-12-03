/** Kenyan phone number to E.164 (+2547XXXXXXXX / +2541XXXXXXXX), the form orders store. */
export function formatKenyanPhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-\(\)]/g, "");
  if (cleaned.startsWith("+254")) return cleaned;
  if (cleaned.startsWith("254")) return `+${cleaned}`;
  if (cleaned.startsWith("0")) return `+254${cleaned.slice(1)}`;
  return `+254${cleaned}`;
}

/** True for a valid Kenyan mobile number in E.164 form. */
export function isKenyanMobile(e164: string): boolean {
  return /^\+254(7|1)\d{8}$/.test(e164);
}
