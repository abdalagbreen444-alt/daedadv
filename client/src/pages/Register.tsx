import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MathCaptcha } from "@/components/MathCaptcha";
import { Eye, EyeOff, UserPlus, Loader2 } from "lucide-react";

export default function Register() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isRTL = i18n.language === "ar" || i18n.language === "he";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captchaValid, setCaptchaValid] = useState(false);

  const registerMutation = useMutation({
    mutationFn: async (data: { username: string; password: string; phone: string; fullName?: string; email?: string }) => {
      const response = await fetch("/api/client/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Registration failed");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t("auth.registerSuccess"),
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/my-orders");
    },
    onError: (error: Error) => {
      let errorMessage = t("auth.registerFailed");
      if (error.message === "USERNAME_EXISTS") {
        errorMessage = t("auth.usernameExists");
      } else if (error.message === "PHONE_EXISTS") {
        errorMessage = t("auth.phoneExists");
      } else if (error.message === "USERNAME_TOO_SHORT") {
        errorMessage = t("auth.usernameTooShort");
      } else if (error.message === "PASSWORD_TOO_SHORT") {
        errorMessage = t("auth.passwordTooShort");
      } else if (error.message === "MISSING_FIELDS") {
        errorMessage = t("auth.missingFields");
      }
      toast({
        title: t("auth.registerFailed"),
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({ 
      username, 
      password, 
      phone,
      fullName: fullName || undefined,
      email: email || undefined
    });
  };

  return (
    <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[70vh]" dir={isRTL ? "rtl" : "ltr"}>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl flex items-center justify-center gap-2">
            <UserPlus className="h-6 w-6" />
            {t("auth.registerTitle")}
          </CardTitle>
          <CardDescription>
            {t("auth.noAccount")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">{t("auth.username")} *</Label>
              <Input
                id="username"
                type="text"
                placeholder={t("auth.usernamePlaceholder")}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                data-testid="input-username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">{t("auth.phone")} *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder={t("auth.phonePlaceholder")}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                data-testid="input-phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t("auth.password")} *</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("auth.passwordPlaceholder")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  data-testid="input-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-0 end-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                  data-testid="button-toggle-password"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName">{t("auth.fullName")}</Label>
              <Input
                id="fullName"
                type="text"
                placeholder={t("auth.fullNamePlaceholder")}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                data-testid="input-fullname"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t("auth.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-email"
              />
            </div>

            <MathCaptcha onVerify={setCaptchaValid} isRTL={isRTL} />

            <Button
              type="submit"
              className="w-full"
              disabled={registerMutation.isPending || !captchaValid}
              data-testid="button-register"
            >
              {registerMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t("auth.register")
              )}
            </Button>

            <div className="text-center text-sm">
              <span className="text-muted-foreground">{t("auth.hasAccount")} </span>
              <Link href="/login" className="text-primary hover:underline" data-testid="link-login">
                {t("auth.loginHere")}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
