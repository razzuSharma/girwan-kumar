import { absoluteUrl, site } from "./site";

const postalAddress = {
  "@type": "PostalAddress",
  ...site.address,
};

const openingHoursSpecification = site.openingHours.map((slot) => ({
  "@type": "OpeningHoursSpecification",
  dayOfWeek: slot.days.map((d) => `https://schema.org/${d}`),
  opens: slot.opens,
  closes: slot.closes,
}));

export function homeStructuredData() {
  const physicianId = absoluteUrl("/#physician");
  const hospitalId = absoluteUrl("/#hospital");

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      url: absoluteUrl("/"),
      name: site.name,
      description: site.description,
      inLanguage: "en",
      publisher: { "@id": physicianId },
    },
    {
      "@context": "https://schema.org",
      "@type": ["Physician", "MedicalBusiness"],
      "@id": physicianId,
      name: site.name,
      description: site.description,
      url: absoluteUrl("/"),
      image: absoluteUrl(site.image),
      telephone: site.phone,
      email: `mailto:${site.email}`,
      medicalSpecialty: site.specialties,
      address: postalAddress,
      openingHoursSpecification,
      hospitalAffiliation: { "@id": hospitalId },
      areaServed: [
        { "@type": "City", name: "Biratnagar" },
        { "@type": "AdministrativeArea", name: "Koshi Province, Nepal" },
      ],
      availableService: [
        { "@type": "MedicalProcedure", name: "General Consultation" },
        { "@type": "MedicalProcedure", name: "Chronic Disease Management" },
        { "@type": "MedicalProcedure", name: "Preventive Health Screening" },
        { "@type": "MedicalProcedure", name: "Acute Illness Care" },
      ],
      potentialAction: {
        "@type": "ReserveAction",
        target: absoluteUrl("/#contact"),
        name: "Request an appointment",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Hospital",
      "@id": hospitalId,
      name: site.hospital,
      address: postalAddress,
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": absoluteUrl("/#person"),
      name: site.name,
      honorificPrefix: "Dr.",
      honorificSuffix: site.credentials,
      jobTitle: site.jobTitle,
      image: absoluteUrl(site.image),
      worksFor: { "@id": hospitalId },
      url: absoluteUrl("/"),
    },
  ];
}

export function articleStructuredData(post: {
  slug: string;
  title: string;
  description: string;
  image?: string | null;
  publishedAt: string;
  authorName?: string | null;
}) {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return [
    {
      "@context": "https://schema.org",
      "@type": "MedicalWebPage",
      "@id": `${url}#webpage`,
      url,
      name: post.title,
      description: post.description,
      lastReviewed: post.publishedAt,
      reviewedBy: { "@type": "Physician", name: site.name },
      mainEntity: { "@id": `${url}#article` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: post.title.slice(0, 110),
      description: post.description,
      url,
      mainEntityOfPage: url,
      datePublished: post.publishedAt,
      image: post.image ? [post.image] : [absoluteUrl("/opengraph-image")],
      author: { "@type": "Person", name: post.authorName || site.name, url: absoluteUrl("/") },
      publisher: { "@type": "Person", name: site.name, url: absoluteUrl("/") },
      inLanguage: "en",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];
}
