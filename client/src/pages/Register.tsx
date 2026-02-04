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
import { Eye, EyeOff, UserPlus, Loader2, Phone, ArrowLeft, RefreshCw } from "lucide-react";

type Step = "form" | "verify";

export default function Register() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isRTL = i18n.language === "ar" || i18n.language === "he";

  const [step, setStep] = useState<Step>("form");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captchaValid, setCaptchaValid] = useState(false);

  const registerMutation = useMutation({
    mutationFn: async (data: { phone: string; password: string; firstName: string; lastName: string }) => {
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
        title: t("auth.codeSent"),
        variant: "default",
      });
      setStep("verify");
    },
    onError: (error: Error) => {
      let errorMessage = t("auth.registerFailed");
      if (error.message === "PHONE_EXISTS") {
        errorMessage = t("auth.phoneExists");
      } else if (error.message === "PASSWORD_TOO_SHORT") {
        errorMessage = t("auth.passwordTooShort");
      } else if (error.message === "MISSING_FIELDS") {
        errorMessage = t("auth.missingFields");
      } else if (error.message === "SMS_FAILED") {
        errorMessage = t("auth.smsFailed");
      }
      toast({
        title: t("auth.registerFailed"),
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (data: { phone: string; code: string }) => {
      const response = await fetch("/api/client/verify-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Verification failed");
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
      let errorMessage = t("auth.verificationFailed");
      if (error.message === "INVALID_CODE") {
        errorMessage = t("auth.invalidCode");
      }
      toast({
        title: t("auth.verificationFailed"),
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const resendMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/client/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ phone, type: "registration" }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Resend failed");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t("auth.codeResent"),
        variant: "default",
      });
    },
    onError: () => {
      toast({
        title: t("auth.resendFailed"),
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({ phone, password, firstName, lastName });
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    verifyMutation.mutate({ phone, code: verificationCode });
  };

  if (step === "verify") {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[70vh]" dir={isRTL ? "rtl" : "ltr"}>
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
              <Phone className="h-6 w-6" />
              {t("auth.verifyPhone")}
            </CardTitle>
            <CardDescription>
              {t("auth.enterCodeSent")} {phone}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">{t("auth.verificationCode")}</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="000000"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  required
                  className="text-center text-2xl tracking-widest"
                  maxLength={6}
                  data-testid="input-verification-code"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={verifyMutation.isPending || verificationCode.length !== 6}
                data-testid="button-verify"
              >
                {verifyMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  t("auth.verify")
                )}
              </Button>

              <div className="flex justify-between items-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep("form")}
                  data-testid="button-back"
                >
                  <ArrowLeft className="h-4 w-4 me-2" />
                  {t("auth.back")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => resendMutation.mutate()}
                  disabled={resendMutation.isPending}
                  data-testid="button-resend"
                >
                  <RefreshCw className={`h-4 w-4 me-2 ${resendMutation.isPending ? "animate-spin" : ""}`} />
                  {t("auth.resendCode")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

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
              <Label htmlFor="firstName">{t("auth.firstName")} *</Label>
              <Input
                id="firstName"
                type="text"
                placeholder={t("auth.firstNamePlaceholder")}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                data-testid="input-firstname"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName">{t("auth.lastName")} *</Label>
              <Input
                id="lastName"
                type="text"
                placeholder={t("auth.lastNamePlaceholder")}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                data-testid="input-lastname"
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
