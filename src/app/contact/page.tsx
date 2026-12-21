import React from "react";
import type { Metadata } from "next";
import { MessageCircle, Phone, MapPin, ShieldCheck } from "lucide-react";
import { BRAND, LOCAL_INDUSTRIES, buildWhatsAppUrl } from "@/lib/brand";
import { ContactPanel } from "@/components/ContactPanel";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get a free audit of your business's digital presence—from its website and social media to content and marketing. Contact Markrise Media in Noida, Delhi & NCR.",
};

export default function ContactPage() {
  return (
    <div className="relative pt-28 sm:pt-36">
      <section className="mx-auto max-w-[1440px] px-4 pb-28 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
              Contact Markrise Media
            </p>
            <h1 className="font-display text-hero mt-3 text-white">
              LET&apos;S <span className="text-[#E8272A]">RISE.</span>
            </h1>
            <p className="mt-5 max-w-md text-base font-light leading-relaxed text-[#929292]">
              Ready to replace empty likes with real enquiries? Tell us about
              your business and we&apos;ll start with a complimentary audit of
              your website, social media, content, and marketing.
            </p>

            <div className="mt-8 space-y-4">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel flex items-center gap-4 rounded-2xl p-5 transition-colors hover:border-[#E8272A]"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5A1013] to-[#E8272A] text-white">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
                    WhatsApp Direct
                  </p>
                  <p className="font-display text-2xl text-white">
                    {BRAND.phoneDisplay}
                  </p>
                </div>
              </a>

              <a
                href={BRAND.phoneHref}
                className="glass-panel flex items-center gap-4 rounded-2xl p-5 transition-colors hover:border-[#E8272A]"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E8272A]/50 bg-[#0F0E0F] text-[#E8272A]">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#929292]">
                    Call Directly
                  </p>
                  <p className="font-display text-2xl text-white">
                    {BRAND.phoneDisplay}
                  </p>
                </div>
              </a>

              <div className="glass-panel flex items-start gap-4 rounded-2xl p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0F0E0F] text-[#E8272A]">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#929292]">
                    Service Area
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    {BRAND.location}
                  </p>
                  <p className="mt-1 text-xs text-[#929292]">
                    {LOCAL_INDUSTRIES.join(" · ")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-[#929292]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#E8272A]" />
                <span>
                  No obligation. Every new brand qualifies for a free digital
                  presence audit.
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactPanel />
          </div>
        </div>
      </section>
    </div>
  );
}
