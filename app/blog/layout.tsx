import { SiteFooter, SiteNavigation } from "../components/SiteChrome";
import { getDoctorContent } from "@/lib/doctor-content.server";
import MedicalBackground from "../components/MedicalBackground";

export default async function BlogLayout({ children }: { children: React.ReactNode }) {
  const content = await getDoctorContent();
  return (
    <>
      <MedicalBackground />
      <SiteNavigation content={content} />
      <main className="relative z-10 pt-8">{children}</main>
      <SiteFooter content={content} />
    </>
  );
}
