import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { MathCaptcha } from "@/components/MathCaptcha";
import { Eye, EyeOff, LogIn, Loader2, Phone, ArrowLeft, RefreshCw } from "lucide-react";

type Step = "form" | "otp";

export default function Login() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isRTL = i18n.language === "ar" || i18n.language === "he";

  const [step, setStep] = useState<Step>("form");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [captchaValid, setCaptchaValid] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);

  const loginMutation = useMutation({
    mutationFn: async (data: { phone: string; password: string }) => {
      const response = await fetch("/api/client/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Login failed");
      }
      return response.json();
    },
    onSuccess: (data) => {
      if (data.requiresOTP) {
        // In dev mode, store the code for easy testing
        if (data.devCode) {
          setDevCode(data.devCode);
        }
        toast({
          title: t("auth.otpSent"),
          variant: "default",
        });
        setStep("otp");
      }
    },
    onError: (error: Error) => {
      let errorMessage = t("auth.loginFailed");
      if (error.message === "INVALID_CREDENTIALS") {
        errorMessage = t("auth.invalidCredentials");
      } else if (error.message === "MISSING_FIELDS") {
        errorMessage = t("auth.missingFields");
      } else if (error.message === "SMS_FAILED") {
        errorMessage = t("auth.smsFailed");
      }
      toast({
        title: t("auth.loginFailed"),
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async (data: { phone: string; code: string; rememberMe: boolean }) => {
      const response = await fetch("/api/client/verify-login", {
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
        title: t("auth.loginSuccess"),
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
        body: JSON.stringify({ phone, type: "login" }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Resend failed");
      }
      return response.json();
    },
    onSuccess: (data) => {
      // In dev mode, store the code for easy testing
      if (data.devCode) {
        setDevCode(data.devCode);
      }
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
    loginMutation.mutate({ phone, password });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    verifyOtpMutation.mutate({ phone, code: otpCode, rememberMe });
  };

  if (step === "otp") {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[70vh]" dir={isRTL ? "rtl" : "ltr"}>
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
              <Phone className="h-6 w-6" />
              {t("auth.enterOtp")}
            </CardTitle>
            <CardDescription>
              {t("auth.otpSentTo")} {phone}
            </CardDescription>
            {devCode && (
              <div className="mt-2 p-2 bg-yellow-500/20 border border-yellow-500 rounded text-yellow-600 dark:text-yellow-400 text-sm">
                [DEV] Code: <span className="font-mono font-bold">{devCode}</span>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">{t("auth.otpCode")}</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  required
                  className="text-center text-2xl tracking-widest"
                  maxLength={6}
                  data-testid="input-otp-code"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={verifyOtpMutation.isPending || otpCode.length !== 6}
                data-testid="button-verify-otp"
              >
                {verifyOtpMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  t("auth.verify")
                )}
              </Button>

              <div className="flex justify-between items-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setStep("form");
                    setOtpCode("");
                  }}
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
            <LogIn className="h-6 w-6" />
            {t("auth.loginTitle")}
          </CardTitle>
          <CardDescription>
            {t("myOrders.loginRequired")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">{t("auth.phone")}</Label>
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
              <Label htmlFor="password">{t("auth.password")}</Label>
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

            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <Checkbox
                id="rememberMe"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked === true)}
                data-testid="checkbox-remember-me"
              />
              <Label htmlFor="rememberMe" className="text-sm cursor-pointer">
                {t("auth.rememberMe")}
              </Label>
            </div>

            <MathCaptcha onVerify={setCaptchaValid} isRTL={isRTL} />

            <Button
              type="submit"
              className="w-full"
              disabled={loginMutation.isPending || !captchaValid}
              data-testid="button-login"
            >
              {loginMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t("auth.login")
              )}
            </Button>

            <div className="text-center text-sm">
              <Link href="/forgot-password" className="text-primary hover:underline" data-testid="link-forgot-password">
                {t("auth.forgotPassword")}
              </Link>
            </div>

            <div className="text-center text-sm">
              <span className="text-muted-foreground">{t("auth.noAccount")} </span>
              <Link href="/register" className="text-primary hover:underline" data-testid="link-register">
                {t("auth.createAccount")}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
