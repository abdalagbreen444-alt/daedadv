import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SEO } from "@/components/SEO";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Phone, 
  MapPin, 
  Clock, 
  CheckCircle, 
  Loader2,
  MessageSquare,
  Building
} from "lucide-react";
import { SiInstagram, SiWaze, SiWhatsapp } from "react-icons/si";
import { insertContactRequestSchema } from "@shared/schema";

const contactSchema = insertContactRequestSchema.pick({
  fullName: true,
  phone: true,
  email: true,
  subject: true,
  message: true,
}).extend({
  email: z.string().email("بريد إلكتروني غير صحيح").optional().or(z.literal("")),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function Contact() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [showOfficePhone, setShowOfficePhone] = useState(false);
  const [showMobilePhone, setShowMobilePhone] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      const response = await apiRequest("POST", "/api/contact", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t("contact.form.success"),
        duration: 5000,
      });
      form.reset();
    },
    onError: () => {
      toast({
        title: t("common.error"),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ContactFormData) => {
    mutation.mutate(data);
  };

  if (mutation.isSuccess) {
    return (
      <div className="min-h-screen py-12 flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center">
          <CardContent className="p-8 space-y-6">
            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
              <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-bold">{t("contact.form.success")}</h2>
            <Button onClick={() => mutation.reset()} data-testid="button-send-another">
              {t("common.retry")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <SEO 
        title={t("seo.contact")}
        description={t("contact.subtitle")}
        keywords="contact attorney, legal help, traffic law consultation, Umm al-Fahm"
      />
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gold">{t("contact.title")}</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            {t("contact.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-gold" />
                  {t("contact.title")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("contact.form.fullName")}</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-contact-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("contact.form.phone")}</FormLabel>
                            <FormControl>
                              <Input {...field} type="tel" data-testid="input-contact-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("contact.form.email")}</FormLabel>
                            <FormControl>
                              <Input {...field} type="email" data-testid="input-contact-email" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("contact.form.subject")}</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-contact-subject" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("contact.form.message")}</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              rows={5}
                              data-testid="textarea-contact-message"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      className="w-full" 
                      size="lg"
                      disabled={mutation.isPending}
                      data-testid="button-contact-submit"
                    >
                      {mutation.isPending ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        t("contact.form.submit")
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-gold" />
                  {t("footer.contactInfo")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Building className="h-6 w-6 text-gold" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t("contact.info.office")}</p>
                    {showOfficePhone ? (
                      <a 
                        href="tel:04-8367071"
                        className="font-medium hover:text-gold transition-colors"
                        data-testid="contact-office-phone"
                      >
                        04-8367071
                      </a>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowOfficePhone(true)}
                        data-testid="button-reveal-office"
                      >
                        {t("contact.info.call")}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Phone className="h-6 w-6 text-gold" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t("contact.info.phone")}</p>
                    {showMobilePhone ? (
                      <a 
                        href="tel:050-9292445"
                        className="font-medium hover:text-gold transition-colors"
                        data-testid="contact-mobile-phone"
                      >
                        050-9292445
                      </a>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowMobilePhone(true)}
                        data-testid="button-reveal-mobile"
                      >
                        {t("contact.info.call")}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <MapPin className="h-6 w-6 text-gold" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t("contact.info.location")}</p>
                    <a 
                      href="https://waze.com/ul/hsvbcpcysn"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium hover:text-gold transition-colors"
                      data-testid="contact-location"
                    >
                      أم الفحم | אום אל-פחם
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Clock className="h-6 w-6 text-gold" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t("contact.info.hours")}</p>
                    <p className="font-medium">{t("contact.info.hoursValue")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {t("footer.followUs")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <a 
                    href="https://www.instagram.com/daed_adv"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 rounded-xl bg-secondary hover-elevate transition-colors"
                    data-testid="contact-instagram"
                  >
                    <SiInstagram className="h-6 w-6" />
                    <span>@daed_adv</span>
                  </a>
                  <a 
                    href="https://wa.me/9720509292445"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 rounded-xl bg-secondary hover-elevate transition-colors"
                    data-testid="contact-whatsapp"
                  >
                    <SiWhatsapp className="h-6 w-6 text-green-500" />
                    <span>WhatsApp</span>
                  </a>
                  <a 
                    href="https://waze.com/ul/hsvbcpcysn"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 rounded-xl bg-secondary hover-elevate transition-colors"
                    data-testid="contact-waze"
                  >
                    <SiWaze className="h-6 w-6" />
                    <span>Waze</span>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
