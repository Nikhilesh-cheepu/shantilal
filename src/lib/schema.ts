import { absoluteUrl, site } from "@/config/site";
import { allDoctors, getPage, pages, roster, type DepartmentPage } from "@/data/departments";

const HOSPITAL_ID = `${site.url}/#hospital`;

const sameAs = [site.maps.shortUrl, site.maps.shareUrl, site.social.instagram, site.social.facebook, site.social.youtube].filter(Boolean);

const uniqueSpecialties = Array.from(new Set(roster.flatMap((r) => r.schemaSpecialty))).map(
  (s) => `https://schema.org/${s}`,
);

export function hospitalSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["Hospital", "MedicalOrganization"],
    "@id": HOSPITAL_ID,
    name: site.legalName,
    alternateName: site.title,
    description: site.description,
    url: site.url,
    image: [absoluteUrl("/images/hospital-3d.png")],
    logo: absoluteUrl("/images/hospital-3d.png"),
    telephone: site.phone.tel,
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.line1,
      addressLocality: site.address.city,
      addressRegion: site.address.state,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
      areaServed: site.address.area,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.geo.lat,
      longitude: site.geo.lng,
    },
    hasMap: site.maps.shortUrl,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
    },
    isAcceptingNewPatients: true,
    medicalSpecialty: uniqueSpecialties,
    availableService: pages.map((p) => ({
      "@type": "MedicalProcedure",
      name: p.title,
      url: absoluteUrl(`/departments/${p.slug}`),
    })),
    areaServed: site.serviceAreas.map((name) => ({ "@type": "Place", name })),
    sameAs,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: site.phone.tel,
        contactType: "emergency",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi", "Telugu"],
        hoursAvailable: "24/7",
      },
    ],
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: site.name,
    inLanguage: "en-IN",
    publisher: { "@id": HOSPITAL_ID },
  };
}

export function physiciansSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": allDoctors.map((d) => ({
      "@type": "Physician",
      name: d.name,
      honorificPrefix: "Dr.",
      jobTitle: d.role,
      description: `${d.role} at ${site.name} — ${d.qualifications}`,
      medicalSpecialty: d.schemaSpecialty.map((s) => `https://schema.org/${s}`),
      worksFor: { "@id": HOSPITAL_ID },
      url: absoluteUrl(`/departments/${d.pageSlug}`),
      telephone: site.phone.tel,
      address: {
        "@type": "PostalAddress",
        streetAddress: site.address.line1,
        addressLocality: site.address.city,
        addressRegion: site.address.state,
        postalCode: site.address.postalCode,
        addressCountry: site.address.country,
      },
    })),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function departmentSchema(page: DepartmentPage) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: page.metaTitle,
    description: page.metaDescription,
    url: absoluteUrl(`/departments/${page.slug}`),
    about: { "@type": "MedicalSpecialty", name: page.label },
    provider: { "@id": HOSPITAL_ID },
    inLanguage: "en-IN",
  };
}

export { getPage };
