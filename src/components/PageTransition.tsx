"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGlobal } from "./GlobalContext";

export function PageTransition() {
  const { transitionActive } = useGlobal();

  return (
    <AnimatePresence>
      {transitionActive && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center overflow-hidden bg-[#0F0E0F]/95"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          {[1, 2, 3, 4].map((ring) => (
            <motion.div
              key={ring}
              className="absolute rounded-full border-[#E8272A]"
              style={{
                borderWidth: ring === 1 ? 14 : ring === 2 ? 8 : ring === 3 ? 4 : 2,
                borderRightColor: "transparent",
                borderColor:
                  ring % 2 === 0
                    ? "rgba(232,39,42,0.9)"
                    : "rgba(90,16,19,0.95)",
              }}
              initial={{ width: 60, height: 60, opacity: 0, rotate: -40 }}
              animate={{
                width: `${ring * 42}vmax`,
                height: `${ring * 42}vmax`,
                opacity: [0, 1, 0.65],
                rotate: 0,
              }}
              exit={{
                scale: 1.45,
                opacity: 0,
              }}
              transition={{
                duration: 0.68,
                delay: ring * 0.055,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          ))}
          <motion.div
            className="h-10 w-10 rounded-full border-[6px] border-[#E8272A] shadow-[0_0_48px_#E8272A]"
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: [0.2, 1.4, 1], opacity: [0, 1, 0.8] }}
            exit={{ scale: 20, opacity: 0 }}
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
