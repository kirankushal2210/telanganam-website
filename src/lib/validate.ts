// Form checks shared by checkout, order tracking and the booking form

// 10-digit Indian mobile, with or without +91 / 0; returns the 10 digits
export function normalisePhone(raw: string): string | null {
  const d = raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export const isPin = (raw: string) => /^[1-9]\d{5}$/.test(raw.trim());

// Hyderabad and its suburbs use PIN codes 500xxx–502xxx
export const isHyderabadPin = (raw: string) => /^50[0-2]\d{3}$/.test(raw.trim());

export const isEmail = (raw: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
