import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { ClipboardList, Calendar, Clock, LogIn, AlertCircle, CheckCircle, XCircle, Loader, RefreshCw, KeyRound, Eye, EyeOff, User } from "lucide-react";
import type { Appointment } from "@shared/schema";

export default function MyOrders() {
  const { t, i18n } = useTranslation();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const isRTL = i18n.language === "ar" || i18n.language === "he";
  const previousStatusesRef = useRef<Map<string, string>>(new Map());
  
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const changePasswordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      const response = await fetch("/api/client/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to change password");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t("auth.passwordChanged"),
        variant: "default",
      });
      setShowChangePassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (error: Error) => {
      let errorMessage = t("auth.resetFailed");
      if (error.message === "WRONG_PASSWORD") {
        errorMessage = t("auth.wrongPassword");
      } else if (error.message === "PASSWORD_TOO_SHORT") {
        errorMessage = t("auth.passwordTooShort");
      }
      toast({
        title: t("auth.resetFailed"),
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleChangePassword = (e: React.FormEvent) => {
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
    changePasswordMutation.mutate({ currentPassword, newPassword });
  };

  const { data: appointments, isLoading: appointmentsLoading, isError, refetch } = useQuery<Appointment[]>({
    queryKey: ["/api/my-appointments"],
    enabled: isAuthenticated,
    retry: 1,
    refetchInterval: 10000,
  });

  const getServiceName = (serviceType: string) => {
    const serviceMap: Record<string, string> = {
      trafficViolations: t("services.trafficViolations.title"),
      courtRepresentation: t("services.courtRepresentation.title"),
      legalConsultation: t("services.legalConsultation.title"),
      mediation: t("services.mediation.title"),
      licenseIssues: t("services.licenseIssues.title"),
      accidents: t("services.accidents.title"),
    };
    return serviceMap[serviceType] || serviceType;
  };

  useEffect(() => {
    if (!appointments) return;
    
    const previousStatuses = previousStatusesRef.current;
    
    appointments.forEach((appointment) => {
      const previousStatus = previousStatuses.get(appointment.id);
      
      if (previousStatus && previousStatus !== appointment.status) {
        const statusMessages: Record<string, { title: string; variant: "default" | "destructive" }> = {
          confirmed: { title: t("myOrders.statusConfirmed"), variant: "default" },
          cancelled: { title: t("myOrders.statusCancelled"), variant: "destructive" },
          completed: { title: t("myOrders.statusCompleted"), variant: "default" },
        };
        
        const message = statusMessages[appointment.status];
        if (message) {
          toast({
            title: `🔔 ${message.title}`,
            description: `${getServiceName(appointment.serviceType)} - ${appointment.preferredDate}`,
            variant: message.variant,
            duration: 8000,
          });
        }
      }
      
      previousStatuses.set(appointment.id, appointment.status);
    });
    
    previousStatusesRef.current = previousStatuses;
  }, [appointments, t, toast]);

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: any; label: string }> = {
      pending: { variant: "secondary", icon: Loader, label: t("myOrders.pending") },
      confirmed: { variant: "default", icon: CheckCircle, label: t("myOrders.confirmed") },
      completed: { variant: "outline", icon: CheckCircle, label: t("myOrders.completed") },
      cancelled: { variant: "destructive", icon: XCircle, label: t("myOrders.cancelled") },
    };
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} data-testid={`status-badge-${status}`}>
        <Icon className="h-3 w-3 me-1" />
        {config.label}
      </Badge>
    );
  };

  return (
    <>
      <Helmet>
        <title>{t("myOrders.title")} | {t("seo.siteTitle")}</title>
      </Helmet>
      <div className="container mx-auto px-4 py-8" dir={isRTL ? "rtl" : "ltr"}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="page-title">
              {t("myOrders.title")}
            </h1>
            <p className="text-muted-foreground">
              {t("myOrders.subtitle")}
            </p>
          </div>

          {authLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-1/3 mb-4" />
                    <Skeleton className="h-4 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-1/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : !isAuthenticated ? (
            <Card className="text-center">
              <CardContent className="py-12">
                <AlertCircle className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2" data-testid="login-required-message">
                  {t("myOrders.loginRequired")}
                </h2>
                <a href="/api/login">
                  <Button size="lg" className="mt-4" data-testid="button-login-cta">
                    <LogIn className="h-5 w-5 me-2" />
                    {t("myOrders.loginButton")}
                  </Button>
                </a>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    {t("auth.profile")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                      <p className="text-sm text-muted-foreground">{user?.phone}</p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setShowChangePassword(!showChangePassword)}
                      data-testid="button-toggle-change-password"
                    >
                      <KeyRound className="h-4 w-4 me-2" />
                      {t("auth.changePassword")}
                    </Button>
                  </div>
                  
                  {showChangePassword && (
                    <form onSubmit={handleChangePassword} className="mt-6 space-y-4 border-t pt-6">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">{t("auth.currentPassword")}</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showPassword ? "text" : "password"}
                            placeholder={t("auth.currentPasswordPlaceholder")}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            data-testid="input-current-password"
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
                        <Label htmlFor="newPassword">{t("auth.newPassword")}</Label>
                        <Input
                          id="newPassword"
                          type={showPassword ? "text" : "password"}
                          placeholder={t("auth.newPasswordPlaceholder")}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          data-testid="input-new-password"
                        />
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
                      
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          disabled={changePasswordMutation.isPending}
                          data-testid="button-save-password"
                        >
                          {changePasswordMutation.isPending ? (
                            <Loader className="h-4 w-4 animate-spin" />
                          ) : (
                            t("auth.changePassword")
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setShowChangePassword(false);
                            setCurrentPassword("");
                            setNewPassword("");
                            setConfirmPassword("");
                          }}
                          data-testid="button-cancel-change-password"
                        >
                          {t("auth.back")}
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {isAuthenticated && appointmentsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-1/3 mb-4" />
                    <Skeleton className="h-4 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-1/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : isAuthenticated && isError ? (
            <Card className="text-center">
              <CardContent className="py-12">
                <AlertCircle className="h-16 w-16 mx-auto text-destructive mb-4" />
                <h2 className="text-xl font-semibold mb-2" data-testid="error-message">
                  {t("common.error")}
                </h2>
                <Button size="lg" className="mt-4" onClick={() => refetch()} data-testid="button-retry">
                  <RefreshCw className="h-5 w-5 me-2" />
                  {t("common.retry")}
                </Button>
              </CardContent>
            </Card>
          ) : isAuthenticated && appointments && appointments.length > 0 ? (
            <div className="space-y-4">
              {appointments.map((appointment) => (
                <Card key={appointment.id} data-testid={`appointment-card-${appointment.id}`}>
                  <CardContent className="p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2" data-testid={`service-name-${appointment.id}`}>
                          {getServiceName(appointment.serviceType)}
                        </h3>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span data-testid={`date-${appointment.id}`}>{appointment.preferredDate}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span data-testid={`time-${appointment.id}`}>{appointment.preferredTime}</span>
                          </div>
                        </div>
                        {appointment.notes && (
                          <p className="mt-2 text-sm text-muted-foreground" data-testid={`notes-${appointment.id}`}>
                            {appointment.notes}
                          </p>
                        )}
                      </div>
                      <div data-testid={`status-${appointment.id}`}>
                        {getStatusBadge(appointment.status)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : isAuthenticated && (!appointments || appointments.length === 0) ? (
            <Card className="text-center">
              <CardContent className="py-12">
                <ClipboardList className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2" data-testid="no-orders-message">
                  {t("myOrders.noOrders")}
                </h2>
                <Link href="/booking">
                  <Button size="lg" className="mt-4" data-testid="button-book-now">
                    {t("myOrders.bookNow")}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
