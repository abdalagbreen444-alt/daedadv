import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Phone, User, LogIn, LogOut, ClipboardList } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useAuth } from "@/hooks/use-auth";
import logoImage from "@assets/image_1770213845881.png";

export function Header() {
  const { t } = useTranslation();
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, isLoading, isAuthenticated, logout } = useAuth();

  const navItems = [
    { path: "/", label: t("nav.home") },
    { path: "/services", label: t("nav.services") },
    { path: "/about", label: t("nav.about") },
    { path: "/gallery", label: t("nav.gallery") },
    { path: "/contact", label: t("nav.contact") },
    { path: "/booking", label: t("nav.booking") },
  ];

  const isActive = (path: string) => location === path;
  const isAdminPage = location.startsWith("/admin");

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3" data-testid="link-home-logo">
            <img src={logoImage} alt="Logo" className="h-12 w-auto" />
          </Link>

          {!isAdminPage && (
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive(item.path) ? "secondary" : "ghost"}
                    className="text-sm font-medium"
                    data-testid={`nav-link-${item.path.replace("/", "") || "home"}`}
                  >
                    {item.label}
                  </Button>
                </Link>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2">
            {!isAdminPage && (
              <>
                <a href="tel:050-9292445" className="hidden sm:flex">
                  <Button variant="default" size="sm" data-testid="button-call">
                    <Phone className="h-4 w-4 me-2" />
                    050-9292445
                  </Button>
                </a>
                
                {!isLoading && (
                  isAuthenticated ? (
                    <div className="hidden md:flex items-center gap-2">
                      <Link href="/my-orders">
                        <Button variant="ghost" size="sm" data-testid="nav-my-orders">
                          <ClipboardList className="h-4 w-4 me-1" />
                          {t("nav.myOrders")}
                        </Button>
                      </Link>
                      <Button variant="outline" size="sm" onClick={() => logout()} data-testid="button-logout">
                        <LogOut className="h-4 w-4 me-1" />
                        {t("nav.logout")}
                      </Button>
                    </div>
                  ) : (
                    <div className="hidden md:flex">
                      <Link href="/login">
                        <Button variant="outline" size="sm" data-testid="button-login">
                          <LogIn className="h-4 w-4 me-1" />
                          {t("nav.login")}
                        </Button>
                      </Link>
                    </div>
                  )
                )}
              </>
            )}
            
            <ThemeToggle />
            <LanguageSwitcher />
            
            {!isAdminPage && (
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72">
                  <div className="flex flex-col gap-4 mt-8">
                    <div className="flex justify-center mb-4">
                      <img src={logoImage} alt="Logo" className="h-16 w-auto" />
                    </div>
                    {navItems.map((item) => (
                      <Link key={item.path} href={item.path} onClick={() => setIsOpen(false)}>
                        <Button
                          variant={isActive(item.path) ? "secondary" : "ghost"}
                          className="w-full justify-start text-base"
                          data-testid={`mobile-nav-link-${item.path.replace("/", "") || "home"}`}
                        >
                          {item.label}
                        </Button>
                      </Link>
                    ))}
                    
                    {!isLoading && (
                      isAuthenticated ? (
                        <>
                          <Link href="/my-orders" onClick={() => setIsOpen(false)}>
                            <Button variant="ghost" className="w-full justify-start text-base" data-testid="mobile-nav-my-orders">
                              <ClipboardList className="h-4 w-4 me-2" />
                              {t("nav.myOrders")}
                            </Button>
                          </Link>
                          <Button variant="outline" className="w-full justify-start text-base" onClick={() => { logout(); setIsOpen(false); }} data-testid="mobile-button-logout">
                            <LogOut className="h-4 w-4 me-2" />
                            {t("nav.logout")}
                          </Button>
                        </>
                      ) : (
                        <Link href="/login" onClick={() => setIsOpen(false)}>
                          <Button variant="outline" className="w-full justify-start text-base" data-testid="mobile-button-login">
                            <LogIn className="h-4 w-4 me-2" />
                            {t("nav.login")}
                          </Button>
                        </Link>
                      )
                    )}
                    
                    <a href="tel:050-9292445" className="mt-4">
                      <Button variant="default" className="w-full" data-testid="mobile-button-call">
                        <Phone className="h-4 w-4 me-2" />
                        050-9292445
                      </Button>
                    </a>
                  </div>
                </SheetContent>
              </Sheet>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
