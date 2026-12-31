import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { Header } from "@/components/ui/header-2";
import { Footerdemo } from "@/components/blocks/footer-section";
import { CategoryTabs } from "@/components/sport-training/CategoryTabs";
import { VideoList } from "@/components/sport-training/VideoList";
import { getSport } from "@/data/sports";

export function SportDetailPage() {
  const { sport: sportSlug } = useParams();
  const sport = getSport(sportSlug);
  const [activeCategory, setActiveCategory] = useState(sport?.categories?.[0]?.slug || "");
  const [videos, setVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sport || !activeCategory) return;
    setIsLoading(true);
    fetch(`http://localhost:8000/api/v1/sport-videos?sport=${sport.slug}&subCategory=${activeCategory}`)
      .then((r) => r.json())
      .then((data) => setVideos(Array.isArray(data) ? data : []))
      .catch(() => setVideos([]))
      .finally(() => setIsLoading(false));
  }, [sport, activeCategory]);

  if (!sport) return <Navigate to="/workouts/sport-training" replace />;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Header />
      <main className="flex-1 pt-32 px-4 container mx-auto max-w-5xl pb-20 animate-in fade-in zoom-in-95 duration-500">
        <div className="mb-4 text-sm">
          <Link to="/workouts/sport-training" className="text-muted-foreground hover:text-primary transition-colors">&larr; Back to Sport Training</Link>
        </div>

        <div className="mb-10">
          <h1 className="text-3xl lg:text-5xl font-black tracking-tighter mb-2">{sport.name}</h1>
          <p className="text-muted-foreground text-base italic">{sport.tagline}</p>
        </div>

        <CategoryTabs categories={sport.categories} active={activeCategory} onChange={setActiveCategory} />

        <VideoList videos={videos} isLoading={isLoading} />
      </main>
      <Footerdemo />
    </div>
  );
}
