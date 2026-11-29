"use client";

import React, { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { HOME_FAQS } from "@/lib/marketing-data";
import { FizensReveal, MaskedTextReveal } from "@/components/motion/FizensPrimitives";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-white py-24 sm:py-32 px-6">
      <div className="max-w-[920px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <FizensReveal y={24} blur={false}>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#0040c1] mb-3">
              FAQ
            </p>
          </FizensReveal>
          <MaskedTextReveal
            text="Frequently Asked Questions"
            className="font-heading text-3xl sm:text-5xl font-medium text-[#171717] tracking-[-0.03em] leading-[1.1]"
          />
        </div>

        <div className="space-y-4">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <FizensReveal
                key={item.id}
                delay={idx * 0.06}
                y={44}
                scale={0.95}
              >
                <div
                  className={`rounded-[24px] overflow-hidden transition-colors ${
                    isOpen ? "bg-[#eff4ff]" : "bg-[#f7f9ff] hover:bg-[#eff4ff]/70"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-6 sm:px-8 py-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-heading text-base sm:text-lg font-medium text-[#171717]">
                      {item.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ type: "spring", stiffness: 320, damping: 22 }}
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? "bg-[#0040c1] text-white"
                          : "bg-white text-[#0040c1] shadow-[0_4px_12px_rgba(0,64,193,0.08)]"
                      }`}
                    >
                      {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 sm:px-8 pb-6 pt-0 text-sm sm:text-[15px] text-[#3f3f46] leading-relaxed">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </FizensReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
