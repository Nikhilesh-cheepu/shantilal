/**
 * Official Shantilal Hospital roster — 21 departments, used verbatim from
 * `DOCTORS-AND-DEPARTMENTS.md` (extracted from doctors-roster-banner.jpg).
 *
 * Roster entries (21) link to landing pages (17). A few specialties share a page:
 *  - Urologist + Medical GI + Surgical GI  -> /departments/gastroenterology-urology
 *  - Radiology + Pathologist + Physiotherapy -> /departments/diagnostics-physiotherapy
 */

export type IconName =
  | "bone"
  | "stethoscope"
  | "baby"
  | "syringe"
  | "child"
  | "scalpel"
  | "scope"
  | "wind"
  | "heart"
  | "brain"
  | "droplets"
  | "kidney"
  | "ribbon"
  | "sparkles"
  | "scan"
  | "microscope"
  | "dumbbell"
  | "pill";

export type Doctor = {
  slug: string;
  name: string;
  qualifications: string;
};

export type RosterEntry = {
  n: number;
  role: string;
  /** Landing page this roster entry belongs to. */
  pageSlug: string;
  icon: IconName;
  /** schema.org MedicalSpecialty enumeration member(s). */
  schemaSpecialty: string[];
  blurb: string;
  doctors: { name: string; qualifications: string }[];
};

export type Faq = { q: string; a: string };

export type DepartmentPage = {
  slug: string;
  title: string;
  /** Short label for nav/cards. */
  label: string;
  icon: IconName;
  featured?: boolean;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  headline: string;
  intro: string;
  symptoms: string[];
  procedures: string[];
  faqs: Faq[];
};

