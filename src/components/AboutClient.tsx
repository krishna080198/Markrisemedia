"use client";

import React from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import {
  BRAND,
  LOCAL_INDUSTRIES,
  PROCESS_STEPS,
  STUDIO_ROLES,
} from "@/lib/brand";
import { SplitReveal } from "./SplitReveal";
import { useGlobal } from "./GlobalContext";
import { MeetFounderSection } from "./MeetFounderSection";

const AboutShapesCanvas = dynamic(
  () => import("./three/AboutShapesCanvas").then((m) => m.AboutShapesCanvas),
  { ssr: false }
);

const VALUES = [
  {
    title: "Enquiries Over Ego",
    text: "Vanity likes look nice in screenshots. Qualified calls and WhatsApp messages build real businesses.",
  },
  {
    title: "In-House Craft",
    text: "Strategy, shoots, edits, and design stay under one roof so quality stays razor sharp and deadlines stay tight.",
  },
  {
    title: "Signal Above Noise",
    text: "Inspired by our concentric red arcs, every creative carries one bold message travelling straight to the right buyer.",
  },
  {
    title: "Weekly Accountability",
    text: "We review campaigns weekly, cut what stalls, and double down on hooks and audiences bringing real intent.",
  },
];

export function AboutClient() {
  const { navigateWithTransition } = useGlobal();

  return (
    <div className="relative pt-28 sm:pt-36">
      {/* Intro */}
      <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-8 lg:px-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
          About Markrise Media
        </p>
        <SplitReveal
          text="HEARD. SEEN. REMEMBERED."
          as="h1"
          className="font-display text-hero mt-3 text-white"
        />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <p className="text-lg font-light leading-relaxed text-white/90 lg:col-span-7">
            Markrise Media is a digital marketing and media creation agency
            built for brands that want more than pretty feeds. We believe{" "}
            <strong className="font-semibold text-[#E8272A]">
              likes don&apos;t pay the bills, leads do
            </strong>
            . So everything we make—from an ad to a reel to a post design—is
            engineered to get noticed and bring in real enquiries.
          </p>
          <div className="glass-panel rounded-2xl p-6 lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
              Our Brand Identity
            </p>
            <p className="mt-2 text-sm font-light leading-relaxed text-[#929292]">
              Built strictly in red, black, and white. Our logo&apos;s concentric
              signal arcs stand for a message travelling outward and a brand
              rising above the noise.
            </p>
          </div>
        </div>
      </section>

      {/* Meet Our Founder */}
      <MeetFounderSection />

      {/* Values with floating 3D shapes */}
      <section className="border-y border-white/10 bg-[#0F0E0F]/55 px-4 py-20 backdrop-blur-sm sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
              What Drives Us
            </p>
            <h2 className="font-display text-section mt-2 text-white">
              FOUR CORE SIGNALS
            </h2>
          </div>

          <AboutShapesCanvas />

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ delay: i * 0.08 }}
                className="glass-panel rounded-2xl p-6"
              >
                <span className="font-display text-2xl text-[#E8272A]">
                  0{i + 1}
                </span>
                <h3 className="mt-2 font-display text-2xl text-white">
                  {v.title}
                </h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-[#929292]">
                  {v.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Animated Process Timeline */}
      <section className="mx-auto max-w-[1200px] px-4 py-24 sm:px-8 lg:px-12">
        <div className="mb-14 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
            Our Workflow
          </p>
          <h2 className="font-display text-section mt-2 text-white">
            FROM AUDIT TO SCALE
          </h2>
        </div>

        <div className="relative space-y-8 before:absolute before:bottom-2 before:left-5 before:top-2 before:w-[2px] before:bg-gradient-to-b before:from-[#5A1013] before:via-[#E8272A] before:to-[#5A1013] sm:before:left-1/2">
          {PROCESS_STEPS.map((item, idx) => {
            const left = idx % 2 === 0;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: left ? -28 : 28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.55 }}
                className={`relative flex flex-col sm:w-1/2 ${
                  left ? "sm:pr-10 sm:text-right" : "sm:ml-auto sm:pl-10"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#E8272A] bg-[#0F0E0F] font-display text-sm text-white shadow-[0_0_20px_rgba(232,39,42,0.5)] ${
                    left
                      ? "left-0 sm:left-auto sm:-right-5"
                      : "left-0 sm:-left-5"
                  }`}
                >
                  {item.step}
                </span>
                <div className="glass-panel ml-14 rounded-2xl p-6 sm:ml-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
                    {item.subtitle}
                  </p>
                  <h3 className="mt-1 font-display text-3xl text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm font-light text-[#929292]">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Team Desks — 3D Flip Cards */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:px-12">
        <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
              In-House Desks
            </p>
            <h2 className="font-display text-section mt-2 text-white">
              HOW OUR TEAM IS BUILT
            </h2>
          </div>
          <p className="text-xs uppercase tracking-[0.24em] text-[#929292]">
            Hover or tap any card to flip
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO_ROLES.map((desk) => (
            <div
              key={desk.label}
              className="perspective-1200 group h-[290px]"
              tabIndex={0}
            >
              <div className="preserve-3d relative h-full w-full transition-transform duration-700 group-hover:[transform:rotateY(180deg)] group-focus:[transform:rotateY(180deg)]">
                {/* Front */}
                <div className="backface-hidden glass-panel absolute inset-0 flex flex-col justify-between rounded-2xl p-6">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E8272A]">
                    {desk.label}
                  </span>
                  <div>
                    <h3 className="font-display text-3xl text-white">
                      {desk.role}
                    </h3>
                    <p className="mt-2 text-sm font-light text-[#929292]">
                      {desk.frontNote}
                    </p>
                  </div>
                </div>
                {/* Back */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#E8272A] bg-gradient-to-br from-[#5A1013] to-[#0F0E0F] p-6">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/80">
                    Inside The Desk
                  </span>
                  <p className="text-sm font-light leading-relaxed text-white">
                    {desk.backDetails}
                  </p>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8272A]">
                    Markrise Media
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Local NCR Focus */}
      <section className="mx-auto max-w-[1440px] px-4 pb-28 pt-12 sm:px-8 lg:px-12">
        <div className="glass-panel-strong flex flex-col items-start justify-between gap-8 rounded-3xl p-8 sm:p-12 lg:flex-row lg:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E8272A]">
              Local Growth Focus
            </p>
            <h2 className="font-display text-section mt-2 text-white">
              {BRAND.location}
            </h2>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {LOCAL_INDUSTRIES.map((ind) => (
                <span
                  key={ind}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0F0E0F]/80 px-4 py-2 text-xs text-white"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#E8272A]" />
                  {ind}
                </span>
              ))}
            </div>
          </div>

          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/contact");
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-transform hover:scale-105"
          >
            Book Free Audit
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
