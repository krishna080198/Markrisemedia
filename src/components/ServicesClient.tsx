"use client";

import React from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Check, ArrowUpRight, Sparkles } from "lucide-react";
import { SERVICES, buildWhatsAppUrl } from "@/lib/brand";
import { SplitReveal } from "./SplitReveal";

const ServiceSceneCanvas = dynamic(
  () => import("./three/ServiceSceneCanvas").then((m) => m.ServiceSceneCanvas),
  { ssr: false }
);

export function ServicesClient() {
  return (
    <div className="relative pt-28 sm:pt-36">
      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-8 lg:px-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
          Capabilities
        </p>
        <SplitReveal
          text="EVERYTHING BUILT TO CONVERT"
          as="h1"
          className="font-display text-hero mt-3 text-white"
        />
        <p className="mt-6 max-w-2xl text-base font-light leading-relaxed text-[#929292]">
          From free ad account audits to cinematic shoots and high-converting
          design systems, every discipline lives in-house so your brand speaks
          with one unmistakable voice.
        </p>
      </section>

      <div className="divide-y divide-white/10">
        {SERVICES.map((service, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <section
              key={service.id}
              id={service.id}
              className="relative flex min-h-[82vh] items-center px-4 py-20 sm:px-8 lg:px-12"
            >
              <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.65 }}
                  className={`lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-5xl text-[#E8272A]">
                      {service.number}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#929292]">
                      {service.shortTitle}
                    </span>
                  </div>

                  <h2 className="font-display text-section mt-3 text-white">
                    {service.title}
                  </h2>

                  <p className="mt-5 max-w-xl text-base font-light leading-relaxed text-white/85">
                    {service.description}
                  </p>

                  <ul className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="glass-panel flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/90"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#E8272A]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        `Hi Markrise Media! I'd like to discuss ${service.title} for my business.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-transform hover:scale-105"
                    >
                      <Sparkles className="h-4 w-4" />
                      Enquire on WhatsApp
                    </a>
                    <a
                      href="/contact"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:border-[#E8272A]"
                    >
                      Free Audit
                      <ArrowUpRight className="h-4 w-4 text-[#E8272A]" />
                    </a>
                  </div>
                </motion.div>

                <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                  <div className="glass-panel rounded-3xl p-4 sm:p-6">
                    <ServiceSceneCanvas mood={service.shaderMood} />
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
