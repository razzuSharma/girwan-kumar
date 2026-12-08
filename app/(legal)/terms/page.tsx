import type { Metadata } from "next";
import Link from "next/link";
import { LegalArticle } from "../LegalArticle";
import { site } from "@/lib/site";

// REVIEW BEFORE PUBLISHING: this is a starting draft, not legal advice.
const UPDATED = "2026-12-07";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms for using ${site.name}'s website, including the medical disclaimer and how appointment requests work.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const sections = [
    {
      id: "emergency",
      heading: "Not for emergencies",
      body: (
        <p>
          <strong>
            If you or someone else has a medical emergency, do not use this website. Call 102 for an ambulance or go to
            the nearest emergency department immediately.
          </strong>{" "}
          Appointment requests are not monitored around the clock.
        </p>
      ),
    },
    {
      id: "medical-information",
      heading: "Medical information on this site",
      body: (
        <>
          <p>
            The articles and other content on this website are general health information for education only. They
            are not a diagnosis or treatment plan for you, and they don&apos;t replace a consultation with a qualified
            doctor who has examined you.
          </p>
          <p>
            Reading this website, or sending a request through it, does not create a doctor–patient relationship.
            That begins when you are seen in consultation.
          </p>
        </>
      ),
    },
    {
      id: "appointments",
      heading: "Appointment requests",
      body: (
        <ul>
          <li>Submitting the form is a <strong>request</strong>, not a confirmed booking.</li>
          <li>We aim to contact you within 24 hours on working days to confirm a time. Availability isn&apos;t guaranteed.</li>
          <li>Please give accurate contact details so we can reach you.</li>
          <li>If you need to cancel or change a confirmed appointment, please call us as early as you can.</li>
          <li>Consultation fees follow the hospital&apos;s current rates and are paid at the hospital, not online.</li>
        </ul>
      ),
    },
    {
      id: "acceptable-use",
      heading: "Using this website",
      body: (
        <p>
          Please don&apos;t misuse the website: no false or spam requests, no attempts to access the Doctor Portal
          without permission, and nothing that could harm the site or its users.
        </p>
      ),
    },
    {
      id: "content",
      heading: "Content and copyright",
      body: (
        <p>
          The text, photos and design of this website belong to {site.name} unless stated otherwise. You may share
          links to our articles, but please don&apos;t copy and republish them without permission.
        </p>
      ),
    },
    {
      id: "liability",
      heading: "Limitation of liability",
      body: (
        <p>
          We try to keep the information here accurate and up to date, but medicine changes and we can&apos;t
          guarantee the site is complete, current or always available. To the extent the law allows, we aren&apos;t
          responsible for losses arising from relying on general website content instead of seeking medical care.
        </p>
      ),
    },
    {
      id: "privacy",
      heading: "Privacy",
      body: (
        <p>
          How we handle your personal and health information is explained in our{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
      ),
    },
    {
      id: "law",
      heading: "Governing law",
      body: <p>These terms are governed by the laws of Nepal.</p>,
    },
    {
      id: "changes",
      heading: "Changes",
      body: (
        <p>
          We may update these terms. Continuing to use the website after a change means you accept the updated terms.
        </p>
      ),
    },
    {
      id: "contact",
      heading: "Contact",
      body: (
        <p>
          Questions about these terms? Email <a href={`mailto:${site.email}`}>{site.email}</a> or call{" "}
          <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}>{site.phone}</a>.
        </p>
      ),
    },
  ];

  return (
    <LegalArticle
      eyebrow="Terms"
      title="Terms of Use"
      updated={UPDATED}
      intro={
        <p>
          By using this website you agree to these terms. They&apos;re short, and the most important one comes
          first.
        </p>
      }
      sections={sections}
    />
  );
}
