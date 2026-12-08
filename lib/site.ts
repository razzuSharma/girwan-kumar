// Single source of truth for the doctor's public details.
// Used by page metadata, social share cards, the sitemap and structured data (JSON-LD).
// Set NEXT_PUBLIC_SITE_URL to the live domain (e.g. https://drgirwankumar.com.np) in production.

function resolveSiteUrl() {
  const fromEnv =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  return (fromEnv || "http://localhost:3000").replace(/\/+$/, "");
}

export const site = {
  url: resolveSiteUrl(),
  name: "Dr. Girwan Kumar Budhathoki",
  shortName: "Dr. Girwan Kumar",
  title: "Dr. Girwan Kumar Budhathoki, MBBS | Medical Officer in Biratnagar, Nepal",
  jobTitle: "Medical Officer",
  credentials: "MBBS",
  description:
    "Dr. Girwan Kumar Budhathoki (MBBS) is a Medical Officer at Nobel Medical College & Teaching Hospital, Biratnagar. Book a consultation for general medicine, chronic disease care, preventive screening and acute illness in Eastern Nepal.",
  keywords: [
    "Dr. Girwan Kumar Budhathoki",
    "Girwan Kumar",
    "doctor in Biratnagar",
    "medical officer Biratnagar",
    "MBBS doctor Nepal",
    "Nobel Medical College doctor",
    "general physician Biratnagar",
    "internal medicine Nepal",
    "book doctor appointment Biratnagar",
    "chronic disease management",
    "preventive health screening",
    "Eastern Nepal healthcare",
  ],
  phone: "+977-9842598431",
  email: "Girwan.kumar@gmail.com",
  hospital: "Nobel Medical College & Teaching Hospital",
  address: {
    streetAddress: "Kanchanbari",
    addressLocality: "Biratnagar",
    addressRegion: "Koshi Province",
    postalCode: "56613",
    addressCountry: "NP",
  },
  openingHours: [
    { days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], opens: "09:00", closes: "17:00" },
    { days: ["Friday"], opens: "09:00", closes: "16:00" },
  ],
  specialties: ["General Practice", "Internal Medicine", "Preventive Medicine"],
  image: "/Girwan.png",
  locale: "en_US",
  themeColor: "#0f9b8e",
} as const;

export function absoluteUrl(path = "/") {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}
