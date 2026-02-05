import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";
import { ImageIcon, Video, AlertCircle, Play } from "lucide-react";
import type { Update } from "@shared/schema";
import { useState } from "react";

export default function Gallery() {
  const { t } = useTranslation();
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);

  const { data: media, isLoading, isError, refetch } = useQuery<Update[]>({
    queryKey: ["/api/updates/published"],
  });
  
  const getInstagramEmbedUrl = (url: string) => {
    const reelMatch = url.match(/instagram\.com\/reel\/([^/?]+)/i);
    const postMatch = url.match(/instagram\.com\/p\/([^/?]+)/i);
    if (reelMatch) {
      return `https://www.instagram.com/reel/${reelMatch[1]}/embed/captioned/`;
    }
    if (postMatch) {
      return `https://www.instagram.com/p/${postMatch[1]}/embed/captioned/`;
    }
    return null;
  };
  
  const isInstagramUrl = (url: string) => /instagram\.com/i.test(url);

  return (
    <div className="min-h-screen py-12">
      <SEO
        title={t("gallery.title")}
        description={t("gallery.subtitle")}
      />
      
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-4">
            <ImageIcon className="h-8 w-8 text-gold" />
            <h1 className="text-3xl md:text-4xl font-bold text-gold">
              {t("gallery.title")}
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t("gallery.subtitle")}
          </p>
        </div>

        {isLoading ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="break-inside-avoid overflow-hidden">
                <Skeleton className="aspect-video w-full" />
                <CardContent className="p-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : isError ? (
          <Card className="max-w-md mx-auto">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t("gallery.errorLoading")}</h3>
              <button
                onClick={() => refetch()}
                className="text-primary hover:underline"
                data-testid="button-retry-gallery"
              >
                {t("gallery.retry")}
              </button>
            </CardContent>
          </Card>
        ) : media && media.length > 0 ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {media.map((item) => (
              <Card 
                key={item.id} 
                className="break-inside-avoid overflow-hidden hover-elevate transition-all duration-300 group"
                data-testid={`gallery-item-${item.id}`}
              >
                <div className="relative bg-black">
                  {isInstagramUrl(item.mediaUrl) && getInstagramEmbedUrl(item.mediaUrl) ? (
                    <div className="aspect-[9/16] max-h-[500px]">
                      <iframe
                        src={getInstagramEmbedUrl(item.mediaUrl)!}
                        className="w-full h-full border-0"
                        allowFullScreen
                        scrolling="no"
                        title={item.title}
                      />
                    </div>
                  ) : item.mediaType === "image" ? (
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      className="w-full h-auto object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <div className="relative">
                      <video
                        src={item.mediaUrl}
                        controls
                        controlsList="nodownload"
                        className="w-full h-auto max-h-[600px] object-contain"
                        preload="metadata"
                        playsInline
                        onPlay={() => setPlayingVideo(item.id.toString())}
                        onPause={() => setPlayingVideo(null)}
                        onEnded={() => setPlayingVideo(null)}
                      >
                        <source src={item.mediaUrl} type="video/mp4" />
                        {t("gallery.videoNotSupported")}
                      </video>
                      {playingVideo !== item.id.toString() && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="bg-gold/90 rounded-full p-4 shadow-lg">
                            <Play className="h-8 w-8 text-navy fill-current" />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <Badge 
                    className="absolute top-3 end-3 gap-1 bg-black/60 hover:bg-black/80 text-white border-0 backdrop-blur-sm"
                    variant="secondary"
                  >
                    {item.mediaType === "image" ? (
                      <>
                        <ImageIcon className="h-3 w-3" />
                        {t("gallery.image")}
                      </>
                    ) : (
                      <>
                        <Video className="h-3 w-3" />
                        {t("gallery.video")}
                      </>
                    )}
                  </Badge>
                </div>
                <CardContent className="p-4 bg-card">
                  <h3 className="font-semibold text-lg mb-1">{item.title}</h3>
                  {item.content && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {item.content}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="max-w-md mx-auto">
            <CardContent className="p-8 text-center">
              <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t("gallery.noMedia")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("gallery.noMediaDescription")}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
