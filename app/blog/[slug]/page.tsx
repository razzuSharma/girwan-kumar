import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createServerSupabase } from "@/lib/supabase/server";
import { BlogHero } from "../_components/BlogHero";
import JsonLd from "@/app/components/JsonLd";
import { articleStructuredData } from "@/lib/structured-data";
import { site } from "@/lib/site";

type Post = {
  id: number;
  slug: string;
  title: string | null;
  content: string | null;
  excerpt: string | null;
  meta_title: string | null;
  meta_description: string | null;
  featured_image: string | null;
  created_at: string;
};

async function fetchPost(slug: string) {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, slug, title, content, excerpt, meta_title, meta_description, featured_image, created_at, is_published"
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  return { data: data as Post | null, error };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const { data: post, error } = await fetchPost(slug);

    if (error || !post) {
      return { title: "Article Not Found" };
    }

    const title = post.meta_title || post.title || "Medical Article";
    const description =
      post.meta_description || post.excerpt || post.content?.slice(0, 180) || "";
    const canonical = `/blog/${post.slug}`;

    return {
      title,
      description,
      alternates: {
        canonical,
      },
      authors: [{ name: site.name }],
      openGraph: {
        type: "article",
        title,
        description,
        url: canonical,
        publishedTime: post.created_at,
        authors: [site.name],
        images: post.featured_image ? [post.featured_image] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: post.featured_image ? [post.featured_image] : undefined,
      },
    };
  } catch {
    return { title: "Article" };
  }
}

function ArticleLoadError() {
  return (
    <section className="py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-background-soft border border-border shadow-sm p-8">
          <h1 className="text-xl font-bold text-foreground mb-2">
            Unable to load article at the moment.
          </h1>
          <p className="text-sm text-foreground-muted">Please try again later.</p>
        </div>
      </div>
    </section>
  );
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let result: Awaited<ReturnType<typeof fetchPost>>;
  try {
    result = await fetchPost(slug);
  } catch {
    return <ArticleLoadError />;
  }

  const { data: post, error } = result;

  if (error) {
    return <ArticleLoadError />;
  }

  // Must stay outside try/catch: notFound() works by throwing.
  if (!post) {
    notFound();
  }

  const formattedDate = new Date(post.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  const description =
    post.meta_description || post.excerpt || post.content?.slice(0, 180) || "";

  return (
    <article className="py-24">
      <JsonLd
        data={articleStructuredData({
          slug: post.slug,
          title: post.title || "Medical Article",
          description,
          image: post.featured_image,
          publishedAt: post.created_at,
        })}
      />
      {post.featured_image ? (
        <BlogHero
          title={post.title || "Untitled"}
          imageUrl={post.featured_image}
          category="Insights"
          publishedAt={formattedDate}
        />
      ) : (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <span className="badge-capsule mb-4">Insights</span>
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
              {post.title || "Untitled"}
            </h1>
            <time dateTime={post.created_at} className="text-sm uppercase tracking-widest text-foreground-subtle">
              {formattedDate}
            </time>
          </div>
        </div>
      )}

      <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-background-soft border border-border shadow-sm p-8">
          {post.excerpt && (
            <p className="text-foreground-muted text-lg mb-6 leading-relaxed">
              {post.excerpt}
            </p>
          )}
          <div className="text-foreground-muted leading-relaxed whitespace-pre-line">
            {post.content}
          </div>
        </div>
      </div>
    </article>
  );
}
