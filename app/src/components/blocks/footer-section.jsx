"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Facebook, Instagram, Linkedin, Send, Twitter, Youtube, Apple, Mail, Phone, MapPin, ArrowRight } from "lucide-react";
import { useState } from "react";

const blogPosts = [
  { title: "10 High-Protein Indian Meals Under 500 Calories", date: "Jul 22, 2025" },
  { title: "Why Tracking Water Intake Changes Everything", date: "Jul 15, 2025" },
  { title: "The Science Behind AI Food Recognition", date: "Jul 8, 2025" },
];

function Footerdemo() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="relative border-t bg-background text-foreground transition-colors duration-300">
      <div className="container mx-auto px-4 py-16 md:px-6 lg:px-8">
        {/* Top grid */}
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">

          {/* Brand + newsletter */}
          <div className="lg:col-span-2 relative">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/20">
                <Apple className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-black italic tracking-tighter text-primary">NutriLife</h2>
            </div>
            <p className="mb-6 text-muted-foreground text-sm leading-relaxed">
              Your personal AI nutrition companion. Transform your health, one meal at a time.
              Trusted by 50,000+ users across India.
            </p>
            <form onSubmit={handleSubscribe} className="relative max-w-sm">
              {subscribed ? (
                <p className="text-sm font-bold text-primary py-2">Thanks for subscribing! 🎉</p>
              ) : (
                <>
                  <Input
                    type="email"
                    placeholder="Join our newsletter"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pr-12 backdrop-blur-sm rounded-xl"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="absolute right-1 top-1 h-8 w-8 rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105"
                  >
                    <Send className="h-4 w-4" />
                    <span className="sr-only">Subscribe</span>
                  </Button>
                </>
              )}
            </form>
            <p className="text-xs text-muted-foreground mt-2">No spam. Unsubscribe anytime.</p>
            <div className="absolute -right-4 top-0 h-24 w-24 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-foreground">Quick Links</h3>
            <nav className="space-y-2.5 text-sm">
              <Link to="/" className="block text-muted-foreground transition-colors hover:text-primary font-medium">Home</Link>
              <Link to="/dashboard" className="block text-muted-foreground transition-colors hover:text-primary font-medium">Dashboard</Link>
              <Link to="/meals" className="block text-muted-foreground transition-colors hover:text-primary font-medium">Meal Logger</Link>
              <Link to="/diet" className="block text-muted-foreground transition-colors hover:text-primary font-medium">Diet Plan</Link>
              <Link to="/workouts" className="block text-muted-foreground transition-colors hover:text-primary font-medium">Workouts</Link>
              <Link to="/workouts/sport-training" className="block text-muted-foreground transition-colors hover:text-primary font-medium">Sport Training</Link>
              <Link to="/about" className="block text-muted-foreground transition-colors hover:text-primary font-medium">About Us</Link>
            </nav>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-foreground">Contact Us</h3>
            <address className="space-y-3 not-italic">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-foreground">Aagam Shah</p>
                  <p className="text-xs text-muted-foreground">SMJV Ahmedabad,</p>
                  <p className="text-xs text-muted-foreground">Opp. Paldi Bus Stand, Gujarat</p>
                </div>
              </div>
              <a href="tel:+919586149171" className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                +91 9586149171
              </a>
              <a href="mailto:support@nutrilife.ai" className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                support@nutrilife.ai
              </a>
            </address>

            {/* Social Icons */}
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Follow Us</h4>
              <div className="flex gap-2">
                <TooltipProvider>
                  {[
                    { icon: Facebook, label: "Facebook", href: "https://facebook.com" },
                    { icon: Twitter, label: "Twitter", href: "https://twitter.com" },
                    { icon: Instagram, label: "Instagram", href: "https://instagram.com" },
                    { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
                    { icon: Youtube, label: "YouTube", href: "https://youtube.com" },
                  ].map(({ icon: Icon, label, href }) => (
                    <Tooltip key={label}>
                      <TooltipTrigger asChild>
                        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                          <Button
                            variant="outline"
                            size="icon"
                            className="w-8 h-8 rounded-full hover:bg-primary hover:text-white hover:border-primary transition-all"
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </Button>
                        </a>
                      </TooltipTrigger>
                      <TooltipContent><p>{label}</p></TooltipContent>
                    </Tooltip>
                  ))}
                </TooltipProvider>
              </div>
            </div>
          </div>

          {/* Recent Blog Posts */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-foreground">Recent Posts</h3>
            <div className="space-y-4">
              {blogPosts.map(({ title, date }) => (
                <div key={title} className="group flex items-start gap-2">
                  <ArrowRight className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5 group-hover:translate-x-1 transition-transform" />
                  <div>
                    <p className="text-sm text-muted-foreground hover:text-foreground transition-colors leading-snug font-medium cursor-pointer">{title}</p>
                    <p className="text-[11px] text-muted-foreground/60 mt-0.5">{date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} NutriLife. All rights reserved. Built with ❤️ in Ahmedabad, India.
          </p>
          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <span className="hover:text-foreground cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-foreground cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-foreground cursor-pointer transition-colors">Cookie Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export { Footerdemo };
