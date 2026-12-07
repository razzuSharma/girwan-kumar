import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { absoluteUrl } from "@/lib/site";

// Rebuild the sitemap at most once an hour so new blog posts appear automatically.
export const revalidate = 3600;

async function getPublishedPosts() {
  const { supabaseUrl, supabaseKey } = getSupabasePublicEnv();
  if (!supabaseUrl || !supabaseKey) return [];

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase
      .from("posts")
      .select("slug, created_at, featured_image")
      .eq("is_published", true)
      .not("slug", "is", null)
      .order("created_at", { ascending: false })
      .limit(5000);
    if (error) return [];
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  const latestPost = posts[0]?.created_at ? new Date(posts[0].created_at) : new Date();

  return [
    {
      url: absoluteUrl("/"),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      images: [absoluteUrl("/Girwan.png")],
    },
    {
      url: absoluteUrl("/blog"),
      lastModified: latestPost,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    { url: absoluteUrl("/downloads"), changeFrequency: "weekly", priority: 0.5 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.2 },
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: new Date(post.created_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      ...(post.featured_image ? { images: [post.featured_image as string] } : {}),
    })),
  ];
}
