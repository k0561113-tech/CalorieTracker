import { Link } from "react-router-dom";
import { Quote, Utensils, Dumbbell, ClipboardList, TrendingUp } from "lucide-react";
import { getTodaysQuote } from "@/data/quotes";

const FEATURES = [
  { to: "/meals", icon: Utensils, label: "Meal Tracker", desc: "Log meals & scan food with AI" },
  { to: "/workouts", icon: Dumbbell, label: "Workouts", desc: "Personalized workout plans" },
  { to: "/diet", icon: ClipboardList, label: "Diet Plans", desc: "Goal-based nutrition plans" },
  { to: "/dashboard", icon: TrendingUp, label: "Progress", desc: "Track your weekly trends" },
];

export function WelcomeBanner({ name }) {
  const quote = getTodaysQuote();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <section className="mb-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary mb-1">{greeting}</p>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            Welcome back{name ? <>, <span className="text-primary">{name}</span></> : ""}!
          </h1>
        </div>
        <div className="flex items-start gap-3 max-w-md bg-primary/5 border border-primary/10 rounded-2xl px-5 py-4">
          <Quote className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm italic text-foreground leading-snug">&ldquo;{quote.text}&rdquo;</p>
            <p className="text-[11px] text-muted-foreground mt-1 font-bold uppercase tracking-wide">{quote.author}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {FEATURES.map((f) => (
          <Link
            key={f.label}
            to={f.to}
            className="group flex flex-col items-start gap-3 rounded-2xl border border-border/50 bg-card px-5 py-4 hover:border-primary/40 hover:shadow-md transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <f.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight">{f.label}</p>
              <p className="text-[11px] text-muted-foreground leading-snug">{f.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