export const roster: RosterEntry[] = [
  {
    n: 1,
    role: "Orthopaedics",
    pageSlug: "orthopaedics",
    icon: "bone",
    schemaSpecialty: ["Musculoskeletal", "Surgical"],
    blurb: "Fractures, hip & knee replacement, sports and trauma care.",
    doctors: [
      { name: "Dr. Anish Kumar Jain", qualifications: "MBBS, D.Ortho" },
      { name: "Dr. Vamsi Krishna Reddy", qualifications: "MBBS, MS, DNB" },
    ],
  },
  {
    n: 2,
    role: "Physician & Diabetologist",
    pageSlug: "general-medicine-fever",
    icon: "stethoscope",
    schemaSpecialty: ["PrimaryCare", "Endocrine"],
    blurb: "Fever, dengue, infections, diabetes and adult general medicine.",
    doctors: [
      { name: "Dr. C. Jyothi", qualifications: "MBBS, DNB" },
      { name: "Dr. Devasani Srinivasa", qualifications: "MBBS, MD" },
    ],
  },
  {
    n: 3,
    role: "Obstetrician & Gynaecologist",
    pageSlug: "gynaecology-delivery",
    icon: "baby",
    schemaSpecialty: ["Obstetric", "Gynecologic"],
    blurb: "Antenatal care, normal & painless delivery, women's health.",
    doctors: [{ name: "Dr. M. Mounika", qualifications: "MBBS, DNB" }],
  },
  {
    n: 4,
    role: "Anaesthesia & Critical Care",
    pageSlug: "anaesthesia-critical-care",
    icon: "syringe",
    schemaSpecialty: ["Anesthesia"],
    blurb: "Safe anaesthesia for every surgery and 24/7 ICU care.",
    doctors: [
      { name: "Dr. Vamsi Nagendra", qualifications: "MBBS, DA, DNB" },
      { name: "Dr. P. Nikhileshwar", qualifications: "MBBS, DA, DNB" },
    ],
  },
  {
    n: 5,
    role: "Paediatrician",
    pageSlug: "paediatrics",
    icon: "child",
    schemaSpecialty: ["Pediatric"],
    blurb: "Newborn to adolescent care, vaccination, fever and infections.",
    doctors: [{ name: "Dr. D. Kamala", qualifications: "MBBS, DCH" }],
  },
  {
    n: 6,
    role: "General Surgeon",
    pageSlug: "general-surgery",
    icon: "scalpel",
    schemaSpecialty: ["Surgical"],
    blurb: "Hernia, appendix, gallbladder, thyroid and wound surgery.",
    doctors: [{ name: "Dr. Manish Kumar", qualifications: "MBBS, MS" }],
  },
  {
    n: 7,
    role: "Laparoscopic Surgeon",
    pageSlug: "laparoscopic-surgery",
    icon: "scope",
    schemaSpecialty: ["Surgical"],
    blurb: "Keyhole surgery with smaller cuts and faster recovery.",
    doctors: [{ name: "Dr. Sandeep Kumar", qualifications: "MBBS, DNB" }],
  },
  {
    n: 8,
    role: "Pulmonologist",
    pageSlug: "pulmonology",
    icon: "wind",
    schemaSpecialty: ["Pulmonary"],
    blurb: "Asthma, COPD, chest infections and breathing problems.",
    doctors: [{ name: "Dr. Md. Sameer", qualifications: "MBBS, MD" }],
  },
  {
    n: 9,
    role: "Cardiologist",
    pageSlug: "cardiology",
    icon: "heart",
    schemaSpecialty: ["Cardiovascular"],
    blurb: "Chest pain, blood pressure, ECG/echo and heart-health care.",
    doctors: [
      { name: "Dr. Rajeev Garg", qualifications: "MBBS, MD, DNB" },
      { name: "Dr. Venu Gopal", qualifications: "MBBS, PGDCC" },
    ],
  },
  {
    n: 10,
    role: "Psychiatrist",
    pageSlug: "psychiatry",
    icon: "brain",
    schemaSpecialty: ["Psychiatric"],
    blurb: "Confidential care for anxiety, depression, sleep and stress.",
    doctors: [{ name: "Dr. Ajit Mogalgiddi", qualifications: "MBBS, MD" }],
  },
  {
    n: 11,
    role: "Urologist",
    pageSlug: "gastroenterology-urology",
    icon: "droplets",
    schemaSpecialty: ["Urologic"],
    blurb: "Kidney stones, prostate, urinary infections and urological surgery.",
    doctors: [{ name: "Dr. Karthik Maripeddi", qualifications: "MBBS, MS, Mch" }],
  },
  {
    n: 12,
    role: "Nephrologist",
    pageSlug: "nephrology",
    icon: "kidney",
    schemaSpecialty: ["Renal"],
    blurb: "Kidney disease, dialysis guidance and hypertension-related care.",
    doctors: [{ name: "Dr. P. Hari Prasad", qualifications: "MBBS, MD, DM" }],
  },
  {
    n: 13,
    role: "Neurologist",
    pageSlug: "neurology",
    icon: "brain",
    schemaSpecialty: ["Neurologic"],
    blurb: "Stroke, seizures, headache, neuropathy and memory concerns.",
    doctors: [{ name: "Dr. Abhinay Kumar Gattu", qualifications: "MBBS, DNB, DNB" }],
  },
  {
    n: 14,
    role: "Medical Oncologist",
    pageSlug: "medical-oncology",
    icon: "ribbon",
    schemaSpecialty: ["Oncologic"],
    blurb: "Cancer evaluation, medical treatment planning and follow-up.",
    doctors: [{ name: "Dr. Srinath Bharadwaj", qualifications: "MBBS, MD, DM" }],
  },
  {
    n: 15,
    role: "Surgical Oncologist",
    pageSlug: "surgical-oncology",
    icon: "ribbon",
    schemaSpecialty: ["Oncologic", "Surgical"],
    blurb: "Surgical evaluation and treatment planning for cancers.",
    doctors: [{ name: "Dr. Ramchandra Nagaraju Chavali", qualifications: "MBBS, MD, DNB" }],
  },
  {
    n: 16,
    role: "Medical Gastroenterologist",
    pageSlug: "gastroenterology-urology",
    icon: "pill",
    schemaSpecialty: ["Gastroenterologic"],
    blurb: "Liver, stomach and bowel conditions, gastroenteritis and endoscopy.",
    doctors: [
      { name: "Dr. Ramana Macharla", qualifications: "MBBS, MD, DM" },
      { name: "Dr. Sivananda Reddy", qualifications: "MBBS, MD, DM" },
    ],
  },
  {
    n: 17,
    role: "Surgical Gastroenterologist",
    pageSlug: "gastroenterology-urology",
    icon: "scalpel",
    schemaSpecialty: ["Gastroenterologic", "Surgical"],
    blurb: "Surgery of the stomach, liver, pancreas and intestines.",
    doctors: [{ name: "Dr. Kiran Kumar Yelkur", qualifications: "MBBS, MS, FMBS, FMAS" }],
  },
  {
    n: 18,
    role: "Plastic Surgeon",
    pageSlug: "plastic-surgery",
    icon: "sparkles",
    schemaSpecialty: ["PlasticSurgery"],
    blurb: "Reconstructive, hand, burns and cosmetic surgery.",
    doctors: [{ name: "Dr. Pranav Reddy", qualifications: "MBBS, MS, Mch" }],
  },
  {
    n: 19,
    role: "Radiology",
    pageSlug: "diagnostics-physiotherapy",
    icon: "scan",
    schemaSpecialty: ["Radiography"],
    blurb: "In-house imaging and expert reporting for faster diagnosis.",
    doctors: [{ name: "Dr. Kanuri Lalithya", qualifications: "MBBS, DMRD" }],
  },
  {
    n: 20,
    role: "Pathologist",
    pageSlug: "diagnostics-physiotherapy",
    icon: "microscope",
    schemaSpecialty: ["Pathology"],
    blurb: "In-house laboratory testing with doctor-reviewed reports.",
    doctors: [{ name: "Dr. Soumya Vellanki", qualifications: "MBBS, MD" }],
  },
  {
    n: 21,
    role: "Physiotherapy",
    pageSlug: "diagnostics-physiotherapy",
    icon: "dumbbell",
    schemaSpecialty: ["Physiotherapy"],
    blurb: "In-house rehabilitation after surgery, fractures and injuries.",
    doctors: [{ name: "In-House Physiotherapy Department", qualifications: "" }],
  },
];

