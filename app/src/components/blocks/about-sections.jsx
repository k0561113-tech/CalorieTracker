"use client";

import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, Heart, Linkedin, Github, Target, Lightbulb, Globe, CheckCircle2 } from "lucide-react";

const CONTAINER_VARIANTS = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } }
};

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
};

const values = [
  {
    icon: Sparkles,
    title: "AI-Powered",
    description: "Cutting-edge vision AI that recognizes thousands of foods instantly — even home-cooked Indian meals."
  },
  {
    icon: ShieldCheck,
    title: "Science-Based",
    description: "Nutrition data backed by extensive dietary databases, peer-reviewed research, and registered dietitian review."
  },
  {
    icon: Heart,
    title: "User-Centric",
    description: "Designed for real people with real lives. Snap, log, and get on with your day in under 15 seconds."
  }
];

export function WhyChooseUsSection() {
  return (
    <section className="px-4 py-16 md:py-24">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="inline-block rounded-full border border-border bg-card/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4">
            Why Choose Us
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Built Different, <span className="gradient-text-green">Built Better</span>
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            We combine the latest AI research with real nutrition science to build tools that genuinely help people live healthier.
          </p>
        </motion.div>

        <motion.div
          variants={CONTAINER_VARIANTS}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {values.map(({ icon: Icon, title, description }) => (
            <motion.div
              key={title}
              variants={ITEM_VARIANTS}
              whileHover={{ y: -6 }}
              className="group rounded-3xl border border-border/60 bg-card/70 backdrop-blur-sm p-8 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 text-center md:text-left"
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 mx-auto md:mx-0 bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <Icon className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-xl mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ---- Mission & Vision ----
export function MissionVisionSection() {
  return (
    <section className="px-4 py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-3xl border border-border/60 bg-card/70 p-10 shadow-sm"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
              <Target className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
            <p className="text-muted-foreground leading-relaxed">
              To make evidence-based nutrition accessible to every person, regardless of their background or budget.
              We believe that understanding what you eat shouldn't require a nutrition degree — just a smartphone.
            </p>
            <ul className="mt-6 space-y-3">
              {["Free core features for everyone", "Accurate AI-powered food analysis", "No subscriptions or hidden fees"].map(item => (
                <li key={item} className="flex items-center gap-3 text-sm font-medium">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="rounded-3xl border border-border/60 bg-card/70 p-10 shadow-sm"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
              <Lightbulb className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
            <p className="text-muted-foreground leading-relaxed">
              A world where every person has a personalized nutrition coach in their pocket. We envision a future where
              food-related diseases are drastically reduced because people have the right tools to make better choices daily.
            </p>
            <ul className="mt-6 space-y-3">
              {["1 million users by 2026", "Partner with 500+ nutritionists", "Expand to 10 regional Indian languages"].map(item => (
                <li key={item} className="flex items-center gap-3 text-sm font-medium">
                  <Globe className="w-5 h-5 text-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ---- Timeline ----
const milestones = [
  { year: "Jan 2024", title: "Idea Born", desc: "NutriLife started as a hackathon project at SMJV, Ahmedabad by Aagam Shah." },
  { year: "Mar 2024", title: "AI Integration", desc: "Integrated Google Gemini Vision AI for real-time food recognition and macro extraction." },
  { year: "May 2024", title: "Beta Launch", desc: "Beta released to 200 early users. Received overwhelming positive feedback on the food scanner." },
  { year: "Jul 2024", title: "Full Feature Set", desc: "Shipped meal reminders, water tracking, diet plans, workout recommendations, and the sport training library." },
  { year: "Jan 2025", title: "50K Users", desc: "Crossed 50,000 registered users. Expanded sport training to 10 categories and 40+ video tutorials." },
  { year: "2025+", title: "What's Next", desc: "AI-powered grocery lists, wearable sync, and regional recipe database coming soon." },
];

export function TimelineSection() {
  return (
    <section className="px-4 py-16 md:py-24">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="inline-block rounded-full border border-border bg-card/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4">
            Our Journey
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">How We Got Here</h2>
        </motion.div>

        <div className="relative">
          {/* vertical line */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-border -translate-x-1/2" />

          <div className="space-y-10">
            {milestones.map(({ year, title, desc }, i) => (
              <motion.div
                key={year}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className={`relative flex flex-col md:flex-row gap-4 md:gap-8 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}
              >
                {/* dot */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background shadow-sm" />

                {/* spacer on opposite side for desktop */}
                <div className="hidden md:block flex-1" />

                <div className={`ml-14 md:ml-0 flex-1 bg-card rounded-3xl border border-border/60 p-6 shadow-sm hover:shadow-md transition-shadow ${i % 2 !== 0 ? "md:mr-0" : ""}`}>
                  <span className="text-xs font-bold uppercase tracking-widest text-primary">{year}</span>
                  <h3 className="font-bold text-lg mt-1 mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---- Team ----
const team = [
  
  {
    name: "Dhruvi Kalal",
    image: "/public/team/dhruvi.jpeg",
    linkedin: "https://www.linkedin.com/in/dhruvi-kalal-56a3153ba/",
    github: "https://github.com/kdhruvi02"
    
  },
  {
    name: "Aagam Shah",
    image: "/public/team/aagam.jpeg",
    linkedin: "https://www.linkedin.com/in/aagam-shah-260a3732a/",
    github: "https://github.com/Aagam-09",
    
  },
  {
    name: "Khushbu Nakum",
    image: "/public/team/khushbu.jpeg",
    linkedin: "https://www.linkedin.com/in/khushbu-nakum-711739407/",
    github: "https://github.com/k0561113-tech"
    
  }
];

export function TeamSection() {
  return (
    <section className="px-4 py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="inline-block rounded-full border border-border bg-card/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4">
            Our Team
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Meet Our Team</h2>
          <p className="mt-4 text-muted-foreground">
            The people behind NutriLife, dedicated to making nutrition simple for everyone.
          </p>
        </motion.div>

        <motion.div
          variants={CONTAINER_VARIANTS}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {team.map(({ name, role, image, linkedin, github, bio }) => (
            <motion.div
              key={name}
              variants={ITEM_VARIANTS}
              whileHover={{ y: -8 }}
              className="group rounded-3xl border border-border/60 bg-card/70 backdrop-blur-sm p-8 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 text-center"
            >
              <div className="relative w-24 h-24 mx-auto mb-5">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary to-accent opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-300" />
                <img
                  src={image}
                  alt={name}
                  className="relative w-24 h-24 rounded-full object-cover border-4 border-card shadow-md group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="font-bold text-lg">{name}</h3>
              <p className="text-xs font-bold text-primary mb-2">{role}</p>
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">{bio}</p>
              <div className="flex items-center justify-center gap-3">
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${name} on LinkedIn`}
                  className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-white hover:bg-primary hover:border-primary transition-all duration-300"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${name} on GitHub`}
                  className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-white hover:bg-primary hover:border-primary transition-all duration-300"
                >
                  <Github className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
