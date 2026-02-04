import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { 
  Scale, 
  Gavel, 
  MessageSquare, 
  Users, 
  FileCheck, 
  Car,
  Phone,
  ArrowLeft,
  ArrowRight,
  Star,
  Trophy,
  CheckCircle
} from "lucide-react";
import logoImage from "@assets/image_1770213845881.png";

export default function Home() {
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

  const stats = [
    { value: "15+", label: t("about.experience"), icon: Trophy },
    { value: "1000+", label: t("about.cases"), icon: CheckCircle },
    { value: "95%", label: t("about.successRate"), icon: Star },
  ];

  return (
    <div className="min-h-screen">
      <SEO 
        title={t("seo.home")}
        description={t("seo.defaultDescription")}
        keywords="traffic law, attorney, lawyer, legal services, Israel, Umm al-Fahm"
      />
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary rounded-full blur-3xl" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 text-center lg:text-start space-y-6">
              <div className="inline-block">
                <span className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
                  {t("hero.location")}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                <span className="text-gold">{t("hero.title")}</span>
              </h1>
              
              <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl">
                {t("hero.subtitle")}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
                <Link href="/booking">
                  <Button size="lg" className="text-lg px-8" data-testid="button-hero-booking">
                    {t("hero.cta")}
                    <Arrow className="ms-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button size="lg" variant="outline" className="text-lg px-8" data-testid="button-hero-contact">
                    <Phone className="me-2 h-5 w-5" />
                    {t("hero.contact")}
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start gap-8 pt-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <stat.icon className="h-5 w-5 text-gold" />
                      <span className="text-3xl font-bold text-gold">{stat.value}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex-1 flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-3xl blur-2xl" />
                <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-3xl border border-border shadow-2xl">
                  <img 
                    src={logoImage} 
                    alt="Daed Mahajane Law Office" 
                    className="w-64 md:w-80 lg:w-96 h-auto"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="text-gold">{t("services.title")}</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {t("services.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card 
                key={index} 
                className="group hover-elevate border-border/50 bg-card/80 backdrop-blur-sm transition-all duration-300"
              >
                <CardContent className="p-6 space-y-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <service.icon className="h-7 w-7 text-gold" />
                  </div>
                  <h3 className="text-xl font-semibold">
                    {t(`services.${service.key}.title`)}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {t(`services.${service.key}.description`)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/services">
              <Button variant="outline" size="lg" data-testid="button-view-all-services">
                {t("nav.services")}
                <Arrow className="ms-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-to-br from-primary/10 via-card to-card border-primary/20">
            <CardContent className="p-8 md:p-12 text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">
                {t("booking.title")}
              </h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                {t("booking.subtitle")}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Link href="/booking">
                  <Button size="lg" className="text-lg px-8" data-testid="button-cta-booking">
                    {t("hero.cta")}
                    <Arrow className="ms-2 h-5 w-5" />
                  </Button>
                </Link>
                <a href="tel:050-9292445">
                  <Button size="lg" variant="outline" className="text-lg px-8" data-testid="button-cta-call">
                    <Phone className="me-2 h-5 w-5" />
                    050-9292445
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
