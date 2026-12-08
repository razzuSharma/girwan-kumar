import type { Metadata } from "next";
import LogoutButton from "./LogoutButton";
import Sidebar from "./Sidebar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Doctor Portal", template: "%s | Doctor Portal" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30 text-foreground">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="min-w-0 space-y-4 lg:sticky lg:top-6 lg:h-fit">
            <Sidebar />
            <LogoutButton />
          </aside>
          <main className="min-w-0 space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
