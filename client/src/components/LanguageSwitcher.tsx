import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe } from "lucide-react";

const languages = [
  { code: "ar", name: "العربية", dir: "rtl" },
  { code: "he", name: "עברית", dir: "rtl" },
  { code: "en", name: "English", dir: "ltr" },
];

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  useEffect(() => {
    const currentLang = languages.find((l) => l.code === i18n.language) || languages[0];
    document.documentElement.lang = currentLang.code;
    document.documentElement.dir = currentLang.dir;
  }, [i18n.language]);

  const changeLanguage = (langCode: string) => {
    const lang = languages.find((l) => l.code === langCode);
    if (lang) {
      i18n.changeLanguage(langCode);
      localStorage.setItem("i18nextLng", langCode);
      document.documentElement.lang = langCode;
      document.documentElement.dir = lang.dir;
    }
  };

  const currentLang = languages.find((l) => l.code === i18n.language) || languages[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" data-testid="button-language-switcher">
          <Globe className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => changeLanguage(lang.code)}
            className={`cursor-pointer ${currentLang.code === lang.code ? "bg-accent" : ""}`}
            data-testid={`menu-item-language-${lang.code}`}
          >
            {lang.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
