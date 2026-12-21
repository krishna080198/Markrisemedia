"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  MessageCircle,
  MapPin,
  BookOpen,
  TrendingUp,
  GraduationCap,
  Mail,
} from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/brand";
import { SplitReveal } from "./SplitReveal";

const FOUNDER_LINKEDIN = "https://www.linkedin.com/in/-krishna-chauhan/";
const FOUNDER_TOPMATE = "https://topmate.io/krishna_chauhan_14";
const FOUNDER_EMAIL = "mailto:krishnachauhan8585@gmail.com";

const FOUNDER_HIGHLIGHTS = [
  {
    icon: TrendingUp,
    label: "Independent Trader",
    detail: "Indian Equity, F&O, Forex & Crypto since 2020",
  },
  {
    icon: BookOpen,
    label: "Author",
    detail: "From Novice to Ninja ",
  },
  {
    icon: GraduationCap,
    label: "B.Com · ARSD College",
    detail: "Atma Ram Sanatan Dharma College, Delhi University",
  },
  
];

export function MeetFounderSection({ id = "founder" }: { id?: string }) {
  return (
    <section
      id={id}
      className="relative px-4 py-24 sm:px-8 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="glass-panel-strong relative overflow-hidden rounded-3xl p-7 sm:p-10 lg:p-14">
          {/* Concentric background arcs echoing Markrise logo */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 400"
            className="pointer-events-none absolute -right-24 -top-24 h-[440px] w-[440px] opacity-20"
          >
            <path
              d="M 240 20 A 180 180 0 0 0 240 380"
              fill="none"
              stroke="#5A1013"
              strokeWidth="4"
            />
            <path
              d="M 242 68 A 132 132 0 0 0 242 332"
              fill="none"
              stroke="#9E191C"
              strokeWidth="10"
            />
            <path
              d="M 244 120 A 80 80 0 0 0 244 280"
              fill="none"
              stroke="#E8272A"
              strokeWidth="14"
            />
            <circle
              cx="250"
              cy="200"
              r="24"
              fill="#0F0E0F"
              stroke="#E8272A"
              strokeWidth="12"
            />
          </svg>

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="group relative mx-auto aspect-[4/5] w-full max-w-[400px] overflow-hidden rounded-3xl border border-[#E8272A]/50 bg-[#0F0E0F] shadow-[0_26px_80px_rgba(90,16,19,0.62)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/founder.jpg"
                  alt="Krishna Chauhan, Founder of Markrise Media"
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                  loading="lazy"
                  decoding="async"
                />

                {/* Subtle crimson border glow & bottom fade */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0E0F] via-[#0F0E0F]/15 to-transparent"
                />

                <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-[#E8272A]/60 bg-[#0F0E0F]/80 px-3.5 py-1.5 backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#E8272A]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white">
                    Founder · Since Jan 2025
                  </span>
                </div>

                {/* Bottom overlay name bar */}
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-display text-3xl tracking-wide text-white">
                    Krishna Chauhan
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8272A]">
                    <MapPin className="h-3.5 w-3.5" />
                     Delhi 
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Bio & Verified Credentials from LinkedIn PDF */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-7"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
                Meet Our Founder
              </p>
              <SplitReveal
                text="KRISHNA CHAUHAN"
                as="h2"
                className="font-display text-section mt-2 text-white"
              />
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#929292]">
                Founder of Markrise · Building Brands Through Performance Marketing, Ads &amp; Media
              </p>

              <blockquote className="mt-5 border-l-2 border-[#E8272A] pl-4 text-base font-light italic text-white/95 sm:text-lg">
                &ldquo;At 13, I placed my first trade. The market does not care
                about your feelings—only discipline and risk management. That
                mindset changed how I look at Marketing & business.&rdquo;
              </blockquote>

              <p className="mt-4 max-w-2xl text-sm font-light leading-relaxed text-[#929292] sm:text-base">
                Most brands treat marketing like gambling—boosting posts,
                running blind campaigns, and praying for sales. We built{" "}
                <strong className="font-semibold text-white">Markrise Media</strong>{" "}
                to replace vanity metrics and empty hype with honest testing,
                clear numbers, and sustainable growth: short-form reels that
                drive real intent, data-backed Meta &amp; Google Ads, and sharp
                creative systems that turn attention into qualified leads.
              </p>

              {/* Credentials Grid */}
              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FOUNDER_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="glass-panel flex items-start gap-3.5 rounded-2xl p-4"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8272A]/40 bg-[#5A1013]/45 text-[#E8272A]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-xs font-light text-[#929292]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action Chips */}
              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  "Performance Marketing",
                  "Performance Ads",
                  "Financial Market Analysis",
                  "Business Growth",
                  "Digital Media Strategy",
                  "Brand Building",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 bg-[#0F0E0F]/80 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Direct Connect Links */}
              <div className="mt-8 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center">
                <a
                  href={FOUNDER_LINKEDIN}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-interactive inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_28px_rgba(232,39,42,0.4)]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  LinkedIn
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href={FOUNDER_TOPMATE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0F0E0F]/80 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-[#E8272A]"
                >
                  Topmate
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#E8272A]" />
                </a>

                <a
                  href={buildWhatsAppUrl(
                    `Hi Krishna! I came across ${BRAND.name} and would love to connect.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0F0E0F]/80 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-[#E8272A]"
                >
                  <MessageCircle className="h-4 w-4 text-[#E8272A]" />
                  WhatsApp
                </a>

                <a
                  href={FOUNDER_EMAIL}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0F0E0F]/80 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-[#E8272A]"
                >
                  <Mail className="h-4 w-4 text-[#E8272A]" />
                  Email
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
