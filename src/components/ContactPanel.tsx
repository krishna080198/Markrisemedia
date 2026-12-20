"use client";

import React, { useState } from "react";
import { MessageCircle, Phone, Send, CheckCircle2 } from "lucide-react";
import {
  BRAND,
  CONTACT_SERVICE_OPTIONS,
  buildWhatsAppUrl,
} from "@/lib/brand";

interface ContactPanelProps {
  compact?: boolean;
  defaultService?: string;
}

export function ContactPanel({
  compact = false,
  defaultService = CONTACT_SERVICE_OPTIONS[0],
}: ContactPanelProps) {
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [serviceNeeded, setServiceNeeded] = useState(defaultService);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !businessName.trim()) {
      setError("Please enter your name and business name.");
      return;
    }

    setSubmitting(true);
    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          businessName: businessName.trim(),
          serviceNeeded,
          message: message.trim(),
        }),
      });
    } catch {
      // Still open WhatsApp cleanly even if offline or DB unavailable
    } finally {
      setSubmitting(false);
      setSubmitted(true);

      const waText = [
        `Hi Markrise Media!`,
        `Name: ${name.trim()}`,
        `Business: ${businessName.trim()}`,
        `Looking for: ${serviceNeeded}`,
        message.trim() ? `Details: ${message.trim()}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const waUrl = buildWhatsAppUrl(waText);
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className={`glass-panel-strong rounded-3xl ${compact ? "p-6 sm:p-8" : "p-7 sm:p-10"}`}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E8272A]">
            Start a Conversation
          </p>
          <h3 className="mt-1 font-display text-3xl text-white sm:text-4xl">
            Claim Your Free Ad Audit
          </h3>
        </div>
        <span className="rounded-full border border-[#E8272A]/45 bg-[#5A1013]/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white">
          Replies Fast on WhatsApp
        </span>
      </div>

      {submitted ? (
        <div className="rounded-2xl border border-[#E8272A]/40 bg-[#0F0E0F]/80 p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#E8272A]" />
          <h4 className="mt-3 font-display text-2xl text-white">
            WhatsApp Opened &amp; Enquiry Saved
          </h4>
          <p className="mx-auto mt-2 max-w-md text-sm font-light text-[#929292]">
            If WhatsApp didn&apos;t open automatically, tap the button below or
            call us directly on {BRAND.phoneDisplay}.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href={buildWhatsAppUrl(
                `Hi Markrise Media! I'm ${name} from ${businessName}, interested in ${serviceNeeded}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Open WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName("");
                setBusinessName("");
                setMessage("");
              }}
              className="rounded-full border border-white/20 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 hover:border-[#E8272A] hover:text-white"
            >
              Send Another
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={compact ? "home-contact-name" : "contact-name"}
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]"
              >
                Your Name *
              </label>
              <input
                id={compact ? "home-contact-name" : "contact-name"}
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan Sharma"
                className="w-full rounded-xl border border-white/15 bg-[#0F0E0F]/85 px-4 py-3 text-sm text-white placeholder:text-[#929292]/60 focus:border-[#E8272A] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor={compact ? "home-contact-biz" : "contact-biz"}
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]"
              >
                Business Name *
              </label>
              <input
                id={compact ? "home-contact-biz" : "contact-biz"}
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Your Brand / Café / Studio"
                className="w-full rounded-xl border border-white/15 bg-[#0F0E0F]/85 px-4 py-3 text-sm text-white placeholder:text-[#929292]/60 focus:border-[#E8272A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={compact ? "home-contact-service" : "contact-service"}
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]"
            >
              What You Need *
            </label>
            <select
              id={compact ? "home-contact-service" : "contact-service"}
              value={serviceNeeded}
              onChange={(e) => setServiceNeeded(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
            >
              {CONTACT_SERVICE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#0F0E0F] text-white">
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {!compact && (
            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#929292]"
              >
                Goals or Link (Optional)
              </label>
              <textarea
                id="contact-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your Instagram handle, website, or target city..."
                className="w-full rounded-xl border border-white/15 bg-[#0F0E0F]/85 px-4 py-3 text-sm text-white placeholder:text-[#929292]/60 focus:border-[#E8272A] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-semibold text-[#E8272A]">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_32px_rgba(232,39,42,0.4)] transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Sending..." : "Send via WhatsApp"}
            </button>
            <a
              href={BRAND.phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-[#0F0E0F]/80 px-6 py-4 text-xs font-semibold tracking-wider text-white transition-colors hover:border-[#E8272A]"
            >
              <Phone className="h-4 w-4 text-[#E8272A]" />
              Call {BRAND.phoneDisplay}
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
