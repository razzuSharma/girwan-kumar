"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Stethoscope } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const navLinks = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#services", label: "Services" },
  { href: "/#qualifications", label: "Credentials" },
  { href: "/#clinic", label: "Clinic" },
  { href: "/#contact", label: "Contact" },
  { href: "/blog", label: "Blog" },
];

export default function Navigation({ specialty = "Internal Medicine" }: { specialty?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
          ? "bg-background/80 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent"
        }`}
    >
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/#home" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-foreground tracking-tight leading-none">
                Dr. Girwan Kumar
              </span>
              <span className="text-[10px] text-primary font-semibold uppercase tracking-widest mt-1">
                {specialty}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <ul className="flex items-center gap-6">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-foreground-muted hover:text-primary transition-colors relative group/link"
                    onClick={handleLinkClick}
                  >
                    {link.label}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover/link:w-full" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4">
              <ThemeToggle />
              <Link
                href="/admin/login"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border px-3 py-2 text-xs font-semibold text-foreground-muted transition-colors hover:border-primary/40 hover:text-primary"
                title="Doctor Login"
              >
                <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">Doctor Login</span>
                <span className="sr-only xl:hidden">Doctor Login</span>
              </Link>
              <Link
                href="/#contact"
                className="btn-pill btn-pill-primary text-sm px-6 py-2.5 whitespace-nowrap"
              >
                Book Appointment
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-3 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              className="p-2 text-foreground hover:bg-background-soft rounded-xl transition-colors"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                {isOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M3 12h18M3 6h18M3 18h18" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-background/95 backdrop-blur-xl border-t border-border animate-in slide-in-from-top duration-300">
            <ul className="py-4 space-y-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block px-6 py-4 text-sm font-medium text-foreground-muted hover:text-primary hover:bg-primary/5 transition-colors"
                    onClick={handleLinkClick}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/admin/login"
                  className="block px-6 py-4 text-sm font-medium text-foreground-muted hover:text-primary hover:bg-primary/5 transition-colors"
                  onClick={handleLinkClick}
                >
                  Doctor Login
                </Link>
              </li>
              <li className="p-6">
                <Link
                  href="/#contact"
                  className="btn-pill btn-pill-primary w-full py-4 text-center"
                  onClick={handleLinkClick}
                >
                  Book Appointment
                </Link>
              </li>
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}
