import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Phone, MapPin, Building } from "lucide-react";
import { SiInstagram, SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import logoImage from "@assets/image_1770213845881.png";

export function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const [showOfficePhone, setShowOfficePhone] = useState(false);
  const [showMobilePhone, setShowMobilePhone] = useState(false);

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <img src={logoImage} alt="Logo" className="h-16 w-auto" />
            <p className="text-muted-foreground text-sm leading-relaxed">
              المحامية دعد عصام محاجنة
              <br />
              עורכת דין דעד עיסאם מחאג'נה
              <br />
              Attorney Daed Essam Mahajane
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-gold">{t("footer.quickLinks")}</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-link-home">
                {t("nav.home")}
              </Link>
              <Link href="/services" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-link-services">
                {t("nav.services")}
              </Link>
              <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-link-about">
                {t("nav.about")}
              </Link>
              <Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-link-contact">
                {t("nav.contact")}
              </Link>
              <Link href="/booking" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="footer-link-booking">
                {t("nav.booking")}
              </Link>
            </nav>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-gold">{t("footer.contactInfo")}</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Building className="h-4 w-4 text-gold" />
                <span>{t("contact.info.office")}: </span>
                {showOfficePhone ? (
                  <a 
                    href="tel:04-8367071" 
                    className="hover:text-foreground transition-colors"
                    data-testid="footer-phone-office"
                  >
                    04-8367071
                  </a>
                ) : (
                  <Button
                    variant="link"
                    size="sm"
                    className="p-0 h-auto text-gold"
                    onClick={() => setShowOfficePhone(true)}
                    data-testid="footer-reveal-office"
                  >
                    {t("contact.info.call")}
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <Phone className="h-4 w-4 text-gold" />
                <span>{t("contact.info.phone")}: </span>
                {showMobilePhone ? (
                  <a 
                    href="tel:050-9292445" 
                    className="hover:text-foreground transition-colors"
                    data-testid="footer-phone-mobile"
                  >
                    050-9292445
                  </a>
                ) : (
                  <Button
                    variant="link"
                    size="sm"
                    className="p-0 h-auto text-gold"
                    onClick={() => setShowMobilePhone(true)}
                    data-testid="footer-reveal-mobile"
                  >
                    {t("contact.info.call")}
                  </Button>
                )}
              </div>
              <a 
                href="https://waze.com/ul/hsvbcpcysn" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors"
                data-testid="footer-location"
              >
                <MapPin className="h-4 w-4 text-gold" />
                <span>أم الفحم | אום אל-פחם | Umm al-Fahm</span>
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-gold">{t("footer.followUs")}</h3>
            <div className="flex gap-3">
              <a 
                href="https://www.instagram.com/daed_adv" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center w-10 h-10 rounded-md bg-secondary hover:bg-accent transition-colors"
                data-testid="footer-instagram"
              >
                <SiInstagram className="h-5 w-5" />
              </a>
              <a 
                href="https://wa.me/9720509292445" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center w-10 h-10 rounded-md bg-secondary hover:bg-accent transition-colors"
                data-testid="footer-whatsapp"
              >
                <SiWhatsapp className="h-5 w-5 text-green-500" />
              </a>
            </div>
            <div className="text-sm text-muted-foreground">
              <p>{t("contact.info.hours")}</p>
              <p>{t("contact.info.hoursValue")}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center space-y-2">
          <p className="text-muted-foreground text-sm">
            © {currentYear} {t("footer.rights")} | المحامية دعد عصام محاجنة
          </p>
          <p className="text-muted-foreground text-xs">
            {t("footer.designBy")} عبدالله جبارين | {t("footer.orderWebsite")}: {" "}
            <a 
              href="tel:0527978722" 
              className="text-gold hover:underline"
              data-testid="footer-developer-phone"
            >
              0527978722
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
