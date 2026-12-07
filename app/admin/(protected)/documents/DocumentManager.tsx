"use client";

import { useMemo, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Pencil,
  Trash2,
  UploadCloud,
  X,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  categoryLabel,
  DOCUMENT_CATEGORIES,
  formatFileSize,
  type DocumentRow,
} from "@/lib/doctor-content";
import { cn } from "@/lib/utils";
import { Field, Notice, Panel, inputClass, refreshWebsite } from "../_ui";

const MAX_BYTES = 10 * 1024 * 1024;
const COLUMNS = "id, title, description, category, file_path, file_url, file_size, is_published, created_at";

function titleFromFileName(name: string) {
  return name
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

function safeFileName(name: string) {
  const base = name
    .replace(/\.pdf$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${Date.now()}-${base || "document"}.pdf`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export default function DocumentManager({
  initialDocuments,
  loadError,
}: {
  initialDocuments: DocumentRow[];
  loadError: string | null;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [documents, setDocuments] = useState(initialDocuments);

  // Upload form
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("notice");
  const [publish, setPublish] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // List actions
  const [busyId, setBusyId] = useState<number | null>(null);
  const [listError, setListError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState({ title: "", description: "", category: "notice" });
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const pickFile = (f: File | undefined | null) => {
    setUploadMessage(null);
    if (!f) return;
    const isPdf = f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setUploadMessage({ tone: "error", text: "Only PDF files can be uploaded." });
      return;
    }
    if (f.size > MAX_BYTES) {
      setUploadMessage({ tone: "error", text: `That file is ${formatFileSize(f.size)}. The limit is 10 MB.` });
      return;
    }
    setFile(f);
    if (!title.trim()) setTitle(titleFromFileName(f.name));
  };

  const resetForm = () => {
    setFile(null);
    setTitle("");
    setDescription("");
    setCategory("notice");
    setPublish(true);
    if (fileInput.current) fileInput.current.value = "";
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploading) return;
    setUploadMessage(null);
    if (!file) {
      setUploadMessage({ tone: "error", text: "Please choose a PDF file first." });
      return;
    }
    if (!title.trim()) {
      setUploadMessage({ tone: "error", text: "Please give the document a title." });
      return;
    }

    setIsUploading(true);
    const path = safeFileName(file.name);
    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(path, file, { contentType: "application/pdf", cacheControl: "3600", upsert: false });

    if (uploadError) {
      setUploadMessage({ tone: "error", text: `Upload failed: ${uploadError.message}` });
      setIsUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("documents").getPublicUrl(path);
    const { data: row, error: insertError } = await supabase
      .from("documents")
      .insert({
        title: title.trim(),
        description: description.trim() || null,
        category,
        file_path: path,
        file_url: urlData.publicUrl,
        file_size: file.size,
        is_published: publish,
      })
      .select(COLUMNS)
      .single();

    if (insertError || !row) {
      // Don't leave an orphaned file behind.
      await supabase.storage.from("documents").remove([path]);
      setUploadMessage({ tone: "error", text: `Could not save the document: ${insertError?.message ?? "unknown error"}` });
      setIsUploading(false);
      return;
    }

    setDocuments((docs) => [row as DocumentRow, ...docs]);
    await refreshWebsite();
    setUploadMessage({
      tone: "success",
      text: publish ? `“${title.trim()}” is uploaded and now on your website.` : `“${title.trim()}” is uploaded (hidden from the website).`,
    });
    resetForm();
    setIsUploading(false);
  };

  const togglePublished = async (doc: DocumentRow) => {
    setBusyId(doc.id);
    setListError("");
    const { error } = await supabase.from("documents").update({ is_published: !doc.is_published }).eq("id", doc.id);
    if (error) {
      setListError(error.message);
    } else {
      setDocuments((docs) => docs.map((d) => (d.id === doc.id ? { ...d, is_published: !d.is_published } : d)));
      await refreshWebsite();
    }
    setBusyId(null);
  };

  const startEdit = (doc: DocumentRow) => {
    setEditingId(doc.id);
    setEditDraft({ title: doc.title, description: doc.description ?? "", category: doc.category ?? "other" });
  };

  const saveEdit = async (doc: DocumentRow) => {
    if (!editDraft.title.trim()) {
      setListError("Title can't be empty.");
      return;
    }
    setBusyId(doc.id);
    setListError("");
    const patch = {
      title: editDraft.title.trim(),
      description: editDraft.description.trim() || null,
      category: editDraft.category,
    };
    const { error } = await supabase.from("documents").update(patch).eq("id", doc.id);
    if (error) {
      setListError(error.message);
    } else {
      setDocuments((docs) => docs.map((d) => (d.id === doc.id ? { ...d, ...patch } : d)));
      setEditingId(null);
      await refreshWebsite();
    }
    setBusyId(null);
  };

  const deleteDoc = async (doc: DocumentRow) => {
    setBusyId(doc.id);
    setListError("");
    const { data, error } = await supabase.from("documents").delete().eq("id", doc.id).select("id");
    if (error || !data?.length) {
      setListError(error?.message ?? "This document could not be deleted. You may not have permission.");
      setBusyId(null);
      return;
    }
    await supabase.storage.from("documents").remove([doc.file_path]);
    setDocuments((docs) => docs.filter((d) => d.id !== doc.id));
    setConfirmDeleteId(null);
    await refreshWebsite();
    setBusyId(null);
  };

  const publishedCount = documents.filter((d) => d.is_published).length;

  return (
    <div className="space-y-6">
      {loadError && (
        <Notice tone="error">
          Documents couldn&apos;t be loaded: {loadError}. If this is a new setup, run <code>supabase/schema.sql</code> in Supabase first.
        </Notice>
      )}

      {/* Upload */}
      <Panel title="Upload a new PDF" description="Step 1: choose the file. Step 2: check the title. Step 3: press Upload." where="Updates & Downloads section">
        <form onSubmit={handleUpload} className="space-y-5">
          <label
            htmlFor="pdf-file"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              pickFile(e.dataTransfer.files?.[0]);
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors",
              isDragging ? "border-primary bg-primary/10" : file ? "border-primary/40 bg-primary/5" : "border-border hover:border-primary/40 hover:bg-muted/50"
            )}
          >
            {file ? (
              <>
                <FileText className="h-10 w-10 text-primary" aria-hidden="true" />
                <span className="font-semibold text-foreground">{file.name}</span>
                <span className="text-sm text-muted-foreground">{formatFileSize(file.size)} · Click to choose a different file</span>
              </>
            ) : (
              <>
                <UploadCloud className="h-10 w-10 text-primary" aria-hidden="true" />
                <span className="font-semibold text-foreground">Click to choose a PDF, or drag it here</span>
                <span className="text-sm text-muted-foreground">PDF only · up to 10 MB</span>
              </>
            )}
            <input
              ref={fileInput}
              id="pdf-file"
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={(e) => pickFile(e.target.files?.[0])}
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Title" htmlFor="doc-title" required hint="What patients will see, e.g. “Dengue prevention guide”.">
              <input id="doc-title" className={inputClass} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Type" htmlFor="doc-category">
              <select id="doc-category" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Short description (optional)" htmlFor="doc-desc" className="sm:col-span-2">
              <textarea id="doc-desc" rows={2} maxLength={1000} className={cn(inputClass, "resize-y")} value={description} onChange={(e) => setDescription(e.target.value)} />
            </Field>
          </div>

          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} className="h-5 w-5 accent-[var(--site-primary)]" />
            <span>
              <span className="font-semibold text-foreground">Show on my website now</span>
              <span className="block text-muted-foreground">Untick to upload it hidden, and show it later.</span>
            </span>
          </label>

          {uploadMessage && <Notice tone={uploadMessage.tone}>{uploadMessage.text}</Notice>}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={isUploading || !file}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
              {isUploading ? "Uploading..." : "Upload PDF"}
            </button>
            {file && !isUploading && (
              <button type="button" onClick={resetForm} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted">
                Cancel
              </button>
            )}
          </div>
        </form>
      </Panel>

      {/* List */}
      <Panel
        title="Your documents"
        description={
          documents.length
            ? `${documents.length} uploaded · ${publishedCount} showing on the website`
            : "Nothing uploaded yet. Your first PDF will appear here."
        }
      >
        {listError && (
          <div className="mb-4">
            <Notice tone="error">{listError}</Notice>
          </div>
        )}
        {documents.length > 0 && (
          <ul className="space-y-3">
            {documents.map((doc) => {
              const busy = busyId === doc.id;
              const editing = editingId === doc.id;
              return (
                <li key={doc.id} className="rounded-xl border border-border bg-background p-4">
                  {editing ? (
                    <div className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Title" htmlFor={`edit-title-${doc.id}`}>
                          <input id={`edit-title-${doc.id}`} className={inputClass} value={editDraft.title} onChange={(e) => setEditDraft((d) => ({ ...d, title: e.target.value }))} />
                        </Field>
                        <Field label="Type" htmlFor={`edit-cat-${doc.id}`}>
                          <select id={`edit-cat-${doc.id}`} className={inputClass} value={editDraft.category} onChange={(e) => setEditDraft((d) => ({ ...d, category: e.target.value }))}>
                            {DOCUMENT_CATEGORIES.map((c) => (
                              <option key={c.value} value={c.value}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </Field>
                        <Field label="Description" htmlFor={`edit-desc-${doc.id}`} className="sm:col-span-2">
                          <textarea id={`edit-desc-${doc.id}`} rows={2} className={cn(inputClass, "resize-y")} value={editDraft.description} onChange={(e) => setEditDraft((d) => ({ ...d, description: e.target.value }))} />
                        </Field>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" disabled={busy} onClick={() => saveEdit(doc)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
                          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                          Save
                        </button>
                        <button type="button" onClick={() => setEditingId(null)} className="rounded-lg px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
                          <FileText className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-semibold text-foreground">{doc.title}</p>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                doc.is_published ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"
                              )}
                            >
                              {doc.is_published ? "On website" : "Hidden"}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {categoryLabel(doc.category)} · {formatDate(doc.created_at)}
                            {doc.file_size ? ` · ${formatFileSize(doc.file_size)}` : ""}
                          </p>
                        </div>
                      </div>

                      {confirmDeleteId === doc.id ? (
                        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-red-500/10 p-2">
                          <span className="px-1 text-sm font-medium text-red-700 dark:text-red-300">Delete permanently?</span>
                          <button type="button" disabled={busy} onClick={() => deleteDoc(doc)} className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">
                            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                            Yes, delete
                          </button>
                          <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label="Cancel delete">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted">
                            <ExternalLink className="h-3.5 w-3.5" />
                            Open
                          </a>
                          <button type="button" onClick={() => startEdit(doc)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted">
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button type="button" disabled={busy} onClick={() => togglePublished(doc)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50">
                            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : doc.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            {doc.is_published ? "Hide" : "Show"}
                          </button>
                          <button type="button" onClick={() => setConfirmDeleteId(doc.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400">
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
