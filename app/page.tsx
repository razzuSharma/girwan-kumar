import Hero from "./sections/Hero";
import About from "./sections/About";
import Services from "./sections/Services";
import Qualifications from "./sections/Qualifications";
import Clinic from "./sections/Clinic";
import Contact from "./sections/Contact";
import Downloads from "./sections/Downloads";
import MedicalBackground from "./components/MedicalBackground";
import JsonLd from "./components/JsonLd";
import { SiteFooter, SiteNavigation } from "./components/SiteChrome";
import { homeStructuredData } from "@/lib/structured-data";
import { getDoctorContent, getPublishedDocuments } from "@/lib/doctor-content.server";

// Content comes from the Doctor Portal. Saving in the portal refreshes this page immediately;
// this is just a safety net in case that refresh is missed.
export const revalidate = 300;

const HOME_DOCUMENT_LIMIT = 6;

export default async function Home() {
  const [content, documents] = await Promise.all([getDoctorContent(), getPublishedDocuments()]);

  return (
    <>
      <JsonLd data={homeStructuredData()} />
      <MedicalBackground />
      <SiteNavigation content={content} />
      <main className="relative z-10">
        <Hero content={content} />
        <About content={content} />
        <Services />
        <Qualifications content={content} />
        <Clinic content={content} />
        <Downloads documents={documents.slice(0, HOME_DOCUMENT_LIMIT)} total={documents.length} />
        <Contact content={content} />
      </main>
      <SiteFooter content={content} />
    </>
  );
}
