import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarIcon, MessageSquare, RefreshCw, Clock, Trash2, Paperclip, LogOut, Shield, Eye, EyeOff, Send, X, Image, Video, Upload, Camera, ImageIcon, FolderOpen, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUpload } from "@/hooks/use-upload";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { Appointment, ContactRequest, AvailableSlot, Update } from "@shared/schema";

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"
];

interface AdminSession {
  admin: { id: string; username: string };
}

export default function Admin() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem("adminActiveTab") || "appointments";
  });
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaContent, setMediaContent] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [mediaUrl, setMediaUrl] = useState("");
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  
  const isSocialMediaUrl = (url: string) => {
    const socialPatterns = [
      /instagram\.com/i,
      /facebook\.com/i,
      /fb\.watch/i,
      /tiktok\.com/i,
      /youtube\.com/i,
      /youtu\.be/i,
      /twitter\.com/i,
      /x\.com/i,
    ];
    return socialPatterns.some(pattern => pattern.test(url));
  };
  
  const getInstagramEmbedUrl = (url: string) => {
    const reelMatch = url.match(/instagram\.com\/reel\/([^/?]+)/i);
    const postMatch = url.match(/instagram\.com\/p\/([^/?]+)/i);
    if (reelMatch) {
      return `https://www.instagram.com/reel/${reelMatch[1]}/embed/captioned/`;
    }
    if (postMatch) {
      return `https://www.instagram.com/p/${postMatch[1]}/embed/captioned/`;
    }
    return null;
  };
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  
  const { uploadFile: uploadMediaFile, progress: uploadProgress } = useUpload({
    onSuccess: (response) => {
      const objectPath = response.objectPath;
      const publicUrl = `/objects/${objectPath}`;
      setMediaUrl(publicUrl);
      setIsUploadingMedia(false);
      toast({ 
        title: t("admin.uploadSuccess"), 
        variant: "success" 
      });
    },
    onError: (error) => {
      setIsUploadingMedia(false);
      toast({ 
        title: t("admin.uploadFailed"), 
        description: error.message,
        variant: "destructive" 
      });
    },
  });
  
  const handleMediaFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploadingMedia(true);
    
    if (file.type.startsWith("video/")) {
      setMediaType("video");
    } else if (file.type.startsWith("image/")) {
      setMediaType("image");
    }
    
    await uploadMediaFile(file);
    e.target.value = "";
  };

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const response = await fetch("/api/admin/session", { credentials: "include" });
      if (response.ok) {
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error("Session check failed:", error);
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const loginMutation = useMutation({
    mutationFn: async (credentials: { username: string; password: string; rememberMe: boolean }) => {
      const response = await apiRequest("POST", "/api/admin/login", credentials);
      return response.json();
    },
    onSuccess: () => {
      setIsAuthenticated(true);
      toast({ title: t("admin.loginSuccess") });
    },
    onError: () => {
      toast({ title: t("admin.loginFailed"), variant: "destructive" });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/admin/logout");
      return response.json();
    },
    onSuccess: () => {
      setIsAuthenticated(false);
      setUsername("");
      setPassword("");
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ username, password, rememberMe });
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    localStorage.setItem("adminActiveTab", tab);
  };

  const appointmentsQuery = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
  });

  const contactsQuery = useQuery<ContactRequest[]>({
    queryKey: ["/api/contact"],
  });

  const slotsQuery = useQuery<AvailableSlot[]>({
    queryKey: ["/api/available-slots"],
  });

  const mediaQuery = useQuery<Update[]>({
    queryKey: ["/api/updates"],
  });

  const createMedia = useMutation({
    mutationFn: async (data: { title: string; content?: string; mediaType: string; mediaUrl: string; isPublished: boolean }) => {
      const response = await apiRequest("POST", "/api/updates", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/updates"] });
      toast({ title: t("admin.mediaAdded") });
      setMediaTitle("");
      setMediaContent("");
      setMediaUrl("");
      setMediaType("image");
    },
  });

  const updateMedia = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Update> }) => {
      const response = await apiRequest("PATCH", `/api/updates/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/updates"] });
    },
  });

  const deleteMedia = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/updates/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/updates"] });
      toast({ title: t("admin.mediaDeleted") });
    },
  });

  const updateAppointmentStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/appointments/${id}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({ title: t("admin.updateStatus") });
    },
  });

  const updateContactStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/contact/${id}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contact"] });
      toast({ title: t("admin.updateStatus") });
    },
  });

  const sendReply = useMutation({
    mutationFn: async ({ id, adminReply }: { id: string; adminReply: string }) => {
      const response = await apiRequest("PATCH", `/api/contact/${id}`, { adminReply });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contact"] });
      toast({ title: t("admin.replySent") });
      setReplyingToId(null);
      setReplyText("");
    },
  });

  const createSlot = useMutation({
    mutationFn: async (data: { date: string; timeSlots: string[]; isActive: boolean }) => {
      const response = await apiRequest("POST", "/api/available-slots", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/available-slots"] });
      toast({ title: t("admin.slotAdded") });
      setSelectedDate(undefined);
      setSelectedTimes([]);
    },
  });

  const updateSlot = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<AvailableSlot> }) => {
      const response = await apiRequest("PATCH", `/api/available-slots/${id}`, data);
      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/available-slots"] });
      if (variables.data.timeSlots) {
        toast({ title: t("admin.timeRemoved") });
      }
    },
  });

  const deleteSlot = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/available-slots/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/available-slots"] });
      toast({ title: t("admin.slotDeleted") });
    },
  });

  const deleteAppointment = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/appointments/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({ title: t("admin.appointmentDeleted") || "تم حذف الحجز" });
    },
  });

  const deleteContact = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/contact/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contact"] });
      toast({ title: t("admin.contactDeleted") || "تم حذف الرسالة" });
    },
  });

  const handleTimeToggle = (time: string) => {
    setSelectedTimes(prev => 
      prev.includes(time) 
        ? prev.filter(t => t !== time)
        : [...prev, time]
    );
  };

  const handleAddSlot = () => {
    if (selectedDate && selectedTimes.length > 0) {
      createSlot.mutate({
        date: format(selectedDate, "yyyy-MM-dd"),
        timeSlots: selectedTimes.sort(),
        isActive: true,
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      confirmed: "default",
      completed: "outline",
      cancelled: "destructive",
      new: "default",
      read: "secondary",
      replied: "outline",
    };
    
    const labels: Record<string, string> = {
      pending: t("admin.pending"),
      confirmed: t("admin.confirmed"),
      completed: t("admin.completed"),
      cancelled: t("admin.cancelled"),
      new: t("admin.new"),
      read: t("admin.read"),
      replied: t("admin.replied"),
    };

    return (
      <Badge variant={variants[status] || "secondary"}>
        {labels[status] || status}
      </Badge>
    );
  };

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-gold" />
            </div>
            <CardTitle className="text-2xl">{t("admin.title")}</CardTitle>
            <CardDescription>{t("admin.loginDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">{t("admin.username")}</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t("admin.usernamePlaceholder")}
                  required
                  data-testid="input-admin-username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t("admin.password")}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t("admin.passwordPlaceholder")}
                    required
                    className="pe-10"
                    data-testid="input-admin-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute inset-y-0 end-0 my-auto"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? t("admin.hidePassword") : t("admin.showPassword")}
                    aria-pressed={showPassword}
                    data-testid="button-toggle-password"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="rememberMe"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked === true)}
                  data-testid="checkbox-remember-me"
                />
                <Label htmlFor="rememberMe" className="text-sm cursor-pointer">
                  {t("admin.rememberMe")}
                </Label>
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                disabled={loginMutation.isPending}
                data-testid="button-admin-login"
              >
                {loginMutation.isPending ? t("common.loading") : t("admin.login")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl md:text-4xl font-bold">
            <span className="text-gold">{t("admin.title")}</span>
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                appointmentsQuery.refetch();
                contactsQuery.refetch();
                slotsQuery.refetch();
                mediaQuery.refetch();
              }}
              data-testid="button-refresh"
            >
              <RefreshCw className="h-4 w-4 me-2" />
              {t("common.retry")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => logoutMutation.mutate()}
              data-testid="button-admin-logout"
            >
              <LogOut className="h-4 w-4 me-2" />
              {t("admin.logout")}
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="appointments" className="gap-2" data-testid="tab-appointments">
              <CalendarIcon className="h-4 w-4" />
              {t("admin.appointments")}
            </TabsTrigger>
            <TabsTrigger value="contacts" className="gap-2" data-testid="tab-contacts">
              <MessageSquare className="h-4 w-4" />
              {t("admin.contacts")}
            </TabsTrigger>
            <TabsTrigger value="availability" className="gap-2" data-testid="tab-availability">
              <Clock className="h-4 w-4" />
              {t("admin.availability")}
            </TabsTrigger>
            <TabsTrigger value="media" className="gap-2" data-testid="tab-media">
              <Image className="h-4 w-4" />
              {t("admin.mediaTab")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="appointments">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-gold" />
                  {t("admin.appointments")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {appointmentsQuery.isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : appointmentsQuery.data?.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    {t("admin.noAppointments")}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("booking.fullName")}</TableHead>
                          <TableHead>{t("booking.phone")}</TableHead>
                          <TableHead>{t("booking.serviceType")}</TableHead>
                          <TableHead>{t("admin.date")}</TableHead>
                          <TableHead>{t("admin.status")}</TableHead>
                          <TableHead>{t("admin.actions")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {appointmentsQuery.data?.map((appointment) => (
                          <TableRow key={appointment.id} data-testid={`appointment-row-${appointment.id}`}>
                            <TableCell className="font-medium">
                              {appointment.fullName}
                            </TableCell>
                            <TableCell>
                              <a href={`tel:${appointment.phone}`} className="hover:text-gold">
                                {appointment.phone}
                              </a>
                            </TableCell>
                            <TableCell>{appointment.serviceType}</TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div>{appointment.preferredDate}</div>
                                <div className="text-muted-foreground">{appointment.preferredTime}</div>
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(appointment.status)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Select
                                  value={appointment.status}
                                  onValueChange={(value) =>
                                    updateAppointmentStatus.mutate({ id: appointment.id, status: value })
                                  }
                                >
                                  <SelectTrigger className="w-32" data-testid={`select-status-${appointment.id}`}>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">{t("admin.pending")}</SelectItem>
                                    <SelectItem value="confirmed">{t("admin.confirmed")}</SelectItem>
                                    <SelectItem value="completed">{t("admin.completed")}</SelectItem>
                                    <SelectItem value="cancelled">{t("admin.cancelled")}</SelectItem>
                                  </SelectContent>
                                </Select>
                                {appointment.attachments && appointment.attachments.length > 0 && (
                                  <Button variant="ghost" size="icon" title={t("admin.viewAttachments")}>
                                    <Paperclip className="h-4 w-4" />
                                  </Button>
                                )}
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  onClick={() => deleteAppointment.mutate(appointment.id)}
                                  className="text-destructive hover:text-destructive"
                                  data-testid={`delete-appointment-${appointment.id}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contacts">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-gold" />
                  {t("admin.contacts")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {contactsQuery.isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : contactsQuery.data?.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    {t("admin.noContacts")}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("contact.form.fullName")}</TableHead>
                          <TableHead>{t("contact.form.phone")}</TableHead>
                          <TableHead>{t("contact.form.subject")}</TableHead>
                          <TableHead>{t("admin.date")}</TableHead>
                          <TableHead>{t("admin.status")}</TableHead>
                          <TableHead>{t("admin.actions")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {contactsQuery.data?.map((contact) => (
                          <TableRow key={contact.id} data-testid={`contact-row-${contact.id}`}>
                            <TableCell className="font-medium">
                              {contact.fullName}
                            </TableCell>
                            <TableCell>
                              <a href={`tel:${contact.phone}`} className="hover:text-gold">
                                {contact.phone}
                              </a>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-xs">
                                <div className="font-medium">{contact.subject}</div>
                                <div className="text-sm text-muted-foreground truncate">
                                  {contact.message}
                                </div>
                                {(contact as any).adminReply && (
                                  <div className="mt-2 p-2 bg-muted rounded text-sm">
                                    <span className="font-medium">{t("admin.reply")}: </span>
                                    {(contact as any).adminReply}
                                  </div>
                                )}
                                {replyingToId === contact.id && (
                                  <div className="mt-2 space-y-2">
                                    <Textarea
                                      placeholder={t("admin.replyPlaceholder")}
                                      value={replyText}
                                      onChange={(e) => setReplyText(e.target.value)}
                                      rows={3}
                                      data-testid={`textarea-reply-${contact.id}`}
                                    />
                                    <div className="flex gap-2">
                                      <Button
                                        size="sm"
                                        onClick={() => sendReply.mutate({ id: contact.id, adminReply: replyText })}
                                        disabled={!replyText.trim() || sendReply.isPending}
                                        data-testid={`button-send-reply-${contact.id}`}
                                      >
                                        <Send className="h-3 w-3 me-1" />
                                        {t("admin.sendReply")}
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => { setReplyingToId(null); setReplyText(""); }}
                                      >
                                        {t("admin.cancelled")}
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{formatDate(contact.createdAt)}</TableCell>
                            <TableCell>{getStatusBadge(contact.status)}</TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-2">
                                <Select
                                  value={contact.status}
                                  onValueChange={(value) =>
                                    updateContactStatus.mutate({ id: contact.id, status: value })
                                  }
                                >
                                  <SelectTrigger className="w-32" data-testid={`select-contact-status-${contact.id}`}>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="new">{t("admin.new")}</SelectItem>
                                    <SelectItem value="read">{t("admin.read")}</SelectItem>
                                    <SelectItem value="replied">{t("admin.replied")}</SelectItem>
                                  </SelectContent>
                                </Select>
                                {replyingToId !== contact.id && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setReplyingToId(contact.id)}
                                    data-testid={`button-reply-${contact.id}`}
                                  >
                                    <MessageSquare className="h-3 w-3 me-1" />
                                    {t("admin.reply")}
                                  </Button>
                                )}
                                <Button 
                                  size="sm"
                                  variant="ghost" 
                                  onClick={() => deleteContact.mutate(contact.id)}
                                  className="text-destructive hover:text-destructive"
                                  data-testid={`delete-contact-${contact.id}`}
                                >
                                  <Trash2 className="h-3 w-3 me-1" />
                                  {t("admin.deleteSlot")}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="availability">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-gold" />
                    {t("admin.addSlot")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="text-sm font-medium mb-2 block">{t("admin.selectDate")}</label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-start font-normal",
                            !selectedDate && "text-muted-foreground"
                          )}
                          data-testid="button-select-date"
                        >
                          <CalendarIcon className="me-2 h-4 w-4" />
                          {selectedDate ? format(selectedDate, "yyyy-MM-dd") : t("admin.selectDate")}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={setSelectedDate}
                          disabled={(date) => date < new Date()}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">{t("admin.selectTimes")}</label>
                    <div className="grid grid-cols-4 gap-2">
                      {TIME_SLOTS.map((time) => (
                        <div
                          key={time}
                          className={cn(
                            "flex items-center justify-center p-2 rounded-md border cursor-pointer transition-colors",
                            selectedTimes.includes(time)
                              ? "bg-primary text-primary-foreground border-primary"
                              : "hover-elevate"
                          )}
                          onClick={() => handleTimeToggle(time)}
                          data-testid={`time-slot-${time}`}
                        >
                          <span className="text-sm">{time}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleAddSlot}
                    disabled={!selectedDate || selectedTimes.length === 0 || createSlot.isPending}
                    data-testid="button-add-slot"
                  >
                    {t("admin.addSlot")}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5 text-gold" />
                    {t("admin.availability")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {slotsQuery.isLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-16 w-full" />
                      ))}
                    </div>
                  ) : slotsQuery.data?.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      {t("admin.noSlots")}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {slotsQuery.data?.slice().sort((a, b) => {
                        const dateCompare = a.date.localeCompare(b.date);
                        if (dateCompare !== 0) return dateCompare;
                        const aTime = a.timeSlots[0] || '';
                        const bTime = b.timeSlots[0] || '';
                        return aTime.localeCompare(bTime);
                      }).map((slot) => (
                        <div
                          key={slot.id}
                          className="flex items-center justify-between p-4 border rounded-lg"
                          data-testid={`slot-${slot.id}`}
                        >
                          <div className="space-y-1">
                            <div className="font-medium">{slot.date}</div>
                            <div className="flex flex-wrap gap-1">
                              {slot.timeSlots.map((time) => (
                                <Badge key={time} variant="secondary" className="text-xs flex items-center gap-1 pr-1">
                                  {time}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const newTimeSlots = slot.timeSlots.filter(t => t !== time);
                                      if (newTimeSlots.length === 0) {
                                        deleteSlot.mutate(slot.id);
                                      } else {
                                        updateSlot.mutate({ id: slot.id, data: { timeSlots: newTimeSlots } });
                                      }
                                    }}
                                    className="hover:bg-destructive/20 rounded-full p-0.5"
                                    data-testid={`button-remove-time-${slot.id}-${time.replace(':', '')}`}
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2">
                              <Checkbox
                                id={`active-${slot.id}`}
                                checked={slot.isActive}
                                onCheckedChange={(checked) =>
                                  updateSlot.mutate({ id: slot.id, data: { isActive: !!checked } })
                                }
                              />
                              <label htmlFor={`active-${slot.id}`} className="text-sm">
                                {slot.isActive ? t("admin.active") : t("admin.inactive")}
                              </label>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteSlot.mutate(slot.id)}
                              data-testid={`button-delete-slot-${slot.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="media">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Image className="h-5 w-5 text-gold" />
                    {t("admin.addMedia")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>{t("admin.mediaTitle")}</Label>
                    <Input
                      value={mediaTitle}
                      onChange={(e) => setMediaTitle(e.target.value)}
                      placeholder={t("admin.mediaTitlePlaceholder")}
                      data-testid="input-media-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("admin.mediaDescription")}</Label>
                    <Textarea
                      value={mediaContent}
                      onChange={(e) => setMediaContent(e.target.value)}
                      placeholder={t("admin.mediaDescriptionPlaceholder")}
                      rows={3}
                      data-testid="input-media-content"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("admin.mediaType")}</Label>
                    <Select value={mediaType} onValueChange={(v) => setMediaType(v as "image" | "video")}>
                      <SelectTrigger data-testid="select-media-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="image">{t("admin.mediaImage")}</SelectItem>
                        <SelectItem value="video">{t("admin.mediaVideo")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("admin.mediaUpload")}</Label>
                    <div className="flex gap-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="outline" 
                            className="flex-1"
                            disabled={isUploadingMedia}
                            data-testid="button-upload-options"
                          >
                            {isUploadingMedia ? (
                              <>
                                <RefreshCw className="h-4 w-4 animate-spin ltr:mr-2 rtl:ml-2" />
                                {t("admin.uploading")} ({uploadProgress}%)
                              </>
                            ) : (
                              <>
                                <Upload className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                                {t("admin.uploadMedia")}
                                <ChevronDown className="h-4 w-4 ltr:ml-2 rtl:mr-2" />
                              </>
                            )}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-48">
                          <DropdownMenuItem 
                            onClick={() => fileInputRef.current?.click()}
                            data-testid="upload-from-files"
                          >
                            <FolderOpen className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                            {t("admin.uploadFromFiles")}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => cameraInputRef.current?.click()}
                            data-testid="upload-from-camera"
                          >
                            <Camera className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                            {t("admin.uploadFromCamera")}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => galleryInputRef.current?.click()}
                            data-testid="upload-from-gallery"
                          >
                            <ImageIcon className="h-4 w-4 ltr:mr-2 rtl:ml-2" />
                            {t("admin.uploadFromGallery")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleMediaFileUpload}
                      className="hidden"
                      data-testid="input-file-upload"
                    />
                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*,video/*"
                      capture="environment"
                      onChange={handleMediaFileUpload}
                      className="hidden"
                      data-testid="input-camera-upload"
                    />
                    <input
                      ref={galleryInputRef}
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleMediaFileUpload}
                      className="hidden"
                      data-testid="input-gallery-upload"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t("admin.mediaUrl")}</Label>
                    <Input
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                      placeholder={t("admin.mediaUrlPlaceholder")}
                      data-testid="input-media-url"
                    />
                    {mediaUrl && (
                      <div className="mt-2 p-2 border rounded-md bg-muted/50">
                        {isSocialMediaUrl(mediaUrl) ? (
                          getInstagramEmbedUrl(mediaUrl) ? (
                            <iframe
                              src={getInstagramEmbedUrl(mediaUrl)!}
                              className="w-full max-w-md mx-auto rounded border-0"
                              style={{ minHeight: "500px", background: "transparent" }}
                              allowFullScreen
                              scrolling="no"
                              title="Instagram Preview"
                            />
                          ) : (
                            <div className="text-center py-4 text-muted-foreground">
                              <p className="text-sm">{t("admin.socialMediaNotice")}</p>
                              <p className="text-xs mt-1">{t("admin.uploadFileInstead")}</p>
                            </div>
                          )
                        ) : mediaType === "image" ? (
                          <img 
                            src={mediaUrl} 
                            alt="Preview" 
                            className="max-h-32 rounded object-contain mx-auto"
                          />
                        ) : (
                          <video 
                            src={mediaUrl} 
                            className="max-h-32 rounded mx-auto"
                            controls
                            preload="metadata"
                            playsInline
                          >
                            <source src={mediaUrl} type="video/mp4" />
                          </video>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <Button
                    onClick={() => {
                      if (mediaTitle && mediaUrl) {
                        createMedia.mutate({
                          title: mediaTitle,
                          content: mediaContent || undefined,
                          mediaType,
                          mediaUrl,
                          isPublished: true,
                        });
                      }
                    }}
                    disabled={!mediaTitle || !mediaUrl || createMedia.isPending}
                    className="w-full"
                    data-testid="button-add-media"
                  >
                    {t("admin.addMedia")}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Video className="h-5 w-5 text-gold" />
                    {t("admin.mediaTab")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {mediaQuery.isLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-24 w-full" />
                      ))}
                    </div>
                  ) : mediaQuery.data?.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      {t("admin.noMedia")}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {mediaQuery.data?.map((media) => (
                        <div
                          key={media.id}
                          className="border rounded-lg p-4 space-y-3"
                          data-testid={`media-${media.id}`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h4 className="font-medium">{media.title}</h4>
                              {media.content && (
                                <p className="text-sm text-muted-foreground mt-1">{media.content}</p>
                              )}
                              <Badge variant="outline" className="mt-2">
                                {media.mediaType === "image" ? t("admin.mediaImage") : t("admin.mediaVideo")}
                              </Badge>
                            </div>
                            <div className="w-20 h-20 rounded overflow-hidden bg-muted flex-shrink-0">
                              {media.mediaType === "image" ? (
                                <img
                                  src={media.mediaUrl}
                                  alt={media.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Video className="h-8 w-8 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Checkbox
                                id={`published-${media.id}`}
                                checked={media.isPublished}
                                onCheckedChange={(checked) =>
                                  updateMedia.mutate({ id: media.id, data: { isPublished: !!checked } })
                                }
                              />
                              <label htmlFor={`published-${media.id}`} className="text-sm">
                                {media.isPublished ? t("admin.published") : t("admin.unpublished")}
                              </label>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteMedia.mutate(media.id)}
                              data-testid={`button-delete-media-${media.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
