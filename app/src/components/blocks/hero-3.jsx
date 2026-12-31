"use client";

import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils"; // Assuming you have a `cn` utility from shadcn

// Props interface for the component

// Reusable Button component styled like in the image
const ActionButton = ({
  children,
  onClick
}) => <motion.button whileHover={{
  scale: 1.05
}} whileTap={{
  scale: 0.95
}} onClick={onClick} className="px-8 py-3 rounded-full btn-gradient glow-green font-semibold shadow-lg focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-opacity-75">
        {children}
    </motion.button>;

// Secondary, outlined button used for "Learn More"
const SecondaryButton = ({
  children,
  onClick
}) => <motion.button whileHover={{
  scale: 1.05
}} whileTap={{
  scale: 0.95
}} onClick={onClick} className="px-8 py-3 rounded-full border border-border bg-card/60 backdrop-blur-sm text-foreground font-semibold shadow-sm hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30">
        {children}
    </motion.button>;

// The main hero component
export const AnimatedMarqueeHero = ({
  tagline,
  title,
  description,
  ctaText,
  secondaryCtaText,
  onSecondaryCta,
  images,
  className
}) => {
  const navigate = useNavigate();
  // Animation variants for the text content
  const FADE_IN_ANIMATION_VARIANTS = {
    hidden: {
      opacity: 0,
      y: 10
    },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 20
      }
    }
  };
  const handleCTA = () => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  };

  // Duplicate images for a seamless loop
  const duplicatedImages = [...images, ...images];
  return <section className={cn("relative w-full min-h-[100svh] overflow-hidden bg-background flex flex-col items-center justify-center text-center px-4 pt-28 pb-10", className)}>
            {/* Subtle background glow */}
            <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
                <div className="absolute left-1/2 top-[8%] h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[110px]" />
                <div className="absolute right-[8%] top-[35%] h-64 w-64 rounded-full bg-accent/20 blur-[100px]" />
                <div className="absolute left-[6%] bottom-[10%] h-64 w-64 rounded-full bg-secondary/15 blur-[100px]" />
            </div>

            <div className="z-10 flex flex-col items-center">
                {/* Tagline */}
                <motion.div initial="hidden" animate="show" variants={FADE_IN_ANIMATION_VARIANTS} className="mb-4 inline-block rounded-full border border-border bg-card/50 px-4 py-1.5 text-sm font-medium text-muted-foreground backdrop-blur-sm">
                    {tagline}
                </motion.div>

                {/* Main Title */}
                <motion.h1 initial="hidden" animate="show" variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: 0.1
          }
        }
      }} className="text-3xl md:text-5xl font-bold tracking-tighter text-foreground">
                    {typeof title === 'string' ? title.split(" ").map((word, i) => <motion.span key={i} variants={FADE_IN_ANIMATION_VARIANTS} className="inline-block">
                                {word}&nbsp;
                            </motion.span>) : title}
                </motion.h1>

                {/* Description */}
                <motion.p initial="hidden" animate="show" variants={FADE_IN_ANIMATION_VARIANTS} transition={{
        delay: 0.5
      }} className="mt-6 max-w-xl text-lg text-muted-foreground">
                    {description}
                </motion.p>

                {/* Call to Action Buttons */}
                <motion.div initial="hidden" animate="show" variants={FADE_IN_ANIMATION_VARIANTS} transition={{
        delay: 0.6
      }} className="mt-8 flex flex-wrap items-center justify-center gap-4">
                    <ActionButton onClick={handleCTA}>{ctaText}</ActionButton>
                    {secondaryCtaText && <SecondaryButton onClick={onSecondaryCta}>{secondaryCtaText}</SecondaryButton>}
                </motion.div>
            </div>

            {/* Animated Image Marquee */}
            <div className="relative mt-14 md:mt-16 w-full h-40 md:h-56 [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)]">
                <motion.div className="flex gap-4" animate={{
        x: ["-100%", "0%"],
        transition: {
          ease: "linear",
          duration: 20,
          repeat: Infinity
        }
      }}>
                    {duplicatedImages.map((src, index) => <div key={index} className="relative aspect-[3/4] h-48 md:h-64 flex-shrink-0" style={{
          rotate: `${index % 2 === 0 ? -2 : 5}deg`
        }}>
                            <img src={src} alt={`Showcase image ${index + 1}`} className="w-full h-full object-cover rounded-2xl shadow-md" />
                        </div>)}
                </motion.div>
            </div>
        </section>;
};
