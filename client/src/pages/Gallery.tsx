import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";
import { ImageIcon, Video, AlertCircle } from "lucide-react";
import type { Update } from "@shared/schema";

export default function Gallery() {
  const { t } = useTranslation();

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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {media.map((item) => (
              <Card 
                key={item.id} 
                className="overflow-hidden hover-elevate transition-all duration-300"
                data-testid={`gallery-item-${item.id}`}
              >
                <div className="relative aspect-video bg-muted">
                  {isInstagramUrl(item.mediaUrl) && getInstagramEmbedUrl(item.mediaUrl) ? (
                    <iframe
                      src={getInstagramEmbedUrl(item.mediaUrl)!}
                      className="w-full h-full"
                      allowFullScreen
                      title={item.title}
                    />
                  ) : item.mediaType === "image" ? (
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <video
                      src={item.mediaUrl}
                      controls
                      className="w-full h-full object-cover"
                      preload="metadata"
                    >
                      <source src={item.mediaUrl} type="video/mp4" />
                      {t("gallery.videoNotSupported")}
                    </video>
                  )}
                  <Badge 
                    className="absolute top-2 end-2 gap-1"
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
                <CardContent className="p-4">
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
