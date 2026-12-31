import { Header } from "@/components/ui/header-2";
import { Footerdemo } from "@/components/blocks/footer-section";
import { Faq5 } from "@/components/ui/faq-5";
import { WhyChooseUsSection, TeamSection, MissionVisionSection, TimelineSection } from "@/components/blocks/about-sections";
import { CTABanner } from "@/components/blocks/cta-banner";
import { motion } from "framer-motion";

export function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Header />
      <main className="flex-1 animate-in fade-in zoom-in-95 duration-500">
        {/* Hero Section — Mission Statement */}
        <section className="relative pt-32 pb-20 px-4 overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
            <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
            <div className="absolute right-[10%] bottom-0 h-64 w-64 rounded-full bg-accent/10 blur-[100px]" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative container mx-auto max-w-3xl text-center"
          >
            <span className="inline-block rounded-full border border-border bg-card/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-6">
              Our Mission
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
              Our Mission is to <span className="gradient-text-green">Simplify</span> Nutrition
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              NutriLife was born out of a simple idea: health shouldn't be a chore.
              We use advanced AI to make meal logging as easy as taking a photo,
              giving you back time to focus on what matters most — living your life.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-8">
              {[
                { value: "50K+", label: "Active Users" },
                { value: "2.5M+", label: "Meals Analyzed" },
                { value: "40+", label: "Workout Videos" },
              ].map(({ value, label }) => (
                <div key={label} className="text-center">
                  <p className="text-3xl font-extrabold gradient-text-green">{value}</p>
                  <p className="text-sm text-muted-foreground font-medium">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Mission & Vision */}
        <MissionVisionSection />

        {/* Why Choose Us */}
        <WhyChooseUsSection />

        {/* Timeline */}
        <TimelineSection />

        {/* Meet Our Team */}
        <TeamSection />

        {/* FAQ Section */}
        <Faq5 />

        {/* CTA Banner */}
        <CTABanner
          heading="Ready to Join NutriLife?"
          description="Become part of a community that's making healthy eating effortless."
          buttonText="Start Your Journey Today"
        />
      </main>
      <Footerdemo />
    </div>
  );
}
