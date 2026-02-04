import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { 
  Scale, 
  Gavel, 
  MessageSquare, 
  Users, 
  FileCheck, 
  Car,
  ArrowLeft,
  ArrowRight,
  CheckCircle
} from "lucide-react";

export default function Services() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar" || i18n.language === "he";
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const services = [
    { icon: Scale, key: "trafficViolations" },
    { icon: Gavel, key: "courtRepresentation" },
    { icon: MessageSquare, key: "legalConsultation" },
    { icon: Users, key: "mediation" },
    { icon: FileCheck, key: "licenseIssues" },
    { icon: Car, key: "accidents" },
  ];

  return (
    <div className="min-h-screen py-12">
      <SEO 
        title={t("seo.services")}
        description={t("services.subtitle")}
        keywords="traffic violations, court representation, legal consultation, mediation, license issues"
      />
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gold">{t("services.title")}</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            {t("services.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {services.map((service, index) => {
            const features = t(`services.${service.key}.features`, { returnObjects: true }) as string[];
            return (
              <Card 
                key={index}
                className="group hover-elevate border-border/50 bg-card/80 backdrop-blur-sm"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                      <service.icon className="h-8 w-8 text-gold" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl mb-2">
                        {t(`services.${service.key}.title`)}
                      </CardTitle>
                      <p className="text-muted-foreground">
                        {t(`services.${service.key}.description`)}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {Array.isArray(features) && features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-gold shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <Card className="bg-gradient-to-br from-primary/10 via-card to-card border-primary/20 max-w-2xl mx-auto">
            <CardContent className="p-8 space-y-6">
              <h2 className="text-2xl font-bold">{t("booking.title")}</h2>
              <p className="text-muted-foreground">{t("booking.subtitle")}</p>
              <Link href="/booking">
                <Button size="lg" className="text-lg" data-testid="button-services-booking">
                  {t("hero.cta")}
                  <Arrow className="ms-2 h-5 w-5" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
