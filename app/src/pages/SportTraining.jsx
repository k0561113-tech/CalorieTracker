import { Header } from "@/components/ui/header-2";
import { Footerdemo } from "@/components/blocks/footer-section";
import { SportCard } from "@/components/sport-training/SportCard";
import { SPORTS } from "@/data/sports";
import { Trophy } from "lucide-react";
import { Link } from "react-router-dom";

export function SportTrainingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Header />
      <main className="flex-1 pt-32 px-4 container mx-auto max-w-6xl pb-20 animate-in fade-in zoom-in-95 duration-500">
        <div className="mb-4 text-sm">
          <Link to="/workouts" className="text-muted-foreground hover:text-primary transition-colors">&larr; Back to Workouts</Link>
        </div>

        <div className="mb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-primary text-xs font-bold uppercase tracking-widest mb-6">
            <Trophy className="w-3.5 h-3.5" />
            Sport Training
          </div>
          <h1 className="text-4xl lg:text-6xl font-black tracking-tighter mb-4 leading-none">
            Train Like An <br />
            <span className="text-primary italic">Athlete.</span>
          </h1>
          <p className="text-muted-foreground text-lg italic max-w-2xl mx-auto">
            Pick a sport to explore skill-specific coaching videos for every position and role.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {SPORTS.map((sport) => (
            <SportCard key={sport.slug} sport={sport} />
          ))}
        </div>
      </main>
      <Footerdemo />
    </div>
  );
}
