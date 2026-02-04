import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, ArrowLeft, ArrowRight } from "lucide-react";

export default function NotFound() {
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar" || i18n.language === "he";
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const messages = {
    ar: {
      title: "الصفحة غير موجودة",
      description: "عذراً، الصفحة التي تبحث عنها غير موجودة",
      button: "العودة للرئيسية"
    },
    he: {
      title: "הדף לא נמצא",
      description: "מצטערים, הדף שאתה מחפש לא קיים",
      button: "חזור לדף הבית"
    },
    en: {
      title: "Page Not Found",
      description: "Sorry, the page you are looking for does not exist",
      button: "Back to Home"
    }
  };

  const content = messages[i18n.language as keyof typeof messages] || messages.en;

  return (
    <div className="min-h-[60vh] flex items-center justify-center py-12">
      <Card className="max-w-md mx-auto text-center">
        <CardContent className="p-8 space-y-6">
          <div className="text-8xl font-bold text-gold">404</div>
          <h1 className="text-2xl font-bold">{content.title}</h1>
          <p className="text-muted-foreground">{content.description}</p>
          <Link href="/">
            <Button size="lg" data-testid="button-go-home">
              <Home className="me-2 h-5 w-5" />
              {content.button}
              <Arrow className="ms-2 h-5 w-5" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
