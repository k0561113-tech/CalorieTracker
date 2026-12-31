"use client";

import { motion } from "framer-motion";
import { ScanLine, Flame, Salad, Camera, Sparkles, FileBarChart, Star, Quote, Users, Utensils, TrendingUp, Award } from "lucide-react";

const CONTAINER_VARIANTS = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } }
};

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
};

const features = [
  {
    icon: ScanLine,
    title: "AI Food Scan",
    description: "Snap a photo of any meal and let our vision AI instantly identify every ingredient on your plate."
  },
  {
    icon: Flame,
    title: "Calorie Tracking",
    description: "Automatic, effortless logging of calories and macros — no manual entry, no guesswork required."
  },
  {
    icon: Salad,
    title: "Personalized Diet Plans",
    description: "Get a nutrition plan tailored to your goals, preferences, and lifestyle, updated as you progress."
  }
];

export function WhyChooseSection() {
  return (
    <section id="why-choose" className="px-4 py-16 md:py-24">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="inline-block rounded-full border border-border bg-card/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4">
            Why NutriLife
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Why Choose <span className="gradient-text-green">NutriLife</span>
          </h2>
        </motion.div>

        <motion.div
          variants={CONTAINER_VARIANTS}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {features.map(({ icon: Icon, title, description }) => (
            <motion.div
              key={title}
              variants={ITEM_VARIANTS}
              whileHover={{ y: -6 }}
              className="group relative rounded-3xl border border-border/60 bg-card/70 backdrop-blur-sm p-8 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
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

const steps = [
  {
    icon: Camera,
    title: "Upload Meal",
    description: "Take a quick photo of your meal directly from your phone or gallery."
  },
  {
    icon: Sparkles,
    title: "AI Analysis",
    description: "Our AI identifies the food and calculates calories and nutrients in seconds."
  },
  {
    icon: FileBarChart,
    title: "Nutrition Report",
    description: "Get a clear breakdown of your meal and how it fits your daily goals."
  }
];

export function HowItWorksSection() {
  return (
    <section className="px-4 py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="inline-block rounded-full border border-border bg-card/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4">
            Simple Process
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">How It Works</h2>
        </motion.div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
          {/* connecting line (desktop only) */}
          <div className="hidden md:block absolute top-8 left-[16.66%] right-[16.66%] h-px bg-gradient-to-r from-primary/10 via-primary/50 to-primary/10" />

          {steps.map(({ icon: Icon, title, description }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent text-white flex items-center justify-center font-extrabold text-xl shadow-lg glow-green mb-6">
                <Icon className="w-7 h-7" />
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-card border border-border text-[11px] font-extrabold text-primary flex items-center justify-center shadow-sm">
                  {index + 1}
                </span>
              </div>
              <h3 className="font-bold text-lg mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">{description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- Stats Section ----
const stats = [
  { icon: Users, value: "50,000+", label: "Happy Users" },
  { icon: Utensils, value: "2.5M+", label: "Meals Logged" },
  { icon: TrendingUp, value: "92%", label: "Goal Achievement Rate" },
  { icon: Award, value: "4.9 ★", label: "Average Rating" },
];

export function StatsSection() {
  return (
    <section className="px-4 py-14 md:py-20 bg-primary/5">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block rounded-full border border-border bg-card/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4">
            By the Numbers
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Trusted by Thousands
          </h2>
        </motion.div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ icon: Icon, value, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-card rounded-3xl p-6 text-center border border-border/60 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <Icon className="w-6 h-6" />
              </div>
              <p className="text-3xl font-extrabold gradient-text-green">{value}</p>
              <p className="text-sm text-muted-foreground mt-1 font-medium">{label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- Featured In Section ----
const publications = [
  { name: "TechCrunch", logo: "TC" },
  { name: "Healthline", logo: "HL" },
  { name: "Forbes", logo: "F" },
  { name: "Wired", logo: "W" },
  { name: "Men's Health", logo: "MH" },
  { name: "Eat This", logo: "ET" },
];

export function FeaturedInSection() {
  return (
    <section className="px-4 py-12 md:py-16 border-y border-border/40">
      <div className="container mx-auto max-w-5xl">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-xs font-bold uppercase tracking-widest text-muted-foreground mb-8"
        >
          As Featured In
        </motion.p>
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
          {publications.map(({ name, logo }, i) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity"
              title={name}
            >
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-xs font-black text-foreground border border-border">
                {logo}
              </div>
              <span className="text-sm font-bold text-muted-foreground hidden sm:block">{name}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- Testimonials Section ----
const testimonials = [
  {
    name: "Priya Sharma",
    role: "Fitness Enthusiast, Mumbai",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=faces",
    rating: 5,
    text: "NutriLife completely changed how I approach eating. The AI food scanner is shockingly accurate — I scanned my dal-chawal and got perfect macros in seconds. Lost 6 kg in 3 months!"
  },
  {
    name: "Rahul Mehta",
    role: "Software Engineer, Bangalore",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces",
    rating: 5,
    text: "As someone who sits at a desk all day, tracking nutrition was always a pain. NutriLife makes it genuinely effortless. The meal reminders keep me consistent even during busy sprints."
  },
  {
    name: "Ananya Gupta",
    role: "Yoga Instructor, Delhi",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=80&h=80&fit=crop&crop=faces",
    rating: 5,
    text: "I recommend NutriLife to every student in my yoga classes. The personalized diet plan syncs beautifully with my workout schedule. My energy levels have never been better."
  },
  {
    name: "Vikram Patel",
    role: "Personal Trainer, Ahmedabad",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=faces",
    rating: 5,
    text: "I have my entire gym's clients using NutriLife now. The calorie and macro breakdowns are spot-on. The smart food swap suggestions are a game-changer for healthy eating."
  },
  {
    name: "Meera Krishnan",
    role: "Dietitian, Chennai",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=faces",
    rating: 5,
    text: "From a nutrition professional's standpoint, the data accuracy here is impressive. The water intake tracker and meal export feature help my clients stay accountable between sessions."
  },
  {
    name: "Arjun Singh",
    role: "Marathon Runner, Pune",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=80&h=80&fit=crop&crop=faces",
    rating: 5,
    text: "Training for my first marathon, nutrition timing was critical. NutriLife's meal reminders and calorie tracking helped me hit my carb targets perfectly on race day. PR by 12 minutes!"
  }
];

export function TestimonialsSection() {
  return (
    <section className="px-4 py-16 md:py-24 bg-muted/20">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="inline-block rounded-full border border-border bg-card/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4">
            Real Stories
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Loved by <span className="gradient-text-green">Thousands</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Real results from real people who transformed their health with NutriLife.
          </p>
        </motion.div>

        <motion.div
          variants={CONTAINER_VARIANTS}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {testimonials.map(({ name, role, avatar, rating, text }) => (
            <motion.div
              key={name}
              variants={ITEM_VARIANTS}
              whileHover={{ y: -4 }}
              className="group rounded-3xl border border-border/60 bg-card/80 backdrop-blur-sm p-6 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 flex flex-col"
            >
              <div className="mb-4 text-primary opacity-30 group-hover:opacity-60 transition-opacity">
                <Quote className="w-8 h-8" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-6 italic">
                "{text}"
              </p>
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={avatar}
                  alt={name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-border"
                />
                <div>
                  <p className="font-bold text-sm">{name}</p>
                  <p className="text-xs text-muted-foreground">{role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ---- Newsletter Section ----
export function NewsletterSection() {
  return (
    <section className="px-4 py-16 md:py-20">
      <div className="container mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl border border-border/60 bg-card/70 backdrop-blur-sm p-10 md:p-16 text-center shadow-sm"
        >
          <span className="inline-block rounded-full border border-border bg-background px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-4">
            Stay Updated
          </span>
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight mb-4">
            Get Weekly Nutrition Tips
          </h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Join 50,000+ subscribers who receive science-backed nutrition tips, healthy recipes, and fitness advice every week.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const input = e.target.querySelector("input");
              if (input?.value) {
                input.value = "";
                alert("Thanks for subscribing! 🎉");
              }
            }}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              placeholder="Enter your email"
              required
              className="flex-1 h-12 px-4 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium"
            />
            <button
              type="submit"
              className="h-12 px-6 rounded-xl bg-primary text-white font-bold text-sm shadow-md hover:bg-primary/90 transition-colors whitespace-nowrap"
            >
              Subscribe Free
            </button>
          </form>
          <p className="text-xs text-muted-foreground mt-4">No spam. Unsubscribe anytime.</p>
        </motion.div>
      </div>
    </section>
  );
}
