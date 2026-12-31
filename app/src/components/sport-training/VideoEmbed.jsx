export function VideoEmbed({ video }) {
  return (
    <div className="bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm">
      <div className="aspect-video bg-black">
        <iframe
          src={video.video_url}
          title={video.title}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <h4 className="text-sm font-bold tracking-tight mb-1">{video.title}</h4>
        {video.description && (
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{video.description}</p>
        )}
      </div>
    </div>
  );
}
