import type { MealTiming } from "@/generated/prisma/enums";

export const DOSES = ["1-0-1", "1-0-0", "0-0-1", "1-1-1", "0-1-0", "1-1-0", "SOS"] as const;
export const DAY_OPTIONS = [1, 3, 5, 7, 10, 15, 30] as const;
export const FOLLOW_UPS = [
  { days: 0, label: "None" },
  { days: 3, label: "3 days" },
  { days: 5, label: "5 days" },
  { days: 7, label: "1 week" },
  { days: 15, label: "15 days" },
  { days: 30, label: "1 month" },
] as const;

export const COMPLAINTS = [
  "Fever",
  "Cold & cough",
  "Body pains",
  "Headache",
  "Stomach pain",
  "Vomiting",
  "Loose motions",
  "Acidity",
  "Breathlessness",
  "Chest pain",
  "Knee pain",
  "Back pain",
  "Injury",
  "Weakness",
  "BP check",
  "Sugar check",
  "Pregnancy check-up",
  "Follow-up",
];

export const TESTS = [
  "CBC",
  "Dengue NS1/IgM",
  "Widal",
  "Malaria",
  "Platelet count",
  "RBS",
  "HbA1c",
  "LFT",
  "RFT",
  "Lipid profile",
  "Thyroid profile",
  "Urine routine",
  "ECG",
  "X-ray",
  "Ultrasound",
];

/** Forms dispensed per unit (tablet, capsule, sachet). Everything else = 1 pack. */
const COUNTED_FORMS = new Set(["Tablet", "Capsule", "Sachet"]);

export function perDay(dose: string) {
  if (dose === "SOS") return 1;
  return dose.split("-").reduce((sum, n) => sum + (Number(n) || 0), 0);
}

export function defaultQuantity(form: string, dose: string, days: number) {
  if (!COUNTED_FORMS.has(form)) return 1;
  return Math.max(1, perDay(dose) * days);
}

const SLOT = {
  EN: ["Morning", "Afternoon", "Night"],
  TE: ["ఉదయం", "మధ్యాహ్నం", "రాత్రి"],
  HI: ["सुबह", "दोपहर", "रात"],
} as const;

const TIMING_TEXT: Record<"EN" | "TE" | "HI", Record<MealTiming, string>> = {
  EN: { AFTER_FOOD: "after food", BEFORE_FOOD: "before food", ANY: "" },
  TE: { AFTER_FOOD: "భోజనం తర్వాత", BEFORE_FOOD: "భోజనానికి ముందు", ANY: "" },
  HI: { AFTER_FOOD: "खाने के बाद", BEFORE_FOOD: "खाने से पहले", ANY: "" },
};

const DAYS_TEXT = { EN: "days", TE: "రోజులు", HI: "दिन" } as const;
const SOS_TEXT = { EN: "Only when needed", TE: "అవసరమైనప్పుడు మాత్రమే", HI: "ज़रूरत होने पर ही" } as const;

/** Plain-language instruction line for the printed prescription. */
export function instruction(lang: "EN" | "TE" | "HI", dose: string, days: number, timing: MealTiming) {
  if (dose === "SOS") return `${SOS_TEXT[lang]} · ${days} ${DAYS_TEXT[lang]}`;
  const parts = dose.split("-").map(Number);
  const slots = parts
    .map((n, i) => (n ? `${SLOT[lang][i]}${n > 1 ? ` ×${n}` : ""}` : null))
    .filter(Boolean)
    .join(" · ");
  return [slots, TIMING_TEXT[lang][timing], `${days} ${DAYS_TEXT[lang]}`].filter(Boolean).join(" · ");
}