export const pages: DepartmentPage[] = [
  {
    slug: "orthopaedics",
    title: "Orthopaedics, Fracture & Joint Replacement",
    label: "Orthopaedics",
    icon: "bone",
    featured: true,
    metaTitle: "Orthopaedic Doctor in Bagh Amberpet | Fracture & Knee Replacement Hyderabad",
    metaDescription:
      "Orthopaedic surgeons at Shantilal Hospital, Bagh Amberpet, Hyderabad — fracture surgery, hip & knee replacement (TKR) and 24/7 trauma care. Call now.",
    keywords: [
      "orthopedic doctor Bagh Amberpet",
      "knee replacement Hyderabad",
      "hip fracture surgery Hyderabad",
      "fracture treatment Amberpet",
    ],
    headline: "Bone, joint & trauma care — available 24/7.",
    intro:
      "From a sudden fracture at 2 AM to planned knee replacement, our orthopaedic team led by Dr. Anish Kumar Jain and Dr. Vamsi Krishna Reddy examines, explains the problem clearly and recommends surgery only when it is needed. In-house X-ray, operation theatre and physiotherapy keep your whole treatment under one roof.",
    symptoms: [
      "Fractures after a fall, road accident or sports injury",
      "Severe hip pain or inability to bear weight",
      "Chronic knee pain, swelling or stiffness (arthritis)",
      "Wrist, ankle and hand injuries",
      "Back and neck pain with limited movement",
      "Joint dislocations and ligament injuries",
    ],
    procedures: [
      "Fracture fixation and trauma surgery",
      "Hip fracture surgery",
      "Total Knee Replacement (TKR)",
      "Patella and ligament-related surgery",
      "Splinting, casting and wound care",
      "Post-operative physiotherapy and rehabilitation",
    ],
    faqs: [
      {
        q: "Is there an orthopaedic surgeon available for emergencies at night?",
        a: "Shantilal Hospital is open 24 hours with emergency, X-ray and operation theatre facilities. Call us on the helpline before you leave so the team can be ready for you.",
      },
      {
        q: "How do I know if I need knee replacement?",
        a: "Persistent pain that limits walking, stairs or sleep despite medicines and physiotherapy may need evaluation. Our orthopaedic surgeons examine you, review X-rays and explain all options, including non-surgical ones.",
      },
      {
        q: "Do you offer physiotherapy after orthopaedic surgery?",
        a: "Yes. An in-house physiotherapy department supports your recovery after fractures and joint surgery.",
      },
    ],
  },
  {
    slug: "general-medicine-fever",
    title: "General Medicine, Fever & Diabetes Care",
    label: "General Medicine & Fever",
    icon: "stethoscope",
    featured: true,
    metaTitle: "Fever, Dengue & Diabetes Doctor in Amberpet | Physician Hyderabad",
    metaDescription:
      "Physicians & diabetologists at Shantilal Hospital, Bagh Amberpet — dengue and fever care, infections, diabetes and adult medicine, open 24/7.",
    keywords: [
      "dengue fever hospital Hyderabad",
      "physician Bagh Amberpet",
      "diabetologist Amberpet",
      "fever treatment Hyderabad 24 hour",
    ],
    headline: "Fever, dengue and everyday medical care, any hour.",
    intro:
      "Our physicians and diabetologists, Dr. C. Jyothi and Dr. Devasani Srinivasa, look after high fevers, dengue, typhoid, infections, diabetes, blood pressure and age-related health problems. Admission, monitoring and nursing care are available round the clock.",
    symptoms: [
      "High or persistent fever with body aches",
      "Dengue symptoms and falling platelet counts",
      "Weakness, loss of appetite or dehydration",
      "Uncontrolled sugar levels, thirst or frequent urination",
      "High blood pressure, dizziness or headaches",
      "Confusion or weakness in elderly patients",
    ],
    procedures: [
      "Fever and infection work-up with in-house diagnostics",
      "Dengue and typhoid monitoring and inpatient care",
      "Diabetes management and follow-up",
      "Hypertension and lifestyle-disease management",
      "IV therapy and observation admission",
      "Geriatric health evaluation",
    ],
    faqs: [
      {
        q: "When should I admit a family member with dengue?",
        a: "Severe weakness, persistent vomiting, bleeding, drowsiness or a falling platelet count are warning signs. Visit our 24/7 emergency or call us so a doctor can assess and advise on admission.",
      },
      {
        q: "Are blood tests done in the hospital?",
        a: "Yes, pathology and diagnostics are in-house so reports reach your doctor quickly.",
      },
      {
        q: "Do you treat diabetes long term?",
        a: "Our physician-diabetologists provide consultation and regular follow-up. Please bring earlier reports and medicines to your visit.",
      },
    ],
  },
  {
    slug: "gynaecology-delivery",
    title: "Gynaecology, Normal & Painless Delivery",
    label: "Gynaecology & Delivery",
    icon: "baby",
    featured: true,
    metaTitle: "Normal & Painless Delivery in Amberpet | Gynaecologist Hyderabad",
    metaDescription:
      "Dr. M. Mounika at Shantilal Hospital, Bagh Amberpet — antenatal care, normal & painless delivery with epidural analgesia, gynaecology emergencies 24/7.",
    keywords: [
      "normal painless delivery Amberpet",
      "gynaecologist Bagh Amberpet",
      "maternity hospital Amberpet",
      "pregnancy emergency Hyderabad",
    ],
    headline: "Supportive, patient-first maternity care.",
    intro:
      "Dr. M. Mounika and the maternity team encourage normal delivery wherever it is safe and offer painless normal delivery with epidural analgesia to make childbirth more comfortable. Our 24/7 theatre and anaesthesia team are ready if a situation changes.",
    symptoms: [
      "Pregnancy check-ups and antenatal care",
      "Labour pain or leaking of fluid",
      "Heavy bleeding or severe abdominal pain",
      "Irregular, painful or heavy periods",
      "Fertility and hormonal concerns",
      "Post-delivery recovery concerns",
    ],
    procedures: [
      "Normal delivery",
      "Painless normal delivery with epidural analgesia",
      "Caesarean section when medically required",
      "Antenatal check-ups and scans",
      "Gynaecological surgery",
      "Emergency obstetric and gynaecology care",
    ],
    faqs: [
      {
        q: "Do you offer painless normal delivery?",
        a: "Yes. Painless normal delivery with epidural analgesia is available, subject to your doctor's clinical assessment.",
      },
      {
        q: "Can I come in an obstetric emergency at night?",
        a: "Yes. The hospital operates 24/7. Call ahead if possible so the team is ready when you arrive.",
      },
      {
        q: "Will the doctor suggest unnecessary tests or surgery?",
        a: "Our philosophy is honest, timely care — investigations and procedures only where they are clinically needed, with the plan and costs explained upfront.",
      },
    ],
  },
  {
    slug: "anaesthesia-critical-care",
    title: "Anaesthesia & Critical Care (ICU)",
    label: "Anaesthesia & Critical Care",
    icon: "syringe",
    metaTitle: "ICU & Critical Care in Bagh Amberpet | Anaesthesia Hyderabad",
    metaDescription:
      "24/7 ICU, critical care and anaesthesia at Shantilal Hospital, Bagh Amberpet, Hyderabad, with experienced anaesthetists for every surgery.",
    keywords: ["ICU hospital Amberpet", "critical care Hyderabad", "24 hour ICU Shivam Road"],
    headline: "Safe anaesthesia and 24/7 intensive care.",
    intro:
      "Dr. Vamsi Nagendra and Dr. P. Nikhileshwar run anaesthesia for all surgeries and look after critically ill patients in the ICU. Pre-operative assessment, close monitoring and pain control are part of every plan.",
    symptoms: [
      "Serious infections needing close monitoring",
      "Breathing difficulty requiring support",
      "Post-surgical monitoring",
      "Trauma patients needing stabilisation",
      "Severe dehydration or low blood pressure",
      "Unconsciousness or altered awareness",
    ],
    procedures: [
      "General, regional and spinal anaesthesia",
      "Epidural analgesia for painless delivery",
      "Pre-anaesthetic check-up",
      "ICU monitoring and stabilisation",
      "Post-operative pain management",
      "Emergency resuscitation",
    ],
    faqs: [
      {
        q: "Is the ICU open round the clock?",
        a: "Yes, critical care is available 24/7 along with emergency and operation theatre services.",
      },
      {
        q: "Will I meet the anaesthetist before surgery?",
        a: "Yes. A pre-anaesthetic evaluation is done for planned surgeries so the safest approach is chosen for you.",
      },
    ],
  },
  {
    slug: "paediatrics",
    title: "Paediatrics — Child & Newborn Care",
    label: "Paediatrics",
    icon: "child",
    featured: true,
    metaTitle: "Child Specialist in Bagh Amberpet | Paediatrician Hyderabad 24/7",
    metaDescription:
      "Paediatrician Dr. D. Kamala at Shantilal Hospital, Bagh Amberpet — child fever, dengue, infections, minor injuries and newborn care, 24/7 emergency.",
    keywords: ["paediatrician Bagh Amberpet", "child specialist Amberpet", "children hospital near Nallakunta"],
    headline: "Gentle, attentive care for your child.",
    intro:
      "Dr. D. Kamala provides care for newborns, infants and children — from fever and infections to dengue monitoring and minor injury management. Parents are involved at every step, and emergencies are seen around the clock.",
    symptoms: [
      "Fever, cold, cough or vomiting",
      "Dengue or typhoid in children",
      "Minor injuries needing stitches",
      "Poor feeding or slow weight gain",
      "Breathing difficulty or wheezing",
      "Newborn jaundice and routine newborn care",
    ],
    procedures: [
      "Child health check-ups and vaccination guidance",
      "Management of childhood infections",
      "Inpatient care for children",
      "Minor procedures and suturing",
      "Newborn care",
      "Growth and nutrition counselling",
    ],
    faqs: [
      {
        q: "Can I bring my child at night with a high fever?",
        a: "Yes. Emergency care is available 24/7. Please call ahead if you can.",
      },
      {
        q: "Do you treat children with injuries that need stitches?",
        a: "Yes — our doctors treat minor injuries and suturing with care and appropriate comfort measures.",
      },
    ],
  },
  {
    slug: "general-surgery",
    title: "General Surgery",
    label: "General Surgery",
    icon: "scalpel",
    metaTitle: "General Surgeon in Bagh Amberpet | Hernia, Appendix, Gallbladder Surgery",
    metaDescription:
      "General surgery at Shantilal Hospital, Bagh Amberpet — hernia, appendix, gallbladder, thyroid and emergency abdominal surgery, 24/7 operation theatre.",
    keywords: ["general surgeon Amberpet", "hernia surgery Hyderabad", "appendix surgery Hyderabad"],
    headline: "Planned and emergency surgery, done carefully.",
    intro:
      "Dr. Manish Kumar handles common and emergency surgical problems. You get a clear explanation of whether surgery is needed, what it involves and what recovery looks like — in an operation theatre that runs 24/7.",
    symptoms: [
      "Sudden severe abdominal pain",
      "Lumps or swellings (hernia, cysts)",
      "Thyroid swelling",
      "Non-healing wounds or abscesses",
      "Piles, fissures and related problems",
      "Gallstone pain",
    ],
    procedures: [
      "Hernia repair",
      "Appendectomy",
      "Gallbladder surgery",
      "Thyroid surgery",
      "Abscess drainage and wound care",
      "Emergency abdominal surgery",
    ],
    faqs: [
      {
        q: "Do you handle surgical emergencies at night?",
        a: "Yes, the operation theatre and emergency team are available 24/7.",
      },
      {
        q: "Will I be told the cost beforehand?",
        a: "We aim for transparent budgets and honest recommendations. Ask our team for an estimate during consultation.",
      },
    ],
  },
  {
    slug: "laparoscopic-surgery",
    title: "Laparoscopic (Keyhole) Surgery",
    label: "Laparoscopic Surgery",
    icon: "scope",
    featured: true,
    metaTitle: "Laparoscopic Surgery in Amberpet, Hyderabad | Keyhole Surgeon",
    metaDescription:
      "Laparoscopic (keyhole) surgery at Shantilal Hospital, Bagh Amberpet — gallbladder, appendix, hernia and more with smaller cuts and faster recovery.",
    keywords: ["laparoscopic surgery Amberpet", "keyhole surgery Hyderabad", "laparoscopic gallbladder surgery Hyderabad"],
    headline: "Smaller cuts. Faster recovery.",
    intro:
      "Dr. Sandeep Kumar performs minimally invasive surgery wherever it is suitable, so most patients experience less pain, smaller scars and an earlier return to routine. Your surgeon explains whether keyhole surgery is the right choice for you.",
    symptoms: [
      "Gallstones and recurring upper abdominal pain",
      "Hernia bulge in the groin or abdomen",
      "Appendicitis symptoms",
      "Ovarian cysts or gynaecological conditions",
      "Reflux and related problems",
      "Abdominal pain needing diagnostic evaluation",
    ],
    procedures: [
      "Laparoscopic cholecystectomy (gallbladder)",
      "Laparoscopic appendectomy",
      "Laparoscopic hernia repair",
      "Diagnostic laparoscopy",
      "Other minimally invasive abdominal procedures",
    ],
    faqs: [
      {
        q: "How long is the hospital stay after laparoscopic surgery?",
        a: "It depends on the procedure and your health; many patients go home sooner than with open surgery. Your surgeon will advise you.",
      },
      {
        q: "Is every surgery possible laparoscopically?",
        a: "No. Suitability depends on your condition and clinical findings — your surgeon will recommend the safest approach.",
      },
    ],
  },
  {
    slug: "pulmonology",
    title: "Pulmonology — Lung & Breathing Care",
    label: "Pulmonology",
    icon: "wind",
    metaTitle: "Chest Physician in Bagh Amberpet | Pulmonologist Hyderabad",
    metaDescription:
      "Pulmonologist Dr. Md. Sameer at Shantilal Hospital, Bagh Amberpet — asthma, COPD, chest infection, cough and breathlessness care.",
    keywords: ["pulmonologist Amberpet", "chest specialist Hyderabad", "asthma treatment Amberpet"],
    headline: "Breathe easier with the right diagnosis.",
    intro:
      "Dr. Md. Sameer evaluates and treats breathing problems — from long-standing cough and asthma to chest infections and COPD — with in-house X-ray and lab support.",
    symptoms: [
      "Cough lasting more than two weeks",
      "Breathlessness or wheezing",
      "Chest tightness or pain on breathing",
      "Recurrent chest infections",
      "Snoring with disturbed sleep",
      "Coughing up blood (seek emergency care)",
    ],
    procedures: [
      "Lung function assessment",
      "Asthma and COPD management",
      "Pneumonia and chest infection treatment",
      "Oxygen and nebulisation support",
      "Inpatient respiratory care",
    ],
    faqs: [
      {
        q: "When is breathlessness an emergency?",
        a: "Sudden severe breathlessness, blue lips, chest pain or confusion needs immediate care. Come to our 24/7 emergency or call us.",
      },
      {
        q: "Do I need to bring old reports?",
        a: "Yes, earlier X-rays, prescriptions and test reports help the doctor make a better decision.",
      },
    ],
  },
  {
    slug: "cardiology",
    title: "Cardiology — Heart Care",
    label: "Cardiology",
    icon: "heart",
    featured: true,
    metaTitle: "Cardiologist in Bagh Amberpet | Heart Specialist Hyderabad 24/7",
    metaDescription:
      "Cardiologists Dr. Rajeev Garg and Dr. Venu Gopal at Shantilal Hospital, Bagh Amberpet — chest pain, ECG, hypertension and heart-health care with 24/7 emergency.",
    keywords: ["cardiologist Bagh Amberpet", "heart specialist Nallakunta", "chest pain emergency Hyderabad"],
    headline: "Chest pain? Don't wait — we're open 24/7.",
    intro:
      "Dr. Rajeev Garg and Dr. Venu Gopal assess chest pain, palpitations, blood pressure and heart disease, with ECG and diagnostics on site and emergency care at any hour.",
    symptoms: [
      "Chest pain, pressure or heaviness",
      "Palpitations or irregular heartbeat",
      "Breathlessness on exertion",
      "Dizziness or fainting",
      "High blood pressure",
      "Swelling in the feet",
    ],
    procedures: [
      "ECG and cardiac evaluation",
      "Echocardiography and diagnostic tests",
      "Hypertension and heart-failure management",
      "Emergency stabilisation for suspected heart attack",
      "Preventive heart-health consultation",
    ],
    faqs: [
      {
        q: "What should I do if I think someone is having a heart attack?",
        a: "Call us immediately on our helpline and bring the patient to the emergency department. Do not delay or drive the patient yourself if you can get help.",
      },
      {
        q: "Is a cardiologist available at night?",
        a: "Emergency care is available 24/7. Specialist visiting hours may vary — please call to confirm.",
      },
    ],
  },
  {
    slug: "psychiatry",
    title: "Psychiatry & Mental Wellbeing",
    label: "Psychiatry",
    icon: "brain",
    metaTitle: "Psychiatrist in Bagh Amberpet | Mental Health Hyderabad",
    metaDescription:
      "Confidential psychiatric care with Dr. Ajit Mogalgiddi at Shantilal Hospital, Bagh Amberpet — anxiety, depression, sleep problems and stress.",
    keywords: ["psychiatrist Amberpet", "depression treatment Hyderabad", "anxiety doctor Nallakunta"],
    headline: "Private, respectful mental-health care.",
    intro:
      "Dr. Ajit Mogalgiddi provides confidential consultations for anxiety, depression, sleep disturbance, stress and other mental-health concerns in a calm, non-judgemental setting.",
    symptoms: [
      "Persistent low mood or loss of interest",
      "Anxiety, panic or constant worry",
      "Sleep problems",
      "Stress, anger or mood swings",
      "Substance-use concerns",
      "Confusion or memory concerns in the elderly",
    ],
    procedures: [
      "Psychiatric evaluation and counselling",
      "Medication management",
      "Follow-up and care planning",
      "Family guidance",
    ],
    faqs: [
      {
        q: "Is my consultation confidential?",
        a: "Yes. Your information is treated with strict confidentiality.",
      },
      {
        q: "Can I bring a family member?",
        a: "Yes, family members are welcome and often helpful, especially for elderly patients.",
      },
    ],
  },
  {
    slug: "gastroenterology-urology",
    title: "Gastroenterology & Urology",
    label: "Gastroenterology & Urology",
    icon: "pill",
    featured: false,
    metaTitle: "Gastroenterologist & Urologist in Bagh Amberpet | Hyderabad",
    metaDescription:
      "Medical & surgical gastroenterology and urology at Shantilal Hospital, Bagh Amberpet — liver, stomach, bowel, kidney stone and prostate care.",
    keywords: ["gastroenterologist Amberpet", "urologist Bagh Amberpet", "kidney stone treatment Hyderabad"],
    headline: "Digestive, liver and urological care under one roof.",
    intro:
      "Our team brings together medical gastroenterologists (Dr. Ramana Macharla, Dr. Sivananda Reddy), a surgical gastroenterologist (Dr. Kiran Kumar Yelkur) and a urologist (Dr. Karthik Maripeddi) so that diagnosis and treatment — medical or surgical — are coordinated.",
    symptoms: [
      "Acute gastroenteritis, vomiting or loose motions",
      "Persistent acidity, reflux or abdominal pain",
      "Jaundice or liver problems",
      "Blood in stool or black stools",
      "Kidney stone pain or blood in urine",
      "Burning urination or prostate-related symptoms",
    ],
    procedures: [
      "Gastroenterology consultation and diagnostic evaluation",
      "Liver and pancreas care",
      "Surgery of the stomach, liver, pancreas and intestines",
      "Kidney stone evaluation and treatment",
      "Urological surgery",
      "Treatment of urinary infections",
    ],
    faqs: [
      {
        q: "Who should I see for severe stomach pain?",
        a: "Call us or visit emergency; the doctor on duty will assess you and involve the right specialist.",
      },
      {
        q: "Do you treat kidney stones?",
        a: "Our urologist evaluates and treats kidney stones. Treatment depends on the size and position of the stone.",
      },
    ],
  },
  {
    slug: "nephrology",
    title: "Nephrology — Kidney Care",
    label: "Nephrology",
    icon: "kidney",
    metaTitle: "Nephrologist in Bagh Amberpet | Kidney Specialist Hyderabad",
    metaDescription:
      "Nephrologist Dr. P. Hari Prasad at Shantilal Hospital, Bagh Amberpet — kidney disease, hypertension-related kidney problems and dialysis guidance.",
    keywords: ["nephrologist Amberpet", "kidney specialist Hyderabad", "kidney disease treatment Nallakunta"],
    headline: "Protect your kidneys early.",
    intro:
      "Dr. P. Hari Prasad evaluates kidney function, swelling, abnormal urine tests and kidney-related complications of diabetes and high blood pressure, and guides long-term care.",
    symptoms: [
      "Swelling of face, feet or body",
      "Reduced urine output or foamy urine",
      "Raised creatinine on reports",
      "Uncontrolled blood pressure",
      "Diabetes with kidney concerns",
      "Fatigue, nausea or loss of appetite",
    ],
    procedures: [
      "Kidney function evaluation",
      "Chronic kidney disease management",
      "Management of acute kidney problems",
      "Electrolyte and fluid disorders",
      "Dialysis consultation and guidance",
    ],
    faqs: [
      {
        q: "Which tests should I bring?",
        a: "Bring recent creatinine, urine and ultrasound reports, plus your current medicines.",
      },
    ],
  },
  {
    slug: "neurology",
    title: "Neurology — Brain & Nerve Care",
    label: "Neurology",
    icon: "brain",
    metaTitle: "Neurologist in Bagh Amberpet | Stroke & Seizure Care Hyderabad",
    metaDescription:
      "Neurologist Dr. Abhinay Kumar Gattu at Shantilal Hospital, Bagh Amberpet — stroke, seizures, migraine, neuropathy and memory problems.",
    keywords: ["neurologist Amberpet", "stroke treatment Hyderabad", "migraine specialist Nallakunta"],
    headline: "Expert care for brain and nerve conditions.",
    intro:
      "Dr. Abhinay Kumar Gattu evaluates and treats neurological disorders including stroke, epilepsy, headaches and nerve problems. Time matters in stroke — come to emergency immediately if you notice sudden weakness or speech difficulty.",
    symptoms: [
      "Sudden weakness, facial droop or speech difficulty",
      "Seizures or fits",
      "Chronic headaches or migraine",
      "Numbness, tingling or burning in limbs",
      "Tremors or balance problems",
      "Memory loss or confusion",
    ],
    procedures: [
      "Neurological examination and evaluation",
      "Stroke assessment and stabilisation",
      "Epilepsy and migraine management",
      "Neuropathy care",
      "Follow-up and rehabilitation planning",
    ],
    faqs: [
      {
        q: "What are signs of a stroke?",
        a: "Sudden facial drooping, arm weakness, slurred speech or loss of balance. Come to emergency immediately.",
      },
    ],
  },
  {
    slug: "medical-oncology",
    title: "Medical Oncology",
    label: "Medical Oncology",
    icon: "ribbon",
    metaTitle: "Medical Oncologist in Bagh Amberpet | Cancer Consultation Hyderabad",
    metaDescription:
      "Medical oncologist Dr. Srinath Bharadwaj (MD, DM) at Shantilal Hospital, Bagh Amberpet — cancer evaluation, treatment planning and follow-up.",
    keywords: ["medical oncologist Hyderabad", "cancer doctor Amberpet", "oncology consultation Nallakunta"],
    headline: "Clear guidance through a difficult diagnosis.",
    intro:
      "Dr. Srinath Bharadwaj (MD, DM) evaluates suspected or diagnosed cancers, reviews your reports and explains medical treatment options and follow-up in a compassionate, transparent manner.",
    symptoms: [
      "Unexplained weight loss",
      "Persistent lumps or swellings",
      "Non-healing ulcers",
      "Unusual bleeding",
      "Abnormal biopsy or scan reports",
      "Long-term follow-up after cancer treatment",
    ],
    procedures: [
      "Cancer consultation and second opinion",
      "Review of biopsy and imaging reports",
      "Medical treatment planning",
      "Follow-up care",
      "Coordination with surgical oncology",
    ],
    faqs: [
      {
        q: "Can I get a second opinion on my reports?",
        a: "Yes. Bring your biopsy, scan and prescription records for review.",
      },
    ],
  },
  {
    slug: "surgical-oncology",
    title: "Surgical Oncology",
    label: "Surgical Oncology",
    icon: "ribbon",
    metaTitle: "Surgical Oncologist in Bagh Amberpet | Cancer Surgery Hyderabad",
    metaDescription:
      "Surgical oncologist Dr. Ramchandra Nagaraju Chavali at Shantilal Hospital, Bagh Amberpet — surgical evaluation and treatment planning for cancers.",
    keywords: ["surgical oncologist Hyderabad", "cancer surgery Amberpet", "tumour surgery Nallakunta"],
    headline: "Surgical expertise for cancer care.",
    intro:
      "Dr. Ramchandra Nagaraju Chavali (MD, DNB) assesses whether surgery is appropriate, plans the procedure and works with the medical oncology team for coordinated care.",
    symptoms: [
      "Lumps in breast, neck or abdomen",
      "Diagnosed tumours requiring surgical opinion",
      "Abnormal scan or biopsy findings",
      "Non-healing growths",
    ],
    procedures: [
      "Surgical evaluation for cancers",
      "Biopsy planning",
      "Tumour surgery as clinically indicated",
      "Post-operative follow-up",
    ],
    faqs: [
      {
        q: "Will surgery always be recommended?",
        a: "No. The recommendation depends on your reports and clinical condition; options are discussed with you openly.",
      },
    ],
  },
  {
    slug: "plastic-surgery",
    title: "Plastic & Reconstructive Surgery",
    label: "Plastic Surgery",
    icon: "sparkles",
    metaTitle: "Plastic Surgeon in Bagh Amberpet | Reconstructive Surgery Hyderabad",
    metaDescription:
      "Plastic & reconstructive surgery with Dr. Pranav Reddy (MS, Mch) at Shantilal Hospital, Bagh Amberpet — injuries, burns, hand surgery and cosmetic procedures.",
    keywords: ["plastic surgeon Amberpet", "reconstructive surgery Hyderabad", "burns treatment Hyderabad"],
    headline: "Reconstruction, repair and restoration.",
    intro:
      "Dr. Pranav Reddy (MS, Mch) treats traumatic injuries, burns, scars and reconstructive needs, along with selected cosmetic procedures, after a detailed consultation.",
    symptoms: [
      "Injuries with tissue loss or deep wounds",
      "Hand and finger injuries",
      "Burns and burn scars",
      "Scars needing revision",
      "Congenital differences needing repair",
      "Cosmetic concerns",
    ],
    procedures: [
      "Wound reconstruction and skin grafts",
      "Hand surgery",
      "Burn care and scar management",
      "Reconstructive surgery",
      "Cosmetic procedures after consultation",
    ],
    faqs: [
      {
        q: "Do you treat emergency hand injuries?",
        a: "Yes, please come to emergency without delay; our team will assess and involve the plastic surgeon.",
      },
    ],
  },
  {
    slug: "diagnostics-physiotherapy",
    title: "Diagnostics, Radiology, Pathology & Physiotherapy",
    label: "Diagnostics & Physiotherapy",
    icon: "scan",
    featured: false,
    metaTitle: "Diagnostics, X-Ray, Lab & Physiotherapy in Bagh Amberpet | Hyderabad",
    metaDescription:
      "In-house radiology, pathology laboratory and physiotherapy at Shantilal Hospital, Bagh Amberpet — 24/7 diagnostics and rehabilitation.",
    keywords: ["diagnostics Amberpet", "physiotherapy Bagh Amberpet", "X-ray lab near Nallakunta"],
    headline: "Faster answers. Stronger recovery.",
    intro:
      "Radiologist Dr. Kanuri Lalithya (MBBS, DMRD), pathologist Dr. Soumya Vellanki (MBBS, MD) and our in-house physiotherapy department support every other specialty — so tests, reports and rehabilitation are coordinated without sending you across the city.",
    symptoms: [
      "Need for X-ray, imaging or lab tests ordered by a doctor",
      "Recovery after fracture or joint surgery",
      "Back, neck or joint stiffness",
      "Weakness after illness or surgery",
      "Post-stroke mobility problems",
      "Sports and fall-related injuries",
    ],
    procedures: [
      "Radiology and imaging with expert reporting",
      "Pathology and laboratory testing",
      "Post-operative physiotherapy",
      "Orthopaedic and neurological rehabilitation",
      "Pain-relief and mobility programmes",
    ],
    faqs: [
      {
        q: "Are diagnostics available at night?",
        a: "In-house diagnostics support our 24/7 emergency services. Call ahead for the status of a specific test.",
      },
      {
        q: "Do I need a doctor's prescription for physiotherapy?",
        a: "A doctor's assessment helps plan safe rehabilitation. Our physiotherapy team works closely with your treating doctor.",
      },
    ],
  },
];

export function getPage(slug: string) {
  return pages.find((p) => p.slug === slug);
}

export function getRosterForPage(slug: string) {
  return roster.filter((r) => r.pageSlug === slug);
}

export const featuredPages = pages.filter((p) => p.featured);

/** Flat doctor list (one record per physician) for /doctors and Physician JSON-LD. */
export const allDoctors = roster.flatMap((entry) =>
  entry.doctors
    .filter((d) => d.qualifications)
    .map((d) => ({
      name: d.name,
      qualifications: d.qualifications,
      role: entry.role,
      pageSlug: entry.pageSlug,
      icon: entry.icon,
      schemaSpecialty: entry.schemaSpecialty,
    })),
);

export const doctorSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
