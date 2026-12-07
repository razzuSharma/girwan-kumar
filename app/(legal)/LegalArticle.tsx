import Link from "next/link";

// Shared look for the Privacy Policy and Terms pages.
export function LegalArticle({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: React.ReactNode;
  sections: { id: string; heading: string; body: React.ReactNode }[];
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <span className="badge-capsule">{eyebrow}</span>
        <h1 className="mt-4 text-4xl font-bold text-foreground md:text-5xl">{title}</h1>
        <p className="mt-3 text-sm uppercase tracking-widest text-foreground-subtle">
          Last updated: <time dateTime={updated}>{new Date(`${updated}T00:00:00`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</time>
        </p>
        <div className="mt-6 text-lg leading-relaxed text-foreground-muted">{intro}</div>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-28 rounded-2xl border border-border bg-background/70 p-4 backdrop-blur">
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-foreground-subtle">On this page</p>
            <ol className="space-y-2 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-foreground-muted transition-colors hover:text-primary">
                    {i + 1}. {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="legal-prose rounded-3xl border border-border bg-background/80 p-6 backdrop-blur sm:p-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2>
                {i + 1}. {s.heading}
              </h2>
              {s.body}
            </section>
          ))}
          <div className="mt-10 border-t border-border pt-6 text-sm">
            <Link href="/" className="font-semibold text-primary hover:underline">
              ← Back to home
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
