"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/brand";

export function FloatingWhatsApp() {
  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Markrise Media on WhatsApp"
      className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-[85] inline-flex h-12 w-12 items-center justify-center gap-2.5 rounded-full border border-[#E8272A]/60 bg-[#0F0E0F]/90 text-white shadow-[0_0_28px_rgba(232,39,42,0.35)] backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:border-[#E8272A] hover:bg-[#E8272A] sm:h-auto sm:w-auto sm:px-4 sm:py-3"
    >
      <span className="relative flex h-3 w-3 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E8272A] opacity-75 group-hover:bg-white" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-[#E8272A] group-hover:bg-white" />
      </span>
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden text-xs font-semibold uppercase tracking-[0.16em] sm:inline">
        WhatsApp
      </span>
    </a>
  );
}
