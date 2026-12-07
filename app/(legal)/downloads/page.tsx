import type { Metadata } from "next";
import Link from "next/link";
import { DocumentCard } from "@/app/sections/Downloads";
import { getPublishedDocuments } from "@/lib/doctor-content.server";
import { site } from "@/lib/site";

// Lives in the (legal) route group only to share its header/footer layout; the URL is /downloads.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Downloads: Notices, Health Guides & Forms",
  description: `Download notices, patient health guides and forms from ${site.name}.`,
  alternates: { canonical: "/downloads" },
};

export default async function DownloadsPage() {
  const documents = await getPublishedDocuments();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <span className="badge-capsule">Updates & Downloads</span>
        <h1 className="mt-4 text-4xl font-bold text-foreground md:text-5xl">
          Notices & <span className="text-primary">Patient Resources</span>
        </h1>
        <p className="mt-4 text-lg text-foreground-muted">
          Updates, health guides and forms from the doctor. Click any document to open or download the PDF.
        </p>
      </header>

      {documents.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-border bg-background-soft p-12 text-center">
          <p className="text-foreground-muted">No documents have been published yet. Please check back soon.</p>
          <Link href="/" className="btn-pill btn-pill-primary mt-6 inline-flex px-6 py-3 text-sm">
            Back to home
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </div>
      )}
    </div>
  );
}
