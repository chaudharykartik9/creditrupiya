export interface Emi {
  monthly: number;
  totalInterest: number;
  totalPayment: number;
}

export const LIMITS = { amount: 1_000_000_000, rate: 100, months: 480 } as const;

/** EMI = P × r × (1+r)^n / ((1+r)^n − 1), where r is the monthly rate. At 0% it is P / n. */
export function calculateEmi(amount: number, yearlyRate: number, months: number): Emi {
  const r = yearlyRate / 12 / 100;
  // expm1/log1p keep very small rates accurate.
  const monthly = r === 0 ? amount / months : (amount * r) / -Math.expm1(-months * Math.log1p(r));
  const totalPayment = monthly * months;
  return { monthly, totalInterest: r === 0 ? 0 : totalPayment - amount, totalPayment };
}

/** Reads "5,00,000", "₹ 5,00,000" or "12.5%". Returns null for anything that is not a plain number. */
export function parseNumber(text: string): number | null {
  const clean = text.replace(/[₹,%\s]/g, '');
  return /^(\d+\.?\d*|\.\d+)$/.test(clean) ? Number(clean) : null;
}

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatRupees = (value: number) => rupees.format(value);
export const formatNumber = (value: number) => new Intl.NumberFormat('en-IN').format(value);

export type Field = 'amount' | 'rate' | 'period';
export type Unit = 'years' | 'months';

/** Checks what the visitor typed. Returns either a result or a message for each field to fix. */
export function readForm(input: Record<Field, string>, unit: Unit): { result: Emi } | { errors: Partial<Record<Field, string>> } {
  const amount = parseNumber(input.amount);
  const rate = parseNumber(input.rate);
  const period = parseNumber(input.period);
  const months = period === null ? null : Math.round(unit === 'years' ? period * 12 : period);

  const errors: Partial<Record<Field, string>> = {};
  if (amount === null || amount < 1 || amount > LIMITS.amount) errors.amount = 'Enter an amount from ₹1 to ₹100 crore.';
  if (rate === null || rate > LIMITS.rate) errors.rate = `Enter a rate from 0 to ${LIMITS.rate}.`;
  if (months === null || months < 1 || months > LIMITS.months)
    errors.period = unit === 'years' ? `Enter a period of up to ${LIMITS.months / 12} years.` : `Enter 1 to ${LIMITS.months} months.`;

  if (amount === null || rate === null || months === null || Object.keys(errors).length > 0) return { errors };
  return { result: calculateEmi(amount, rate, months) };
}
