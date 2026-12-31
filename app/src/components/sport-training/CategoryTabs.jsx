import { cn } from "@/lib/utils";

export function CategoryTabs({ categories, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {categories.map((cat) => (
        <button
          key={cat.slug}
          onClick={() => onChange(cat.slug)}
          className={cn(
            "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide border transition-colors",
            active === cat.slug
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-card text-muted-foreground border-border/60 hover:border-primary/40 hover:text-foreground"
          )}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
