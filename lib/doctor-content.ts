// Everything on the public website that the doctor can edit from the Doctor Portal.
//
// Stored in Supabase: simple fields are columns on the `profile` table, and the
// structured lists (qualifications, hours, timeline...) live in `profile.site_content` (jsonb).
// DEFAULT_CONTENT is used for anything not filled in yet, so the site never shows blanks.

export type Stat = { value: string; label: string };
export type TimelineItem = { year: string; title: string; description: string };
export type Degree = { degree: string; institution: string; year: string };
export type Certification = { name: string; status: string; year: string };
export type HospitalRole = { name: string; role: string };
export type HoursRow = { day: string; hours: string; closed: boolean };

export type DoctorContent = {
  // Basics (profile columns)
  fullName: string;
  specialty: string;
  phone: string;
  email: string;
  hospital: string;
  address: string; // multi-line
  photoUrl: string;

  // Home banner
  hero: {
    acceptingPatients: boolean;
    headline: string;
    headlineHighlight: string;
    intro: string;
    stats: Stat[];
  };

  // About section
  about: {
    paragraphs: string[]; // stored in profile.bio, separated by blank lines
    timeline: TimelineItem[];
    quote: string;
  };

  // Credentials section
  credentials: {
    summary: string;
    education: Degree[];
    certifications: Certification[];
    memberships: string[];
    hospitals: HospitalRole[];
  };

  // Clinic section
  clinic: {
    hours: HoursRow[];
    emergencyNote: string;
  };
};

export const DEFAULT_CONTENT: DoctorContent = {
  fullName: "Dr. Girwan Kumar Budhathoki",
  specialty: "Internal Medicine",
  phone: "+977 9842598431",
  email: "Girwan.kumar@gmail.com",
  hospital: "Nobel Medical College & Teaching Hospital",
  address: "Kanchanbari, Biratnagar\nMorang District, Koshi Province, Nepal",
  photoUrl: "/Girwan.png",
  hero: {
    acceptingPatients: true,
    headline: "Compassionate Care for Your",
    headlineHighlight: "Long-Term Health",
    intro:
      "Dr. Girwan Kumar Budhathoki provides expert internal medicine services with a personal touch. Dedicated to diagnosis, treatment, and prevention of adult diseases.",
    stats: [
      { value: "5+", label: "Years Exp." },
      { value: "MBBS", label: "Degree" },
      { value: "100%", label: "Care" },
    ],
  },
  about: {
    paragraphs: [
      "As a Medical Officer at Nobel Medical College, my approach to medicine is rooted in the belief that every patient deserves not just clinical expertise, but genuine empathy and respect.",
      "My journey in healthcare began with a deep-seated desire to serve the community in Nepal. Since completing my MBBS, I have dedicated myself to providing comprehensive care that addresses both the physical and emotional aspects of health.",
    ],
    timeline: [
      {
        year: "2024",
        title: "Medical Officer",
        description:
          "Currently serving as a Medical Officer at Nobel Medical College & Teaching Hospital, specializing in inpatient care and emergency medical management.",
      },
      {
        year: "2024",
        title: "MBBS Completion",
        description:
          "Successfully completed Bachelor of Medicine and Bachelor of Surgery, laying the foundation for clinical excellence and patient-centered care.",
      },
    ],
    quote:
      "Medicine is not only a science; it is also an art. It does not consist of compounding pills and plasters; it deals with the very processes of life, which must be understood before they may be guided.",
  },
  credentials: {
    summary: "Medical Officer with MBBS degree, dedicated to providing quality healthcare.",
    education: [
      { degree: "MBBS - Bachelor of Medicine and Bachelor of Surgery", institution: "Medical University", year: "2024" },
    ],
    certifications: [
      { name: "Medical Registration", status: "Active", year: "2024" },
      { name: "Basic Life Support (BLS)", status: "Certified", year: "2024" },
    ],
    memberships: ["Nepal Medical Council", "Society of Internal Medicine"],
    hospitals: [{ name: "Nobel Medical College & Teaching Hospital", role: "Medical Officer" }],
  },
  clinic: {
    hours: [
      { day: "Sunday", hours: "9:00 AM - 5:00 PM", closed: false },
      { day: "Monday", hours: "9:00 AM - 5:00 PM", closed: false },
      { day: "Tuesday", hours: "9:00 AM - 5:00 PM", closed: false },
      { day: "Wednesday", hours: "9:00 AM - 5:00 PM", closed: false },
      { day: "Thursday", hours: "9:00 AM - 5:00 PM", closed: false },
      { day: "Friday", hours: "9:00 AM - 4:00 PM", closed: false },
      { day: "Saturday", hours: "Emergency Only", closed: true },
    ],
    emergencyNote: "Emergency services are available 24/7 at the main hospital entrance.",
  },
};

// ---------------------------------------------------------------------------
// Database <-> content mapping
// ---------------------------------------------------------------------------

