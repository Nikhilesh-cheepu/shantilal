import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { roster } from "../src/data/departments";
import { hashPin } from "../src/lib/staff/pin";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const DEFAULT_PIN = process.env.SEED_DEFAULT_PIN ?? "1234";

const slug = (s: string) =>
  s
    .replace(/^Dr\.?\s*/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const medicines: [string, string][] = [
  ["Paracetamol 650 mg", "Tablet"],
  ["Paracetamol 500 mg", "Tablet"],
  ["Paracetamol syrup 250 mg/5 ml", "Syrup"],
  ["Ibuprofen 400 mg", "Tablet"],
  ["Aceclofenac 100 mg + Paracetamol 325 mg", "Tablet"],
  ["Etoricoxib 90 mg", "Tablet"],
  ["Tramadol 37.5 mg + Paracetamol 325 mg", "Tablet"],
  ["Chlorzoxazone + Paracetamol", "Tablet"],
  ["Diclofenac gel", "Gel"],
  ["Pantoprazole 40 mg", "Tablet"],
  ["Rabeprazole 20 mg + Domperidone 30 mg", "Capsule"],
  ["Ondansetron 4 mg", "Tablet"],
  ["Domperidone 10 mg", "Tablet"],
  ["Loperamide 2 mg", "Capsule"],
  ["ORS sachet", "Sachet"],
  ["Probiotic", "Capsule"],
  ["Cetirizine 10 mg", "Tablet"],
  ["Levocetirizine 5 mg", "Tablet"],
  ["Montelukast 10 mg + Levocetirizine 5 mg", "Tablet"],
  ["Ambroxol cough syrup", "Syrup"],
  ["Salbutamol inhaler", "Inhaler"],
  ["Amoxicillin + Clavulanate 625 mg", "Tablet"],
  ["Azithromycin 500 mg", "Tablet"],
  ["Cefixime 200 mg", "Tablet"],
  ["Doxycycline 100 mg", "Capsule"],
  ["Metronidazole 400 mg", "Tablet"],
  ["Ciprofloxacin 500 mg", "Tablet"],
  ["Prednisolone 10 mg", "Tablet"],
  ["Metformin 500 mg", "Tablet"],
  ["Glimepiride 1 mg", "Tablet"],
  ["Amlodipine 5 mg", "Tablet"],
  ["Telmisartan 40 mg", "Tablet"],
  ["Atorvastatin 10 mg", "Tablet"],
  ["Aspirin 75 mg", "Tablet"],
  ["Clopidogrel 75 mg", "Tablet"],
  ["Thyroxine 50 mcg", "Tablet"],
  ["Gabapentin 300 mg", "Capsule"],
  ["Multivitamin", "Tablet"],
  ["Calcium + Vitamin D3", "Tablet"],
  ["Methylcobalamin 1500 mcg", "Tablet"],
  ["Iron + Folic acid", "Tablet"],
  ["Mupirocin ointment", "Ointment"],
  ["Povidone iodine ointment", "Ointment"],
];

/** Placeholder MRP per unit in paise — the hospital sets real prices in Admin → Prices. */
function samplePrice(form: string) {
  return ({ Tablet: 300, Capsule: 500, Sachet: 2000, Syrup: 9500, Inhaler: 18000, Ointment: 8500, Gel: 9000 } as Record<string, number>)[form] ?? 5000;
}

const services: { name: string; kind: "CONSULTATION" | "LAB" | "SCAN" | "PROCEDURE" | "OTHER"; price: number }[] = [
  { name: "Registration", kind: "OTHER", price: 100 },
  { name: "Emergency consultation", kind: "CONSULTATION", price: 800 },
  { name: "CBC", kind: "LAB", price: 350 },
  { name: "Dengue NS1/IgM", kind: "LAB", price: 1200 },
  { name: "Widal", kind: "LAB", price: 300 },
  { name: "Malaria", kind: "LAB", price: 300 },
  { name: "Platelet count", kind: "LAB", price: 200 },
  { name: "RBS", kind: "LAB", price: 100 },
  { name: "HbA1c", kind: "LAB", price: 600 },
  { name: "LFT", kind: "LAB", price: 700 },
  { name: "RFT", kind: "LAB", price: 700 },
  { name: "Lipid profile", kind: "LAB", price: 700 },
  { name: "Thyroid profile", kind: "LAB", price: 600 },
  { name: "Urine routine", kind: "LAB", price: 200 },
  { name: "ECG", kind: "SCAN", price: 300 },
  { name: "X-ray", kind: "SCAN", price: 500 },
  { name: "Ultrasound", kind: "SCAN", price: 1500 },
  { name: "Dressing", kind: "PROCEDURE", price: 300 },
  { name: "Injection charge", kind: "PROCEDURE", price: 100 },
  { name: "Nebulisation", kind: "PROCEDURE", price: 250 },
  { name: "IV fluids administration", kind: "PROCEDURE", price: 500 },
  { name: "Nursing charges (per day)", kind: "OTHER", price: 500 },
  { name: "Doctor visit (IP, per visit)", kind: "CONSULTATION", price: 600 },
];

const wards = [
  { name: "General Ward", prefix: "G", beds: 10, rate: 1500 },
  { name: "Semi-private", prefix: "S", beds: 4, rate: 3000 },
  { name: "Private room", prefix: "P", beds: 4, rate: 5500 },
  { name: "ICU", prefix: "ICU-", beds: 6, rate: 9000, icu: true },
];

async function main() {
  const pinHash = hashPin(DEFAULT_PIN);

  const fixed = [
    { username: "admin", name: "Hospital Admin", role: "ADMIN" as const },
    { username: "reception", name: "Reception Desk", role: "RECEPTION" as const },
    { username: "pharmacy", name: "Pharmacy Counter", role: "PHARMACY" as const },
    { username: "lab", name: "Lab & Scans", role: "LAB" as const },
    { username: "nurse", name: "Ward Nurse Station", role: "NURSE" as const },
  ];
  for (const s of fixed) {
    await db.staff.upsert({ where: { username: s.username }, update: {}, create: { ...s, pinHash } });
  }

  for (const entry of roster) {
    for (const d of entry.doctors) {
      if (!d.qualifications) continue;
      await db.staff.upsert({
        where: { username: slug(d.name) },
        update: { credential: d.qualifications, department: entry.role },
        create: {
          username: slug(d.name),
          name: d.name,
          role: "DOCTOR",
          credential: d.qualifications,
          department: entry.role,
          fee: 50000,
          pinHash,
        },
      });
    }
  }

  for (const [name, form] of medicines) {
    const price = samplePrice(form);
    await db.medicine.upsert({
      where: { name },
      update: {},
      create: { name, form, stock: 200, lowStock: 30, price },
    });
    await db.medicine.updateMany({ where: { name, price: 0 }, data: { price } });
  }
  await db.staff.updateMany({ where: { role: "DOCTOR", fee: null }, data: { fee: 50000 } });

  for (const s of services) {
    await db.service.upsert({ where: { name: s.name }, update: {}, create: { ...s, price: s.price * 100 } });
  }

  if ((await db.ward.count()) === 0) {
    for (const [position, w] of wards.entries()) {
      await db.ward.create({
        data: {
          name: w.name,
          dailyRate: w.rate * 100,
          icu: w.icu ?? false,
          position,
          beds: { create: Array.from({ length: w.beds }, (_, i) => ({ label: `${w.prefix}${i + 1}` })) },
        },
      });
    }
  }

  const med = async (name: string) => (await db.medicine.findUniqueOrThrow({ where: { name } })).id;
  const packs = [
    {
      name: "Sample · Fever",
      items: [
        { name: "Paracetamol 650 mg", dose: "1-0-1", days: 3, timing: "AFTER_FOOD" },
        { name: "Pantoprazole 40 mg", dose: "1-0-0", days: 3, timing: "BEFORE_FOOD" },
      ],
    },
    {
      name: "Sample · Pain",
      items: [
        { name: "Aceclofenac 100 mg + Paracetamol 325 mg", dose: "1-0-1", days: 5, timing: "AFTER_FOOD" },
        { name: "Pantoprazole 40 mg", dose: "1-0-0", days: 5, timing: "BEFORE_FOOD" },
      ],
    },
  ];
  if ((await db.rxPack.count()) === 0) {
    for (const p of packs) {
      const items = await Promise.all(p.items.map(async (i) => ({ ...i, medicineId: await med(i.name) })));
      await db.rxPack.create({ data: { name: p.name, items } });
    }
  }

  const counts = await Promise.all([db.staff.count(), db.medicine.count(), db.rxPack.count(), db.service.count(), db.bed.count()]);
  console.log(
    `Seeded: ${counts[0]} staff, ${counts[1]} medicines, ${counts[2]} packs, ${counts[3]} services, ${counts[4]} beds. Default PIN: ${DEFAULT_PIN}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
