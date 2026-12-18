const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });
const inrShort = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Paise → "₹1,234.50" */
export const rupees = (paise: number) => inr.format(paise / 100);
/** Paise → "₹1,235" for dashboards. */
export const rupeesShort = (paise: number) => inrShort.format(paise / 100);

export const toPaise = (rupeeText: string | number) => Math.round(Number(rupeeText) * 100);

/** Split a GST-inclusive amount into taxable value and tax (intra-state: half CGST, half SGST). */
export function splitGst(amount: number, rate: number) {
  const taxable = Math.round((amount * 100) / (100 + rate));
  const tax = amount - taxable;
  const cgst = Math.floor(tax / 2);
  return { taxable, tax, cgst, sgst: tax - cgst };
}

/** Indian financial year label for a date, e.g. 18 Dec 2026 → "26-27". */
export function financialYear(date = new Date()) {
  const ist = new Date(date.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const start = ist.getMonth() >= 3 ? ist.getFullYear() : ist.getFullYear() - 1;
  return `${String(start).slice(2)}-${String(start + 1).slice(2)}`;
}

/** Non-ICU rooms above ₹5,000/day attract 5% GST on the whole charge; everything else in hospital care is exempt. */
export function roomGstRate(dailyRate: number, icu: boolean) {
  return !icu && dailyRate > 500000 ? 5 : 0;
}

/** Rupees in words for the invoice, e.g. "One thousand two hundred rupees only". */
export function amountInWords(paise: number) {
  const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const two = (n: number) => (n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? `-${ones[n % 10]}` : ""}`);
  const three = (n: number) =>
    n >= 100 ? `${ones[Math.floor(n / 100)]} hundred${n % 100 ? ` ${two(n % 100)}` : ""}` : two(n);
  const r = Math.floor(paise / 100);
  const p = paise % 100;
  if (r === 0 && p === 0) return "Zero rupees only";
  const parts: string[] = [];
  const crore = Math.floor(r / 1e7);
  const lakh = Math.floor((r % 1e7) / 1e5);
  const thousand = Math.floor((r % 1e5) / 1e3);
  const rest = r % 1e3;
  if (crore) parts.push(`${three(crore)} crore`);
  if (lakh) parts.push(`${two(lakh)} lakh`);
  if (thousand) parts.push(`${two(thousand)} thousand`);
  if (rest) parts.push(three(rest));
  let words = parts.join(" ");
  words = `${words ? `${words} rupees` : ""}${p ? `${words ? " and " : ""}${two(p)} paise` : ""} only`;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const PAY_MODES = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "CARD", label: "Card" },
  { value: "INSURANCE", label: "Insurance" },
  { value: "OTHER", label: "Other" },
] as const;

export function billState(total: number, paid: number, status: string) {
  if (status === "CANCELLED") return { label: "Cancelled", cls: "bg-zinc-100 text-zinc-500" };
  if (paid >= total) return { label: "Paid", cls: "bg-emerald-100 text-emerald-800" };
  return { label: `Due ${rupeesShort(total - paid)}`, cls: "bg-red-100 text-red-700" };
}
