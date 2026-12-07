import { SiteFooter, SiteNavigation } from "../components/SiteChrome";
import { getDoctorContent } from "@/lib/doctor-content.server";
import MedicalBackground from "../components/MedicalBackground";

export default async function LegalLayout({ children }: { children: React.ReactNode }) {
  const content = await getDoctorContent();
  return (
    <>
      <MedicalBackground />
      <SiteNavigation content={content} />
      <main className="relative z-10 pt-28 pb-20">{children}</main>
      <SiteFooter content={content} />
    </>
  );
}
