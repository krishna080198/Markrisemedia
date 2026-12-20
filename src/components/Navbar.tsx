"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowUpRight, Phone } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { BrandLogo } from "./BrandLogo";
import { ScrambleText } from "./ScrambleText";
import { useGlobal } from "./GlobalContext";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { navigateWithTransition } = useGlobal();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const handleLink = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    navigateWithTransition(href);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-all duration-300 ${
          scrolled
            ? "border-b border-white/10 bg-[#0F0E0F]/88 py-1.5 backdrop-blur-xl"
            : "bg-gradient-to-b from-[#0F0E0F]/88 to-transparent py-1.5"
        }`}
      >
        <div className="mx-auto flex h-10 w-full max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <Link
            href="/"
            onClick={(e) => handleLink(e, "/")}
            aria-label="Markrise Media Home"
            className="flex h-10 max-w-[160px] shrink-0 items-center overflow-hidden"
          >
            <BrandLogo size="sm" />
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden min-w-0 items-center gap-5 xl:flex"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLink(e, link.href)}
                  className={`group relative py-1 text-xs font-semibold uppercase tracking-[0.2em] transition-colors ${
                    active ? "text-white" : "text-[#929292] hover:text-white"
                  }`}
                >
                  <ScrambleText text={link.label} />
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left bg-gradient-to-r from-[#5A1013] to-[#E8272A] transition-transform duration-300 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="hidden shrink-0 items-center gap-3 xl:flex">
            <a
              href={BRAND.phoneHref}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-[11px] font-semibold tracking-wider text-white/90 transition-colors hover:border-[#E8272A] hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-[#E8272A]" />
              {BRAND.phoneDisplay}
            </a>
            <a
              href="/contact"
              onClick={(e) => handleLink(e, "/contact")}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_0_24px_rgba(232,39,42,0.35)] transition-transform duration-300 hover:scale-105"
            >
              Free Ad Audit
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#0F0E0F]/80 text-white xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            role="dialog"
            aria-label="Mobile Navigation"
            className="fixed inset-0 z-[79] flex min-h-[100dvh] flex-col justify-between overflow-y-auto bg-[#0F0E0F]/98 px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(7rem,env(safe-area-inset-top))] backdrop-blur-2xl xl:hidden"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav className="flex flex-col gap-5">
              {NAV_LINKS.map((link, idx) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleLink(e, link.href)}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`font-display text-5xl tracking-tight transition-colors ${
                      active ? "text-[#E8272A]" : "text-white hover:text-[#E8272A]"
                    }`}
                  >
                    {link.label}
                  </motion.a>
                );
              })}
            </nav>

            <div className="space-y-4 border-t border-white/10 pt-6">
              <p className="text-xs uppercase tracking-[0.25em] text-[#929292]">
                {BRAND.coreMessage} · {BRAND.location}
              </p>
              <a
                href="/contact"
                onClick={(e) => handleLink(e, "/contact")}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white"
              >
                Get Free Ad Audit
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={BRAND.phoneHref}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-xs font-semibold tracking-widest text-white"
              >
                <Phone className="h-4 w-4 text-[#E8272A]" />
                {BRAND.phoneDisplay}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
