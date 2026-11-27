// Form checks shared by checkout, order tracking and the booking form

// 10-digit Indian mobile, with or without +91 / 0; returns the 10 digits
export function normalisePhone(raw: string): string | null {
  const d = raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export const isPin = (raw: string) => /^[1-9]\d{5}$/.test(raw.trim());

// The lower Hyderabad delivery rate covers city PIN codes 500001–500100
// only; everything else (suburbs included) pays the Rest of India rate.
// There is no same-day delivery, so nothing promises a speed.
export const isHyderabadPin = (raw: string) => {
  const pin = raw.trim();
  if (!/^\d{6}$/.test(pin)) return false;
  const n = Number(pin);
  return n >= 500001 && n <= 500100;
};

export const isEmail = (raw: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
