import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { 
  Trophy, 
  CheckCircle, 
  Star, 
  Users,
  ArrowLeft,
  ArrowRight,
  Scale,
  Award,
  Target
} from "lucide-react";
import logoImage from "@assets/image_1770213845881.png";

export default function About() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "ar" || i18n.language === "he";
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const stats = [
    { value: "15+", label: t("about.experience"), icon: Trophy },
    { value: "1000+", label: t("about.cases"), icon: CheckCircle },
    { value: "500+", label: t("about.clients"), icon: Users },
    { value: "95%", label: t("about.successRate"), icon: Star },
  ];

  const values = [
    {
      icon: Scale,
      title: "العدالة",
      titleHe: "צדק",
      titleEn: "Justice",
      description: "نسعى لتحقيق العدالة في كل قضية",
      descriptionHe: "אנו שואפים לצדק בכל תיק",
      descriptionEn: "We strive for justice in every case"
    },
    {
      icon: Award,
      title: "الاحترافية",
      titleHe: "מקצועיות",
      titleEn: "Professionalism",
      description: "خبرة ومهنية عالية في التعامل مع القضايا",
      descriptionHe: "ניסיון ומקצועיות גבוהה בטיפול בתיקים",
      descriptionEn: "High expertise and professionalism in handling cases"
    },
    {
      icon: Target,
      title: "الالتزام",
      titleHe: "מחויבות",
      titleEn: "Commitment",
      description: "التزام كامل بمصلحة العميل وحقوقه",
      descriptionHe: "מחויבות מלאה לטובת הלקוח ולזכויותיו",
      descriptionEn: "Full commitment to client interests and rights"
    }
  ];

  const getLocalizedValue = (item: { title: string; titleHe: string; titleEn: string; description: string; descriptionHe: string; descriptionEn: string }) => {
    if (i18n.language === "he") {
      return { title: item.titleHe, description: item.descriptionHe };
    } else if (i18n.language === "en") {
      return { title: item.titleEn, description: item.descriptionEn };
    }
    return { title: item.title, description: item.description };
  };

  return (
    <div className="min-h-screen py-12">
      <SEO 
        title={t("seo.about")}
        description={t("about.subtitle")}
        keywords="attorney, lawyer, legal experience, traffic law specialist"
      />
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gold">{t("about.title")}</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            {t("about.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div className="order-2 lg:order-1 space-y-6">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold">
                المحامية دعد عصام محاجنة
              </h2>
              <h3 className="text-2xl text-gold font-semibold">
                עורכת דין דעד עיסאם מחאג'נה
              </h3>
              <h4 className="text-xl text-muted-foreground">
                Attorney Daed Essam Mahajane
              </h4>
            </div>

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-6 space-y-4">
                <p className="text-lg leading-relaxed" dir="rtl">
                  עורכת דין ומגשרת, מתמחה בתחום התעבורה
                </p>
                <p className="text-lg leading-relaxed" dir="rtl">
                  المحامية دعد محاجنه، تخصص مخالفات سير - أم الفحم
                </p>
                <p className="text-lg leading-relaxed">
                  Attorney and mediator, specializing in traffic law - Umm al-Fahm
                </p>
              </CardContent>
            </Card>

            <p className="text-muted-foreground leading-relaxed text-lg">
              {t("about.description")}
            </p>

            <Link href="/booking">
              <Button size="lg" className="text-lg" data-testid="button-about-booking">
                {t("hero.cta")}
                <Arrow className="ms-2 h-5 w-5" />
              </Button>
            </Link>
          </div>

          <div className="order-1 lg:order-2 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-3xl blur-2xl" />
              <div className="relative bg-card/50 backdrop-blur-sm p-8 rounded-3xl border border-border shadow-2xl">
                <img 
                  src={logoImage} 
                  alt="Daed Mahajane Law Office" 
                  className="w-64 md:w-80 h-auto"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, index) => (
            <Card key={index} className="text-center hover-elevate">
              <CardContent className="p-6 space-y-3">
                <stat.icon className="h-10 w-10 text-gold mx-auto" />
                <div className="text-4xl font-bold text-gold">{stat.value}</div>
                <p className="text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-10">
            <span className="text-gold">
              {i18n.language === "he" ? "הערכים שלנו" : i18n.language === "en" ? "Our Values" : "قيمنا"}
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, index) => {
              const localized = getLocalizedValue(value);
              return (
                <Card key={index} className="text-center hover-elevate">
                  <CardContent className="p-8 space-y-4">
                    <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
                      <value.icon className="h-8 w-8 text-gold" />
                    </div>
                    <h3 className="text-xl font-semibold">{localized.title}</h3>
                    <p className="text-muted-foreground">{localized.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
