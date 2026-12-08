import type { Metadata } from "next";
import Link from "next/link";
import { LegalArticle } from "../LegalArticle";
import { site } from "@/lib/site";

// REVIEW BEFORE PUBLISHING: this is a starting draft, not legal advice.
// Have it checked by a lawyer familiar with Nepal's Individual Privacy Act, 2075 (2018).
const UPDATED = "2026-12-07";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.name}'s website collects, uses and protects the personal and health information you share when requesting an appointment.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const sections = [
    {
      id: "who-we-are",
      heading: "Who we are",
      body: (
        <p>
          This website belongs to <strong>{site.name}</strong>, {site.credentials}, {site.jobTitle} at{" "}
          {site.hospital}, {site.address.addressLocality}, Nepal. In this policy, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean
          the doctor and the clinical staff who help manage appointment requests.
        </p>
      ),
    },
    {
      id: "what-we-collect",
      heading: "Information we collect",
      body: (
        <>
          <p>When you send an appointment request, we collect:</p>
          <ul>
            <li>Your full name, email address and phone number</li>
            <li>Your preferred appointment date and the reason for your visit</li>
            <li>Any details you choose to write about your symptoms or medical concerns</li>
          </ul>
          <p>
            Information about your health is <strong>sensitive personal information</strong>. Please share only what is
            needed to arrange your visit. Your full medical history can be discussed in person.
          </p>
          <p>
            We don&apos;t use advertising trackers or sell data. Like most websites, our hosting provider may keep
            basic technical logs (such as IP address and browser type) for security. This site stores your light/dark
            theme choice in your browser and nothing else.
          </p>
        </>
      ),
    },
    {
      id: "how-we-use",
      heading: "How we use your information",
      body: (
        <>
          <p>We use your information only to:</p>
          <ul>
            <li>Review your request and contact you to confirm, reschedule or follow up on your appointment</li>
            <li>Prepare for your consultation</li>
            <li>Keep the website secure and prevent spam</li>
          </ul>
          <p>
            We won&apos;t use your details for marketing, and we won&apos;t share them with anyone except as described
            below.
          </p>
        </>
      ),
    },
    {
      id: "consent",
      heading: "Your consent",
      body: (
        <p>
          We collect your information only with your consent, as required by Nepal&apos;s Individual Privacy Act, 2075
          (2018). You give consent by ticking the consent box when you submit the appointment form. You can withdraw
          it at any time by contacting us (see <a href="#contact">Contact us</a>), and we will delete your request.
        </p>
      ),
    },
    {
      id: "sharing",
      heading: "Who can see your information",
      body: (
        <>
          <p>
            Only the doctor and authorised clinical staff can view appointment requests, through a password-protected
            portal. We use a few trusted service providers to run the website, who process data only on our behalf:
          </p>
          <ul>
            <li>
              <strong>Supabase</strong>: secure database that stores appointment requests
            </li>
            <li>
              <strong>Resend</strong>: sends the doctor an email notification about each new request
            </li>
            <li>
              <strong>Our web hosting provider</strong>: serves the website
            </li>
          </ul>
          <p>
            These providers may store data on servers outside Nepal. We will disclose your information to others only
            if the law requires it or if it&apos;s needed to protect someone&apos;s life in an emergency.
          </p>
        </>
      ),
    },
    {
      id: "security",
      heading: "How we protect it",
      body: (
        <p>
          Information travels over an encrypted (HTTPS) connection. Appointment requests are kept in a database that
          the public cannot read, and only signed-in, authorised staff can view or delete them. No system is perfectly
          secure, but we take reasonable steps to protect your information and will act promptly if a problem occurs.
        </p>
      ),
    },
    {
      id: "retention",
      heading: "How long we keep it",
      body: (
        <p>
          We keep appointment requests only as long as needed to arrange and follow up on your visit, and delete them
          within 12 months at the latest. Records created during your actual consultation are kept by the hospital
          under its own medical-records rules, separately from this website.
        </p>
      ),
    },
    {
      id: "your-rights",
      heading: "Your rights",
      body: (
        <>
          <p>You may ask us to:</p>
          <ul>
            <li>Tell you what information we hold about you</li>
            <li>Correct anything that is inaccurate</li>
            <li>Delete your appointment request</li>
          </ul>
          <p>We will respond within a reasonable time, normally within 15 days.</p>
        </>
      ),
    },
    {
      id: "children",
      heading: "Children",
      body: (
        <p>
          If you are under 18, please ask a parent or guardian to send the appointment request for you.
        </p>
      ),
    },
    {
      id: "changes",
      heading: "Changes to this policy",
      body: (
        <p>
          We may update this policy from time to time. The &ldquo;last updated&rdquo; date at the top shows when it
          last changed.
        </p>
      ),
    },
    {
      id: "contact",
      heading: "Contact us",
      body: (
        <>
          <p>For any privacy question or request:</p>
          <ul>
            <li>
              Email: <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            <li>
              Phone: <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}>{site.phone}</a>
            </li>
            <li>
              In person: {site.hospital}, {site.address.streetAddress}, {site.address.addressLocality}
            </li>
          </ul>
          <p>
            See also our <Link href="/terms">Terms of Use</Link>.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalArticle
      eyebrow="Privacy"
      title="Privacy Policy"
      updated={UPDATED}
      intro={
        <p>
          Your health information is personal. This policy explains, in plain language, what we collect when you
          request an appointment, why we collect it, and how we keep it safe.
        </p>
      }
      sections={sections}
    />
  );
}
