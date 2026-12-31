"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Shared, reusable "one green gradient card" CTA banner.
 * Used at the bottom of both the Home page and the About page.
 */
export function CTABanner({
  heading = "Ready to Transform Your Health?",
  description = "Join NutriLife today and let AI take the guesswork out of your nutrition.",
  buttonText = "Start Your Journey",
  onButtonClick
}) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onButtonClick) {
      onButtonClick();
      return;
    }
    const token = localStorage.getItem("token");
    navigate(token ? "/dashboard" : "/login");
  };

  return (
    <section className="px-4 py-16 md:py-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative container mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] px-8 py-16 md:px-16 md:py-20 text-center shadow-2xl"
        style={{
          background:
            "linear-gradient(120deg, #16A34A 0%, #22C55E 45%, #84CC16 100%)"
        }}
      >
        {/* decorative glow blobs */}
        <div className="pointer-events-none absolute -top-16 -left-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-black/10 blur-3xl" />

        <h2 className="relative text-3xl md:text-5xl font-extrabold tracking-tight text-white">
          {heading}
        </h2>
        <p className="relative mt-4 max-w-xl mx-auto text-white/90 text-base md:text-lg">
          {description}
        </p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleClick}
          className="relative mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 font-extrabold text-primary shadow-xl transition-shadow hover:shadow-2xl"
        >
          {buttonText}
          <ArrowRight className="h-5 w-5" />
        </motion.button>
      </motion.div>
    </section>
  );
}