export type SiteContentJson = {
  hero?: Partial<DoctorContent["hero"]>;
  about?: { timeline?: TimelineItem[]; quote?: string };
  credentials?: Partial<DoctorContent["credentials"]>;
  clinic?: Partial<DoctorContent["clinic"]>;
};

export type ProfileRow = {
  id: string;
  full_name: string | null;
  specialty: string | null;
  phone: string | null;
  email: string | null;
  clinic_name: string | null;
  address: string | null;
  bio: string | null;
  avatar_url: string | null;
  site_content: SiteContentJson | null;
  updated_at?: string | null;
};

export const PROFILE_COLUMNS =
  "id, full_name, specialty, phone, email, clinic_name, address, bio, avatar_url, site_content, updated_at";

const text = (v: unknown, fallback: string) => (typeof v === "string" && v.trim() ? v.trim() : fallback);
const list = <T,>(v: unknown, fallback: T[]) => (Array.isArray(v) && v.length ? (v as T[]) : fallback);

function cleanList<T extends Record<string, unknown>>(items: T[], key: keyof T) {
  return items.filter((item) => typeof item?.[key] === "string" && (item[key] as string).trim() !== "");
}

export function splitParagraphs(bio: string) {
  return bio
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Turn a profile row into website content, falling back to defaults for anything empty. */
export function contentFromProfile(row: ProfileRow | null | undefined): DoctorContent {
  if (!row) return DEFAULT_CONTENT;
  const sc = row.site_content ?? {};
  const d = DEFAULT_CONTENT;

  return {
    fullName: text(row.full_name, d.fullName),
    specialty: text(row.specialty, d.specialty),
    phone: text(row.phone, d.phone),
    email: text(row.email, d.email),
    hospital: text(row.clinic_name, d.hospital),
    address: text(row.address, d.address),
    photoUrl: text(row.avatar_url, d.photoUrl),
    hero: {
      acceptingPatients: typeof sc.hero?.acceptingPatients === "boolean" ? sc.hero.acceptingPatients : d.hero.acceptingPatients,
      headline: text(sc.hero?.headline, d.hero.headline),
      headlineHighlight: text(sc.hero?.headlineHighlight, d.hero.headlineHighlight),
      intro: text(sc.hero?.intro, d.hero.intro),
      stats: list(cleanList(sc.hero?.stats ?? [], "value"), d.hero.stats).slice(0, 3),
    },
    about: {
      paragraphs: row.bio && row.bio.trim() ? splitParagraphs(row.bio) : d.about.paragraphs,
      timeline: list(cleanList(sc.about?.timeline ?? [], "title"), d.about.timeline),
      quote: typeof sc.about?.quote === "string" ? sc.about.quote.trim() : d.about.quote,
    },
    credentials: {
      summary: text(sc.credentials?.summary, d.credentials.summary),
      education: list(cleanList(sc.credentials?.education ?? [], "degree"), d.credentials.education),
      certifications: list(cleanList(sc.credentials?.certifications ?? [], "name"), d.credentials.certifications),
      memberships: list(
        (sc.credentials?.memberships ?? []).filter((m) => typeof m === "string" && m.trim()),
        d.credentials.memberships
      ),
      hospitals: list(cleanList(sc.credentials?.hospitals ?? [], "name"), d.credentials.hospitals),
    },
    clinic: {
      hours: list(cleanList(sc.clinic?.hours ?? [], "day"), d.clinic.hours),
      emergencyNote: typeof sc.clinic?.emergencyNote === "string" ? sc.clinic.emergencyNote.trim() : d.clinic.emergencyNote,
    },
  };
}

/** Turn edited content back into profile columns for saving. */
export function profileFromContent(c: DoctorContent) {
  const site_content: SiteContentJson = {
    hero: c.hero,
    about: { timeline: c.about.timeline, quote: c.about.quote },
    credentials: c.credentials,
    clinic: c.clinic,
  };
  return {
    full_name: c.fullName.trim(),
    specialty: c.specialty.trim(),
    phone: c.phone.trim(),
    email: c.email.trim(),
    clinic_name: c.hospital.trim(),
    address: c.address.trim(),
    bio: c.about.paragraphs.map((p) => p.trim()).filter(Boolean).join("\n\n"),
    site_content,
    updated_at: new Date().toISOString(),
  };
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

// ---------------------------------------------------------------------------
// PDF documents
// ---------------------------------------------------------------------------

export const DOCUMENT_CATEGORIES = [
  { value: "notice", label: "Notice / Update" },
  { value: "guide", label: "Health Guide" },
  { value: "form", label: "Patient Form" },
  { value: "certificate", label: "Certificate / CV" },
  { value: "other", label: "Other" },
] as const;

export function categoryLabel(value?: string | null) {
  return DOCUMENT_CATEGORIES.find((c) => c.value === value)?.label ?? "Document";
}

export type DocumentRow = {
  id: number;
  title: string;
  description: string | null;
  category: string | null;
  file_path: string;
  file_url: string;
  file_size: number | null;
  is_published: boolean;
  created_at: string;
};

export function formatFileSize(bytes?: number | null) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
