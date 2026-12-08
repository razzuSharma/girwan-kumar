import Link from "next/link";
import { categoryLabel, formatFileSize, type DocumentRow } from "@/lib/doctor-content";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function DocumentCard({ doc }: { doc: DocumentRow }) {
  return (
    <a
      href={doc.file_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-3xl border border-border bg-background-soft p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary">{categoryLabel(doc.category)}</span>
          <h3 className="mt-1 font-bold leading-snug text-foreground group-hover:text-primary">{doc.title}</h3>
        </div>
      </div>
      {doc.description && <p className="mt-4 line-clamp-3 text-sm text-foreground-muted">{doc.description}</p>}
      <div className="mt-auto flex items-center justify-between pt-6 text-xs text-foreground-subtle">
        <span>
          {formatDate(doc.created_at)}
          {doc.file_size ? ` · PDF, ${formatFileSize(doc.file_size)}` : " · PDF"}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-primary">
          Open
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M7 17 17 7M7 7h10v10" />
          </svg>
        </span>
      </div>
    </a>
  );
}

// Home page section. Renders nothing until the doctor publishes at least one PDF.
export default function Downloads({ documents, total }: { documents: DocumentRow[]; total: number }) {
  if (documents.length === 0) return null;

  return (
    <section id="downloads" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="badge-capsule mb-4">Updates & Downloads</span>
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">
              Notices & <span className="text-primary">Patient Resources</span>
            </h2>
            <p className="mt-4 text-foreground-muted">Latest updates, health guides and forms from the doctor, free to download as PDF.</p>
          </div>
          {total > documents.length && (
            <Link href="/downloads" className="btn-pill btn-pill-outline px-6 py-3 text-sm">
              View all {total} documents
            </Link>
          )}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </div>
      </div>
    </section>
  );
}
