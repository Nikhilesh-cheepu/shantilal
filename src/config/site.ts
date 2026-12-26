/**
 * Single source of truth for Shantilal Hospital identity, NAP and contact.
 * NOTE: confirm the single primary helpline before launch. The brief lists both
 * `073610 84108` and `+91 73610 89108`. Override with NEXT_PUBLIC_PHONE / NEXT_PUBLIC_WHATSAPP.
 */
const rawPhone = process.env.NEXT_PUBLIC_PHONE ?? "+917361084108";
const rawWhatsapp = process.env.NEXT_PUBLIC_WHATSAPP ?? rawPhone;

const digits = (v: string) => v.replace(/\D/g, "");

/** `+917361084108` -> `+91 73610 84108` */
function formatIndianPhone(v: string) {
  const d = digits(v).slice(-10);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

export const site = {
  name: "Shantilal Hospital",
  legalName: "Shantilal Hospital",
  title: "Shantilal Hospital | Best Multispeciality Hospital",
  tagline: "24/7 Multispeciality Care in Bagh Amberpet",
  description:
    "Shantilal Hospital is a 24/7 multispeciality hospital on Shivam Road, Bagh Amberpet, Hyderabad — emergency, ICU, operation theatre, pharmacy and diagnostics with 21 specialist departments.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://shantilalhospital.in").replace(/\/$/, ""),
  locale: "en_IN",

  phone: {
    tel: `+91${digits(rawPhone).slice(-10)}`,
    display: formatIndianPhone(rawPhone),
  },
  whatsapp: {
    number: `91${digits(rawWhatsapp).slice(-10)}`,
    display: formatIndianPhone(rawWhatsapp),
  },

  address: {
    line1: "2-2-647/25/1, Shivam Road, Central Excise Colony, Sukh Vihar",
    area: "Bagh Amberpet",
    city: "Hyderabad",
    state: "Telangana",
    postalCode: "500013",
    country: "IN",
    full: "2-2-647/25/1, Shivam Road, Central Excise Colony, Sukh Vihar, Bagh Amberpet, Hyderabad, Telangana 500013, India",
  },
  geo: { lat: 17.3986569, lng: 78.5136994 },
  landmarks: "Shivam Road · Central Excise Colony · near Mee Seva Centre & Balaji Poonamchand Mithai Bandar",
  serviceAreas: [
    "Bagh Amberpet",
    "Nallakunta",
    "Vidyanagar",
    "Tilaknagar",
    "DD Colony",
    "Kachiguda",
    "Osmania University area",
  ],
  hours: "Open 24 Hours — Emergency, ICU, Operation Theatre, Pharmacy & Diagnostics",

  maps: {
    shortUrl: "https://maps.app.goo.gl/6SknfQBtx29VGCXU6",
    shareUrl: "https://share.google/9W3mXEqACrccwV88h",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.3986569,78.5136994",
    embedUrl: "https://www.google.com/maps?q=17.3986569,78.5136994&z=16&output=embed",
  },

  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://www.instagram.com/shantilalhospital/",
    instagramHandle: "shantilalhospital",
    doctorInstagram: "https://www.instagram.com/dr.anishkumarjain/",
    doctorInstagramHandle: "dr.anishkumarjain",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "https://www.facebook.com/shantilal.hospital/",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL ?? "https://www.youtube.com/@dr.anishkumarjain",
    youtubeChannelId: "UCUUQtKoZnDe7R4zLfrlqC2g",
  },

  googleAdsCustomerId: "6110933558",
} as const;

export function whatsappUrl(message = "Hello Shantilal Hospital, I would like to book an appointment.") {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export function absoluteUrl(path = "/") {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export const navLinks = [
  { href: "/departments", label: "Departments" },
  { href: "/doctors", label: "Doctors" },
  { href: "/emergency", label: "Emergency" },
  { href: "/reviews", label: "Reviews" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
