import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { requireUser } from "@/lib/supabase/auth";
import PostsList from "./PostsList";
import { PageHeader } from "../_ui";

export const metadata = { title: "Health Articles" };

type PostRow = {
  id: number;
  title: string | null;
  created_at: string;
};

export default async function AdminPostsPage() {
  const { supabase, user } = await requireUser();

  const { data: posts } = await supabase
    .from("posts")
    .select("id, title, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Health Articles"
        description="Short articles for patients, shown on the Blog page of your website. They also help patients find you on Google."
        actions={
          <Link href="/admin/posts/new" className={cn(buttonVariants({ variant: "default" }), "w-fit")}>
            <Plus className="h-4 w-4" />
            Write a new article
          </Link>
        }
      />

      <PostsList initialPosts={(posts ?? []) as PostRow[]} userId={user.id} />
    </div>
  );
}
