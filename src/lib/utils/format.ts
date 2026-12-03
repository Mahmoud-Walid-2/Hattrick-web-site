export function formatEGP(amount: number): string {
  return `${Math.round(amount).toLocaleString("en-US")} ج.م`;
}

export function normalizeEgyptianPhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.startsWith("20") && digits.length === 12) {
    return "0" + digits.slice(2);
  }
  return digits;
}

export function isValidEgyptianPhone(phone: string): boolean {
  const normalized = normalizeEgyptianPhone(phone);
  return /^01[0125][0-9]{8}$/.test(normalized);
}

export function slugifyArabicOrLatin(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\u0600-\u06FF\s-]/g, "")
    .replace(/\s+/g, "-");
  return cleaned || `item-${Date.now()}`;
}
