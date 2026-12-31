import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=1000&auto=format&fit=crop";

export function SportCard({ sport }) {
  return (
    <Link to={`/workouts/sport-training/${sport.slug}`} className="block">
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.3 }}
        className="group relative bg-card rounded-[1.5rem] overflow-hidden border border-border/50 shadow-lg h-full flex flex-col"
      >
        <div className="aspect-[16/10] overflow-hidden relative">
          <img
            src={sport.image || FALLBACK_IMAGE}
            alt={sport.name}
            onError={(e) => {
              if (e.target.src !== FALLBACK_IMAGE) e.target.src = FALLBACK_IMAGE;
            }}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 group-hover:opacity-20 transition-opacity" />
        </div>
        <div className="p-5 flex flex-col flex-1">
          <h3 className="text-lg font-bold tracking-tight mb-1">{sport.name}</h3>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{sport.tagline}</p>
        </div>
      </motion.div>
    </Link>
  );
}
