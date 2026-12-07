import Navigation from "./Navigation";
import Footer from "./Footer";
import type { DoctorContent } from "@/lib/doctor-content";

// Header and footer filled with the doctor's current details from the portal.
export function SiteNavigation({ content }: { content: DoctorContent }) {
  return <Navigation specialty={content.specialty} />;
}

export function SiteFooter({ content }: { content: DoctorContent }) {
  return (
    <Footer
      contact={{
        phone: content.phone,
        email: content.email,
        hospital: content.hospital,
        address: content.address,
      }}
    />
  );
}
