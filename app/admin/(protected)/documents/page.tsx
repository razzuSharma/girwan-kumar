import { requireUser } from "@/lib/supabase/auth";
import type { DocumentRow } from "@/lib/doctor-content";
import DocumentManager from "./DocumentManager";
import { PageHeader } from "../_ui";

export const metadata = { title: "PDF Documents" };

export default async function AdminDocumentsPage() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("documents")
    .select("id, title, description, category, file_path, file_url, file_size, is_published, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        title="PDF Documents"
        description="Upload notices, health guides or forms as PDF files. Patients can open and download them from the “Updates & Downloads” section of your website."
      />
      <DocumentManager initialDocuments={(data ?? []) as DocumentRow[]} loadError={error?.message ?? null} />
    </div>
  );
}
