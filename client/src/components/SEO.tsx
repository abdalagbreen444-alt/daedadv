import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogType?: string;
}

export function SEO({
  title,
  description,
  keywords,
  ogImage = "/og-image.png",
  ogType = "website",
}: SEOProps) {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;

  const siteTitle = t("seo.siteTitle", "Attorney Daed Essam Mahajane | المحامية دعد عصام محاجنة");
  const defaultDescription = t(
    "seo.defaultDescription",
    "Professional traffic law services in Israel. Expert legal representation for traffic violations."
  );

  const pageTitle = title ? `${title} | ${siteTitle}` : siteTitle;
  const pageDescription = description || defaultDescription;

  return (
    <Helmet>
      <html lang={currentLang} dir={currentLang === "en" ? "ltr" : "rtl"} />
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      <meta property="og:type" content={ogType} />
      <meta property="og:image" content={ogImage} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDescription} />
    </Helmet>
  );
}
