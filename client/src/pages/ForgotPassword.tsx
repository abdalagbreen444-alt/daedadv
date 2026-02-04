import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MathCaptcha } from "@/components/MathCaptcha";
import { Eye, EyeOff, KeyRound, Loader2, Phone, ArrowLeft, RefreshCw } from "lucide-react";

type Step = "phone" | "verify" | "reset";

export default function ForgotPassword() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const isRTL = i18n.language === "ar" || i18n.language === "he";

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captchaValid, setCaptchaValid] = useState(false);

  const requestResetMutation = useMutation({
    mutationFn: async (data: { phone: string }) => {
      const response = await fetch("/api/client/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Request failed");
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
      let errorMessage = t("auth.resetFailed");
      if (error.message === "PHONE_NOT_FOUND") {
        errorMessage = t("auth.phoneNotFound");
      } else if (error.message === "SMS_FAILED") {
        errorMessage = t("auth.smsFailed");
      }
      toast({
        title: t("auth.resetFailed"),
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const verifyCodeMutation = useMutation({
    mutationFn: async (data: { phone: string; code: string }) => {
      const response = await fetch("/api/client/verify-reset-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Verification failed");
      }
      return response.json();
    },
    onSuccess: () => {
      setStep("reset");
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

  const resetPasswordMutation = useMutation({
    mutationFn: async (data: { phone: string; code: string; newPassword: string }) => {
      const response = await fetch("/api/client/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Reset failed");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t("auth.resetSuccess"),
        variant: "default",
      });
      setLocation("/login");
    },
    onError: () => {
      toast({
        title: t("auth.resetFailed"),
        variant: "destructive",
      });
    },
  });

  const resendMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/client/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, type: "password_reset" }),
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

  const handleRequestReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaValid) {
      toast({
        title: t("auth.captchaRequired"),
        variant: "destructive",
      });
      return;
    }
    requestResetMutation.mutate({ phone });
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    verifyCodeMutation.mutate({ phone, code });
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({
        title: t("auth.passwordMismatch"),
        variant: "destructive",
      });
      return;
    }
    if (newPassword.length < 6) {
      toast({
        title: t("auth.passwordTooShort"),
        variant: "destructive",
      });
      return;
    }
    resetPasswordMutation.mutate({ phone, code, newPassword });
  };

  if (step === "reset") {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center items-center min-h-[70vh]" dir={isRTL ? "rtl" : "ltr"}>
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
              <KeyRound className="h-6 w-6" />
              {t("auth.resetPassword")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">{t("auth.newPassword")}</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder={t("auth.newPasswordPlaceholder")}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    data-testid="input-new-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-0 end-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t("auth.confirmPassword")}</Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("auth.confirmPasswordPlaceholder")}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  data-testid="input-confirm-password"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={resetPasswordMutation.isPending || newPassword.length < 6}
                data-testid="button-reset-password"
              >
                {resetPasswordMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  t("auth.resetPassword")
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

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
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">{t("auth.verificationCode")}</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  required
                  className="text-center text-2xl tracking-widest"
                  maxLength={6}
                  data-testid="input-verification-code"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={verifyCodeMutation.isPending || code.length !== 6}
                data-testid="button-verify-code"
              >
                {verifyCodeMutation.isPending ? (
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
                    setStep("phone");
                    setCode("");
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
            <KeyRound className="h-6 w-6" />
            {t("auth.forgotPasswordTitle")}
          </CardTitle>
          <CardDescription>
            {t("auth.forgotPasswordDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRequestReset} className="space-y-4">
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

            <MathCaptcha onVerify={setCaptchaValid} isRTL={isRTL} />

            <Button
              type="submit"
              className="w-full"
              disabled={requestResetMutation.isPending || !captchaValid}
              data-testid="button-send-reset-code"
            >
              {requestResetMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t("auth.sendResetCode")
              )}
            </Button>

            <div className="text-center text-sm">
              <Link href="/login" className="text-primary hover:underline" data-testid="link-back-to-login">
                {t("auth.back")}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
