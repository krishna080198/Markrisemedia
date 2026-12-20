"use client";

import React from "react";
import { motion } from "framer-motion";

interface SplitRevealProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  delay?: number;
  mode?: "words" | "chars" | "blur";
}

export function SplitReveal({
  text,
  as = "h2",
  className = "",
  delay = 0,
  mode = "words",
}: SplitRevealProps) {
  const Tag = as;

  if (mode === "blur") {
    return (
      <motion.div
        initial={{ opacity: 0, filter: "blur(10px)", y: 20 }}
        whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        <Tag className={className}>{text}</Tag>
      </motion.div>
    );
  }

  const parts = mode === "chars" ? text.split("") : text.split(" ");

  return (
    <Tag className={`${className} overflow-hidden`} aria-label={text}>
      {parts.map((part, i) => (
        <span
          key={`${part}-${i}`}
          className="inline-block overflow-hidden align-top"
          aria-hidden="true"
        >
          <motion.span
            className="inline-block"
            initial={{ y: "110%", opacity: 0, filter: "blur(6px)" }}
            whileInView={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.65,
              delay: delay + i * (mode === "chars" ? 0.025 : 0.06),
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {part === " " ? "\u00A0" : part}
            {mode === "words" && i < parts.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
