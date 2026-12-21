"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ArrowDown, Sparkles, MapPin } from "lucide-react";
import {
  BRAND,
  HERO_ROTATING_LINES,
  LOCAL_INDUSTRIES,
  MARQUEE_ITEMS_BOTTOM,
  MARQUEE_ITEMS_TOP,
  PROCESS_STEPS,
  SERVICES,
} from "@/lib/brand";
import { Project } from "@/types/project";
import { useGlobal } from "./GlobalContext";
import { SplitReveal } from "./SplitReveal";
import { MarqueeStrip } from "./MarqueeStrip";
import { ServiceCard3D } from "./ServiceCard3D";
import { ContactPanel } from "./ContactPanel";
import { MeetFounderSection } from "./MeetFounderSection";
import { FeaturedProjects } from "./FeaturedProjects";

const LikesMorphScene = dynamic(
  () => import("./three/LikesMorphScene").then((m) => m.LikesMorphScene),
  { ssr: false }
);

interface HomeClientProps {
  featuredProjects: Project[];
}

export function HomeClient({ featuredProjects }: HomeClientProps) {
  const { navigateWithTransition, reducedMotion } = useGlobal();
  const [lineIdx, setLineIdx] = useState(0);
  const processPathRef = useRef<SVGPathElement>(null);
  const processSectionRef = useRef<HTMLElement>(null);

  // Rotating hero tagline
  useEffect(() => {
    const id = window.setInterval(() => {
      setLineIdx((prev) => (prev + 1) % HERO_ROTATING_LINES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  // ScrollTrigger animation on the Process glowing path
  useEffect(() => {
    if (reducedMotion || !processPathRef.current || !processSectionRef.current)
      return;
    gsap.registerPlugin(ScrollTrigger);
    const pathEl = processPathRef.current;
    const len = pathEl.getTotalLength();
    gsap.set(pathEl, { strokeDasharray: len, strokeDashoffset: len });

    const ctx = gsap.context(() => {
      gsap.to(pathEl, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: processSectionRef.current,
          start: "top 75%",
          end: "bottom 65%",
          scrub: 0.7,
        },
      });
    }, processSectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div className="relative overflow-x-clip">
      {/* HERO */}
      <section className="relative flex min-h-screen flex-col justify-end px-4 pb-16 pt-28 sm:px-8 sm:pb-24 lg:px-12">
        <div className="mx-auto w-full max-w-[1440px]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#E8272A]/45 bg-[#0F0E0F]/65 px-4 py-1.5 backdrop-blur-md"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#E8272A]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/90">
              Performance Marketing &amp; Media Agency
            </span>
          </motion.div>

          <h1 className="font-display text-hero tracking-tight text-white">
            <span className="block">MARK YOUR PRESENCE.</span>
            <span className="block text-brand-gradient">RISE ABOVE THE NOISE.</span>
          </h1>

          {/* Rotating line */}
          <div className="mt-5 flex min-h-[2.4rem] flex-wrap items-center gap-x-2 text-lg font-light text-white/90 sm:text-2xl">
            <span className="text-[#929292]">We create</span>
            <span className="relative inline-flex h-8 min-w-[240px] items-center overflow-hidden sm:min-w-[320px]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={lineIdx}
                  initial={{ y: "100%", opacity: 0, filter: "blur(4px)" }}
                  animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                  exit={{ y: "-100%", opacity: 0, filter: "blur(4px)" }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="font-semibold text-[#E8272A]"
                >
                  {HERO_ROTATING_LINES[lineIdx]}
                </motion.span>
              </AnimatePresence>
            </span>
          </div>

          <p className="mt-4 max-w-xl text-sm font-light leading-relaxed text-[#929292] sm:text-base">
            Every ad, reel, and design we build is engineered to cut through
            the noise and fill your pipeline with real enquiries.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/contact");
              }}
              className="cta-interactive inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_36px_rgba(232,39,42,0.45)]"
            >
              <Sparkles className="h-4 w-4" />
              Get a free digital presence audit
            </a>
            <Link
              href="/work"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/work");
              }}
              className="cta-interactive inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0F0E0F]/60 px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md hover:border-[#E8272A] hover:bg-[#5A1013]/35"
            >
              See our work
              <ArrowUpRight className="h-4 w-4 text-[#E8272A]" />
            </Link>
          </div>

          <div className="mt-12 flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#929292]">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#E8272A]" />
            <span>Scroll to enter the signal tunnel</span>
          </div>
        </div>
      </section>

      {/* MARQUEE TOP */}
      <MarqueeStrip items={MARQUEE_ITEMS_TOP} skew="left" variant="red" />

      {/* SCROLL 1: ARC TUNNEL MOMENT */}
      <section className="relative flex min-h-[78vh] items-center justify-center px-4 py-24 sm:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
            The Markrise Signal
          </p>
          <SplitReveal
            text="A MESSAGE TRAVELLING OUTWARD. A BRAND RISING ABOVE THE NOISE."
            as="h2"
            mode="blur"
            className="font-display text-section mt-4 text-white"
          />
          <p className="mx-auto mt-6 max-w-2xl text-sm font-light leading-relaxed text-[#929292] sm:text-base">
            Our identity is forged in red, black, and white—concentric arcs
            amplifying your voice until the right customers hear you, see you,
            and remember you.
          </p>
        </div>
      </section>

      {/* SCROLL 2: SERVICES (3D Tilt Cards) */}
      <section
        id="services"
        className="relative px-4 py-24 sm:px-8 lg:px-12 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E8272A]">
                What We Do
              </p>
              <SplitReveal
                text="BUILT FOR ATTENTION & ENQUIRIES"
                as="h2"
                className="font-display text-section mt-2 text-white"
              />
            </div>
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition("/services");
              }}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-[#0F0E0F]/70 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md transition-colors hover:border-[#E8272A]"
            >
              Full Services
              <ArrowUpRight className="h-4 w-4 text-[#E8272A]" />
            </a>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <ServiceCard3D key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* SCROLL 3: OUR PROMISE */}
      <section className="relative overflow-hidden px-4 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E8272A]">
              Our Promise
            </p>
            <h2 className="font-display text-section mt-3 text-white">
              <span className="block">MARK YOUR PRESENCE.</span>
              <span className="block text-[#E8272A]">RISE ABOVE THE NOISE.</span>
            </h2>
            <p className="mt-5 max-w-xl text-base font-light leading-relaxed text-white/85">
              Anyone can chase empty views. We engineer campaigns, hooks, and
              brand creatives that convert attention into calls, WhatsApp chats,
              walk-ins, and booked enquiries.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { label: "Free Presence Audit", note: "A complete digital review" },
                { label: "In-House", note: "Shoot, edit, design" },
                { label: "Weekly Tuning", note: "Real enquiry focus" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="glass-panel rounded-2xl p-4"
                >
                  <p className="font-display text-2xl text-white">{stat.label}</p>
                  <p className="mt-1 text-xs font-light text-[#929292]">
                    {stat.note}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <LikesMorphScene />
          </div>
        </div>
      </section>

      {/* SCROLL 4: FEATURED WORK (3D Curved WebGL Gallery) */}
      <section className="relative py-24 lg:py-32">
        <div className="mx-auto mb-10 flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-end sm:px-8 lg:px-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E8272A]">
              Featured Work
            </p>
            <SplitReveal
              text="CAMPAIGNS. CONTENT. DESIGN."
              as="h2"
              className="font-display text-section mt-2 text-white"
            />
          </div>
          <Link
            href="/work"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition("/work");
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-[#0F0E0F]/70 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md transition-colors hover:border-[#E8272A]"
          >
            All Projects
            <ArrowUpRight className="h-4 w-4 text-[#E8272A]" />
          </Link>
        </div>

        <FeaturedProjects projects={featuredProjects} />
      </section>

      {/* MARQUEE BOTTOM */}
      <MarqueeStrip
        items={MARQUEE_ITEMS_BOTTOM}
        reverse
        skew="right"
        variant="dark"
      />

      {/* SCROLL 5: PROCESS (Audit > Strategy > Create > Scale) */}
      <section
        ref={processSectionRef}
        className="relative px-4 py-24 sm:px-8 lg:px-12 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E8272A]">
              How We Work
            </p>
            <SplitReveal
              text="AUDIT. STRATEGY. CREATE. SCALE."
              as="h2"
              className="font-display text-section mt-2 text-white"
            />
          </div>

          <div className="relative mt-16">
            {/* Glowing scroll-linked SVG path connecting the 4 steps on desktop */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 top-8 hidden h-24 w-full lg:block"
            >
              <path
                d="M 80 60 C 260 10, 420 110, 600 60 C 780 10, 940 110, 1120 60"
                fill="none"
                stroke="rgba(146,146,146,0.22)"
                strokeWidth="3"
              />
              <path
                ref={processPathRef}
                d="M 80 60 C 260 10, 420 110, 600 60 C 780 10, 940 110, 1120 60"
                fill="none"
                stroke="#E8272A"
                strokeWidth="4"
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 12px rgba(232,39,42,0.8))" }}
              />
            </svg>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.55, delay: idx * 0.1 }}
                  className="glass-panel relative rounded-2xl p-6 transition-colors hover:border-[#E8272A]/60"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#E8272A] bg-[#0F0E0F] font-display text-2xl text-white shadow-[0_0_24px_rgba(232,39,42,0.35)]">
                    {item.step}
                  </div>
                  <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
                    {item.subtitle}
                  </p>
                  <h3 className="mt-1 font-display text-3xl text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm font-light leading-relaxed text-[#929292]">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MEET OUR FOUNDER */}
      <MeetFounderSection />

      {/* SCROLL 6: CONTACT AT CENTER DOT */}
      <section className="relative px-4 pb-28 pt-16 sm:px-8 lg:px-12 lg:pb-36">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E8272A]">
              Ready To Rise?
            </p>
            <h2 className="font-display text-section mt-2 text-white">
              LET&apos;S TURN ATTENTION INTO{" "}
              <span className="text-[#E8272A]">ENQUIRIES</span>
            </h2>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#929292] sm:text-base">
              We partner with ambitious local brands across{" "}
              <strong className="font-semibold text-white">{BRAND.location}</strong>.
              Start with a free audit of your website, social media, content, and marketing.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {LOCAL_INDUSTRIES.map((industry) => (
                <span
                  key={industry}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0F0E0F]/70 px-3.5 py-1.5 text-[11px] text-white/85"
                >
                  <MapPin className="h-3 w-3 text-[#E8272A]" />
                  {industry}
                </span>
              ))}
            </div>

            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#929292]">
                Direct WhatsApp / Call
              </p>
              <a
                href={BRAND.phoneHref}
                className="mt-1 inline-block font-display text-4xl text-white transition-colors hover:text-[#E8272A]"
              >
                {BRAND.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactPanel compact />
          </div>
        </div>
      </section>
    </div>
  );
}
