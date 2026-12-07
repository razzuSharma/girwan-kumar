"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ExternalLink,
  FileText,
  Home,
  PencilLine,
  Stethoscope,
  UserRoundPen,
} from "lucide-react";
import ThemeToggle from "@/app/components/ThemeToggle";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Home", hint: "Overview & to-do list", icon: Home },
  { href: "/admin/appointments", label: "Appointments", hint: "Patient requests", icon: CalendarCheck },
  { href: "/admin/profile", label: "My Website Details", hint: "Profile, bio, hours, credentials", icon: UserRoundPen },
  { href: "/admin/documents", label: "PDF Documents", hint: "Upload notices & guides", icon: FileText },
  { href: "/admin/posts", label: "Health Articles", hint: "Write blog posts", icon: PencilLine },
];

export default function Sidebar() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  // On phones the menu is a sideways-scrolling row: keep the current page's button visible.
  useEffect(() => {
    navRef.current
      ?.querySelector<HTMLElement>('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="doctor-panel relative overflow-hidden p-4 text-white lg:p-5">
        <svg className="pointer-events-none absolute -bottom-1 left-0 h-8 w-full text-white/25" viewBox="0 0 300 30" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d="M0 18 H110 L120 18 L127 5 L136 28 L145 2 L153 22 L160 18 H300" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
              <Stethoscope className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold leading-none">Doctor Portal</p>
              <p className="mt-1 whitespace-nowrap text-xs text-white/75">Dr. Girwan Kumar</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </div>

      <nav ref={navRef} aria-label="Doctor Portal" className="flex gap-1 overflow-x-auto p-2 lg:block lg:space-y-1 lg:p-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-2 transition-colors lg:gap-3 lg:px-3 lg:py-2.5",
                isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-muted"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg lg:h-9 lg:w-9",
                  isActive ? "bg-white/20" : "bg-primary/10 text-primary"
                )}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block whitespace-nowrap text-sm font-semibold leading-tight">{item.label}</span>
                <span className={cn("hidden truncate text-xs lg:block", isActive ? "text-white/80" : "text-muted-foreground")}>
                  {item.hint}
                </span>
              </span>
            </Link>
          );
        })}

        <div className="my-2 hidden border-t border-border lg:block" />
        <Link
          href="/"
          target="_blank"
          rel="noopener"
          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-medium text-muted-foreground lg:gap-3 lg:px-3 lg:py-2.5 transition-colors hover:bg-muted hover:text-foreground"
        >
          <span className="flex h-8 w-8 items-center justify-center lg:h-9 lg:w-9">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </span>
          View my website
        </Link>
      </nav>
    </div>
  );
}
