"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle, Phone, MapPin } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/brand";
import { BrandLogo } from "./BrandLogo";
import { useGlobal } from "./GlobalContext";

export function Footer() {
  const { navigateWithTransition } = useGlobal();

  const nav = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    navigateWithTransition(href);
  };

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#0F0E0F]/95 backdrop-blur-xl">
      {/* Top crimson gradient rule */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#E8272A] to-transparent opacity-70"
      />

      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              href="/"
              onClick={(e) => nav(e, "/")}
              className="inline-flex"
              aria-label="Markrise Media Home"
            >
              <BrandLogo size="lg" />
            </Link>
            <p className="mt-5 max-w-md text-sm font-light leading-relaxed text-[#929292]">
              Likes don&apos;t pay the bills, leads do. We combine performance
              ads, cinematic reels, and unmistakable design to turn attention
              into real enquiries for brands across Noida, Delhi &amp; NCR.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-transform hover:scale-105"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Us
              </a>
              <a
                href={BRAND.phoneHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold tracking-wider text-white transition-colors hover:border-[#E8272A]"
              >
                <Phone className="h-4 w-4 text-[#E8272A]" />
                {BRAND.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-display text-lg tracking-wider text-white">
                Pages
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#929292]">
                {[
                  { href: "/", label: "Home" },
                  { href: "/services", label: "Services" },
                  { href: "/work", label: "Work" },
                  { href: "/about", label: "About" },
                  { href: "/contact", label: "Contact" },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => nav(e, item.href)}
                      className="transition-colors hover:text-[#E8272A]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-lg tracking-wider text-white">
                Capabilities
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#929292]">
                {[
                  "Meta & Google Ads",
                  "Reels & Video Editing",
                  "Digital Designs",
                  "Cinematography & Shoots",
                  "Social Media Management",
                  "Lead Generation",
                ].map((service) => (
                  <li key={service}>
                    <a
                      href="/services"
                      onClick={(e) => nav(e, "/services")}
                      className="transition-colors hover:text-white"
                    >
                      {service}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-display text-lg tracking-wider text-white">
                Direct Line
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#929292]">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E8272A]" />
                  <span>{BRAND.location}</span>
                </li>
                <li>
                  <a
                    href={BRAND.phoneHref}
                    className="inline-flex items-center gap-1 text-white transition-colors hover:text-[#E8272A]"
                  >
                    {BRAND.phoneDisplay}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
                <li className="pt-2">
                  <a
                    href="/admin"
                    onClick={(e) => nav(e, "/admin")}
                    className="text-xs uppercase tracking-[0.2em] text-[#929292]/80 transition-colors hover:text-[#E8272A]"
                  >
                    Portfolio Admin
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#929292] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Markrise Media. All rights reserved.</p>
          <p className="uppercase tracking-[0.28em]">
            Boost your brand · <span className="text-[#E8272A]">Likes ≠ Leads</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
