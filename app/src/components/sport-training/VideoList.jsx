import { VideoEmbed } from "./VideoEmbed";
import { VideoOff } from "lucide-react";

export function VideoList({ videos, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <div key={i} className="aspect-video bg-card/50 rounded-2xl animate-pulse border border-border/50" />
        ))}
      </div>
    );
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 border border-dashed border-border rounded-2xl">
        <VideoOff className="w-8 h-8 text-muted-foreground mb-3" />
        <p className="text-sm text-muted-foreground">No videos yet for this category.</p>
        <p className="text-xs text-muted-foreground/70 mt-1">Add some via Django admin (SportVideo).</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {videos.map((video) => (
        <VideoEmbed key={video.id} video={video} />
      ))}
    </div>
  );
}
